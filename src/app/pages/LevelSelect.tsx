import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Lock, CheckCircle, Play, Wrench, Star, Trophy, ArrowLeft, FolderOpen } from 'lucide-react';
import { CircuitQuestion, LevelCategory } from '../types/circuit';
import { getQuestions } from '../utils/circuitStorage';
import { getCategories } from '../utils/categoryStorage';
import { useAuth } from '../context/AuthContext';
import { getPlayerStats, isCategoryCompleted, getCategoryProgress } from '../utils/playerStats';
import { motion, AnimatePresence } from 'motion/react';

export default function LevelSelect() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);
  const [categories, setCategories] = useState<LevelCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<LevelCategory | null>(null);
  const playerStats = user ? getPlayerStats(user.id) : null;

  useEffect(() => {
    setQuestions(getQuestions());
    setCategories(getCategories());
  }, []);

  if (categories.length === 0 && questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white rounded-3xl p-10 shadow-2xl max-w-md border-2 border-purple-100">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl mb-4 text-gray-800">Belum Ada Level</h2>
          <p className="text-gray-600 mb-8">Builder belum membuat level atau soal.</p>
          <Button className="w-full h-12 rounded-2xl border-2" variant="outline" onClick={() => navigate('/menu')}>
            <Home className="mr-2 h-5 w-5" />Menu
          </Button>
        </motion.div>
      </div>
    );
  }

  const isCatUnlocked = (catIdx: number): boolean => {
    if (catIdx === 0) return true;
    if (!user || !playerStats) return catIdx === 0;
    for (let i = 0; i < catIdx; i++) {
      if (!isCategoryCompleted(user.id, categories[i].questionIds)) return false;
    }
    return true;
  };

  // Step 1: Category grid
  const categoryView = (
    <motion.div key="cats" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="flex items-center justify-between mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-3xl md:text-4xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">Pilih Level</h1>
          <p className="text-gray-500 mt-1">{categories.length} kategori tersedia</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
          <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/ranking')}>
            <Trophy className="mr-2 h-4 w-4" />Ranking
          </Button>
          <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/menu')}>
            <Home className="mr-2 h-4 w-4" />Menu
          </Button>
        </motion.div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, idx) => {
          const unlocked = isCatUnlocked(idx);
          const progress = user ? getCategoryProgress(user.id, cat.questionIds) : { completed: 0, total: cat.questionIds.length };
          const completed = progress.completed === progress.total && progress.total > 0;
          return (
            <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
              whileHover={unlocked ? { scale: 1.02, y: -3 } : {}} whileTap={unlocked ? { scale: 0.98 } : {}}>
              <div className={`rounded-2xl p-5 shadow-lg border-2 transition-all h-full flex flex-col ${
                unlocked ? 'bg-white border-transparent hover:border-purple-300 cursor-pointer' : 'bg-gray-100 border-gray-200 cursor-not-allowed opacity-60'
              }`} onClick={() => unlocked && setSelectedCategory(cat)}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${unlocked ? 'text-purple-600 bg-purple-50' : 'text-gray-500 bg-gray-200'}`}>{cat.name}</span>
                  {completed ? <CheckCircle className="w-5 h-5 text-green-500" /> : !unlocked ? <Lock className="w-5 h-5 text-gray-400" /> : null}
                </div>
                <h3 className={`text-base mb-2 ${unlocked ? 'text-gray-800' : 'text-gray-400'}`}>{cat.description || 'Tanpa deskripsi'}</h3>
                <div className="flex gap-3 text-xs text-gray-400 mb-4 flex-1">
                  <span>{cat.questionIds.length} soal</span>
                  {unlocked && <span className="text-green-600">{progress.completed}/{progress.total} selesai</span>}
                </div>
                {unlocked ? (
                  <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-xl h-10 text-sm">
                    <FolderOpen className="mr-2 h-4 w-4" />{completed ? 'Main Lagi' : 'Mulai'}
                  </Button>
                ) : (
                  <Button className="w-full bg-gray-200 text-gray-400 rounded-xl h-10 text-sm" disabled>
                    <Lock className="mr-2 h-4 w-4" />Terkunci
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );

  // Step 2: Questions within category
  const questionView = selectedCategory && (() => {
    const catQs = selectedCategory.questionIds.map(qid => questions.find(q => q.id === qid)).filter((q): q is CircuitQuestion => !!q);
    const isQUnlocked = (qi: number): boolean => {
      if (qi === 0) return true;
      if (!user || !playerStats) return false;
      const prevLvl = playerStats.levels.find(l => l.levelId === catQs[qi - 1]?.id);
      return prevLvl?.completed === true;
    };
    return (
      <motion.div key="qs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Button size="sm" variant="outline" className="rounded-xl border-2 border-gray-200" onClick={() => setSelectedCategory(null)}>
              <ArrowLeft className="h-4 w-4 mr-1" />Kembali
            </Button>
            <div>
              <h1 className="text-2xl md:text-3xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">{selectedCategory.name}</h1>
              <p className="text-gray-500 text-sm">{selectedCategory.description} · {catQs.length} soal</p>
            </div>
          </div>
          <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/menu')}>
            <Home className="mr-2 h-4 w-4" />Menu
          </Button>
        </div>
        {catQs.length === 0 ? (
          <div className="text-center bg-white rounded-3xl p-8 shadow-lg border-2 border-purple-100">
            <p className="text-gray-500">Belum ada soal di kategori ini.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {catQs.map((q, idx) => {
              const unlocked = isQUnlocked(idx);
              const lvl = playerStats?.levels.find(l => l.levelId === q.id);
              const done = lvl?.completed === true;
              return (
                <motion.div key={q.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                  whileHover={unlocked ? { scale: 1.01 } : {}} whileTap={unlocked ? { scale: 0.99 } : {}}>
                  <div className={`rounded-2xl p-4 shadow-lg border-2 transition-all flex items-center gap-4 ${
                    unlocked ? 'bg-white border-transparent hover:border-purple-300 cursor-pointer' : 'bg-gray-100 border-gray-200 cursor-not-allowed opacity-60'
                  }`} onClick={() => unlocked && navigate(`/player?category=${selectedCategory.id}&question=${q.id}`)}>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                      done ? 'bg-green-100 text-green-700' : unlocked ? 'bg-purple-100 text-purple-700' : 'bg-gray-200 text-gray-400'
                    }`}>
                      {done ? <CheckCircle className="w-6 h-6" /> : !unlocked ? <Lock className="w-5 h-5" /> : idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-sm font-medium truncate ${unlocked ? 'text-gray-800' : 'text-gray-400'}`}>{q.title || `Soal ${idx + 1}`}</h3>
                      <p className={`text-xs truncate ${unlocked ? 'text-gray-500' : 'text-gray-400'}`}>{q.questionText}</p>
                    </div>
                    {done && (
                      <div className="flex items-center gap-1 shrink-0">
                        {[1, 2, 3].map(i => <Star key={i} className={`w-4 h-4 ${i <= (lvl?.stars ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />)}
                      </div>
                    )}
                    {unlocked && !done && (
                      <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl h-9 text-xs shrink-0">
                        <Play className="mr-1 h-3 w-3" />Mulai
                      </Button>
                    )}
                    {!unlocked && <span className="text-xs text-gray-400 shrink-0">Terkunci</span>}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    );
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {selectedCategory ? questionView : categoryView}
        </AnimatePresence>
      </div>
    </div>
  );
}
