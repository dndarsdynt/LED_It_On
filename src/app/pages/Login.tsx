import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Lightbulb, LogIn, UserPlus, ArrowLeft, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type AuthTab = 'login' | 'register';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [tab, setTab] = useState<AuthTab>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!username.trim() || !password.trim()) {
      setError('Username dan password harus diisi');
      setLoading(false);
      return;
    }
    const user = login(username.trim(), password);
    if (!user) {
      setError('Username atau password salah');
      setLoading(false);
      return;
    }
    if (user.role === 'builder') {
      navigate('/dashboard');
    } else {
      navigate('/menu');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    if (!username.trim() || !password.trim() || !email.trim() || !displayName.trim()) {
      setError('Semua field harus diisi');
      setLoading(false);
      return;
    }
    if (password.length < 4) {
      setError('Password minimal 4 karakter');
      setLoading(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Format email tidak valid');
      setLoading(false);
      return;
    }
    const err = register(username.trim(), password, email.trim(), displayName.trim());
    if (err) {
      setError(err);
      setLoading(false);
      return;
    }
    navigate('/menu');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex items-center justify-center p-4 overflow-hidden relative">
      <motion.div className="absolute top-20 left-10 w-16 h-16 bg-blue-400/20 rounded-2xl"
        animate={{ rotate: [0, 10, 0], y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }} />
      <motion.div className="absolute bottom-32 right-20 w-14 h-14 bg-purple-400/20 rounded-2xl"
        animate={{ rotate: [0, -15, 0], x: [0, 10, 0] }} transition={{ duration: 4, repeat: Infinity }} />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-3xl p-8 shadow-2xl border-2 border-purple-100">
          <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={{ duration: 0.4, delay: 0.1 }}
            className="flex justify-center mb-6">
            <div className="p-4 bg-gradient-to-br from-yellow-400 via-orange-400 to-pink-500 rounded-2xl shadow-lg">
              <Lightbulb className="w-10 h-10 text-white" />
            </div>
          </motion.div>
          <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-3xl text-center mb-2 bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-600 bg-clip-text text-transparent">
            LED It On
          </motion.h1>
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button onClick={() => { setTab('login'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'login' ? 'bg-white shadow text-purple-700' : 'text-gray-500 hover:text-gray-700'}`}>
              Masuk
            </button>
            <button onClick={() => { setTab('register'); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tab === 'register' ? 'bg-white shadow text-purple-700' : 'text-gray-500 hover:text-gray-700'}`}>
              Daftar
            </button>
          </div>
          <AnimatePresence mode="wait">
            {tab === 'login' && (
              <motion.form key="login" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}
                onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label className="text-sm text-gray-600">Username</Label>
                  <Input placeholder="Masukkan username..." value={username}
                    onChange={e => setUsername(e.target.value)} className="mt-1 rounded-xl h-11" autoFocus />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Password</Label>
                  <Input type="password" placeholder="Masukkan password..." value={password}
                    onChange={e => setPassword(e.target.value)} className="mt-1 rounded-xl h-11" />
                </div>
                {error && <ErrorMsg msg={error} />}
                <Button type="submit" disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 rounded-xl shadow-lg">
                  <LogIn className="mr-2 h-5 w-5" />Masuk
                </Button>
              </motion.form>
            )}
            {tab === 'register' && (
              <motion.form key="register" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                onSubmit={handleRegister} className="space-y-3">
                <div>
                  <Label className="text-sm text-gray-600">Nama Tampilan</Label>
                  <Input placeholder="Nama kamu..." value={displayName}
                    onChange={e => setDisplayName(e.target.value)} className="mt-1 rounded-xl h-11" autoFocus />
                </div>
                <div>
                  <Label className="text-sm text-gray-600 flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> Email
                  </Label>
                  <Input type="email" placeholder="email@contoh.com" value={email}
                    onChange={e => setEmail(e.target.value)} className="mt-1 rounded-xl h-11" />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Username</Label>
                  <Input placeholder="Buat username..." value={username}
                    onChange={e => setUsername(e.target.value)} className="mt-1 rounded-xl h-11" />
                </div>
                <div>
                  <Label className="text-sm text-gray-600">Password</Label>
                  <Input type="password" placeholder="Min. 4 karakter" value={password}
                    onChange={e => setPassword(e.target.value)} className="mt-1 rounded-xl h-11" />
                </div>
                {error && <ErrorMsg msg={error} />}
                <Button type="submit" disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 rounded-xl shadow-lg">
                  <UserPlus className="mr-2 h-5 w-5" />Daftar & Mulai Bermain
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
          <div className="mt-5 text-center">
            <button onClick={() => navigate('/')}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 mx-auto transition-colors">
              <ArrowLeft className="h-4 w-4" />Kembali ke Beranda
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ErrorMsg({ msg }: { msg: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
      className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-2 border border-red-200">
      {msg}
    </motion.div>
  );
}
