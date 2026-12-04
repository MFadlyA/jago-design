import React from 'react';
import { ArrowUpRight, CircleCheck, Heart, MessageCircle, ShoppingBag, Sparkles, Store, Ticket } from 'lucide-react';
import { AbsoluteFill, Easing, Img, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Outfit', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'Courier New', monospace";
const CLAMP = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
const SHOW_DETAILS_AT = 116;
const DETACH_AT = 270;
const STORE_ICONS = [Store, MessageCircle, Heart];
const GAME = { background: '#0e2924', ticket: '#e9f7d1', ink: '#153a30', line: '#8ca780', accent: '#dad86b', stripe: '#255440' };
const SHOP = { background: '#50213a', ticket: '#fff3ea', ink: '#64273a', line: '#c68d9b', accent: '#ffc0cf', stripe: '#8c3d61' };

function Title({ children, size, lines = 2, color }) {
  const text = children || '';
  const longestWord = Math.max(1, ...text.split(/\s+/).map((word) => word.length));
  return (
    <div style={{
      color, fontWeight: 900, lineHeight: 0.98, letterSpacing: '-0.045em', overflowWrap: 'anywhere',
      fontSize: Math.max(37, Math.min(size, size * 29 / Math.max(1, text.length), 840 / longestWord)),
      display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines, overflow: 'hidden',
    }}>
      {text}
    </div>
  );
}

function Reveal({ children, delay = 0, distance = 46, style }) {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 14], [0, 1], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ ...style, opacity: progress, transform: `translateY(${distance * (1 - progress)}px)` }}>
      {children}
    </div>
  );
}

function TicketStage({ theme, children, stub }) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const arrival = interpolate(frame, [0, 19], [165, 0], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const detached = interpolate(frame, [DETACH_AT, DETACH_AT + 21], [0, 46], { ...CLAMP, easing: Easing.out(Easing.cubic) });
  const scallop = `radial-gradient(circle at center, ${theme.background} 9px, transparent 10px) center top / 29px 29px repeat-y`;

  return (
    <AbsoluteFill style={{
      fontFamily: FONT, color: theme.ink, backgroundColor: theme.background, overflow: 'hidden',
      backgroundImage: `repeating-linear-gradient(133deg, transparent 0 20px, ${theme.stripe}77 20px 22px, transparent 22px 64px)`,
    }}>
      <div style={{
        position: 'absolute', inset: '106px 79px 104px',
        transform: `translateY(${arrival + Math.sin(frame / 25) * 8}px)`,
      }}>
        <div style={{ position: 'absolute', inset: '0 0 341px', background: theme.ticket, borderRadius: '32px 32px 0 0', boxShadow: '19px 20px 0 #15121d48', overflow: 'hidden' }}>
          {children}
          <div style={{ position: 'absolute', inset: '18px auto 18px -14px', width: 29, background: scallop }} />
          <div style={{ position: 'absolute', inset: '18px -14px 18px auto', width: 29, background: scallop }} />
        </div>
        <div style={{
          position: 'absolute', inset: 'auto 0 0', height: 341, borderRadius: '0 0 32px 32px',
          background: theme.accent, boxShadow: '19px 20px 0 #15121d48', overflow: 'hidden',
          transform: `translateY(${detached}px) rotate(${detached * -0.055}deg)`,
        }}>
          <div style={{ position: 'absolute', left: 31, right: 31, top: 12, borderTop: `4px dashed ${theme.line}` }} />
          <div style={{ position: 'absolute', left: -21, top: -21, width: 42, height: 42, borderRadius: '50%', background: theme.background }} />
          <div style={{ position: 'absolute', right: -21, top: -21, width: 42, height: 42, borderRadius: '50%', background: theme.background }} />
          <div style={{ position: 'absolute', inset: '33px 55px 64px', display: 'flex', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
            {stub}
          </div>
          <div style={{ position: 'absolute', height: 6, width: `calc((100% - 110px) * ${frame / durationInFrames})`, bottom: 36, left: 55, background: theme.ink }} />
        </div>
      </div>
    </AbsoluteFill>
  );
}

function TicketHeader({ name, label, theme, icon: Icon, logo, handle }) {
  return (
    <div style={{
      position: 'absolute', top: 40, left: 50, right: 50, paddingBottom: 32, borderBottom: `3px solid ${theme.line}`,
      display: 'flex', gap: 23, alignItems: 'center',
    }}>
      <div style={{ width: 97, height: 97, flexShrink: 0, borderRadius: 20, overflow: 'hidden', background: theme.ink, display: 'grid', placeItems: 'center' }}>
        {logo ? <Img src={logo} style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <Icon size={53} color={theme.accent} />}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ font: `800 24px ${MONO}`, letterSpacing: 1.1, marginBottom: 8 }}>{label}</div>
        <Title size={60}>{name}</Title>
        {handle && <div style={{ font: `700 23px ${MONO}`, marginTop: 7, overflowWrap: 'anywhere' }}>@{handle}</div>}
      </div>
    </div>
  );
}

