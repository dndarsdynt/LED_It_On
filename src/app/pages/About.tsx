import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Code, Zap, Lightbulb, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function About() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            Tentang
          </motion.h1>
          <Button
            className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl"
            onClick={() => navigate('/')}
          >
            <Home className="mr-2 h-4 w-4" />
            Ke Beranda
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-10 shadow-2xl mb-6 border-2 border-blue-100"
        >
          <div className="text-center mb-8">
            <div className="inline-block p-6 bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 rounded-3xl mb-6 shadow-xl shadow-yellow-400/30">
              <Lightbulb className="w-20 h-20 text-white" />
            </div>
            <h2 className="text-4xl mb-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-600 bg-clip-text text-transparent">LED It On</h2>
            <p className="text-2xl text-gray-600">
              Game Edukasi Web Interaktif untuk Belajar Rangkaian Digital
            </p>
          </div>

          <div className="prose max-w-none">
            <p className="text-gray-700 text-lg leading-relaxed">
              LED It On adalah game edukasi web yang dirancang untuk membantu siswa mempelajari
              logika rangkaian digital dengan cara yang interaktif dan menyenangkan. Aplikasi ini menggabungkan pembelajaran
              visual dengan praktik langsung untuk memperkuat pemahaman tentang gerbang logika, komponen digital, dan
              pemikiran komputasional.
            </p>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-lg border-2 border-blue-100 hover:shadow-xl transition-all"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-md">
              <Code className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl mb-3 text-gray-800">Belajar Sambil Praktik</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              Bangun dan selesaikan rangkaian digital secara interaktif dengan fitur drag-and-drop dan feedback instan.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-8 shadow-lg border-2 border-purple-100 hover:shadow-xl transition-all"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-md">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl mb-3 text-gray-800">Dua Mode Seru</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              Buat soal rangkaian sendiri di Mode Builder, lalu tantang dirimu di Mode Player.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-8 shadow-lg border-2 border-pink-100 hover:shadow-xl transition-all"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center mb-4 shadow-md">
              <Lightbulb className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl mb-3 text-gray-800">Feedback Visual</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              Komponen dan kabel diberi warna untuk membantu memahami mana yang benar dan mana yang perlu diperbaiki.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-green-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Fitur Utama</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Drag & Drop Intuitif</h4>
                <p className="text-gray-600 leading-relaxed">
                  Antarmuka yang mudah digunakan untuk membangun rangkaian digital secara visual
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Komponen Beragam</h4>
                <p className="text-gray-600 leading-relaxed">
                  Saklar, gerbang logika (AND, OR, NOT, XOR), dan LED dengan visual yang jelas
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Visualisasi Koneksi</h4>
                <p className="text-gray-600 leading-relaxed">
                  Kabel visual dengan label yang menunjukkan aliran sinyal digital
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-pink-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Validasi Real-time</h4>
                <p className="text-gray-600 leading-relaxed">
                  Feedback langsung tentang solusi rangkaian yang kamu buat
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-yellow-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Penyimpanan Lokal</h4>
                <p className="text-gray-600 leading-relaxed">
                  Soal disimpan secara lokal di browser untuk akses cepat
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-3 h-3 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
              <div>
                <h4 className="font-semibold mb-2 text-lg text-gray-800">Desain Edukatif</h4>
                <p className="text-gray-600 leading-relaxed">
                  Dibuat khusus untuk siswa IT yang belajar logika digital
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-3xl p-10 shadow-2xl text-white text-center mb-6"
        >
          <Sparkles className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-3xl mb-4">Sempurna untuk Pelajar</h2>
          <p className="text-xl mb-6 opacity-95 leading-relaxed max-w-3xl mx-auto">
            Baik kamu baru mulai belajar pemrograman atau ingin memperkuat pemahamanmu tentang
            logika digital, tool ini menyediakan cara yang fun dan interaktif untuk menguasai
            rangkaian digital!
          </p>
          <Button
            size="lg"
            className="bg-white text-purple-600 hover:bg-gray-100 rounded-2xl px-8 py-6 text-lg shadow-lg"
            onClick={() => navigate('/handbook')}
          >
            Baca Panduan Lengkap
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-3xl p-8 shadow-xl text-center mb-6 border-2 border-purple-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Teknologi yang Digunakan</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['React', 'TypeScript', 'React Router', 'React DnD', 'Tailwind CSS', 'Motion/Framer'].map(
              (tech) => (
                <span
                  key={tech}
                  className="px-6 py-3 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl text-base font-semibold text-gray-700 shadow-md hover:shadow-lg transition-all"
                >
                  {tech}
                </span>
              )
            )}
          </div>
        </motion.div>

        <div className="text-center mt-8">
          <Button
            size="lg"
            className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 rounded-3xl px-10 py-7 text-xl shadow-xl hover:shadow-2xl transition-all hover:scale-105"
            onClick={() => navigate('/menu')}
          >
            Mulai Sekarang
          </Button>
        </div>
      </div>
    </div>
  );
}
