import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const TABLE = 'studio_shared_text';
const COLUMNS = 'template_key, content, revision';
let channelSequence = 0;

function mergeRows(current, rows) {
  const next = { ...current };
  for (const row of rows) {
    if (row.revision > (next[row.template_key]?.revision ?? 0)) {
      next[row.template_key] = row;
    }
  }
  return next;
}

async function fetchRows(signal) {
  const query = supabase.from(TABLE).select(COLUMNS);
  const { data, error } = await (signal ? query.abortSignal(signal) : query);
  if (error) throw error;
  return data;
}

export function useSharedStudioText() {
  const [drafts, setDrafts] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const saving = useRef(new Set());

  useEffect(() => {
    const controller = new AbortController();
    const rememberRows = (rows) => {
      if (!controller.signal.aborted) setDrafts((current) => mergeRows(current, rows));
    };
    const loadDrafts = async () => {
      try {
        rememberRows(await fetchRows(controller.signal));
        if (!controller.signal.aborted) setLoadError(false);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Gagal memuat teks studio:', error);
        setLoadError(true);
        setDrafts((current) => current ?? {});
      }
    };

    loadDrafts();
    const channel = supabase.channel(`${TABLE}-${++channelSequence}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, ({ new: row }) => {
        if (row?.template_key && row.revision) rememberRows([row]);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') loadDrafts();
      });
    window.addEventListener('focus', loadDrafts);
    return () => {
      controller.abort();
      window.removeEventListener('focus', loadDrafts);
      supabase.removeChannel(channel);
    };
  }, []);

  const saveDraft = async (template, content, revision) => {
    if (saving.current.has(template)) throw new Error('Penyimpanan template sedang berjalan.');
    saving.current.add(template);
    try {
      const query = revision
        ? supabase.from(TABLE).update({ content }).eq('template_key', template).eq('revision', revision)
        : supabase.from(TABLE).insert({ template_key: template, content });
      const { data, error } = await query.select(COLUMNS).maybeSingle();
      if (error && error.code !== '23505') throw error;
      if (!data) {
        const rows = await fetchRows();
        setDrafts((current) => mergeRows(current, rows));
        return false;
      }
      setDrafts((current) => mergeRows(current, [data]));
      return true;
    } finally {
      saving.current.delete(template);
    }
  };

  return { drafts, loadError, saveDraft };
}
