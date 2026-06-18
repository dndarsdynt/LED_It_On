import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, RotateCcw, CheckCircle, XCircle, Wrench, X, Heart, Star, FlaskConical, LayoutDashboard } from 'lucide-react';
import CircuitCanvas from '../components/CircuitCanvas';
import ComponentToolbar, { getNextCanvasPosition } from '../components/ComponentToolbar';
import { CircuitComponent, Wire, ComponentType, CircuitQuestion } from '../types/circuit';
import { getQuestions } from '../utils/circuitStorage';
import { getCategoryById } from '../utils/categoryStorage';
import { useAuth } from '../context/AuthContext';
import { recordLevelStart, recordLevelComplete, recordWrongAnswer, MAX_LIVES, MAX_STARS } from '../utils/playerStats';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';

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

function sortedWireMultiset(wires: Wire[], comps: CircuitComponent[]) {
  return wires.map(w => {
    const f = comps.find(c => c.id === w.from);
    const t = comps.find(c => c.id === w.to);
    return `${f?.type ?? '?'}→${t?.type ?? '?'}`;
  }).sort();
}

export default function PlayerMode() {
  const navigate = useNavigate();
  const { user, isBuilder } = useAuth();
  const [searchParams] = useSearchParams();
  const levelParam = searchParams.get('level');
  const categoryParam = searchParams.get('category');
  const questionParam = searchParams.get('question');
  const isTestMode = searchParams.get('test') === 'true';
  const backRoute = isTestMode ? '/dashboard' : '/levels';

  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [currentQ, setCurrentQ] = useState<CircuitQuestion | null>(null);
  const [userComponents, setUserComponents] = useState<CircuitComponent[]>([]);
  const [userWires, setUserWires] = useState<Wire[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [completedLevels, setCompletedLevels] = useState<Set<number>>(new Set());
  const [lives, setLives] = useState(MAX_LIVES);
  const [stars, setStars] = useState(MAX_STARS);
  const [levelScore, setLevelScore] = useState(0);

  useEffect(() => {
    const allQ = getQuestions();
    let qs: CircuitQuestion[] = allQ;
    let startIdx = 0;

    if (categoryParam) {
      // Category mode: load questions for this category
      const cat = getCategoryById(categoryParam);
      if (cat) {
        qs = cat.questionIds.map(qid => allQ.find(q => q.id === qid)).filter((q): q is CircuitQuestion => !!q);
      }
      if (questionParam) {
        startIdx = Math.max(0, qs.findIndex(q => q.id === questionParam));
      }
    } else if (levelParam !== null) {
      // Test mode: use level index directly
      startIdx = Math.min(parseInt(levelParam, 10), Math.max(0, qs.length - 1));
    }

    setQuestions(qs);
    if (qs.length > 0) {
      setCurrentIdx(startIdx);
      setCurrentQ(qs[startIdx]);
      if (user && !isTestMode) {
        recordLevelStart(user.id, user.username, user.displayName, qs[startIdx].id, qs[startIdx].title, startIdx);
      }
    }
  }, []);

  const handleAddComponent = (type: ComponentType, _x: number, _y: number) => {
    setUserComponents(prev => {
      const pos = getNextCanvasPosition(prev.length);
      return [...prev, {
        id: `user-${type}-${Date.now()}`,
        type, x: pos.x, y: pos.y,
        label: autoLabel(type, prev),
        state: type === 'switch' ? false : undefined,
      }];
    });
  };

  const handleComponentMove = (id: string, x: number, y: number) =>
    setUserComponents(prev => prev.map(c => c.id === id ? { ...c, x, y } : c));

  const handleComponentLabelChange = (id: string, label: string) =>
    setUserComponents(prev => prev.map(c => c.id === id ? { ...c, label: label.slice(0, 10) } : c));

  const handleDeleteComponent = (id: string) => {
    setUserComponents(prev => prev.filter(c => c.id !== id));
    setUserWires(prev => prev.filter(w => w.from !== id && w.to !== id));
    if (selectedComponent === id) setSelectedComponent(null);
    toast.success('Komponen dihapus');
  };

  const handleDeleteWire = (index: number) => {
    setUserWires(prev => prev.filter((_, i) => i !== index));
    toast.success('Kabel dihapus');
  };

  const handleWireCreate = (from: string, to: string) => {
    setUserWires(prev => [...prev, { from, to, label: nextWireLabel(prev) }]);
    toast.success('Kabel ditambahkan!');
  };

  const handleReset = () => {
    setUserComponents([]); setUserWires([]);
    setSelectedComponent(null); setFeedback(null); setShowDialog(false);
    setLives(MAX_LIVES); setStars(MAX_STARS); setLevelScore(0);
  };

  const checkAnswer = () => {
    if (!currentQ) return;
    const correct = currentQ.correctCircuit;
    const userTypes = userComponents.map(c => c.type).sort();
    const correctTypes = correct.components.map(c => c.type).sort();
    const compMatch = userTypes.length === correctTypes.length && userTypes.every((t, i) => t === correctTypes[i]);
    const userKeys = sortedWireMultiset(userWires, userComponents);
    const correctKeys = sortedWireMultiset(correct.wires, correct.components);
    const wireMatch = userKeys.length === correctKeys.length && userKeys.every((k, i) => k === correctKeys[i]);

    if (compMatch && wireMatch) {
      setFeedback('correct');
      setCompletedLevels(prev => new Set(prev).add(currentIdx));
      let score = stars * 100;
      if (user && currentQ && !isTestMode) {
        score = recordLevelComplete(user.id, currentQ.id, stars);
      }
      setLevelScore(score);
      toast.success(isTestMode ? 'Benar! Level berfungsi dengan baik ✓' : `Benar! 🎉 +${score} poin`);
    } else {
      // Wrong answer: lose a life and a star
      const newLives = Math.max(0, lives - 1);
      const newStars = Math.max(0, stars - 1);
      setLives(newLives);
      setStars(newStars);
      if (user && currentQ && !isTestMode) {
        recordWrongAnswer(user.id, currentQ.id);
      }
      if (newLives <= 0) {
        setFeedback('incorrect');
        toast.error(isTestMode ? 'Nyawa habis! Level ini mungkin terlalu sulit, coba periksa kembali.' : 'Nyawa habis! Coba lagi dari awal.');
      } else {
        setFeedback('incorrect');
        toast.error(`Salah! Sisa ${newLives} nyawa, ${newStars} bintang`);
      }
    }
    setShowDialog(true);
  };

  const goToQuestion = (idx: number) => {
    setCurrentIdx(idx); setCurrentQ(questions[idx]); handleReset();
    if (user && !isTestMode) {
      recordLevelStart(user.id, user.username, user.displayName, questions[idx].id, questions[idx].title, idx);
    }
  };

  const canGoNext = feedback === 'correct' || completedLevels.has(currentIdx);
  const isLast = currentIdx === questions.length - 1;

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white rounded-3xl p-10 shadow-2xl max-w-md border-2 border-purple-100">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl mb-4 text-gray-800">Belum Ada Soal</h2>
          <p className="text-gray-600 mb-8">Silakan buat soal di Mode Builder!</p>
          <div className="space-y-3">
            <Button className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl" onClick={() => navigate('/builder')}>Ke Mode Builder</Button>
            <Button className="w-full h-12 rounded-2xl border-2" variant="outline" onClick={() => navigate('/menu')}><Home className="mr-2 h-5 w-5" />Menu</Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const canvas = (
    <CircuitCanvas
      components={userComponents} wires={userWires}
      onComponentDrop={handleAddComponent}
      onComponentMove={handleComponentMove}
      onComponentClick={setSelectedComponent}
      onComponentLabelChange={handleComponentLabelChange}
      onComponentDelete={handleDeleteComponent}
      onWireDelete={handleDeleteWire}
      onWireCreate={handleWireCreate}
      selectedComponent={selectedComponent}
      mode="player"
    />
  );

  const feedbackDialog = (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogContent className="rounded-3xl mx-4">
        <DialogHeader>
          <DialogTitle className="text-2xl flex items-center gap-3">
            {feedback === 'correct'
              ? <><CheckCircle className="text-green-500 w-8 h-8" />Benar!</>
              : lives <= 0
                ? <><XCircle className="text-red-500 w-8 h-8" />Game Over</>
                : <><XCircle className="text-red-500 w-8 h-8" />Belum Tepat</>}
          </DialogTitle>
          <DialogDescription className="text-base">
            {feedback === 'correct'
              ? isTestMode
                ? `Level ${currentIdx + 1} berfungsi dengan baik! Rangkaian sudah benar.`
                : `Level ${currentIdx + 1} selesai! Kamu mendapat ${stars} bintang dan ${levelScore} poin.`
              : lives <= 0
                ? isTestMode
                  ? 'Nyawa habis. Pertimbangkan untuk menyederhanakan level ini.'
                  : 'Nyawa kamu habis! Reset dan coba lagi dari awal.'
                : `Sisa ${lives} nyawa dan ${stars} bintang. Periksa kembali rangkaianmu.`}
          </DialogDescription>
        </DialogHeader>
        {feedback === 'correct' && (
          <div className="flex justify-center gap-1 py-2">
            {[1, 2, 3].map(i => (
              <Star key={i} className={`w-8 h-8 ${i <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
            ))}
          </div>
        )}
        <div className="space-y-3 mt-2">
          {feedback === 'correct' && !isLast && (
            <Button className="w-full h-12 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl"
              onClick={() => { setShowDialog(false); goToQuestion(currentIdx + 1); }}>
              Lanjut Level {currentIdx + 2} →
            </Button>
          )}
          {feedback === 'correct' && isLast && (
            <div className="text-center py-3">
              <p className="text-3xl mb-2">🏆</p>
              <p className="text-purple-700 font-bold">Semua Level Selesai!</p>
            </div>
          )}
          {feedback === 'incorrect' && lives <= 0 && (
            <Button className="w-full h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl"
              onClick={() => { setShowDialog(false); goToQuestion(currentIdx); }}>
              <RotateCcw className="mr-2 h-4 w-4" />Coba Lagi
            </Button>
          )}
          {feedback === 'incorrect' && lives > 0 && (
            <div className="text-sm text-gray-600 bg-orange-50 rounded-xl p-3">
              <p className="font-medium mb-1">Petunjuk:</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Periksa jumlah dan jenis komponen</li>
                <li>Pastikan semua kabel terhubung dengan benar</li>
              </ul>
            </div>
          )}
          <Button className="w-full h-12 rounded-2xl" variant="outline" onClick={() => setShowDialog(false)}>
            {feedback === 'correct' ? 'Tetap di Level Ini' : lives > 0 ? 'Lanjutkan' : 'Tutup'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  // ── DESKTOP layout (lg+) ────────────────────────────────────────────────
  const desktopLayout = (
    <div className="hidden lg:block min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      {/* Test Mode Banner */}
      {isTestMode && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-xl mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5" />
            <span className="font-bold">Mode Test</span>
            <span className="text-sm opacity-90">— Menguji level sebagai builder (skor tidak tersimpan)</span>
          </div>
          <Button size="sm" className="bg-white/20 hover:bg-white/30 text-white rounded-lg h-8 text-xs" onClick={() => navigate('/dashboard')}>
            <LayoutDashboard className="h-3.5 w-3.5 mr-1" />Kembali ke Dashboard
          </Button>
        </div>
      )}
      <div className="max-w-7xl mx-auto">
        <div className="mb-4 flex items-center justify-between">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
            Mode Player
          </motion.h1>
          <div className="flex items-center gap-3">
            {/* Lives & Stars HUD */}
            <div className="flex items-center gap-3 bg-white rounded-2xl px-4 py-2 shadow border border-purple-100">
              <div className="flex items-center gap-1">
                {Array.from({ length: MAX_LIVES }, (_, i) => (
                  <Heart key={i} className={`w-5 h-5 transition-all ${i < lives ? 'text-red-500 fill-red-500 scale-100' : 'text-gray-200 scale-75'}`} />
                ))}
              </div>
              <div className="w-px h-5 bg-gray-200" />
              <div className="flex items-center gap-1">
                {Array.from({ length: MAX_STARS }, (_, i) => (
                  <Star key={i} className={`w-5 h-5 transition-all ${i < stars ? 'text-yellow-400 fill-yellow-400 scale-100' : 'text-gray-200 scale-75'}`} />
                ))}
              </div>
            </div>
            <span className="text-sm text-gray-500">{completedLevels.size}/{questions.length} selesai</span>
            {!isTestMode && (
              <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/levels')}>
                Pilih Level
              </Button>
            )}
            <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate(backRoute)}>
              {isTestMode ? <><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</> : <><Home className="mr-2 h-4 w-4" />Menu</>}
            </Button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-white rounded-2xl p-3 shadow mb-4 border border-purple-100">
          <div className="flex gap-1">
            {questions.map((_, idx) => (
              <button key={idx} onClick={() => goToQuestion(idx)}
                title={`Level ${idx + 1}`}
                className={`flex-1 h-2 rounded-full transition-all ${completedLevels.has(idx) ? 'bg-green-500' : idx === currentIdx ? 'bg-blue-500' : 'bg-gray-200 hover:bg-gray-300'}`} />
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1.5 text-center">Level {currentIdx + 1} dari {questions.length}</p>
        </div>

        <div className="grid grid-cols-12 gap-4">
          {/* Left — toolbar + navigation */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
            className="col-span-3 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
              <ComponentToolbar onAddComponent={handleAddComponent} />
            </div>
            {questions.length > 1 && (
              <div className="bg-white rounded-2xl p-4 shadow-lg border-2 border-pink-100 space-y-2">
                <h3 className="text-sm mb-2 text-gray-700">Navigasi Level</h3>
                <Button className="w-full rounded-xl border-2 border-gray-300 bg-white text-gray-700 hover:bg-gray-50" variant="outline" onClick={() => goToQuestion(currentIdx - 1)} disabled={currentIdx === 0}>← Sebelumnya</Button>
                <Button className={`w-full rounded-xl ${canGoNext ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' : 'bg-gray-200 text-gray-500'}`}
                  onClick={() => goToQuestion(currentIdx + 1)} disabled={!canGoNext || isLast}>
                  {isLast ? '✓ Level Terakhir' : 'Berikutnya →'}
                </Button>
                {!canGoNext && !isLast && <p className="text-xs text-center text-orange-600">Selesaikan level ini dulu</p>}
              </div>
            )}
          </motion.div>

          {/* Center — canvas + components + wires below */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="col-span-6 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
              <h3 className="text-lg mb-4 text-gray-700">Susun Rangkaian Anda</h3>
              {canvas}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 shadow-lg border-2 border-green-100">
                <h3 className="text-sm mb-3 text-gray-700">Komponen ({userComponents.length})</h3>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {userComponents.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Belum ada komponen</p>}
                  {userComponents.map(c => (
                    <div key={c.id}
                      className={`p-2 rounded-xl border-2 cursor-pointer transition-all ${selectedComponent === c.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-gray-300'}`}
                      onClick={() => setSelectedComponent(c.id)}>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs capitalize text-gray-700">{c.type}</div>
                          <div className="text-xs text-gray-500">{c.label}</div>
                        </div>
                        <button onClick={e => { e.stopPropagation(); handleDeleteComponent(c.id); }} className="text-red-400 hover:text-red-600"><X className="h-3 w-3" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 shadow-lg border-2 border-purple-100">
                <h3 className="text-sm mb-3 text-gray-700">Kabel ({userWires.length})</h3>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {userWires.length === 0 && <p className="text-xs text-gray-400 text-center py-4">Klik titik output → input</p>}
                  {userWires.map((wire, idx) => {
                    const fc = userComponents.find(c => c.id === wire.from);
                    const tc = userComponents.find(c => c.id === wire.to);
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

          {/* Right — soal + aksi + feedback */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="col-span-3 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded-full">Level {currentIdx + 1}</span>
                {completedLevels.has(currentIdx) && <span className="text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">✓ Selesai</span>}
              </div>
              {currentQ?.title && <p className="text-base text-gray-800 mb-2">{currentQ.title}</p>}
              <p className="text-sm text-gray-600 leading-relaxed">{currentQ?.questionText}</p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-pink-100 space-y-3">
              <Button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-xl h-12"
                onClick={checkAnswer} disabled={userComponents.length === 0}>
                <CheckCircle className="mr-2 h-4 w-4" />Cek Jawaban
              </Button>
              <Button className="w-full rounded-xl h-12" variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" />Reset
              </Button>
            </div>

            {feedback && (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className={`rounded-2xl p-5 shadow-lg ${feedback === 'correct' ? 'bg-green-100 border-4 border-green-500' : 'bg-red-100 border-4 border-red-500'}`}>
                <div className="flex items-center gap-3">
                  {feedback === 'correct' ? <CheckCircle className="w-8 h-8 text-green-600 shrink-0" /> : <XCircle className="w-8 h-8 text-red-600 shrink-0" />}
                  <div>
                    <p className={`text-base ${feedback === 'correct' ? 'text-green-800' : 'text-red-800'}`}>{feedback === 'correct' ? 'Benar! 🎉' : 'Salah'}</p>
                    <p className={`text-xs ${feedback === 'correct' ? 'text-green-700' : 'text-red-700'}`}>
                      {feedback === 'correct' ? 'Rangkaian sudah benar.' : 'Coba periksa kembali.'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
      {feedbackDialog}
    </div>
  );

  // ── MOBILE layout (< lg) ────────────────────────────────────────────────
  const mobileLayout = (
    <div className="lg:hidden min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50">
      {/* Test Mode Banner */}
      {isTestMode && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" />
            <span className="font-bold">Mode Test</span>
            <span className="opacity-80">— Skor tidak tersimpan</span>
          </div>
          <button className="text-xs underline" onClick={() => navigate('/dashboard')}>Dashboard</button>
        </div>
      )}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h1 className="text-xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">Mode Player</h1>
          <div className="flex items-center gap-2">
            {/* Mini HUD */}
            <div className="flex items-center gap-1 bg-white rounded-xl px-2 py-1 shadow-sm border border-purple-100">
              {Array.from({ length: MAX_LIVES }, (_, i) => (
                <Heart key={i} className={`w-3.5 h-3.5 ${i < lives ? 'text-red-500 fill-red-500' : 'text-gray-200'}`} />
              ))}
              <div className="w-px h-3 bg-gray-200 mx-0.5" />
              {Array.from({ length: MAX_STARS }, (_, i) => (
                <Star key={i} className={`w-3.5 h-3.5 ${i < stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
              ))}
            </div>
            <div className="flex gap-2 shrink-0">
              {!isTestMode && (
                <Button size="sm" className="rounded-xl border-2 border-gray-200 bg-white text-gray-700 text-xs px-2" onClick={() => navigate('/levels')}>
                  Level
                </Button>
              )}
              <Button size="sm" className="rounded-xl border-2 border-gray-200 bg-white text-gray-700" onClick={() => navigate(backRoute)}>
                {isTestMode ? <LayoutDashboard className="h-4 w-4" /> : <Home className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {questions.map((_, idx) => (
            <button key={idx} onClick={() => goToQuestion(idx)}
              className={`rounded-full transition-all ${idx === currentIdx ? 'w-6 h-3 bg-blue-500' : completedLevels.has(idx) ? 'w-3 h-3 bg-green-500' : 'w-3 h-3 bg-gray-300'}`} />
          ))}
          <span className="text-xs text-gray-500 ml-auto">{completedLevels.size}/{questions.length}</span>
        </div>
      </div>

      <div className="p-3 space-y-3 pb-8">
        <div className="bg-white rounded-2xl shadow border border-purple-100 px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">Level {currentIdx + 1}</span>
            {completedLevels.has(currentIdx) && <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">✓ Selesai</span>}
          </div>
          {currentQ?.title && <p className="font-medium text-gray-800 text-sm">{currentQ.title}</p>}
          <p className="text-gray-600 text-xs mt-1 leading-relaxed">{currentQ?.questionText}</p>
        </div>

        <div className="bg-white rounded-2xl shadow border border-blue-100 p-3">{canvas}</div>

        <div className="bg-white rounded-2xl shadow border border-blue-100 px-3 py-3">
          <p className="text-xs text-gray-500 mb-2">Tap untuk menambahkan komponen:</p>
          <ComponentToolbar onAddComponent={handleAddComponent} horizontal />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl shadow border border-green-100 p-3">
            <h3 className="text-xs text-gray-600 mb-2">Komponen ({userComponents.length})</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {userComponents.map(c => (
                <div key={c.id} className="flex items-center justify-between bg-green-50 rounded-lg px-2 py-1 text-xs">
                  <span className="truncate">{c.label || c.type}</span>
                  <button onClick={() => handleDeleteComponent(c.id)} className="text-red-400 hover:text-red-600 ml-1 shrink-0"><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow border border-purple-100 p-3">
            <h3 className="text-xs text-gray-600 mb-2">Kabel ({userWires.length})</h3>
            <div className="space-y-1 max-h-28 overflow-y-auto">
              {userWires.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Belum ada</p>}
              {userWires.map((wire, idx) => {
                const fc = userComponents.find(c => c.id === wire.from);
                const tc = userComponents.find(c => c.id === wire.to);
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
          <Button className="flex-1 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl text-base"
            onClick={checkAnswer} disabled={userComponents.length === 0}>
            <CheckCircle className="mr-2 h-5 w-5" />Cek Jawaban
          </Button>
          <Button className="h-12 px-5 rounded-2xl border-2" variant="outline" onClick={handleReset}>
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        {questions.length > 1 && (
          <div className="flex gap-3 pb-2">
            <Button className="flex-1 rounded-2xl h-11 border-2 border-gray-300 bg-white text-gray-700" variant="outline"
              onClick={() => goToQuestion(currentIdx - 1)} disabled={currentIdx === 0}>← Sebelumnya</Button>
            <Button className={`flex-1 rounded-2xl h-11 ${canGoNext ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white' : 'bg-gray-200 text-gray-400'}`}
              onClick={() => goToQuestion(currentIdx + 1)} disabled={!canGoNext || isLast}>
              {isLast ? '✓ Selesai' : 'Berikutnya →'}
            </Button>
          </div>
        )}
      </div>
      {feedbackDialog}
    </div>
  );

  return <>{desktopLayout}{mobileLayout}</>;
}
