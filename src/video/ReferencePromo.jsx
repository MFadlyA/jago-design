import React, { useMemo } from 'react';
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowUpRight, Gamepad2, Heart, MessageCircle, ShoppingBag } from 'lucide-react';
import { buildReferencePromoTimeline } from './referencePromoTemplates';
import TalkingMascot from './TalkingMascot';
import { getMouthOpenness } from './voiceMouth';

const FONT = "'Outfit', 'Arial', sans-serif";
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const INSET = { position: 'absolute', left: 80, right: 80 };
const ASSETS = `${import.meta.env.BASE_URL}video/reference-promos`;

const THEMES = {
  game: {
    photo: 'game-desk', mascot: 'ryo', label: 'JAGO GAMES',
    night: '#091827', shadow: '#070e19', panel: '#142c3b', rule: '#628c9a',
    accent: '#88f2e6', ink: '#102831', paper: '#e9f1ec',
  },
  store: {
    photo: 'shop-desk', mascot: 'mira', label: 'TOKO DI SHOPEE',
    night: '#351d22', shadow: '#210d15', panel: '#4d2d32', rule: '#a97768',
    accent: '#ffc180', ink: '#462528', paper: '#fff1da',
  },
};

const POSES = {
  intro: { left: 215, top: 942, width: 712, height: 1170 },
  catalog: { left: 676, top: 1130, width: 341, height: 643 },
  details: { left: 66, top: 1147, width: 445, height: 797 },
  close: { left: 403, top: 1000, width: 590, height: 1040 },
};

const CAPTION_TOP = { intro: 864, catalog: 948, details: 886, close: 900 };

const clampText = (lines) => ({
  display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines,
  overflow: 'hidden', overflowWrap: 'anywhere',
});

function photoUrl(theme) {
  return `${ASSETS}/${theme.photo}.png`;
}

