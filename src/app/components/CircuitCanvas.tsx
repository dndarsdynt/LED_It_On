import { useRef, useState, useCallback, useEffect } from 'react';
import { useDrop, useDrag, useDragLayer } from 'react-dnd';
import { CircuitComponent as CircuitComponentType, Wire, ComponentType } from '../types/circuit';
import CircuitComponent from './CircuitComponent';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Lightbulb, Power } from 'lucide-react';
import LogicGateSymbol from './LogicGateSymbol';

const ZOOM_STEP = 0.15;
const ZOOM_MIN = 0.3;
const ZOOM_MAX = 2;
const MIN_W = 1400;
const MIN_H = 900;

interface Port { dx: number; dy: number; kind: 'output' | 'input' }

function getPorts(type: ComponentType): Port[] {
  switch (type) {
    case 'switch': return [{ dx: 46, dy: 0, kind: 'output' }];
    case 'led':    return [{ dx: -46, dy: 0, kind: 'input' }];
    case 'not':    return [{ dx: -46, dy: 0, kind: 'input' }, { dx: 46, dy: 0, kind: 'output' }];
    case 'and': case 'or': case 'xor':
      return [{ dx: -58, dy: 0, kind: 'input' }, { dx: 58, dy: 0, kind: 'output' }];
    default: return [];
  }
}

// ── Custom drag layer for toolbar drops (scales with zoom) ───────────────────
function ComponentPreviewIcon({ type }: { type: ComponentType }) {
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

const LABEL_MAP: Record<ComponentType, string> = {
  switch: 'Saklar', and: 'AND', or: 'OR', not: 'NOT', xor: 'XOR', led: 'LED',
};

function DragLayerPreview({ zoom }: { zoom: number }) {
  const { isDragging, item, itemType, clientOffset } = useDragLayer(monitor => ({
    isDragging: monitor.isDragging(),
    item: monitor.getItem() as { componentType?: ComponentType } | null,
    itemType: monitor.getItemType(),
    clientOffset: monitor.getClientOffset(),
  }));
  if (!isDragging || !clientOffset || itemType !== 'component' || !item?.componentType) return null;
  return (
    <div style={{
      position: 'fixed', pointerEvents: 'none', zIndex: 9999,
      left: clientOffset.x, top: clientOffset.y,
      transform: `translate(-50%, -50%) scale(${zoom})`,
    }}>
      <div className="flex items-center gap-2 bg-white border-2 border-blue-400 rounded-2xl px-3 py-2 shadow-2xl opacity-90">
        <ComponentPreviewIcon type={item.componentType} />
        <span className="text-sm text-gray-700">{LABEL_MAP[item.componentType]}</span>
      </div>
    </div>
  );
}

interface Props {
  components: CircuitComponentType[];
  wires: Wire[];
  onComponentDrop?: (type: ComponentType, x: number, y: number) => void;
  onComponentMove?: (id: string, x: number, y: number) => void;
  onComponentClick?: (id: string) => void;
  onComponentLabelChange?: (id: string, label: string) => void;
  onComponentDelete?: (id: string) => void;
  onWireDelete?: (index: number) => void;
  onWireCreate?: (from: string, to: string) => void;
  selectedComponent?: string | null;
  mode?: 'builder' | 'player';
}

// ── Draggable component — pointer events for smooth real-time movement ────────
function DraggableComp({
  component, onMove, onClick, onLabelChange, onDelete, isSelected, canvasRef, zoom,
}: {
  component: CircuitComponentType;
  onMove?: (id: string, x: number, y: number) => void;
  onClick?: (id: string) => void;
  onLabelChange?: (id: string, label: string) => void;
  onDelete?: (id: string) => void;
  isSelected?: boolean;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  zoom: number;
}) {
  const dragState = useRef<{
    pointerId: number;
    startX: number; startY: number;
    origX: number; origY: number;
    moved: boolean;
  } | null>(null);
  const [active, setActive] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Let button/input elements handle their own events
    if (target.tagName === 'INPUT' || target.closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      pointerId: e.pointerId,
      startX: e.clientX, startY: e.clientY,
      origX: component.x, origY: component.y,
      moved: false,
    };
    setActive(true);
    e.stopPropagation();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragState.current;
    if (!s || s.pointerId !== e.pointerId || !onMove) return;
    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    if (!s.moved && Math.hypot(dx, dy) < 4) return; // dead zone
    s.moved = true;
    const newX = Math.max(20, s.origX + dx / zoom);
    const newY = Math.max(20, s.origY + dy / zoom);
    onMove(component.id, newX, newY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragState.current;
    if (!s || s.pointerId !== e.pointerId) return;
    if (!s.moved) onClick?.(component.id);
    dragState.current = null;
    setActive(false);
  };

  const handlePointerCancel = () => {
    dragState.current = null;
    setActive(false);
  };

  return (
    <div
      className={`absolute -translate-x-1/2 -translate-y-1/2 touch-none select-none
        ${isSelected ? 'ring-4 ring-blue-400 rounded-3xl' : ''}
        ${active ? 'opacity-80' : ''}`}
      style={{
        left: component.x, top: component.y,
        cursor: active ? 'grabbing' : 'grab',
        zIndex: active ? 10 : 5,
        willChange: active ? 'transform' : undefined,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    >
      <div className="relative group">
        <CircuitComponent
          type={component.type}
          id={component.id}
          label={component.label}
          state={component.state}
          showLabel={false}
          onClick={() => {}} // handled by pointer up
          onLabelChange={l => onLabelChange?.(component.id, l)}
          editable
        />
        {onDelete && (
          <button
            onPointerDown={e => e.stopPropagation()}
            onClick={e => { e.stopPropagation(); onDelete(component.id); }}
            className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shadow-lg hover:bg-red-600 z-20 text-base"
          >×</button>
        )}
      </div>
    </div>
  );
}

// Toolbar pill still uses react-dnd so it can be dragged onto the canvas drop zone
function ToolbarDragProxy({ type }: { type: ComponentType }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'component',
    item: () => ({ componentType: type }),
    collect: m => ({ isDragging: m.isDragging() }),
  }), [type]);
  return <div ref={drag} style={{ display: 'none', opacity: isDragging ? 0 : 1 }} />;
}

