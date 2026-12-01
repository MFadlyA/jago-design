import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Audio } from '@remotion/media';

const SERIF = "'Playfair Display', 'Cinzel', Georgia, 'Times New Roman', serif";
const BG_DARK = '#06080D';
const CYAN_GLOW = '#27B8FF';
const GOLD_BRIGHT = '#FFF1BD';
const GOLD_MID = '#D8B15B';
const GOLD_DEEP = '#8A6321';
const GOLD_LINE = '#C59B47';
const CREAM = '#EFE2BE';

export const PROMO_DURATION = 390; // 13 detik @ 30fps

export const DEFAULT_VIDEO_PROPS = {
  badgeTop: 'PC GAMES',
  headline: 'GAME RESMI ORIGINAL',
  readyStockLine1: 'READY',
  readyStockLine2: 'STOCK',
  gameTitle: 'CYBERPUNK',
  gameSubtitle: '2077',
  genre: 'ACTION RPG',
  artworkUrl: '/video/artwork.png',
  logoUrl: '/video/logo.png',
  narrationUrl: '/video/narration.wav',
  ctaText: 'PROSES CEPAT TANPA RIBET',
  platforms: ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'],
  features: [
    { topText: 'ORIGINAL STEAM', mainText: '100%', highlightNumber: true, icon: 'steam' },
    { mainText: 'BEBAS\nANTRIAN', icon: 'users' },
    { mainText: 'FULL DLC', icon: 'check' },
    { mainText: 'GARANSI', bottomText: 'SEUMUR HIDUP', icon: 'shield' },
  ],
  enableBgm: true,
  enableSfx: true,
  enableNarration: true,
  bgmVolume: 0.22,
  narrationVolume: 1.0,
};

// ---------- Helper Spring ----------
const useSpringIn = (delay = 0, damping = 15, mass = 0.8, stiffness = 130) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping, mass, stiffness },
  });
};

