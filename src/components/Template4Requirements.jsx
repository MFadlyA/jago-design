import React, { useLayoutEffect, useRef } from 'react';
import {
  NvidiaRtxBadge,
  AmdRyzenBadge,
  IntelBadge,
  RogBadge
} from './HardwareLogos';
import { Cpu, Monitor, ShieldCheck } from 'lucide-react';
import { getDerivedColors, rgbToHex } from '../utils/colorUtils';

const SPEC_FIELDS = [
  { key: 'os', label: 'OS:' },
  { key: 'processor', label: 'PROSESOR / CPU:' },
  { key: 'memory', label: 'MEMORI / RAM:' },
  { key: 'graphics', label: 'GRAFIS / GPU:' },
  { key: 'directx', label: 'DIRECTX:' },
  { key: 'network', label: 'JARINGAN:' },
  { key: 'storage', label: 'PENYIMPANAN:', fullSpanInGrid: true }
];

const T4_RATIO_CONFIG = {
  '1:1': {
    size: 'w-[960px] h-[960px]',
    luxuryPad: 'p-8',
    retroPad: 'p-7',
    retroInnerPad: 'p-5',
    viewBox: '0 0 960 960',
    headerSpace: 'space-y-4',
    logoScale: '',
    ribbonScale: '',
    plaquePad: 'px-8 py-2',
    plaqueInnerPad: 'px-6 py-1.5',
    titleTextClass: 'text-[28px]',
    retroTitleTextClass: 'text-[20px]',
    subTitleClass: 'text-[12px] mt-1',
    hwStripClass: 'gap-3 px-4 py-2.5',
    hwScale: '',
    panelsWrapClass: 'grid-cols-2 gap-5 my-3',
    panelPad: 'p-5',
    panelTitleClass: 'text-[20px]',
    retroPanelTitleClass: 'text-[15px]',
    specListClass: 'space-y-3.5 my-auto text-[13.5px] leading-snug',
    isSpecGrid: false,
    footerClass: 'py-2 px-4 text-xs'
  },
  '3:4': {
    size: 'w-[900px] h-[1200px]',
    luxuryPad: 'p-9',
    retroPad: 'p-7',
    retroInnerPad: 'p-5',
    viewBox: '0 0 900 1200',
    headerSpace: 'space-y-4',
    logoScale: '',
    ribbonScale: '',
    plaquePad: 'px-8 py-2',
    plaqueInnerPad: 'px-6 py-1.5',
    titleTextClass: 'text-[28px]',
    retroTitleTextClass: 'text-[20px]',
    subTitleClass: 'text-[12px] mt-1',
    hwStripClass: 'gap-3 px-4 py-2.5',
    hwScale: '',
    panelsWrapClass: 'grid-cols-2 gap-5 my-4',
    panelPad: 'p-6',
    panelTitleClass: 'text-[20px]',
    retroPanelTitleClass: 'text-[15px]',
    specListClass: 'space-y-5 my-auto text-[15px] leading-snug',
    isSpecGrid: false,
    footerClass: 'py-2.5 px-5 text-xs'
  },
  '16:9': {
    size: 'w-[1280px] h-[720px]',
    luxuryPad: 'px-7 py-4',
    retroPad: 'p-4',
    retroInnerPad: 'p-3.5',
    viewBox: '0 0 1280 720',
    headerSpace: 'space-y-2',
    logoScale: 'scale-[0.82] origin-top-left',
    ribbonScale: 'scale-[0.82] origin-top-right',
    plaquePad: 'px-6 py-1',
    plaqueInnerPad: 'px-6 py-1',
    titleTextClass: 'text-[24px]',
    retroTitleTextClass: 'text-[18px]',
    subTitleClass: 'text-[11px] mt-0.5',
    hwStripClass: 'gap-3 px-4 py-1.5',
    hwScale: 'scale-[0.92]',
    panelsWrapClass: 'grid-cols-2 gap-4 my-2',
    panelPad: 'p-4',
    panelTitleClass: 'text-[18px]',
    retroPanelTitleClass: 'text-[14px]',
    specListClass: 'grid grid-cols-2 gap-x-4 gap-y-2.5 my-auto text-[12px] leading-snug',
    isSpecGrid: true,
    footerClass: 'py-1.5 px-4 text-[11px]'
  },
  '2:1': {
    size: 'w-[1400px] h-[700px]',
    luxuryPad: 'px-8 py-4',
    retroPad: 'p-4',
    retroInnerPad: 'p-3.5',
    viewBox: '0 0 1400 700',
    headerSpace: 'space-y-1.5',
    logoScale: 'scale-[0.80] origin-top-left',
    ribbonScale: 'scale-[0.80] origin-top-right',
    plaquePad: 'px-6 py-1',
    plaqueInnerPad: 'px-6 py-1',
    titleTextClass: 'text-[23px]',
    retroTitleTextClass: 'text-[17px]',
    subTitleClass: 'text-[10.5px] mt-0.5',
    hwStripClass: 'gap-4 px-5 py-1.5',
    hwScale: 'scale-[0.90]',
    panelsWrapClass: 'grid-cols-2 gap-5 my-2',
    panelPad: 'p-4',
    panelTitleClass: 'text-[18px]',
    retroPanelTitleClass: 'text-[14px]',
    specListClass: 'grid grid-cols-2 gap-x-5 gap-y-2 my-auto text-[12.5px] leading-snug',
    isSpecGrid: true,
    footerClass: 'py-1.5 px-4 text-[11px]'
  }
};

