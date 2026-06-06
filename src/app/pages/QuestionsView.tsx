import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Edit, Trash2, Plus, BookOpen } from 'lucide-react';
import { CircuitQuestion } from '../types/circuit';
import { getQuestions, deleteQuestion } from '../utils/circuitStorage';
import { toast } from 'sonner';
import { motion } from 'motion/react';

export default function QuestionsView() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);

  const load = () => setQuestions(getQuestions());

  useEffect(() => { load(); }, []);

  const handleDelete = (id: string) => {
    deleteQuestion(id);
    load();
    toast.success('Soal dihapus');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-3xl md:text-4xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            Daftar Soal
          </motion.h1>
          <div className="flex gap-2">
            <Button
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-2xl"
              onClick={() => navigate('/builder')}
            >
              <Plus className="mr-2 h-4 w-4" />
              Buat Soal Baru
            </Button>
            <Button
              className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl"
              onClick={() => navigate('/menu')}
            >
              <Home className="mr-2 h-4 w-4" />
              Menu
            </Button>
          </div>
        </div>

        {questions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center bg-white rounded-3xl p-12 shadow-2xl border-2 border-purple-100"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl mb-3 text-gray-800">Belum Ada Soal</h2>
            <p className="text-gray-500 mb-6">Buat soal pertama Anda di Mode Builder!</p>
            <Button
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-2xl px-8 h-12"
              onClick={() => navigate('/builder')}
            >
              <Plus className="mr-2 h-4 w-4" />
              Buat Soal Sekarang
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100 hover:border-purple-300 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs px-3 py-1 rounded-full">
                        Soal {idx + 1}
                      </span>
                      <h3 className="text-lg text-gray-800 truncate">
                        {q.title || '(Tanpa Judul)'}
                      </h3>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">{q.questionText}</p>
                    <div className="mt-3 flex gap-4 text-xs text-gray-400">
                      <span>{q.correctCircuit.components.length} komponen</span>
                      <span>{q.correctCircuit.wires.length} kabel</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50"
                      onClick={() => navigate(`/builder?edit=${q.id}`)}
                    >
                      <Edit className="h-4 w-4 text-blue-600" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl border-2 border-red-200 hover:border-red-400 hover:bg-red-50"
                      onClick={() => handleDelete(q.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
