import { NextResponse } from 'next/server'
import { generateObject, LanguageModel } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createMistral } from '@ai-sdk/mistral'
import { z } from 'zod'
import { createClient } from '@/utils/supabase/server'

// Allow Edge environment for maximum performance
export const runtime = 'edge'

// Define the rigid JSON schema we expect the AI to return.
// This matches React Flow's node/edge data structure.
const GraphSchema = z.object({
  nodes: z.array(
    z.object({
      id: z.string().describe('A unique, machine-readable ID for this node (e.g., "auth-service", "postgres-db")'),
      type: z.enum(['service', 'database', 'queue', 'frontend', 'externalApi', 'gateway']).describe('The architectural type of the node'),
      data: z.object({
        label: z.string().describe('A human-readable presentation name (e.g., "Authentication Service")'),
        description: z.string().describe('A brief explanation of what this node does'),
        detailedExplanation: z.string().describe('A comprehensive, detailed explanation of everything this node does, its performance characteristics, file dependencies, and exact role in the system. Go deep.'),
        technologies: z.array(z.string()).describe('An array of key technologies used by this node (e.g. ["Node.js", "Express"])'),
        sourceFiles: z.array(z.string()).describe('An array of key source files that define or configure this node.'),
        riskScore: z.number().min(0).max(100).describe('A technical debt risk score from 0-100 based on Cyclomatic Complexity, coupling, or lack of obvious testing.'),
        healthStatus: z.enum(['healthy', 'warning', 'critical']).describe('The overall health category based on the risk score.')
      }),
    })
  ),
  edges: z.array(
    z.object({
      id: z.string(),
      source: z.string().describe('The ID of the Node originating the connection'),
      target: z.string().describe('The ID of the Node receiving the connection'),
      label: z.string().describe('The nature of the connection (e.g., "HTTP GET", "SQL Query", "Kafka Event")'),
      detailedExplanation: z.string().describe('A deep, detailed explanation of why this exact relationship exists, what data payloads flow through it, the communication protocol, and what happens if it fails.'),
      animated: z.boolean().optional().describe('Set to true if this represents asynchronous or streaming communication'),
    })
  )
})

export async function POST(req: Request) {
  try {
    const { files, repoUrl, provider, apiKey, model, baseUrl } = await req.json()

    if (!files || !Array.isArray(files) || files.length === 0) {
      return NextResponse.json({ error: 'No files provided for analysis' }, { status: 400 })
    }

    // Authenticate the request
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Dynamically initialize the AI Model based on user settings
    let aiModel: LanguageModel;
    
    switch (provider) {
      case 'anthropic':
        const anthropic = createAnthropic({ apiKey })
        aiModel = anthropic(model || 'claude-3-5-sonnet-latest')
        break;
      case 'google':
        const google = createGoogleGenerativeAI({ apiKey })
        aiModel = google(model || 'gemini-1.5-pro-latest')
        break;
      case 'mistral':
        const mistral = createMistral({ apiKey })
        aiModel = mistral(model || 'mistral-large-latest')
        break;
      case 'custom':
        // For custom URLs (e.g. Ollama via OpenAI compatibility spec)
        const customOpenai = createOpenAI({ apiKey: apiKey || 'dummy-key', baseURL: baseUrl })
        aiModel = customOpenai(model || 'llama3')
        break;
      case 'openai':
      default:
        const openai = createOpenAI({ apiKey: apiKey || process.env.OPENAI_API_KEY })
        aiModel = openai(model || 'gpt-4o')
        break;
    }

    // Format the files into a readable context block for the LLM
    const contextString = files.map((f: any) => `--- FILE: ${f.path} ---\n${f.content}\n`).join('\n')

    // System Prompt enforcing the "Implied Connection" rules from the Speckit plan
    const systemPrompt = `
      You are an expert Software Architect AI Agent. 
      Your task is to reverse-engineer a software architecture diagram from the provided source code files.
      
      CRITICAL INSTRUCTIONS:
      1. Extract distinct architectural components as "Nodes" (e.g., Microservices, Databases like Postgres/Redis, Message Queues, External APIs, Frontend clients).
      2. Extract relationships between these components as "Edges".
      
      THE "IMPLIED EDGE" RULE:
      You must proactively identify implied connections. Do not rely solely on hardcoded URL strings.
      If Service A contains an environment variable check or configuration for 'SERVICE_B_URL', 'REDIS_HOST', 'DB_CONNECTION_STRING', or similar naming structures indicating a dependency, YOU MUST deduce this relationship.
      Draw an Edge between Service A and the deduced Service B/Database, even if the actual string URL is never present.
      
      THE "RISK HEATMAP" CORE:
      Analyze the code of each extracted node for:
      - Cyclomatic Complexity (deep nesting, massive switch statements).
      - Low Test Coverage (lack of test files or obvious mocking files alongside the source).
      - Hardcoded secrets or anti-patterns (e.g., massive single-file monoliths).
      Assign a 'riskScore' (0-100 where 100 is critical risk) and a 'healthStatus' (healthy < 40, warning 40-70, critical > 70).
      
      Be thorough but avoid adding trivial internal functions as nodes. Only map distinct architectural boundaries.
    `

    // Execute the AI Analysis with strict JSON schema enforcement via AI SDK
    const { object } = await generateObject({
      model: aiModel,
      schema: GraphSchema,
      system: systemPrompt,
      prompt: `Analyze the following repository (${repoUrl}) and output the architecture graph json:\n\n${contextString}`,
      temperature: 0.1, // Keep it deterministic
    })

    // Phase 4: State Memory logic - Persist to Supabase
    try {
      const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
      const repoOwner = match ? match[1] : 'unknown'
      
      const { data: repoData } = await supabase
        .from('repositories')
        .upsert({ url: repoUrl, owner: repoOwner }, { onConflict: 'url' })
        .select('id')
        .single()

      if (repoData) {
        await supabase.from('graph_snapshots').insert({
          repository_id: repoData.id,
          commit_hash: 'latest', // Ideally parsed from the Octokit commit sha
          graph_json_blob: object
        })
      }
    } catch (dbErr) {
      console.error("Failed to save snapshot to database", dbErr)
      // We don't fail the whole request if DB save fails, just log it.
    }

    return NextResponse.json({ success: true, graph: object })

  } catch (error: any) {
    console.error('AI Analysis Error:', error)
    return NextResponse.json({ error: error.message || 'Failed to analyze architecture' }, { status: 500 })
  }
}
