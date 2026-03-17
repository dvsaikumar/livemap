import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const repoUrl = searchParams.get('repoUrl')

  if (!repoUrl) {
    return NextResponse.json({ error: 'Repo URL is required' }, { status: 400 })
  }

  try {
    const supabase = await createClient()
    
    // First, find the repository id
    const { data: repo, error: repoError } = await supabase
      .from('repositories')
      .select('id')
      .eq('url', repoUrl)
      .single()

    if (repoError || !repo) {
      if (repoError?.code === 'PGRST116') {
         // No rows found -> no snapshots yet
         return NextResponse.json({ snapshots: [] })
      }
      throw repoError
    }

    // Then, fetch all snapshots for this repo, ordered by newest first
    const { data: snapshots, error: snapError } = await supabase
      .from('graph_snapshots')
      .select('id, commit_hash, generated_at, graph_json_blob')
      .eq('repository_id', repo.id)
      .order('generated_at', { ascending: false })

    if (snapError) throw snapError

    return NextResponse.json({ snapshots })

  } catch (error: any) {
    console.error('Error fetching snapshots:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
