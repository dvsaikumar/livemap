import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { Octokit } from 'octokit'

// A list of file patterns that strongly indicate architectural structure
const CRITICAL_FILES = [
  'package.json',
  'pom.xml',
  'requirements.txt',
  'docker-compose.yml',
  'docker-compose.yaml',
  'vercel.json',
  'Dockerfile'
]

// Directories to outright ignore to save fetching time and token limits
const IGNORED_DIRS = [
  '.git',
  '.next',
  'node_modules',
  'dist',
  'build',
  'public',
  '__pycache__',
  'venv',
  'static'
]

export async function POST(req: Request) {
  try {
    const { repoUrl } = await req.json()
    
    if (!repoUrl) {
      return NextResponse.json({ error: 'Repository URL is required' }, { status: 400 })
    }

    // Parse the Owner and Repo name from the URL
    // e.g. https://github.com/dvsaikumar/livemap -> dvsaikumar, livemap
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) {
      return NextResponse.json({ error: 'Invalid GitHub URL format' }, { status: 400 })
    }

    const [, owner, repo] = match

    // 1. Authenticate with Supabase to get the User's GitHub Provider Token
    const supabase = await createClient()
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()

    if (sessionError || !session) {
      return NextResponse.json({ error: 'Unauthorized to access this API' }, { status: 401 })
    }

    const providerToken = session.provider_token

    // Initialize Octokit. Proceed without token if missing, but private repos will fail.
    // Ensure you requested 'repo' scope during auth!
    const octokit = new Octokit({
      auth: providerToken,
    })

    // 2. Fetch the Default Branch
    const { data: repoData } = await octokit.rest.repos.get({
      owner,
      repo,
    })
    
    const defaultBranch = repoData.default_branch

    // 3. Get the Tree recursively
    const { data: treeData } = await octokit.rest.git.getTree({
      owner,
      repo,
      tree_sha: defaultBranch,
      recursive: 'true' // Caution: Large repos might be truncated
    })

    const extractedFiles = []
    
    // 4. Filter Tree
    // Get architecture meta files AND core logic entries (e.g., matching ts, js, py, go configs)
    const targetFiles = treeData.tree.filter((node) => {
      if (node.type !== 'blob' || !node.path) return false
      
      // Stop checking if in ignored dir
      if (IGNORED_DIRS.some(dir => node.path!.split('/').includes(dir))) return false

      const fileName = node.path.split('/').pop() || ''
      
      // Keep structural metadata configs
      if (CRITICAL_FILES.includes(fileName)) return true
      
      // Keep typical entry points or router files
      if (/^(index|main|app|server|route)\.(ts|js|go|py)$/i.test(fileName)) return true
      
      return false
    })

    // 5. Fetch Content for target files
    // Limit to fetching maximum files to prevent rate limiting in this phase
    const MAX_FILES = 15
    const filesToFetch = targetFiles.slice(0, MAX_FILES)

    for (const fileNode of filesToFetch) {
      if (!fileNode.path) continue

      try {
        const { data: fileData } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path: fileNode.path,
        })

        if (!Array.isArray(fileData) && fileData.type === 'file' && fileData.content) {
          // GitHub API returns Base64 encoded content
          const content = Buffer.from(fileData.content, 'base64').toString('utf8')
          
          extractedFiles.push({
            path: fileNode.path,
            content: content
          })
        }
      } catch (err) {
        console.error(`Failed to fetch content for ${fileNode.path}`, err)
      }
    }

    return NextResponse.json({
      success: true,
      repo: `${owner}/${repo}`,
      filesAnalyzed: extractedFiles.length,
      files: extractedFiles
    })

  } catch (err: any) {
    console.error('Ingestion Error:', err)
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 })
  }
}
