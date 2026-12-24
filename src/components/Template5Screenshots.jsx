import React from 'react';
import { PixelCameraIcon, RetroPixelSparkle } from './HardwareLogos';
import { Upload, Camera, Image as ImageIcon } from 'lucide-react';
import { getDerivedColors, rgbToHex } from '../utils/colorUtils';

const T5_RATIO_CONFIG = {
  '1:1': {
    size: 'w-[960px] h-[960px]',
    luxuryPad: 'p-8',
    retroPad: 'p-7',
    retroInnerPad: 'p-5',
    viewBox: '0 0 960 960',
    logoScale: '',
    ribbonScale: '',
    plaqueWrap: 'max-w-[620px] mx-3',
    plaqueOuter: 'py-2.5 px-4',
    plaqueInner: 'px-4 py-2',
    camSize: 'w-14 h-11',
    titleClass: 'text-[34px]',
    retroTitleClass: 'text-[24px]',
    gameTitleClass: 'text-[12px]',
    retroGameTitleClass: 'text-[11px]',
    gridClass: 'gap-4 my-3',
    footerClass: 'py-2 px-5 text-xs'
  },
  '3:4': {
    size: 'w-[900px] h-[1200px]',
    luxuryPad: 'p-9',
    retroPad: 'p-7',
    retroInnerPad: 'p-5',
    viewBox: '0 0 900 1200',
    logoScale: '',
    ribbonScale: '',
    plaqueWrap: 'max-w-[600px] mx-3',
    plaqueOuter: 'py-2.5 px-4',
    plaqueInner: 'px-4 py-2',
    camSize: 'w-14 h-11',
    titleClass: 'text-[34px]',
    retroTitleClass: 'text-[24px]',
    gameTitleClass: 'text-[12.5px]',
    retroGameTitleClass: 'text-[11px]',
    gridClass: 'gap-5 my-4',
    footerClass: 'py-2.5 px-5 text-xs'
  },
  '16:9': {
    size: 'w-[1280px] h-[720px]',
    luxuryPad: 'px-7 py-4',
    retroPad: 'p-4',
    retroInnerPad: 'p-3.5',
    viewBox: '0 0 1280 720',
    logoScale: 'scale-[0.82] origin-top-left',
    ribbonScale: 'scale-[0.82] origin-top-right',
    plaqueWrap: 'max-w-[740px] mx-3',
    plaqueOuter: 'py-1.5 px-3.5',
    plaqueInner: 'px-4 py-1.5',
    camSize: 'w-11 h-9',
    titleClass: 'text-[28px]',
    retroTitleClass: 'text-[20px]',
    gameTitleClass: 'text-[11px]',
    retroGameTitleClass: 'text-[10px]',
    gridClass: 'gap-3.5 my-2',
    footerClass: 'py-1.5 px-4 text-[11px]'
  },
  '2:1': {
    size: 'w-[1400px] h-[700px]',
    luxuryPad: 'px-7 py-4',
    retroPad: 'p-4',
    retroInnerPad: 'p-4',
    viewBox: '0 0 1400 700'
  }
};

