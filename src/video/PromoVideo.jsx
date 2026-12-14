import React from 'react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { BadgeCheck, CreditCard, Search, ShoppingBag, ShoppingCart } from 'lucide-react';
import AnimePromo from './AnimePromo';
import JagoPromoVideo, { DEFAULT_VIDEO_PROPS } from './JagoPromoVideo';
import { PaperCut, ShopOrbit, ShopTicket, SignalDrop } from './OriginalPromos';
import PaperCollagePromo from './PaperCollagePromo';
import ReferencePromo from './ReferencePromo';
import { GameAdmitTicket, ShopeeShoppingTicket } from './TicketPromos';
import {
  CLASSIC_VIDEO_TEMPLATE,
  DEFAULT_PURCHASE_TEXT,
  DEFAULT_STORE_TEXT,
  SHOPEE_OUTRO_START,
  SHOPEE_VIDEO_TEMPLATE,
  VIDEO_TEMPLATES,
  getPurchaseStepStarts,
} from './videoTemplates';

const SANS = "'Outfit', 'Arial', sans-serif";
const SERIF = "'Playfair Display', Georgia, serif";
const MONO = "'JetBrains Mono', 'Courier New', monospace";
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const PANEL = { left: 78, right: 78, position: 'absolute' };

function Motion({ children, delay = 0, offset = 46, horizontal = false, style }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 14], [0, 1], {
    ...CLAMP,
    easing: Easing.out(Easing.cubic),
  });
  const axis = horizontal ? 'X' : 'Y';
  return (
    <div style={{ ...style, opacity: progress, transform: `translate${axis}(${(1 - progress) * offset}px)` }}>
      {children}
    </div>
  );
}

function Artwork({ src, style, imageStyle, zoom = 1 }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', backgroundColor: '#10151e', ...style }}>
      <Img
        src={src}
        style={{
          position: 'absolute', inset: 0, height: '100%', width: '100%', objectFit: 'cover',
          objectPosition: 'center 42%', transform: `scale(${zoom})`, ...imageStyle,
        }}
      />
    </div>
  );
}

function Brand({ props, color, plate = '#121827', caption = props.badgeTop }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24, minWidth: 0, color }}>
      <Img src={props.logoUrl} style={{ width: 84, height: 84, objectFit: 'contain', borderRadius: 18, backgroundColor: plate }} />
      <div style={{ fontFamily: MONO, fontSize: 27, fontWeight: 700, letterSpacing: 2, overflowWrap: 'anywhere' }}>
        {caption}
      </div>
    </div>
  );
}

function gameName(props) {
  return [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim();
}

function titleSize(text, size) {
  return Math.max(45, Math.min(size, Math.round(size * 23 / Math.max(1, text.length))));
}

function GameTitle({ props, size, color, family = SANS, style }) {
  const title = gameName(props) || 'NAMA GAME';
  return (
    <h1 style={{
      margin: 0, display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden',
      fontFamily: family, fontWeight: 900, fontSize: titleSize(title, size), lineHeight: 0.99,
      letterSpacing: '-0.035em', color, textTransform: 'uppercase', overflowWrap: 'anywhere', ...style,
    }}>
      {title}
    </h1>
  );
}

function Platforms({ platforms, color, border }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, color }}>
      {platforms.map((platform) => (
        <span key={platform} style={{ padding: '8px 14px', border: `2px solid ${border}`, borderRadius: 10, fontFamily: MONO, fontWeight: 700, fontSize: 23 }}>
          {platform}
        </span>
      ))}
    </div>
  );
}

