import React from 'react';
import {
  Gamepad2,
  Layers,
  HelpCircle,
  Cpu,
  Camera,
  Film,
  Palette,
  RotateCcw,
  Download
} from 'lucide-react';

const TEMPLATE_TABS = [
  {
    id: 'template1',
    icon: Layers,
    shortLabel: 'Katalog',
    fullLabel: 'Katalog 4 Game',
    defaultSlot: { template: 't1', type: 'podium', index: 0 },
    fallbackZoom: 0.68
  },
  {
    id: 'template2',
    icon: Gamepad2,
    shortLabel: 'Showcase',
    fullLabel: 'Single Showcase',
    defaultSlot: { template: 't2', type: 'cover' },
    fallbackZoom: 0.74
  },
  {
    id: 'template3',
    icon: HelpCircle,
    shortLabel: 'Q & A',
    fullLabel: 'Q & A',
    defaultSlot: { template: 't3', type: 'logo' },
    fallbackZoom: 0.74
  },
  {
    id: 'template4',
    icon: Cpu,
    shortLabel: 'Specs PC',
    fullLabel: 'Specs PC',
    defaultSlot: { template: 't4', type: 'logo' },
    fallbackZoom: 0.74
  },
  {
    id: 'template5',
    icon: Camera,
    shortLabel: 'Galeri',
    fullLabel: 'Galeri',
    defaultSlot: { template: 't5', type: 'screenshot', index: 0 },
    fallbackZoom: 0.74
  }
];

export default function AppHeader({
  activeTemplate,
  setActiveTemplate,
  setSelectedSlot,
  setZoom,
  getTemplateFitZoom,
  setActiveSidebarTab,
  posterTheme,
  setPosterTheme,
  showToast,
  activePrimaryDerived,
  onResetTemplate,
  onDownloadPoster,
  onDownloadPosterUnder2MB,
  isExporting,
  exportingMode
}) {
  const selectTemplate = (templateId, defaultSlot, fallbackZoom) => {
    setActiveTemplate(templateId);
    setSelectedSlot(defaultSlot);
    setZoom(getTemplateFitZoom ? getTemplateFitZoom(templateId) : fallbackZoom);
  };

  return (
    <header className="min-h-[4rem] xl:h-16 border-b border-slate-800/80 bg-slate-900/95 backdrop-blur-md px-4 lg:px-5 py-2 xl:py-0 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-3 gap-y-2 sticky top-0 z-40">
      {/* Brand / Logo */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-200/20 to-amber-500/10 border border-amber-400/30 flex items-center justify-center shadow-sm shrink-0">
          <Gamepad2 className="w-5 h-5 text-amber-300" />
        </div>
        <div className="leading-tight">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <h1 className="font-display font-bold text-sm sm:text-[15px] text-slate-100 tracking-tight">
              JAGO STUDIO
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-400/10 text-amber-300 border border-amber-400/25 whitespace-nowrap">
              PRO
            </span>
          </div>
          <p className="text-[11px] text-slate-400 hidden 2xl:block whitespace-nowrap">
            Poster & Banner Studio
          </p>
        </div>
      </div>

      {/* Template Switcher (Segmented Control) */}
      <nav
        aria-label="Template Studio"
        className="order-3 xl:order-none w-full xl:w-auto flex items-center justify-start sm:justify-center overflow-x-auto pt-2 xl:pt-0 border-t border-slate-800/70 xl:border-t-0"
      >
        <div className="inline-flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800/90 shadow-inner">
          {TEMPLATE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTemplate === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => selectTemplate(tab.id, tab.defaultSlot, tab.fallbackZoom)}
                title={tab.fullLabel}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-800 text-amber-200 border border-amber-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden 2xl:inline">{tab.fullLabel}</span>
                <span className="2xl:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-800 mx-1 shrink-0" />

          <button
            onClick={() => setActiveTemplate('video')}
            title="Video Promo Studio"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              activeTemplate === 'video'
                ? 'bg-gradient-to-r from-amber-500/25 to-yellow-500/15 text-amber-200 border border-amber-400/40 shadow-sm'
                : 'text-amber-300/80 hover:text-amber-200 border border-transparent'
            }`}
          >
            <Film className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden 2xl:inline">Video Promo</span>
            <span className="2xl:hidden">Video</span>
          </button>
        </div>
      </nav>

      {/* Actions Toolbar */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto xl:ml-0">
        {activeTemplate !== 'video' && (
          <>
            {/* Quick RGB Colors Button */}
            <button
              onClick={() => setActiveSidebarTab('presets')}
              title="Buka Kustomisasi Warna RGB Template"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-slate-200 border border-slate-700/70 text-xs font-medium transition whitespace-nowrap shrink-0"
            >
              <span
                className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                style={{
                  backgroundColor: activePrimaryDerived.hex,
                  boxShadow: `0 0 6px ${activePrimaryDerived.hex}88`
                }}
              />
              <span className="hidden 2xl:inline">Warna</span>
              <span className="hidden sm:inline">RGB</span>
            </button>

            {/* Quick Palette Mode Toggle */}
            <button
              onClick={() => {
                const next = posterTheme === 'calm' ? 'classic' : 'calm';
                setPosterTheme(next);
                showToast(
                  next === 'calm'
                    ? 'Warna Kalem: Champagne & Slate diaktifkan'
                    : 'Warna Klasik: Emas Kontras Tinggi diaktifkan'
                );
              }}
              title="Ganti Palet Warna Poster"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-slate-200 border border-slate-700/70 text-xs font-medium transition whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden 2xl:inline">
                {posterTheme === 'calm' ? 'Warna Kalem' : 'Emas Klasik'}
              </span>
              <span className="hidden md:inline 2xl:hidden">
                {posterTheme === 'calm' ? 'Kalem' : 'Klasik'}
              </span>
            </button>

            {/* Reset Button */}
            <button
              onClick={onResetTemplate}
              title="Reset ke Template Awal"
              className="p-2 rounded-xl bg-slate-800/70 hover:bg-slate-800 text-slate-300 hover:text-slate-100 border border-slate-700/70 transition shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="h-5 w-px bg-slate-800 mx-0.5 hidden sm:block shrink-0" />

            {/* Download Under 2MB Button */}
            <button
              onClick={onDownloadPosterUnder2MB}
              disabled={isExporting}
              title="Download gambar dengan ukuran terkompresi di bawah 2 MB (Cocok untuk Shopee, Tokopedia, Marketplace)"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold text-xs bg-slate-800/90 hover:bg-slate-800 text-amber-300 hover:text-amber-200 border border-amber-500/35 hover:border-amber-400/60 active:scale-95 transition shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="hidden 2xl:inline">
                {exportingMode === 'under2mb' ? 'Mengompres...' : 'Download (< 2 MB)'}
              </span>
              <span className="2xl:hidden">
                {exportingMode === 'under2mb' ? 'Kompres...' : '< 2 MB'}
              </span>
            </button>

            {/* Download HD PNG Button */}
            <button
              onClick={onDownloadPoster}
              disabled={isExporting}
              title="Download gambar kualitas maksimal (HD)"
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl font-semibold text-xs bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 text-slate-950 hover:brightness-105 active:scale-95 transition shadow-[0_4px_16px_rgba(217,119,6,0.22)] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{exportingMode === 'hd' ? 'Ekspor HD...' : 'Download HD'}</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
