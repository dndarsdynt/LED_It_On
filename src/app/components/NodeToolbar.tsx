import { useDrag } from 'react-dnd';
import { NodeType } from '../types/flowchart';
import { Circle, Square, Diamond, PlayCircle } from 'lucide-react';

interface NodeToolbarProps {
  onAddNode: (type: NodeType) => void;
}

const nodeTypes: { type: NodeType; label: string; icon: any; color: string }[] = [
  { type: 'start', label: 'Start', icon: PlayCircle, color: 'from-green-400 to-green-600' },
  { type: 'process', label: 'Process', icon: Square, color: 'from-blue-400 to-blue-600' },
  { type: 'decision', label: 'Decision', icon: Diamond, color: 'from-yellow-400 to-yellow-600' },
  { type: 'end', label: 'End', icon: Circle, color: 'from-red-400 to-red-600' },
];

function DraggableNodeType({ type, label, icon: Icon, color }: typeof nodeTypes[0]) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'new-node',
    item: { nodeType: type },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`bg-gradient-to-br ${color} rounded-lg p-3 cursor-move shadow-md hover:shadow-xl transition-shadow ${
        isDragging ? 'opacity-50' : 'opacity-100'
      }`}
    >
      <div className="flex items-center gap-2 text-white">
        <Icon className="w-5 h-5" />
        <span className="text-sm font-medium">{label}</span>
      </div>
    </div>
  );
}

export default function NodeToolbar({ onAddNode }: NodeToolbarProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm uppercase tracking-wide text-gray-600 mb-4">
        Drag to add nodes
      </h3>
      {nodeTypes.map((nodeType) => (
        <DraggableNodeType key={nodeType.type} {...nodeType} />
      ))}
    </div>
  );
}
