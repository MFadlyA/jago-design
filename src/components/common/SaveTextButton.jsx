import React, { useState } from 'react';
import { Save } from 'lucide-react';

export default function SaveTextButton({ onSave, showToast, disabled }) {
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setIsSaving(true);
    try {
      const saved = await onSave();
      showToast(saved
        ? 'Teks bersama berhasil disimpan.'
        : 'Akun lain baru menyimpan teks. Periksa teks terbaru, lalu simpan lagi.');
    } catch (error) {
      console.error('Gagal menyimpan teks studio:', error);
      showToast('Teks gagal disimpan. Silakan coba lagi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <button
      type="button"
      disabled={disabled || isSaving}
      title="Simpan teks template untuk semua akun"
      onPointerDown={() => {
        const focused = document.activeElement;
        if (focused?.isContentEditable) focused.blur();
      }}
      onClick={save}
      className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e5b85b]/35 bg-[#e5b85b]/10 px-2.5 py-1.5 text-xs font-semibold text-[#f2d089] transition hover:bg-[#e5b85b]/20 disabled:opacity-50"
    >
      <Save className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {isSaving ? 'Menyimpan…' : 'Simpan Teks'}
    </button>
  );
}
