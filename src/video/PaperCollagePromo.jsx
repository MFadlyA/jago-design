import React from 'react';
import { ArrowDownRight, ArrowUpRight, Heart, MessageCircle, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame } from 'remotion';

const FONT = "'Outfit', Arial, sans-serif";
const MONO = "'JetBrains Mono', monospace";
const TORN = 'polygon(0 2%, 13% 3%, 23% 0, 36% 2%, 54% 0, 67% 3%, 82% 1%, 99% 3%, 100% 96%, 83% 100%, 71% 97%, 61% 99%, 42% 97%, 27% 100%, 15% 97%, 1% 100%)';
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const ICONS = [Store, MessageCircle, Heart];

const STYLES = {
  'zine-blitz': {
    paper: '#dbf5fa', ink: '#122832', accent: '#96f44d', second: '#ff8b82', third: '#9accf8',
    panel: '#194467', texture: 'dots', stacked: false, store: false,
  },
  'sticker-stack': {
    paper: '#221733', ink: '#27163b', accent: '#ffb565', second: '#f8a7d9', third: '#bfafff',
    panel: '#6243ad', texture: 'stars', stacked: true, store: false,
  },
  'shopee-shop-scrapbook': {
    paper: '#fff1cf', ink: '#562c29', accent: '#ffad8e', second: '#f4a5b9', third: '#e9e0a7',
    panel: '#a53f32', texture: 'ruled', stacked: false, store: true,
  },
  'shopee-shop-stickers': {
    paper: '#caf5e3', ink: '#163d37', accent: '#fc8e86', second: '#ffdb7a', third: '#bcb0fb',
    panel: '#216d5f', texture: 'grid', stacked: true, store: true,
  },
};

function PaperTexture({ tone }) {
  const patterns = {
    dots: { backgroundImage: 'radial-gradient(#1437544b 1.5px, transparent 2px)', backgroundSize: '16px 16px' },
    stars: { backgroundImage: 'radial-gradient(#e0caff65 2px, transparent 3px)', backgroundSize: '37px 37px' },
    ruled: { backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 63px, #ab614e35 64px, transparent 66px)' },
    grid: {
      backgroundImage: 'linear-gradient(90deg, #388e7225 2px, transparent 2px), linear-gradient(#388e7225 2px, transparent 2px)',
      backgroundSize: '78px 78px',
    },
  };
  return <AbsoluteFill style={{ backgroundColor: tone.paper, ...patterns[tone.texture] }} />;
}

function PopIn({ children, delay = 0, angle = 0, style }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 17], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ ...style, opacity: progress, transform: `translateY(${(1 - progress) * 85}px) rotate(${angle * progress}deg) scale(${0.91 + progress * 0.09})` }}>
      {children}
    </div>
  );
}

function Title({ children, size, color, lines = 3 }) {
  const text = children || '';
  return (
    <div style={{
      color, fontSize: Math.max(46, Math.min(size, (size * 26) / Math.max(1, text.length))),
      fontWeight: 900, lineHeight: 0.96, letterSpacing: '-0.05em', overflowWrap: 'anywhere',
      display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden',
    }}>
      {text}
    </div>
  );
}

function Tape({ color, style }) {
  return <div style={{
    width: 170, height: 55, background: color, clipPath: 'polygon(0 7%, 98% 0%, 91% 49%, 99% 97%, 2% 100%, 7% 58%)',
    position: 'absolute', ...style,
  }} />;
}

function CollageMedia({ props, tone, small = false }) {
  const frame = useCurrentFrame();
  const width = small ? 478 : tone.stacked ? 748 : 764;
  const height = small ? 336 : tone.store ? 540 : 735;
  const angle = (tone.stacked ? 7 : -7) + Math.sin(frame / 17) * 1.8;
  const stage = small
    ? { left: tone.stacked ? 70 : 490, top: 233 }
    : { left: tone.stacked ? 194 : 126, top: tone.stacked ? 492 : 531 };
  const source = tone.store ? props.storeLogoUrl : props.artworkUrl;
  const StoreIcon = tone.stacked ? Store : ShoppingBag;

  return (
    <div style={{ position: 'absolute', width, height, ...stage, transform: `rotate(${angle}deg)` }}>
      <div style={{ position: 'absolute', inset: 0, background: tone.third, transform: 'translate(-44px, 27px) rotate(-9deg)', clipPath: TORN }} />
      <div style={{ position: 'absolute', inset: 0, background: tone.second, transform: 'translate(36px, -28px) rotate(8deg)', clipPath: TORN }} />
      <div style={{
        position: 'absolute', inset: 0, padding: small ? 15 : 24, boxSizing: 'border-box',
        background: '#fff9ed', boxShadow: '12px 18px 0 #00000048',
        borderRadius: tone.stacked ? 43 : 5,
      }}>
        <div style={{
          width: '100%', height: '100%', overflow: 'hidden', display: 'grid', placeItems: 'center',
          borderRadius: tone.stacked ? 29 : 0, background: tone.store ? tone.panel : '#36254a',
        }}>
          {source ? <Img src={source} style={{ height: '100%', width: '100%', objectFit: tone.store ? 'contain' : 'cover', objectPosition: 'center 40%' }} />
            : <StoreIcon size={small ? 172 : 285} color={tone.accent} strokeWidth={1.6} />}
        </div>
      </div>
      <Tape color={tone.accent} style={{ top: -18, left: 32, transform: 'rotate(-12deg)' }} />
      {!small && <Tape color={tone.accent} style={{ bottom: -22, right: 50, transform: 'rotate(-17deg)' }} />}
    </div>
  );
}