// ── Main Canvas ──────────────────────────────────────────────────────────────
export default function CircuitCanvas({
  components, wires,
  onComponentDrop, onComponentMove, onComponentClick,
  onComponentLabelChange, onComponentDelete, onWireDelete, onWireCreate,
  selectedComponent, mode: _mode,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);

  const canvasW = components.length > 0
    ? Math.max(MIN_W, ...components.map(c => c.x + 250))
    : MIN_W;
  const canvasH = components.length > 0
    ? Math.max(MIN_H, ...components.map(c => c.y + 250))
    : MIN_H;

  // Wire connection state
  const [from, setFrom] = useState<{ compId: string; x: number; y: number } | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [snap, setSnap] = useState<string | null>(null);

  // Ctrl+wheel zoom
  const handleWheel = useCallback((e: WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const d = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
    setZoom(z => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, +(z + d).toFixed(2))));
  }, []);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const fitToView = useCallback(() => {
    if (components.length === 0) { setZoom(1); return; }
    const pad = 80;
    const xs = components.map(c => c.x);
    const ys = components.map(c => c.y);
    const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad;
    const minY = Math.min(...ys) - pad, maxY = Math.max(...ys) + pad;
    const bw = maxX - minX, bh = maxY - minY;
    const el = scrollRef.current;
    if (!el) return;
    const vw = el.clientWidth, vh = el.clientHeight;
    const newZoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.min(vw / bw, vh / bh)));
    setZoom(+newZoom.toFixed(2));
    setTimeout(() => {
      el.scrollLeft = minX * newZoom - (vw - bw * newZoom) / 2;
      el.scrollTop = minY * newZoom - (vh - bh * newZoom) / 2;
    }, 0);
  }, [components]);

  const toCanvas = useCallback((cx: number, cy: number) => {
    const r = canvasRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: (cx - r.left) / zoom, y: (cy - r.top) / zoom };
  }, [zoom]);

  useEffect(() => {
    if (!from) return;
    const onMouseMove = (e: MouseEvent) => {
      const pos = toCanvas(e.clientX, e.clientY);
      setMouse(pos);
      setSnap(findInputSnap(pos.x, pos.y));
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t) return;
      const pos = toCanvas(t.clientX, t.clientY);
      setMouse(pos);
      setSnap(findInputSnap(pos.x, pos.y));
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, components, toCanvas]);

  const findInputSnap = (px: number, py: number): string | null => {
    for (const comp of components) {
      if (comp.id === from?.compId) continue;
      for (const p of getPorts(comp.type)) {
        if (p.kind !== 'input') continue;
        if (Math.hypot(px - (comp.x + p.dx), py - (comp.y + p.dy)) < 36) return comp.id;
      }
    }
    return null;
  };

  const startFrom = (compId: string, portX: number, portY: number) => {
    setFrom({ compId, x: portX, y: portY });
    setSnap(null);
  };
  const connectTo = (compId: string) => {
    if (from && from.compId !== compId) onWireCreate?.(from.compId, compId);
    setFrom(null); setSnap(null);
  };
  const cancel = () => { setFrom(null); setSnap(null); };

  // DnD drop — only for toolbar → canvas (new components)
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ['component'],
    drop: (item: { componentType?: ComponentType }, monitor) => {
      const off = monitor.getClientOffset();
      const r = canvasRef.current?.getBoundingClientRect();
      if (!off || !r || !item.componentType) return;
      const x = (off.x - r.left) / zoom;
      const y = (off.y - r.top) / zoom;
      onComponentDrop?.(item.componentType, x, y);
    },
    collect: m => ({ isOver: m.isOver(), canDrop: m.canDrop() }),
  }), [onComponentDrop, zoom]);

  const getComp = (id: string) => components.find(c => c.id === id);
  const outPos = (c: CircuitComponentType) => {
    const p = getPorts(c.type).find(x => x.kind === 'output');
    return p ? { x: c.x + p.dx, y: c.y + p.dy } : { x: c.x, y: c.y };
  };
  const inPos = (c: CircuitComponentType) => {
    const p = getPorts(c.type).find(x => x.kind === 'input');
    return p ? { x: c.x + p.dx, y: c.y + p.dy } : { x: c.x, y: c.y };
  };

  const snapComp = snap ? getComp(snap) : null;
  const end = snapComp ? inPos(snapComp) : mouse;

  return (
    <div className="flex flex-col gap-2">
      <DragLayerPreview zoom={zoom} />

      {/* Zoom controls */}
      <div className="flex items-center gap-2 justify-end">
        <span className="text-xs text-gray-400">{Math.round(zoom * 100)}%</span>
        {([
          ['−', () => setZoom(z => Math.max(ZOOM_MIN, +(z - ZOOM_STEP).toFixed(2))), 'Perkecil'],
          ['⊡', fitToView, 'Sesuaikan'],
          ['+', () => setZoom(z => Math.min(ZOOM_MAX, +(z + ZOOM_STEP).toFixed(2))), 'Perbesar'],
        ] as [string, () => void, string][]).map(([label, fn, title]) => (
          <button key={title} onClick={fn} title={title}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 text-lg font-bold transition-colors active:scale-95">
            {label === '⊡' ? <Maximize2 className="w-4 h-4" /> : label}
          </button>
        ))}
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="w-full rounded-2xl border-4 overflow-auto shadow-inner"
        style={{
          height: 'clamp(320px, 50vh, 540px)',
          borderColor: isOver && canDrop ? '#60a5fa' : '#e5e7eb',
          cursor: from ? 'crosshair' : 'default',
        }}
      >
        <div style={{ width: canvasW * zoom, height: canvasH * zoom, position: 'relative' }}>
          <div
            ref={node => { canvasRef.current = node; drop(node); }}
            className="absolute top-0 left-0 bg-gradient-to-br from-blue-50 to-purple-50"
            style={{ width: canvasW, height: canvasH, transformOrigin: 'top left', transform: `scale(${zoom})` }}
            onClick={from ? cancel : undefined}
          >
            {/* Dot grid */}
            <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
              backgroundImage: 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
              backgroundSize: '30px 30px',
            }} />

            {/* ── Layer 1: wires ── */}
            <svg className="absolute inset-0 pointer-events-none" style={{ width: canvasW, height: canvasH, overflow: 'visible', zIndex: 1 }}>
              {wires.map((wire, idx) => {
                const fc = getComp(wire.from), tc = getComp(wire.to);
                if (!fc || !tc) return null;
                const a = outPos(fc), b = inPos(tc);
                const mx = (a.x + b.x) / 2;
                return (
                  <g key={idx} style={{ pointerEvents: onWireDelete ? 'auto' : 'none' }}>
                    {onWireDelete && (
                      <path d={`M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`}
                        stroke="transparent" strokeWidth="18" fill="none" style={{ cursor: 'pointer' }}
                        onClick={e => { e.stopPropagation(); onWireDelete(idx); }} />
                    )}
                    <path
                      d={`M${a.x},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x},${b.y}`}
                      stroke="#6366f1" strokeWidth="3" fill="none" strokeLinecap="round"
                      className={onWireDelete ? 'hover:stroke-red-400 transition-colors' : ''}
                      style={{ cursor: onWireDelete ? 'pointer' : 'default', pointerEvents: onWireDelete ? 'auto' : 'none' }}
                      onClick={onWireDelete ? e => { e.stopPropagation(); onWireDelete(idx); } : undefined}
                    />
                    {wire.label && (
                      <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 8}
                        fill="#4338ca" fontSize="11" fontWeight="600" textAnchor="middle"
                        style={{ pointerEvents: 'none', userSelect: 'none' }}>{wire.label}</text>
                    )}
                  </g>
                );
              })}
              {from && (() => {
                const mx = (from.x + end.x) / 2;
                return (
                  <g>
                    <path d={`M${from.x},${from.y} C${mx},${from.y} ${mx},${end.y} ${end.x},${end.y}`}
                      stroke={snap ? '#22c55e' : '#f97316'} strokeWidth="3" fill="none" strokeLinecap="round"
                      strokeDasharray={snap ? undefined : '9 5'} />
                    <circle cx={end.x} cy={end.y} r="6" fill={snap ? '#22c55e' : '#f97316'} />
                  </g>
                );
              })()}
            </svg>

            {/* ── Layer 2: components ── */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
              {components.map(c => (
                <div key={c.id} style={{ pointerEvents: 'auto' }}>
                  <DraggableComp
                    component={c}
                    onMove={onComponentMove}
                    onClick={onComponentClick}
                    onLabelChange={onComponentLabelChange}
                    onDelete={onComponentDelete}
                    isSelected={selectedComponent === c.id}
                    canvasRef={canvasRef}
                    zoom={zoom}
                  />
                </div>
              ))}
            </div>

            {/* ── Layer 3: port dots (always on top) ── */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 20, pointerEvents: 'none' }}>
              {components.map(comp =>
                getPorts(comp.type).map((port, pi) => {
                  const px = comp.x + port.dx;
                  const py = comp.y + port.dy;
                  const isOut = port.kind === 'output';
                  const isActiveOut = from?.compId === comp.id && isOut;
                  const isSnapIn = snap === comp.id && !isOut;
                  const isConnectableIn = !isOut && !!from && from.compId !== comp.id;
                  const interactive = onWireCreate && (isOut || isConnectableIn);

                  let bg = 'white';
                  let border = isOut ? '#6366f1' : '#ec4899';
                  let inner = isOut ? '#6366f1' : '#ec4899';
                  if (isActiveOut) { bg = '#fdba74'; border = '#f97316'; inner = '#f97316'; }
                  if (isSnapIn) { bg = '#86efac'; border = '#22c55e'; inner = '#22c55e'; }

                  return (
                    <button
                      key={`${comp.id}-${pi}`}
                      style={{
                        position: 'absolute',
                        left: px, top: py,
                        width: 44, height: 44,
                        transform: 'translate(-50%, -50%)',
                        pointerEvents: interactive ? 'auto' : 'none',
                        cursor: interactive ? 'pointer' : 'default',
                        zIndex: 20,
                        background: 'transparent',
                        border: 'none', padding: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        WebkitTapHighlightColor: 'transparent',
                      }}
                      onClick={e => {
                        e.stopPropagation();
                        if (!onWireCreate) return;
                        if (isOut) startFrom(comp.id, px, py);
                        else if (isConnectableIn) connectTo(comp.id);
                      }}
                      aria-label={isOut ? `Output ${comp.label || comp.id}` : `Input ${comp.label || comp.id}`}
                    >
                      <div style={{
                        width: 18, height: 18, borderRadius: '50%',
                        border: `3px solid ${border}`,
                        background: bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: isActiveOut || isSnapIn ? `0 0 10px ${border}88` : '0 1px 4px rgba(0,0,0,0.18)',
                        transition: 'all 0.15s',
                      }}>
                        <div style={{ width: 7, height: 7, borderRadius: '50%', background: inner }} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {components.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 pointer-events-none" style={{ zIndex: 0 }}>
                <div className="text-center px-8">
                  <p className="text-lg">Tap komponen di bawah</p>
                  <p className="text-sm">untuk menambahkan ke canvas</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-gray-400 text-center leading-relaxed">
        Tap komponen untuk menambahkan ·
        Klik <span className="inline-block w-2.5 h-2.5 rounded-full bg-indigo-500 align-middle mx-0.5" /> output lalu
        <span className="inline-block w-2.5 h-2.5 rounded-full bg-pink-500 align-middle mx-0.5" /> input untuk kabel ·
        Klik kabel untuk hapus
      </p>
    </div>
  );
}
