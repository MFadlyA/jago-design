import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { fileToDataUrl } from '../../video/posterAnalyzer';

const INPUT = 'w-full rounded-lg border border-white/[0.09] bg-[#0b0b0d] px-2.5 py-2 text-xs text-zinc-100 focus:border-[#e5b85b]/60 focus:outline-none';
const FIELDS = [
  { field: 'storeName', label: 'Nama Toko', max: 42 },
  { field: 'storeHandle', label: 'Username Shopee (opsional)', max: 36 },
  { field: 'storeHeadline', label: 'Judul Promo Toko', max: 58 },
  { field: 'storeCta', label: 'Ajakan Kunjungi Toko', max: 70 },
];

export default function StorePromoControls({ videoProps, updateProp, showToast }) {
  const input = useRef(null);

  const uploadLogo = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      updateProp('storeLogoUrl', await fileToDataUrl(file));
    } catch {
      showToast('Logo toko gagal dibuka.');
    }
  };

  const updateHighlight = (index, key, value) => updateProp('storeHighlights', (highlights) => highlights.map(
    (highlight, item) => item === index ? { ...highlight, [key]: value } : highlight
  ));

  return (
    <section className="space-y-3 border-t border-white/[0.07] pt-4">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Detail Toko Shopee</h3>
      {FIELDS.map(({ field, label, max }) => (
        <label key={field} className="block space-y-1 text-[11px] text-zinc-400">
          <span className="block">{label}</span>
          <input
            type="text"
            maxLength={max}
            value={videoProps[field]}
            onChange={(event) => updateProp(field, event.target.value)}
            className={INPUT}
          />
        </label>
      ))}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={uploadLogo} />
      <div className="flex items-center gap-2">
        {videoProps.storeLogoUrl && <img src={videoProps.storeLogoUrl} alt="Logo toko" className="h-9 w-9 rounded-md object-contain" />}
        <button type="button" onClick={() => input.current?.click()} className="flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-[#18181b] px-2.5 py-2 text-xs text-zinc-200 hover:bg-[#222226]">
          <Upload className="h-3.5 w-3.5" />
          {videoProps.storeLogoUrl ? 'Ganti Logo Toko' : 'Unggah Logo Toko (opsional)'}
        </button>
        {videoProps.storeLogoUrl && (
          <button type="button" onClick={() => updateProp('storeLogoUrl', null)} className="text-xs text-zinc-400 hover:text-zinc-100">
            Hapus
          </button>
        )}
      </div>
      {videoProps.storeHighlights.map(({ title, detail }, index) => (
        <fieldset key={index} className="space-y-1.5 rounded-lg border border-white/[0.08] p-2">
          <legend className="px-1 text-[11px] font-semibold text-zinc-400">Pesan Toko {index + 1}</legend>
          <input aria-label={`Judul pesan toko ${index + 1}`} maxLength={36} value={title} className={INPUT} onChange={(event) => updateHighlight(index, 'title', event.target.value)} />
          <textarea aria-label={`Rincian pesan toko ${index + 1}`} maxLength={110} rows={2} value={detail} className={INPUT} onChange={(event) => updateHighlight(index, 'detail', event.target.value)} />
        </fieldset>
      ))}
    </section>
  );
}
