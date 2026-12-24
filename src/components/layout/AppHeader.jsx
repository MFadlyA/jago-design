import React from 'react';
import {
  Gamepad2,
  Layers,
  HelpCircle,
  Cpu,
  MonitorPlay,
  Camera,
  Film,
  Palette,
  RotateCcw,
  Download,
  Shield,
  LogOut
} from 'lucide-react';
import LogoDownloadButton from './LogoDownloadButton';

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
    fullLabel: 'Showcase',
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
    id: 'psInfo',
    icon: MonitorPlay,
    shortLabel: 'Info PS',
    fullLabel: 'Info PlayStation',
    defaultSlot: { template: 'psInfo', type: 'cover' },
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
  isBundleShowcase,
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
  exportingMode,
  currentProfile,
  isAdmin,
  onLogout
}) {
  const selectTemplate = (templateId, defaultSlot, fallbackZoom) => {
    setActiveTemplate(templateId);
    setSelectedSlot(templateId === 'template2' && isBundleShowcase
      ? { template: 't2', type: 'bundleCover', index: 0 }
      : defaultSlot);
    setZoom(getTemplateFitZoom ? getTemplateFitZoom(templateId) : fallbackZoom);
    if (templateId === 'psInfo') setActiveSidebarTab('texts');
  };

  const isPosterMode = activeTemplate !== 'video' && activeTemplate !== 'admin';

  return (
    <header className="min-h-[3.5rem] xl:h-14 border-b border-white/[0.08] bg-[#111113]/95 backdrop-blur-md px-4 lg:px-5 py-2 xl:py-0 flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-3 gap-y-2 sticky top-0 z-40">
      {/* Brand Mark */}
      <div className="relative flex items-center gap-2.5 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[#1a1a1e] border border-white/[0.1] flex items-center justify-center shrink-0">
          <Gamepad2 className="w-4 h-4 text-[#e5b85b]" />
        </div>
        <div className="leading-none whitespace-nowrap">
          <h1 className="font-display font-semibold text-sm text-zinc-100 tracking-tight">
            Jago Studio
          </h1>
          <p className="text-[11px] text-zinc-500 hidden 2xl:block mt-0.5">
            {currentProfile ? `@${currentProfile.username}` : 'Poster & Video Editor'}
          </p>
        </div>
        <LogoDownloadButton showToast={showToast} />
      </div>

      {/* Template Switcher */}
      <nav
        aria-label="Template Studio"
        className="order-3 xl:order-none w-full xl:w-auto flex items-center justify-start sm:justify-center overflow-x-auto pt-2 xl:pt-0 border-t border-white/[0.07] xl:border-t-0"
      >
        <div className="inline-flex items-center bg-[#0b0b0d] p-0.5 rounded-lg border border-white/[0.08]">
          {TEMPLATE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTemplate === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTemplate(tab.id, tab.defaultSlot, tab.fallbackZoom)}
                title={tab.fullLabel}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#202024] text-zinc-50 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
                <span className="hidden 2xl:inline">{tab.fullLabel}</span>
                <span className="2xl:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}

          <div className="h-4 w-px bg-white/[0.08] mx-1 shrink-0" />

          <button
            type="button"
            onClick={() => setActiveTemplate('video')}
            title="Video Promo Studio"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTemplate === 'video'
                ? 'bg-[#202024] text-zinc-50 shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Film className={`w-3.5 h-3.5 shrink-0 ${activeTemplate === 'video' ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
            <span className="hidden 2xl:inline">Video Promo</span>
            <span className="2xl:hidden">Video</span>
          </button>

          {isAdmin && (
            <>
              <div className="h-4 w-px bg-white/[0.08] mx-1 shrink-0" />
              <button
                type="button"
                onClick={() => setActiveTemplate('admin')}
                title="Admin Dashboard — Member & Role Management"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTemplate === 'admin'
                    ? 'bg-[#202024] text-zinc-50 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Shield className={`w-3.5 h-3.5 shrink-0 ${activeTemplate === 'admin' ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
                <span>Admin</span>
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Actions Toolbar */}
      <div className="flex items-center gap-1.5 shrink-0 ml-auto xl:ml-0">
        {isPosterMode && (
          <>
            {/* Quick RGB Colors */}
            <button
              type="button"
              onClick={() => setActiveSidebarTab('presets')}
              title="Kustomisasi warna template"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#18181b] hover:bg-[#222226] text-zinc-300 hover:text-zinc-100 border border-white/[0.08] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span
                className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                style={{ backgroundColor: activePrimaryDerived.hex }}
              />
              <span className="hidden 2xl:inline">Warna</span>
              <span className="hidden sm:inline">RGB</span>
            </button>

            {/* Palette Mode Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = posterTheme === 'calm' ? 'classic' : 'calm';
                setPosterTheme(next);
                showToast(
                  next === 'calm'
                    ? 'Palet Champagne Kalem diaktifkan'
                    : 'Palet Emas Klasik diaktifkan'
                );
              }}
              title="Ganti palet warna poster"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#18181b] hover:bg-[#222226] text-zinc-300 hover:text-zinc-100 border border-white/[0.08] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Palette className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="hidden 2xl:inline">
                {posterTheme === 'calm' ? 'Champagne' : 'Klasik'}
              </span>
              <span className="hidden md:inline 2xl:hidden">
                {posterTheme === 'calm' ? 'Kalem' : 'Klasik'}
              </span>
            </button>

            {/* Reset Template */}
            <button
              type="button"
              onClick={onResetTemplate}
              title="Kembalikan template ke pengaturan awal"
              className="p-1.5 rounded-lg bg-[#18181b] hover:bg-[#222226] text-zinc-400 hover:text-zinc-100 border border-white/[0.08] transition-colors shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="h-4 w-px bg-white/[0.1] mx-0.5 hidden sm:block shrink-0" />

            {/* Download Under 2MB */}
            <button
              type="button"
              onClick={onDownloadPosterUnder2MB}
              disabled={isExporting}
              title="Unduh gambar terkompresi di bawah 2 MB (cocok untuk marketplace)"
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg font-medium text-xs bg-[#18181b] hover:bg-[#222226] text-zinc-100 border border-white/[0.12] hover:border-white/[0.2] active:scale-[0.98] transition disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span className="hidden 2xl:inline">
                {exportingMode === 'under2mb' ? 'Mengompres...' : 'Unduh < 2 MB'}
              </span>
              <span className="2xl:hidden">
                {exportingMode === 'under2mb' ? 'Kompres...' : '< 2 MB'}
              </span>
            </button>

            {/* Primary Export: Download HD */}
            <button
              type="button"
              onClick={onDownloadPoster}
              disabled={isExporting}
              title="Unduh gambar PNG kualitas maksimal (HD)"
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg font-semibold text-xs bg-[#e5b85b] hover:bg-[#ecc470] text-zinc-950 active:scale-[0.98] transition disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{exportingMode === 'hd' ? 'Mengekspor...' : 'Download HD'}</span>
            </button>
          </>
        )}

        {/* Account Logout */}
        {currentProfile && onLogout && (
          <>
            <div className="h-4 w-px bg-white/[0.1] mx-0.5 shrink-0" />
            <button
              type="button"
              onClick={onLogout}
              title={`Keluar dari akun @${currentProfile.username} (${currentProfile.full_name})`}
              className="flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-[#18181b] hover:bg-red-500/15 text-zinc-400 hover:text-red-300 border border-white/[0.08] hover:border-red-500/30 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              {!isPosterMode && <span>Keluar</span>}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
