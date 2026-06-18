import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { useAuth } from '../context/AuthContext';
import { CircuitQuestion, LevelCategory, Material } from '../types/circuit';
import { getQuestions, deleteQuestion, getUnassignedQuestions } from '../utils/circuitStorage';
import { getCategories, saveCategory, deleteCategory, getNextCategoryOrder, addQuestionToCategory, removeQuestionFromCategory, removeQuestionFromAllCategories } from '../utils/categoryStorage';
import { getMaterials, saveMaterial, deleteMaterial, getNextMaterialOrder } from '../utils/materialStorage';
import { getGlobalStats, getPlayerStats } from '../utils/playerStats';
import { getAllUsersFull, deleteUser, User } from '../utils/auth';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard, BookOpen, Users, Plus, Edit, Trash2, LogOut,
  Trophy, Clock, Save, Gamepad2, TrendingUp, FlaskConical, Play, Star,
  Activity, Eye, EyeOff, FileText, FolderOpen, X, ArrowUp, ArrowDown, Shield
} from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog';

type Tab = 'overview' | 'levels' | 'materials' | 'progress' | 'users';
interface StoredUserWithPass extends User { password: string; }

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [questions, setQuestions] = useState<CircuitQuestion[]>([]);
  const [categories, setCategories] = useState<LevelCategory[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [globalStats, setGlobalStats] = useState(getGlobalStats());
  const [usersFull, setUsersFull] = useState<StoredUserWithPass[]>([]);
  const [showCatDialog, setShowCatDialog] = useState(false);
  const [showMatDialog, setShowMatDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string } | null>(null);
  const [showManageSoal, setShowManageSoal] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Set<string>>(new Set());
  const [formTitle, setFormTitle] = useState('');
  const [formText, setFormText] = useState('');
  const [formContent, setFormContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const reload = () => {
    setQuestions(getQuestions());
    setCategories(getCategories());
    setMaterials(getMaterials());
    setGlobalStats(getGlobalStats());
    setUsersFull(getAllUsersFull() as StoredUserWithPass[]);
  };

  useEffect(() => { reload(); const i = setInterval(reload, 5000); return () => clearInterval(i); }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const openNewCatDialog = () => { setEditingId(null); setFormTitle(''); setFormText(''); setShowCatDialog(true); };
  const openEditCatDialog = (cat: LevelCategory) => { setEditingId(cat.id); setFormTitle(cat.name); setFormText(cat.description); setShowCatDialog(true); };
  const handleSaveCategory = () => {
    if (!formTitle.trim()) { toast.error('Nama kategori harus diisi'); return; }
    if (editingId) {
      const existing = categories.find(c => c.id === editingId);
      if (existing) { saveCategory({ ...existing, name: formTitle, description: formText }); toast.success('Kategori diperbarui!'); }
    } else {
      saveCategory({ id: `cat-${Date.now()}`, name: formTitle, description: formText, order: getNextCategoryOrder(), questionIds: [] });
      toast.success('Kategori baru ditambahkan!');
    }
    setShowCatDialog(false); reload();
  };

  const openNewMatDialog = () => { setEditingId(null); setFormTitle(''); setFormContent(''); setShowMatDialog(true); };
  const openEditMatDialog = (mat: Material) => { setEditingId(mat.id); setFormTitle(mat.title); setFormContent(mat.content); setShowMatDialog(true); };
  const handleSaveMaterial = () => {
    if (!formTitle.trim()) { toast.error('Judul materi harus diisi'); return; }
    if (editingId) {
      const existing = materials.find(m => m.id === editingId);
      if (existing) { saveMaterial({ ...existing, title: formTitle, content: formContent }); toast.success('Materi diperbarui!'); }
    } else {
      saveMaterial({ id: `mat-${Date.now()}`, title: formTitle, content: formContent, order: getNextMaterialOrder() });
      toast.success('Materi baru ditambahkan!');
    }
    setShowMatDialog(false); reload();
  };

  const confirmDelete = (type: string, id: string) => { setDeleteTarget({ type, id }); setShowDeleteDialog(true); };
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { type, id } = deleteTarget;
    if (type === 'category') { deleteCategory(id); toast.success('Kategori dihapus'); }
    else if (type === 'material') { deleteMaterial(id); toast.success('Materi dihapus'); }
    else if (type === 'question') { removeQuestionFromAllCategories(id); deleteQuestion(id); toast.success('Soal dihapus'); }
    else if (type === 'user') { if (id === user?.id) { toast.error('Tidak bisa menghapus akun sendiri'); } else { deleteUser(id); toast.success('Pengguna dihapus'); } }
    setShowDeleteDialog(false); setDeleteTarget(null); reload();
  };

  const handleAddSoalToCategory = (catId: string, qId: string) => { addQuestionToCategory(catId, qId); toast.success('Soal ditambahkan'); reload(); };
  const handleRemoveSoalFromCategory = (catId: string, qId: string) => { removeQuestionFromCategory(catId, qId); toast.success('Soal dihapus dari kategori'); reload(); };
  const handleMoveSoal = (catId: string, idx: number, dir: 'up' | 'down') => {
    const cat = categories.find(c => c.id === catId);
    if (!cat) return;
    const ids = [...cat.questionIds];
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= ids.length) return;
    [ids[idx], ids[swapIdx]] = [ids[swapIdx], ids[idx]];
    saveCategory({ ...cat, questionIds: ids }); reload();
  };

  const togglePassword = (userId: string) => {
    setShowPasswords(prev => { const next = new Set(prev); if (next.has(userId)) next.delete(userId); else next.add(userId); return next; });
  };

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: LayoutDashboard },
    { id: 'levels' as Tab, label: 'Kelola Level', icon: FolderOpen },
    { id: 'materials' as Tab, label: 'Kelola Materi', icon: FileText },
    { id: 'progress' as Tab, label: 'Progres', icon: Activity },
    { id: 'users' as Tab, label: 'Pengguna', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50">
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
            {questions.length > 0 && (
              <Button size="sm" variant="outline" className="rounded-xl border-2 border-green-200 text-green-700" onClick={() => navigate('/player?level=0&test=true')}>
                <FlaskConical className="h-4 w-4 mr-1" />Test
              </Button>
            )}
            <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 text-red-600 hover:bg-red-50" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-1" />Keluar
            </Button>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id ? 'border-purple-500 text-purple-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}>
              <tab.icon className="h-4 w-4" />{tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={FolderOpen} label="Kategori" value={categories.length} color="blue" />
                <StatCard icon={BookOpen} label="Total Soal" value={questions.length} color="purple" />
                <StatCard icon={Users} label="Total Pemain" value={globalStats.totalPlayers} color="green" />
                <StatCard icon={Trophy} label="Total Skor" value={globalStats.playerRankings.reduce((s, p) => s + p.totalScore, 0).toLocaleString()} color="orange" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Aksi Cepat</h3>
                  <div className="space-y-3">
                    <Button className="w-full h-11 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl" onClick={() => navigate('/builder')}>
                      <Plus className="mr-2 h-4 w-4" />Buat Soal Baru
                    </Button>
                    <Button className="w-full h-11 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl" onClick={() => setActiveTab('levels')}>
                      <FolderOpen className="mr-2 h-4 w-4" />Kelola Level
                    </Button>
                    <Button className="w-full h-11 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl" onClick={() => setActiveTab('materials')}>
                      <FileText className="mr-2 h-4 w-4" />Kelola Materi
                    </Button>
                    <Button className="w-full h-11 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl" onClick={() => setActiveTab('progress')}>
                      <Activity className="mr-2 h-4 w-4" />Lihat Progres
                    </Button>
                  </div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Aktivitas Terbaru</h3>
                  {globalStats.recentActivity.length === 0 ? (
                    <p className="text-gray-400 text-sm text-center py-6">Belum ada aktivitas</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {globalStats.recentActivity.slice(0, 8).map((a, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50">
                          <div className={`w-2 h-2 rounded-full ${a.completed ? 'bg-green-500' : 'bg-yellow-500'}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-700 truncate"><span className="font-medium">{a.displayName}</span>{a.completed ? ' menyelesaikan ' : ' mencoba '}<span className="font-medium">{a.levelTitle || 'Soal'}</span></p>
                            <p className="text-xs text-gray-400">{a.attempts} percobaan · {a.stars}★ · {a.score}pts</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'levels' && (
            <motion.div key="levels" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Kelola Level</h2>
                  <p className="text-gray-500 text-sm">Buat kategori dan kelola soal di dalamnya</p>
                </div>
                <div className="flex gap-2">
                  <Button className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl h-10" onClick={() => navigate('/builder')}>
                    <Plus className="mr-2 h-4 w-4" />Buat Soal
                  </Button>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl h-10" onClick={openNewCatDialog}>
                    <FolderOpen className="mr-2 h-4 w-4" />Tambah Kategori
                  </Button>
                </div>
              </div>
              {categories.length === 0 ? (
                <div className="text-center bg-white rounded-3xl p-12 shadow-lg border-2 border-blue-100">
                  <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-700 mb-2">Belum Ada Kategori</h3>
                  <p className="text-gray-500 mb-6">Buat kategori level terlebih dahulu.</p>
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl" onClick={openNewCatDialog}>
                    <Plus className="mr-2 h-4 w-4" />Buat Kategori
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {categories.map((cat, ci) => {
                    const catQs = cat.questionIds.map(qid => questions.find(q => q.id === qid)).filter((q): q is CircuitQuestion => !!q);
                    return (
                      <motion.div key={cat.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ci * 0.03 }}
                        className="bg-white rounded-2xl p-5 shadow-lg border-2 border-blue-100">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="bg-purple-100 text-purple-700 text-xs px-2.5 py-0.5 rounded-full font-medium">Kategori {cat.order}</span>
                              <h3 className="text-base font-medium text-gray-800">{cat.name}</h3>
                            </div>
                            <p className="text-sm text-gray-500">{cat.description || 'Tanpa deskripsi'} · {catQs.length} soal</p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-blue-200 hover:bg-blue-50" onClick={() => setShowManageSoal(cat.id)}>
                              <BookOpen className="h-4 w-4 text-blue-600" />
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-amber-200 hover:bg-amber-50" onClick={() => openEditCatDialog(cat)}>
                              <Edit className="h-4 w-4 text-amber-600" />
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 hover:bg-red-50" onClick={() => confirmDelete('category', cat.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                        {catQs.length > 0 && (
                          <div className="space-y-1 mt-3 border-t border-gray-100 pt-3">
                            {catQs.map((q, qi) => (
                              <div key={q.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 hover:bg-gray-100 text-sm">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className="text-xs text-gray-400 w-6">#{qi + 1}</span>
                                  <span className="truncate text-gray-700">{q.title || '(Tanpa Judul)'}</span>
                                </div>
                                <div className="flex gap-1 shrink-0">
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => navigate(`/builder?edit=${q.id}`)}><Edit className="h-3 w-3 text-blue-500" /></Button>
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => navigate(`/player?level=${questions.indexOf(q)}&test=true`)}><Play className="h-3 w-3 text-green-500" /></Button>
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => confirmDelete('question', q.id)}><Trash2 className="h-3 w-3 text-red-400" /></Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'materials' && (
            <motion.div key="materials" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Kelola Materi</h2>
                  <p className="text-gray-500 text-sm">Materi pembelajaran yang muncul di Handbook pemain</p>
                </div>
                <Button className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl h-10" onClick={openNewMatDialog}>
                  <Plus className="mr-2 h-4 w-4" />Tambah Materi
                </Button>
              </div>
              {materials.length === 0 ? (
                <div className="text-center bg-white rounded-3xl p-12 shadow-lg border-2 border-amber-100">
                  <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl text-gray-700 mb-2">Belum Ada Materi</h3>
                  <p className="text-gray-500 mb-6">Buat materi pembelajaran untuk pemain.</p>
                  <Button className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl" onClick={openNewMatDialog}>
                    <Plus className="mr-2 h-4 w-4" />Buat Materi
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {materials.map((mat, idx) => (
                    <motion.div key={mat.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }}
                      className="bg-white rounded-2xl p-5 shadow-lg border-2 border-amber-100">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="bg-amber-100 text-amber-700 text-xs px-2.5 py-0.5 rounded-full font-medium">#{mat.order}</span>
                            <h3 className="text-base font-medium text-gray-800 truncate">{mat.title}</h3>
                          </div>
                          <p className="text-sm text-gray-500 line-clamp-3 whitespace-pre-line">{mat.content}</p>
                        </div>
                        <div className="flex gap-2 shrink-0 ml-4">
                          <Button size="sm" variant="outline" className="rounded-xl border-2 border-amber-200 hover:bg-amber-50" onClick={() => openEditMatDialog(mat)}><Edit className="h-4 w-4 text-amber-600" /></Button>
                          <Button size="sm" variant="outline" className="rounded-xl border-2 border-red-200 hover:bg-red-50" onClick={() => confirmDelete('material', mat.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'progress' && (
            <motion.div key="progress" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Progres Pembelajaran</h2>
              <p className="text-gray-500 text-sm mb-6">Memantau progres setiap pemain</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard icon={Users} label="Total Pemain" value={globalStats.totalPlayers} color="purple" />
                <StatCard icon={Gamepad2} label="Total Sesi" value={globalStats.totalSessions} color="blue" />
                <StatCard icon={Trophy} label="Penyelesaian" value={globalStats.totalCompletions} color="green" />
                <StatCard icon={TrendingUp} label="Avg Skor" value={globalStats.playerRankings.length > 0 ? Math.round(globalStats.playerRankings.reduce((s, p) => s + p.totalScore, 0) / globalStats.playerRankings.length).toLocaleString() : 0} color="orange" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                  <div className="flex items-center gap-2 mb-4"><Trophy className="w-5 h-5 text-yellow-500" /><h3 className="text-lg font-bold text-gray-800">Peringkat Pemain</h3></div>
                  {globalStats.playerRankings.length === 0 ? <p className="text-gray-400 text-sm text-center py-6">Belum ada data</p> : (
                    <div className="space-y-2">
                      {globalStats.playerRankings.map((p, idx) => (
                        <div key={p.userId} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${idx === 0 ? 'bg-yellow-400 text-yellow-900' : idx === 1 ? 'bg-gray-300 text-gray-700' : idx === 2 ? 'bg-orange-400 text-orange-900' : 'bg-gray-100 text-gray-500'}`}>{idx + 1}</div>
                          <div className="flex-1 min-w-0"><p className="text-sm font-medium text-gray-800 truncate">{p.displayName}</p><p className="text-xs text-gray-500">@{p.username}</p></div>
                          <div className="text-right"><p className="text-sm font-bold text-purple-600">{p.totalScore.toLocaleString()}</p><p className="text-xs text-gray-400">{p.totalStars}★ · {p.levelsCompleted} lvl</p></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-blue-100">
                  <div className="flex items-center gap-2 mb-4"><Activity className="w-5 h-5 text-blue-500" /><h3 className="text-lg font-bold text-gray-800">Detail per Pemain</h3></div>
                  {globalStats.playerRankings.length === 0 ? <p className="text-gray-400 text-sm text-center py-6">Belum ada data</p> : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {globalStats.playerRankings.map(p => {
                        const pStats = getPlayerStats(p.userId);
                        return (
                          <div key={p.userId} className="border border-gray-200 rounded-xl p-3">
                            <div className="flex items-center justify-between mb-2"><p className="text-sm font-bold text-gray-800">{p.displayName}</p><span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full">{p.totalScore} poin</span></div>
                            {pStats && pStats.levels.length > 0 ? (
                              <div className="space-y-1">
                                {pStats.levels.sort((a, b) => a.levelIndex - b.levelIndex).map(lvl => (
                                  <div key={lvl.levelId} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-2 py-1">
                                    <span className="text-gray-600 truncate max-w-[40%]">{lvl.levelTitle || lvl.levelId}</span>
                                    <div className="flex items-center gap-2">
                                      {lvl.completed ? (
                                        <span className="flex items-center gap-0.5">{[1,2,3].map(i => <Star key={i} className={`w-3 h-3 ${i <= lvl.stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />)}</span>
                                      ) : <span className="text-yellow-600">{lvl.attempts}x coba</span>}
                                      <span className="text-gray-400">{lvl.score}pts</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : <p className="text-xs text-gray-400 text-center py-2">Belum ada aktivitas</p>}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div key="users" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Kelola Pengguna</h2>
              <p className="text-gray-500 text-sm mb-6">Data pengguna terdaftar</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <StatCard icon={Users} label="Total Pengguna" value={usersFull.length} color="purple" />
                <StatCard icon={Shield} label="Builder" value={usersFull.filter(u => u.role === 'builder').length} color="blue" />
                <StatCard icon={Gamepad2} label="Pemain" value={usersFull.filter(u => u.role === 'player').length} color="green" />
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border-2 border-purple-100">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Daftar Pengguna</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Pengguna</th>
                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Email</th>
                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Username</th>
                        <th className="text-left py-2 px-3 text-gray-500 font-medium">Password</th>
                        <th className="text-center py-2 px-3 text-gray-500 font-medium">Role</th>
                        <th className="text-center py-2 px-3 text-gray-500 font-medium">Skor</th>
                        <th className="text-center py-2 px-3 text-gray-500 font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersFull.map(u => {
                        const pStats = getPlayerStats(u.id);
                        const isMe = u.id === user?.id;
                        return (
                          <tr key={u.id} className={`border-b border-gray-100 hover:bg-gray-50 ${isMe ? 'bg-purple-50/50' : ''}`}>
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${u.role === 'builder' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{u.displayName.charAt(0).toUpperCase()}</div>
                                <p className="text-sm font-medium text-gray-800">{u.displayName} {isMe && <span className="text-xs text-purple-500">(kamu)</span>}</p>
                              </div>
                            </td>
                            <td className="py-2 px-3 text-gray-600 text-xs">{u.email}</td>
                            <td className="py-2 px-3 font-mono text-xs text-gray-700">{u.username}</td>
                            <td className="py-2 px-3">
                              <div className="flex items-center gap-1">
                                <span className="font-mono text-xs text-gray-700">{showPasswords.has(u.id) ? u.password : '••••••'}</span>
                                <button onClick={() => togglePassword(u.id)} className="text-gray-400 hover:text-gray-600">
                                  {showPasswords.has(u.id) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                </button>
                              </div>
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.role === 'builder' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{u.role === 'builder' ? 'Builder' : 'Pemain'}</span>
                            </td>
                            <td className="py-2 px-3 text-center text-purple-600 font-medium text-sm">{pStats?.totalScore?.toLocaleString() ?? 0}</td>
                            <td className="py-2 px-3 text-center">
                              <Button size="sm" variant="outline" className="rounded-lg border-2 border-red-200 hover:bg-red-50 h-7 w-7 p-0" onClick={() => confirmDelete('user', u.id)} disabled={isMe}>
                                <Trash2 className={`h-3.5 w-3.5 ${isMe ? 'text-gray-300' : 'text-red-500'}`} />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <Dialog open={showCatDialog} onOpenChange={setShowCatDialog}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2"><FolderOpen className="h-5 w-5 text-purple-500" />{editingId ? 'Edit Kategori' : 'Tambah Kategori'}</DialogTitle>
            <DialogDescription>Buat kategori level untuk mengelompokkan soal.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-sm text-gray-600">Nama Kategori</Label><Input placeholder="cth: Level 1, Mudah..." value={formTitle} onChange={e => setFormTitle(e.target.value)} className="mt-1 rounded-xl h-11" /></div>
            <div><Label className="text-sm text-gray-600">Deskripsi</Label><Textarea placeholder="Deskripsi kategori..." value={formText} onChange={e => setFormText(e.target.value)} className="mt-1 rounded-xl min-h-20" /></div>
            <div className="flex gap-3">
              <Button className="flex-1 h-11 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl" onClick={handleSaveCategory}><Save className="mr-2 h-4 w-4" />{editingId ? 'Perbarui' : 'Simpan'}</Button>
              <Button variant="outline" className="h-11 rounded-xl" onClick={() => setShowCatDialog(false)}>Batal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showMatDialog} onOpenChange={setShowMatDialog}>
        <DialogContent className="rounded-2xl max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2"><FileText className="h-5 w-5 text-amber-500" />{editingId ? 'Edit Materi' : 'Tambah Materi'}</DialogTitle>
            <DialogDescription>Materi ini akan muncul di Handbook/Panduan pemain.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label className="text-sm text-gray-600">Judul Materi</Label><Input placeholder="cth: Gerbang AND..." value={formTitle} onChange={e => setFormTitle(e.target.value)} className="mt-1 rounded-xl h-11" /></div>
            <div><Label className="text-sm text-gray-600">Konten</Label><Textarea placeholder="Tulis konten materi..." value={formContent} onChange={e => setFormContent(e.target.value)} className="mt-1 rounded-xl min-h-32" /></div>
            <div className="flex gap-3">
              <Button className="flex-1 h-11 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl" onClick={handleSaveMaterial}><Save className="mr-2 h-4 w-4" />{editingId ? 'Perbarui' : 'Simpan'}</Button>
              <Button variant="outline" className="h-11 rounded-xl" onClick={() => setShowMatDialog(false)}>Batal</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showManageSoal} onOpenChange={() => setShowManageSoal(null)}>
        <DialogContent className="rounded-2xl max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2"><BookOpen className="h-5 w-5 text-blue-500" />Kelola Soal dalam Kategori</DialogTitle>
            <DialogDescription>{(() => { const cat = categories.find(c => c.id === showManageSoal); return cat ? `"${cat.name}" — ${cat.questionIds.length} soal` : ''; })()}</DialogDescription>
          </DialogHeader>
          {showManageSoal && (() => {
            const cat = categories.find(c => c.id === showManageSoal);
            if (!cat) return null;
            const catQs = cat.questionIds.map(qid => questions.find(q => q.id === qid)).filter((q): q is CircuitQuestion => !!q);
            const unassigned = getUnassignedQuestions();
            return (
              <div className="space-y-4 mt-2">
                {catQs.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 mb-2">Soal dalam kategori ini:</h4>
                    <div className="space-y-1">
                      {catQs.map((q, qi) => (
                        <div key={q.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                          <div className="flex items-center gap-2 flex-1 min-w-0"><span className="text-xs text-gray-400 w-6">#{qi + 1}</span><span className="text-sm truncate text-gray-700">{q.title || '(Tanpa Judul)'}</span></div>
                          <div className="flex gap-1 shrink-0">
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled={qi === 0} onClick={() => handleMoveSoal(cat.id, qi, 'up')}><ArrowUp className="h-3 w-3" /></Button>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" disabled={qi === catQs.length - 1} onClick={() => handleMoveSoal(cat.id, qi, 'down')}><ArrowDown className="h-3 w-3" /></Button>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => handleRemoveSoalFromCategory(cat.id, q.id)}><X className="h-3 w-3 text-red-500" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {unassigned.length > 0 ? (
                  <div>
                    <h4 className="text-sm font-bold text-gray-700 mb-2">Soal belum dikategorikan:</h4>
                    <div className="space-y-1">
                      {unassigned.map(q => (
                        <div key={q.id} className="flex items-center justify-between p-2 rounded-lg bg-amber-50 border border-amber-200">
                          <span className="text-sm text-gray-700 truncate flex-1">{q.title || '(Tanpa Judul)'}</span>
                          <Button size="sm" className="h-7 text-xs bg-green-500 hover:bg-green-600 rounded-lg" onClick={() => handleAddSoalToCategory(cat.id, q.id)}><Plus className="h-3 w-3 mr-1" />Tambah</Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : <p className="text-xs text-gray-400 text-center py-2">Semua soal sudah dikategorikan</p>}
                <div className="flex gap-2 pt-2">
                  <Button className="h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl text-sm" onClick={() => navigate(`/builder?categoryId=${cat.id}`)}><Plus className="h-4 w-4 mr-1" />Buat Soal Baru di Kategori Ini</Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              {deleteTarget?.type === 'category' ? 'Hapus Kategori?' : deleteTarget?.type === 'material' ? 'Hapus Materi?' : deleteTarget?.type === 'question' ? 'Hapus Soal?' : 'Hapus Pengguna?'}
            </AlertDialogTitle>
            <AlertDialogDescription>Tindakan ini tidak dapat dibatalkan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Batal</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-red-500 hover:bg-red-600 text-white" onClick={handleConfirmDelete}>Ya, Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ComponentType<{ className?: string }>; label: string; value: number | string;
  color: 'blue' | 'purple' | 'green' | 'orange';
}) {
  const colors = { blue: 'from-blue-400 to-blue-600 border-blue-100', purple: 'from-purple-400 to-purple-600 border-purple-100', green: 'from-green-400 to-green-600 border-green-100', orange: 'from-orange-400 to-orange-600 border-orange-100' };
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
