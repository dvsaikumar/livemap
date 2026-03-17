// src/LiveArchViewer.tsx
import { useEffect } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

// src/ArchitectureNode.tsx
import { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { Database, Server, Box, Globe, Cpu, CheckCircle } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
var typeIcons = {
  database: Database,
  service: Server,
  queue: Box,
  externalApi: Globe,
  frontend: Cpu,
  gateway: Globe
};
var typeColors = {
  database: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  service: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  queue: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  externalApi: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  frontend: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  gateway: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30"
};
var ArchitectureNode = ({ data, type, isConnectable }) => {
  const Icon = typeIcons[data.nodeType] || Server;
  const colorClass = typeColors[data.nodeType] || typeColors.service;
  const riskClass = data.showRisk && data.riskScore && data.riskScore > 70 ? "ring-2 ring-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : data.showRisk && data.riskScore && data.riskScore > 40 ? "ring-2 ring-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]" : data.showRisk ? "ring-1 ring-emerald-500" : "border-zinc-800";
  return /* @__PURE__ */ jsxs("div", { className: `px-4 py-3 shadow-xl rounded-xl border bg-zinc-950/90 backdrop-blur-md min-w-[200px] transition-all hover:-translate-y-1 hover:shadow-2xl ${colorClass} ${riskClass}`, children: [
    /* @__PURE__ */ jsx(Handle, { type: "target", position: Position.Top, isConnectable, className: "w-3 h-3 bg-zinc-700 border-2 border-zinc-950" }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-2", children: [
      /* @__PURE__ */ jsx("div", { className: `p-2 rounded-lg bg-zinc-900 border ${colorClass.split(" ")[2]}`, children: /* @__PURE__ */ jsx(Icon, { className: "w-4 h-4" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-sm font-bold text-zinc-100", children: data.label }),
        /* @__PURE__ */ jsx("p", { className: "text-[10px] uppercase font-bold tracking-wider opacity-70", children: data.nodeType })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "text-xs text-zinc-400 mb-3 leading-relaxed", children: data.description }),
    data.technologies && data.technologies.length > 0 && /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1 mt-2 pt-2 border-t border-zinc-800/50", children: data.technologies.map((tech, i) => /* @__PURE__ */ jsx("span", { className: "text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded-md border border-zinc-800", children: tech }, i)) }),
    data.showRisk && data.healthStatus && /* @__PURE__ */ jsx("div", { className: "absolute -top-2 -right-2 bg-zinc-900 rounded-full cursor-help", title: `Health: ${data.healthStatus} | Risk Score: ${data.riskScore}`, children: /* @__PURE__ */ jsx(CheckCircle, { className: `w-5 h-5 ${data.healthStatus === "critical" ? "text-red-500" : data.healthStatus === "warning" ? "text-amber-500" : "text-emerald-500"}` }) }),
    /* @__PURE__ */ jsx(Handle, { type: "source", position: Position.Bottom, isConnectable, className: "w-3 h-3 bg-zinc-700 border-2 border-zinc-950" })
  ] });
};
var ArchitectureNode_default = memo(ArchitectureNode);

// src/CustomEdge.tsx
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath } from "@xyflow/react";
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  label
}) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsx2(BaseEdge, { path: edgePath, markerEnd, style: { ...style, strokeWidth: 2, stroke: "#52525b" } }),
    label && /* @__PURE__ */ jsx2(EdgeLabelRenderer, { children: /* @__PURE__ */ jsx2(
      "div",
      {
        style: {
          position: "absolute",
          transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
          pointerEvents: "all"
        },
        className: "nodrag nopan bg-zinc-900 text-[10px] text-zinc-300 px-2 py-1 rounded-full border border-zinc-700 font-mono font-medium shadow-lg z-20",
        children: label
      }
    ) })
  ] });
}

// src/layout.ts
import dagre from "dagre";
import { Position as Position2 } from "@xyflow/react";
var getLayoutedElements = (nodes, edges, direction = "TB") => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  const isHorizontal = direction === "LR";
  dagreGraph.setGraph({ rankdir: direction });
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 300, height: 150 });
  });
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });
  dagre.layout(dagreGraph);
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? Position2.Left : Position2.Top,
      sourcePosition: isHorizontal ? Position2.Right : Position2.Bottom,
      position: {
        x: nodeWithPosition.x - 300 / 2,
        y: nodeWithPosition.y - 150 / 2
      }
    };
  });
  return { nodes: layoutedNodes, edges };
};

// src/LiveArchViewer.tsx
import { jsx as jsx3, jsxs as jsxs3 } from "react/jsx-runtime";
var nodeTypes = {
  service: ArchitectureNode_default,
  database: ArchitectureNode_default,
  queue: ArchitectureNode_default,
  frontend: ArchitectureNode_default,
  externalApi: ArchitectureNode_default,
  gateway: ArchitectureNode_default
};
var edgeTypes = {
  custom: CustomEdge
};
function LiveArchViewer({
  graphData,
  className = "w-full h-[600px] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl bg-zinc-950 mt-8 relative",
  theme = "dark",
  showRiskHeatmap = false
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  useEffect(() => {
    setNodes(
      (nds) => nds.map((n) => ({
        ...n,
        data: {
          ...n.data,
          showRisk: showRiskHeatmap
        }
      }))
    );
  }, [showRiskHeatmap, setNodes]);
  useEffect(() => {
    if (!graphData || !graphData.nodes.length) return;
    const initialNodes = graphData.nodes.map((n) => ({
      id: n.id,
      type: "service",
      data: {
        ...n.data,
        nodeType: n.type,
        showRisk: showRiskHeatmap
      },
      position: { x: 0, y: 0 }
    }));
    const initialEdges = graphData.edges.map((e) => ({
      id: e.id || `${e.source}-${e.target}`,
      source: e.source,
      target: e.target,
      label: e.label,
      type: "custom",
      animated: e.animated || false,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: theme === "dark" ? "#52525b" : "#a1a1aa"
      }
    }));
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      initialNodes,
      initialEdges,
      "TB"
    );
    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
  }, [graphData, setNodes, setEdges, theme]);
  const bgColor = theme === "dark" ? "bg-zinc-950" : "bg-gray-50";
  return /* @__PURE__ */ jsx3("div", { className: `${className} ${bgColor}`, children: /* @__PURE__ */ jsxs3(
    ReactFlow,
    {
      nodes,
      edges,
      onNodesChange,
      onEdgesChange,
      nodeTypes,
      edgeTypes,
      fitView: true,
      className: bgColor,
      children: [
        /* @__PURE__ */ jsx3(Background, { color: theme === "dark" ? "#27272a" : "#e4e4e7", gap: 20, size: 1 }),
        /* @__PURE__ */ jsx3(
          Controls,
          {
            className: theme === "dark" ? "bg-zinc-900 border-zinc-800 fill-zinc-400" : "bg-white border-gray-200 fill-gray-500",
            position: "bottom-left"
          }
        )
      ]
    }
  ) });
}
export {
  LiveArchViewer
};
