import { ComponentType } from '../types/circuit';
import { useDrag } from 'react-dnd';
import { Lightbulb, Power } from 'lucide-react';
import LogicGateSymbol from './LogicGateSymbol';

interface ComponentToolbarProps {
  onAddComponent?: (type: ComponentType, x: number, y: number) => void;
  /** When true renders as a compact horizontal strip (for mobile below-canvas placement) */
  horizontal?: boolean;
}

const COMPONENT_LABELS: Record<ComponentType, string> = {
  switch: 'Saklar',
  and: 'AND',
  or: 'OR',
  not: 'NOT',
  xor: 'XOR',
  led: 'LED',
};

function ComponentIcon({ type }: { type: ComponentType }) {
  const gateColors: Record<string, string> = {
    and: '#3b82f6', or: '#a855f7', not: '#ef4444', xor: '#22c55e',
  };
  if (type === 'switch') return <Power className="w-5 h-5 text-green-600" />;
  if (type === 'led') return <Lightbulb className="w-5 h-5 text-yellow-500" />;
  return (
    <svg viewBox="0 0 40 32" className="w-8 h-6">
      <rect x="2" y="2" width="36" height="28" rx="4" fill={gateColors[type]} />
      <LogicGateSymbol type={type as any} className="text-white" />
    </svg>
  );
}

function DraggablePill({ type, onTap, horizontal }: { type: ComponentType; onTap: () => void; horizontal: boolean }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'component',
    item: () => ({ componentType: type }),
    collect: m => ({ isDragging: m.isDragging() }),
  }), [type]);

  return (
    <div
      ref={drag}
      onClick={onTap}
      className={`
        flex items-center gap-2 cursor-pointer select-none rounded-2xl border-2 border-transparent
        bg-white hover:border-blue-300 hover:bg-blue-50 active:scale-95 transition-all shadow-sm
        ${isDragging ? 'opacity-40' : ''}
        ${horizontal ? 'flex-col px-3 py-2 min-w-[64px] justify-center' : 'flex-row px-4 py-3 w-full'}
      `}
      title={`Tambah ${COMPONENT_LABELS[type]}`}
    >
      <ComponentIcon type={type} />
      <span className={`text-gray-700 whitespace-nowrap ${horizontal ? 'text-xs' : 'text-sm'}`}>
        {COMPONENT_LABELS[type]}
      </span>
    </div>
  );
}

const TYPES: ComponentType[] = ['switch', 'and', 'or', 'not', 'xor', 'led'];

/** Counter used to stagger auto-placement positions. Reset per mount. */
let placementIndex = 0;

export function getNextCanvasPosition(componentCount: number) {
  const col = componentCount % 4;
  const row = Math.floor(componentCount / 4);
  return {
    x: 130 + col * 200,
    y: 140 + row * 180,
  };
}

export default function ComponentToolbar({ onAddComponent, horizontal = false }: ComponentToolbarProps) {
  const handleTap = (type: ComponentType) => {
    if (!onAddComponent) return;
    // Position will be overridden by the parent using its component count
    onAddComponent(type, 0, 0);
  };

  if (horizontal) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {TYPES.map(type => (
          <DraggablePill key={type} type={type} onTap={() => handleTap(type)} horizontal />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-lg mb-3 text-gray-700">Komponen</h3>
      <div className="flex flex-col gap-2">
        {TYPES.map(type => (
          <DraggablePill key={type} type={type} onTap={() => handleTap(type)} horizontal={false} />
        ))}
      </div>
    </div>
  );
}
