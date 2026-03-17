var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  LiveArchViewer: () => LiveArchViewer
});
module.exports = __toCommonJS(index_exports);

// src/LiveArchViewer.tsx
var import_react5 = require("react");
var import_react6 = require("@xyflow/react");
var import_style = require("@xyflow/react/dist/style.css");

// src/ArchitectureNode.tsx
var import_react = require("react");
var import_react2 = require("@xyflow/react");
var import_lucide_react = require("lucide-react");
var import_jsx_runtime = require("react/jsx-runtime");
var typeIcons = {
  database: import_lucide_react.Database,
  service: import_lucide_react.Server,
  queue: import_lucide_react.Box,
  externalApi: import_lucide_react.Globe,
  frontend: import_lucide_react.Cpu,
  gateway: import_lucide_react.Globe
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
  const Icon = typeIcons[data.nodeType] || import_lucide_react.Server;
  const colorClass = typeColors[data.nodeType] || typeColors.service;
  const riskClass = data.showRisk && data.riskScore && data.riskScore > 70 ? "ring-2 ring-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : data.showRisk && data.riskScore && data.riskScore > 40 ? "ring-2 ring-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]" : data.showRisk ? "ring-1 ring-emerald-500" : "border-zinc-800";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `px-4 py-3 shadow-xl rounded-xl border bg-zinc-950/90 backdrop-blur-md min-w-[200px] transition-all hover:-translate-y-1 hover:shadow-2xl ${colorClass} ${riskClass}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react2.Handle, { type: "target", position: import_react2.Position.Top, isConnectable, className: "w-3 h-3 bg-zinc-700 border-2 border-zinc-950" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "flex items-center gap-3 mb-2", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `p-2 rounded-lg bg-zinc-900 border ${colorClass.split(" ")[2]}`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: "text-sm font-bold text-zinc-100", children: data.label }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "text-[10px] uppercase font-bold tracking-wider opacity-70", children: data.nodeType })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "text-xs text-zinc-400 mb-3 leading-relaxed", children: data.description }),
    data.technologies && data.technologies.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex flex-wrap gap-1 mt-2 pt-2 border-t border-zinc-800/50", children: data.technologies.map((tech, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-[9px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded-md border border-zinc-800", children: tech }, i)) }),
    data.showRisk && data.healthStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -top-2 -right-2 bg-zinc-900 rounded-full cursor-help", title: `Health: ${data.healthStatus} | Risk Score: ${data.riskScore}`, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.CheckCircle, { className: `w-5 h-5 ${data.healthStatus === "critical" ? "text-red-500" : data.healthStatus === "warning" ? "text-amber-500" : "text-emerald-500"}` }) }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react2.Handle, { type: "source", position: import_react2.Position.Bottom, isConnectable, className: "w-3 h-3 bg-zinc-700 border-2 border-zinc-950" })
  ] });
};
var ArchitectureNode_default = (0, import_react.memo)(ArchitectureNode);

// src/CustomEdge.tsx
var import_react3 = require("@xyflow/react");
var import_jsx_runtime2 = require("react/jsx-runtime");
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
  const [edgePath, labelX, labelY] = (0, import_react3.getSmoothStepPath)({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition
  });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_react3.BaseEdge, { path: edgePath, markerEnd, style: { ...style, strokeWidth: 2, stroke: "#52525b" } }),
    label && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_react3.EdgeLabelRenderer, { children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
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
var import_dagre = __toESM(require("dagre"));
var import_react4 = require("@xyflow/react");
var getLayoutedElements = (nodes, edges, direction = "TB") => {
  const dagreGraph = new import_dagre.default.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  const isHorizontal = direction === "LR";
  dagreGraph.setGraph({ rankdir: direction });
  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: 300, height: 150 });
  });
  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });
  import_dagre.default.layout(dagreGraph);
  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? import_react4.Position.Left : import_react4.Position.Top,
      sourcePosition: isHorizontal ? import_react4.Position.Right : import_react4.Position.Bottom,
      position: {
        x: nodeWithPosition.x - 300 / 2,
        y: nodeWithPosition.y - 150 / 2
      }
    };
  });
  return { nodes: layoutedNodes, edges };
};

// src/LiveArchViewer.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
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
  const [nodes, setNodes, onNodesChange] = (0, import_react6.useNodesState)([]);
  const [edges, setEdges, onEdgesChange] = (0, import_react6.useEdgesState)([]);
  (0, import_react5.useEffect)(() => {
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
  (0, import_react5.useEffect)(() => {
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
        type: import_react6.MarkerType.ArrowClosed,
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: `${className} ${bgColor}`, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
    import_react6.ReactFlow,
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
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_react6.Background, { color: theme === "dark" ? "#27272a" : "#e4e4e7", gap: 20, size: 1 }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
          import_react6.Controls,
          {
            className: theme === "dark" ? "bg-zinc-900 border-zinc-800 fill-zinc-400" : "bg-white border-gray-200 fill-gray-500",
            position: "bottom-left"
          }
        )
      ]
    }
  ) });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  LiveArchViewer
});
