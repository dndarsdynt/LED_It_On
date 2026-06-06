import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Wrench, Gamepad2, Home, Sparkles, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

export default function Menu() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-5xl w-full"
      >
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-5xl mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
        >
          Pilih Mode Permainan
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-gray-600 mb-12 text-lg"
        >
          Buat rangkaian sendiri atau selesaikan puzzle rangkaian digital
        </motion.p>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.98 }}
          >
            <div
              className="bg-white rounded-3xl p-10 shadow-xl cursor-pointer border-4 border-transparent hover:border-blue-400 transition-all h-full"
              onClick={() => navigate('/builder')}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Wrench className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl mb-4 text-gray-800">Mode Builder</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Buat soal rangkaian digital dengan komponen saklar, gerbang logika, dan LED
              </p>
              <Button
                size="lg"
                className="w-full h-14 text-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-2xl shadow-md hover:shadow-lg transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/builder');
                }}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Mulai Membuat
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ scale: 1.03, y: -5 }}
            whileTap={{ scale: 0.98 }}
          >
            <div
              className="bg-white rounded-3xl p-10 shadow-xl cursor-pointer border-4 border-transparent hover:border-purple-400 transition-all h-full"
              onClick={() => navigate('/levels')}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Gamepad2 className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl mb-4 text-gray-800">Mode Player</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Selesaikan puzzle dengan menyusun komponen dan kabel rangkaian dengan benar
              </p>
              <Button
                size="lg"
                className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-2xl shadow-md hover:shadow-lg transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/player');
                }}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Mulai Bermain
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex gap-4 justify-center flex-wrap"
        >
          <Button
            size="lg"
            className="bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 rounded-2xl px-8 py-6 shadow-md hover:shadow-lg transition-all"
            onClick={() => navigate('/questions')}
          >
            <BookOpen className="mr-2 h-5 w-5" />
            Daftar Soal
          </Button>
          <Button
            size="lg"
            className="bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 rounded-2xl px-8 py-6 shadow-md hover:shadow-lg transition-all"
            onClick={() => navigate('/')}
          >
            <Home className="mr-2 h-5 w-5" />
            Kembali ke Beranda
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