function Stamp({ children, icon: Icon, theme, style }) {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 8, 15], [1.45, 0.92, 1], CLAMP);
  const opacity = interpolate(frame, [0, 6], [0, 1], CLAMP);
  return (
    <div style={{
      ...style, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16,
      padding: '18px 24px', border: `6px double ${theme.ink}`, background: theme.accent,
      borderRadius: 14, font: `900 28px ${MONO}`, letterSpacing: 1.25, textAlign: 'center',
      opacity, transform: `scale(${scale}) rotate(-9deg)`,
    }}>
      <Icon size={43} style={{ flexShrink: 0 }} />{children}
    </div>
  );
}

function StubCopy({ label, text, closing }) {
  return (
    <>
      <div style={{ font: `900 25px ${MONO}`, letterSpacing: 1 }}>{label}</div>
      <div style={{ display: 'flex', gap: 24, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ minWidth: 0 }}><Title size={closing ? 73 : 62}>{text}</Title></div>
        <ArrowUpRight size={72} style={{ flexShrink: 0 }} />
      </div>
    </>
  );
}

export function GameAdmitTicket({ props }) {
  const frame = useCurrentFrame();
  const closing = frame >= DETACH_AT;
  const name = [props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ').trim() || 'NAMA GAME';
  const features = props.features.map(({ topText, mainText, bottomText }) =>
    [topText, mainText, bottomText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()).filter(Boolean);
  return (
    <TicketStage theme={GAME} stub={<StubCopy label={closing ? 'AJAKAN MAIN' : 'PILIH GAME'} text={closing ? props.ctaText : name} closing={closing} />}>
      <TicketHeader name={props.badgeTop || 'Jago Games'} label="TIKET MASUK GAME" theme={GAME} icon={Ticket} logo={props.logoUrl} />
      <Sequence from={0} durationInFrames={SHOW_DETAILS_AT} layout="none">
        <Reveal delay={3} style={{ position: 'absolute', top: 216, left: 50, right: 50 }}>
          <div style={{ font: `800 28px ${MONO}`, marginBottom: 15 }}>{props.headline}</div>
          <Title size={108}>{name}</Title>
        </Reveal>
        <Reveal delay={8} style={{ position: 'absolute', top: 490, left: 54, right: 54, height: 630, padding: 13, background: GAME.ink }}>
          <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
            <Img src={props.artworkUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 39%', transform: `scale(${1 + frame * 0.0008})` }} />
          </div>
        </Reveal>
        <Reveal delay={23} style={{ position: 'absolute', top: 1171, left: 55, right: 55, font: `800 30px ${MONO}` }}>{props.genre}</Reveal>
      </Sequence>
      <Sequence from={SHOW_DETAILS_AT} durationInFrames={DETACH_AT - SHOW_DETAILS_AT} layout="none">
        <Stamp theme={GAME} icon={CircleCheck} style={{ position: 'absolute', top: 229, left: 55 }}>DETAIL GAME</Stamp>
        <div style={{ position: 'absolute', top: 405, left: 52, right: 52, display: 'grid', gap: 22 }}>
          {features.slice(0, 4).map((text, index) => (
            <Reveal key={index} delay={index * 12} style={{
              padding: '20px 24px', borderBottom: `3px solid ${GAME.line}`, minHeight: 76,
              display: 'flex', alignItems: 'center', gap: 18,
            }}>
              <CircleCheck size={41} style={{ flexShrink: 0 }} />
              <Title size={57}>{text}</Title>
            </Reveal>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 58, right: 58, bottom: 95, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {props.platforms.map((platform) => (
            <span key={platform} style={{ padding: '12px 15px', border: `2px solid ${GAME.ink}`, borderRadius: 8, font: `800 25px ${MONO}` }}>{platform}</span>
          ))}
        </div>
      </Sequence>
      <Sequence from={DETACH_AT} layout="none">
        <Reveal style={{ position: 'absolute', inset: '212px 55px 82px', overflow: 'hidden', background: GAME.ink }}>
          <Img src={props.artworkUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 39%', opacity: 0.47 }} />
          <AbsoluteFill style={{ background: 'linear-gradient(transparent 20%, #0e2924ef 85%)' }} />
          <div style={{ position: 'absolute', bottom: 59, left: 31, right: 31 }}><Title size={120} color={GAME.ticket}>{name}</Title></div>
        </Reveal>
        <Stamp theme={GAME} icon={Ticket} style={{ position: 'absolute', top: 300, left: 93 }}>TIKET MASUK</Stamp>
      </Sequence>
    </TicketStage>
  );
}

export function ShopeeShoppingTicket({ props }) {
  const frame = useCurrentFrame();
  const closing = frame >= DETACH_AT;
  const { storeName, storeHandle, storeHeadline, storeLogoUrl, storeCta, storeHighlights } = props;
  const handle = storeHandle.trim().replace(/^@+/, '');
  const messages = storeHighlights.filter(({ title, detail }) => title.trim() || detail.trim());
  return (
    <TicketStage theme={SHOP} stub={<StubCopy label={closing ? 'KUNJUNGI TOKO' : 'TIKET BELANJA'} text={closing ? storeCta : (handle ? `@${handle}` : storeName)} closing={closing} />}>
      <TicketHeader name={storeName} label="SHOPEE" theme={SHOP} icon={ShoppingBag} logo={storeLogoUrl} handle={handle} />
      <Sequence from={0} durationInFrames={SHOW_DETAILS_AT} layout="none">
        <Reveal delay={3} style={{ position: 'absolute', top: 271, left: 58, right: 58, textAlign: 'center' }}>
          <Title size={128}>{storeHeadline}</Title>
        </Reveal>
        <div style={{
          position: 'absolute', top: 599, left: 207, width: 500, height: 500, borderRadius: '50%',
          display: 'grid', placeItems: 'center', background: '#ffe0e2', border: `7px dashed ${SHOP.line}`,
          transform: `rotate(${Math.sin(frame / 17) * 8}deg)`,
        }}>
          <ShoppingBag size={267} color={SHOP.ink} strokeWidth={1.4} />
        </div>
        <Stamp theme={SHOP} icon={Sparkles} style={{ position: 'absolute', top: 1040, right: 71 }}>MAMPIR YUK</Stamp>
      </Sequence>
      <Sequence from={SHOW_DETAILS_AT} durationInFrames={DETACH_AT - SHOW_DETAILS_AT} layout="none">
        <div style={{ position: 'absolute', top: 235, left: 55, right: 55, display: 'grid', gap: 28 }}>
          {messages.slice(0, 3).map(({ title, detail }, index) => {
            const Icon = STORE_ICONS[index];
            return (
              <Reveal key={index} delay={7 + index * 16} style={{
                padding: 28, minHeight: 196, border: `3px solid ${SHOP.line}`, borderRadius: 21,
                background: index % 2 ? '#ffe9cf' : '#ffdce5', display: 'flex', alignItems: 'start', gap: 21,
              }}>
                <Icon size={63} style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <Title size={58}>{title}</Title>
                  {detail && <div style={{ marginTop: 12, fontSize: 37, lineHeight: 1.2, overflowWrap: 'anywhere' }}>{detail}</div>}
                </div>
              </Reveal>
            );
          })}
        </div>
      </Sequence>
      <Sequence from={DETACH_AT} layout="none">
        <Reveal style={{ position: 'absolute', top: 337, left: 62, right: 62, textAlign: 'center' }}>
          <div style={{
            margin: '0 auto 47px', width: 252, height: 252, borderRadius: '50%', background: SHOP.accent,
            border: `6px double ${SHOP.ink}`, display: 'grid', placeItems: 'center',
          }}>
            <ShoppingBag size={147} strokeWidth={1.5} />
          </div>
          <Title size={125}>{storeName}</Title>
          {handle && <div style={{ marginTop: 26, font: `800 34px ${MONO}`, overflowWrap: 'anywhere' }}>@{handle}</div>}
        </Reveal>
        <Stamp theme={SHOP} icon={Heart} style={{ position: 'absolute', top: 1020, right: 76 }}>TEMUKAN DI SHOPEE</Stamp>
      </Sequence>
    </TicketStage>
  );
}