function FeatureGrid({ features, start, color, accent, background, border, square = false }) {
  const items = features.slice(0, 4).map((feature) =>
    [feature.topText, feature.mainText, feature.bottomText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim());
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {items.map((text, index) => text && (
        <Motion key={index} delay={start + index * 6} offset={22} style={{
          minWidth: 0, minHeight: 92, boxSizing: 'border-box', display: 'flex', alignItems: 'center',
          gap: 14, background, border: `2px solid ${border}`, borderRadius: square ? 0 : 18,
          padding: '14px 18px', color, fontSize: 28, lineHeight: 1, fontWeight: 800,
        }}>
          <BadgeCheck size={29} color={accent} style={{ flexShrink: 0 }} />
          <span style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', overflowWrap: 'anywhere' }}>{text}</span>
        </Motion>
      ))}
    </div>
  );
}

function Banner({ children, color, background, style }) {
  return (
    <div style={{
      padding: '24px 32px', minHeight: 44, textAlign: 'center', fontSize: 34, fontWeight: 900,
      lineHeight: 1.05, overflowWrap: 'anywhere', letterSpacing: 1, borderRadius: 16, background, color, ...style,
    }}>
      {children}
    </div>
  );
}

function CinematicReveal({ props }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1.02, 1.16], CLAMP);
  return (
    <AbsoluteFill style={{ background: '#070b13', fontFamily: SANS, color: '#f7f3eb' }}>
      <Artwork src={props.artworkUrl} zoom={zoom} style={{ position: 'absolute', inset: '0 0 420px' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, #070b13db 0%, #070b130c 23%, #070b1308 32%, #070b1399 47%, #070b13 71%)' }} />
      <div style={{ position: 'absolute', inset: '58px 42px 100px', border: '2px solid #f3d9a84d', pointerEvents: 'none' }} />
      <Motion delay={2} style={{ ...PANEL, top: 96, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 20 }}>
        <Brand props={props} color="#e8c997" />
        <div style={{ color: '#e8c997', fontSize: 25, letterSpacing: 3, fontFamily: MONO }}>
          {[props.readyStockLine1, props.readyStockLine2].filter(Boolean).join(' ')}
        </div>
      </Motion>
      <Motion delay={12} style={{ ...PANEL, bottom: 494, textShadow: '0 4px 22px #070b13' }}>
        <div style={{ fontSize: 28, letterSpacing: 5, fontWeight: 800, color: '#e8c997', marginBottom: 20 }}>{props.headline}</div>
        <GameTitle props={props} size={138} color="#fff6e5" family={SERIF} />
        <p style={{ margin: '25px 0 20px', color: '#e8c997', fontSize: 32, fontWeight: 700 }}>{props.genre}</p>
        <Platforms platforms={props.platforms} color="#f7f3eb" border="#f3d9a86b" />
      </Motion>
      <div style={{ ...PANEL, bottom: 237 }}>
        <FeatureGrid features={props.features} start={43} color="#f7f3eb" accent="#e8c997" background="#121a2b" border="#495061" />
      </div>
      <Motion delay={72} style={{ ...PANEL, bottom: 128 }}>
        <Banner color="#0b1426" background="#efd2a1">{props.ctaText}</Banner>
      </Motion>
    </AbsoluteFill>
  );
}

function ArcadeRush({ props }) {
  const frame = useCurrentFrame();
  const scan = interpolate(frame % 102, [0, 102], [-490, 1200]);
  return (
    <AbsoluteFill style={{
      background: 'repeating-linear-gradient(135deg, #101b29 0px, #101b29 2px, #09121f 2px, #09121f 26px)',
      fontFamily: SANS, color: '#eaffed',
    }}>
      <div style={{ position: 'absolute', top: 145, right: -50, width: 470, height: 1320, transform: 'skewX(-12deg)', background: '#34563a', opacity: 0.5 }} />
      <Motion delay={1} horizontal style={{ ...PANEL, top: 91, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Brand props={props} color="#bbff6b" plate="#1a3029" />
        <div style={{ borderBottom: '5px solid #bbff6b', padding: '14px 0', fontFamily: MONO, fontSize: 24, fontWeight: 800 }}>
          {[props.readyStockLine1, props.readyStockLine2].filter(Boolean).join(' ')}
        </div>
      </Motion>
      <Motion delay={8} horizontal style={{ ...PANEL, top: 226, height: 776, background: '#bbff6b', clipPath: 'polygon(0 0, 100% 0, 100% 85%, 84% 100%, 0 100%)', padding: 9 }}>
        <Artwork src={props.artworkUrl} zoom={1.04} style={{ height: '100%', clipPath: 'polygon(0 0, 100% 0, 100% 85%, 84% 100%, 0 100%)' }} />
        <div style={{ position: 'absolute', left: scan, top: -120, width: 150, height: 1040, background: 'linear-gradient(90deg, transparent, #bbff6b40, transparent)', transform: 'skewX(-18deg)' }} />
      </Motion>
      <Motion delay={16} horizontal style={{ ...PANEL, bottom: 490 }}>
        <div style={{ color: '#bbff6b', fontSize: 27, fontFamily: MONO, fontWeight: 800, marginBottom: 16 }}>{props.headline}</div>
        <GameTitle props={props} size={108} color="#efffeb" />
        <div style={{ margin: '16px 0', fontFamily: MONO, fontSize: 26, fontWeight: 700, color: '#bbff6b' }}>{props.genre}</div>
        <Platforms platforms={props.platforms} color="#dfffb9" border="#688553" />
      </Motion>
      <div style={{ ...PANEL, bottom: 241 }}>
        <FeatureGrid features={props.features} start={37} color="#eaffed" accent="#bbff6b" background="#152635" border="#43595c" square />
      </div>
      <Motion delay={65} horizontal style={{ ...PANEL, bottom: 127 }}>
        <Banner color="#122218" background="#bbff6b" style={{ borderRadius: 0 }}>{props.ctaText}</Banner>
      </Motion>
    </AbsoluteFill>
  );
}

function GameSpotlight({ props }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.08], CLAMP);
  return (
    <AbsoluteFill style={{ background: '#eee9dc', fontFamily: SANS, color: '#14253d' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: 20, height: '100%', background: '#214795' }} />
      <Motion delay={2} style={{ ...PANEL, top: 93, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '2px solid #aaafbb', paddingBottom: 25 }}>
        <Brand props={props} color="#214795" />
        <div style={{ fontSize: 23, fontFamily: MONO, fontWeight: 700, color: '#214795' }}>
          {[props.readyStockLine1, props.readyStockLine2].filter(Boolean).join(' ')}
        </div>
      </Motion>
      <Motion delay={14} style={{ ...PANEL, top: 227 }}>
        <div style={{ fontSize: 25, fontWeight: 800, color: '#214795', letterSpacing: 3, marginBottom: 12 }}>{props.headline}</div>
        <GameTitle props={props} size={105} color="#14253d" />
      </Motion>
      <Motion delay={6} offset={24} style={{ ...PANEL, top: 550, height: 773, padding: 16, background: '#fbf9f0', boxShadow: '0 18px 34px #23396136' }}>
        <Artwork src={props.artworkUrl} zoom={zoom} style={{ height: '100%' }} imageStyle={{ objectPosition: 'center 44%' }} />
        <div style={{ position: 'absolute', bottom: 40, left: 38, fontFamily: MONO, fontWeight: 800, fontSize: 28, color: '#fff', background: '#214795', padding: '12px 20px' }}>
          {props.genre}
        </div>
      </Motion>
      <Motion delay={30} style={{ ...PANEL, bottom: 452 }}>
        <Platforms platforms={props.platforms} color="#214795" border="#7a8cac" />
      </Motion>
      <div style={{ ...PANEL, bottom: 224 }}>
        <FeatureGrid features={props.features} start={43} color="#14253d" accent="#214795" background="#faf7ee" border="#c8c6be" />
      </div>
      <Motion delay={72} style={{ ...PANEL, bottom: 113 }}>
        <Banner color="#fff" background="#214795">{props.ctaText}</Banner>
      </Motion>
    </AbsoluteFill>
  );
}

const STEP_ICONS = [Search, ShoppingCart, CreditCard];

function ShopeeGuide({ props }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { purchaseSteps, shopName, purchaseHeadline, purchaseCta } = props;
  const stepStarts = getPurchaseStepStarts(durationInFrames, purchaseSteps.length);
  const outro = Math.round(durationInFrames * SHOPEE_OUTRO_START);

  return (
    <AbsoluteFill style={{ background: '#fff1e8', fontFamily: SANS, color: '#2b1a15' }}>
      <div style={{ position: 'absolute', inset: '0 0 auto', height: 802, background: 'linear-gradient(135deg, #a62915, #dc4c29 82%)', borderRadius: '0 0 52px 52px' }} />
      <Motion delay={1} style={{ ...PANEL, top: 89 }}>
        <Brand props={props} color="#fff4eb" caption={shopName} plate="#41241e" />
        <h1 style={{ margin: '37px 0 0', maxWidth: 900, color: '#fff4eb', fontWeight: 900, lineHeight: 1.02, fontSize: titleSize(purchaseHeadline, 103), overflowWrap: 'anywhere' }}>
          {purchaseHeadline}
        </h1>
      </Motion>
      <Motion delay={6} style={{ ...PANEL, top: 476, padding: 20, borderRadius: 28, background: '#fffaf5', boxShadow: '0 18px 38px #2b1a153d', display: 'flex', alignItems: 'center', gap: 30, minHeight: 211 }}>
        <Artwork src={props.artworkUrl} style={{ width: 202, height: 223, borderRadius: 18, flexShrink: 0 }} />
        <GameTitle props={props} size={63} color="#2b1a15" />
      </Motion>
      <div style={{ ...PANEL, top: 830, display: 'flex', gap: 12 }}>
        {stepStarts.map((start) => (
          <div key={start} style={{ flex: 1, height: 10, borderRadius: 6, background: frame >= start ? '#af351d' : '#e4baac' }} />
        ))}
      </div>
      <Sequence from={0} durationInFrames={stepStarts[0]} layout="none">
        <Motion delay={5} style={{ ...PANEL, top: 910 }}>
          <div style={{ fontSize: 48, fontWeight: 900, marginBottom: 32 }}>{purchaseSteps.length} langkah pembelian</div>
          {purchaseSteps.map(({ title }, index) => (
            <div key={index} style={{ marginBottom: 18, padding: '26px 32px', borderRadius: 18, background: '#fffaf5', border: '2px solid #e4baac', fontSize: 38, fontWeight: 800 }}>
              <span style={{ color: '#af351d', marginRight: 24, fontFamily: MONO }}>{index + 1}.</span>{title}
            </div>
          ))}
        </Motion>
      </Sequence>
      {purchaseSteps.map(({ title, detail }, index) => {
        const Icon = STEP_ICONS[index] || ShoppingBag;
        return (
          <Sequence key={index} from={stepStarts[index]} durationInFrames={(stepStarts[index + 1] ?? outro) - stepStarts[index]} layout="none">
            <Motion offset={24} style={{ ...PANEL, top: 902, padding: '50px 50px 62px', border: '2px solid #e4baac', borderRadius: 32, background: '#fffaf5' }}>
              <Icon size={85} strokeWidth={1.8} color="#af351d" />
              <div style={{ fontFamily: MONO, color: '#af351d', fontWeight: 800, marginTop: 25, fontSize: 28 }}>LANGKAH {index + 1} / {purchaseSteps.length}</div>
              <h2 style={{ margin: '20px 0 25px', lineHeight: 1.02, fontSize: titleSize(title, 78), fontWeight: 900, overflowWrap: 'anywhere' }}>{title}</h2>
              <p style={{ margin: 0, lineHeight: 1.26, fontSize: 44, fontWeight: 600, overflowWrap: 'anywhere' }}>{detail}</p>
            </Motion>
          </Sequence>
        );
      })}
      <Sequence from={outro} layout="none">
        <Motion style={{ ...PANEL, top: 940, textAlign: 'center' }}>
          <ShoppingBag size={136} strokeWidth={1.4} color="#af351d" />
          <div style={{ fontSize: 62, margin: '24px 0 30px', fontWeight: 900, overflowWrap: 'anywhere' }}>{shopName}</div>
          <Banner color="#fff7ee" background="#af351d" style={{ fontSize: 49 }}>{purchaseCta}</Banner>
        </Motion>
      </Sequence>
    </AbsoluteFill>
  );
}

const NEW_LAYOUTS = {
  'cinematic-reveal': CinematicReveal,
  'arcade-rush': ArcadeRush,
  'game-spotlight': GameSpotlight,
  [SHOPEE_VIDEO_TEMPLATE]: ShopeeGuide,
  'signal-drop': SignalDrop,
  'paper-cut': PaperCut,
  'shopee-shop-ticket': ShopTicket,
  'shopee-shop-orbit': ShopOrbit,
  'zine-blitz': PaperCollagePromo,
  'sticker-stack': PaperCollagePromo,
  'shopee-shop-scrapbook': PaperCollagePromo,
  'shopee-shop-stickers': PaperCollagePromo,
  'game-admit-ticket': GameAdmitTicket,
  'shopee-shopping-ticket': ShopeeShoppingTicket,
};

function PromoAudio({ props, soundtrack, soundtrackFolder }) {
  const { durationInFrames } = useVideoConfig();
  if (props.muteAllAudio) return null;
  const folder = `${import.meta.env.BASE_URL}video/soundtracks/${soundtrackFolder ?? props.videoTemplate}`;
  const includesVoice = Boolean(props.enableNarration && props.narrationUrl);
  const musicVolume = props.bgmVolume * (includesVoice ? 0.72 : 1);
  const cueVolume = includesVoice ? 0.68 : 1;
  const cues = soundtrack ?? [
    ...getPurchaseStepStarts(durationInFrames, props.purchaseSteps.length)
      .map((at) => ({ at, file: 'tap', volume: 0.31 })),
    { at: Math.round(durationInFrames * SHOPEE_OUTRO_START), file: 'done', volume: 0.38 },
  ];
  return (
    <>
      {props.enableBgm && (
        <Audio
          src={`${folder}/music.wav`}
          loop
          volume={(frame) => musicVolume * interpolate(
            frame,
            [0, 6, durationInFrames - 24, durationInFrames],
            [0, 1, 1, 0],
            CLAMP
          )}
        />
      )}
      {includesVoice && <Audio src={props.narrationUrl} volume={props.narrationVolume} />}
      {props.enableSfx && cues.map(({ at, fraction, file, volume }) => {
        const start = fraction === undefined ? at : Math.round(fraction * durationInFrames);
        return (
          <Sequence key={start} from={start} durationInFrames={30}>
            <Audio src={`${folder}/${file}.wav`} volume={volume * cueVolume} />
          </Sequence>
        );
      })}
    </>
  );
}

export default function PromoVideo(incomingProps) {
  const props = { ...DEFAULT_VIDEO_PROPS, ...DEFAULT_PURCHASE_TEXT, ...DEFAULT_STORE_TEXT, ...incomingProps };
  const template = VIDEO_TEMPLATES.find(({ id }) => id === props.videoTemplate);
  const Layout = template?.storyStyle ? ReferencePromo : template?.animeTheme ? AnimePromo : NEW_LAYOUTS[props.videoTemplate];
  if (!Layout || props.videoTemplate === CLASSIC_VIDEO_TEMPLATE) return <JagoPromoVideo {...incomingProps} />;
  const { soundtrack, soundtrackFolder } = template;
  return (
    <>
      <PromoAudio props={props} soundtrack={soundtrack} soundtrackFolder={soundtrackFolder} />
      <Layout props={props} template={template} />
    </>
  );
}
