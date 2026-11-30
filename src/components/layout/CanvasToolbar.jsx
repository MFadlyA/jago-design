import React from 'react';
import { ZoomIn, ZoomOut, X, LayoutGrid } from 'lucide-react';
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
  setT5Data
}) {
  const currentRatio = getTemplateAspectRatio(activeTemplate, {
    t1Data,
    t2Data,
    t3Data,
    t4Data,
    t5Data
  });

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
    }
    setZoom(getFitZoomForRatio(activeTemplate, ratio));
  };

  return (
    <div className="sticky top-2 z-30 flex items-center gap-3 bg-slate-900/85 backdrop-blur-md border border-slate-800/90 px-4 py-1.5 rounded-full mb-6 shadow-xl text-xs flex-wrap justify-center">
      {/* Aspect Ratio Switcher for All Templates */}
      <div className="flex items-center gap-1 pr-2 border-r border-slate-800">
        <span className="text-[11px] text-slate-400 font-medium mr-1 hidden sm:inline-flex items-center gap-1">
          <LayoutGrid className="w-3.5 h-3.5 text-amber-400" />
          Rasio:
        </span>
        {POSTER_ASPECT_RATIOS.map((r) => {
          const active = currentRatio === r.id;
          return (
            <button
              key={r.id}
              onClick={() => handleRatioChange(r.id)}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition ${
                active
                  ? 'bg-amber-400 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
              title={`Ubah aspek rasio ke ${r.name} (${r.sub})`}
            >
              {r.name}
            </button>
          );
        })}
      </div>

      {showTips && (
        <div className="flex items-center gap-2 text-slate-300 hidden md:flex">
          <span className="text-amber-400 font-medium">✨ Tips:</span>
          <span>Klik langsung gambar atau teks pada poster untuk mengedit</span>
          <button
            onClick={() => setShowTips(false)}
            className="text-slate-500 hover:text-slate-300 ml-1"
          >
            <X className="w-3 h-3" />
          </button>
          <div className="h-3 w-[1px] bg-slate-800 mx-1" />
        </div>
      )}

      {/* Zoom Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.08).toFixed(2)))}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition"
          title="Perkecil"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono text-slate-300 w-12 text-center text-xs font-medium">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.08).toFixed(2)))}
          className="p-1 hover:bg-slate-800 rounded-lg text-slate-300 transition"
          title="Perbesar"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Zoom Presets */}
      <div className="flex items-center gap-1 pl-1 border-l border-slate-800">
        <button
          onClick={() => setZoom(getFitZoom())}
          className="px-2 py-0.5 rounded-md text-[11px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
        >
          Fit
        </button>
        <button
          onClick={() => setZoom(1)}
          className="px-2 py-0.5 rounded-md text-[11px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
        >
          100%
        </button>
      </div>
    </div>
  );
}

