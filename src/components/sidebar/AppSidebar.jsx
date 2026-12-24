import React from 'react';
import {
  Image as ImageIcon,
  Type,
  SlidersHorizontal
} from 'lucide-react';

import PhotoAdjustmentBox from '../common/PhotoAdjustmentBox';
import SaveTextButton from '../common/SaveTextButton';
import {
  Template1ImagesControls,
  Template1TextsControls
} from './Template1Controls';
import {
  Template2ImagesControls,
  Template2TextsControls
} from './Template2Controls';
import {
  Template3ImagesControls,
  Template3TextsControls,
  Template4ImagesControls,
  Template4TextsControls,
  Template5ImagesControls,
  Template5TextsControls
} from '../SidebarTemplatesControls';
import SidebarPresetsTab from './SidebarPresetsTab';
import { PsInfoImagesControls, PsInfoTextsControls } from './PsInfoControls';

const TEMPLATE_META = {
  template1: { name: 'Katalog 4 Game', hint: 'Atur rasio, cover game, dan teks katalog' },
  template3: { name: 'Q & A Info', hint: 'Kelola daftar pertanyaan dan informasi garansi' },
  template4: { name: 'Spesifikasi PC', hint: 'Atur spek minimum dan rekomendasi game' },
  psInfo: { name: 'Info PlayStation', hint: 'Atur kompatibilitas konsol dan detail pembelian game' },
  template5: { name: 'Gameplay Galeri', hint: 'Tampilkan empat screenshot gameplay' }
};

const SHOWCASE_META = {
  template2: { name: 'Single Showcase', hint: 'Highlight satu game utama dan fitur unggulan' },
  showcaseBundle: { name: 'Bundle Showcase', hint: 'Susun paket berisi 2–10 game' },
  showcasePs: { name: 'PS Showcase', hint: 'Tampilkan satu game PlayStation' }
};