// ---------- Teks Emas Metalik ----------
const GoldText = ({ children, size, letterSpacing = 2, shine = 0, style }) => (
  <div
    style={{
      fontFamily: SERIF,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.05,
      textAlign: 'center',
      letterSpacing,
      whiteSpace: 'nowrap',
      backgroundImage: `linear-gradient(105deg, ${GOLD_DEEP} 0%, ${GOLD_MID} 22%, ${GOLD_BRIGHT} 50%, ${GOLD_MID} 78%, ${GOLD_DEEP} 100%)`,
      backgroundSize: '300% 100%',
      backgroundPosition: `${shine * 100}% 0`,
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
      filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.85))',
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------- Ikon SVG Gaya Referensi ----------
const SteamSealIcon = () => (
  <svg width={64} height={64} viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="vpIconGold1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="50%" stopColor="#D8B15B" />
        <stop offset="100%" stopColor="#946B24" />
      </linearGradient>
    </defs>
    <path d="M22 44 L17 59 L25 55 L29 60 L31 47" fill="url(#vpIconGold1)" />
    <path d="M42 44 L47 59 L39 55 L35 60 L33 47" fill="url(#vpIconGold1)" />
    <circle cx="32" cy="27" r="20" fill="url(#vpIconGold1)" />
    <circle cx="32" cy="27" r="16" fill="#121620" stroke="#FFF2BF" strokeWidth="1.5" />
    <circle cx="37" cy="22" r="5" stroke="url(#vpIconGold1)" strokeWidth="2.5" />
    <circle cx="37" cy="22" r="2" fill="url(#vpIconGold1)" />
    <circle cx="24" cy="32" r="4" stroke="url(#vpIconGold1)" strokeWidth="2.5" />
    <line x1="27" y1="30" x2="34" y2="25" stroke="url(#vpIconGold1)" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

const UsersGoldIcon = () => (
  <svg width={64} height={64} viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="vpIconGold2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="55%" stopColor="#D8B15B" />
        <stop offset="100%" stopColor="#946B24" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="20" r="8" fill="url(#vpIconGold2)" />
    <circle cx="15" cy="25" r="6" fill="url(#vpIconGold2)" opacity="0.9" />
    <circle cx="49" cy="25" r="6" fill="url(#vpIconGold2)" opacity="0.9" />
    <path d="M19 48 C19 38, 24 33, 32 33 C40 33, 45 38, 45 48 Z" fill="url(#vpIconGold2)" />
    <path d="M6 46 C6 39, 10 35, 16 35 C18 35, 20 36, 21 37 C18 40, 17 43, 17 46 Z" fill="url(#vpIconGold2)" opacity="0.85" />
    <path d="M58 46 C58 39, 54 35, 48 35 C46 35, 44 36, 43 37 C46 40, 47 43, 47 46 Z" fill="url(#vpIconGold2)" opacity="0.85" />
  </svg>
);

const CheckBadgeIcon = () => (
  <svg width={62} height={62} viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="vpIconGold3" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="55%" stopColor="#D8B15B" />
        <stop offset="100%" stopColor="#946B24" />
      </linearGradient>
    </defs>
    <path
      d="M32 4 L39 9 L48 8 L51 16 L59 21 L57 30 L61 38 L55 45 L55 54 L46 55 L40 61 L32 58 L24 61 L18 55 L9 54 L9 45 L3 38 L7 30 L5 21 L13 16 L16 8 L25 9 Z"
      fill="url(#vpIconGold3)"
    />
    <circle cx="32" cy="32" r="20" fill="#121620" />
    <path d="M22 33 L29 40 L43 24" stroke="url(#vpIconGold3)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ShieldCheckIcon = () => (
  <svg width={60} height={60} viewBox="0 0 64 64" fill="none">
    <defs>
      <linearGradient id="vpIconGold4" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFF2BF" />
        <stop offset="55%" stopColor="#D8B15B" />
        <stop offset="100%" stopColor="#946B24" />
      </linearGradient>
    </defs>
    <path d="M32 5 L54 13 V30 C54 45 44 55 32 60 C20 55 10 45 10 30 V13 Z" fill="url(#vpIconGold4)" />
    <path d="M32 10 L49 16 V30 C49 42 41 50 32 54 C23 50 15 42 15 30 V16 Z" fill="#121620" />
    <path d="M23 32 L29 38 L42 25" stroke="url(#vpIconGold4)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const renderFeatureIcon = (type) => {
  switch (type) {
    case 'steam':
      return <SteamSealIcon />;
    case 'users':
      return <UsersGoldIcon />;
    case 'check':
      return <CheckBadgeIcon />;
    case 'shield':
    default:
      return <ShieldCheckIcon />;
  }
};

// ---------- Latar Panggung Industrial-Luxury ----------
const StageBackground = () => {
  const frame = useCurrentFrame();
  const smokeDrift1 = Math.sin(frame / 45) * 40;
  const smokeDrift2 = Math.cos(frame / 55) * 50;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 28%, #1A2233 0%, #0C1018 52%, ${BG_DARK} 100%)`,
        overflow: 'hidden',
      }}
    >
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="vpMetalPanel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#262B35" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0E1118" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="vpStageFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B212E" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#0D1017" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#05070B" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="vpGoldGlowStrip" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFF2BF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D8B15B" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <polygon points="0,0 320,0 240,190 95,190 0,250" fill="url(#vpMetalPanel)" stroke="#394152" strokeWidth="2" />
        <polygon points="1080,0 760,0 840,190 985,190 1080,250" fill="url(#vpMetalPanel)" stroke="#394152" strokeWidth="2" />
        <polygon points="280,0 800,0 755,155 325,155" fill="#131720" stroke="#2D3442" strokeWidth="2" opacity="0.9" />

        <circle cx="350" cy="128" r="7" fill="#0B0E14" stroke="#465063" strokeWidth="2" />
        <circle cx="730" cy="128" r="7" fill="#0B0E14" stroke="#465063" strokeWidth="2" />

        <path d="M 710 0 Q 610 920 555 1920" fill="none" stroke={GOLD_LINE} strokeWidth="2" opacity="0.45" />
        <line x1="1080" y1="1380" x2="260" y2="1920" stroke={GOLD_LINE} strokeWidth="1.5" opacity="0.3" />

        <polygon points="0,1540 1080,1540 1080,1920 0,1920" fill="url(#vpStageFloor)" />
        <polygon points="150,1540 930,1540 1050,1660 30,1660" fill="#151A25" stroke="#2E3647" strokeWidth="2" opacity="0.85" />
        <polygon points="0,1610 110,1648 95,1660 0,1626" fill="url(#vpGoldGlowStrip)" />
        <polygon points="1080,1610 970,1648 985,1660 1080,1626" fill="url(#vpGoldGlowStrip)" />
      </svg>

      {/* Volumetric Mist */}
      <div
        style={{
          position: 'absolute',
          bottom: 240,
          left: -140 + smokeDrift1,
          width: 620,
          height: 440,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(160,180,210,0.16) 0%, rgba(100,120,150,0.05) 50%, transparent 72%)',
          filter: 'blur(45px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 210,
          right: -130 + smokeDrift2,
          width: 680,
          height: 460,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(180,195,220,0.18) 0%, rgba(110,130,160,0.06) 50%, transparent 72%)',
          filter: 'blur(50px)',
          pointerEvents: 'none',
        }}
      />

      {/* Percikan Api Diagonal */}
      {Array.from({ length: 24 }, (_, i) => {
        const seedX = (i * 151 + 40) % 1080;
        const speedY = 3.2 + (i % 5) * 1.4;
        const y = 1860 - ((frame * speedY + i * 173) % 1860);
        const driftX = Math.sin((frame + i * 30) / 22) * 30 + (i % 2 === 0 ? 1 : -1) * ((1860 - y) * 0.08);
        const w = 3 + (i % 3) * 2;
        const h = 10 + (i % 4) * 5;
        const rot = i % 2 === 0 ? 22 : -22;
        const opacity = interpolate(y, [100, 350, 1500, 1850], [0, 0.85, 0.85, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        return (
          <div
            key={`spark-${i}`}
            style={{
              position: 'absolute',
              left: seedX + driftX,
              top: y,
              width: w,
              height: h,
              borderRadius: 6,
              background: 'linear-gradient(180deg, #FFF7CC 0%, #FFB833 55%, #FF6B00 100%)',
              boxShadow: '0 0 12px #FFA500, 0 0 24px rgba(255,140,0,0.6)',
              transform: `rotate(${rot}deg)`,
              opacity,
            }}
          />
        );
      })}

      {/* Partikel Debu Emas */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = (i * 223 + 80) % 1080;
        const y = 1920 - ((frame * (1.2 + (i % 3) * 0.5) + i * 241) % 1920);
        const size = 4 + (i % 4) * 2.5;
        const opacity = 0.25 + 0.35 * Math.sin((frame + i * 20) / 14);
        return (
          <div
            key={`bokeh-${i}`}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: GOLD_BRIGHT,
              boxShadow: `0 0 ${size * 3}px ${GOLD_MID}`,
              opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Ribbon Bookmark "READY STOCK" ----------
const ReadyStockRibbon = ({ line1, line2 }) => {
  const frame = useCurrentFrame();
  const enter = useSpringIn(4, 14, 0.8, 150);
  const floatY = Math.sin(frame / 18) * 2.5;

  return (
    <div
      style={{
        position: 'absolute',
        top: 105,
        right: 34,
        width: 158,
        height: 196,
        transform: `translateY(${(1 - enter) * -310 + floatY}px)`,
        filter: 'drop-shadow(0 14px 24px rgba(0,0,0,0.75))',
        zIndex: 55,
      }}
    >
      <svg width={158} height={196} viewBox="0 0 158 196" fill="none">
        <defs>
          <linearGradient id="vpRibbonGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF5CC" />
            <stop offset="35%" stopColor="#E5C068" />
            <stop offset="70%" stopColor="#B88B36" />
            <stop offset="100%" stopColor="#855C18" />
          </linearGradient>
        </defs>
        <polygon points="0,0 158,0 158,196 79,158 0,196" fill="url(#vpRibbonGold)" />
        <polygon points="5,5 153,5 153,186 79,150 5,186" fill="none" stroke="#FFF8DE" strokeWidth={2} opacity={0.75} />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: 32,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          fontFamily: SERIF,
          fontWeight: 900,
          color: '#161003',
          letterSpacing: 2,
          lineHeight: 1.15,
        }}
      >
        <span style={{ fontSize: 30 }}>{line1}</span>
        <span style={{ fontSize: 30, marginTop: 4 }}>{line2}</span>
      </div>
    </div>
  );
};

// ---------- Header Permanen ----------
const Header = ({ logoUrl, badgeTop, headline }) => {
  const frame = useCurrentFrame();
  const logoIn = useSpringIn(0, 14, 0.8, 150);
  const plateIn = useSpringIn(8, 14, 0.8, 150);
  const titleIn = useSpringIn(14, 14, 0.8, 150);

  const shineCycle = (frame - 18) % 105;
  const shine = interpolate(shineCycle, [0, 48], [100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }) / 100;

  const beamX = interpolate(shineCycle, [0, 48], [-260, 1120], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pulse = 28 + 14 * Math.sin(frame / 9);

  return (
    <div
      style={{
        position: 'absolute',
        top: 26,
        left: 0,
        width: 1080,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 45,
      }}
    >
      <div
        style={{
          transform: `scale(${logoIn})`,
          opacity: logoIn,
          position: 'relative',
          width: 196,
          height: 196,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: `drop-shadow(0 0 ${pulse}px rgba(216,177,91,0.55))`,
        }}
      >
        <svg width={196} height={196} viewBox="0 0 196 196" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="vpShieldBorder" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF5CC" />
              <stop offset="45%" stopColor="#D8B15B" />
              <stop offset="100%" stopColor="#855C18" />
            </linearGradient>
          </defs>
          <path
            d="M98 6 L176 34 V120 C176 154 136 176 98 190 C60 176 20 154 20 120 V34 Z"
            fill="#0D111A"
            stroke="url(#vpShieldBorder)"
            strokeWidth="7"
          />
          <path
            d="M98 15 L167 40 V117 C167 147 132 167 98 180 C64 167 29 147 29 117 V40 Z"
            fill="none"
            stroke="#FFF4C4"
            strokeWidth="1.5"
            opacity="0.5"
          />
        </svg>
        <Img
          src={logoUrl}
          style={{
            width: 122,
            height: 122,
            borderRadius: 24,
            objectFit: 'cover',
            zIndex: 2,
          }}
        />
      </div>

      {/* Plat Trapezoid Emas "PC GAMES" */}
      <div
        style={{
          marginTop: 18,
          opacity: plateIn,
          transform: `scale(${0.82 + 0.18 * plateIn})`,
          position: 'relative',
          width: 470,
          height: 82,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.75))',
        }}
      >
        <svg width={470} height={82} viewBox="0 0 470 82" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <linearGradient id="vpTrapGold" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B88B36" />
              <stop offset="28%" stopColor="#F8E7A8" />
              <stop offset="52%" stopColor="#FFF5CC" />
              <stop offset="76%" stopColor="#D8B15B" />
              <stop offset="100%" stopColor="#946B24" />
            </linearGradient>
          </defs>
          <path
            d="M12,4 L458,4 C465,4 468,10 465,16 L432,74 C429,78 424,80 418,80 L52,80 C46,80 41,78 38,74 L5,16 C2,10 5,4 12,4 Z"
            fill="url(#vpTrapGold)"
            stroke="#FFF8DE"
            strokeWidth="2.5"
          />
        </svg>
        <span
          style={{
            position: 'relative',
            zIndex: 2,
            fontFamily: SERIF,
            fontWeight: 900,
            fontSize: 44,
            letterSpacing: 4,
            color: '#161003',
          }}
        >
          {badgeTop}
        </span>
      </div>

      {/* Judul Utama */}
      <div
        style={{
          position: 'relative',
          marginTop: 22,
          opacity: titleIn,
          transform: `translateY(${(1 - titleIn) * 28}px)`,
          overflow: 'hidden',
          padding: '6px 24px',
        }}
      >
        <GoldText size={68} letterSpacing={4} shine={shine}>
          {headline}
        </GoldText>
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: beamX,
            width: 150,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,250,220,0.75) 50%, transparent 100%)',
            transform: 'skewX(-25deg)',
            pointerEvents: 'none',
            filter: 'blur(5px)',
          }}
        />
      </div>
    </div>
  );
};

