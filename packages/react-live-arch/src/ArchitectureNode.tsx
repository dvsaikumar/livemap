import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Database, Server, Box, Globe, Cpu, CheckCircle } from 'lucide-react';

const typeIcons: Record<string, any> = {
  database: Database,
  service: Server,
  queue: Box,
  externalApi: Globe,
  frontend: Cpu,
  gateway: Globe
};

const typeColors: Record<string, string> = {
  database: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  service: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  queue: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  externalApi: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  frontend: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  gateway: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30'
};

const ArchitectureNode = ({ data, type, isConnectable }: any) => {
  const Icon = typeIcons[data.nodeType] || Server;
  const colorClass = typeColors[data.nodeType] || typeColors.service;
  const riskClass = data.showRisk && data.riskScore && data.riskScore > 70 
    ? 'ring-2 ring-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' 
    : data.showRisk && data.riskScore && data.riskScore > 40
    ? 'ring-2 ring-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
    : data.showRisk
    ? 'ring-1 ring-emerald-500'
    : 'border-zinc-800';

  return (
    <div className={`px-4 py-3 shadow-xl rounded-xl border bg-zinc-950/90 backdrop-blur-md min-w-[200px] transition-all hover:-translate-y-1 hover:shadow-2xl ${colorClass} ${riskClass}`}>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} className="w-3 h-3 bg-zinc-700 border-2 border-zinc-950" />
      
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg bg-zinc-900 border ${colorClass.split(' ')[2]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-zinc-100">{data.label}</h3>
          <p className="text-[10px] uppercase font-bold tracking-wider opacity-70">{data.nodeType}</p>
        </div>
      </div>

      <div className="text-xs text-zinc-400 mb-3 leading-relaxed">
        {data.description}
      </div>

      {data.technologies && data.technologies.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2 pt-2 border-t border-zinc-800/50">
          {data.technologies.map((tech: string, i: number) => (
            <span key={i} className="text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded-md border border-zinc-800">
              {tech}
            </span>
          ))}
        </div>
      )}

      {data.showRisk && data.healthStatus && (
        <div className="absolute -top-2 -right-2 bg-zinc-900 rounded-full cursor-help" title={`Health: ${data.healthStatus} | Risk Score: ${data.riskScore}`}>
            <CheckCircle className={`w-5 h-5 ${data.healthStatus === 'critical' ? 'text-red-500' : data.healthStatus === 'warning' ? 'text-amber-500' : 'text-emerald-500'}`} />
        </div>
      )}

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} className="w-3 h-3 bg-zinc-700 border-2 border-zinc-950" />
    </div>
  );
};

export default memo(ArchitectureNode);
