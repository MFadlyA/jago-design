import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Clock,
  CheckCircle2,
  Shield,
  Search,
  RefreshCw,
  Check,
  X,
  Trash2,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import AdminVoiceKeySettings from './AdminVoiceKeySettings';

const STATUS_META = {
  pending: {
    label: 'Menunggu',
    badgeClass: 'bg-[#e5b85b]/12 text-[#f2d089] border-[#e5b85b]/35'
  },
  approved: {
    label: 'Aktif',
    badgeClass: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30'
  },
  rejected: {
    label: 'Ditolak',
    badgeClass: 'bg-red-500/12 text-red-300 border-red-500/30'
  }
};

function formatDate(iso) {
  if (!iso) return '-';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminDashboard({ currentProfile, onBackToStudio, showToast }) {
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [searchQuery, setSearchQuery] = useState('');

  const loadMembers = useCallback(async () => {
    if (!supabase) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, username, role, status, created_at, updated_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMembers(data || []);
    } catch (err) {
      console.error('Failed to load members:', err);
      if (showToast) showToast('Gagal memuat daftar member.');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase
      .from('profiles')
      .select('id, full_name, username, role, status, created_at, updated_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error('Failed to load members:', error);
          if (showToast) showToast('Gagal memuat daftar member.');
        } else {
          setMembers(data || []);
        }
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  const handleUpdateMember = async (member, patch, successMsg) => {
    if (!supabase) return;
    setBusyId(member.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', member.id);

      if (error) throw error;

      setMembers((prev) =>
        prev.map((m) => (m.id === member.id ? { ...m, ...patch } : m))
      );
      if (showToast) showToast(successMsg);
    } catch (err) {
      console.error('Update member error:', err);
      if (showToast) showToast(err.message || 'Gagal memperbarui data member.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMember = async (member) => {
    if (!supabase || member.id === currentProfile?.id) return;
    setBusyId(member.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', member.id);

      if (error) throw error;

      setMembers((prev) => prev.filter((m) => m.id !== member.id));
      setConfirmDeleteId(null);
      if (showToast) showToast(`Profil @${member.username} dihapus.`);
    } catch (err) {
      console.error('Delete member error:', err);
      if (showToast) showToast(err.message || 'Gagal menghapus profil member.');
    } finally {
      setBusyId(null);
    }
  };

  const stats = {
    total: members.length,
    pending: members.filter((m) => m.status === 'pending').length,
    approved: members.filter((m) => m.status === 'approved').length,
    admins: members.filter((m) => m.role === 'admin' && m.status === 'approved').length
  };

  const filteredMembers = members.filter((m) => {
    if (statusFilter !== 'all' && m.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      String(m.full_name || '').toLowerCase().includes(q) ||
      String(m.username || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex-1 bg-[#0a0a0b] overflow-y-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-zinc-100 tracking-tight">
                Member &amp; Role Management
              </h2>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Verifikasi pendaftaran akun baru, kelola akses, dan atur peran pengguna studio.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadMembers}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-300 hover:text-zinc-100 text-xs font-medium transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={onBackToStudio}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Studio</span>
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#111113] border border-white/[0.08] rounded-xl p-4">
            <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium">
              <span>Total Member</span>
              <Users className="w-3.5 h-3.5" />
            </div>
            <div className="font-mono text-2xl font-semibold text-zinc-100 mt-1.5">
              {stats.total}
            </div>
          </div>

          <div
            className={`bg-[#111113] border rounded-xl p-4 ${
              stats.pending > 0 ? 'border-[#e5b85b]/40' : 'border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium">
              <span>Menunggu Verifikasi</span>
              <Clock className={`w-3.5 h-3.5 ${stats.pending > 0 ? 'text-[#e5b85b]' : ''}`} />
            </div>
            <div
              className={`font-mono text-2xl font-semibold mt-1.5 ${
                stats.pending > 0 ? 'text-[#e5b85b]' : 'text-zinc-100'
              }`}
            >
              {stats.pending}
            </div>
          </div>

          <div className="bg-[#111113] border border-white/[0.08] rounded-xl p-4">
            <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium">
              <span>Akun Aktif</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="font-mono text-2xl font-semibold text-zinc-100 mt-1.5">
              {stats.approved}
            </div>
          </div>

          <div className="bg-[#111113] border border-white/[0.08] rounded-xl p-4">
            <div className="flex items-center justify-between text-zinc-500 text-[11px] font-medium">
              <span>Admin Aktif</span>
              <Shield className="w-3.5 h-3.5 text-zinc-400" />
            </div>
            <div className="font-mono text-2xl font-semibold text-zinc-100 mt-1.5">
              {stats.admins}
            </div>
          </div>
        </div>

        <AdminVoiceKeySettings showToast={showToast} />

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama lengkap atau username..."
              className="w-full bg-[#111113] border border-white/[0.09] rounded-lg pl-9 pr-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
            />
          </div>

          <div className="inline-flex items-center bg-[#111113] p-0.5 rounded-lg border border-white/[0.08] self-start">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'pending', label: `Pending (${stats.pending})` },
              { id: 'approved', label: 'Aktif' },
              { id: 'rejected', label: 'Ditolak' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-[#202024] text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Members Table */}
        <div className="bg-[#111113] border border-white/[0.08] rounded-xl overflow-hidden">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-500 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-[#e5b85b]" />
              <span>Memuat data member...</span>
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="py-14 text-center text-xs text-zinc-500">
              Tidak ada member yang cocok dengan filter saat ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#141417] text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 hidden md:table-cell">Terdaftar</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {filteredMembers.map((member) => {
                    const isSelf = member.id === currentProfile?.id;
                    const isBusy = busyId === member.id;
                    const statusInfo = STATUS_META[member.status] || STATUS_META.pending;

                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        {/* Name & Username */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-[#1a1a1f] border border-white/[0.08] flex items-center justify-center text-xs font-semibold text-zinc-300 shrink-0 uppercase">
                              {(member.full_name || member.username || '?').slice(0, 1)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-zinc-100 flex items-center gap-1.5">
                                <span className="truncate">{member.full_name}</span>
                                {isSelf && (
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.06] text-zinc-400">
                                    Anda
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono text-zinc-500 truncate">
                                @{member.username}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Verification Status */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* Role Selector */}
                        <td className="py-3 px-4">
                          <select
                            value={member.role}
                            disabled={isSelf || isBusy}
                            onChange={(e) => {
                              const nextRole = e.target.value;
                              handleUpdateMember(
                                member,
                                { role: nextRole },
                                `Role @${member.username} diubah menjadi ${nextRole === 'admin' ? 'Admin' : 'Member'}.`
                              );
                            }}
                            className="bg-[#0b0b0d] border border-white/[0.1] rounded-md px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-[#e5b85b]/60 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value="member">Member</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>

                        {/* Created At */}
                        <td className="py-3 px-4 text-[11px] text-zinc-500 font-mono hidden md:table-cell whitespace-nowrap">
                          {formatDate(member.created_at)}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {member.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleUpdateMember(
                                      member,
                                      { status: 'approved' },
                                      `Akun @${member.username} berhasil diverifikasi!`
                                    )
                                  }
                                  className="px-2.5 py-1 rounded-md bg-[#e5b85b] hover:bg-[#ecc470] text-zinc-950 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                                >
                                  <Check className="w-3 h-3" />
                                  Verifikasi
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() =>
                                    handleUpdateMember(
                                      member,
                                      { status: 'rejected' },
                                      `Akun @${member.username} ditolak.`
                                    )
                                  }
                                  className="px-2 py-1 rounded-md bg-[#18181b] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/30 text-zinc-400 hover:text-red-300 text-[11px] font-medium inline-flex items-center gap-1 transition-colors disabled:opacity-50"
                                >
                                  <X className="w-3 h-3" />
                                  Tolak
                                </button>
                              </>
                            )}

                            {member.status === 'approved' && !isSelf && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateMember(
                                    member,
                                    { status: 'rejected' },
                                    `Akses akun @${member.username} dinonaktifkan.`
                                  )
                                }
                                className="px-2.5 py-1 rounded-md bg-[#18181b] hover:bg-red-500/15 border border-white/[0.08] hover:border-red-500/30 text-zinc-400 hover:text-red-300 text-[11px] font-medium transition-colors disabled:opacity-50"
                              >
                                Nonaktifkan
                              </button>
                            )}

                            {member.status === 'rejected' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleUpdateMember(
                                    member,
                                    { status: 'approved' },
                                    `Akun @${member.username} diaktifkan kembali.`
                                  )
                                }
                                className="px-2.5 py-1 rounded-md bg-[#18181b] hover:bg-emerald-500/15 border border-white/[0.08] hover:border-emerald-500/30 text-zinc-300 hover:text-emerald-300 text-[11px] font-medium transition-colors disabled:opacity-50"
                              >
                                Aktifkan
                              </button>
                            )}

                            {!isSelf && (
                              confirmDeleteId === member.id ? (
                                <div className="inline-flex items-center gap-1 ml-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleDeleteMember(member)}
                                    className="px-2 py-1 rounded-md bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 text-[11px] font-semibold"
                                  >
                                    Hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-1.5 py-1 rounded-md bg-[#18181b] text-zinc-400 text-[11px]"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => setConfirmDeleteId(member.id)}
                                  title="Hapus profil member"
                                  className="p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-white/[0.04] transition-colors disabled:opacity-50"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
