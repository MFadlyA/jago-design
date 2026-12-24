import React from 'react';
import { Upload } from 'lucide-react';
import TemplateColorControls from '../TemplateColorControls';
import { TemplateThemeStyleSelector } from '../SidebarTemplatesControls';
import { INITIAL_PS_INFO } from '../../constants/psInfo';

export default function SidebarPresetsTab({
  activeTemplate,
  colors,
  onChangeColors,
  onResetColors,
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
  setPsInfoData,
  posterTheme,
  setPosterTheme,
  showParticles,
  setShowParticles,
  triggerSlotUpload,
  showToast
}) {
  const hasCustomBg = activeTemplate === 'psInfo' ? psInfoData.backdrop.image : (
    t1Data.customBgOverlay ||
    t2Data.customBgOverlay ||
    t3Data.customBgOverlay ||
    t4Data.customBgOverlay ||
    t5Data.customBgOverlay
  );

  const handleUploadBg = () => {
    if (activeTemplate === 'psInfo') {
      triggerSlotUpload({ template: 'psInfo', type: 'backdrop' });
      return;
    }
    let t = 't1';
    if (activeTemplate === 'template2') t = 't2';
    else if (activeTemplate === 'template3') t = 't3';
    else if (activeTemplate === 'template4') t = 't4';
    else if (activeTemplate === 'template5') t = 't5';
    triggerSlotUpload({ template: t, type: 'bgOverlay' });
  };

  const handleClearBg = () => {
    if (activeTemplate === 'template1') setT1Data({ ...t1Data, customBgOverlay: null });
    else if (activeTemplate === 'template2') setT2Data({ ...t2Data, customBgOverlay: null });
    else if (activeTemplate === 'template3') setT3Data({ ...t3Data, customBgOverlay: null });
    else if (activeTemplate === 'template4') setT4Data({ ...t4Data, customBgOverlay: null });
    else if (activeTemplate === 'template5') setT5Data({ ...t5Data, customBgOverlay: null });
    else if (activeTemplate === 'psInfo') setPsInfoData((current) => ({ ...current, backdrop: INITIAL_PS_INFO.backdrop }));
    showToast('Background kustom dihapus');
  };

  return (
    <div className="space-y-5">
      {/* 1. Kustomisasi Warna Template (RGB) */}
      <TemplateColorControls
        activeTemplate={activeTemplate}
        colors={colors}
        onChangeColors={onChangeColors}
        onResetColors={onResetColors}
        showToast={showToast}
      />

      {/* 2. Specific Template Style Selector (T3/T4/T5) */}
      <TemplateThemeStyleSelector
        activeTemplate={activeTemplate}
        t3Data={t3Data}
        setT3Data={setT3Data}
        t4Data={t4Data}
        setT4Data={setT4Data}
        t5Data={t5Data}
        setT5Data={setT5Data}
        showToast={showToast}
      />

      {/* 3. Theme Palette Switcher */}
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Intensitas Emas Poster
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setPosterTheme('calm')}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              posterTheme === 'calm'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Champagne Kalem</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
              Lembut dan tidak menyilaukan
            </p>
          </button>

          <button
            type="button"
            onClick={() => setPosterTheme('classic')}
            className={`p-2.5 rounded-lg border text-left transition-colors ${
              posterTheme === 'classic'
                ? 'bg-[#e5b85b]/10 border-[#e5b85b]/45 text-zinc-100'
                : 'bg-[#161619] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="text-xs font-medium">Emas Klasik</div>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
              Kontras tinggi gaya asli
            </p>
          </button>
        </div>
      </section>

      {/* 4. Background Custom Upload */}
      <section className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          Latar Belakang Kustom
        </h3>
        <p className="text-[11px] text-zinc-500 leading-relaxed">
          Ganti tekstur latar belakang bawaan dengan gambar pilihan Anda.
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={handleUploadBg}
            className="flex-1 py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-200 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Upload Gambar Latar
          </button>
          {hasCustomBg && (
            <button
              type="button"
              onClick={handleClearBg}
              className="px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 text-xs font-medium transition-colors"
            >
              Hapus
            </button>
          )}
        </div>
      </section>

      {/* 5. Particle Toggle */}
      <section className="pt-4 border-t border-white/[0.07]">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <span className="text-xs font-medium text-zinc-200 block">
              Efek Atmosfer &amp; Partikel
            </span>
            <span className="text-[11px] text-zinc-500">
              Kabut lembut dan titik cahaya pada kanvas
            </span>
          </div>
          <input
            type="checkbox"
            checked={showParticles}
            onChange={(e) => setShowParticles(e.target.checked)}
            className="accent-[#e5b85b] w-4 h-4 rounded cursor-pointer"
          />
        </label>
      </section>
    </div>
  );
}
