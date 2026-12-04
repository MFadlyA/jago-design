import React from 'react';
import { ArrowDownRight, ArrowUpRight, Check, Heart, MessageCircle, Radio, ShoppingBag, Sparkles, Store } from 'lucide-react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const DARK = '#0b1521';
const SANS = "'Outfit', Arial, sans-serif";
const MONO = "'JetBrains Mono', monospace";
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const INSET = { position: 'absolute', left: 76, right: 76 };

function Rise({ children, delay = 0, style }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 16], [0, 1], {
    ...CLAMP, easing: Easing.out(Easing.cubic),
  });
  return <div style={{ ...style, opacity: progress, transform: `translateY(${(1 - progress) * 60}px)` }}>{children}</div>;
}

function Headline({ children, size = 120, style, lines = 3 }) {
  const text = children || '';
  return (
    <div style={{
      fontSize: Math.max(46, Math.min(size, size * 25 / Math.max(1, text.length))),
      fontWeight: 900, lineHeight: 0.94, letterSpacing: '-0.055em',
      display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden',
      overflowWrap: 'anywhere', ...style,
    }}>
      {text}
    </div>
  );
}

function Cover({ src, style, imageStyle }) {
  return (
    <div style={{ position: 'relative', background: '#142337', overflow: 'hidden', ...style }}>
      <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', ...imageStyle }} />
    </div>
  );
}

