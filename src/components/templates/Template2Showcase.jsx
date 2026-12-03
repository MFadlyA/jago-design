import React from 'react';
import { Upload } from 'lucide-react';
import ShowcaseBundleGrid from './ShowcaseBundleGrid';
import {
  JagoGamesCrestLogo,
  ReadyStockRibbon,
  PlatformLogosStrip,
  GoldenCrownCircleMedallion,
  GoldenClockMedallion
} from '../badges';

const T2_RATIO_CONFIG = {
  '1:1': {
    container: 'w-[960px] h-[960px] p-9',
    viewBox: '0 0 960 960',
    curvePath: 'M 605,0 Q 475,450 695,860',
    lineCoords: { x1: 735, y1: 860, x2: 960, y2: 755 },
    auraClass: 'top-[165px] left-[65px] w-[420px] h-[590px]',
    headerWrap: '',
    logoScale: '',
    plaqueWrap: 'w-[285px] h-[64px]',
    plaqueText: 'text-[25px]',
    ribbonScale: '',
    mainTitleClass: 'text-[46px] -mt-3',
    middleWrap: 'grid grid-cols-12 gap-6 items-center flex-1 my-2',
    leftColClass: 'col-span-6 flex justify-center pl-4',
    coverBoxClass: 'w-[390px] h-[560px] p-4',
    gameTitleClass: 'text-[38px]',
    gameSubtitleClass: 'text-[13px] tracking-[0.26em] mt-2',
    rightColClass: 'col-span-6 flex flex-col justify-center space-y-6 pr-2',
    capsuleClass: 'px-7 py-5',
    capsuleTextClass: 'text-[22px]',
    capsuleHighlightClass: 'text-[31px]',
    iconScaleClass: '',
    bannerRowClass: 'h-[105px] mt-1',
    crownWrapClass: '-ml-9 -mb-8 mr-[-45px]',
    bannerPlateClass: 'py-5 pl-14 pr-16',
    bannerTextClass: 'text-[33px]',
    clockWrapClass: '-ml-14 -mb-6',
    clockClass: 'w-[116px] h-[116px]'
  },
  '3:4': {
    container: 'w-[900px] h-[1200px] p-9',
    viewBox: '0 0 900 1200',
    curvePath: 'M 640,0 Q 520,560 735,1080',
    lineCoords: { x1: 760, y1: 1080, x2: 900, y2: 990 },
    auraClass: 'top-[185px] left-1/2 -translate-x-1/2 w-[500px] h-[580px]',
    headerWrap: '',
    logoScale: '',
    plaqueWrap: 'w-[285px] h-[64px]',
    plaqueText: 'text-[25px]',
    ribbonScale: '',
    mainTitleClass: 'text-[44px] -mt-2',
    middleWrap: 'flex flex-col items-center justify-center gap-6 flex-1 my-2',
    leftColClass: 'flex justify-center w-full',
    coverBoxClass: 'w-[440px] h-[545px] p-4',
    gameTitleClass: 'text-[38px]',
    gameSubtitleClass: 'text-[13px] tracking-[0.26em] mt-2',
    rightColClass: 'grid grid-cols-2 gap-3.5 w-full',
    capsuleClass: 'px-5 py-3.5',
    capsuleTextClass: 'text-[17px]',
    capsuleHighlightClass: 'text-[24px]',
    iconScaleClass: 'scale-[0.82]',
    bannerRowClass: 'h-[98px] mt-1',
    crownWrapClass: '-ml-9 -mb-7 mr-[-42px] scale-[0.92]',
    bannerPlateClass: 'py-4 pl-14 pr-16',
    bannerTextClass: 'text-[30px]',
    clockWrapClass: '-ml-12 -mb-5',
    clockClass: 'w-[108px] h-[108px]'
  },
  '16:9': {
    container: 'w-[1280px] h-[720px] px-8 py-5',
    viewBox: '0 0 1280 720',
    curvePath: 'M 555,0 Q 465,340 620,645',
    lineCoords: { x1: 880, y1: 655, x2: 1280, y2: 520 },
    auraClass: 'top-[110px] left-[75px] w-[420px] h-[480px]',
    headerWrap: '',
    logoScale: 'scale-[0.86] origin-top-left',
    plaqueWrap: 'w-[250px] h-[56px]',
    plaqueText: 'text-[22px]',
    ribbonScale: 'scale-[0.86] origin-top-right',
    mainTitleClass: 'text-[38px] -mt-5',
    middleWrap: 'grid grid-cols-12 gap-6 items-center flex-1 my-1',
    leftColClass: 'col-span-5 flex justify-center',
    coverBoxClass: 'w-[345px] h-[455px] p-3.5',
    gameTitleClass: 'text-[30px]',
    gameSubtitleClass: 'text-[11px] tracking-[0.22em] mt-1.5',
    rightColClass: 'col-span-7 flex flex-col justify-center space-y-3.5 pr-2',
    capsuleClass: 'px-6 py-3.5',
    capsuleTextClass: 'text-[20px]',
    capsuleHighlightClass: 'text-[27px]',
    iconScaleClass: 'scale-[0.86]',
    bannerRowClass: 'h-[78px] mt-0.5',
    crownWrapClass: '-ml-7 -mb-5 mr-[-32px] scale-[0.78]',
    bannerPlateClass: 'py-3.5 pl-12 pr-14',
    bannerTextClass: 'text-[26px]',
    clockWrapClass: '-ml-10 -mb-4',
    clockClass: 'w-[96px] h-[96px]'
  },
  '2:1': {
    container: 'w-[1400px] h-[700px] px-8 py-4',
    viewBox: '0 0 1400 700',
    curvePath: 'M 520,0 Q 430,330 580,635',
    lineCoords: { x1: 940, y1: 640, x2: 1400, y2: 490 },
    auraClass: 'top-[105px] left-[70px] w-[410px] h-[460px]',
    headerWrap: '',
    logoScale: 'scale-[0.84] origin-top-left',
    plaqueWrap: 'w-[240px] h-[54px]',
    plaqueText: 'text-[21px]',
    ribbonScale: 'scale-[0.84] origin-top-right',
    mainTitleClass: 'text-[36px] -mt-5',
    middleWrap: 'grid grid-cols-12 gap-6 items-center flex-1 my-1',
    leftColClass: 'col-span-4 flex justify-center',
    coverBoxClass: 'w-[335px] h-[440px] p-3.5',
    gameTitleClass: 'text-[28px]',
    gameSubtitleClass: 'text-[11px] tracking-[0.2em] mt-1',
    rightColClass: 'col-span-8 grid grid-cols-2 gap-4 items-center pr-2',
    capsuleClass: 'px-6 py-5',
    capsuleTextClass: 'text-[19px]',
    capsuleHighlightClass: 'text-[26px]',
    iconScaleClass: 'scale-[0.85]',
    bannerRowClass: 'h-[74px] mt-0.5',
    crownWrapClass: '-ml-7 -mb-5 mr-[-32px] scale-[0.76]',
    bannerPlateClass: 'py-3 pl-12 pr-14',
    bannerTextClass: 'text-[25px]',
    clockWrapClass: '-ml-10 -mb-4',
    clockClass: 'w-[92px] h-[92px]'
  }
};

