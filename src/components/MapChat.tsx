import React, { useState, useEffect, useRef } from 'react'
import { MessageSquare, X, Send, Bot, User, Loader2, Download, Expand, Maximize2, FileText, File } from 'lucide-react'
import { createPortal } from 'react-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx'
import { saveAs } from 'file-saver'
import { marked } from 'marked'

export default function MapChat({ graphData, repoUrl }: { graphData: any; repoUrl?: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [llmConfig, setLlmConfig] = useState<any>({ provider: 'openai', apiKey: '' })
  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'exec' | 'arch' | 'tech'>('exec')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false)

  const exportToWord = async () => {
    if (messages.length === 0) return;
    
    const children: Paragraph[] = [
      new Paragraph({
        text: "Live-Map Architecture Discussion",
        heading: HeadingLevel.HEADING_1,
      }),
      new Paragraph({ text: "" })
    ];

    messages.forEach(m => {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: m.role === 'user' ? 'Human' : 'AI Architect',
              bold: true,
              size: 28, // 14pt
            })
          ],
          spacing: { before: 240, after: 120 }
        }),
        new Paragraph({
          text: m.content,
          spacing: { after: 240 }
        })
      );
    });

    const doc = new Document({
      sections: [{
        properties: {},
        children: children,
      }]
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "architecture_chat_export.docx");
    setIsExportMenuOpen(false);
  }

  const exportToPdf = async () => {
    if (messages.length === 0) return;
    setIsExportMenuOpen(false);
    
    try {
      // Dynamic import to avoid SSR issues with html2pdf accessing window
      const html2pdf = (await import('html2pdf.js')).default;
      
      const repoName = repoUrl
        ? repoUrl.replace(/\.git$/, '').split('/').slice(-2).join(' / ')
        : 'Architecture Analysis Report';

      const container = document.createElement('div');
      container.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
      
      const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      let html = `
        <div style="text-align: center; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb;">
          <h1 style="color: #1e1b4b; font-size: 28px; font-weight: 800; margin-bottom: 8px; letter-spacing: -0.025em;">${repoName}</h1>
          <p style="color: #6b7280; font-size: 14px; font-weight: 500;">AI Architecture Analysis  ·  Generated on ${dateStr}</p>
        </div>
      `;
      
      messages.forEach(m => {
        const isUser = m.role === 'user';
        const parsedHtml = marked.parse(m.content);
        
        html += `
          <div style="page-break-inside: avoid; break-inside: avoid; margin-bottom: 32px; padding: 24px; border-radius: 12px; background-color: ${isUser ? '#f1f5f9' : '#ffffff'}; border-left: ${isUser ? '6px solid #475569' : 'none'}; box-shadow: ${isUser ? 'none' : '0 1px 2px rgba(0,0,0,0.05)'};">
            <h3 style="margin-top: 0; margin-bottom: 16px; color: ${isUser ? '#334155' : '#4f46e5'}; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px;">
              ${isUser ? '👤 Human Inquiry' : '🤖 AI Architect Analysis'}
            </h3>
            <div style="font-size: 14px; line-height: 1.7; color: #334155;">
              ${parsedHtml}
            </div>
          </div>
        `;
      });
      
      container.innerHTML = `
        <style>
          .pdf-content { padding-top: 10px; }
          .pdf-content pre, .pdf-content code, .pdf-content blockquote, .pdf-content table, .pdf-content tr {
            page-break-inside: avoid;
            break-inside: avoid;
          }
          .pdf-content h1, .pdf-content h2, .pdf-content h3, .pdf-content h4 {
            page-break-after: avoid;
            break-after: avoid;
            margin-top: 24px;
            margin-bottom: 12px;
            color: #111827;
          }
          .pdf-content p { margin-bottom: 16px; }
          .pdf-content ul { margin-bottom: 16px; padding-left: 24px; list-style-type: disc; }
          .pdf-content li { margin-bottom: 6px; }
          .pdf-content pre {
            background-color: #f8fafc;
            padding: 16px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
            overflow-x: auto;
            font-size: 13px;
            margin-top: 16px;
            margin-bottom: 16px;
          }
          .pdf-content p code, .pdf-content li code {
            background-color: #f1f5f9;
            color: #4f46e5;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
            font-size: 13px;
          }
          .pdf-content pre code {
            background-color: transparent;
            color: inherit;
            padding: 0;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
          }
          .pdf-content strong { color: #111827; font-weight: 700; }
        </style>
        <div class="pdf-content">
          ${html}
        </div>
      `;
      
      const opt = {
        margin:       [0.8, 0.6, 0.8, 0.6] as [number, number, number, number],
        filename:     'architecture_chat_export.pdf',
        image:        { type: 'jpeg' as const, quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' as const },
        pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
      };

      (html2pdf().set(opt).from(container).toPdf().get('pdf').then((pdf: any) => {
        const totalPages = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          pdf.setPage(i);

          // Draw border
          pdf.setDrawColor(229, 231, 235); // gray-200
          pdf.setLineWidth(0.02);
          pdf.rect(0.3, 0.3, pdf.internal.pageSize.getWidth() - 0.6, pdf.internal.pageSize.getHeight() - 0.6);

          // Draw header line
          pdf.setDrawColor(229, 231, 235);
          pdf.setLineWidth(0.01);
          pdf.line(0.4, 0.6, pdf.internal.pageSize.getWidth() - 0.4, 0.6);
          // Add header text
          pdf.setFontSize(8);
          // @ts-ignore
          pdf.setTextColor(156, 163, 175);
          pdf.text(repoName, 0.4, 0.5);
          
          // Draw footer line
          pdf.line(0.4, pdf.internal.pageSize.getHeight() - 0.6, pdf.internal.pageSize.getWidth() - 0.4, pdf.internal.pageSize.getHeight() - 0.6);
          // Add footer text
          pdf.text('Page ' + i + ' of ' + totalPages, pdf.internal.pageSize.getWidth() - 1, pdf.internal.pageSize.getHeight() - 0.45);
        }
      }) as any).save();
    } catch (error) {
      console.error("PDF Export failed:", error);
      alert("Failed to generate PDF. Check console for details.");
    }
  }

  useEffect(() => {
    setLlmConfig({
      provider: localStorage.getItem('llm_provider') || 'openai',
      apiKey: localStorage.getItem('llm_api_key') || '',
      model: localStorage.getItem('llm_model') || 'gpt-4o',
      baseUrl: localStorage.getItem('llm_base_url') || '',
    })
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = { id: String(Date.now()), role: 'user', content: input }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          graphData,
          ...llmConfig
        })
      })

      if (!res.ok) throw new Error('API Error')
      
      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      let assistantContent = ''
      
      setMessages(current => [
        ...current, 
        { id: String(Date.now() + 1), role: 'assistant', content: '' }
      ])

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        
        const chunk = decoder.decode(value, { stream: true })
        assistantContent += chunk
        
        setMessages(current => {
          const msgs = [...current]
          if (msgs[msgs.length - 1].role === 'assistant') {
            msgs[msgs.length - 1].content = assistantContent
          }
          return msgs
        })
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(current => [
        ...current, 
        { id: String(Date.now() + 2), role: 'assistant', content: 'Connection error while contacting AI Architect.' }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages])

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="absolute bottom-6 right-6 bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-full shadow-2xl transition-transform hover:scale-105 z-50 flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-indigo-500/50"
      >
        <MessageSquare className="w-6 h-6" />
      </button>
    )
  }

  return (
    <div className="absolute bottom-6 right-6 w-96 max-h-[500px] h-[80vh] bg-white/95 backdrop-blur-xl border border-gray-200 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-gray-50/80">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-indigo-600" />
          <h3 className="text-gray-900 font-semibold text-sm">Architect AI Assistant</h3>
        </div>
        <div className="flex items-center gap-1 relative">
          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="text-gray-500 hover:text-indigo-600 transition-colors p-1.5 rounded-md hover:bg-gray-100 flex items-center gap-1"
              title="Export Chat Options"
            >
              <Download className="w-4 h-4" />
            </button>
            {isExportMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                <button 
                  onClick={exportToPdf}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-red-500" /> Export as PDF
                </button>
                <button 
                  onClick={exportToWord}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <File className="w-4 h-4 text-blue-500" /> Export as Word (.docx)
                </button>
              </div>
            )}
          </div>
          <div className="w-px h-4 bg-gray-300 mx-1"></div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-500 hover:text-gray-900 transition-colors p-1.5 rounded-md hover:bg-gray-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 text-xs mt-10">
            <Bot className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p>I memorized this infrastructure map.</p>
            <p className="mt-1">Try asking "What happens if the database goes down?"</p>
          </div>
        )}
        
        {messages.map((m) => (
          <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-6 h-6 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-indigo-600" />
              </div>
            )}
            
            <div className={`text-sm px-3 py-2 rounded-xl max-w-[80%] relative group ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-sm' 
                : 'bg-gray-50 text-gray-800 border border-gray-200 rounded-tl-sm cursor-pointer hover:bg-gray-100 transition-colors'
            }`}
             onClick={() => {
               if (m.role === 'assistant') {
                 setSelectedMessage(m.content)
                 setActiveTab('exec')
               }
             }}
            >
              {m.role === 'user' ? (
                <div className="whitespace-pre-wrap">{m.content}</div>
              ) : (
                <div className="prose prose-sm prose-indigo max-w-none text-gray-800 line-clamp-4 leading-relaxed">
                  <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      components={{
                         h3: ({node, ...props}) => <h3 className="text-indigo-700 font-bold mt-2 mb-1" {...props} />
                      }}
                  >
                      {m.content}
                  </ReactMarkdown>
                </div>
              )}
              
              {m.role === 'assistant' && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded border border-gray-200 shadow-sm text-indigo-600">
                  <Maximize2 className="w-3 h-3" />
                </div>
              )}
            </div>
            
            {m.role === 'user' && (
              <div className="w-6 h-6 rounded-md bg-indigo-100 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start gap-3">
            <div className="w-6 h-6 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="bg-gray-50 p-2 rounded-xl rounded-tl-sm border border-gray-200 flex items-center gap-2">
              <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
              <span className="text-xs text-gray-500">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form onSubmit={handleSubmit} className="p-3 bg-gray-50/50 border-t border-gray-200">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={!llmConfig.apiKey && llmConfig.provider !== 'custom' ? "Enter API Key in Settings first..." : "Ask about the architecture..."}
            disabled={(!llmConfig.apiKey && llmConfig.provider !== 'custom') || isLoading}
            className="w-full bg-white border border-gray-300 text-gray-900 text-sm rounded-lg pl-3 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={(!llmConfig.apiKey && llmConfig.provider !== 'custom') || isLoading || !input.trim()}
            className="absolute right-2 text-gray-400 hover:text-indigo-600 disabled:opacity-50 disabled:hover:text-gray-400 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Fullscreen Rich Text Modal */}
      {selectedMessage && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[999999] bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8">
          <div className="bg-white max-w-4xl w-full max-h-full rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                   <Bot className="w-5 h-5 text-indigo-600" />
                </div>
                <h2 className="text-lg font-bold text-gray-900">Architect Response Details</h2>
              </div>
              <button onClick={() => setSelectedMessage(null)} className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            {(() => {
              const execMatch = selectedMessage.match(/### Part 1:[^\n]*\n([\s\S]*?)(?=### Part 2:|$)/);
              const archMatch = selectedMessage.match(/### Part 2:[^\n]*\n([\s\S]*?)(?=### Part 3:|$)/);
              const techMatch = selectedMessage.match(/### Part 3:[^\n]*\n([\s\S]*?)$/);

              const hasTabs = execMatch || archMatch || techMatch;

              if (!hasTabs) {
                return (
                  <div className="p-8 overflow-y-auto w-full prose prose-lg prose-indigo max-w-none prose-headings:font-bold prose-h3:text-indigo-700 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-p:leading-relaxed prose-p:my-5 prose-li:leading-relaxed prose-a:text-indigo-600 prose-code:font-mono prose-code:bg-indigo-50 prose-code:text-indigo-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit prose-pre:bg-gray-50 prose-pre:text-gray-900 prose-pre:p-6 prose-pre:rounded-xl prose-pre:shadow-sm prose-pre:my-8 prose-pre:border prose-pre:border-gray-200">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{selectedMessage}</ReactMarkdown>
                  </div>
                )
              }

              return (
                <div className="flex flex-col h-full overflow-hidden flex-1">
                  <div className="flex border-b border-gray-200 bg-gray-50/50 px-4 pt-2 shrink-0 overflow-x-auto">
                    <button 
                      onClick={() => setActiveTab('exec')}
                      className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'exec' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}`}
                    >
                      Executive Summary
                    </button>
                    <button 
                      onClick={() => setActiveTab('arch')}
                      className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'arch' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}`}
                    >
                      Architecture Overview
                    </button>
                    <button 
                      onClick={() => setActiveTab('tech')}
                      className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${activeTab === 'tech' ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'}`}
                    >
                      Technical Details
                    </button>
                  </div>
                  <div className="p-8 overflow-y-auto w-full prose prose-lg prose-indigo max-w-none prose-headings:font-bold prose-h3:text-indigo-700 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-p:leading-relaxed prose-p:my-5 prose-li:leading-relaxed prose-a:text-indigo-600 prose-code:font-mono prose-code:bg-indigo-50 prose-code:text-indigo-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit prose-pre:bg-gray-50 prose-pre:text-gray-900 prose-pre:p-6 prose-pre:rounded-xl prose-pre:shadow-sm prose-pre:my-8 prose-pre:border prose-pre:border-gray-200">
                    {activeTab === 'exec' && <ReactMarkdown remarkPlugins={[remarkGfm]}>{execMatch ? execMatch[1].trim() : "No Executive Summary provided."}</ReactMarkdown>}
                    {activeTab === 'arch' && <ReactMarkdown remarkPlugins={[remarkGfm]}>{archMatch ? archMatch[1].trim() : "No Architecture Overview provided."}</ReactMarkdown>}
                    {activeTab === 'tech' && <ReactMarkdown remarkPlugins={[remarkGfm]}>{techMatch ? techMatch[1].trim() : "No Technical Details provided."}</ReactMarkdown>}
                  </div>
                </div>
              )
            })()}

            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 shrink-0 flex justify-end">
               <button onClick={() => setSelectedMessage(null)} className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-sm hover:bg-indigo-700 transition-colors">
                 Close Detailed View
               </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