function getGameName(props) {
  return [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim() || 'NAMA GAME';
}

function getFeatureCopy(features) {
  return features.map((feature) => [feature.topText, feature.mainText, feature.bottomText]
    .filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
}

function Radar({ frame, opening }) {
  const size = opening ? 980 : 695;
  return (
    <div style={{
      width: size, height: size, position: 'absolute', top: opening ? 420 : 270, left: (1080 - size) / 2,
      borderRadius: '50%', border: '2px solid #94fff280',
      background: 'repeating-radial-gradient(circle, transparent 0px, transparent 88px, #6efde83f 90px, transparent 93px)',
    }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: '50%', transform: `rotate(${frame * 2}deg)`,
        background: 'conic-gradient(from 0deg, #95ffdf82, transparent 17%, transparent 100%)',
      }} />
      <div style={{ position: 'absolute', inset: '50% 0 auto', height: 2, background: '#8cfceb62' }} />
      <div style={{ position: 'absolute', inset: '0 auto 0 50%', width: 2, background: '#8cfceb62' }} />
    </div>
  );
}

export function SignalDrop({ props }) {
  const frame = useCurrentFrame();
  const title = getGameName(props);
  const features = getFeatureCopy(props.features);
  const opening = frame < 104;
  const reveal = interpolate(frame, [0, 24, 104], [0.7, 1, 1.18], CLAMP);

  return (
    <AbsoluteFill style={{ background: '#0b1022', color: '#cafff2', fontFamily: SANS }}>
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, transparent 0px, transparent 34px, #55709a30 35px), repeating-linear-gradient(90deg, transparent 0px, transparent 34px, #55709a30 35px)' }} />
      <Radar frame={frame} opening={opening} />
      <div style={{ ...INSET, top: 88, display: 'flex', justifyContent: 'space-between', alignItems: 'center', font: `700 28px ${MONO}` }}>
        <span style={{ display: 'flex', gap: 14, alignItems: 'center' }}><Radio size={32} /> JAGO GAMES</span>
        <span style={{ color: '#ff84b7' }}>{opening ? 'SIGNAL IN' : 'SIGNAL LOCKED'}</span>
      </div>
      <Sequence from={0} durationInFrames={104} layout="none">
        <Cover src={props.artworkUrl}
          style={{ position: 'absolute', left: 238, top: 609, height: 560, width: 604, borderRadius: '50%', border: '4px solid #9fffe0', transform: `scale(${reveal})` }}
          imageStyle={{ filter: 'saturate(0.8) contrast(1.15)' }} />
        <Rise delay={3} style={{ ...INSET, top: 234 }}>
          <div style={{ color: '#ff84b7', font: `800 34px ${MONO}`, marginBottom: 14 }}>{props.badgeTop}</div>
          <Headline size={129}>Sinyal terdeteksi.</Headline>
        </Rise>
        <Rise delay={36} style={{ ...INSET, top: 1380, color: '#0b1226', background: '#a1ffe1', padding: 27 }}>
          <Headline size={90} lines={2}>{title}</Headline>
        </Rise>
      </Sequence>
      <Sequence from={104} durationInFrames={182} layout="none">
        <Cover src={props.artworkUrl}
          style={{ position: 'absolute', inset: '237px 82px 728px', border: '3px solid #94fff2', clipPath: 'polygon(0 0, 88% 0, 100% 12%, 100% 100%, 0 100%)' }}
          imageStyle={{ objectPosition: 'center 43%', transform: `scale(${1 + (frame - 104) * 0.00045})` }} />
        <Rise style={{ ...INSET, top: 1120, padding: 34, background: '#141e35', borderLeft: '12px solid #ff84b7' }}>
          <div style={{ font: `800 29px ${MONO}`, color: '#ff84b7', marginBottom: 18 }}>{props.genre}</div>
          <Headline size={90} lines={2}>{title}</Headline>
          <div style={{ marginTop: 32, display: 'grid', gap: 15, color: '#d3fef0', fontSize: 31, fontWeight: 800 }}>
            {features.slice(0, 3).map((item, index) => (
              <Rise key={index} delay={18 + index * 14} style={{ borderTop: '1px solid #439f94', paddingTop: 11 }}>
                + {item}
              </Rise>
            ))}
          </div>
        </Rise>
      </Sequence>
      <Sequence from={286} layout="none">
        <Cover src={props.artworkUrl} style={{ position: 'absolute', inset: 0, opacity: 0.27 }}
          imageStyle={{ filter: 'grayscale(0.6)' }} />
        <AbsoluteFill style={{ background: 'linear-gradient(transparent, #0b1022eb 67%)' }} />
        <Rise style={{ ...INSET, top: 800 }}>
          <div style={{ color: '#ff84b7', font: `800 34px ${MONO}`, marginBottom: 25 }}>{props.headline}</div>
          <Headline size={157}>{title}</Headline>
          <div style={{ marginTop: 50, padding: 29, fontSize: 42, fontWeight: 900, color: DARK, background: '#a1ffe1' }}>{props.ctaText}</div>
        </Rise>
      </Sequence>
    </AbsoluteFill>
  );
}

export function PaperCut({ props }) {
  const frame = useCurrentFrame();
  const title = getGameName(props);
  const features = getFeatureCopy(props.features);
  const rotation = Math.sin(frame / 16) * 2;
  return (
    <AbsoluteFill style={{
      backgroundColor: '#f7efb4', color: '#281832', fontFamily: SANS,
      backgroundImage: 'radial-gradient(#5d397640 1.5px, transparent 2px)', backgroundSize: '18px 18px',
    }}>
      <div style={{ ...INSET, top: 76, fontWeight: 900, fontSize: 31, letterSpacing: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>JAGO GAMES</span><Sparkles size={50} />
      </div>
      <Sequence from={0} durationInFrames={120} layout="none">
        <div style={{
          position: 'absolute', left: 89, right: 122, top: 538, height: 940, padding: 24, background: '#ff5ca5',
          transform: `rotate(${-8 + rotation}deg)`, boxShadow: '24px 30px 0 #411abd',
          clipPath: 'polygon(1% 1%, 98% 0, 100% 96%, 0 100%)',
        }}>
          <Cover src={props.artworkUrl} style={{ height: '100%' }} imageStyle={{ objectPosition: 'center 40%' }} />
        </div>
        <Rise style={{ ...INSET, top: 226 }}>
          <div style={{ fontWeight: 900, fontSize: 36, marginBottom: 14, background: '#a7f57b', display: 'inline-block', padding: '10px 22px' }}>{props.headline}</div>
          <Headline size={134}>{title}</Headline>
        </Rise>
        <div style={{
          position: 'absolute', top: 1350, right: 50, background: '#bcff8b', border: '5px solid #281832',
          borderRadius: '50%', width: 313, height: 230, padding: 26, boxSizing: 'border-box',
          display: 'grid', placeItems: 'center', textAlign: 'center', fontSize: 38, lineHeight: 1.03, fontWeight: 900,
          transform: `rotate(${14 + rotation * 2}deg)`,
        }}>{props.genre}</div>
      </Sequence>
      <Sequence from={120} durationInFrames={154} layout="none">
        <Cover src={props.artworkUrl} style={{
          position: 'absolute', top: 180, left: 102, right: 125, height: 600,
          border: '16px solid #fff7da', transform: `rotate(${4 + rotation}deg)`,
          boxShadow: '20px 22px 0 #9c64e0',
        }} />
        <div style={{ ...INSET, top: 864, display: 'grid', gap: 24 }}>
          {features.map((feature, index) => (
            <Rise key={index} delay={index * 12} style={{
              padding: '28px 35px', background: ['#ffa9d0', '#b4f893', '#d2c4ff', '#ffcf71'][index],
              fontSize: 46, lineHeight: 1.05, fontWeight: 900, borderLeft: '10px solid #411abd',
              boxShadow: '8px 10px 0 #38294732',
            }}>{feature}</Rise>
          ))}
        </div>
      </Sequence>
      <Sequence from={274} layout="none">
        <div style={{ position: 'absolute', inset: '214px -72px 368px', transform: 'rotate(-8deg)', background: '#411abd' }} />
        <Rise style={{ ...INSET, top: 576, color: '#f9edb7', transformOrigin: 'center' }}>
          <div style={{ font: `800 34px ${MONO}`, marginBottom: 32 }}>{props.badgeTop}</div>
          <Headline size={170}>{title}</Headline>
        </Rise>
        <Rise delay={13} style={{ ...INSET, top: 1190, padding: 34, background: '#ff73b2', color: '#221333', fontSize: 48, fontWeight: 900, display: 'flex', gap: 20, justifyContent: 'space-between' }}>
          {props.ctaText}<ArrowDownRight size={65} style={{ flexShrink: 0 }} />
        </Rise>
      </Sequence>
    </AbsoluteFill>
  );
}

const SHOP_ICONS = [Store, MessageCircle, Heart];

function StoreBadge({ logo, ink, background, size = 124 }) {
  return (
    <div style={{ width: size, height: size, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: 28, overflow: 'hidden', color: ink, background }}>
      {logo ? <Img src={logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <ShoppingBag size={size * 0.56} strokeWidth={1.9} />}
    </div>
  );
}

function Handle({ value, style }) {
  const handle = value.trim().replace(/^@+/, '');
  return handle && <div style={{ font: `700 28px ${MONO}`, overflowWrap: 'anywhere', ...style }}>@{handle}</div>;
}

export function ShopTicket({ props }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { storeName, storeHandle, storeHeadline, storeCta, storeHighlights, storeLogoUrl } = props;
  const float = Math.sin(frame / 25) * 12;
  return (
    <AbsoluteFill style={{ background: '#fa6943', color: '#381b20', fontFamily: SANS }}>
      <AbsoluteFill style={{ background: 'repeating-linear-gradient(116deg, transparent 0px, transparent 77px, #ffe0aa43 79px, transparent 83px)' }} />
      {[-1, 1].map((side) => (
        <div key={side} style={{
          position: 'absolute', top: 551, left: side < 0 ? -158 : 894, width: 323, height: 323,
          borderRadius: '50%', border: '5px solid #ffe3b8', transform: `translateY(${side * float * 4}px)`,
        }} />
      ))}
      <div style={{
        position: 'absolute', inset: '120px 80px 150px', background: '#fff3d9',
        borderRadius: 36, boxShadow: '18px 27px 0 #903624', transform: `translateY(${float}px)`,
      }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: -13, height: 30, background: 'radial-gradient(circle at 15px 0px, #fff3d9 15px, transparent 16px) repeat-x', backgroundSize: '30px 30px' }} />
        <div style={{ position: 'absolute', left: 55, right: 55, top: 51, display: 'flex', gap: 26, alignItems: 'center' }}>
          <StoreBadge logo={storeLogoUrl} ink="#fff3d9" background="#a9361b" size={105} />
          <div style={{ minWidth: 0 }}>
            <div style={{ font: `800 26px ${MONO}`, color: '#a9361b', marginBottom: 8 }}>TOKO DI SHOPEE</div>
            <Headline size={65} lines={2}>{storeName}</Headline>
            <Handle value={storeHandle} style={{ marginTop: 9 }} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: 48, right: 48, top: 232, borderTop: '5px dashed #d89475' }} />
        <Sequence from={0} durationInFrames={108} layout="none">
          <Rise style={{ position: 'absolute', left: 59, right: 59, top: 422 }}>
            <Headline size={145}>{storeHeadline}</Headline>
            <div style={{ marginTop: 80, fontSize: 42, fontWeight: 900, display: 'flex', gap: 25, alignItems: 'center', color: '#a9361b' }}><ArrowDownRight size={81} /> Kenali toko kami</div>
          </Rise>
        </Sequence>
        <Sequence from={108} durationInFrames={158} layout="none">
          <div style={{ position: 'absolute', left: 57, right: 57, top: 332, display: 'grid', gap: 33 }}>
            {storeHighlights.filter(({ title, detail }) => title || detail).map(({ title, detail }, index) => {
              const Icon = SHOP_ICONS[index];
              return (
                <Rise key={index} delay={index * 16} style={{ borderBottom: '3px solid #d89b7e', padding: '18px 9px 30px', display: 'flex', gap: 24 }}>
                  <Icon size={60} color="#a9361b" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <Headline size={61} lines={2}>{title}</Headline>
                    <div style={{ fontSize: 32, lineHeight: 1.22, marginTop: 13, overflowWrap: 'anywhere' }}>{detail}</div>
                  </div>
                </Rise>
              );
            })}
          </div>
        </Sequence>
        <Sequence from={266} layout="none">
          <Rise style={{ position: 'absolute', left: 56, right: 56, top: 405 }}>
            <div style={{
              width: 184, height: 184, display: 'grid', placeItems: 'center', border: '7px double #a9361b',
              borderRadius: '50%', color: '#a9361b', transform: 'rotate(-12deg)', marginBottom: 30,
            }}><Check size={110} /></div>
            <Headline size={116}>{storeCta}</Headline>
          </Rise>
        </Sequence>
        <div style={{ position: 'absolute', left: 58, right: 58, bottom: 105 }}>
          <div style={{ height: 3, background: '#d89475' }} />
          <div style={{ width: `${frame / durationInFrames * 100}%`, height: 9, background: '#a9361b' }} />
          <div style={{ marginTop: 30, font: `800 26px ${MONO}`, color: '#a9361b' }}>TIKET KUNJUNGAN</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function ShopOrbit({ props }) {
  const frame = useCurrentFrame();
  const { storeName, storeHandle, storeHeadline, storeCta, storeHighlights, storeLogoUrl } = props;
  const highlights = storeHighlights.filter(({ title, detail }) => title || detail);
  const focus = highlights[Math.max(0, Math.min(highlights.length - 1, Math.floor((frame - 115) / 57)))];
  const orbit = frame * 1.9;
  return (
    <AbsoluteFill style={{
      fontFamily: SANS, background: 'radial-gradient(ellipse at 53% 37%, #753cdf 0%, #291959 51%, #100922 93%)',
      color: '#fcf0ff',
    }}>
      <div style={{ ...INSET, top: 84, display: 'flex', justifyContent: 'space-between', alignItems: 'center', font: `800 29px ${MONO}` }}>
        <span>SHOPEE</span><Handle value={storeHandle} style={{ color: '#ffc589', maxWidth: 545 }} />
      </div>
      <div style={{ position: 'absolute', top: 322, left: 125, width: 830, height: 822, display: 'grid', placeItems: 'center' }}>
        {[0, 1, 2].map((index) => (
          <div key={index} style={{
            position: 'absolute', left: 0, right: 0, top: 192 + index * 55, height: 330 + index * 20,
            border: `3px solid ${index === 1 ? '#ffd094' : '#d7acff9c'}`, borderRadius: '50%',
            transform: `rotate(${orbit * (index === 1 ? -1 : 1) + index * 39}deg)`,
          }}>
            <Sparkles size={58} color={index === 1 ? '#ffd094' : '#f3c9ff'} style={{ position: 'absolute', top: -28, left: 378 }} />
          </div>
        ))}
        <div style={{ transform: `translateY(${Math.sin(frame / 10) * 13}px) rotate(${Math.sin(frame / 18) * 8}deg)`, filter: 'drop-shadow(0 26px 35px #140a30b0)' }}>
          <StoreBadge logo={storeLogoUrl} ink="#2b1456" background="#ffbe7f" size={306} />
        </div>
      </div>
      <Sequence from={0} durationInFrames={115} layout="none">
        <Rise style={{ ...INSET, top: 1120, textAlign: 'center' }}>
          <Headline size={139}>{storeHeadline}</Headline>
          <div style={{ marginTop: 29, color: '#ffc589', fontSize: 49, fontWeight: 850 }}>{storeName}</div>
        </Rise>
      </Sequence>
      <Sequence from={115} durationInFrames={170} layout="none">
        {focus && <Rise key={focus.title} style={{ ...INSET, top: 1120, background: '#ecd4ff', color: '#25143c', borderRadius: 42, padding: 42, textAlign: 'center' }}>
          <Headline size={106}>{focus.title}</Headline>
          <div style={{ fontSize: 39, lineHeight: 1.18, marginTop: 20, overflowWrap: 'anywhere' }}>{focus.detail}</div>
        </Rise>}
      </Sequence>
      <Sequence from={285} layout="none">
        <Rise style={{ ...INSET, top: 1060, textAlign: 'center' }}>
          <Headline size={149}>{storeName}</Headline>
          <div style={{ marginTop: 40, padding: '27px 34px', borderRadius: 26, background: '#ffbf86', color: '#25143c', fontSize: 47, fontWeight: 900, display: 'flex', justifyContent: 'space-between', gap: 15 }}>
            {storeCta}<ArrowUpRight size={60} style={{ flexShrink: 0 }} />
          </div>
        </Rise>
      </Sequence>
    </AbsoluteFill>
  );
}
