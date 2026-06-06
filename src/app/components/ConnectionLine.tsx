import { Connection, FlowchartNode } from '../types/flowchart';

interface ConnectionLineProps {
  connection: Connection;
  nodes: FlowchartNode[];
  isCorrect?: boolean;
  isIncorrect?: boolean;
}

export default function ConnectionLine({
  connection,
  nodes,
  isCorrect,
  isIncorrect,
}: ConnectionLineProps) {
  const fromNode = nodes.find((n) => n.id === connection.from);
  const toNode = nodes.find((n) => n.id === connection.to);

  if (!fromNode || !toNode) return null;

  // Calculate center points of nodes
  const fromX = fromNode.x + 64; // Half of min-w-32 (128px)
  const fromY = fromNode.y + 40; // Approximate center
  const toX = toNode.x + 64;
  const toY = toNode.y + 40;

  // Calculate midpoint for label
  const midX = (fromX + toX) / 2;
  const midY = (fromY + toY) / 2;

  let strokeColor = '#9CA3AF'; // Gray
  if (isCorrect) strokeColor = '#10B981'; // Green
  else if (isIncorrect) strokeColor = '#EF4444'; // Red

  return (
    <g>
      <defs>
        <marker
          id={`arrowhead-${connection.from}-${connection.to}`}
          markerWidth="10"
          markerHeight="10"
          refX="9"
          refY="3"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M0,0 L0,6 L9,3 z" fill={strokeColor} />
        </marker>
      </defs>
      
      <line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke={strokeColor}
        strokeWidth="3"
        markerEnd={`url(#arrowhead-${connection.from}-${connection.to})`}
      />
      
      {connection.label && (
        <g>
          <rect
            x={midX - 20}
            y={midY - 12}
            width="40"
            height="24"
            fill="white"
            stroke={strokeColor}
            strokeWidth="2"
            rx="4"
          />
          <text
            x={midX}
            y={midY + 5}
            textAnchor="middle"
            fill={strokeColor}
            fontSize="12"
            fontWeight="600"
          >
            {connection.label}
          </text>
        </g>
      )}
    </g>
  );
}