// ---------- Efek Petir Listrik Cyan pada Bingkai Kartu ----------
const ElectricBorderOverlay = ({ width, height }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);

  const buildLightningPath = (x1, y1, x2, y2, segments, seed) => {
    let d = `M ${x1} ${y1}`;
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const bx = x1 + (x2 - x1) * t;
      const by = y1 + (y2 - y1) * t;
      const jitter = Math.sin(seed * 17.3 + i * 9.7) * 8;
      const isHorizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
      const px = isHorizontal ? bx : bx + jitter;
      const py = isHorizontal ? by + jitter : by;
      d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    d += ` L ${x2} ${y2}`;
    return d;
  };

  const flicker = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.7));

  return (
    <svg
      width={width + 24}
      height={height + 24}
      viewBox={`-12 -12 ${width + 24} ${height + 24}`}
      style={{
        position: 'absolute',
        top: -12,
        left: -12,
        pointerEvents: 'none',
        zIndex: 10,
        opacity: flicker,
      }}
    >
      <defs>
        <filter id="vpElectricGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={buildLightningPath(0, 0, width, 0, 14, step + 1)} fill="none" stroke="#A6F0FF" strokeWidth="2.5" filter="url(#vpElectricGlow)" />
      <path d={buildLightningPath(0, 0, 0, height, 20, step + 5)} fill="none" stroke="#7AE5FF" strokeWidth="2.5" filter="url(#vpElectricGlow)" />
      <path d={buildLightningPath(width, 0, width, height, 20, step + 9)} fill="none" stroke="#7AE5FF" strokeWidth="2" filter="url(#vpElectricGlow)" opacity="0.75" />
      <path d={buildLightningPath(0, height, width, height, 14, step + 13)} fill="none" stroke="#A6F0FF" strokeWidth="2.5" filter="url(#vpElectricGlow)" />
    </svg>
  );
};

