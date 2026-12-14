import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowUpRight, Gamepad2, ShoppingBag } from 'lucide-react';
import { ANIME_CTA_START, ANIME_DETAILS_START } from './animePromoTemplates';
import TalkingMascot from './TalkingMascot';
import { getMouthOpenness } from './voiceMouth';

const FONT = "'Outfit', 'Arial', sans-serif";
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const INSET = { position: 'absolute', left: 78, right: 78 };

const THEMES = {
  neon: {
    mascot: 'ryo', background: '#0b1d25', ink: '#f1fffa', muted: '#bee8dc', accent: '#c5f65d', actionInk: '#122916',
    panel: '#13313a', line: '#577d76', shadow: '#060d13',
    pattern: 'repeating-linear-gradient(132deg, transparent 0 128px, #7df0c423 130px 134px, transparent 137px 154px)',
    glow: 'radial-gradient(ellipse at 79% 47%, #227f65, transparent 62%)',
    card: { left: 66, top: 213, width: 509, height: 744, borderRadius: 36 },
    pose: { left: 433, top: 50, width: 588, height: 992 }, tilt: -8, panelRadius: 24, entryFrames: 16,
  },
  comic: {
    mascot: 'mira', background: '#f8dedf', ink: '#31203a', muted: '#633b63', accent: '#a52460', actionInk: '#fff3f4',
    panel: '#fff6ea', line: '#bc5683', shadow: '#63334f',
    pattern: 'radial-gradient(circle, #a524603a 3px, transparent 4px)', patternSize: '29px 29px',
    glow: 'radial-gradient(ellipse at 64% 54%, #f4b5de, transparent 67%)',
    card: { left: 517, top: 200, width: 452, height: 720, borderRadius: 6 },
    pose: { left: 37, top: 150, width: 614, height: 897 }, tilt: 8, panelRadius: 6, entryFrames: 21,
  },
  quest: {
    mascot: 'ren', background: '#15192c', ink: '#fff1d4', muted: '#c9c8e9', accent: '#ffd174', actionInk: '#272039',
    panel: '#232948', line: '#7b79a4', shadow: '#0a0b18',
    pattern: 'repeating-radial-gradient(ellipse at 73% 48%, transparent 0 102px, #a6b7ff32 104px 106px, transparent 108px 120px)',
    glow: 'radial-gradient(ellipse at 54% 61%, #505187, transparent 68%)',
    card: { left: 462, top: 124, width: 516, height: 830, borderRadius: '245px 245px 25px 25px' },
    pose: { left: 28, top: 119, width: 604, height: 922 }, tilt: 0, panelRadius: 28, entryFrames: 28,
  },
  market: {
    mascot: 'ryo', background: '#ffdfad', ink: '#3b1b26', muted: '#734029', accent: '#ac2f21', actionInk: '#fff8ed',
    panel: '#fff5db', line: '#bf592e', shadow: '#95472d',
    pattern: 'repeating-conic-gradient(from -45deg at 68% 59%, #ec713237 0deg 9deg, transparent 10deg 25deg)',
    glow: 'radial-gradient(ellipse at 75% 51%, #ffad6b, transparent 67%)',
    card: { left: 63, top: 287, width: 557, height: 611, borderRadius: 56 },
    pose: { left: 449, top: 95, width: 587, height: 949 }, tilt: -6, panelRadius: 38, entryFrames: 14,
  },
  gift: {
    mascot: 'mira', background: '#f1e3fb', ink: '#38224e', muted: '#633f6c', accent: '#7f2b86', actionInk: '#fff6ff',
    panel: '#fff6fd', line: '#ae71af', shadow: '#705087',
    pattern: 'repeating-linear-gradient(0deg, transparent 0 66px, #8959a627 68px 70px), repeating-linear-gradient(90deg, transparent 0 66px, #8959a627 68px 70px)',
    glow: 'radial-gradient(ellipse at 30% 55%, #e6b7ee, transparent 67%)',
    card: { left: 491, top: 293, width: 510, height: 598, borderRadius: 76 },
    pose: { left: 23, top: 112, width: 610, height: 930 }, tilt: 7, panelRadius: 40, entryFrames: 24,
  },
  courier: {
    mascot: 'ren', background: '#12332f', ink: '#fff1d4', muted: '#c4e2cd', accent: '#ffd078', actionInk: '#21351e',
    panel: '#1d463d', line: '#8aa57a', shadow: '#09201d',
    pattern: 'repeating-linear-gradient(0deg, transparent 0 115px, #d7d69b30 117px 119px), repeating-linear-gradient(90deg, transparent 0 159px, #d7d69b22 160px 162px)',
    glow: 'radial-gradient(ellipse at 56% 53%, #416b47, transparent 68%)',
    card: { left: 469, top: 260, width: 531, height: 656, borderRadius: 20 },
    pose: { left: 29, top: 123, width: 613, height: 930 }, tilt: -5, panelRadius: 14, entryFrames: 19,
  },
};