function getCopy(props, store) {
  if (store) {
    return {
      name: props.storeName, headline: props.storeHeadline, cta: props.storeCta,
      handle: props.storeHandle.trim().replace(/^@+/, ''),
      items: props.storeHighlights.filter(({ title, detail }) => title.trim() || detail.trim()),
    };
  }
  const name = [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim() || 'NAMA GAME';
  return {
    name, headline: props.headline, cta: props.ctaText, handle: '',
    items: props.features.map(({ mainText, topText, bottomText }) => ({
      title: [topText, mainText, bottomText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(),
    })).filter(({ title }) => title),
  };
}

function MessageSheet({ copy, tone }) {
  const colors = [tone.accent, tone.second, tone.third, '#fff5e0'];
  return (
    <div style={{
      position: 'absolute', top: 695, left: 77, right: 77, display: 'grid', gap: 24,
      gridTemplateColumns: tone.stacked ? 'minmax(0, 1fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
    }}>
      {copy.items.slice(0, 4).map(({ title, detail }, index) => {
        const Icon = tone.store ? ICONS[index] : Sparkles;
        return (
          <PopIn key={index} delay={6 + index * 12} angle={index % 2 ? 2.1 : -1.9} style={{
            background: colors[index], color: tone.ink, borderRadius: tone.stacked ? 25 : 0,
            border: `3px solid ${tone.ink}`, boxShadow: '8px 10px 0 #0000003a',
            padding: tone.stacked ? 28 : '25px 34px', minHeight: tone.stacked ? 192 : 100,
            display: tone.stacked ? 'block' : 'flex', alignItems: 'center', gap: 26,
          }}>
            <Icon size={tone.stacked ? 53 : 49} strokeWidth={2} style={{ flexShrink: 0, marginBottom: tone.stacked ? 14 : 0 }} />
            <div style={{ minWidth: 0 }}>
              <Title size={tone.stacked ? 43 : 52} color={tone.ink} lines={2}>{title}</Title>
              {detail && <div style={{ fontSize: tone.stacked ? 28 : 31, fontWeight: 650, lineHeight: 1.15, marginTop: 10, overflowWrap: 'anywhere' }}>{detail}</div>}
            </div>
          </PopIn>
        );
      })}
    </div>
  );
}

export default function PaperCollagePromo({ props }) {
  const frame = useCurrentFrame();
  const tone = STYLES[props.videoTemplate];
  const copy = getCopy(props, tone.store);
  const brand = tone.store ? 'TOKO DI SHOPEE' : 'JAGO GAMES';
  const firstTitle = tone.store ? copy.headline : copy.name;
  const firstKicker = tone.store ? copy.name : copy.headline;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', fontFamily: FONT }}>
      <PaperTexture tone={tone} />
      <div style={{ position: 'absolute', inset: '92px 77px auto', display: 'flex', justifyContent: 'space-between', gap: 28, alignItems: 'center' }}>
        <div style={{ padding: '11px 23px', background: tone.accent, color: tone.ink, font: `900 28px ${MONO}`, transform: 'rotate(-3deg)' }}>
          {brand}
        </div>
        {copy.handle && <div style={{ color: tone.ink, background: '#fff9ed', padding: '10px 18px', font: `800 26px ${MONO}`, overflowWrap: 'anywhere' }}>@{copy.handle}</div>}
      </div>
      <Sequence from={0} durationInFrames={112} layout="none">
        <PopIn delay={3} angle={tone.stacked ? -5 : 2} style={{
          position: 'absolute', top: 204, left: 77, right: tone.stacked ? 232 : 77,
          background: tone.stacked ? tone.third : '#fff9ed', color: tone.ink, padding: 31,
          boxShadow: '10px 12px 0 #00000037', zIndex: 2,
        }}>
          <div style={{ font: `900 29px ${MONO}`, marginBottom: 15, overflowWrap: 'anywhere' }}>{firstKicker}</div>
          <Title size={tone.stacked ? 105 : 127} color={tone.ink}>{firstTitle}</Title>
        </PopIn>
        <CollageMedia props={props} tone={tone} />
        <PopIn delay={20} angle={tone.stacked ? 8 : -8} style={{
          position: 'absolute', top: tone.store ? 1030 : 1213, right: tone.stacked ? 525 : 88,
          maxWidth: 365, padding: '25px 30px', border: `4px solid ${tone.ink}`, borderRadius: 46,
          background: tone.accent, color: tone.ink, fontSize: 36, fontWeight: 900, overflowWrap: 'anywhere',
          display: 'flex', alignItems: 'center', gap: 16,
        }}>
          <Sparkles size={49} style={{ flexShrink: 0 }} />
          {tone.store ? copy.items[0]?.title : props.genre}
        </PopIn>
        <PopIn delay={31} angle={tone.stacked ? -2 : 1} style={{
          position: 'absolute', left: 76, right: 76, bottom: tone.store ? 340 : 215,
          display: 'flex', flexWrap: 'wrap', gap: 13,
        }}>
          {tone.store ? (
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20,
              padding: '20px 27px', color: tone.ink, background: tone.third, border: `3px solid ${tone.ink}`,
              borderRadius: tone.stacked ? 28 : 0, fontSize: 36, fontWeight: 900, overflowWrap: 'anywhere',
            }}>
              <span style={{ minWidth: 0 }}>{copy.cta}</span>
              <ArrowUpRight size={42} style={{ flexShrink: 0 }} />
            </div>
          ) : props.platforms.map((platform) => (
            <span key={platform} style={{
              color: tone.ink, background: '#fff9ed', border: `2px solid ${tone.ink}`,
              borderRadius: tone.stacked ? 18 : 0, padding: '10px 18px', font: `800 25px ${MONO}`,
            }}>
              {platform}
            </span>
          ))}
        </PopIn>
      </Sequence>
      <Sequence from={112} durationInFrames={160} layout="none">
        <CollageMedia props={props} tone={tone} small />
        <PopIn style={{
          position: 'absolute', top: 279, left: tone.stacked ? 558 : 78, right: tone.stacked ? 73 : 580,
          background: tone.panel, padding: 23, color: '#fff8eb',
        }}>
          <Title size={59} color="#fff8eb" lines={3}>{copy.name}</Title>
        </PopIn>
        <MessageSheet copy={copy} tone={tone} />
      </Sequence>
      <Sequence from={272} layout="none">
        <div style={{
          position: 'absolute', inset: '278px -56px 324px', background: tone.panel, clipPath: TORN,
          transform: `rotate(${tone.stacked ? 8 : -7}deg)`,
        }} />
        <PopIn delay={4} angle={tone.stacked ? -5 : 4} style={{
          position: 'absolute', top: 470, left: 73, right: 73, padding: 34, background: tone.second, color: tone.ink,
          borderRadius: tone.stacked ? 30 : 0, boxShadow: '14px 18px 0 #00000040',
        }}>
          <Title size={145} color={tone.ink}>{copy.name}</Title>
        </PopIn>
        <PopIn delay={16} angle={tone.stacked ? 4 : -3} style={{
          position: 'absolute', top: 1084, left: 77, right: 77, padding: '25px 34px', background: tone.accent, color: tone.ink,
          borderRadius: tone.stacked ? 48 : 0, fontSize: 46, fontWeight: 900, lineHeight: 1.05,
          display: 'flex', gap: 20, alignItems: 'center', justifyContent: 'space-between', overflowWrap: 'anywhere',
        }}>
          <span style={{ minWidth: 0 }}>{copy.cta}</span>
          {tone.stacked ? <ArrowDownRight size={62} style={{ flexShrink: 0 }} /> : <ArrowUpRight size={62} style={{ flexShrink: 0 }} />}
        </PopIn>
        <Sparkles size={115} color={tone.third} style={{ position: 'absolute', right: 102, top: 876, transform: `rotate(${frame * 2}deg)` }} />
      </Sequence>
    </AbsoluteFill>
  );
}