// ---------- Kartu Game Utama ----------
const GameCard = ({ artworkUrl, gameTitle, gameSubtitle, genre, platforms }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const enter = useSpringIn(4, 14, 0.8, 130);

  const slideRaw = interpolate(frame, [58, 90], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const easedSlide = slideRaw < 0.5 ? 2 * slideRaw * slideRaw : -1 + (4 - 2 * slideRaw) * slideRaw;

  const CARD_W = 550;
  const CARD_H = 950;

  const translateX = interpolate(easedSlide, [0, 1], [0, -229]);
  const scale = interpolate(easedSlide, [0, 1], [1.05, 0.98]);
  const rotateY = interpolate(slideRaw, [0, 0.4, 1], [0, 14, 0]);
  const idleBob = Math.sin(frame / 22) * 3.5;

  const imgZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07], {
    extrapolateRight: 'clamp',
  });

  const neonGlow = 28 + 14 * Math.sin(frame / 6);
  const titleFontSize = gameTitle.length > 14 ? 46 : gameTitle.length > 10 ? 54 : 64;

  return (
    <div
      style={{
        position: 'absolute',
        top: 525,
        left: 540 - CARD_W / 2,
        width: CARD_W,
        height: CARD_H,
        transform: `perspective(1300px) translate3d(${translateX}px, ${(1 - enter) * 110 + idleBob}px, 0) scale(${scale * enter}) rotateY(${rotateY}deg)`,
        opacity: enter,
        zIndex: 30,
      }}
    >
      <ElectricBorderOverlay width={CARD_W} height={CARD_H} />

      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 6,
          border: `4px solid ${CYAN_GLOW}`,
          boxSizing: 'border-box',
          overflow: 'hidden',
          boxShadow: `0 0 ${neonGlow}px ${CYAN_GLOW}, 0 0 ${neonGlow * 2.2}px rgba(39, 184, 255, 0.45), inset 0 0 24px rgba(39, 184, 255, 0.25)`,
          background: '#070B14',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            flex: 1,
            overflow: 'hidden',
            background: '#05070C',
          }}
        >
          <Img
            src={artworkUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${imgZoom})`,
            }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(6,9,16,0.12) 0%, rgba(6,9,16,0) 45%, rgba(6,9,16,0.88) 82%, #060910 100%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 14,
              right: 14,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 900,
                fontSize: titleFontSize,
                lineHeight: 0.98,
                letterSpacing: 3,
                color: '#FFFFFF',
                textShadow: '0 4px 20px rgba(0,0,0,0.95)',
              }}
            >
              {gameTitle}
            </div>
            {gameSubtitle && (
              <GoldText size={54} letterSpacing={6} shine={0.5} style={{ marginTop: 2 }}>
                {gameSubtitle}
              </GoldText>
            )}
            <div
              style={{
                marginTop: 10,
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: 23,
                letterSpacing: 8,
                color: CREAM,
                textShadow: '0 2px 10px rgba(0,0,0,0.9)',
              }}
            >
              {genre}
            </div>
          </div>
        </div>

        <div
          style={{
            height: 64,
            background: '#050810',
            borderTop: '1.5px solid rgba(39, 184, 255, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '0 16px',
          }}
        >
          {platforms.map((p) => (
            <div
              key={p}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                color: '#F3F6FA',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontWeight: 800,
                fontSize: 17,
                letterSpacing: 0.8,
                opacity: 0.92,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: CYAN_GLOW,
                  boxShadow: `0 0 6px ${CYAN_GLOW}`,
                }}
              />
              {p}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ---------- Pill Keunggulan Double-Ring Emas + Komet Cahaya ----------
const FeaturePill = ({ icon, topText, mainText, bottomText, highlightNumber, delay, index }) => {
  const frame = useCurrentFrame();
  const enter = useSpringIn(delay, 13, 0.78, 145);
  const idleBob = Math.sin((frame + index * 22) / 18) * 2.5;

  const localFrame = frame - delay;
  const cometOffset = interpolate(localFrame, [0, 38], [1100, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cometOpacity = interpolate(localFrame, [0, 6, 30, 42], [0, 1, 0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const W = 435;
  const H = 152;

  return (
    <div
      style={{
        position: 'relative',
        width: W,
        height: H,
        transform: `translate(${(1 - enter) * 320}px, ${idleBob}px) scale(${0.86 + 0.14 * enter})`,
        opacity: enter,
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`vpPillBorder-${index}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF2BF" />
            <stop offset="50%" stopColor="#B88B36" />
            <stop offset="100%" stopColor="#FFE599" />
          </linearGradient>
          <linearGradient id={`vpPillFill-${index}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B202C" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#0B0E15" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        <rect x="2" y="2" width={W - 4} height={H - 4} rx={(H - 4) / 2} fill="none" stroke={GOLD_LINE} strokeWidth="2" opacity="0.55" />
        <rect x="10" y="10" width={W - 20} height={H - 20} rx={(H - 20) / 2} fill={`url(#vpPillFill-${index})`} stroke={`url(#vpPillBorder-${index})`} strokeWidth="3" />
        <rect
          x="2"
          y="2"
          width={W - 4}
          height={H - 4}
          rx={(H - 4) / 2}
          fill="none"
          stroke="#FFF5C2"
          strokeWidth="5"
          strokeDasharray="160 940"
          strokeDashoffset={cometOffset}
          opacity={cometOpacity}
          style={{ filter: 'drop-shadow(0 0 10px #FFD700)' }}
        />
      </svg>

      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          padding: '0 28px 0 32px',
          boxSizing: 'border-box',
          gap: 18,
        }}
      >
        <div
          style={{
            width: 74,
            height: 74,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transform: `scale(${0.7 + 0.3 * enter})`,
          }}
        >
          {icon}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: highlightNumber ? 'center' : 'flex-start',
            justifyContent: 'center',
            flex: 1,
          }}
        >
          {topText && (
            <span
              style={{
                fontFamily: SERIF,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: 1.5,
                color: CREAM,
                whiteSpace: 'nowrap',
              }}
            >
              {topText}
            </span>
          )}

          {highlightNumber ? (
            <GoldText size={58} letterSpacing={2} shine={0.5} style={{ marginTop: 2 }}>
              {mainText}
            </GoldText>
          ) : (
            <span
              style={{
                fontFamily: SERIF,
                fontWeight: 900,
                fontSize: 33,
                lineHeight: 1.12,
                letterSpacing: 1.5,
                color: CREAM,
                whiteSpace: 'pre-line',
              }}
            >
              {mainText}
            </span>
          )}

          {bottomText && (
            <span
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: 21,
                letterSpacing: 1.5,
                color: GOLD_MID,
                marginTop: 2,
                whiteSpace: 'nowrap',
              }}
            >
              {bottomText}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const FeaturesColumn = ({ features }) => {
  const frame = useCurrentFrame();
  if (frame < 58) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 560,
        left: 610,
        width: 440,
        display: 'flex',
        flexDirection: 'column',
        gap: 38,
        zIndex: 35,
      }}
    >
      {features.slice(0, 4).map((feat, idx) => (
        <FeaturePill
          key={idx}
          icon={renderFeatureIcon(feat.icon)}
          topText={feat.topText}
          mainText={feat.mainText}
          bottomText={feat.bottomText}
          highlightNumber={feat.highlightNumber}
          delay={72 + idx * 20}
          index={idx}
        />
      ))}
    </div>
  );
};