function FeatureIcon({ idx, highlight, onEditHighlight, activePrimaryDerived, highlightClass, iconScaleClass }) {
  if (idx === 0) {
    return (
      <span
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => onEditHighlight(e.currentTarget.textContent)}
        className={`font-luxury font-black ${highlightClass} gold-3d-heading tracking-tight outline-none cursor-text`}
      >
        {highlight}
      </span>
    );
  }
  const glowFilter = `drop-shadow(0 0 8px ${activePrimaryDerived?.glow || 'rgba(223,189,112,0.4)'})`;
  const strokeColor = activePrimaryDerived ? activePrimaryDerived.light : '#f3deb0';

  if (idx === 1) {
    return (
      <svg viewBox="0 0 64 46" className={`w-14 h-10 ${iconScaleClass}`} style={{ filter: glowFilter }}>
        <g fill="none" stroke={strokeColor} strokeWidth="2.5">
          <circle cx="32" cy="14" r="6" />
          <path d="M20 36 C20 27 44 27 44 36 Z" />
          <circle cx="16" cy="18" r="5" />
          <path d="M6 38 C6 30 22 30 24 38 Z" />
          <circle cx="48" cy="18" r="5" />
          <path d="M40 38 C42 30 58 30 58 38 Z" />
        </g>
      </svg>
    );
  }
  if (idx === 2) {
    return (
      <svg viewBox="0 0 50 50" className={`w-12 h-12 ${iconScaleClass}`} style={{ filter: glowFilter }}>
        <circle cx="25" cy="25" r="20" fill="none" stroke={strokeColor} strokeWidth="3" />
        <path
          d="M16 25 L23 32 L38 15"
          fill="none"
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 50 54" className={`w-12 h-12 ${iconScaleClass}`} style={{ filter: glowFilter }}>
      <path
        d="M25 4 L43 11 V25 C43 37 34 44 25 49 C16 44 7 37 7 25 V11 Z"
        fill="none"
        stroke={strokeColor}
        strokeWidth="3.2"
      />
    </svg>
  );
}

