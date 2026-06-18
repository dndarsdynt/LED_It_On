import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Home, Trophy, Star, Medal, Crown, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getGlobalStats, getPlayerStats, getPlayerRank } from '../utils/playerStats';
import { motion } from 'motion/react';

export default function Ranking() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [globalStats, setGlobalStats] = useState(getGlobalStats());
  const [myStats, setMyStats] = useState(user ? getPlayerStats(user.id) : null);
  const [myRank, setMyRank] = useState(user ? getPlayerRank(user.id) : 0);

  useEffect(() => {
    setGlobalStats(getGlobalStats());
    if (user) {
      setMyStats(getPlayerStats(user.id));
      setMyRank(getPlayerRank(user.id));
    }
  }, []);

  const rankings = globalStats.playerRankings;
  const topThree = rankings.slice(0, 3);
  const rest = rankings.slice(3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 p-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-3xl md:text-4xl bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-600 bg-clip-text text-transparent">
              Peringkat Pemain
            </h1>
            <p className="text-gray-500 mt-1">{rankings.length} pemain terdaftar</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2">
            <Button className="bg-white hover:bg-gray-50 border-2 border-gray-200 text-gray-700 rounded-2xl" onClick={() => navigate('/menu')}>
              <Home className="mr-2 h-4 w-4" />Menu
            </Button>
          </motion.div>
        </div>

        {/* My Rank Card */}
        {user && myStats && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-2xl p-5 shadow-xl mb-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-80 mb-1">Peringkat Kamu</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl font-bold">
                    #{myRank}
                  </div>
                  <div>
                    <p className="text-lg font-bold">{myStats.displayName}</p>
                    <p className="text-sm opacity-80">@{myStats.username}</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold">{myStats.totalScore}</p>
                <p className="text-sm opacity-80">poin</p>
                <div className="flex items-center gap-1 justify-end mt-1">
                  <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                  <span className="text-sm">{myStats.totalStars} bintang</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Top 3 Podium */}
        {topThree.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-6 shadow-lg border-2 border-yellow-100 mb-4">
            <div className="flex items-center gap-2 mb-5">
              <Crown className="w-5 h-5 text-yellow-500" />
              <h3 className="text-lg font-bold text-gray-800">Top 3</h3>
            </div>
            <div className="flex items-end justify-center gap-3">
              {/* 2nd Place */}
              {topThree[1] && (
                <PodiumCard rank={2} name={topThree[1].displayName} score={topThree[1].totalScore} stars={topThree[1].totalStars} height="h-28" />
              )}
              {/* 1st Place */}
              {topThree[0] && (
                <PodiumCard rank={1} name={topThree[0].displayName} score={topThree[0].totalScore} stars={topThree[0].totalStars} height="h-36" />
              )}
              {/* 3rd Place */}
              {topThree[2] && (
                <PodiumCard rank={3} name={topThree[2].displayName} score={topThree[2].totalScore} stars={topThree[2].totalStars} height="h-24" />
              )}
            </div>
          </motion.div>
        )}

        {/* Full Leaderboard */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-purple-500" />
            <h3 className="text-lg font-bold text-gray-800">Semua Pemain</h3>
          </div>
          {rankings.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Belum ada data pemain. Mulai bermain untuk muncul di ranking!</p>
          ) : (
            <div className="space-y-2">
              {rankings.map(p => {
                const isMe = user && p.userId === user.id;
                return (
                  <motion.div
                    key={p.userId}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: p.rank * 0.03 }}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                      isMe ? 'bg-purple-50 border-2 border-purple-200' : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                      p.rank === 1 ? 'bg-yellow-400 text-yellow-900' :
                      p.rank === 2 ? 'bg-gray-300 text-gray-700' :
                      p.rank === 3 ? 'bg-orange-400 text-orange-900' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                      {p.rank <= 3 ? (
                        <Medal className={`w-5 h-5 ${p.rank === 1 ? 'text-yellow-700' : p.rank === 2 ? 'text-gray-600' : 'text-orange-700'}`} />
                      ) : p.rank}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {p.displayName}
                        {isMe && <span className="text-purple-600 ml-1 text-xs">(kamu)</span>}
                      </p>
                      <p className="text-xs text-gray-500">@{p.username}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-purple-600">{p.totalScore.toLocaleString()}</p>
                      <div className="flex items-center gap-0.5 justify-end">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs text-gray-500">{p.totalStars}</span>
                        <span className="text-xs text-gray-400 ml-1">· {p.levelsCompleted} lvl</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function PodiumCard({ rank, name, score, stars, height }: {
  rank: number; name: string; score: number; stars: number; height: string;
}) {
  const colors = {
    1: 'from-yellow-400 to-yellow-500 border-yellow-300',
    2: 'from-gray-300 to-gray-400 border-gray-200',
    3: 'from-orange-300 to-orange-400 border-orange-200',
  };
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };
  return (
    <div className="flex flex-col items-center flex-1">
      <p className="text-lg mb-1">{medals[rank as keyof typeof medals]}</p>
      <p className="text-xs font-bold text-gray-800 truncate max-w-full text-center mb-1">{name}</p>
      <div className={`w-full ${height} bg-gradient-to-t ${colors[rank as keyof typeof colors]} rounded-t-xl border-2 border-b-0 flex flex-col items-center justify-end pb-2`}>
        <p className="text-white text-lg font-bold">{score.toLocaleString()}</p>
        <div className="flex items-center gap-0.5">
          <Star className="w-3 h-3 text-white fill-white" />
          <span className="text-xs text-white/80">{stars}</span>
        </div>
      </div>
    </div>
  );
}