// ---------- Banner CTA Bawah ----------
const BottomCtaBar = ({ ctaText }) => {
  const frame = useCurrentFrame();
  const enter = useSpringIn(152, 13, 0.78, 150);

  const sheen = interpolate((frame - 160) % 85, [0, 38], [-150, 1050], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const minuteAngle = (frame * 8) % 360;
  const hourAngle = (frame * 1.2) % 360;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 62,
        left: 24,
        width: 1032,
        height: 176,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `translateY(${(1 - enter) * 230}px) scale(${0.92 + 0.08 * enter})`,
        opacity: enter,
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 88,
          right: 84,
          height: 104,
          borderRadius: 20,
          background: 'linear-gradient(180deg, #FFF5CC 0%, #E5C270 38%, #B58A37 82%, #7D5817 100%)',
          border: '3px solid #FFF8DE',
          boxShadow: '0 12px 35px rgba(0,0,0,0.85), 0 0 40px rgba(216,177,91,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          paddingLeft: 44,
          paddingRight: 40,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: sheen,
            width: 140,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
            transform: 'skewX(-25deg)',
            pointerEvents: 'none',
          }}
        />
        <span
          style={{
            position: 'relative',
            zIndex: 2,
            fontFamily: SERIF,
            fontWeight: 900,
            fontSize: 42,
            letterSpacing: 2.5,
            color: '#150F03',
            whiteSpace: 'nowrap',
          }}
        >
          {ctaText}
        </span>
      </div>

      {/* Kiri: Medali Mahkota */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: 172,
          height: 172,
          filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.85))',
          zIndex: 5,
        }}
      >
        <svg width={172} height={172} viewBox="0 0 172 172">
          <defs>
            <radialGradient id="vpCoinGold" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF7D6" />
              <stop offset="45%" stopColor="#DEC072" />
              <stop offset="85%" stopColor="#8F6722" />
              <stop offset="100%" stopColor="#5C3E0E" />
            </radialGradient>
            <linearGradient id="vpCrownMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF9E0" />
              <stop offset="55%" stopColor="#D4A94E" />
              <stop offset="100%" stopColor="#7C5616" />
            </linearGradient>
          </defs>
          <circle cx="86" cy="86" r="82" fill="url(#vpCoinGold)" stroke="#FFF5CC" strokeWidth="3.5" />
          <circle cx="86" cy="86" r="71" fill="none" stroke="#6B4A14" strokeWidth="2.5" opacity="0.7" />
          <path
            d="M36 112 L28 60 L60 84 L86 44 L112 84 L144 60 L136 112 Z"
            fill="url(#vpCrownMetal)"
            stroke="#FFF8DE"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="38" y="116" width="96" height="14" rx="5" fill="url(#vpCrownMetal)" stroke="#FFF8DE" strokeWidth="2" />
        </svg>
      </div>

      {/* Kanan: Medali Jam Analog */}
      <div
        style={{
          position: 'absolute',
          right: 0,
          width: 164,
          height: 164,
          filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.85))',
          zIndex: 5,
        }}
      >
        <svg width={164} height={164} viewBox="0 0 164 164">
          <defs>
            <radialGradient id="vpClockFace" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FFF6D1" />
              <stop offset="60%" stopColor="#D7B25E" />
              <stop offset="100%" stopColor="#8E6620" />
            </radialGradient>
          </defs>
          <circle cx="82" cy="82" r="78" fill="url(#vpClockFace)" stroke="#FFF6D1" strokeWidth="3" />
          <circle cx="82" cy="82" r="64" fill="#10141D" stroke="#D8B15B" strokeWidth="3" />
          <circle cx="82" cy="82" r="52" fill="url(#vpClockFace)" />
          {[0, 90, 180, 270].map((deg) => (
            <line
              key={deg}
              x1="82"
              y1="35"
              x2="82"
              y2="44"
              stroke="#1A1305"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${deg} 82 82)`}
            />
          ))}
          <line x1="82" y1="82" x2="82" y2="46" stroke="#161003" strokeWidth="5" strokeLinecap="round" transform={`rotate(${minuteAngle} 82 82)`} />
          <line x1="82" y1="82" x2="82" y2="56" stroke="#161003" strokeWidth="6" strokeLinecap="round" transform={`rotate(${hourAngle} 82 82)`} />
          <circle cx="82" cy="82" r="6" fill="#161003" />
        </svg>
      </div>
    </div>
  );
};

// ---------- Komposisi Utama ----------
export default function JagoPromoVideo(incomingProps) {
  const props = { ...DEFAULT_VIDEO_PROPS, ...incomingProps };
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const pushStart = Math.max(200, durationInFrames - 90);
  const cameraZoom = interpolate(frame, [pushStart, durationInFrames], [1, 1.035], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Smooth fade-out BGM di 0.8 detik terakhir
  const bgmDynamicVolume = (f) => {
    const fadeStart = Math.max(0, durationInFrames - 24);
    const fadeFactor = interpolate(f, [fadeStart, durationInFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (props.bgmVolume ?? 0.22) * fadeFactor;
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_DARK,
        transform: `scale(${cameraZoom})`,
        transformOrigin: 'center center',
      }}
    >
      {/* 1. BGM (loop otomatis jika VO lebih panjang dari 13 detik + fade-out halus di akhir) */}
      {!props.muteAllAudio && props.enableBgm && (
        <Audio src="/video/bgm.wav" loop volume={bgmDynamicVolume} />
      )}

      {/* 2. Voiceover */}
      {!props.muteAllAudio && props.enableNarration && props.narrationUrl && (
        <Audio src={props.narrationUrl} volume={props.narrationVolume} />
      )}

      {/* 3. SFX */}
      {!props.muteAllAudio && props.enableSfx && (
        <>
          <Sequence durationInFrames={35}>
            <Audio src="/video/sfx-impact.wav" volume={0.65} />
          </Sequence>
          <Sequence from={18} durationInFrames={35}>
            <Audio src="/video/sfx-shimmer.wav" volume={0.45} />
          </Sequence>
          <Sequence from={60} durationInFrames={30}>
            <Audio src="/video/sfx-whoosh.wav" volume={0.6} />
          </Sequence>
          <Sequence from={72} durationInFrames={30}>
            <Audio src="/video/sfx-chime-1.wav" volume={0.5} />
          </Sequence>
          <Sequence from={92} durationInFrames={30}>
            <Audio src="/video/sfx-chime-2.wav" volume={0.52} />
          </Sequence>
          <Sequence from={112} durationInFrames={30}>
            <Audio src="/video/sfx-chime-3.wav" volume={0.54} />
          </Sequence>
          <Sequence from={132} durationInFrames={30}>
            <Audio src="/video/sfx-chime-4.wav" volume={0.58} />
          </Sequence>
          <Sequence from={152} durationInFrames={40}>
            <Audio src="/video/sfx-slam.wav" volume={0.72} />
          </Sequence>
        </>
      )}

      {/* 4. Visual */}
      <StageBackground />
      <ReadyStockRibbon line1={props.readyStockLine1} line2={props.readyStockLine2} />
      <Header logoUrl={props.logoUrl} badgeTop={props.badgeTop} headline={props.headline} />
      <GameCard
        artworkUrl={props.artworkUrl}
        gameTitle={props.gameTitle}
        gameSubtitle={props.gameSubtitle}
        genre={props.genre}
        platforms={props.platforms}
      />
      <FeaturesColumn features={props.features} />
      <BottomCtaBar ctaText={props.ctaText} />
    </AbsoluteFill>
  );
}