export default function Template2Showcase({
  t2Data,
  setT2Data,
  posterRef,
  artboardCssVars,
  activePrimaryDerived,
  showParticles,
  triggerSlotUpload,
  setSelectedSlot
}) {
  const ratio = t2Data?.aspectRatio || '1:1';
  const cfg = T2_RATIO_CONFIG[ratio] || T2_RATIO_CONFIG['1:1'];
  const isBundle = Boolean(t2Data.bundleCount);

  return (
    <div
      ref={posterRef}
      style={{ backgroundColor: artboardCssVars['--tmpl-bg'] || '#090d16' }}
      className={`${cfg.container} relative overflow-hidden select-none bg-[#090d16] flex flex-col justify-between`}
    >
      {/* Optional Custom Background */}
      {t2Data.customBgOverlay && (
        <img
          src={t2Data.customBgOverlay}
          alt="Custom Background"
          className="absolute inset-0 w-full h-full object-cover z-0"
          style={{
            transform: `scale(${t2Data.bgZoom ?? 1}) translate(${t2Data.bgX ?? 0}px, ${t2Data.bgY ?? 0}px)`,
            transformOrigin: 'center center'
          }}
        />
      )}

      {/* Background Decorations */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <svg viewBox={cfg.viewBox} className="w-full h-full absolute inset-0">
          <defs>
            <linearGradient id="curveGoldLine" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={activePrimaryDerived ? activePrimaryDerived.light : '#f3deb0'} />
              <stop offset="50%" stopColor={activePrimaryDerived ? activePrimaryDerived.base : '#be9440'} />
              <stop offset="100%" stopColor={activePrimaryDerived ? activePrimaryDerived.dark : '#d4af37'} />
            </linearGradient>
          </defs>
          <path
            d={cfg.curvePath}
            fill="none"
            stroke="url(#curveGoldLine)"
            strokeWidth="2.5"
            opacity="0.75"
          />
          <line
            x1={cfg.lineCoords.x1}
            y1={cfg.lineCoords.y1}
            x2={cfg.lineCoords.x2}
            y2={cfg.lineCoords.y2}
            stroke="url(#curveGoldLine)"
            strokeWidth="2.5"
            opacity="0.75"
          />
        </svg>

        {/* Soft Blue Aura */}
        <div
          className={`absolute ${cfg.auraClass} rounded-xl blur-2xl opacity-60`}
          style={{
            background: `radial-gradient(circle, ${t2Data.cardGlowColor}44 0%, transparent 72%)`
          }}
        />

        {/* Atmosphere Smoke & Sparks */}
        {showParticles && (
          <>
            <div className="absolute bottom-[105px] left-[20px] w-[580px] h-[220px] bg-slate-300/10 rounded-full blur-3xl" />
            <div className="absolute bottom-[135px] left-[180px] w-[460px] h-[160px] bg-white/5 rounded-full blur-2xl" />
            <div className="absolute top-[270px] left-[26px] w-2.5 h-2.5 rounded-full bg-amber-300/80 shadow-[0_0_8px_#fde047]" />
            <div className="absolute top-[330px] left-[8px] w-3 h-4 rounded-full bg-amber-400/60 blur-[1px]" />
            <div className="absolute top-[450px] left-[515px] w-2 h-2 rounded-full bg-amber-300/80" />
          </>
        )}
      </div>

      {/* ROW 1: TOP HEADER */}
      <div className={`relative z-10 ${cfg.headerWrap}`}>
        <div className="flex items-start justify-between">
          <div className={cfg.logoScale}>
            <JagoGamesCrestLogo
              brandName={t2Data.brandName}
              customLogo={t2Data.logoCustom}
              logoZoom={t2Data.logoZoom}
              logoX={t2Data.logoX}
              logoY={t2Data.logoY}
              logoFit={t2Data.logoFit || 'contain'}
              primaryDerived={activePrimaryDerived}
              onClick={() => {
                setSelectedSlot({ template: 't2', type: 'logo' });
                triggerSlotUpload({ template: 't2', type: 'logo' });
              }}
              variant="square-box"
            />
          </div>

          {/* Top Center Golden Trapezoid Plaque */}
          <div className="relative -mt-4 drop-shadow-[0_10px_20px_rgba(0,0,0,0.9)]">
            <svg viewBox="0 0 290 66" className={cfg.plaqueWrap}>
              <defs>
                <linearGradient id="plaqueGold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={activePrimaryDerived ? activePrimaryDerived.dark : '#7a5418'} />
                  <stop offset="30%" stopColor={activePrimaryDerived ? activePrimaryDerived.light : '#f3deb0'} />
                  <stop offset="50%" stopColor={activePrimaryDerived ? activePrimaryDerived.superLight : '#fffdfa'} />
                  <stop offset="70%" stopColor={activePrimaryDerived ? activePrimaryDerived.base : '#d4af37'} />
                  <stop offset="100%" stopColor={activePrimaryDerived ? activePrimaryDerived.darker : '#674712'} />
                </linearGradient>
              </defs>
              <path
                d="M 18,4 L 272,4 Q 284,4 280,16 L 262,54 Q 258,62 246,62 L 44,62 Q 32,62 28,54 L 10,16 Q 6,4 18,4 Z"
                fill="url(#plaqueGold)"
                stroke={activePrimaryDerived ? activePrimaryDerived.base : '#dfbd70'}
                strokeWidth="1.8"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pb-0.5">
              <span
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) =>
                  setT2Data({ ...t2Data, topPlaque: e.currentTarget.textContent })
                }
                className={`font-serif-title font-black ${cfg.plaqueText} text-slate-950 tracking-wider uppercase outline-none cursor-text`}
              >
                {t2Data.topPlaque}
              </span>
            </div>
          </div>

          <div className={cfg.ribbonScale}>
            <ReadyStockRibbon
              line1={t2Data.ribbonLine1}
              line2={t2Data.ribbonLine2}
              primaryDerived={activePrimaryDerived}
              onEditLine1={(v) => setT2Data({ ...t2Data, ribbonLine1: v })}
              onEditLine2={(v) => setT2Data({ ...t2Data, ribbonLine2: v })}
            />
          </div>
        </div>

        {/* Main Title */}
        <div className="text-center">
          <h1
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) =>
              setT2Data({ ...t2Data, mainTitle: e.currentTarget.textContent })
            }
            className={`font-serif-title font-extrabold ${cfg.mainTitleClass} tracking-[0.04em] gold-3d-heading uppercase leading-none outline-none cursor-text`}
          >
            {t2Data.mainTitle}
          </h1>
        </div>
      </div>

      {/* ROW 2: SHOWCASE CONTENT */}
      <div className={`relative z-10 ${isBundle ? 'my-3 flex min-h-0 flex-1 flex-col gap-2.5' : cfg.middleWrap}`}>
        {isBundle ? (
          <ShowcaseBundleGrid t2Data={t2Data} triggerSlotUpload={triggerSlotUpload} />
        ) : (
          <div className={cfg.leftColClass}>
            <div
              className={`${cfg.coverBoxClass} rounded-[4px] bg-[#0c101c] flex flex-col justify-between relative`}
              style={{
                border: `2px solid ${t2Data.cardGlowColor}`,
                boxShadow: `0 0 24px ${t2Data.cardGlowColor}77, 0 0 6px ${t2Data.cardGlowColor}, inset 0 0 12px ${t2Data.cardGlowColor}22`
              }}
            >
              <div className="text-center pt-1 pb-2">
                <h2
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    setT2Data({ ...t2Data, gameTitle: e.currentTarget.textContent })
                  }
                  className={`font-luxury font-black ${cfg.gameTitleClass} gold-3d-heading tracking-[0.04em] uppercase leading-none outline-none cursor-text`}
                >
                  {t2Data.gameTitle}
                </h2>
                <p
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) =>
                    setT2Data({ ...t2Data, gameSubtitle: e.currentTarget.textContent })
                  }
                  style={{ color: activePrimaryDerived ? activePrimaryDerived.light : undefined }}
                  className={`font-luxury font-semibold ${cfg.gameSubtitleClass} text-amber-200 uppercase outline-none cursor-text`}
                >
                  {t2Data.gameSubtitle}
                </p>
              </div>

              {/* Cover Artwork */}
              <div
                onClick={() => triggerSlotUpload({ template: 't2', type: 'cover' })}
                className="flex-1 rounded-[2px] overflow-hidden border border-slate-700/80 relative group cursor-pointer bg-slate-950 flex items-center justify-center"
              >
                {(t2Data.coverFit ?? 'contain') === 'contain' && (
                  <img
                    src={t2Data.gameCover}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-md opacity-35 scale-110 pointer-events-none"
                  />
              )}
              <img
                src={t2Data.gameCover}
                alt={t2Data.gameTitle}
                className={`w-full h-full relative z-10 transition-transform ${(t2Data.coverFit ?? 'contain') === 'cover' ? 'object-cover' : 'object-contain'}`}
                style={{
                  transform: `scale(${t2Data.coverZoom}) translate(${t2Data.coverX}px, ${t2Data.coverY}px)`
                }}
              />
              <div className="absolute inset-0 z-20 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition">
                <Upload className="w-8 h-8 text-amber-300 mb-2" />
                <span className="text-xs font-semibold text-slate-100 bg-slate-900/90 px-3.5 py-1.5 rounded-full border border-amber-400/40">
                  Ganti Cover Game
                </span>
              </div>
            </div>

            <PlatformLogosStrip platforms={t2Data.platforms} />
          </div>
          </div>
        )}

        {/* 4 Feature Capsules */}
        <div className={isBundle ? 'grid shrink-0 grid-cols-4 gap-2' : cfg.rightColClass}>
          {t2Data.features.map((feat, idx) => (
            <div
              key={feat.id}
              className={`capsule-double-gold rounded-full ${isBundle ? 'min-h-[44px] gap-1.5 px-2.5 py-1.5' : `${cfg.capsuleClass} gap-3`} flex items-center justify-between relative overflow-hidden`}
            >
              <div className="w-28 h-[2px] bg-amber-100/80 blur-[1px] absolute top-0 left-1/2 -translate-x-1/2 pointer-events-none" />
              <div className="w-28 h-[2px] bg-amber-200/80 blur-[1px] absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none" />

              <div
                className="w-32 h-full absolute left-1/3 skew-x-[-28deg] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)'
                }}
              />

              <span
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const updated = [...t2Data.features];
                  updated[idx] = { ...feat, text: e.currentTarget.textContent };
                  setT2Data({ ...t2Data, features: updated });
                }}
                className={`font-serif-title font-bold ${isBundle ? 'min-w-0 break-words text-[13px]' : cfg.capsuleTextClass} gold-subtitle-glow tracking-wider uppercase outline-none cursor-text leading-tight`}
              >
                {feat.text}
              </span>

              <div className="shrink-0 flex items-center">
                <FeatureIcon
                  idx={idx}
                  highlight={feat.highlight}
                  onEditHighlight={(val) => {
                    const updated = [...t2Data.features];
                    updated[idx] = { ...feat, highlight: val };
                    setT2Data({ ...t2Data, features: updated });
                  }}
                  activePrimaryDerived={activePrimaryDerived}
                  highlightClass={isBundle ? 'text-[19px]' : cfg.capsuleHighlightClass}
                  iconScaleClass={isBundle ? '!h-6 !w-7' : cfg.iconScaleClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ROW 3: BOTTOM BANNER */}
      <div className={`relative z-10 flex items-center ${cfg.bannerRowClass}`}>
        <div className={`z-20 ${cfg.crownWrapClass}`}>
          <GoldenCrownCircleMedallion primaryDerived={activePrimaryDerived} />
        </div>

        <div className="flex-1 gold-metallic-rim p-[3px] rounded-lg shadow-[0_15px_35px_rgba(0,0,0,0.95)]">
          <div className={`gold-banner-plate rounded-[5px] ${cfg.bannerPlateClass} text-center border border-amber-900/40`}>
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) =>
                setT2Data({ ...t2Data, bannerText: e.currentTarget.textContent })
              }
              className={`font-serif-title font-black ${cfg.bannerTextClass} text-slate-950 tracking-wider uppercase leading-none outline-none cursor-text`}
            >
              {t2Data.bannerText}
            </div>
          </div>
        </div>

        <div className={`z-20 ${cfg.clockWrapClass}`}>
          <GoldenClockMedallion variant="t2" className={cfg.clockClass} primaryDerived={activePrimaryDerived} />
        </div>
      </div>
    </div>
  );
}
