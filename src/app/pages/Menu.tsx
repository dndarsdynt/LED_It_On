import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Gamepad2, Home, Sparkles, BookOpen, LogOut, LayoutDashboard, Trophy, Star, FlaskConical } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { getPlayerStats, getPlayerRank } from '../utils/playerStats';
import { useState, useEffect } from 'react';

export default function Menu() {
  const navigate = useNavigate();
  const { user, isBuilder, logout } = useAuth();
  const [myStats, setMyStats] = useState(user && !isBuilder ? getPlayerStats(user.id) : null);
  const [myRank, setMyRank] = useState(user && !isBuilder ? getPlayerRank(user.id) : 0);

  useEffect(() => {
    if (user && !isBuilder) {
      setMyStats(getPlayerStats(user.id));
      setMyRank(getPlayerRank(user.id));
    }
  }, [user, isBuilder]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-3xl w-full"
      >
        {/* User greeting */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-end gap-2 mb-4"
        >
          <span className="text-sm text-gray-500">Halo, <span className="font-medium text-gray-700">{user?.displayName}</span></span>
          {isBuilder && (
            <Button size="sm" variant="outline" className="rounded-xl border-2 border-purple-200" onClick={() => navigate('/dashboard')}>
              <LayoutDashboard className="mr-1 h-4 w-4" />Dashboard
            </Button>
          )}
          <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50" onClick={handleLogout}>
            <LogOut className="mr-1 h-4 w-4" />Keluar
          </Button>
        </motion.div>

        {/* Player Score Card */}
        {!isBuilder && myStats && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-4 shadow-lg border-2 border-purple-100 mb-8 max-w-md mx-auto"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                  #{myRank}
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-800">{myStats.totalScore} poin</p>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-gray-500">{myStats.totalStars} bintang · {myStats.totalLevelsCompleted} level</span>
                  </div>
                </div>
              </div>
              <Button size="sm" variant="outline" className="rounded-xl border-2 border-purple-200" onClick={() => navigate('/ranking')}>
                <Trophy className="mr-1 h-4 w-4" />Ranking
              </Button>
            </div>
          </motion.div>
        )}

        {/* Play / Test Card - centered */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ scale: 1.03, y: -5 }}
          whileTap={{ scale: 0.98 }}
          className="max-w-md mx-auto"
        >
          {isBuilder ? (
            <div
              className="bg-white rounded-3xl p-10 shadow-xl cursor-pointer border-4 border-transparent hover:border-green-400 transition-all"
              onClick={() => navigate('/player?level=0&test=true')}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <FlaskConical className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl mb-4 text-gray-800">Test Level</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Coba mainkan level yang sudah kamu buat untuk memastikan semuanya berfungsi dengan baik
              </p>
              <Button
                size="lg"
                className="w-full h-14 text-lg bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-2xl shadow-md hover:shadow-lg transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/player?level=0&test=true');
                }}
              >
                <FlaskConical className="mr-2 h-5 w-5" />
                Mulai Test
              </Button>
            </div>
          ) : (
            <div
              className="bg-white rounded-3xl p-10 shadow-xl cursor-pointer border-4 border-transparent hover:border-purple-400 transition-all"
              onClick={() => navigate('/levels')}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Gamepad2 className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-3xl mb-4 text-gray-800">Mulai Bermain</h3>
              <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                Selesaikan puzzle dengan menyusun komponen dan kabel rangkaian dengan benar
              </p>
              <Button
                size="lg"
                className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-2xl shadow-md hover:shadow-lg transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/levels');
                }}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Mulai Bermain
              </Button>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex gap-4 justify-center flex-wrap mt-10"
        >
          {!isBuilder && (
            <Button
              size="lg"
              className="bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 rounded-2xl px-8 py-6 shadow-md hover:shadow-lg transition-all"
              onClick={() => navigate('/ranking')}
            >
              <Trophy className="mr-2 h-5 w-5" />
              Peringkat
            </Button>
          )}
          <Button
            size="lg"
            className="bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 rounded-2xl px-8 py-6 shadow-md hover:shadow-lg transition-all"
            onClick={() => navigate('/handbook')}
          >
            <BookOpen className="mr-2 h-5 w-5" />
            Panduan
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
