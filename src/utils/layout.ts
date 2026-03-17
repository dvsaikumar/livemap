import dagre from 'dagre'
import { Node, Edge, Position } from '@xyflow/react'

export const getLayoutedElements = (nodes: Node[], edges: Edge[], direction = 'TB') => {
  const dagreGraph = new dagre.graphlib.Graph()
  dagreGraph.setDefaultEdgeLabel(() => ({}))

  const isHorizontal = direction === 'LR'
  dagreGraph.setGraph({ rankdir: direction })

  nodes.forEach((node) => {
    // Estimating standard dimensions of our custom node to space them nicely
    dagreGraph.setNode(node.id, { width: 300, height: 150 })
  })

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target)
  })

  dagre.layout(dagreGraph)

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id)

    // React Flow handles positioning differently, shift anchor to center
    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: nodeWithPosition.x - 300 / 2,
        y: nodeWithPosition.y - 150 / 2,
      },
    }
  })

  return { nodes: layoutedNodes, edges }
}
