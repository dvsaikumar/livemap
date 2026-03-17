import { createOpenAI } from '@ai-sdk/openai'
import { createAnthropic } from '@ai-sdk/anthropic'
import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { createMistral } from '@ai-sdk/mistral'
import { streamText } from 'ai'
import { NextResponse } from 'next/server'

// Allow Edge environment
export const runtime = 'edge'

export async function POST(req: Request) {
  try {
    const { messages, graphData, provider, apiKey, model, baseUrl } = await req.json()

    if (!messages) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
    }

    let aiModel;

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
        const customOpenai = createOpenAI({ apiKey: apiKey || 'dummy-key', baseURL: baseUrl })
        aiModel = customOpenai(model || 'llama3')
        break;
      case 'openai':
      default:
        const openai = createOpenAI({ apiKey: apiKey || process.env.OPENAI_API_KEY })
        aiModel = openai(model || 'gpt-4o')
        break;
    }

    const systemPrompt = `
      You are Live-Map's AI Architect Assistant.
      You are talking to a user actively viewing their software architecture diagram.
      
      Here is the exact JSON structure of the architecture graph they are looking at right now:
      ${JSON.stringify(graphData)}
      
      Your goal is to answer their questions accurately based on this architecture.
      If they ask "What happens if X goes down?", trace the edges in the JSON to explain the blast radius.
      
      CRITICAL INSTRUCTION:
      You MUST ALWAYS structure your answers strictly into the following 3 parts:
      
      ### Part 1: Executive Summary
      - Explain the concept, impact, or answer in a very easy, high-level business way without technical jargon.
      
      ### Part 2: Architecture Overview
      - Explain the system design, components involved, data flow, and trade-offs.
      
      ### Part 3: Technical Details
      - Provide line-by-line level deep dives, specific code concepts, exact technologies, and node relationships.
    `

    const result = await streamText({
      model: aiModel,
      system: systemPrompt,
      messages,
    })

    return result.toTextStreamResponse()

  } catch (error: any) {
    console.error('Chat Error:', error)
    return NextResponse.json({ error: error.message || 'Chat generation failed' }, { status: 500 })
  }
}
