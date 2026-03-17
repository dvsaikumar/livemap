'use client'

import { useState, useEffect } from 'react'
import { Save, Check } from 'lucide-react'

export default function SettingsPage() {
  const [provider, setProvider] = useState('openai')
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState('')
  const [model, setModel] = useState('gpt-4o')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    // Load existing settings
    const storedProvider = localStorage.getItem('llm_provider') || 'openai'
    const storedApiKey = localStorage.getItem('llm_api_key') || ''
    const storedBaseUrl = localStorage.getItem('llm_base_url') || ''
    const storedModel = localStorage.getItem('llm_model') || 'gpt-4o'
    
    setProvider(storedProvider)
    setApiKey(storedApiKey)
    setBaseUrl(storedBaseUrl)
    setModel(storedModel)
  }, [])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    
    localStorage.setItem('llm_provider', provider)
    localStorage.setItem('llm_api_key', apiKey)
    localStorage.setItem('llm_base_url', baseUrl)
    localStorage.setItem('llm_model', model)
    
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="w-full max-w-2xl mt-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Settings</h1>
        <p className="text-zinc-400">Manage your LLM providers and API keys securely in your browser.</p>
      </div>

      <form onSubmit={handleSave} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">AI Provider</label>
          <select 
            value={provider} 
            onChange={(e) => {
              setProvider(e.target.value)
              // Auto-set default models for convenience
              if (e.target.value === 'openai') setModel('gpt-4o')
              else if (e.target.value === 'anthropic') setModel('claude-3-5-sonnet-latest')
              else if (e.target.value === 'google') setModel('gemini-1.5-pro-latest')
              else if (e.target.value === 'mistral') setModel('mistral-large-latest')
              else if (e.target.value === 'custom') setModel('llama3')
            }}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-blue-500"
          >
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic (Claude)</option>
            <option value="google">Google (Gemini)</option>
            <option value="mistral">Mistral AI</option>
            <option value="custom">Custom (Ollama / LM Studio)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">Model Name</label>
          <input 
            type="text" 
            value={model} 
            onChange={(e) => setModel(e.target.value)}
            placeholder="e.g. gpt-4o, claude-3-5-sonnet-latest"
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2">API Key</label>
          <input 
            type="password" 
            value={apiKey} 
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={`Enter your ${provider !== 'custom' ? provider : ''} API Key`}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
          />
          <p className="text-xs text-zinc-500 mt-2">
            Keys are stored solely in your local browser storage and never saved to a database.
          </p>
        </div>

        {provider === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">Base URL</label>
            <input 
              type="url" 
              value={baseUrl} 
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="http://localhost:11434/v1 (for Ollama)"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-blue-500"
            />
            <p className="text-xs text-zinc-500 mt-2">
              Ensure your local runner supports the OpenAI standard API format.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-zinc-800 flex justify-end">
          <button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-xl flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
