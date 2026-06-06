import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { BookOpen, Info, Zap, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4 overflow-hidden relative">
      {/* Decorative floating elements */}
      <motion.div
        className="absolute top-20 left-10 w-16 h-16 bg-blue-400/20 rounded-2xl"
        animate={{
          rotate: [0, 10, 0],
          y: [0, -10, 0]
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-40 right-20 w-12 h-12 bg-green-400/20 rounded-full"
        animate={{
          scale: [1, 1.2, 1],
          y: [0, 15, 0]
        }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-32 left-1/4 w-14 h-14 bg-purple-400/20 rounded-2xl"
        animate={{
          rotate: [0, -15, 0],
          x: [0, 10, 0]
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="text-center max-w-3xl relative z-10"
      >
        {/* Icon Container */}
        <motion.div
          initial={{ scale: 0.8, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6 flex justify-center"
        >
          <div className="p-8 bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 rounded-3xl shadow-2xl shadow-yellow-400/40">
            <Lightbulb className="w-20 h-20 text-white drop-shadow-lg" />
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-6xl md:text-7xl mb-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-600 bg-clip-text text-transparent leading-tight tracking-tight"
        >
          LED It On
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-xl text-gray-700 mb-10 max-w-2xl mx-auto"
        >
          Belajar logika rangkaian digital dengan cara yang menyenangkan!
        </motion.p>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 items-center justify-center"
        >
          <Button
            size="lg"
            className="w-56 h-16 text-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 rounded-3xl shadow-xl hover:shadow-2xl transition-all hover:scale-105"
            onClick={() => navigate('/menu')}
          >
            <Zap className="mr-2 h-6 w-6" />
            Mulai
          </Button>

          <Button
            size="lg"
            className="w-56 h-16 text-xl bg-white hover:bg-gray-50 text-purple-600 rounded-3xl shadow-lg hover:shadow-xl transition-all hover:scale-105 border-2 border-purple-200"
            onClick={() => navigate('/handbook')}
          >
            <BookOpen className="mr-2 h-6 w-6" />
            Panduan
          </Button>

          <Button
            size="lg"
            className="w-56 h-16 text-xl bg-white hover:bg-gray-50 text-blue-600 rounded-3xl shadow-lg hover:shadow-xl transition-all hover:scale-105 border-2 border-blue-200"
            onClick={() => navigate('/about')}
          >
            <Info className="mr-2 h-6 w-6" />
            Tentang
          </Button>
        </motion.div>

        {/* Component Preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="flex justify-center gap-6 mt-12 flex-wrap"
        >
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-md">
            <div className="w-4 h-4 bg-green-500 rounded-full animate-pulse shadow-lg shadow-green-500/50"></div>
            <span className="text-sm text-gray-700">Saklar</span>
          </div>
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-md">
            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white text-xs">AND</div>
            <span className="text-sm text-gray-700">Gerbang</span>
          </div>
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-md">
            <div className="w-4 h-4 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/70 animate-pulse"></div>
            <span className="text-sm text-gray-700">LED</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