const textClamp = (lines) => ({
  display: '-webkit-box',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: lines,
  overflow: 'hidden',
  overflowWrap: 'anywhere',
});

function Headline({ text, size, min = 44, lines = 2, style }) {
  const fontSize = Math.max(min, Math.min(size, Math.round(size * 25 / Math.max(1, text.length))));
  return (
    <div style={{ ...textClamp(lines), fontSize, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02, ...style }}>
      {text}
    </div>
  );
}

function ArtworkCard({ props, theme, motion }) {
  return (
    <div style={{
      position: 'absolute', ...theme.card, overflow: 'hidden', border: `5px solid ${theme.accent}`,
      backgroundColor: theme.panel, boxShadow: `0px 20px 0px ${theme.shadow}9c`,
      ...motion,
    }}>
      <Img src={props.artworkUrl} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
}

function StoreCard({ props, theme, motion }) {
  const handle = props.storeHandle.trim().replace(/^@+/, '');
  return (
    <div style={{
      position: 'absolute', ...theme.card, boxSizing: 'border-box', overflow: 'hidden', color: theme.ink,
      display: 'flex', flexDirection: 'column', background: theme.panel,
      border: `4px solid ${theme.line}`, boxShadow: `0px 17px 0px ${theme.shadow}72`,
      ...motion,
    }}>
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, padding: '23px 23px',
        color: theme.actionInk, background: theme.accent, fontWeight: 800, fontSize: 32, letterSpacing: 2,
      }}><ShoppingBag size={32} /> SHOPEE</div>
      <div style={{
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', flex: 1,
        padding: '27px 32px 34px', textAlign: 'center', minHeight: 0,
      }}>
        <Img src={props.storeLogoUrl || props.logoUrl} alt="" style={{
          flexShrink: 0, width: 180, height: 180, objectFit: 'contain', borderRadius: 26, backgroundColor: theme.background,
        }} />
        <Headline text={props.storeName || 'Nama toko'} size={57} min={36} style={{ marginTop: 28 }} />
        {handle && <div style={{ ...textClamp(1), color: theme.muted, fontSize: 28, marginTop: 14 }}>@{handle}</div>}
      </div>
    </div>
  );
}

function Stage({ props, isStore, theme, frame, fps, detailsStart, outroStart }) {
  const easing = { ...CLAMP, easing: Easing.out(Easing.cubic) };
  const enter = interpolate(frame, [0, theme.entryFrames], [0, 1], easing);
  const details = interpolate(frame, [detailsStart, detailsStart + 15], [0, 1], easing);
  const closing = interpolate(frame, [outroStart, outroStart + 13], [0, 1], easing);
  const drift = Math.sin(frame / fps * 2.1);
  const side = theme.pose.left > 300 ? 1 : -1;
  const hasVoice = props.enableNarration && props.narrationUrl && !props.muteAllAudio && props.narrationVolume > 0;
  const openness = hasVoice ? getMouthOpenness(props.mouthTrack, frame, fps) : 0;
  const speakingCloseup = hasVoice ? (1 - details) * enter * 0.24 : 0;
  const cardMotion = {
    transform: `translate(${(details - 1 + closing * 0.4) * side * 29}px, ${(1 - enter) * 24 + drift * 8}px) rotate(${theme.tilt - details * theme.tilt * 0.14}deg)`,
    opacity: 0.86 + enter * 0.14 - closing * 0.17,
  };
  const mascotMotion = `translate(${side * ((1 - enter) * 52 + details * 14 - closing * 31)}px, ${(1 - enter) * 29 - drift * 10 + openness * 3}px) rotate(${drift * 0.9}deg) scale(${0.965 + enter * 0.035 + closing * 0.034 + speakingCloseup})`;
  const Art = isStore ? StoreCard : ArtworkCard;
  return (
    <div style={{ position: 'absolute', inset: '402px 0 0' }}>
      <div style={{
        position: 'absolute', left: 130, top: 222, width: 824, height: 707, borderRadius: '50%',
        border: `3px solid ${theme.line}`, transform: `rotate(${theme.tilt * 2}deg)`, opacity: 0.65,
      }} />
      <Art props={props} theme={theme} motion={cardMotion} />
      <TalkingMascot name={theme.mascot} pose={theme.pose} motion={mascotMotion} shadow={theme.shadow} openness={openness} />
    </div>
  );
}

