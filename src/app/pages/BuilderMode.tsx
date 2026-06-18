import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Home, Save, Trash2, X, ChevronDown, ChevronUp, LayoutDashboard, FlaskConical, Play } from 'lucide-react';
import CircuitCanvas from '../components/CircuitCanvas';
import ComponentToolbar, { getNextCanvasPosition } from '../components/ComponentToolbar';
import { CircuitComponent, Wire, ComponentType } from '../types/circuit';
import { saveQuestion, getQuestionById, getQuestions } from '../utils/circuitStorage';
import { addQuestionToCategory } from '../utils/categoryStorage';
import { toast } from 'sonner';
import { motion } from 'motion/react';

function autoLabel(type: ComponentType, existing: CircuitComponent[]): string {
  if (type === 'switch') {
    const used = new Set(existing.filter(c => c.type === 'switch').map(c => c.label));
    for (let i = 0; i < 26; i++) {
      const l = String.fromCharCode(65 + i);
      if (!used.has(l)) return l;
    }
    return `S${existing.filter(c => c.type === 'switch').length + 1}`;
  }
  const prefix = type === 'led' ? 'LED' : type.toUpperCase();
  return `${prefix}${existing.filter(c => c.type === type).length + 1}`;
}

function nextWireLabel(existing: Wire[]): string {
  return `Kabel ${existing.length + 1}`;
}