function preserveSingleLineTitle(title) {
  // The exporter freezes the plaque width. A fallback font must not add a line
  // to a title that fit when the preview was laid out.
  title.style.whiteSpace = '';
  const text = title.ownerDocument.createRange();
  text.selectNodeContents(title);
  if (text.getClientRects().length === 1) title.style.whiteSpace = 'nowrap';
}

function SpecPanel({
  type,
  specData,
  accentHex,
  accentRgb,
  iconType,
  estimateText,
  isRetro,
  cfg,
  onUpdateField
}) {
  const IconComp = iconType === 'cpu' ? Cpu : Monitor;

  return (
    <div
      className={`rounded-2xl ${cfg.panelPad} flex flex-col justify-between relative overflow-hidden transition ${
        isRetro
          ? 'bg-slate-950/85 border-[3px] border-slate-950 text-white shadow-xl'
          : 'bg-[#0c111e]/90 border backdrop-blur-md shadow-[0_15px_35px_rgba(0,0,0,0.85)]'
      }`}
      style={isRetro ? {} : { borderColor: `${accentHex}4d` }}
    >
      {/* Top Accent Stripe */}
      <div
        className="w-full h-1 absolute top-0 left-0"
        style={{
          background: `linear-gradient(to right, ${accentHex}, rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.4), transparent)`
        }}
      />

      {/* Panel Title */}
      <div
        className="flex items-center gap-2.5 pb-2.5 border-b"
        style={{ borderColor: `${accentHex}33` }}
      >
        <IconComp className="w-6 h-6 shrink-0" style={{ color: accentHex }} />
        <h2
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onUpdateField(type, 'title', e.currentTarget.textContent)}
          style={{ color: accentHex }}
          className={`font-black ${cfg.panelTitleClass} tracking-wide uppercase outline-none cursor-text leading-tight ${
            isRetro
              ? `font-pixel ${cfg.retroPanelTitleClass} pixel-text-shadow`
              : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]'
          }`}
        >
          {specData.title}
        </h2>
      </div>

      {/* Specs List */}
      <div className={cfg.specListClass}>
        {SPEC_FIELDS.map((field) => (
          <div
            key={field.key}
            className={cfg.isSpecGrid && field.fullSpanInGrid ? 'col-span-2' : ''}
          >
            <span
              style={{ color: accentHex }}
              className={`font-black tracking-wide block ${isRetro ? '' : 'text-xs'}`}
            >
              {field.label}
            </span>
            <span
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => onUpdateField(type, field.key, e.currentTarget.textContent)}
              className="font-medium text-slate-100 outline-none cursor-text block mt-0.5"
            >
              {specData[field.key]}
            </span>
          </div>
        ))}
      </div>

      <div
        className="pt-2 border-t text-[11px] font-bold uppercase tracking-wider"
        style={{ borderColor: `${accentHex}33`, color: accentHex }}
      >
        {estimateText}
      </div>
    </div>
  );
}

