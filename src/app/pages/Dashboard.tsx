import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { useAuth } from '../context/AuthContext';
import { CircuitQuestion } from '../types/circuit';
import { getQuestions, deleteQuestion, saveQuestion } from '../utils/circuitStorage';
import { getGlobalStats, getPlayerStats } from '../utils/playerStats';
import { getAllPlayers, deleteUser, User } from '../utils/auth';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, BookOpen, BarChart3, Users, Plus, Edit, Trash2, LogOut,
  Trophy, Clock, Target, ChevronRight, Save, Gamepad2, TrendingUp,
  FlaskConical, Play, Star, UserCheck, UserX, Shield, Activity, Mail
} from 'lucide-react';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from '../components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '../components/ui/alert-dialog';

type Tab = 'overview' | 'levels' | 'progress' | 'users';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);
  const [globalStats, setGlobalStats] = useState(getGlobalStats());
  const [players, setPlayers] = useState<User[]>(getAllPlayers());

  // Level CRUD state
  const [editingQuestion, setEditingQuestion] = useState<CircuitQuestion | null>(null);
  const [showLevelDialog, setShowLevelDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formText, setFormText] = useState('');

  // User management
  const [showUserDeleteDialog, setShowUserDeleteDialog] = useState(false);
  const [userDeleteTarget, setUserDeleteTarget] = useState<string | null>(null);

  const reload = () => {
    setQuestions(getQuestions());
    setGlobalStats(getGlobalStats());
    setPlayers(getAllPlayers());
  };

  useEffect(() => {
    reload();
    const interval = setInterval(reload, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ── Level CRUD ──
  const openCreateDialog = () => {
    setEditingQuestion(null);
    setFormTitle('');
    setFormText('');
    setShowLevelDialog(true);
  };

  const openEditDialog = (q: CircuitQuestion) => {
    setEditingQuestion(q);
    setFormTitle(q.title);
    setFormText(q.questionText);
    setShowLevelDialog(true);
  };

  const handleSaveLevel = () => {
    if (!formTitle.trim()) { toast.error('Judul harus diisi'); return; }
    if (!formText.trim()) { toast.error('Teks soal harus diisi'); return; }

    if (editingQuestion) {
      saveQuestion({ ...editingQuestion, title: formTitle, questionText: formText });
      toast.success('Level berhasil diperbarui!');
    } else {
      const newQ: CircuitQuestion = {
        id: `circuit-${Date.now()}`,
        title: formTitle,
        questionText: formText,
        correctCircuit: { components: [], wires: [] },
      };
      saveQuestion(newQ);
      toast.success('Level baru ditambahkan! Buka builder untuk menyusun rangkaian.');
    }
    setShowLevelDialog(false);
    reload();
  };

  const confirmDelete = (id: string) => {
    setDeleteTarget(id);
    setShowDeleteDialog(true);
  };

  const handleDeleteLevel = () => {
    if (deleteTarget) {
      deleteQuestion(deleteTarget);
      toast.success('Level berhasil dihapus');
      reload();
    }
    setShowDeleteDialog(false);
    setDeleteTarget(null);
  };

  // ── User management ──
  const confirmDeleteUser = (id: string) => {
    setUserDeleteTarget(id);
    setShowUserDeleteDialog(true);
  };

  const handleDeleteUser = () => {
    if (userDeleteTarget) {
      if (userDeleteTarget === user?.id) {
        toast.error('Tidak bisa menghapus akun sendiri');
      } else {
        deleteUser(userDeleteTarget);
        toast.success('Pengguna berhasil dihapus');
        reload();
      }
    }
    setShowUserDeleteDialog(false);
    setUserDeleteTarget(null);
  };

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'levels' as Tab, label: 'Kelola Level', icon: BookOpen },
    { id: 'progress' as Tab, label: 'Progres', icon: Activity },
    { id: 'users' as Tab, label: 'Pengguna', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50">
      {/* Top Navbar */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-yellow-400 to-pink-500 rounded-xl flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-800">Builder Dashboard</h1>
              <p className="text-xs text-gray-500">Halo, {user?.displayName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" />Keluar
            </Button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all ${
                activeTab === tab.id
                  ? 'border-purple-500 text-purple-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <AnimatePresence mode="wait">
          {/* ── OVERVIEW TAB ── */}
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={BookOpen} label="Total Level" value={questions.length} color="blue" />
                <StatCard icon={Users} label="Total Pemain" value={globalStats.totalPlayers} color="purple" />
                <StatCard icon={Trophy} label="Total Skor" value={globalStats.playerRankings.reduce((s, p) => s + p.totalScore, 0).toLocaleString()} color="green" />
                <StatCard icon={Clock} label="Menit Bermain" value={globalStats.totalSessions} color="orange" />
              </div>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Aksi Cepat</h3>
                  <div className="space-y-3">
                    <Button className="w-full h-11 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl" onClick={() => navigate('/builder')}>
                      <Plus className="mr-2 h-4 w-4" />Buat Level Baru
                    </Button>
                    <Button className="w-full h-11 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl" onClick={() => setActiveTab('levels')}>
                      <BookOpen className="mr-2 h-4 w-4" />Kelola Level
                    </Button>
                    {questions.length > 0 && (
                      <Button className="w-full h-11 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl" onClick={() => navigate('/player?level=0&test=true')}>
                        <FlaskConical className="mr-2 h-4 w-4" />Test Level
                      </Button>
                    )}
                    <Button className="w-full h-11 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl" onClick={() => setActiveTab('progress')}>
                      <Activity className="mr-2 h-4 w-4" />Lihat Progres Pemain
                    </Button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Aktivitas Terbaru</h3>
                  {globalStats.recentActivity.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-6">Belum ada aktivitas</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {globalStats.recentActivity.slice(0, 8).map((activity, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50">
                          <div className={`w-2 h-2 rounded-full ${activity.completed ? 'bg-green-500' : 'bg-yellow-500'}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-700 truncate">
                              <span className="font-medium">{activity.displayName}</span>
                              {activity.completed ? ' menyelesaikan ' : ' mencoba '}
                              <span className="font-medium">{activity.levelTitle || `Level ${activity.levelIndex + 1}`}</span>
                            </p>
                            <p className="text-xs text-gray-400">{activity.attempts} percobaan · {activity.stars}★ · {activity.score} poin</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {globalStats.levelStats.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-green-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Statistik per Level</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-3 text-gray-500 font-medium">Level</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Dimainkan</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Selesai</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Avg Bintang</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Avg Skor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {globalStats.levelStats.sort((a, b) => a.levelIndex - b.levelIndex).map(ls => (
                          <tr key={ls.levelId} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-2 px-3 text-gray-700">{ls.levelTitle || `Level ${ls.levelIndex + 1}`}</td>
                            <td className="py-2 px-3 text-center text-gray-600">{ls.timesPlayed}</td>
                            <td className="py-2 px-3 text-center text-green-600 font-medium">{ls.timesCompleted}</td>
                            <td className="py-2 px-3 text-center text-yellow-600">{ls.avgStars} ★</td>
                            <td className="py-2 px-3 text-center text-purple-600 font-medium">{ls.avgScore}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ── LEVELS TAB ── */}
          {activeTab === 'levels' && (
            <motion.div key="levels" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Kelola Level</h2>
                  <p className="text-gray-500 text-sm">Mengelola soal dan level permainan</p>
                </div>
                <Button className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl h-10" onClick={() => navigate('/builder')}>
                  <Plus className="mr-2 h-4 w-4" />Buat Level Baru
                </Button>
              </div>

              {questions.length === 0 ? (
                <div className="text-center bg-white rounded-3xl p-12 shadow-lg border-2 border-blue-100">
                  <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-700 mb-2">Belum Ada Level</h3>
                  <p className="text-gray-500 mb-6">Buat level pertama langsung di canvas builder!</p>
                  <Button className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl" onClick={() => navigate('/builder')}>
                    <Plus className="mr-2 h-4 w-4" />Buka Builder
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {questions.map((q, idx) => {
                    const ls = globalStats.levelStats.find(s => s.levelId === q.id);
                    return (
                      <motion.div key={q.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                        className="bg-white rounded-2xl p-5 shadow-lg border-2 border-blue-100 hover:border-blue-200 transition-all">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="bg-purple-100 text-purple-700 text-xs px-2.5 py-0.5 rounded-full font-medium">Level {idx + 1}</span>
                              <h3 className="text-base font-medium text-gray-800 truncate">{q.title || '(Tanpa Judul)'}</h3>
                            </div>
                            <p className="text-sm text-gray-500 line-clamp-2 mb-2">{q.questionText}</p>
                            <div className="flex gap-3 text-xs text-gray-400">
                              <span>{q.correctCircuit.components.length} komponen</span>
                              <span>{q.correctCircuit.wires.length} kabel</span>
                              {ls && (
                                <>
                                  <span className="text-green-600">{ls.timesCompleted} selesai</span>
                                  <span>{ls.timesPlayed} dimainkan</span>
                                </>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-green-200 hover:bg-green-50" title="Test level" onClick={() => navigate(`/player?level=${idx}&test=true`)}>
                              <Play className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-blue-200 hover:bg-blue-50" title="Edit di Builder" onClick={() => navigate(`/builder?edit=${q.id}`)}>
                              <Edit className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-amber-200 hover:bg-amber-50" title="Edit judul & teks" onClick={() => openEditDialog(q)}>
                              <ChevronRight className="h-4 w-4 text-amber-600" />
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 hover:bg-red-50" title="Hapus" onClick={() => confirmDelete(q.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ── PROGRESS TAB ── */}
          {activeTab === 'progress' && (
            <motion.div key="progress" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Progres Pembelajaran</h2>
              <p className="text-gray-500 text-sm mb-6">Memantau progres pembelajaran setiap pengguna</p>

              {/* Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={Users} label="Total Pemain" value={globalStats.totalPlayers} color="purple" />
                <StatCard icon={Gamepad2} label="Total Sesi" value={globalStats.totalSessions} color="blue" />
                <StatCard icon={Trophy} label="Total Penyelesaian" value={globalStats.totalCompletions} color="green" />
                <StatCard icon={TrendingUp} label="Avg Skor" value={globalStats.playerRankings.length > 0 ? Math.round(globalStats.playerRankings.reduce((s, p) => s + p.totalScore, 0) / globalStats.playerRankings.length).toLocaleString() : 0} color="orange" />
              </div>

              {/* Rankings + Per-Player Detail */}
              <div className="grid md:grid-cols-2 gap-4">
                {/* Rankings */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <h3 className="text-lg font-bold text-gray-800">Peringkat Pemain</h3>
                  </div>
                  {globalStats.playerRankings.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-6">Belum ada data pemain</p>
                  ) : (
                    <div className="space-y-2">
                      {globalStats.playerRankings.map((p, idx) => (
                        <div key={p.userId} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            idx === 0 ? 'bg-yellow-400 text-yellow-900' :
                            idx === 1 ? 'bg-gray-300 text-gray-700' :
                            idx === 2 ? 'bg-orange-400 text-orange-900' :
                            'bg-gray-100 text-gray-500'
                          }`}>
                            {idx + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{p.displayName}</p>
                            <p className="text-xs text-gray-500">@{p.username}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-purple-600">{p.totalScore.toLocaleString()}</p>
                            <p className="text-xs text-gray-400">{p.totalStars}★ · {p.levelsCompleted} lvl</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Per-player detail */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-bold text-gray-800">Detail per Pemain</h3>
                  </div>
                  {globalStats.playerRankings.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-6">Belum ada data</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {globalStats.playerRankings.map(p => {
                        const pStats = getPlayerStats(p.userId);
                        return (
                          <div key={p.userId} className="border border-gray-200 rounded-xl p-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm font-bold text-gray-800">{p.displayName}</p>
                              <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">{p.totalScore} poin</span>
                            </div>
                            {pStats && pStats.levels.length > 0 ? (
                              <div className="space-y-1">
                                {pStats.levels.sort((a, b) => a.levelIndex - b.levelIndex).map(lvl => (
                                  <div key={lvl.levelId} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2 py-1">
                                    <span className="text-gray-600 truncate max-w-[40%]">{lvl.levelTitle || `Lv${lvl.levelIndex + 1}`}</span>
                                    <div className="flex items-center gap-2">
                                      {lvl.completed ? (
                                        <span className="text-green-600 flex items-center gap-0.5">
                                          {Array.from({ length: 3 }, (_, i) => (
                                            <Star key={i} className={`w-3 h-3 ${i < lvl.stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                                          ))}
                                        </span>
                                      ) : (
                                        <span className="text-yellow-600">{lvl.attempts}x coba</span>
                                      )}
                                      <span className="text-gray-400">{lvl.score}pts</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-gray-400 text-center py-2">Belum ada aktivitas level</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Level popularity */}
              {globalStats.levelStats.length > 0 && (
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-green-100 mt-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-green-500" />
                    <h3 className="text-lg font-bold text-gray-800">Popularitas Level</h3>
                  </div>
                  <div className="space-y-3">
                    {globalStats.levelStats.sort((a, b) => b.timesPlayed - a.timesPlayed).map(ls => {
                      const maxPlayed = Math.max(...globalStats.levelStats.map(l => l.timesPlayed), 1);
                      const pct = Math.round((ls.timesPlayed / maxPlayed) * 100);
                      const completionRate = ls.timesPlayed > 0 ? Math.round((ls.timesCompleted / ls.timesPlayed) * 100) : 0;
                      return (
                        <div key={ls.levelId}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-700 truncate max-w-[60%]">{ls.levelTitle || `Level ${ls.levelIndex + 1}`}</span>
                            <span className="text-xs text-gray-500">{completionRate}% selesai</span>
                          </div>
                          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, delay: 0.1 }}
                              className="h-full rounded-full bg-gradient-to-r from-blue-400 to-purple-500" />
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5">{ls.timesPlayed} dimainkan · {ls.avgStars}★ avg · {ls.avgScore} avg skor</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ── USERS TAB ── */}
          {activeTab === 'users' && (
            <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Kelola Pengguna</h2>
              <p className="text-gray-500 text-sm mb-6">Mengelola data pengguna terdaftar</p>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <StatCard icon={Users} label="Total Pengguna" value={players.length} color="purple" />
                <StatCard icon={Shield} label="Builder" value={players.filter(p => p.role === 'builder').length} color="blue" />
                <StatCard icon={Gamepad2} label="Pemain" value={players.filter(p => p.role === 'player').length} color="green" />
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Daftar Pengguna</h3>
                {players.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-6">Belum ada pengguna terdaftar</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-3 text-gray-500 font-medium">Pengguna</th>
                          <th className="text-left py-2 px-3 text-gray-500 font-medium">Email</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Role</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Skor</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Level</th>
                          <th className="text-center py-2 px-3 text-gray-500 font-medium">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {players.map(p => {
                          const pStats = getPlayerStats(p.id);
                          const isMe = p.id === user?.id;
                          return (
                            <tr key={p.id} className={`border-b border-gray-100 hover:bg-gray-50 ${isMe ? 'bg-purple-50/50' : ''}`}>
                              <td className="py-2 px-3">
                                <div className="flex items-center gap-2">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${p.role === 'builder' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                    {p.displayName.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-800">{p.displayName} {isMe && <span className="text-xs text-purple-500">(kamu)</span>}</p>
                                    <p className="text-xs text-gray-500">@{p.username}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-2 px-3 text-gray-600">
                                <div className="flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-gray-400" />
                                  <span className="text-xs">{p.email}</span>
                                </div>
                              </td>
                              <td className="py-2 px-3 text-center">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.role === 'builder' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                  {p.role === 'builder' ? 'Builder' : 'Pemain'}
                                </span>
                              </td>
                              <td className="py-2 px-3 text-center text-purple-600 font-medium text-sm">{pStats?.totalScore?.toLocaleString() ?? 0}</td>
                              <td className="py-2 px-3 text-center text-gray-600 text-sm">{pStats?.totalLevelsCompleted ?? 0}</td>
                              <td className="py-2 px-3 text-center">
                                <Button size="sm" variant="outline" className="rounded-lg border-2 border-red-200 hover:bg-red-50 h-7 w-7 p-0"
                                  onClick={() => confirmDeleteUser(p.id)} disabled={isMe} title={isMe ? 'Tidak bisa hapus akun sendiri' : 'Hapus pengguna'}>
                                  <Trash2 className={`h-3.5 w-3.5 ${isMe ? 'text-gray-300' : 'text-red-500'}`} />
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Level Edit Dialog (title & text only) */}
      <Dialog open={showLevelDialog} onOpenChange={setShowLevelDialog}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Edit className="h-5 w-5 text-amber-500" />Edit Info Level
            </DialogTitle>
            <DialogDescription>
              Edit judul dan teks soal. Untuk mengubah rangkaian komponen, buka Builder.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm text-gray-600">Judul Level</Label>
              <Input placeholder="Judul level..." value={formTitle} onChange={e => setFormTitle(e.target.value)} className="mt-1 rounded-xl h-11" />
            </div>
            <div>
              <Label className="text-sm text-gray-600">Deskripsi / Soal</Label>
              <Textarea placeholder="Deskripsi soal rangkaian digital..." value={formText} onChange={e => setFormText(e.target.value)} className="mt-1 rounded-xl min-h-28" />
            </div>
            <div className="flex gap-3">
              <Button className="flex-1 h-11 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl" onClick={handleSaveLevel}>
                <Save className="mr-2 h-4 w-4" />Simpan
              </Button>
              {editingQuestion && (
                <Button className="h-11 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl"
                  onClick={() => { setShowLevelDialog(false); navigate(`/builder?edit=${editingQuestion.id}`); }}>
                  <ChevronRight className="mr-2 h-4 w-4" />Buka Builder
                </Button>
              )}
              <Button variant="outline" className="h-11 rounded-xl" onClick={() => setShowLevelDialog(false)}>Batal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Level Delete Confirmation */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600"><Trash2 className="h-5 h-5" />Hapus Level?</AlertDialogTitle>
            <AlertDialogDescription>Level ini akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Batal</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-red-500 hover:bg-red-600 text-white" onClick={handleDeleteLevel}>Ya, Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Delete Confirmation */}
      <AlertDialog open={showUserDeleteDialog} onOpenChange={setShowUserDeleteDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600"><UserX className="h-5 h-5" />Hapus Pengguna?</AlertDialogTitle>
            <AlertDialogDescription>Pengguna ini akan dihapus secara permanen beserta semua data statistiknya.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Batal</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-red-500 hover:bg-red-600 text-white" onClick={handleDeleteUser}>Ya, Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Stat Card Component ──
function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  color: 'blue' | 'purple' | 'green' | 'orange';
}) {
  const colors = {
    blue: 'from-blue-400 to-blue-600 border-blue-100',
    purple: 'from-purple-400 to-purple-600 border-purple-100',
    green: 'from-green-400 to-green-600 border-green-100',
    orange: 'from-orange-400 to-orange-600 border-orange-100',
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-2xl p-5 shadow-lg border-2 ${colors[color].split(' ')[1]}`}>
      <div className={`w-10 h-10 bg-gradient-to-br ${colors[color].split(' ').slice(0, 2).join(' ')} rounded-xl flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </motion.div>
  );
}
