'use client'

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  MarkerType,
  type Node,
  type Edge
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Maximize, Minimize } from 'lucide-react'
import ArchitectureNode from './ArchitectureNode'
import CustomEdge from './CustomEdge'
import MapChat from './MapChat'
import { getLayoutedElements } from '@/utils/layout'

const nodeTypes = {
  service: ArchitectureNode,
  database: ArchitectureNode,
  queue: ArchitectureNode,
  frontend: ArchitectureNode,
  externalApi: ArchitectureNode,
  gateway: ArchitectureNode
}

const edgeTypes = {
  custom: CustomEdge,
}

export default function ArchitectureMap({
  graphData,
  repoUrl,
}: {
  graphData: { nodes: any[]; edges: any[] }
  repoUrl?: string
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])
  const [showRisk, setShowRisk] = useState(false)
  const [isFullScreen, setIsFullScreen] = useState(false)

  // Propagate Risk Toggle to all nodes
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: {
          ...n.data,
          showRisk
        }
      }))
    )
  }, [showRisk, setNodes])

  useEffect(() => {
    if (!graphData || !graphData.nodes.length) return

    // 1. Format raw LLM output explicitly into React Flow structure
    const initialNodes = graphData.nodes.map((n) => ({
      id: n.id,
      type: 'service', // Maps to our custom nodeTypes.service which renders any shape
      data: {
        ...n.data,
        nodeType: n.type,
        showRisk
      },
      position: { x: 0, y: 0 },
    }))

    const initialEdges = graphData.edges.map((e) => ({
      id: e.id || `${e.source}-${e.target}`,
      source: e.source,
      target: e.target,
      label: e.label,
      type: 'custom',
      animated: e.animated || false,
      data: e,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#9ca3af',
      },
    }))

    // 2. Pass unpositioned nodes to Dagre for Auto-Layout Calculation
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      initialNodes,
      initialEdges,
      'TB' // Top to Bottom layout
    )

    setNodes(layoutedNodes)
    setEdges(layoutedEdges)
  }, [graphData, setNodes, setEdges])

  // Determine container classes based on fullscreen state
  const containerClasses = isFullScreen
    ? "fixed inset-0 z-[100] bg-gray-50 flex flex-col"
    : "w-full flex-1 min-h-[600px] border border-gray-200 rounded-2xl overflow-hidden shadow-sm bg-gray-50 relative"

  return (
    <div className={containerClasses}>
      <div className={isFullScreen ? "flex-1 relative" : "absolute inset-0"}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          fitView
          className="bg-white"
        >
          {/* Subtle grid background for the canvas */}
          <Background color="#e5e7eb" gap={20} size={1} />
          
          {/* Standard UI navigation controls */}
          <Controls
            className="bg-white border-gray-200 fill-gray-500 drop-shadow-sm"
            position="bottom-left"
          />

          {/* Phase 5: Risk Toggle Panel */}
          <Panel position="top-left" className="bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-sm border border-gray-200 flex items-center gap-3">
            <span className="text-gray-800 text-sm font-semibold tracking-tight">Map Controls</span>
            <div className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">Risk Heatmap:</span>
              <button
                onClick={() => setShowRisk(!showRisk)}
                className={`text-xs px-3 py-1 font-bold rounded-lg transition-all shadow-sm ${showRisk ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-gray-50 text-gray-600 border border-gray-200 hover:text-gray-900 hover:bg-gray-100'}`}
              >
                {showRisk ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="h-4 w-px bg-gray-300" />
            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="text-gray-500 hover:text-indigo-600 p-1 rounded-md transition-colors"
              title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullScreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </Panel>
        </ReactFlow>
      </div>

      {/* Phase 5: Direct Architecture Q&A */}
      <MapChat graphData={graphData} repoUrl={repoUrl} />
    </div>
  )
}
