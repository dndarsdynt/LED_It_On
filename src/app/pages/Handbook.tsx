import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Power, Lightbulb, Cpu } from 'lucide-react';
import { motion } from 'motion/react';
import LogicGateSymbol from '../components/LogicGateSymbol';

export default function Handbook() {
  const navigate = useNavigate();

  const components = [
    {
      type: 'Saklar (Switch)',
      componentType: 'switch' as const,
      color: 'from-green-400 to-green-600',
      description: 'Komponen input yang bisa dalam keadaan ON (1) atau OFF (0). Berfungsi sebagai sumber sinyal digital.',
      example: 'Saklar A = ON, Saklar B = OFF',
      isGate: false,
      icon: Power,
    },
    {
      type: 'Gerbang AND',
      componentType: 'and' as const,
      color: 'from-blue-400 to-blue-600',
      description: 'Menghasilkan output 1 hanya jika SEMUA input bernilai 1. Jika salah satu input 0, output akan 0.',
      example: 'A=1 AND B=1 → Output=1 | A=1 AND B=0 → Output=0',
      isGate: true,
    },
    {
      type: 'Gerbang OR',
      componentType: 'or' as const,
      color: 'from-purple-400 to-purple-600',
      description: 'Menghasilkan output 1 jika MINIMAL SATU input bernilai 1. Output 0 hanya jika semua input 0.',
      example: 'A=1 OR B=0 → Output=1 | A=0 OR B=0 → Output=0',
      isGate: true,
    },
    {
      type: 'Gerbang NOT',
      componentType: 'not' as const,
      color: 'from-red-400 to-red-600',
      description: 'Membalik nilai input. Jika input 1 maka output 0, dan sebaliknya. Disebut juga inverter.',
      example: 'NOT(1) → 0 | NOT(0) → 1',
      isGate: true,
    },
    {
      type: 'Gerbang XOR',
      componentType: 'xor' as const,
      color: 'from-green-400 to-green-600',
      description: 'Menghasilkan output 1 jika input berbeda. Output 0 jika semua input sama (semua 0 atau semua 1).',
      example: 'A=1 XOR B=0 → Output=1 | A=1 XOR B=1 → Output=0',
      isGate: true,
    },
    {
      type: 'LED (Output)',
      componentType: 'led' as const,
      color: 'from-yellow-400 to-yellow-600',
      description: 'Komponen output yang menyala (ON) jika menerima sinyal 1, dan mati (OFF) jika menerima sinyal 0.',
      example: 'Input=1 → LED menyala ✨ | Input=0 → LED mati',
      isGate: false,
      icon: Lightbulb,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-4xl md:text-5xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
          >
            Panduan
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
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-blue-100"
        >
          <div className="flex items-start gap-4 mb-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-4 shadow-lg">
              <Cpu className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl mb-3 text-gray-800">Apa itu Rangkaian Digital?</h2>
              <p className="text-gray-700 text-lg leading-relaxed mb-3">
                Rangkaian digital adalah sistem elektronik yang bekerja dengan dua nilai: 0 (OFF/FALSE) dan 1 (ON/TRUE).
                Rangkaian ini menggunakan komponen-komponen seperti saklar, gerbang logika, dan LED untuk memproses dan
                menampilkan informasi.
              </p>
              <p className="text-gray-700 text-lg leading-relaxed">
                Rangkaian digital adalah dasar dari semua komputer modern, smartphone, dan perangkat elektronik digital lainnya!
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-purple-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Komponen Rangkaian</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {components.map((component, index) => (
              <motion.div
                key={component.type}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * index }}
                className="border-2 border-gray-200 rounded-2xl p-6 hover:border-purple-300 hover:shadow-lg transition-all"
              >
                <div className={`bg-gradient-to-br ${component.color} rounded-xl p-4 shadow-md mb-4 flex items-center justify-center h-24`}>
                  {component.isGate ? (
                    <div className="w-20 h-16">
                      <LogicGateSymbol type={component.componentType} className="w-full h-full text-white" />
                    </div>
                  ) : (
                    <component.icon className="w-12 h-12 text-white" />
                  )}
                </div>
                <h3 className="text-xl mb-3 text-gray-800 font-semibold">{component.type}</h3>
                <p className="text-gray-700 text-sm mb-4 leading-relaxed">{component.description}</p>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                  <p className="text-xs text-gray-600 mb-2 font-medium">Contoh:</p>
                  <p className="text-sm text-gray-800 font-mono leading-relaxed">{component.example}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-orange-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Simbol Gerbang Logika</h2>
          <p className="text-gray-700 text-lg mb-6">
            Setiap gerbang logika memiliki bentuk simbol standar yang digunakan dalam diagram rangkaian digital:
          </p>
          <div className="grid md:grid-cols-4 gap-6">
            {['and', 'or', 'not', 'xor'].map((gate) => {
              const gateInfo = {
                and: { name: 'AND', color: 'from-blue-400 to-blue-600', desc: 'Bentuk D dengan sisi datar' },
                or: { name: 'OR', color: 'from-purple-400 to-purple-600', desc: 'Bentuk melengkung di input' },
                not: { name: 'NOT', color: 'from-red-400 to-red-600', desc: 'Segitiga dengan lingkaran kecil' },
                xor: { name: 'XOR', color: 'from-green-400 to-green-600', desc: 'Seperti OR dengan garis ekstra' }
              };
              const info = gateInfo[gate as keyof typeof gateInfo];

              return (
                <div key={gate} className="bg-gray-50 rounded-2xl p-6 border-2 border-gray-200">
                  <div className={`bg-gradient-to-br ${info.color} rounded-xl p-4 mb-4 flex items-center justify-center h-24`}>
                    <div className="w-20 h-16">
                      <LogicGateSymbol type={gate as any} className="w-full h-full text-white" />
                    </div>
                  </div>
                  <h4 className="font-bold text-center text-lg mb-2">{info.name}</h4>
                  <p className="text-xs text-gray-600 text-center">{info.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-6 p-4 bg-blue-50 rounded-2xl border-2 border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>Tips:</strong> Setiap gerbang memiliki bentuk unik sehingga mudah dibedakan dalam diagram rangkaian.
              Simbol-simbol ini adalah standar internasional yang digunakan di seluruh dunia!
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-green-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Contoh Rangkaian Sederhana</h2>
          <p className="text-gray-700 text-lg mb-6">
            Berikut adalah contoh rangkaian: <span className="font-semibold">"LED menyala jika Saklar A DAN Saklar B ON"</span>
          </p>

          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8 border-2 border-blue-200">
            <div className="flex flex-col md:flex-row items-center justify-center gap-8">
              {/* Saklar A */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-green-200">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-md">
                    <Power className="w-8 h-8 text-white" />
                  </div>
                  <span className="font-medium text-gray-800">Saklar A</span>
                </div>
              </div>

              <div className="text-2xl text-gray-400">→</div>

              {/* Saklar B */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-green-200">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center shadow-md">
                    <Power className="w-8 h-8 text-white" />
                  </div>
                  <span className="font-medium text-gray-800">Saklar B</span>
                </div>
              </div>

              <div className="text-2xl text-gray-400">→</div>

              {/* Gerbang AND */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-200">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-24 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-md p-2">
                    <LogicGateSymbol type="and" className="w-full h-full text-white" />
                  </div>
                  <span className="font-medium text-gray-800">Gerbang AND</span>
                </div>
              </div>

              <div className="text-2xl text-gray-400">→</div>

              {/* LED */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-yellow-200">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg shadow-yellow-400/50">
                    <Lightbulb className="w-8 h-8 text-yellow-900" />
                  </div>
                  <span className="font-medium text-gray-800">LED</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 p-6 bg-blue-50 rounded-2xl border-2 border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-3 text-lg">Tabel Kebenaran:</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-blue-100 border-b-2 border-blue-300">
                    <th className="p-3 text-left font-semibold text-blue-900">Saklar A</th>
                    <th className="p-3 text-left font-semibold text-blue-900">Saklar B</th>
                    <th className="p-3 text-left font-semibold text-blue-900">Gerbang AND</th>
                    <th className="p-3 text-left font-semibold text-blue-900">LED</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  <tr className="border-b border-blue-200">
                    <td className="p-3">0 (OFF)</td>
                    <td className="p-3">0 (OFF)</td>
                    <td className="p-3">0</td>
                    <td className="p-3">❌ Mati</td>
                  </tr>
                  <tr className="border-b border-blue-200">
                    <td className="p-3">0 (OFF)</td>
                    <td className="p-3">1 (ON)</td>
                    <td className="p-3">0</td>
                    <td className="p-3">❌ Mati</td>
                  </tr>
                  <tr className="border-b border-blue-200">
                    <td className="p-3">1 (ON)</td>
                    <td className="p-3">0 (OFF)</td>
                    <td className="p-3">0</td>
                    <td className="p-3">❌ Mati</td>
                  </tr>
                  <tr className="bg-green-50 border-b border-blue-200">
                    <td className="p-3">1 (ON)</td>
                    <td className="p-3">1 (ON)</td>
                    <td className="p-3 font-bold text-green-700">1</td>
                    <td className="p-3 font-bold text-green-700">✅ Menyala</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-3xl p-8 shadow-xl mb-6 border-2 border-pink-100"
        >
          <h2 className="text-3xl mb-6 text-gray-800">Cara Menggunakan Aplikasi Ini</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border-2 border-blue-200">
              <h3 className="text-2xl font-semibold mb-4 text-blue-800 flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-lg">🔧</span>
                </div>
                Mode Builder
              </h3>
              <ul className="list-disc list-inside space-y-3 text-gray-700 leading-relaxed">
                <li>Tulis soal yang menjelaskan rangkaian yang ingin dibuat</li>
                <li>Seret komponen dari palet ke canvas</li>
                <li>Hubungkan komponen dengan kabel</li>
                <li>Simpan soal untuk dimainkan di Mode Player</li>
              </ul>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-2xl p-6 border-2 border-purple-200">
              <h3 className="text-2xl font-semibold mb-4 text-purple-800 flex items-center gap-2">
                <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                  <span className="text-white text-lg">🎮</span>
                </div>
                Mode Player
              </h3>
              <ul className="list-disc list-inside space-y-3 text-gray-700 leading-relaxed">
                <li>Baca soal dengan teliti</li>
                <li>Seret komponen yang tepat ke canvas</li>
                <li>Hubungkan dengan kabel sesuai logika yang benar</li>
                <li>Klik "Cek Jawaban" untuk mengetahui hasilnya</li>
                <li>Coba lagi atau lanjut ke soal berikutnya</li>
              </ul>
            </div>
          </div>
        </motion.div>

        <div className="text-center">
          <Button
            size="lg"
            className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 rounded-3xl px-10 py-7 text-xl shadow-xl hover:shadow-2xl transition-all hover:scale-105"
            onClick={() => navigate('/menu')}
          >
            Mulai Belajar
          </Button>
        </div>
      </div>
    </div>
  );
}