function detailsFor(props, isStore) {
  if (isStore) {
    return props.storeHighlights.map(({ title, detail }) => ({ title: title.trim(), detail: detail.trim() }))
      .filter(({ title, detail }) => title || detail);
  }
  return props.features.map(({ highlightNumber, topText, mainText, bottomText }) => {
    const fragments = highlightNumber ? [mainText, topText, bottomText] : [topText, mainText, bottomText];
    return { title: fragments.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(), detail: '' };
  }).filter(({ title }) => title);
}

function LowerCopy({ props, theme, isStore, intro, outro, title, active, sceneFrame }) {
  const reveal = interpolate(sceneFrame, [0, 10], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const Icon = isStore ? ShoppingBag : Gamepad2;
  const heading = outro ? (isStore ? props.storeCta : 'Cek di Jago Games') : intro ? title : active.title || active.detail;
  const supporting = outro ? (isStore ? props.storeName : props.ctaText) : intro ? (isStore ? props.storeHeadline : props.genre) : active.title && active.detail;

  return (
    <div style={{
      ...INSET, top: 1425, minHeight: 253, padding: '31px 38px', borderRadius: theme.panelRadius,
      boxSizing: 'border-box', backgroundColor: outro ? theme.accent : theme.panel,
      color: outro ? theme.actionInk : theme.ink, border: `3px solid ${outro ? theme.actionInk : theme.line}`,
      boxShadow: `0 12px 0 ${theme.shadow}91`, transform: `translateY(${(1 - reveal) * 24}px)`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        {outro ? <ArrowUpRight size={58} style={{ flexShrink: 0 }} /> : <Icon size={48} color={theme.accent} style={{ flexShrink: 0 }} />}
        <Headline text={heading || title} size={outro ? 70 : 66} style={{ minWidth: 0 }} />
      </div>
      {supporting && <div style={{ ...textClamp(2), fontSize: 31, fontWeight: 700, marginLeft: 76, lineHeight: 1.12, opacity: 0.9 }}>{supporting}</div>}
      {!isStore && !intro && !outro && props.platforms.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 15px', marginLeft: 76, color: theme.muted, fontSize: 25, fontWeight: 800 }}>
          {props.platforms.map((platform) => <span key={platform}>{platform}</span>)}
        </div>
      )}
    </div>
  );
}

export default function AnimePromo({ props, template }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = THEMES[template.animeTheme];
  const isStore = template.kind === 'store';
  const title = isStore
    ? props.storeName.trim() || 'Nama toko'
    : [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim() || 'Game favoritmu';
  const detailsStart = Math.round(durationInFrames * ANIME_DETAILS_START);
  const outroStart = Math.round(durationInFrames * ANIME_CTA_START);
  const intro = frame < detailsStart;
  const outro = frame >= outroStart;
  const details = detailsFor(props, isStore);
  const detailsDuration = (outroStart - detailsStart) / Math.max(1, details.length);
  const detailIndex = Math.max(0, Math.min(details.length - 1, Math.floor((frame - detailsStart) / detailsDuration)));
  const active = details[detailIndex] ?? { title: isStore ? 'Lihat etalase' : 'Lihat detail game', detail: '' };
  const copyFrame = intro ? frame : outro ? frame - outroStart : frame - Math.ceil(detailsStart + detailIndex * detailsDuration);
  const kicker = isStore ? 'TOKO DI SHOPEE' : props.badgeTop;
  const head = intro ? template.animeHook : (isStore ? props.storeHeadline || title : title);

  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: theme.background, color: theme.ink, fontFamily: FONT }}>
      <AbsoluteFill style={{ backgroundImage: theme.glow }} />
      <AbsoluteFill style={{ backgroundImage: theme.pattern, backgroundSize: theme.patternSize }} />
      <Stage props={props} isStore={isStore} theme={theme} frame={frame} fps={fps} detailsStart={detailsStart} outroStart={outroStart} />
      <header style={{ ...INSET, top: 91, display: 'flex', alignItems: 'center', gap: 21 }}>
        <Img src={isStore ? props.storeLogoUrl || props.logoUrl : props.logoUrl} alt="" style={{
          width: 77, height: 77, objectFit: 'contain', borderRadius: 16, backgroundColor: theme.panel, flexShrink: 0,
        }} />
        <div style={{ ...textClamp(1), color: theme.accent, fontSize: 32, fontWeight: 800, letterSpacing: 2 }}>{kicker}</div>
      </header>
      <div style={{ ...INSET, top: 220 }}>
        <Headline text={head} size={118} min={55} />
        {!isStore && intro && props.headline && (
          <div style={{ ...textClamp(1), marginTop: 14, fontWeight: 800, fontSize: 31, color: theme.accent, letterSpacing: 1.5 }}>{props.headline}</div>
        )}
      </div>
      <LowerCopy props={props} theme={theme} isStore={isStore} intro={intro} outro={outro} title={title} active={active} sceneFrame={copyFrame} />
    </AbsoluteFill>
  );
}
