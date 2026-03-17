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
import ArchitectureNode from './ArchitectureNode'
import CustomEdge from './CustomEdge'
import { getLayoutedElements } from './layout'

// Export types to be used by the consumer
export interface GraphData {
  nodes: any[];
  edges: any[];
}

export interface LiveArchProps {
  graphData: GraphData;
  className?: string;
  theme?: 'dark' | 'light';
  showRiskHeatmap?: boolean;
}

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

export function LiveArchViewer({
  graphData,
  className = "w-full h-[600px] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl bg-zinc-950 mt-8 relative",
  theme = 'dark',
  showRiskHeatmap = false
}: LiveArchProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  // Propagate Risk Toggle to all nodes
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: {
          ...n.data,
          showRisk: showRiskHeatmap
        }
      }))
    )
  }, [showRiskHeatmap, setNodes])

  useEffect(() => {
    if (!graphData || !graphData.nodes.length) return

    const initialNodes = graphData.nodes.map((n) => ({
      id: n.id,
      type: 'service', 
      data: {
        ...n.data,
        nodeType: n.type,
        showRisk: showRiskHeatmap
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
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: theme === 'dark' ? '#52525b' : '#a1a1aa',
      },
    }))

    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      initialNodes,
      initialEdges,
      'TB' 
    )

    setNodes(layoutedNodes)
    setEdges(layoutedEdges)
  }, [graphData, setNodes, setEdges, theme])

  const bgColor = theme === 'dark' ? 'bg-zinc-950' : 'bg-gray-50'

  return (
    <div className={`${className} ${bgColor}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        className={bgColor}
      >
        <Background color={theme === 'dark' ? "#27272a" : "#e4e4e7"} gap={20} size={1} />
        <Controls
          className={theme === 'dark' ? "bg-zinc-900 border-zinc-800 fill-zinc-400" : "bg-white border-gray-200 fill-gray-500"}
          position="bottom-left"
        />
      </ReactFlow>
    </div>
  )
}
