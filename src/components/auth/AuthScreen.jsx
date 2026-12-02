import React, { useState } from 'react';
import {
  Gamepad2,
  Eye,
  EyeOff,
  Clock,
  AlertCircle,
  Loader2,
  Database,
  Lock,
  User
} from 'lucide-react';
import { normalizeUsername } from '../../lib/supabaseClient';

export default function AuthScreen({ isConfigured, onLogin, onRegister }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'pending' | 'rejected' | 'error', message: string }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setNotice(null);
    setPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setNotice(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await onLogin({ username, password });
        if (!res.ok) {
          setNotice({ type: res.type || 'error', message: res.message });
        }
      } else {
        const res = await onRegister({ fullName, username, password });
        if (res.ok) {
          setNotice({ type: 'pending', message: res.message });
          setFullName('');
          setPassword('');
          setMode('login');
        } else {
          setNotice({ type: res.type || 'error', message: res.message });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] canvas-grid-bg text-zinc-100 flex flex-col items-center justify-center p-4 select-none">
      <div className="w-full max-w-[400px] space-y-5">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#161619] border border-white/[0.1] flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-[#e5b85b]" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-lg text-zinc-100 tracking-tight">
              Jago Studio
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Poster &amp; Video Promo Editor
            </p>
          </div>
        </div>

        {/* Supabase Env Warning */}
        {!isConfigured && (
          <div className="bg-[#161619] border border-[#e5b85b]/35 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-[#e5b85b] font-semibold">
              <Database className="w-4 h-4 shrink-0" />
              <span>Konfigurasi Supabase Diperlukan</span>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Tambahkan <code className="text-zinc-200 font-mono">VITE_SUPABASE_URL</code> dan{' '}
              <code className="text-zinc-200 font-mono">VITE_SUPABASE_ANON_KEY</code> di file{' '}
              <code className="text-zinc-200 font-mono">.env</code> (atau Environment Variables Cloudflare), lalu jalankan{' '}
              <code className="text-zinc-200 font-mono">supabase/schema.sql</code> di SQL Editor Supabase.
            </p>
          </div>
        )}

        {/* Auth Card */}
        <div className="bg-[#111113] border border-white/[0.08] rounded-xl p-6 shadow-[0_24px_64px_rgba(0,0,0,0.6)] space-y-5">
          {/* Segmented Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 bg-[#0a0a0c] p-0.5 rounded-lg border border-white/[0.08]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 rounded-md text-xs font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-[#202024] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 rounded-md text-xs font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-[#202024] text-zinc-50'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {/* Status / Error Notice */}
          {notice && (
            <div
              className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 leading-relaxed animate-fade-in ${
                notice.type === 'pending'
                  ? 'bg-[#e5b85b]/10 border-[#e5b85b]/35 text-[#f2d089]'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              {notice.type === 'pending' ? (
                <Clock className="w-4 h-4 shrink-0 mt-0.5 text-[#e5b85b]" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              )}
              <span>{notice.message}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="text-[11px] font-medium text-zinc-400 block mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Budi Santoso"
                    autoComplete="name"
                    className="w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg pl-9 pr-3 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="text-xs font-mono text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  @
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                  placeholder="username_anda"
                  autoComplete="username"
                  className="w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg pl-8 pr-3 py-2.5 text-xs text-zinc-100 font-mono placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors"
                />
              </div>
              {mode === 'register' && (
                <p className="text-[11px] text-zinc-500 mt-1">
                  Huruf kecil, angka, titik, atau garis bawah (tanpa spasi).
                </p>
              )}
            </div>

            <div>
              <label className="text-[11px] font-medium text-zinc-400 block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full bg-[#0b0b0d] border border-white/[0.09] rounded-lg pl-9 pr-9 py-2.5 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                  title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isConfigured}
              className="w-full py-2.5 px-4 rounded-lg bg-[#e5b85b] hover:bg-[#ecc470] disabled:opacity-50 text-zinc-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors mt-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{mode === 'login' ? 'Memeriksa akun...' : 'Mendaftarkan...'}</span>
                </>
              ) : (
                <span>{mode === 'login' ? 'Masuk ke Studio' : 'Daftar Akun'}</span>
              )}
            </button>
          </form>

          {mode === 'register' && (
            <p className="text-[11px] text-zinc-500 text-center leading-relaxed pt-1 border-t border-white/[0.06]">
              Setelah mendaftar, akun Anda perlu diverifikasi oleh Admin sebelum dapat mengakses studio.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
