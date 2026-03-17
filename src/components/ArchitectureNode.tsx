import React, { memo, useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Database, Server, Box, Globe, Cpu, CheckCircle, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const typeIcons: Record<string, any> = {
  database: Database,
  service: Server,
  queue: Box,
  externalApi: Globe,
  frontend: Cpu,
  gateway: Globe
};

const typeColors: Record<string, string> = {
  database: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  service: 'bg-blue-50 text-blue-700 border-blue-200',
  queue: 'bg-amber-50 text-amber-700 border-amber-200',
  externalApi: 'bg-purple-50 text-purple-700 border-purple-200',
  frontend: 'bg-pink-50 text-pink-700 border-pink-200',
  gateway: 'bg-cyan-50 text-cyan-700 border-cyan-200'
};

const ArchitectureNode = ({ data, type, isConnectable }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const Icon = typeIcons[data.nodeType] || Server;
  const colorClass = typeColors[data.nodeType] || typeColors.service;
  const riskClass = data.showRisk && data.riskScore && data.riskScore > 70 
    ? 'ring-2 ring-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
    : data.showRisk && data.riskScore && data.riskScore > 40
    ? 'ring-2 ring-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
    : data.showRisk
    ? 'ring-1 ring-emerald-500 shadow-md'
    : 'border-gray-200 shadow-sm';

  return (
    <div 
      className={`px-5 py-4 rounded-xl border bg-white/95 backdrop-blur-md min-w-[280px] transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer ${colorClass} ${riskClass}`}
      onClick={() => data.detailedExplanation && setIsModalOpen(true)}
    >
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-gray-400 border-2 border-white" />
      
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg bg-white border ${colorClass.split(' ')[2]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-gray-900">{data.label}</h3>
          <p className="text-xs uppercase font-bold tracking-wider opacity-70">{data.nodeType}</p>
        </div>
      </div>

      <div className="text-sm text-gray-700 mb-4 leading-relaxed font-medium">
        {data.description}
      </div>

      {data.technologies && data.technologies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-200">
          {data.technologies.map((tech: string, i: number) => (
            <span key={i} className="text-[11px] font-semibold bg-gray-50 text-gray-700 px-2 py-1 rounded-md border border-gray-200">
              {tech}
            </span>
          ))}
        </div>
      )}

      {data.showRisk && data.healthStatus && (
        <div className="absolute -top-2 -right-2 bg-white rounded-full cursor-help shadow-sm border border-gray-200" title={`Health: ${data.healthStatus} | Risk Score: ${data.riskScore}`}>
            <CheckCircle className={`w-6 h-6 ${data.healthStatus === 'critical' ? 'text-red-500' : data.healthStatus === 'warning' ? 'text-amber-500' : 'text-emerald-500'}`} />
        </div>
      )}

      {/* Fullscreen Rich Text Modal */}
      {isModalOpen && data.detailedExplanation && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[999999] bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8 cursor-default" onClick={(e) => e.stopPropagation()}>
          <div className="bg-white max-w-3xl w-full max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className={`px-6 py-4 border-b flex items-center justify-between shrink-0 ${colorClass.split(' ')[0]} border-b-${colorClass.split('-')[1]}-200`}>
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white shadow-sm border ${colorClass.split(' ')[2]}`}>
                  <Icon className={`w-5 h-5 ${colorClass.split(' ')[1]}`} />
                </div>
                <div>
                   <h2 className="text-lg font-bold text-gray-900 leading-tight">{data.label}</h2>
                   <p className="text-xs uppercase font-bold tracking-wider opacity-70">{data.nodeType}</p>
                </div>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/50 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto w-full prose prose-lg prose-indigo max-w-none prose-headings:font-bold prose-h3:text-indigo-700 prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4 prose-p:leading-relaxed prose-p:my-5 prose-li:leading-relaxed prose-a:text-indigo-600 prose-code:font-mono prose-code:bg-indigo-50 prose-code:text-indigo-700 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-inherit prose-pre:bg-gray-50 prose-pre:text-gray-900 prose-pre:p-6 prose-pre:rounded-xl prose-pre:shadow-sm prose-pre:my-8 prose-pre:border prose-pre:border-gray-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {data.detailedExplanation}
              </ReactMarkdown>
            </div>

            {data.sourceFiles && data.sourceFiles.length > 0 && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 shrink-0">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Source Files</span>
                <div className="flex flex-wrap gap-2">
                  {data.sourceFiles.map((file: string, i: number) => (
                    <span key={i} className="text-xs font-mono text-gray-600 bg-white px-2.5 py-1.5 rounded-md border border-gray-200 shadow-sm">
                      {file}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-gray-400 border-2 border-white" />
    </div>
  );
};

export default memo(ArchitectureNode);