export default function AppSidebar({
  activeSidebarTab,
  setActiveSidebarTab,
  activeTemplate,
  selectedSlot,
  setSelectedSlot,
  activeAdjustments,
  triggerSlotUpload,
  showToast,
  onSaveText,
  textLoadError,
  t1Data,
  setT1Data,
  t2Data,
  setT2Data,
  showcaseMode,
  onSelectShowcaseMode,
  t3Data,
  setT3Data,
  t4Data,
  setT4Data,
  t5Data,
  setT5Data,
  psInfoData,
  setPsInfoData,
  getActiveTemplateColors,
  handleUpdateActiveTemplateColors,
  handleResetActiveTemplateColors,
  posterTheme,
  setPosterTheme,
  showParticles,
  setShowParticles
}) {
  const isBundle = activeTemplate === 'template2' && showcaseMode === 'showcaseBundle';
  const meta = activeTemplate === 'template2'
    ? SHOWCASE_META[showcaseMode]
    : TEMPLATE_META[activeTemplate] || TEMPLATE_META.template1;

  return (
    <aside className="w-full lg:w-[360px] bg-[#111113] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col h-auto lg:h-[calc(100vh-3.5rem)] shrink-0 select-none">
      {/* Sidebar Header & Tabs */}
      <div className="px-4 pt-3.5 pb-3 border-b border-white/[0.08] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-semibold text-zinc-100 tracking-tight">
              {meta.name}
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5 leading-snug">
              {meta.hint}
            </p>
          </div>
          <SaveTextButton onSave={onSaveText} disabled={textLoadError} showToast={showToast} />
        </div>

        {activeTemplate === 'template2' && (
          <div role="group" aria-label="Mode Showcase" className="grid grid-cols-3 gap-1">
            {Object.entries(SHOWCASE_META).map(([mode, { name }]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={showcaseMode === mode}
                onClick={() => onSelectShowcaseMode(mode)}
                className="rounded-md border border-white/[0.08] px-2 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100 aria-pressed:border-[#e5b85b]/45 aria-pressed:bg-[#e5b85b]/10 aria-pressed:text-[#f2d089]"
              >
                {name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-1 bg-[#0a0a0c] p-0.5 rounded-lg border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setActiveSidebarTab('images')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeSidebarTab === 'images'
                ? 'bg-[#202024] text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <ImageIcon className={`w-3.5 h-3.5 ${activeSidebarTab === 'images' ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
            <span>Foto</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSidebarTab('texts')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeSidebarTab === 'texts'
                ? 'bg-[#202024] text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Type className={`w-3.5 h-3.5 ${activeSidebarTab === 'texts' ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
            <span>Teks</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSidebarTab('presets')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeSidebarTab === 'presets'
                ? 'bg-[#202024] text-zinc-50'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <SlidersHorizontal className={`w-3.5 h-3.5 ${activeSidebarTab === 'presets' ? 'text-[#e5b85b]' : 'text-zinc-500'}`} />
            <span>Warna</span>
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* TAB 1: IMAGE SLOTS */}
        {activeSidebarTab === 'images' && (
          <>
            {activeTemplate === 'template1' ? (
              <Template1ImagesControls
                t1Data={t1Data}
                setT1Data={setT1Data}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
                triggerSlotUpload={triggerSlotUpload}
                showToast={showToast}
              />
            ) : activeTemplate === 'template2' ? (
              <Template2ImagesControls
                t2Data={t2Data}
                setT2Data={setT2Data}
                showcaseMode={showcaseMode}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
                triggerSlotUpload={triggerSlotUpload}
                showToast={showToast}
              />
            ) : activeTemplate === 'template3' ? (
              <Template3ImagesControls
                t3Data={t3Data}
                setT3Data={setT3Data}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
                triggerSlotUpload={triggerSlotUpload}
                showToast={showToast}
              />
            ) : activeTemplate === 'template4' ? (
              <Template4ImagesControls
                t4Data={t4Data}
                setT4Data={setT4Data}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
                triggerSlotUpload={triggerSlotUpload}
                showToast={showToast}
              />
            ) : activeTemplate === 'psInfo' ? (
              <PsInfoImagesControls
                data={psInfoData}
                setData={setPsInfoData}
                triggerSlotUpload={triggerSlotUpload}
              />
            ) : (
              <Template5ImagesControls
                t5Data={t5Data}
                setT5Data={setT5Data}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
                triggerSlotUpload={triggerSlotUpload}
                showToast={showToast}
              />
            )}

            {/* Collapsible Photo Position & Zoom Inspector */}
            <PhotoAdjustmentBox
              activeTemplate={activeTemplate}
              selectedSlot={selectedSlot}
              setSelectedSlot={setSelectedSlot}
              activeAdjustments={activeAdjustments}
              triggerSlotUpload={triggerSlotUpload}
              bundleCount={isBundle ? t2Data.bundleCount : undefined}
            />
          </>
        )}

        {/* TAB 2: TEXT EDITING */}
        {activeSidebarTab === 'texts' && (
          <div className="space-y-5">
            {activeTemplate === 'template1' ? (
              <Template1TextsControls
                t1Data={t1Data}
                setT1Data={setT1Data}
              />
            ) : activeTemplate === 'template2' ? (
              <Template2TextsControls
                t2Data={t2Data}
                setT2Data={setT2Data}
                showcaseMode={showcaseMode}
              />
            ) : activeTemplate === 'template3' ? (
              <Template3TextsControls
                t3Data={t3Data}
                setT3Data={setT3Data}
                showToast={showToast}
              />
            ) : activeTemplate === 'template4' ? (
              <Template4TextsControls
                t4Data={t4Data}
                setT4Data={setT4Data}
              />
            ) : activeTemplate === 'psInfo' ? (
              <PsInfoTextsControls data={psInfoData} setData={setPsInfoData} />
            ) : (
              <Template5TextsControls
                t5Data={t5Data}
                setT5Data={setT5Data}
              />
            )}
          </div>
        )}

        {/* TAB 3: COLORS & STYLE */}
        {activeSidebarTab === 'presets' && (
          <SidebarPresetsTab
            activeTemplate={activeTemplate}
            colors={getActiveTemplateColors()}
            onChangeColors={handleUpdateActiveTemplateColors}
            onResetColors={handleResetActiveTemplateColors}
            t1Data={t1Data}
            setT1Data={setT1Data}
            t2Data={t2Data}
            setT2Data={setT2Data}
            t3Data={t3Data}
            setT3Data={setT3Data}
            t4Data={t4Data}
            setT4Data={setT4Data}
            t5Data={t5Data}
            setT5Data={setT5Data}
            psInfoData={psInfoData}
            setPsInfoData={setPsInfoData}
            posterTheme={posterTheme}
            setPosterTheme={setPosterTheme}
            showParticles={showParticles}
            setShowParticles={setShowParticles}
            triggerSlotUpload={triggerSlotUpload}
            showToast={showToast}
          />
        )}
      </div>
    </aside>
  );
}