function ScreenshotSlotCard({
  slot,
  idx,
  isSelected,
  isRetro,
  frameGlowHex,
  primaryDerived,
  setSelectedSlot,
  triggerSlotUpload
}) {
  return (
    <div
      key={slot.id || idx}
      onClick={() => setSelectedSlot({ template: 't5', type: 'screenshot', index: idx })}
      className={`relative group cursor-pointer rounded-xl overflow-hidden transition-all duration-200 ${
        isRetro
          ? 'border-[5px] border-white shadow-[0_8px_20px_rgba(0,0,0,0.8)]'
          : 'gold-metallic-rim p-[3px] shadow-[0_12px_28px_rgba(0,0,0,0.95)]'
      } ${isSelected ? 'ring-4 ring-amber-400 scale-[1.01]' : 'hover:scale-[1.008]'}`}
    >
      <div className="w-full h-full bg-slate-950 relative overflow-hidden flex items-center justify-center">
        {slot.image ? (
          <>
            {(slot.fit ?? 'contain') === 'contain' && (
              <img
                src={slot.image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-md opacity-35 scale-110 pointer-events-none"
              />
            )}
            <img
              src={slot.image}
              alt={slot.title || `Screenshot ${idx + 1}`}
              className={`w-full h-full relative z-10 transition-transform ${(slot.fit ?? 'contain') === 'cover' ? 'object-cover' : 'object-contain'}`}
              style={{
                transform: `scale(${slot.zoom || 1}) translate(${slot.x || 0}px, ${slot.y || 0}px)`
              }}
            />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center p-4 text-center">
            <ImageIcon className="w-10 h-10 text-slate-500 mb-2" />
            <span className="font-sans font-bold text-xs text-slate-300 uppercase tracking-wider">
              Slot Screenshot #{idx + 1}
            </span>
            <span className="text-[10px] text-slate-500 mt-1">
              Klik untuk upload foto
            </span>
          </div>
        )}

        {/* Corner Badge Label */}
        <div
          className="absolute top-2.5 left-2.5 z-20 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-md border text-[10px] font-bold tracking-wider uppercase pointer-events-none"
          style={{
            borderColor: `${frameGlowHex}55`,
            color: primaryDerived.light
          }}
        >
          #{idx + 1} {slot.title}
        </div>

        {/* Hover Upload Overlay */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            triggerSlotUpload({ template: 't5', type: 'screenshot', index: idx });
          }}
          className="absolute inset-0 z-30 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition backdrop-blur-[2px]"
        >
          <Upload className="w-8 h-8 text-amber-300 mb-1.5" />
          <span className="text-xs font-bold text-slate-100 bg-slate-900/90 px-3 py-1 rounded-full border border-amber-400/50">
            Ganti Foto #{idx + 1}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Template5Screenshots({
  t5Data,
  setT5Data,
  showParticles,
  posterRef,
  triggerSlotUpload,
  selectedSlot,
  setSelectedSlot,
  JagoGamesCrestLogo,
  ReadyStockRibbon
}) {
  const isRetro = t5Data.themeStyle === 'retroStripes';
  const ratio = t5Data?.aspectRatio || '1:1';
  const cfg = T5_RATIO_CONFIG[ratio] || T5_RATIO_CONFIG['1:1'];
  const isPanoramic = ratio === '2:1';

  const primaryDerived = getDerivedColors(t5Data.colors?.primary || { r: 223, g: 189, b: 112 });
  const frameGlowRgb = t5Data.colors?.frameGlow || { r: 223, g: 189, b: 112 };
  const frameGlowHex = rgbToHex(frameGlowRgb.r, frameGlowRgb.g, frameGlowRgb.b);
  const bgRgb = t5Data.colors?.background || { r: 9, g: 13, b: 22 };
  const bgHex = rgbToHex(bgRgb.r, bgRgb.g, bgRgb.b);

  const footerBrand = (
    <span
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-label="Teks Merek di Footer"
      onBlur={(event) => {
        const footerBrand = event.currentTarget.textContent;
        setT5Data((data) => ({ ...data, footerBrand }));
      }}
      className={`min-w-0 font-extrabold text-amber-300 tracking-widest uppercase outline-none cursor-text [overflow-wrap:anywhere] focus-visible:ring-1 focus-visible:ring-amber-400 ${isPanoramic ? 'block text-[10px] pl-6' : 'text-right'}`}
    >
      {t5Data.footerBrand}
    </span>
  );

  const renderScreenshots = () =>
    t5Data.screenshots.map((slot, idx) => (
      <ScreenshotSlotCard
        key={slot.id || idx}
        slot={slot}
        idx={idx}
        isSelected={selectedSlot?.template === 't5' && selectedSlot?.index === idx}
        isRetro={isRetro}
        frameGlowHex={frameGlowHex}
        primaryDerived={primaryDerived}
        setSelectedSlot={setSelectedSlot}
        triggerSlotUpload={triggerSlotUpload}
      />
    ));

  return (
    <div
      ref={posterRef}
      style={isRetro ? {} : { backgroundColor: bgHex }}
      className={`${cfg.size} relative overflow-hidden select-none flex flex-col justify-between ${
        isRetro ? `bg-diagonal-retro-stripes ${cfg.retroPad}` : cfg.luxuryPad
      }`}
    >
      {/* Custom Background Overlay */}
      {t5Data.customBgOverlay && (
        <img
          src={t5Data.customBgOverlay}
          alt="Custom Background"
          className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 pointer-events-none"
          style={{
            transform: `scale(${t5Data.bgZoom ?? 1}) translate(${t5Data.bgX ?? 0}px, ${t5Data.bgY ?? 0}px)`,
            transformOrigin: 'center center'
          }}
        />
      )}

      {/* LUXURY BACKGROUND */}
      {!isRetro && (
        <div className="absolute inset-0 pointer-events-none z-0">
          <div
            className="absolute top-0 left-0 w-full h-[360px] brushed-metal-panel opacity-40"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 100% 85%, 50% 100%, 0 85%)'
            }}
          />

          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] rounded-full blur-3xl opacity-30"
            style={{
              background: `radial-gradient(circle, ${primaryDerived.glow} 0%, transparent 70%)`
            }}
          />

          <svg viewBox={cfg.viewBox} className="w-full h-full absolute inset-0 opacity-40">
            <line x1="3%" y1="120" x2="33%" y2="120" stroke={primaryDerived.base} strokeWidth="1.5" strokeDasharray="3 3" />
            <line x1="67%" y1="120" x2="97%" y2="120" stroke={primaryDerived.base} strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>

          {showParticles && (
            <>
              <div
                className="absolute top-[170px] left-[80px] w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]"
                style={{ color: primaryDerived.light, backgroundColor: primaryDerived.light }}
              />
              <div
                className="absolute top-[200px] right-[85px] w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]"
                style={{ color: frameGlowHex, backgroundColor: frameGlowHex }}
              />
              <div
                className="absolute bottom-[130px] left-[90px] w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: primaryDerived.base }}
              />
            </>
          )}
        </div>
      )}

      {/* RETRO INNER BORDER WRAPPER */}
      <div
        className={`w-full h-full flex flex-col justify-between relative z-10 ${
          isRetro
            ? `border-[4.5px] border-slate-950 bg-transparent ${cfg.retroInnerPad}`
            : ''
        }`}
      >
        {isPanoramic ? (
          /* ================= 2:1 ULTRALWIDE PANORAMIC LAYOUT ================= */
          <div className="grid grid-cols-12 gap-5 h-full items-stretch">
            {/* LEFT ZONE: Branding, Title Plaque & Footer */}
            <div className="col-span-4 flex flex-col justify-between py-1">
              <div className="flex items-start justify-between">
                <div className="scale-[0.88] origin-top-left">
                  <JagoGamesCrestLogo
                    brandName={t5Data.brandName}
                    customLogo={t5Data.logoCustom}
                    logoZoom={t5Data.logoZoom}
                    logoX={t5Data.logoX}
                    logoY={t5Data.logoY}
                    logoFit={t5Data.logoFit || 'contain'}
                    primaryDerived={primaryDerived}
                    onClick={() => {
                      if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'logo' });
                      triggerSlotUpload({ template: 't5', type: 'logo' });
                    }}
                    variant={isRetro ? 'square-box' : 'circle'}
                  />
                </div>
                <div className="scale-[0.88] origin-top-right">
                  <ReadyStockRibbon
                    line1={t5Data.ribbonLine1}
                    line2={t5Data.ribbonLine2}
                    primaryDerived={primaryDerived}
                    onEditLine1={(value) => setT5Data((data) => ({ ...data, ribbonLine1: value }))}
                    onEditLine2={(value) => setT5Data((data) => ({ ...data, ribbonLine2: value }))}
                  />
                </div>
              </div>

              {/* Center Plaque */}
              <div
                className={`w-full py-4 px-4 rounded-xl shadow-2xl relative transition ${
                  isRetro
                    ? 'bg-slate-950 border-[3.5px] border-slate-900'
                    : 'gold-metallic-rim p-[2.5px]'
                }`}
              >
                <div
                  className={`w-full flex flex-col items-center text-center gap-3 ${
                    isRetro ? '' : 'bg-slate-950/95 px-4 py-5 rounded-[9px] border'
                  }`}
                  style={isRetro ? {} : { borderColor: `${primaryDerived.base}55` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <RetroPixelSparkle className="w-5 h-5 text-yellow-300 absolute -top-2 -left-2" />
                      <PixelCameraIcon className="w-12 h-9" />
                    </div>
                    <div className="relative">
                      <RetroPixelSparkle className="w-5 h-5 text-yellow-300 absolute -top-2 -right-2" />
                      <PixelCameraIcon className="w-12 h-9" />
                    </div>
                  </div>

                  <h1
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) =>
                      setT5Data({ ...t5Data, mainTitle: e.currentTarget.textContent })
                    }
                    className={`font-black tracking-[0.05em] uppercase outline-none cursor-text leading-tight ${
                      isRetro
                        ? 'font-pixel text-[21px] text-cyan-300 pixel-text-shadow'
                        : 'font-luxury text-[30px] gold-3d-heading'
                    }`}
                  >
                    {t5Data.mainTitle}
                  </h1>
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) =>
                      setT5Data({ ...t5Data, gameTitle: e.currentTarget.textContent })
                    }
                    style={isRetro ? {} : { color: primaryDerived.light }}
                    className={`text-[12px] font-bold tracking-[0.22em] uppercase block outline-none cursor-text ${
                      isRetro ? 'text-pink-400 font-pixel text-[11px]' : ''
                    }`}
                  >
                    {t5Data.gameTitle}
                  </span>
                </div>
              </div>

              {/* Footer Info */}
              <div
                className={`py-2.5 px-4 rounded-xl space-y-1.5 text-[11px] transition ${
                  isRetro
                    ? 'bg-slate-950/90 text-amber-300 border border-slate-900 font-mono shadow-md'
                    : 'bg-slate-950/85 border text-slate-200 shadow-xl'
                }`}
                style={isRetro ? {} : { borderColor: `${primaryDerived.base}44` }}
              >
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-400 shrink-0" />
                  <span
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) =>
                      setT5Data({ ...t5Data, footerBadge: e.currentTarget.textContent })
                    }
                    className="font-bold tracking-wider outline-none cursor-text uppercase leading-tight"
                  >
                    {t5Data.footerBadge}
                  </span>
                </div>
                {footerBrand}
              </div>
            </div>

            {/* RIGHT ZONE: 2x2 SCREENSHOT GRID */}
            <div className="col-span-8 grid grid-cols-2 grid-rows-2 gap-4 items-stretch">
              {renderScreenshots()}
            </div>
          </div>
        ) : (
          /* ================= 1:1 / 3:4 / 16:9 STANDARD VERTICAL FLOW ================= */
          <>
            {/* ROW 1: HEADER */}
            <div className="flex items-center justify-between">
              <div className={cfg.logoScale}>
                <JagoGamesCrestLogo
                  brandName={t5Data.brandName}
                  customLogo={t5Data.logoCustom}
                  logoZoom={t5Data.logoZoom}
                  logoX={t5Data.logoX}
                  logoY={t5Data.logoY}
                  logoFit={t5Data.logoFit || 'contain'}
                  primaryDerived={primaryDerived}
                  onClick={() => {
                    if (setSelectedSlot) setSelectedSlot({ template: 't5', type: 'logo' });
                    triggerSlotUpload({ template: 't5', type: 'logo' });
                  }}
                  variant={isRetro ? 'square-box' : 'circle'}
                />
              </div>

              {/* Center Prominent Plaque */}
              <div className={`flex flex-col items-center flex-1 ${cfg.plaqueWrap}`}>
                <div
                  className={`w-full ${cfg.plaqueOuter} rounded-xl flex items-center justify-between shadow-2xl relative transition ${
                    isRetro
                      ? 'bg-slate-950 border-[3.5px] border-slate-900'
                      : 'gold-metallic-rim p-[2.5px]'
                  }`}
                >
                  <div
                    className={`w-full flex items-center justify-between ${
                      isRetro ? '' : `bg-slate-950/95 ${cfg.plaqueInner} rounded-[9px] border`
                    }`}
                    style={isRetro ? {} : { borderColor: `${primaryDerived.base}55` }}
                  >
                    {/* Left Retro Camera & Sparkle */}
                    <div className="relative shrink-0 flex items-center">
                      <div className="absolute -top-3 -left-3 z-10">
                        <RetroPixelSparkle className="w-6 h-6 text-yellow-300" />
                      </div>
                      <PixelCameraIcon className={cfg.camSize} />
                    </div>

                    {/* Center Title */}
                    <div className="text-center px-2 flex-1">
                      <h1
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          setT5Data({ ...t5Data, mainTitle: e.currentTarget.textContent })
                        }
                        className={`font-black tracking-[0.05em] uppercase outline-none cursor-text leading-tight ${
                          isRetro
                            ? `font-pixel ${cfg.retroTitleClass} text-cyan-300 pixel-text-shadow`
                            : `font-luxury ${cfg.titleClass} gold-3d-heading`
                        }`}
                      >
                        {t5Data.mainTitle}
                      </h1>
                      <span
                        contentEditable
                        suppressContentEditableWarning
                        onBlur={(e) =>
                          setT5Data({ ...t5Data, gameTitle: e.currentTarget.textContent })
                        }
                        style={isRetro ? {} : { color: primaryDerived.light }}
                        className={`${cfg.gameTitleClass} font-bold tracking-[0.25em] uppercase block mt-0.5 outline-none cursor-text ${
                          isRetro ? `text-pink-400 font-pixel ${cfg.retroGameTitleClass}` : ''
                        }`}
                      >
                        {t5Data.gameTitle}
                      </span>
                    </div>

                    {/* Right Retro Camera & Sparkle */}
                    <div className="relative shrink-0 flex items-center">
                      <div className="absolute -top-3 -right-3 z-10">
                        <RetroPixelSparkle className="w-6 h-6 text-yellow-300" />
                      </div>
                      <PixelCameraIcon className={cfg.camSize} />
                    </div>
                  </div>
                </div>
              </div>

              <div className={cfg.ribbonScale}>
                <ReadyStockRibbon
                  line1={t5Data.ribbonLine1}
                  line2={t5Data.ribbonLine2}
                  primaryDerived={primaryDerived}
                  onEditLine1={(value) => setT5Data((data) => ({ ...data, ribbonLine1: value }))}
                  onEditLine2={(value) => setT5Data((data) => ({ ...data, ribbonLine2: value }))}
                />
              </div>
            </div>

            {/* ROW 2: 2x2 SCREENSHOT GRID */}
            <div className={`flex-1 grid grid-cols-2 grid-rows-2 ${cfg.gridClass} items-stretch`}>
              {renderScreenshots()}
            </div>

            {/* ROW 3: FOOTER WATERMARK / BADGE */}
            <div
              className={`${cfg.footerClass} rounded-xl flex items-center justify-between gap-3 transition ${
                isRetro
                  ? 'bg-slate-950/90 text-amber-300 border border-slate-900 font-mono shadow-md'
                  : 'bg-slate-950/85 border text-slate-200 shadow-xl'
              }`}
              style={isRetro ? {} : { borderColor: `${primaryDerived.base}44` }}
            >
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <span
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    setT5Data({ ...t5Data, footerBadge: e.currentTarget.textContent })
                  }
                  className="font-bold tracking-wider outline-none cursor-text uppercase"
                >
                  {t5Data.footerBadge}
                </span>
              </div>

              {footerBrand}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
