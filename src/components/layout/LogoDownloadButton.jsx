import React, { useEffect, useId, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { JagoGamesCrestArt } from '../badges/JagoGamesCrestLogo';

const SIZE = 1024;
const FORMATS = {
  png: { label: 'PNG', type: 'image/png' },
  jpg: { label: 'JPG', type: 'image/jpeg' },
  webp: { label: 'WebP', type: 'image/webp' },
  svg: { label: 'SVG', type: 'image/svg+xml' }
};
const BACKGROUNDS = {
  transparan: { label: 'Transparan', color: null },
  putih: { label: 'Putih', color: '#ffffff' },
  navy: { label: 'Navy', color: '#090d16' }
};
const SELECT_CLASS = 'w-full min-w-0 rounded-lg border border-white/[0.12] bg-[#101014] px-2.5 py-2 text-xs text-zinc-100 focus-visible:outline focus-visible:outline-[#e5b85b]';

async function exportLogo(source, format, background) {
  const { type, label } = FORMATS[format];
  const svg = source.cloneNode(true);
  svg.removeAttribute('class');
  svg.setAttribute('width', String(SIZE));
  svg.setAttribute('height', String(SIZE));
  if (background) {
    const rect = document.createElementNS(svg.namespaceURI, 'rect');
    rect.setAttribute('width', '100%');
    rect.setAttribute('height', '100%');
    rect.setAttribute('fill', background);
    svg.prepend(rect);
  }
  const drawing = new Blob([new XMLSerializer().serializeToString(svg)], { type: FORMATS.svg.type });
  if (format === 'svg') return drawing;

  const url = URL.createObjectURL(drawing);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Browser ini tidak bisa merender gambar logo.');
    context.drawImage(image, 0, 0, SIZE, SIZE);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.95));
    if (blob?.type !== type) throw new Error(`Browser ini tidak mendukung ekspor ${label}.`);
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function LogoDownloadButton({ showToast }) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('png');
  const [background, setBackground] = useState('transparan');
  const [downloading, setDownloading] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const drawing = useRef(null);
  const panelId = useId();
  const selectedBackground = format === 'jpg' && background === 'transparan' ? 'navy' : background;
  const backgroundColor = BACKGROUNDS[selectedBackground].color;

  useEffect(() => {
    if (!open) return;

    const dismissOutside = (event) => {
      if (!container.current?.contains(event.target)) setOpen(false);
    };
    const dismissOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [open]);

  const download = async () => {
    if (downloading || !drawing.current) return;

    setDownloading(true);
    try {
      const blob = await exportLogo(drawing.current, format, backgroundColor);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `JagoGames-Logo-${selectedBackground}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setOpen(false);
      trigger.current?.focus();
    } catch (error) {
      showToast(error?.message || 'Logo gagal diunduh.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div ref={container} className="flex shrink-0">
      <button
        ref={trigger}
        type="button"
        title="Unduh logo Jago Games"
        aria-label="Unduh logo Jago Games"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5b85b]/25 bg-[#1a1816] text-[#e5b85b] transition hover:border-[#e5b85b]/60 hover:bg-[#24201a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5b85b] aria-expanded:border-[#e5b85b]/60"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div id={panelId} role="group" aria-label="Pilihan ekspor logo" className="absolute left-0 top-full z-50 mt-2.5 w-72 max-w-[calc(100vw-2rem)] space-y-3 rounded-xl border border-white/[0.12] bg-[#18181c] p-3.5 shadow-[0_14px_38px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-3">
            <div
              className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-white/[0.1]"
              style={{ background: backgroundColor ?? 'repeating-conic-gradient(#222229 0% 25%, #393941 0% 50%) 50% / 12px 12px' }}
            >
              <JagoGamesCrestArt brandName="JAGO GAMES" svgRef={drawing} className="h-full w-full" />
            </div>
            <div>
              <div className="text-sm font-semibold text-zinc-100">Logo Jago Games</div>
              <p className="mt-0.5 text-[11px] text-zinc-400">{format === 'svg' ? 'Vektor' : `${SIZE} × ${SIZE} px`}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1 text-[11px] text-zinc-400">
              <span>Format</span>
              <select className={SELECT_CLASS} value={format} onChange={(event) => setFormat(event.target.value)} disabled={downloading}>
                {Object.entries(FORMATS).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-[11px] text-zinc-400">
              <span>Latar</span>
              <select className={SELECT_CLASS} value={selectedBackground} onChange={(event) => setBackground(event.target.value)} disabled={downloading}>
                {Object.entries(BACKGROUNDS).map(([key, { label, color }]) => (
                  <option key={key} value={key} disabled={format === 'jpg' && !color}>{label}</option>
                ))}
              </select>
            </label>
          </div>

          <button type="button" onClick={download} disabled={downloading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#e5b85b] px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-[#ecc470] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5b85b] disabled:opacity-60">
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {downloading ? 'Menyiapkan logo…' : `Unduh ${FORMATS[format].label}`}
          </button>
        </div>
      )}
    </div>
  );
}
