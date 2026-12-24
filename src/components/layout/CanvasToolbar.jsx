import React from 'react';
import { ZoomIn, ZoomOut, X } from 'lucide-react';
import {
  POSTER_ASPECT_RATIOS,
  getTemplateAspectRatio,
  getFitZoomForRatio
} from '../../constants/aspectRatios';

export default function CanvasToolbar({
  showTips,
  setShowTips,
  zoom,
  setZoom,
  activeTemplate,
  t1Data,
  setT1Data,
  t2Data,
  setT2Data,
  t3Data,
  setT3Data,
  t4Data,
  setT4Data,
  t5Data,
  setT5Data,
  psInfoData,
  setPsInfoData
}) {
  const currentRatio = getTemplateAspectRatio(activeTemplate, {
    t1Data,
    t2Data,
    t3Data,
    t4Data,
    t5Data,
    psInfoData
  });

  const activeSpec = POSTER_ASPECT_RATIOS.find((r) => r.id === currentRatio);
  const dimensionLabel =
    activeTemplate === 'template1' && currentRatio === '1:1'
      ? '1000×1000'
      : activeSpec
        ? `${activeSpec.width}×${activeSpec.height}`
        : '960×960';

  const getFitZoom = () => getFitZoomForRatio(activeTemplate, currentRatio);

  const handleRatioChange = (ratio) => {
    if (activeTemplate === 'template1' && setT1Data) {
      setT1Data((prev) => ({ ...prev, catalogRatio: ratio }));
    } else if (activeTemplate === 'template2' && setT2Data) {
      setT2Data((prev) => ({ ...prev, aspectRatio: ratio }));
    } else if (activeTemplate === 'template3' && setT3Data) {
      setT3Data((prev) => ({ ...prev, aspectRatio: ratio }));
    } else if (activeTemplate === 'template4' && setT4Data) {
      setT4Data((prev) => ({ ...prev, aspectRatio: ratio }));
    } else if (activeTemplate === 'template5' && setT5Data) {
      setT5Data((prev) => ({ ...prev, aspectRatio: ratio }));
    } else if (activeTemplate === 'psInfo') {
      setPsInfoData((current) => ({ ...current, aspectRatio: ratio }));
    }
    setZoom(getFitZoomForRatio(activeTemplate, ratio));
  };

  return (
    <div className="sticky top-2 z-30 flex flex-col items-center gap-2 mb-5">
      {/* Precision Studio Dock */}
      <div className="flex items-center gap-2 bg-[#141417]/95 backdrop-blur-md border border-white/[0.09] px-3 py-1.5 rounded-xl shadow-[0_8px_28px_rgba(0,0,0,0.55)] text-xs flex-wrap justify-center">
        {/* Aspect Ratio Controls */}
        <div className="flex items-center gap-1">
          {POSTER_ASPECT_RATIOS.map((r) => {
            const active = currentRatio === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => handleRatioChange(r.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#26262b] text-[#e5b85b] font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'
                }`}
                title={`${r.name} — ${r.sub}`}
              >
                {r.name}
              </button>
            );
          })}
        </div>

        {/* Technical Dimension Readout (Signature Detail) */}
        <div className="hidden sm:flex items-center px-2 border-l border-white/[0.08] font-mono text-[11px] text-zinc-500 select-none">
          {dimensionLabel}px
        </div>

        {/* Zoom Controls */}
        <div className="flex items-center gap-0.5 pl-2 border-l border-white/[0.08]">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.08).toFixed(2)))}
            className="p-1.5 hover:bg-white/[0.06] rounded-md text-zinc-400 hover:text-zinc-100 transition-colors"
            title="Perkecil"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-zinc-200 w-11 text-center text-[11px] font-medium">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.08).toFixed(2)))}
            className="p-1.5 hover:bg-white/[0.06] rounded-md text-zinc-400 hover:text-zinc-100 transition-colors"
            title="Perbesar"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Zoom Presets */}
        <div className="flex items-center gap-0.5 pl-2 border-l border-white/[0.08]">
          <button
            type="button"
            onClick={() => setZoom(getFitZoom())}
            className="px-2 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
            title="Sesuaikan otomatis ke layar"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-2 py-1 rounded-md text-[11px] font-medium text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
            title="Ukuran asli 100%"
          >
            100%
          </button>
        </div>
      </div>

      {/* Quiet Dismissible Helper */}
      {showTips && (
        <div className="hidden md:inline-flex items-center gap-2 text-[11px] text-zinc-500">
          <span>Klik langsung teks atau gambar pada poster untuk mengedit</span>
          <button
            type="button"
            onClick={() => setShowTips(false)}
            className="text-zinc-600 hover:text-zinc-300 transition-colors"
            title="Sembunyikan petunjuk"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
