import { useDrop } from 'react-dnd';
import { FlowchartNode as FlowchartNodeType, Connection } from '../types/flowchart';
import FlowchartNode from './FlowchartNode';
import ConnectionLine from './ConnectionLine';
import { NodeType } from '../types/flowchart';

interface CanvasProps {
  nodes: FlowchartNodeType[];
  connections: Connection[];
  onNodeDrop?: (nodeType: NodeType, x: number, y: number) => void;
  onNodeMove?: (id: string, x: number, y: number) => void;
  nodeCorrectness?: Map<string, boolean>;
  connectionCorrectness?: Map<string, boolean>;
  showIds?: boolean;
}

export default function Canvas({
  nodes,
  connections,
  onNodeDrop,
  onNodeMove,
  nodeCorrectness,
  connectionCorrectness,
  showIds = true,
}: CanvasProps) {
  const [{ isOver }, drop] = useDrop(
    () => ({
      accept: 'new-node',
      drop: (item: { nodeType: NodeType }, monitor) => {
        const offset = monitor.getClientOffset();
        if (offset && onNodeDrop) {
          const canvasRect = document.getElementById('canvas')?.getBoundingClientRect();
          if (canvasRect) {
            onNodeDrop(
              item.nodeType,
              offset.x - canvasRect.left - 64,
              offset.y - canvasRect.top - 40
            );
          }
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    }),
    [onNodeDrop]
  );

  return (
    <div
      ref={drop}
      id="canvas"
      className={`relative w-full h-full bg-white rounded-xl border-2 ${
        isOver ? 'border-blue-500 border-dashed' : 'border-gray-200'
      } overflow-hidden shadow-inner`}
      style={{ minHeight: '600px' }}
    >
      {/* Connection lines SVG layer */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 1 }}
      >
        {connections.map((connection, idx) => {
          const key = `${connection.from}-${connection.to}`;
          const isCorrect = connectionCorrectness?.get(key);
          const isIncorrect = connectionCorrectness !== undefined && !isCorrect;
          
          return (
            <ConnectionLine
              key={idx}
              connection={connection}
              nodes={nodes}
              isCorrect={isCorrect}
              isIncorrect={isIncorrect}
            />
          );
        })}
      </svg>

      {/* Nodes layer */}
      <div className="relative" style={{ zIndex: 2 }}>
        {nodes.map((node) => {
          const correctness = nodeCorrectness?.get(node.id);
          const isCorrect = correctness === true;
          const isIncorrect = correctness === false;
          
          return (
            <FlowchartNode
              key={node.id}
              node={node}
              onDragEnd={onNodeMove}
              isDraggable={!!onNodeMove}
              isCorrect={isCorrect}
              isIncorrect={isIncorrect}
              showId={showIds}
            />
          );
        })}
      </div>

      {/* Drop hint */}
      {isOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-blue-50 bg-opacity-50 pointer-events-none" style={{ zIndex: 0 }}>
          <p className="text-blue-600 text-lg font-medium">Drop node here</p>
        </div>
      )}
    </div>
  );
}
