import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, BookOpen, Power, Lightbulb, Cpu } from 'lucide-react';
import { Material } from '../types/circuit';
import { getMaterials } from '../utils/materialStorage';
import { motion } from 'motion/react';
import LogicGateSymbol from '../components/LogicGateSymbol';

export default function Handbook() {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<Material[]>([]);

  useEffect(() => {
    setMaterials(getMaterials());
  }, []);

  const components = [
    { type: 'Saklar (Switch)', componentType: 'switch' as const, color: 'from-green-400 to-green-600', description: 'Komponen input yang bisa dalam keadaan ON (1) atau OFF (0).', isGate: false, icon: Power },
    { type: 'Gerbang AND', componentType: 'and' as const, color: 'from-blue-400 to-blue-600', description: 'Output 1 hanya jika SEMUA input bernilai 1.', isGate: true },
    { type: 'Gerbang OR', componentType: 'or' as const, color: 'from-purple-400 to-purple-600', description: 'Output 1 jika minimal satu input bernilai 1.', isGate: true },
    { type: 'Gerbang NOT', componentType: 'not' as const, color: 'from-red-400 to-red-600', description: 'Membalik nilai input. Input 1 menjadi 0, dan sebaliknya.', isGate: true },
    { type: 'Gerbang XOR', componentType: 'xor' as const, color: 'from-green-400 to-green-600', description: 'Output 1 jika input berbeda.', isGate: true },
    { type: 'LED (Output)', componentType: 'led' as const, color: 'from-yellow-400 to-yellow-600', description: 'Menyala jika menerima sinyal 1.', isGate: false, icon: Lightbulb },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Panduan
          </motion.h1>
          <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/')}>
            <Home className="mr-2 h-4 w-4" />Ke Beranda
          </Button>
        </div>

        {materials.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-blue-100 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Materi belum tersedia. Builder belum menambahkan materi pembelajaran.</p>
          </motion.div>
        ) : (
          <div className="space-y-4 mb-6">
            {materials.map((mat, idx) => (
              <motion.div key={mat.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
                className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-blue-100 text-blue-700 text-xs px-2.5 py-0.5 rounded-full font-medium">#{mat.order}</span>
                  <h2 className="text-xl font-bold text-gray-800">{mat.title}</h2>
                </div>
                <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{mat.content}</div>
              </motion.div>
            ))}
          </div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-purple-100">
          <h2 className="text-3xl mb-6 text-gray-800">Referensi Komponen</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {components.map((comp, idx) => (
              <motion.div key={comp.type} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.05 * idx }}
                className="border-2 border-gray-200 rounded-2xl p-6 hover:border-purple-300 hover:shadow-lg transition-all">
                <div className={`bg-gradient-to-br ${comp.color} rounded-xl p-4 shadow-md mb-4 flex items-center justify-center h-24`}>
                  {comp.isGate ? (
                    <div className="w-20 h-16"><LogicGateSymbol type={comp.componentType} className="w-full h-full text-white" /></div>
                  ) : comp.icon ? (
                    <comp.icon className="w-12 h-12 text-white" />
                  ) : null}
                </div>
                <h3 className="text-lg mb-2 text-gray-800 font-semibold">{comp.type}</h3>
                <p className="text-gray-700 text-sm leading-relaxed">{comp.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-pink-100">
          <h2 className="text-3xl mb-6 text-gray-800">Cara Menggunakan</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border-2 border-blue-200">
              <h3 className="text-xl font-semibold mb-4 text-blue-800 flex items-center gap-2">
                <Cpu className="w-6 h-6" /> Mode Player
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700 leading-relaxed text-sm">
                <li>Pilih kategori level yang tersedia</li>
                <li>Pilih soal yang sudah terbuka</li>
                <li>Baca soal dengan teliti</li>
                <li>Seret komponen yang tepat ke canvas</li>
                <li>Hubungkan dengan kabel sesuai logika yang benar</li>
                <li>Klik Cek Jawaban untuk mengetahui hasilnya</li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-6 border-2 border-purple-200">
              <h3 className="text-xl font-semibold mb-4 text-purple-800 flex items-center gap-2">
                <Lightbulb className="w-6 h-6" /> Tips
              </h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700 leading-relaxed text-sm">
                <li>Setiap soal memiliki 3 nyawa dan 3 bintang</li>
                <li>Jawaban salah mengurangi 1 nyawa dan 1 bintang</li>
                <li>Skor = bintang tersisa x 100 (maks 300)</li>
                <li>Selesaikan semua soal di kategori untuk membuka kategori berikutnya</li>
                <li>Coba dapatkan 3 bintang di setiap soal!</li>
              </ul>
            </div>
          </div>
        </motion.div>

        <div className="text-center">
          <Button size="lg" className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 rounded-3xl px-10 py-7 text-xl shadow-xl"
            onClick={() => navigate('/menu')}>
            Mulai Belajar
          </Button>
        </div>
      </div>
    </div>
  );
}