export default function BuilderMode() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const categoryId = searchParams.get('categoryId');

  const [questionTitle, setQuestionTitle] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [components, setComponents] = useState<CircuitComponent[]>([]);
  const [wires, setWires] = useState<Wire[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (editId) {
      const q = getQuestionById(editId);
      if (q) {
        setEditingId(q.id);
        setQuestionTitle(q.title || '');
        setQuestionText(q.questionText);
        setComponents(q.correctCircuit.components);
        setWires(q.correctCircuit.wires);
        toast.success('Soal dimuat untuk diedit');
      }
    }
  }, [editId]);

  const handleAddComponent = (type: ComponentType, _x: number, _y: number) => {
    setComponents(prev => {
      const pos = getNextCanvasPosition(prev.length);
      return [...prev, {
        id: `${type}-${Date.now()}`,
        type, x: pos.x, y: pos.y,
        label: autoLabel(type, prev),
        state: type === 'switch' ? false : undefined,
      }];
    });
  };

  const handleComponentMove = (id: string, x: number, y: number) =>
    setComponents(prev => prev.map(c => c.id === id ? { ...c, x, y } : c));

  const handleComponentLabelChange = (id: string, label: string) =>
    setComponents(prev => prev.map(c => c.id === id ? { ...c, label: label.slice(0, 10) } : c));

  const handleDeleteComponent = (id: string) => {
    setComponents(prev => prev.filter(c => c.id !== id));
    setWires(prev => prev.filter(w => w.from !== id && w.to !== id));
    if (selectedComponent === id) setSelectedComponent(null);
    toast.success('Komponen dihapus');
  };

  const handleDeleteWire = (index: number) => {
    setWires(prev => prev.filter((_, i) => i !== index));
    toast.success('Kabel dihapus');
  };

  const handleWireCreate = (from: string, to: string) => {
    setWires(prev => [...prev, { from, to, label: nextWireLabel(prev) }]);
    toast.success('Kabel ditambahkan!');
  };

  const handleSave = () => {
    if (!questionTitle.trim()) { toast.error('Masukkan judul soal'); return; }
    if (!questionText.trim()) { toast.error('Masukkan teks soal'); return; }
    if (components.length === 0) { toast.error('Tambahkan minimal satu komponen'); return; }
    const id = editingId || `circuit-${Date.now()}`;
    saveQuestion({
      id,
      title: questionTitle, questionText,
      correctCircuit: { components, wires },
      categoryId: categoryId || undefined,
    });
    if (!editingId && categoryId) {
      addQuestionToCategory(categoryId, id);
    }
    toast.success(editingId ? 'Soal berhasil diperbarui!' : 'Soal berhasil disimpan!');
    navigate('/dashboard');
  };

  const handleTestLevel = () => {
    // Save first, then open in test mode
    if (!questionTitle.trim()) { toast.error('Masukkan judul soal dulu'); return; }
    if (!questionText.trim()) { toast.error('Masukkan teks soal dulu'); return; }
    if (components.length === 0) { toast.error('Tambahkan minimal satu komponen'); return; }
    const id = editingId || `circuit-${Date.now()}`;
    saveQuestion({
      id,
      title: questionTitle, questionText,
      correctCircuit: { components, wires },
    });
    const allQ = getQuestions();
    const idx = allQ.findIndex(q => q.id === id);
    toast.success('Soal disimpan, membuka mode test...');
    navigate(`/player?level=${idx >= 0 ? idx : 0}&test=true`);
  };

  const handleClear = () => {
    setComponents([]); setWires([]); setSelectedComponent(null);
    toast.success('Canvas dibersihkan');
  };

  const canvas = (
    <CircuitCanvas
      components={components} wires={wires}
      onComponentDrop={handleAddComponent}
      onComponentMove={handleComponentMove}
      onComponentClick={setSelectedComponent}
      onComponentLabelChange={handleComponentLabelChange}
      onComponentDelete={handleDeleteComponent}
      onWireDelete={handleDeleteWire}
      onWireCreate={handleWireCreate}
      selectedComponent={selectedComponent}
      mode="builder"
    />
  );

  // ── DESKTOP layout (lg+) ────────────────────────────────────────────────
  const desktopLayout = (
    <div className="hidden lg:block min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            {editingId ? 'Edit Soal' : 'Mode Builder'}
          </motion.h1>
          <div className="flex gap-2">
            <Button className="bg-white hover:bg-gray-50 border-2 border-green-200 text-green-700 rounded-2xl" onClick={handleTestLevel}>
              <FlaskConical className="mr-2 h-4 w-4" />Test Level
            </Button>
            <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/dashboard')}>
              <LayoutDashboard className="mr-2 h-4 w-4" />Dashboard
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {/* Left — komponen toolbar */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="col-span-3">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
              <ComponentToolbar onAddComponent={handleAddComponent} />
            </div>
          </motion.div>

          {/* Center — canvas + components + wires below */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="col-span-6 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
              <h3 className="text-lg mb-4 text-gray-700">Canvas Rangkaian</h3>
              {canvas}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 shadow-lg border-2 border-green-100">
                <h3 className="text-sm mb-3 text-gray-700">Komponen ({components.length})</h3>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {components.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Belum ada komponen</p>}
                  {components.map(c => (
                    <div key={c.id}
                      className={`p-2 rounded-xl border-2 cursor-pointer transition-all ${selectedComponent === c.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                      onClick={() => setSelectedComponent(c.id)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs capitalize text-gray-700">{c.type}</div>
                          <div className="text-xs text-gray-500">{c.label}</div>
                        </div>
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0" onClick={e => { e.stopPropagation(); handleDeleteComponent(c.id); }}>
                          <Trash2 className="h-3 w-3 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-lg border-2 border-purple-100">
                <h3 className="text-sm mb-3 text-gray-700">Kabel ({wires.length})</h3>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {wires.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Klik titik output → input</p>}
                  {wires.map((wire, idx) => {
                    const fc = components.find(c => c.id === wire.from);
                    const tc = components.find(c => c.id === wire.to);
                    return (
                      <div key={idx} className="flex items-center justify-between p-2 bg-purple-50 rounded-lg text-xs">
                        <span className="truncate">{fc?.label || wire.from} → {tc?.label || wire.to}</span>
                        <button onClick={() => handleDeleteWire(idx)} className="ml-1 shrink-0 text-red-400 hover:text-red-600"><X className="h-3 w-3" /></button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right — judul, teks soal, aksi */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="col-span-3 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
              <Label htmlFor="title-d" className="text-sm text-gray-500">Judul Soal</Label>
              <Input id="title-d" placeholder="Judul singkat soal..." value={questionTitle}
                onChange={e => setQuestionTitle(e.target.value)} className="mt-1 rounded-xl" />
              <Label htmlFor="question-d" className="text-lg mt-4 mb-2 block text-gray-700">Teks Soal</Label>
              <Textarea id="question-d" placeholder="Masukkan soal rangkaian digital di sini..."
                value={questionText} onChange={e => setQuestionText(e.target.value)} className="min-h-32 mt-2 rounded-xl" />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-pink-100 space-y-3">
              <Button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-xl h-12" onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />{editingId ? 'Perbarui Soal' : 'Simpan Soal'}
              </Button>
              <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl h-12" onClick={handleTestLevel}>
                <FlaskConical className="mr-2 h-4 w-4" />Simpan & Test Level
              </Button>
              <Button className="w-full rounded-xl h-12" variant="outline" onClick={handleClear}>
                <Trash2 className="mr-2 h-4 w-4" />Bersihkan Canvas
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );

  // ── MOBILE layout (< lg) ────────────────────────────────────────────────
  const mobileLayout = (
    <div className="lg:hidden min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50">
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-2">
        <h1 className="text-xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent truncate">
          {editingId ? 'Edit Soal' : 'Mode Builder'}
        </h1>
        <div className="flex gap-2 shrink-0">
          <Button size="sm" className="rounded-xl border-2 border-green-200 bg-white text-green-700" onClick={handleTestLevel}>
            <FlaskConical className="h-4 w-4" />
          </Button>
          <Button size="sm" className="rounded-xl border-2 border-gray-200 bg-white text-gray-700" onClick={() => navigate('/dashboard')}>
            <LayoutDashboard className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-3 space-y-3 pb-8">
        <div className="bg-white rounded-2xl shadow border border-blue-100">
          <button className="w-full flex items-center justify-between px-4 py-3 text-left" onClick={() => setShowDetails(v => !v)}>
            <span className="text-sm text-gray-700">{questionTitle ? `📋 ${questionTitle}` : 'Isi judul & teks soal'}</span>
            {showDetails ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
          </button>
          {showDetails && (
            <div className="px-4 pb-4 space-y-3 border-t border-gray-100">
              <div>
                <Label className="text-xs text-gray-500">Judul Soal</Label>
                <Input placeholder="Judul singkat..." value={questionTitle} onChange={e => setQuestionTitle(e.target.value)} className="mt-1 rounded-xl h-9" />
              </div>
              <div>
                <Label className="text-xs text-gray-500">Teks Soal</Label>
                <Textarea placeholder="Deskripsi soal..." value={questionText} onChange={e => setQuestionText(e.target.value)} className="mt-1 rounded-xl min-h-20 text-sm" />
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow border border-blue-100 p-3">{canvas}</div>

        <div className="bg-white rounded-2xl shadow border border-purple-100 px-3 py-3">
          <p className="text-xs text-gray-500 mb-2">Tap untuk menambahkan:</p>
          <ComponentToolbar onAddComponent={handleAddComponent} horizontal />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl shadow border border-green-100 p-3">
            <h3 className="text-xs text-gray-600 mb-2">Komponen ({components.length})</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {components.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-green-50 rounded-lg px-2 py-1 text-xs">
                  <span className="truncate">{c.label || c.type}</span>
                  <button onClick={() => handleDeleteComponent(c.id)} className="text-red-400 hover:text-red-600 ml-1 shrink-0"><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow border border-purple-100 p-3">
            <h3 className="text-xs text-gray-600 mb-2">Kabel ({wires.length})</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {wires.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Belum ada</p>}
              {wires.map((wire, idx) => {
                const fc = components.find(c => c.id === wire.from);
                const tc = components.find(c => c.id === wire.to);
                return (
                  <div key={idx} className="flex items-center justify-between bg-purple-50 rounded-lg px-2 py-1 text-xs">
                    <span className="truncate">{fc?.label || '?'} → {tc?.label || '?'}</span>
                    <button onClick={() => handleDeleteWire(idx)} className="text-red-400 hover:text-red-600 ml-1 shrink-0"><X className="h-3 w-3" /></button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button className="flex-1 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl text-base" onClick={handleSave}>
            <Save className="mr-2 h-5 w-5" />{editingId ? 'Perbarui' : 'Simpan'}
          </Button>
          <Button className="h-12 px-5 rounded-2xl border-2" variant="outline" onClick={handleClear}>
            <Trash2 className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return <>{desktopLayout}{mobileLayout}</>;
}
