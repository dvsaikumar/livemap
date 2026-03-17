'use client'

import { useState } from 'react'
import { Github, Loader2 } from 'lucide-react'
import ArchitectureMap from '@/components/ArchitectureMap'
import TimeTravelSlider from '@/components/TimeTravelSlider'

export default function DashboardPage() {
  const [repoUrl, setRepoUrl] = useState('')
  const [isIngesting, setIsIngesting] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [snapshots, setSnapshots] = useState<any[]>([])
  const [currentSnapshotIndex, setCurrentSnapshotIndex] = useState(0)

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!repoUrl) return

    setIsIngesting(true)
    setError('')
    setResult(null)

    try {
      const [historyRes, ingestRes] = await Promise.all([
        fetch(`/api/snapshots?repoUrl=${encodeURIComponent(repoUrl)}`),
        fetch('/api/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ repoUrl }),
        })
      ])

      const historyData = await historyRes.json()
      const data = await ingestRes.json()
      
      if (!ingestRes.ok) {
        throw new Error(data.error || 'Failed to ingest repository')
      }

      setResult(data)
      if (historyData.snapshots && historyData.snapshots.length > 0) {
        setSnapshots(historyData.snapshots)
        setCurrentSnapshotIndex(0)
      } else {
        setSnapshots([])
        setCurrentSnapshotIndex(0)
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsIngesting(false)
    }
  }

  return (
    <div className="w-full h-full flex flex-col pt-8">
      <div className="w-full max-w-4xl mx-auto px-4 shrink-0">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
            Map Your Architecture
          </h1>
          <p className="text-gray-600 text-lg">
            Paste a public or private GitHub repository URL to dynamically reverse-engineer its architecture.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-6">
        <form onSubmit={handleIngest} className="flex gap-4 items-center">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Github className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="url"
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl bg-gray-50 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="e.g., https://github.com/dvsaikumar/livemap"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={isIngesting || !repoUrl}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isIngesting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Render Map'}
          </button>
        </form>
      </div>

      {/* Result / Error Display */}
      {error && (
        <div className="mt-8 p-4 bg-red-900/30 border border-red-800 rounded-xl text-red-200">
          <p className="font-medium">Error analyzing repository:</p>
          <p className="text-sm mt-1 opacity-80">{error}</p>
        </div>
      )}

      {result && !result.graph && (
        <div className="mt-8 p-6 bg-white border border-gray-200 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Ingestion Complete!</h3>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
              {result.filesAnalyzed || 0} files found
            </span>
          </div>
          
          <div className="mb-4">
             <button
                onClick={async () => {
                  setIsIngesting(true);
                  setError('');
                  try {
                    const provider = localStorage.getItem('llm_provider') || 'openai'
                    const apiKey = localStorage.getItem('llm_api_key') || ''
                    const model = localStorage.getItem('llm_model') || 'gpt-4o'
                    const baseUrl = localStorage.getItem('llm_base_url') || ''

                    if (!apiKey && provider !== 'custom') {
                      alert('Please configure your API Key in the Settings page first.')
                      setIsIngesting(false)
                      return
                    }

                    const res = await fetch('/api/analyze', {
                      method: 'POST',
                      headers: {'Content-Type': 'application/json'},
                      body: JSON.stringify({ files: result.files, repoUrl, provider, apiKey, model, baseUrl })
                    });
                    const analysisData = await res.json();
                    
                    if (!res.ok) throw new Error(analysisData.error);
                    
                    // Create synthetic snapshot for immediate insertion
                    const newSnapshot = {
                      id: Date.now().toString(),
                      commit_hash: 'New Analysis',
                      generated_at: new Date().toISOString(),
                      graph_json_blob: analysisData.graph
                    }
                    setSnapshots(prev => [newSnapshot, ...prev])
                    setCurrentSnapshotIndex(0)
                    
                    // Update state to hide raw files display
                    setResult((prev: any) => ({ ...prev, graph: analysisData.graph }))

                  } catch (err: any) {
                    setError(err.message);
                  } finally {
                    setIsIngesting(false);
                  }
                }}
                disabled={isIngesting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isIngesting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Start AI Architect Analysis'}
             </button>
          </div>
          
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4 max-h-32 overflow-y-auto font-mono text-xs text-gray-600">
             {result.files && result.files.map((f: any, i: number) => (
                <div key={i} className="mb-2 truncate text-blue-600 font-medium">{f.path}</div>
             ))}
          </div>
        </div>
      )}

      {/* Time Travel Slider */}
      {snapshots.length > 0 && (
        <TimeTravelSlider
          snapshots={snapshots}
          currentIndex={currentSnapshotIndex}
          onChange={setCurrentSnapshotIndex}
        />
      )}

      </div>

      {/* Render the extracted Map */}
      <div className="w-full flex-1 flex flex-col relative px-4 pb-4">
        {(snapshots.length > 0 || (result && result.graph)) && (
          <ArchitectureMap graphData={snapshots.length > 0 ? snapshots[currentSnapshotIndex].graph_json_blob : result.graph} repoUrl={repoUrl} />
        )}
      </div>
    </div>
  )
}

