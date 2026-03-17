import * as react_jsx_runtime from 'react/jsx-runtime';

interface GraphData {
    nodes: any[];
    edges: any[];
}
interface LiveArchProps {
    graphData: GraphData;
    className?: string;
    theme?: 'dark' | 'light';
    showRiskHeatmap?: boolean;
}
declare function LiveArchViewer({ graphData, className, theme, showRiskHeatmap }: LiveArchProps): react_jsx_runtime.JSX.Element;

export { type GraphData, type LiveArchProps, LiveArchViewer };
