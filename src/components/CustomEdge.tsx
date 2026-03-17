import { useState } from 'react';
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from '@xyflow/react';

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  label,
  data,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={{...style, strokeWidth: isHovered ? 3 : 2, stroke: isHovered ? '#4f46e5' : '#9ca3af', transition: 'all 0.2s'}} />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
              zIndex: isHovered ? 50 : 20,
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`nodrag nopan bg-white text-xs px-3 py-1 rounded-full border font-mono font-bold shadow-sm transition-colors cursor-help ${isHovered ? 'text-indigo-700 border-indigo-300 shadow-md' : 'text-gray-700 border-gray-200'}`}
          >
            {label}

            {/* Hover Detail Popover */}
            {isHovered && typeof data?.detailedExplanation === 'string' && (
              <div className="absolute left-[105%] top-1/2 -translate-y-1/2 ml-2 w-72 bg-white border border-gray-200 shadow-2xl rounded-xl p-4 animate-in fade-in zoom-in-95 duration-200 cursor-default flex flex-col gap-2">
                 <h4 className="font-bold text-gray-900 text-sm tracking-tight font-sans">Connection Detail</h4>
                 <p className="text-xs text-gray-600 font-sans font-medium whitespace-normal tracking-normal normal-case leading-relaxed">{data.detailedExplanation}</p>
              </div>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