function Backdrop({ src, theme, shotFrame, camera = 0, shade = 0.44 }) {
  const angle = camera ? -1.6 : 1.4;
  const move = interpolate(shotFrame, [0, 230], [0, 1], CLAMP);
  return (
    <>
      <Img src={src} alt="" style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
        transform: `scale(${1.08 + 0.12 * move}) translate(${(camera ? 22 : -22) * move}px, ${-32 * move}px) rotate(${angle}deg)`,
        filter: camera ? 'saturate(.88) contrast(1.1)' : 'saturate(.95)',
      }} />
      <AbsoluteFill style={{ backgroundColor: theme.night, opacity: shade }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${theme.shadow}b8, transparent 31%, ${theme.shadow}80 58%, ${theme.shadow}d6)` }} />
    </>
  );
}

function CoverTile({ src, theme, style }) {
  return (
    <div style={{
      position: 'relative', overflow: 'hidden', borderRadius: 24,
      border: `4px solid ${theme.rule}`, background: theme.panel,
      boxShadow: `0 16px 36px ${theme.shadow}a6`, ...style,
    }}>
      <Img src={src} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
}

function Intro({ props, theme, isStore, title, shotFrame }) {
  const enter = interpolate(shotFrame, [0, 16], [35, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Backdrop src={photoUrl(theme)} theme={theme} shotFrame={shotFrame} shade={isStore ? 0.46 : 0.37} />
      {isStore ? (
        <div style={{
          position: 'absolute', top: 400 + enter, left: 142, width: 780, transform: 'rotate(-6deg)',
          boxSizing: 'border-box', padding: '32px 48px', borderRadius: 16,
          border: `4px solid ${theme.accent}`, background: theme.paper, color: theme.ink,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24,
          boxShadow: `15px 18px 0 ${theme.shadow}a3`,
        }}>
          <ShoppingBag size={68} strokeWidth={2.4} style={{ flexShrink: 0 }} />
          <span style={{ ...clampText(2), fontWeight: 900, fontSize: 62, lineHeight: 1 }}>{title}</span>
        </div>
      ) : (
        <>
          <CoverTile src={props.artworkUrl} theme={theme} style={{
            position: 'absolute', top: 294 + enter, left: 539, width: 386, height: 545,
            transform: 'rotate(14deg) scale(.92)', filter: 'brightness(.56) saturate(.63)',
          }} />
          <CoverTile src={props.artworkUrl} theme={theme} style={{
            position: 'absolute', top: 329 + enter, left: 127, width: 536, height: 515,
            transform: 'rotate(-7deg)', borderColor: theme.accent,
          }} />
        </>
      )}
    </>
  );
}

function Catalog({ props, theme, isStore, title, shotFrame, rows }) {
  const pan = interpolate(shotFrame, [0, 290], [38, -118], CLAMP);
  const Icon = isStore ? ShoppingBag : Gamepad2;
  return (
    <>
      <Backdrop src={photoUrl(theme)} theme={theme} shotFrame={shotFrame} camera={1} shade={0.48} />
      <div style={{
        position: 'absolute', left: 66, right: 65, top: 283, height: 1135, overflow: 'hidden',
        transform: 'rotate(-3deg)', borderRadius: 33, background: theme.panel,
        border: `4px solid ${theme.rule}`, boxShadow: `0 18px 55px ${theme.shadow}db`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '28px 39px', borderBottom: `3px solid ${theme.rule}` }}>
          <Icon size={45} color={theme.accent} />
          <div style={{ color: theme.accent, fontWeight: 850, letterSpacing: 3, fontSize: 37 }}>
            {isStore ? 'ETALASE TOKO' : 'PILIHAN GAME'}
          </div>
        </div>
        <div style={{ height: 1035, overflow: 'hidden' }}>
          <div style={{ margin: 33, transform: `translateY(${pan}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 32, marginBottom: 30, minHeight: 295 }}>
              {isStore ? (
                <Img src={props.storeLogoUrl || props.logoUrl} alt="" style={{
                  width: 215, height: 215, objectFit: 'contain', backgroundColor: theme.night, borderRadius: 42,
                }} />
              ) : (
                <CoverTile src={props.artworkUrl} theme={theme} style={{ width: 226, height: 286, flexShrink: 0 }} />
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ ...clampText(3), fontSize: 67, fontWeight: 900, color: '#fff6e8', lineHeight: 0.99 }}>{title}</div>
                <div style={{ ...clampText(1), fontSize: 29, color: theme.accent, marginTop: 21 }}>
                  {isStore ? props.storeHandle.trim() && `@${props.storeHandle.trim().replace(/^@+/, '')}` : props.genre}
                </div>
              </div>
            </div>
            {rows.map(({ text, icon: RowIcon }, index) => (
              <div key={index} style={{
                display: 'flex', alignItems: 'center', gap: 24, minHeight: 122, marginBottom: 16, padding: '15px 24px',
                border: `2px solid ${theme.rule}`, background: theme.night, borderRadius: 15,
                color: '#fff5ed', fontSize: 37, fontWeight: 760,
              }}>
                <RowIcon size={35} color={theme.accent} style={{ flexShrink: 0 }} />
                <span style={clampText(2)}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function Details({ props, theme, isStore, shotFrame, take, row }) {
  const cut = take % 2;
  const source = !isStore && cut ? props.artworkUrl : photoUrl(theme);
  const slide = interpolate(shotFrame, [0, 24], [48, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <>
      <Backdrop src={source} theme={theme} shotFrame={shotFrame} camera={cut} shade={isStore ? 0.42 : 0.34} />
      <div style={{
        ...INSET, top: 348 + slide, padding: '25px 34px', transform: `rotate(${cut ? -4 : 3}deg)`,
        color: theme.ink, backgroundColor: theme.accent, boxShadow: `11px 12px 0 ${theme.shadow}`,
      }}>
        <div style={{ ...clampText(2), fontSize: 52, lineHeight: 1.03, fontWeight: 900 }}>{row.text}</div>
      </div>
    </>
  );
}

function Close({ props, theme, isStore }) {
  const callToAction = isStore ? props.storeCta || 'Kunjungi toko di Shopee' : 'Cek di Jago Games';
  return (
    <>
      <AbsoluteFill style={{ backgroundColor: theme.paper }} />
      <AbsoluteFill style={{
        opacity: 0.59,
        backgroundImage: `repeating-linear-gradient(0deg, transparent 0 66px, ${theme.rule}65 67px 69px), linear-gradient(135deg, #ffffff40 40%, ${theme.rule}45 41%, #ffffff24 56%, transparent 74%)`,
      }} />
      <div style={{ position: 'absolute', left: 122, top: 0, bottom: 0, width: 3, backgroundColor: `${theme.rule}85` }} />
      <div style={{
        ...INSET, top: 452, color: theme.ink, backgroundColor: theme.accent, border: `4px solid ${theme.ink}`,
        boxShadow: `13px 14px 0 ${theme.ink}`, padding: '39px 42px', transform: 'rotate(-3deg)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24,
      }}>
        <div style={{ ...clampText(2), fontWeight: 900, fontSize: 66, lineHeight: 1.02 }}>{callToAction}</div>
        <ArrowUpRight size={72} strokeWidth={2.5} style={{ flexShrink: 0 }} />
      </div>
    </>
  );
}

function Caption({ text, theme, phase, frame, length }) {
  const words = text.toLocaleUpperCase('id-ID').split(' ');
  const active = Math.min(words.length - 1, Math.max(0, Math.floor(frame / Math.max(1, length) * words.length)));
  const pop = interpolate(frame, [0, 4], [0.95, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const paper = phase === 'close';
  const size = Math.max(59, Math.min(92, Math.round(92 * 30 / Math.max(1, text.length))));
  return (
    <div style={{
      ...INSET, top: CAPTION_TOP[phase], display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14, rowGap: 3,
      transform: `translateY(-50%) scale(${pop})`, textAlign: 'center', fontSize: size, fontWeight: 900,
      letterSpacing: '-0.022em', lineHeight: 1.04, color: paper ? theme.ink : '#fffdf6',
      textShadow: paper ? '0 3px 0 #ffffffb0' : '0 5px 0 #080d17, 0 8px 20px #000000cf',
    }}>
      {words.map((word, index) => (
        <span key={index} style={{
          maxWidth: '100%', overflowWrap: 'anywhere',
          padding: paper ? '0 6px' : undefined,
          ...(index === active ? (paper ? { color: theme.paper, backgroundColor: theme.ink } : { color: theme.accent }) : {}),
        }}>{word}{index < words.length - 1 ? ' ' : ''}</span>
      ))}
    </div>
  );
}

function catalogRows(props, isStore) {
  const rows = isStore
    ? props.storeHighlights.map(({ title, detail }, index) => ({ text: title.trim() || detail.trim(), icon: [ShoppingBag, MessageCircle, Heart][index % 3] }))
    : [
      { text: props.platforms.join('  /  '), icon: Gamepad2 },
      ...props.features.map(({ topText, mainText, bottomText, highlightNumber }) => ({
        text: (highlightNumber ? [mainText, topText, bottomText] : [topText, mainText, bottomText])
          .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(), icon: Gamepad2,
      })),
    ];
  return rows.filter(({ text }) => text);
}

export default function ReferencePromo({ props, template }) {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const theme = THEMES[template.storyStyle];
  const isStore = template.storyStyle === 'store';
  const { cues, cuts } = useMemo(() => buildReferencePromoTimeline(template.storyStyle, props, durationInFrames, fps), [template.storyStyle, props, durationInFrames, fps]);
  const take = Math.max(0, cues.findLastIndex(({ start }) => frame >= start));
  const cue = cues[take];
  const captionVisible = cue && frame < cue.end;
  const shot = cuts.findLast(({ start }) => frame >= start) ?? cuts[0];
  const phase = shot.scene;
  const shotFrame = frame - shot.start;
  const title = isStore ? props.storeName.trim() || 'Nama toko' : [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim() || 'Game pilihan';
  const showMouth = props.enableNarration && props.narrationUrl && !props.muteAllAudio && props.narrationVolume > 0;
  const openness = showMouth ? getMouthOpenness(props.mouthTrack, frame, fps) : 0;
  const drift = Math.sin(frame / fps * 2.6);
  const rows = catalogRows(props, isStore);
  const details = rows.length ? rows[Math.floor(take / 2) % rows.length] : { text: isStore ? 'Lihat etalase' : 'Cek detail game' };
  const closing = phase === 'close';

  return (
    <AbsoluteFill style={{ backgroundColor: theme.night, overflow: 'hidden', fontFamily: FONT }}>
      {phase === 'intro' && <Intro props={props} theme={theme} isStore={isStore} title={title} shotFrame={shotFrame} />}
      {phase === 'catalog' && <Catalog props={props} theme={theme} isStore={isStore} title={title} shotFrame={shotFrame} rows={rows} />}
      {phase === 'details' && <Details props={props} theme={theme} isStore={isStore} shotFrame={frame - (cue?.start ?? shot.start)} take={take} row={details} />}
      {closing && <Close props={props} theme={theme} isStore={isStore} />}
      <TalkingMascot name={theme.mascot} pose={POSES[phase]} shadow={theme.shadow} openness={openness}
        motion={`translateY(${drift * 7 + openness * 3}px) rotate(${drift * 0.8}deg)`} />
      <header style={{ ...INSET, top: 102, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Img src={isStore ? props.storeLogoUrl || props.logoUrl : props.logoUrl} alt="" style={{
          width: 88, height: 88, objectFit: 'contain', borderRadius: 19, background: theme.night, flexShrink: 0,
        }} />
        <div style={{
          color: closing ? theme.ink : '#fff8ea', fontSize: 36, fontWeight: 900, letterSpacing: 2.6,
          textShadow: closing ? 'none' : '0 4px 15px #13111c',
        }}>{theme.label}</div>
      </header>
      {captionVisible && <Caption text={cue.text} theme={theme} phase={phase} frame={frame - cue.start} length={cue.end - cue.start} />}
    </AbsoluteFill>
  );
}
