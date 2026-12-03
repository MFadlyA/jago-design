import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { requestStudioVoice } from '../../lib/studioVoice';

export default function AdminVoiceKeySettings({ showToast }) {
  const [settings, setSettings] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    requestStudioVoice({ action: 'status' }, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setSettings(data); },
      (err) => { if (!controller.signal.aborted) setError(err.message); },
    );
    return () => controller.abort();
  }, []);

  const save = async (event) => {
    event.preventDefault();
    if (isSaving || !apiKey.trim()) return;
    setError('');
    setIsSaving(true);
    try {
      const result = await requestStudioVoice({ action: 'save', apiKey: apiKey.trim() });
      setSettings(result);
      setApiKey('');
      showToast('API key VO bersama berhasil disimpan.');
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const updated = settings?.updatedAt
    ? new Date(settings.updatedAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
    : null;

  return (
    <section className="space-y-3 rounded-xl border border-white/[0.08] bg-[#111113] p-4">
      <div className="flex items-start gap-3">
        <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-[#e5b85b]" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">API Key Voiceover Bersama</h3>
          <p className="mt-1 text-xs text-zinc-400">
            Digunakan oleh semua akun yang disetujui saat memilih Generate VO.
          </p>
        </div>
      </div>
      {settings && (
        <p role="status" className={`text-xs ${settings.configured ? 'text-emerald-400' : 'text-zinc-400'}`}>
          {settings.configured ? 'API key tersimpan' : 'API key belum diatur'}
          {updated && ` · Diperbarui ${updated}`}
        </p>
      )}

      <form className="flex flex-wrap items-end gap-2" onSubmit={save}>
        <label className="min-w-0 flex-1 space-y-1 text-xs text-zinc-300">
          <span className="block">{settings?.configured ? 'Gemini API Key Baru' : 'Gemini API Key'}</span>
          <input
            type="password"
            name="gemini-api-key"
            autoComplete="new-password"
            spellCheck={false}
            value={apiKey}
            disabled={isSaving}
            onChange={(event) => setApiKey(event.target.value)}
            className="w-full rounded-lg border border-white/[0.12] bg-[#0b0b0d] px-3 py-2 text-xs text-zinc-100 focus:border-[#e5b85b]/60 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={isSaving || !apiKey.trim()}
          className="shrink-0 rounded-lg bg-[#e5b85b] px-3 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-[#f2d089] disabled:opacity-50"
        >
          {isSaving ? 'Menyimpan…' : settings?.configured ? 'Ganti API Key' : 'Simpan API Key'}
        </button>
      </form>
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </section>
  );
}