export default function Template4Requirements({
  t4Data,
  setT4Data,
  showParticles,
  posterRef,
  triggerSlotUpload,
  setSelectedSlot,
  JagoGamesCrestLogo,
  ReadyStockRibbon
}) {
  const isRetro = t4Data.themeStyle === 'retroStripes';
  const ratio = t4Data?.aspectRatio || '1:1';
  const cfg = T4_RATIO_CONFIG[ratio] || T4_RATIO_CONFIG['1:1'];
  const titleRef = useRef(null);

  useLayoutEffect(() => {
    const title = titleRef.current;
    let active = true;
    preserveSingleLineTitle(title);
    title.ownerDocument.fonts?.ready.then(() => {
      if (active) preserveSingleLineTitle(title);
    });
    return () => { active = false; };
  }, [t4Data.gameTitle, isRetro, ratio]);

  const primaryDerived = getDerivedColors(t4Data.colors?.primary || { r: 223, g: 189, b: 112 });
  const minSpecRgb = t4Data.colors?.minSpec || { r: 6, g: 182, b: 212 };
  const minSpecHex = rgbToHex(minSpecRgb.r, minSpecRgb.g, minSpecRgb.b);
  const recSpecRgb = t4Data.colors?.recSpec || { r: 245, g: 158, b: 11 };
  const recSpecHex = rgbToHex(recSpecRgb.r, recSpecRgb.g, recSpecRgb.b);
  const bgRgb = t4Data.colors?.background || { r: 9, g: 13, b: 22 };
  const bgHex = rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);

  const updateSpec = (type, key, value) => {
    setT4Data({
      ...t4Data,
      [type]: {
        ...t4Data[type],
        [key]: value
      }
    });
  };

  return (
    <div
      ref={posterRef}
      style={isRetro ? {} : { backgroundColor: bgHex }}
      className={`${cfg.size} relative overflow-hidden select-none flex flex-col justify-between ${
        isRetro
          ? `bg-diagonal-retro-stripes ${cfg.retroPad}`
          : cfg.luxuryPad
      }`}
    >
      {/* Custom Background Overlay */}
      {t4Data.customBgOverlay && (
        <img
          src={t4Data.customBgOverlay}
          alt="Custom Background"
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 pointer-events-none"
          style={{
            transform: `scale(${t4Data.bgZoom ?? 1}) translate(${t4Data.bgX ?? 0}px, ${t4Data.bgY ?? 0}px)`,
            transformOrigin: 'center center'
          }}
        />
      )}

      {/* LUXURY BACKGROUND DECORATIONS */}
      {!isRetro && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <div
            className="absolute top-0 left-0 w-full h-[380px] brushed-metal-panel opacity-40"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)'
            }}
          />

          <div
            className="absolute top-[220px] left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full blur-3xl opacity-35"
            style={{
              background: `radial-gradient(circle, ${primaryDerived.glow} 0%, transparent 70%)`
            }}
          />

          <svg viewBox={cfg.viewBox} className="w-full h-full absolute inset-0 opacity-40">
            <line x1="2%" y1="200" x2="31%" y2="200" stroke={primaryDerived.base} strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="69%" y1="200" x2="98%" y2="200" stroke={primaryDerived.base} strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="50%" y1="200" x2="50%" y2="92%" stroke={primaryDerived.base} strokeWidth="1" strokeDasharray="4 4" opacity="0.4" />
          </svg>

          {showParticles && (
            <>
              <div
                className="absolute top-[180px] left-[60px] w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]"
                style={{ color: recSpecHex, backgroundColor: recSpecHex }}
              />
              <div
                className="absolute top-[220px] right-[65px] w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]"
                style={{ color: minSpecHex, backgroundColor: minSpecHex }}
              />
              <div
                className="absolute bottom-[160px] left-[70px] w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: primaryDerived.base }}
              />
            </>
          )}
        </div>
      )}

      {/* RETRO INNER FRAME WRAPPER */}
      <div
        className={`w-full h-full flex flex-col justify-between relative z-10 ${
          isRetro
            ? `border-[4.5px] border-slate-950 bg-transparent ${cfg.retroInnerPad}`
            : ''
        }`}
      >
        {/* ROW 1: HEADER & HARDWARE LOGOS */}
        <div className={cfg.headerSpace}>
          <div className="flex items-center justify-between">
            <div className={cfg.logoScale}>
              <JagoGamesCrestLogo
                brandName={t4Data.brandName}
                customLogo={t4Data.logoCustom}
                logoZoom={t4Data.logoZoom}
                logoX={t4Data.logoX}
                logoY={t4Data.logoY}
                logoFit={t4Data.logoFit || 'contain'}
                primaryDerived={primaryDerived}
                onClick={() => {
                  if (setSelectedSlot) setSelectedSlot({ template: 't4', type: 'logo' });
                  triggerSlotUpload({ template: 't4', type: 'logo' });
                }}
                variant={isRetro ? 'square-box' : 'circle'}
              />
            </div>

            {/* Game Title Plaque */}
            <div className="flex min-w-0 flex-col items-center">
              <div
                className={`${cfg.plaquePad} max-w-full rounded-xl text-center shadow-lg transition ${
                  isRetro
                    ? 'bg-slate-950 text-amber-300 border-2 border-slate-900'
                    : 'gold-metallic-rim p-[2px]'
                }`}
              >
                <div
                  className={`${isRetro ? '' : `bg-slate-950/95 ${cfg.plaqueInnerPad} rounded-[10px] border`}`}
                  style={isRetro ? {} : { borderColor: `${primaryDerived.base}55` }}
                >
                  <span
                    ref={titleRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(event) => preserveSingleLineTitle(event.currentTarget)}
                    onBlur={(e) =>
                      setT4Data({ ...t4Data, gameTitle: e.currentTarget.textContent })
                    }
                    className={`font-luxury font-black ${cfg.titleTextClass} [overflow-wrap:anywhere] tracking-[0.08em] uppercase outline-none cursor-text ${
                      isRetro ? `text-amber-300 font-pixel ${cfg.retroTitleTextClass}` : 'gold-3d-heading'
                    }`}
                  >
                    {t4Data.gameTitle}
                  </span>
                </div>
              </div>
              <span
                style={isRetro ? {} : { color: primaryDerived.light }}
                className={`${cfg.subTitleClass} font-bold tracking-[0.2em] uppercase ${isRetro ? 'text-slate-950 font-mono' : ''}`}
              >
                SYSTEM REQUIREMENTS SPECIFICATION
              </span>
            </div>

            <div className={cfg.ribbonScale}>
              <ReadyStockRibbon
                line1={t4Data.ribbonLine1}
                line2={t4Data.ribbonLine2}
                primaryDerived={primaryDerived}
                onEditLine1={(value) => setT4Data((data) => ({ ...data, ribbonLine1: value }))}
                onEditLine2={(value) => setT4Data((data) => ({ ...data, ribbonLine2: value }))}
              />
            </div>
          </div>

          {/* HARDWARE LOGOS STRIP */}
          <div
            className={`flex items-center justify-between ${cfg.hwStripClass} rounded-xl border ${
              isRetro
                ? 'bg-slate-950/90 border-slate-950 shadow-md'
                : 'bg-slate-950/80 shadow-xl backdrop-blur-sm'
            }`}
            style={isRetro ? {} : { borderColor: `${primaryDerived.base}44` }}
          >
            {t4Data.hardwareLogos.nvidia && <NvidiaRtxBadge className={`flex-1 justify-center ${cfg.hwScale}`} />}
            {t4Data.hardwareLogos.ryzen && <AmdRyzenBadge className={`flex-1 justify-center ${cfg.hwScale}`} />}
            {t4Data.hardwareLogos.intel && <IntelBadge className={`flex-1 justify-center ${cfg.hwScale}`} />}
            {t4Data.hardwareLogos.rog && <RogBadge className={`flex-1 justify-center ${cfg.hwScale}`} />}
          </div>
        </div>

        {/* ROW 2: DUAL REQUIREMENTS PANELS (MINIMUM & RECOMMENDED) */}
        <div className={`flex-1 grid ${cfg.panelsWrapClass} items-stretch`}>
          <SpecPanel
            type="minimum"
            specData={t4Data.minimum}
            accentHex={minSpecHex}
            accentRgb={minSpecRgb}
            iconType="cpu"
            estimateText="ESTIMASI: 1080P 30 FPS • LOW-MEDIUM SETTINGS"
            isRetro={isRetro}
            cfg={cfg}
            onUpdateField={updateSpec}
          />
          <SpecPanel
            type="recommended"
            specData={t4Data.recommended}
            accentHex={recSpecHex}
            accentRgb={recSpecRgb}
            iconType="monitor"
            estimateText="ESTIMASI: 1080P 60+ FPS • HIGH-ULTRA SETTINGS"
            isRetro={isRetro}
            cfg={cfg}
            onUpdateField={updateSpec}
          />
        </div>

        {/* ROW 3: FOOTER NOTE */}
        <div
          className={`${cfg.footerClass} rounded-xl flex items-center justify-between ${
            isRetro
              ? 'bg-slate-950/90 text-amber-300 border border-slate-900 font-mono'
              : 'bg-slate-950/80 border border-amber-500/25 text-slate-300'
          }`}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) =>
                setT4Data({ ...t4Data, footerNote: e.currentTarget.textContent })
              }
              className="font-semibold tracking-wide outline-none cursor-text uppercase"
            >
              {t4Data.footerNote}
            </span>
          </div>

          <span className="font-bold text-amber-300/90 tracking-widest uppercase">
            JAGO GAMES TESTED
          </span>
        </div>
      </div>
    </div>
  );
}
