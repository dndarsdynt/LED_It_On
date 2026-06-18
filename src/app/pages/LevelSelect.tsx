import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Lock, CheckCircle, Play, Wrench, Star, Trophy } from 'lucide-react';
import { CircuitQuestion } from '../types/circuit';
import { getQuestions } from '../utils/circuitStorage';
import { useAuth } from '../context/AuthContext';
import { getPlayerStats } from '../utils/playerStats';
import { motion } from 'motion/react';

export default function LevelSelect() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);
  const [playerStats, setPlayerStats] = useState(user ? getPlayerStats(user.id) : null);

  useEffect(() => {
    setQuestions(getQuestions());
    if (user) setPlayerStats(getPlayerStats(user.id));
  }, [user]);

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="text-center bg-white rounded-3xl p-10 shadow-2xl max-w-md border-2 border-purple-100">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Wrench className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl mb-4 text-gray-800">Belum Ada Soal</h2>
          <p className="text-gray-600 mb-8">Buat soal terlebih dahulu di Mode Builder!</p>
          <div className="space-y-3">
            <Button className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl" onClick={() => navigate('/builder')}>
              Ke Mode Builder
            </Button>
            <Button className="w-full h-12 rounded-2xl border-2" variant="outline" onClick={() => navigate('/menu')}>
              <Home className="mr-2 h-5 w-5" />Menu
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-3xl md:text-4xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent">
              Pilih Level
            </h1>
            <p className="text-gray-500 mt-1">{questions.length} level tersedia</p>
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

        {/* Level grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {questions.map((q, idx) => {
            const lvl = playerStats?.levels.find(l => l.levelId === q.id);
            const isCompleted = lvl?.completed === true;
            // Level is unlocked if: it's the first level, OR the previous level is completed
            const prevLvl = idx > 0 ? playerStats?.levels.find(l => l.levelId === questions[idx - 1].id) : null;
            const isUnlocked = idx === 0 || prevLvl?.completed === true;

            return (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={isUnlocked ? { scale: 1.02, y: -3 } : {}}
              whileTap={isUnlocked ? { scale: 0.98 } : {}}
            >
              <div
                className={`rounded-2xl p-5 shadow-lg border-2 transition-all h-full flex flex-col ${
                  isUnlocked
                    ? 'bg-white border-transparent hover:border-purple-300 cursor-pointer'
                    : 'bg-gray-100 border-gray-200 cursor-not-allowed opacity-60'
                }`}
                onClick={() => isUnlocked && navigate(`/player?level=${idx}`)}
              >
                {/* Level number badge */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs px-3 py-1 rounded-full ${
                    isUnlocked ? 'text-purple-600 bg-purple-50' : 'text-gray-500 bg-gray-200'
                  }`}>
                    Level {idx + 1}
                  </span>
                  {isCompleted ? (
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map(i => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i <= (lvl?.stars ?? 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                      ))}
                    </div>
                  ) : !isUnlocked ? (
                    <Lock className="w-5 h-5 text-gray-400" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-gray-200" />
                  )}
                </div>

                {/* Title */}
                <h3 className={`text-base mb-2 line-clamp-1 ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
                  {q.title || `Level ${idx + 1}`}
                </h3>

                {/* Question preview */}
                <p className={`text-sm leading-relaxed flex-1 line-clamp-3 mb-4 ${isUnlocked ? 'text-gray-500' : 'text-gray-400'}`}>
                  {isUnlocked ? q.questionText : 'Selesaikan level sebelumnya untuk membuka level ini.'}
                </p>

                {/* Stats */}
                <div className="flex gap-3 text-xs text-gray-400 mb-4">
                  <span>{q.correctCircuit.components.length} komponen</span>
                  <span>·</span>
                  <span>{q.correctCircuit.wires.length} kabel</span>
                </div>

                {isUnlocked ? (
                  <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-xl h-10 text-sm">
                    <Play className="mr-2 h-4 w-4" />{isCompleted ? 'Main Lagi' : 'Mulai Level'}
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
      </div>
    </div>
  );
}
