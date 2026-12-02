import { useState, useEffect, useCallback } from 'react';
import {
  supabase,
  isSupabaseConfigured,
  normalizeUsername,
  isValidUsername,
  usernameToInternalEmail
} from '../lib/supabaseClient';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  const fetchProfile = useCallback(async (userId) => {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, username, role, status, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch profile:', error);
      return null;
    }
    return data;
  }, []);

  const syncSession = useCallback(
    async (nextSession) => {
      if (!nextSession?.user) {
        setSession(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }

      const userProfile = await fetchProfile(nextSession.user.id);
      if (!userProfile || userProfile.status !== 'approved') {
        // Keep unapproved/pending/rejected users signed out of the studio
        if (supabase) {
          await supabase.auth.signOut();
        }
        setSession(null);
        setProfile(null);
        setIsLoading(false);
        return;
      }

      setSession(nextSession);
      setProfile(userProfile);
      setIsLoading(false);
    },
    [fetchProfile]
  );

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      syncSession(data?.session || null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (!nextSession) {
        setSession(null);
        setProfile(null);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [syncSession]);

  const register = async ({ fullName, username, password }) => {
    if (!supabase) {
      return { ok: false, type: 'error', message: 'Supabase belum dikonfigurasi.' };
    }

    const cleanFullName = String(fullName || '').trim();
    const cleanUsername = normalizeUsername(username);
    const rawPassword = String(password || '');

    if (cleanFullName.length < 2) {
      return { ok: false, type: 'error', message: 'Nama lengkap minimal 2 karakter.' };
    }
    if (!isValidUsername(cleanUsername)) {
      return {
        ok: false,
        type: 'error',
        message: 'Username harus 3–30 karakter (huruf kecil, angka, titik, strip, atau underscore tanpa spasi).'
      };
    }
    if (rawPassword.length < 6) {
      return { ok: false, type: 'error', message: 'Password minimal 6 karakter.' };
    }

    // Check username availability via RPC
    const { data: isAvailable, error: rpcError } = await supabase.rpc(
      'check_username_available',
      { p_username: cleanUsername }
    );
    if (!rpcError && isAvailable === false) {
      return {
        ok: false,
        type: 'error',
        message: `Username "${cleanUsername}" sudah terdaftar. Gunakan username lain.`
      };
    }

    const internalEmail = usernameToInternalEmail(cleanUsername);
    const { data, error } = await supabase.auth.signUp({
      email: internalEmail,
      password: rawPassword,
      options: {
        data: {
          full_name: cleanFullName,
          username: cleanUsername
        }
      }
    });

    if (error) {
      const msg = error.message || '';
      if (msg.toLowerCase().includes('already registered')) {
        return {
          ok: false,
          type: 'error',
          message: `Username "${cleanUsername}" sudah terdaftar. Gunakan username lain.`
        };
      }
      return { ok: false, type: 'error', message: msg || 'Gagal mendaftar akun.' };
    }

    // Sign out immediately so user waits for Admin verification
    if (data?.session) {
      await supabase.auth.signOut();
    }

    return {
      ok: true,
      type: 'pending',
      message: `Akun @${cleanUsername} berhasil didaftarkan! Silakan tunggu verifikasi dari Admin sebelum login.`
    };
  };

  const login = async ({ username, password }) => {
    if (!supabase) {
      return { ok: false, type: 'error', message: 'Supabase belum dikonfigurasi.' };
    }

    const cleanUsername = normalizeUsername(username);
    const rawPassword = String(password || '');

    if (!cleanUsername || !rawPassword) {
      return { ok: false, type: 'error', message: 'Masukkan username dan password Anda.' };
    }

    const internalEmail = usernameToInternalEmail(cleanUsername);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: internalEmail,
      password: rawPassword
    });

    if (error) {
      const msg = (error.message || '').toLowerCase();
      if (msg.includes('email not confirmed')) {
        return {
          ok: false,
          type: 'error',
          message: 'Pengaturan "Confirm email" di Supabase Auth masih aktif. Matikan di Authentication -> Providers -> Email.'
        };
      }
      return { ok: false, type: 'error', message: 'Username atau password salah.' };
    }

    const userProfile = await fetchProfile(data.user.id);
    if (!userProfile) {
      await supabase.auth.signOut();
      return {
        ok: false,
        type: 'error',
        message: 'Profil akun tidak ditemukan. Pastikan schema SQL Supabase sudah dijalankan.'
      };
    }

    if (userProfile.status === 'pending') {
      await supabase.auth.signOut();
      return {
        ok: false,
        type: 'pending',
        message: `Akun @${userProfile.username} masih menunggu verifikasi dari Admin. Hubungi Admin untuk mengaktifkan akun Anda.`
      };
    }

    if (userProfile.status === 'rejected') {
      await supabase.auth.signOut();
      return {
        ok: false,
        type: 'rejected',
        message: `Akun @${userProfile.username} ditolak atau dinonaktifkan oleh Admin.`
      };
    }

    setSession(data.session);
    setProfile(userProfile);
    return { ok: true, profile: userProfile };
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setProfile(null);
  };

  const isAuthenticated = Boolean(session && profile && profile.status === 'approved');
  const isAdmin = Boolean(isAuthenticated && profile?.role === 'admin');

  return {
    session,
    profile,
    isLoading,
    isConfigured: isSupabaseConfigured,
    isAuthenticated,
    isAdmin,
    register,
    login,
    logout
  };
}
