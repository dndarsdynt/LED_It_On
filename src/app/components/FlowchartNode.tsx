import { useDrag } from 'react-dnd';
import { NodeType, FlowchartNode as FlowchartNodeType } from '../types/flowchart';
import { Circle, Square, Diamond, PlayCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface FlowchartNodeProps {
  node: FlowchartNodeType;
  onDragEnd?: (id: string, x: number, y: number) => void;
  isDraggable?: boolean;
  isCorrect?: boolean;
  isIncorrect?: boolean;
  showId?: boolean;
}

const nodeColors = {
  start: 'from-green-400 to-green-600',
  process: 'from-blue-400 to-blue-600',
  decision: 'from-yellow-400 to-yellow-600',
  end: 'from-red-400 to-red-600',
};

const nodeIcons = {
  start: PlayCircle,
  process: Square,
  decision: Diamond,
  end: Circle,
};

export default function FlowchartNode({
  node,
  onDragEnd,
  isDraggable = false,
  isCorrect,
  isIncorrect,
  showId = true,
}: FlowchartNodeProps) {
  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: 'flowchart-node',
      item: { id: node.id, type: node.type },
      canDrag: isDraggable,
      end: (item, monitor) => {
        const offset = monitor.getSourceClientOffset();
        if (offset && onDragEnd) {
          onDragEnd(node.id, offset.x, offset.y);
        }
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [node.id, isDraggable, onDragEnd]
  );

  const Icon = nodeIcons[node.type];
  
  let borderColor = '';
  if (isCorrect) borderColor = 'border-green-500';
  else if (isIncorrect) borderColor = 'border-red-500';

  return (
    <motion.div
      ref={isDraggable ? drag : null}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        opacity: isDragging ? 0.5 : 1,
        cursor: isDraggable ? 'move' : 'default',
      }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3 }}
      className="select-none"
    >
      <div
        className={`relative bg-gradient-to-br ${nodeColors[node.type]} rounded-xl p-4 shadow-lg min-w-32 border-4 ${borderColor || 'border-transparent'}`}
      >
        <div className="flex items-center gap-2 text-white">
          <Icon className="w-5 h-5" />
          <div>
            <div className="text-xs opacity-80 uppercase tracking-wide">
              {node.type}
            </div>
            {showId && (
              <div className="text-xs opacity-70">ID: {node.id}</div>
            )}
          </div>
        </div>
        {node.label && (
          <div className="mt-2 text-white text-sm font-medium">
            {node.label}
          </div>
        )}
      </div>
    </motion.div>
  );
}
