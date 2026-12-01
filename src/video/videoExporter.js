import { PROMO_DURATION } from './JagoPromoVideo';
import { loadImageElement } from './posterAnalyzer';

function easeOutBack(t) {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function svgToImage(svgMarkup) {
  return loadImageElement(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`);
}

// Exact SVG assets matching JagoPromoVideo.jsx 1:1
const SVG_ASSETS = {
  steam: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF2BF"/><stop offset="50%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#946B24"/></linearGradient></defs>
    <path d="M22 44 L17 59 L25 55 L29 60 L31 47" fill="url(#g)"/>
    <path d="M42 44 L47 59 L39 55 L35 60 L33 47" fill="url(#g)"/>
    <circle cx="32" cy="27" r="20" fill="url(#g)"/>
    <circle cx="32" cy="27" r="16" fill="#121620" stroke="#FFF2BF" stroke-width="1.5"/>
    <circle cx="37" cy="22" r="5" stroke="url(#g)" stroke-width="2.5"/>
    <circle cx="37" cy="22" r="2" fill="url(#g)"/>
    <circle cx="24" cy="32" r="4" stroke="url(#g)" stroke-width="2.5"/>
    <line x1="27" y1="30" x2="34" y2="25" stroke="url(#g)" stroke-width="3.5" stroke-linecap="round"/>
  </svg>`,

  users: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF2BF"/><stop offset="55%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#946B24"/></linearGradient></defs>
    <circle cx="32" cy="20" r="8" fill="url(#g)"/>
    <circle cx="15" cy="25" r="6" fill="url(#g)" opacity="0.9"/>
    <circle cx="49" cy="25" r="6" fill="url(#g)" opacity="0.9"/>
    <path d="M19 48 C19 38, 24 33, 32 33 C40 33, 45 38, 45 48 Z" fill="url(#g)"/>
    <path d="M6 46 C6 39, 10 35, 16 35 C18 35, 20 36, 21 37 C18 40, 17 43, 17 46 Z" fill="url(#g)" opacity="0.85"/>
    <path d="M58 46 C58 39, 54 35, 48 35 C46 35, 44 36, 43 37 C46 40, 47 43, 47 46 Z" fill="url(#g)" opacity="0.85"/>
  </svg>`,

  check: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF2BF"/><stop offset="55%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#946B24"/></linearGradient></defs>
    <path d="M32 4 L39 9 L48 8 L51 16 L59 21 L57 30 L61 38 L55 45 L55 54 L46 55 L40 61 L32 58 L24 61 L18 55 L9 54 L9 45 L3 38 L7 30 L5 21 L13 16 L16 8 L25 9 Z" fill="url(#g)"/>
    <circle cx="32" cy="32" r="20" fill="#121620"/>
    <path d="M22 33 L29 40 L43 24" stroke="url(#g)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  shield: `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF2BF"/><stop offset="55%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#946B24"/></linearGradient></defs>
    <path d="M32 5 L54 13 V30 C54 45 44 55 32 60 C20 55 10 45 10 30 V13 Z" fill="url(#g)"/>
    <path d="M32 10 L49 16 V30 C49 42 41 50 32 54 C23 50 15 42 15 30 V16 Z" fill="#121620"/>
    <path d="M23 32 L29 38 L42 25" stroke="url(#g)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,

  crownCoin: `<svg xmlns="http://www.w3.org/2000/svg" width="172" height="172" viewBox="0 0 172 172">
    <defs>
      <radialGradient id="c" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFF7D6"/><stop offset="45%" stop-color="#DEC072"/><stop offset="85%" stop-color="#8F6722"/><stop offset="100%" stop-color="#5C3E0E"/></radialGradient>
      <linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFF9E0"/><stop offset="55%" stop-color="#D4A94E"/><stop offset="100%" stop-color="#7C5616"/></linearGradient>
    </defs>
    <circle cx="86" cy="86" r="82" fill="url(#c)" stroke="#FFF5CC" stroke-width="3.5"/>
    <circle cx="86" cy="86" r="71" fill="none" stroke="#6B4A14" stroke-width="2.5" opacity="0.7"/>
    <path d="M36 112 L28 60 L60 84 L86 44 L112 84 L144 60 L136 112 Z" fill="url(#m)" stroke="#FFF8DE" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="38" y="116" width="96" height="14" rx="5" fill="url(#m)" stroke="#FFF8DE" stroke-width="2"/>
  </svg>`,

  logoShield: `<svg xmlns="http://www.w3.org/2000/svg" width="196" height="196" viewBox="0 0 196 196">
    <defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFF5CC"/><stop offset="45%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#855C18"/></linearGradient></defs>
    <path d="M98 6 L176 34 V120 C176 154 136 176 98 190 C60 176 20 154 20 120 V34 Z" fill="#0D111A" stroke="url(#b)" stroke-width="7"/>
    <path d="M98 15 L167 40 V117 C167 147 132 167 98 180 C64 167 29 147 29 117 V40 Z" fill="none" stroke="#FFF4C4" stroke-width="1.5" opacity="0.5"/>
  </svg>`,

  trapezoid: `<svg xmlns="http://www.w3.org/2000/svg" width="470" height="82" viewBox="0 0 470 82">
    <defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#B88B36"/><stop offset="28%" stop-color="#F8E7A8"/><stop offset="52%" stop-color="#FFF5CC"/><stop offset="76%" stop-color="#D8B15B"/><stop offset="100%" stop-color="#946B24"/></linearGradient></defs>
    <path d="M12,4 L458,4 C465,4 468,10 465,16 L432,74 C429,78 424,80 418,80 L52,80 C46,80 41,78 38,74 L5,16 C2,10 5,4 12,4 Z" fill="url(#t)" stroke="#FFF8DE" stroke-width="2.5"/>
  </svg>`,
};

/**
 * Broadcast Vocal Mastering in Browser using Web Audio API
 */
export async function masterAudioFileInBrowser(file) {
  const arrayBuffer = await file.arrayBuffer();
  const tempCtx = new (window.AudioContext || window.webkitAudioContext)();
  const decoded = await tempCtx.decodeAudioData(arrayBuffer);
  await tempCtx.close();

  const offline = new OfflineAudioContext(2, decoded.length, decoded.sampleRate);
  const src = offline.createBufferSource();
  src.buffer = decoded;

  const lowShelf = offline.createBiquadFilter();
  lowShelf.type = 'lowshelf';
  lowShelf.frequency.value = 140;
  lowShelf.gain.value = 5.5;

  const presence = offline.createBiquadFilter();
  presence.type = 'peaking';
  presence.frequency.value = 3200;
  presence.Q.value = 1.2;
  presence.gain.value = 2.5;

  const air = offline.createBiquadFilter();
  air.type = 'highshelf';
  air.frequency.value = 7500;
  air.gain.value = 3.0;

  const comp = offline.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.knee.value = 18;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.012;
  comp.release.value = 0.11;

  const makeup = offline.createGain();
  makeup.gain.value = 1.35;

  src.connect(lowShelf);
  lowShelf.connect(presence);
  presence.connect(air);
  air.connect(comp);
  comp.connect(makeup);
  makeup.connect(offline.destination);

  src.start(0);
  const rendered = await offline.startRendering();
  const wavBlob = audioBufferToWavBlob(rendered);
  return {
    url: URL.createObjectURL(wavBlob),
    durationSec: rendered.duration,
  };
}

function audioBufferToWavBlob(buffer) {
  const numCh = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numCh * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const arrayBuf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(arrayBuf);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numCh, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numCh; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, Math.round(sample * 32767), true);
      offset += 2;
    }
  }
  return new Blob([arrayBuf], { type: 'audio/wav' });
}

function strokeLightningEdge(ctx, x1, y1, x2, y2, segments, seed, color, width, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = '#27B8FF';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const isHorizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1);
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x1 + (x2 - x1) * t;
    const by = y1 + (y2 - y1) * t;
    const jitter = Math.sin(seed * 17.3 + i * 9.7) * 8;
    ctx.lineTo(isHorizontal ? bx : bx + jitter, isHorizontal ? by + jitter : by);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Pixel-faithful 1080x1920 renderer matching JagoPromoVideo.jsx 1:1.
 */
function drawPromoFrame(ctx, frame, totalFrames, props, assets) {
  const W = 1080;
  const H = 1920;
  const { artworkImg, logoImg, svgs } = assets;

  ctx.save();
  ctx.clearRect(0, 0, W, H);

  // Camera push-in at end
  const pushStart = Math.max(200, totalFrames - 90);
  const camZoom =
    frame >= pushStart
      ? lerp(1, 1.035, clamp01((frame - pushStart) / (totalFrames - pushStart)))
      : 1;
  ctx.translate(W / 2, H / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-W / 2, -H / 2);

  // =========================================================================
  // 1. STAGE BACKGROUND (Matches StageBackground in JagoPromoVideo.jsx)
  // =========================================================================
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.28, 60, W / 2, H * 0.4, H * 0.78);
  bgGrad.addColorStop(0, '#1A2233');
  bgGrad.addColorStop(0.52, '#0C1018');
  bgGrad.addColorStop(1, '#06080D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Metallic top armor panels
  const metalGrad = ctx.createLinearGradient(0, 0, 0, 250);
  metalGrad.addColorStop(0, 'rgba(38,43,53,0.95)');
  metalGrad.addColorStop(1, 'rgba(14,17,24,0.85)');
  ctx.fillStyle = metalGrad;
  ctx.strokeStyle = '#394152';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(320, 0); ctx.lineTo(240, 190); ctx.lineTo(95, 190); ctx.lineTo(0, 250); ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(W, 0); ctx.lineTo(760, 0); ctx.lineTo(840, 190); ctx.lineTo(985, 190); ctx.lineTo(W, 250); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Center top dark panel + bolts
  ctx.fillStyle = 'rgba(19,23,32,0.9)';
  ctx.strokeStyle = '#2D3442';
  ctx.beginPath();
  ctx.moveTo(280, 0); ctx.lineTo(800, 0); ctx.lineTo(755, 155); ctx.lineTo(325, 155); ctx.closePath();
  ctx.fill(); ctx.stroke();

  [350, 730].forEach((bx) => {
    ctx.beginPath();
    ctx.arc(bx, 128, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#0B0E14';
    ctx.fill();
    ctx.strokeStyle = '#465063';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Curved gold accent line + diagonal line
  ctx.strokeStyle = 'rgba(197, 155, 71, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(710, 0);
  ctx.quadraticCurveTo(610, 920, 555, 1920);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(197, 155, 71, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(1080, 1380);
  ctx.lineTo(260, 1920);
  ctx.stroke();

  // 3D Stage Floor + Podium + Neon Gold Strips
  const floorGrad = ctx.createLinearGradient(0, 1540, 0, 1920);
  floorGrad.addColorStop(0, 'rgba(27,33,46,0.85)');
  floorGrad.addColorStop(0.45, 'rgba(13,16,23,0.95)');
  floorGrad.addColorStop(1, '#05070B');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 1540, W, 380);

  ctx.fillStyle = 'rgba(21,26,37,0.85)';
  ctx.strokeStyle = '#2E3647';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 1540); ctx.lineTo(930, 1540); ctx.lineTo(1050, 1660); ctx.lineTo(30, 1660); ctx.closePath();
  ctx.fill(); ctx.stroke();

  const stripGradL = ctx.createLinearGradient(0, 1610, 110, 1660);
  stripGradL.addColorStop(0, 'rgba(255,242,191,0.9)');
  stripGradL.addColorStop(1, 'rgba(216,177,91,0.2)');
  ctx.fillStyle = stripGradL;
  ctx.beginPath();
  ctx.moveTo(0, 1610); ctx.lineTo(110, 1648); ctx.lineTo(95, 1660); ctx.lineTo(0, 1626); ctx.closePath();
  ctx.fill();

  const stripGradR = ctx.createLinearGradient(1080, 1610, 970, 1660);
  stripGradR.addColorStop(0, 'rgba(255,242,191,0.9)');
  stripGradR.addColorStop(1, 'rgba(216,177,91,0.2)');
  ctx.fillStyle = stripGradR;
  ctx.beginPath();
  ctx.moveTo(1080, 1610); ctx.lineTo(970, 1648); ctx.lineTo(985, 1660); ctx.lineTo(1080, 1626); ctx.closePath();
  ctx.fill();

  // Volumetric Mist Clouds (Left & Right)
  const smoke1X = 170 + Math.sin(frame / 45) * 40;
  const mist1 = ctx.createRadialGradient(smoke1X, H - 460, 20, smoke1X, H - 460, 310);
  mist1.addColorStop(0, 'rgba(160,180,210,0.16)');
  mist1.addColorStop(0.5, 'rgba(100,120,150,0.05)');
  mist1.addColorStop(1, 'rgba(100,120,150,0)');
  ctx.fillStyle = mist1;
  ctx.fillRect(smoke1X - 320, H - 780, 640, 640);

  const smoke2X = W - 210 + Math.cos(frame / 55) * 50;
  const mist2 = ctx.createRadialGradient(smoke2X, H - 440, 20, smoke2X, H - 440, 340);
  mist2.addColorStop(0, 'rgba(180,195,220,0.18)');
  mist2.addColorStop(0.5, 'rgba(110,130,160,0.06)');
  mist2.addColorStop(1, 'rgba(110,130,160,0)');
  ctx.fillStyle = mist2;
  ctx.fillRect(smoke2X - 350, H - 790, 700, 700);

  // Diagonal Embers / Sparks (24)
  for (let i = 0; i < 24; i++) {
    const seedX = (i * 151 + 40) % W;
    const speedY = 3.2 + (i % 5) * 1.4;
    const y = 1860 - ((frame * speedY + i * 173) % 1860);
    const driftX = Math.sin((frame + i * 30) / 22) * 30 + (i % 2 === 0 ? 1 : -1) * ((1860 - y) * 0.08);
    const op = y < 350 ? clamp01((y - 100) / 250) * 0.85 : y > 1500 ? clamp01((1850 - y) / 350) * 0.85 : 0.85;
    const sw = 3 + (i % 3) * 2;
    const sh = 10 + (i % 4) * 5;
    ctx.save();
    ctx.globalAlpha = op;
    ctx.translate(seedX + driftX, y);
    ctx.rotate((i % 2 === 0 ? 22 : -22) * (Math.PI / 180));
    const sg = ctx.createLinearGradient(0, 0, 0, sh);
    sg.addColorStop(0, '#FFF7CC');
    sg.addColorStop(0.55, '#FFB833');
    sg.addColorStop(1, '#FF6B00');
    ctx.fillStyle = sg;
    ctx.shadowColor = '#FFA500';
    ctx.shadowBlur = 14;
    drawRoundedRect(ctx, 0, 0, sw, sh, sw / 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft Gold Bokeh Particles (14)
  for (let i = 0; i < 14; i++) {
    const x = (i * 223 + 80) % W;
    const y = H - ((frame * (1.2 + (i % 3) * 0.5) + i * 241) % H);
    const size = 4 + (i % 4) * 2.5;
    const op = 0.25 + 0.35 * Math.sin((frame + i * 20) / 14);
    ctx.save();
    ctx.globalAlpha = op;
    ctx.fillStyle = '#FFF1BD';
    ctx.shadowColor = '#D8B15B';
    ctx.shadowBlur = size * 3;
    ctx.beginPath();
    ctx.arc(x, y, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // 2. READY STOCK RIBBON (Top Right)
  // =========================================================================
  const ribIn = easeOutBack(clamp01((frame - 4) / 22));
  const ribY = 180 + (1 - ribIn) * -220 + Math.sin(frame / 18) * 2.5;
  ctx.save();
  ctx.translate(W - 34 - 158, ribY);
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 14;
  const ribGrad = ctx.createLinearGradient(0, 0, 158, 196);
  ribGrad.addColorStop(0, '#FFF5CC');
  ribGrad.addColorStop(0.35, '#E5C068');
  ribGrad.addColorStop(0.7, '#B88B36');
  ribGrad.addColorStop(1, '#855C18');
  ctx.fillStyle = ribGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(158, 0); ctx.lineTo(158, 196); ctx.lineTo(79, 158); ctx.lineTo(0, 196); ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(255,248,222,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(5, 5); ctx.lineTo(153, 5); ctx.lineTo(153, 186); ctx.lineTo(79, 150); ctx.lineTo(5, 186); ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#161003';
  ctx.font = '900 30px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(props.readyStockLine1 || 'READY', 79, 34);
  ctx.fillText(props.readyStockLine2 || 'STOCK', 79, 72);
  ctx.restore();

  // =========================================================================
  // 3. HEADER (Shield Logo + Trapezoid PC GAMES + Headline with Light Sweep)
  // =========================================================================
  const logoIn = easeOutBack(clamp01(frame / 20));
  const logoOp = clamp01(frame / 12);
  ctx.save();
  ctx.translate(W / 2, 26 + 98);
  ctx.scale(logoIn, logoIn);
  ctx.globalAlpha = logoOp;
  ctx.shadowColor = 'rgba(216,177,91,0.55)';
  ctx.shadowBlur = 28 + 14 * Math.sin(frame / 9);
  if (svgs.logoShield) {
    ctx.drawImage(svgs.logoShield, -98, -98, 196, 196);
  }
  ctx.shadowBlur = 0;
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, -61, -61, 122, 122, 24);
    ctx.clip();
    ctx.drawImage(logoImg, -61, -61, 122, 122);
    ctx.restore();
  }
  ctx.restore();

  // Trapezoid PC GAMES
  const plateIn = easeOutBack(clamp01((frame - 8) / 22));
  const plateOp = clamp01((frame - 8) / 14);
  ctx.save();
  ctx.translate(W / 2, 240 + 41);
  ctx.scale(0.82 + 0.18 * plateIn, 0.82 + 0.18 * plateIn);
  ctx.globalAlpha = plateOp;
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  if (svgs.trapezoid) {
    ctx.drawImage(svgs.trapezoid, -235, -41, 470, 82);
  }
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#161003';
  ctx.font = '900 44px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(props.badgeTop || 'PC GAMES', 0, 2);
  ctx.restore();

  // Headline GAME RESMI ORIGINAL + Shine Sweep
  const titleIn = easeOutBack(clamp01((frame - 14) / 22));
  const titleOp = clamp01((frame - 14) / 14);
  const shineCycle = (frame - 18) % 105;
  const shinePos = clamp01(1 - shineCycle / 48);
  const headY = 384 + (1 - titleIn) * 28;
  ctx.save();
  ctx.globalAlpha = titleOp;
  const shift = (shinePos - 0.5) * 600;
  const headGrad = ctx.createLinearGradient(120 + shift, 0, 960 + shift, 0);
  headGrad.addColorStop(0, '#8A6321');
  headGrad.addColorStop(0.25, '#D8B15B');
  headGrad.addColorStop(0.5, '#FFF1BD');
  headGrad.addColorStop(0.75, '#D8B15B');
  headGrad.addColorStop(1, '#8A6321');
  ctx.fillStyle = headGrad;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.font = '900 66px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(props.headline || 'GAME RESMI ORIGINAL', W / 2, headY);
  ctx.restore();

  // =========================================================================
  // 4. GAME CARD (Center -> Slide Left + Electric Lightning Border)
  // =========================================================================
  const cardIn = easeOutBack(clamp01((frame - 4) / 24));
  const cardOp = clamp01((frame - 4) / 14);
  const slideRaw = clamp01((frame - 58) / 32);
  const easedSlide = slideRaw < 0.5 ? 2 * slideRaw * slideRaw : -1 + (4 - 2 * slideRaw) * slideRaw;
  const CARD_W = 550;
  const CARD_H = 950;
  const cardCenterX = W / 2 + lerp(0, -229, easedSlide);
  const cardCenterY = 525 + CARD_H / 2 + (1 - cardIn) * 110 + Math.sin(frame / 22) * 3.5;
  const cardScale = lerp(1.05, 0.98, easedSlide) * cardIn;

  ctx.save();
  ctx.translate(cardCenterX, cardCenterY);
  ctx.scale(cardScale, cardScale);
  ctx.globalAlpha = cardOp;

  const neonGlow = 28 + 14 * Math.sin(frame / 6);
  ctx.shadowColor = '#27B8FF';
  ctx.shadowBlur = neonGlow * 1.4;
  ctx.fillStyle = '#070B14';
  ctx.strokeStyle = '#27B8FF';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 6);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Clip inside card
  ctx.save();
  drawRoundedRect(ctx, -CARD_W / 2 + 2, -CARD_H / 2 + 2, CARD_W - 4, CARD_H - 4, 5);
  ctx.clip();

  const areaH = CARD_H - 64;
  if (artworkImg) {
    const imgZoom = lerp(1, 1.07, frame / totalFrames);
    const imgRatio = artworkImg.naturalWidth / artworkImg.naturalHeight;
    const boxRatio = CARD_W / areaH;
    let dw = CARD_W * imgZoom;
    let dh = areaH * imgZoom;
    if (imgRatio > boxRatio) {
      dw = dh * imgRatio;
    } else {
      dh = dw / imgRatio;
    }
    ctx.drawImage(artworkImg, -dw / 2, -CARD_H / 2 + (areaH - dh) / 2, dw, dh);
  }

  // Dark gradient over bottom of artwork
  const cardGrad = ctx.createLinearGradient(0, -CARD_H / 2, 0, -CARD_H / 2 + areaH);
  cardGrad.addColorStop(0, 'rgba(6,9,16,0.12)');
  cardGrad.addColorStop(0.45, 'rgba(6,9,16,0)');
  cardGrad.addColorStop(0.82, 'rgba(6,9,16,0.88)');
  cardGrad.addColorStop(1, '#060910');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(-CARD_W / 2, -CARD_H / 2, CARD_W, areaH);

  // Game Title, Subtitle, Genre
  const titleStr = props.gameTitle || 'CYBERPUNK';
  const titleFontSize = titleStr.length > 14 ? 46 : titleStr.length > 10 ? 54 : 64;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const hasSub = Boolean(props.gameSubtitle);
  const genreY = CARD_H / 2 - 64 - 22;
  const subY = genreY - 36;
  const titleY = hasSub ? subY - 56 : genreY - 46;

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.95)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 4;
  ctx.font = `900 ${titleFontSize}px "Playfair Display", Georgia, serif`;
  ctx.fillText(titleStr, 0, titleY);

  if (hasSub) {
    const subGrad = ctx.createLinearGradient(-150, 0, 150, 0);
    subGrad.addColorStop(0, '#D8B15B');
    subGrad.addColorStop(0.5, '#FFF1BD');
    subGrad.addColorStop(1, '#D8B15B');
    ctx.fillStyle = subGrad;
    ctx.font = '900 54px "Playfair Display", Georgia, serif';
    ctx.fillText(props.gameSubtitle, 0, subY);
  }

  ctx.fillStyle = '#EFE2BE';
  ctx.font = '700 23px "Playfair Display", Georgia, serif';
  ctx.fillText(props.genre || 'ACTION RPG', 0, genreY);
  ctx.restore();

  // Platform strip with glowing cyan dots
  ctx.fillStyle = '#050810';
  ctx.fillRect(-CARD_W / 2, CARD_H / 2 - 64, CARD_W, 64);
  ctx.strokeStyle = 'rgba(39, 184, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-CARD_W / 2, CARD_H / 2 - 64);
  ctx.lineTo(CARD_W / 2, CARD_H / 2 - 64);
  ctx.stroke();

  const plats = props.platforms || ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'];
  const stepW = (CARD_W - 32) / plats.length;
  ctx.font = '800 17px system-ui, -apple-system, sans-serif';
  ctx.textBaseline = 'middle';
  plats.forEach((p, idx) => {
    const cx = -CARD_W / 2 + 16 + stepW * (idx + 0.5);
    const cy = CARD_H / 2 - 32;
    const tw = ctx.measureText(p).width;
    const dotX = cx - tw / 2 - 6;

    ctx.save();
    ctx.fillStyle = '#27B8FF';
    ctx.shadowColor = '#27B8FF';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(dotX, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#F3F6FA';
    ctx.textAlign = 'left';
    ctx.fillText(p, dotX + 7, cy + 1);
  });

  ctx.restore(); // end card clip

  // Animated Electric Lightning Arcs around card border
  const step = Math.floor(frame / 2);
  const flicker = 0.6 + 0.4 * Math.abs(Math.sin(frame * 0.7));
  const lx = -CARD_W / 2;
  const ly = -CARD_H / 2;
  strokeLightningEdge(ctx, lx, ly, lx + CARD_W, ly, 14, step + 1, '#A6F0FF', 2.5, flicker);
  strokeLightningEdge(ctx, lx, ly, lx, ly + CARD_H, 20, step + 5, '#7AE5FF', 2.5, flicker);
  strokeLightningEdge(ctx, lx + CARD_W, ly, lx + CARD_W, ly + CARD_H, 20, step + 9, '#7AE5FF', 2, flicker * 0.75);
  strokeLightningEdge(ctx, lx, ly + CARD_H, lx + CARD_W, ly + CARD_H, 14, step + 13, '#A6F0FF', 2.5, flicker);

  ctx.restore();

  // =========================================================================
  // 5. RIGHT COLUMN: 4 DOUBLE-RING FEATURE PILLS + EXACT SVG ICONS + COMET
  // =========================================================================
  if (frame >= 58) {
    const feats = props.features || [];
    feats.slice(0, 4).forEach((feat, idx) => {
      const delay = 72 + idx * 20;
      const p = easeOutBack(clamp01((frame - delay) / 22));
      const op = clamp01((frame - delay) / 12);
      if (op <= 0) return;

      const pw = 435;
      const ph = 152;
      const px = 610 + (1 - p) * 320;
      const py = 560 + idx * 190 + Math.sin((frame + idx * 22) / 18) * 2.5;
      const scaleP = 0.86 + 0.14 * p;

      ctx.save();
      ctx.globalAlpha = op;
      ctx.translate(px + pw / 2, py + ph / 2);
      ctx.scale(scaleP, scaleP);
      ctx.translate(-pw / 2, -ph / 2);

      // Outer thin gold ring
      ctx.strokeStyle = 'rgba(197,155,71,0.55)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 2, 2, pw - 4, ph - 4, (ph - 4) / 2);
      ctx.stroke();

      // Inner dark glass pill with gold bevel
      const pillFill = ctx.createLinearGradient(0, 10, 0, ph - 10);
      pillFill.addColorStop(0, 'rgba(27,32,44,0.94)');
      pillFill.addColorStop(1, 'rgba(11,14,21,0.96)');
      const pillBorder = ctx.createLinearGradient(0, 0, pw, ph);
      pillBorder.addColorStop(0, '#FFF2BF');
      pillBorder.addColorStop(0.5, '#B88B36');
      pillBorder.addColorStop(1, '#FFE599');
      ctx.fillStyle = pillFill;
      ctx.strokeStyle = pillBorder;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, 10, 10, pw - 20, ph - 20, (ph - 20) / 2);
      ctx.fill();
      ctx.stroke();

      // Animated orbiting golden light comet
      const localF = frame - delay;
      if (localF >= 0 && localF <= 42) {
        const cometOp = localF < 6 ? localF / 6 : localF > 30 ? (42 - localF) / 12 : 0.95;
        const cometOffset = lerp(1100, 0, clamp01(localF / 38));
        ctx.save();
        ctx.globalAlpha = op * cometOp;
        ctx.strokeStyle = '#FFF5C2';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 12;
        ctx.setLineDash([160, 940]);
        ctx.lineDashOffset = cometOffset;
        drawRoundedRect(ctx, 2, 2, pw - 4, ph - 4, (ph - 4) / 2);
        ctx.stroke();
        ctx.restore();
      }

      // Exact SVG Icon on left
      const iconImg = svgs[feat.icon] || svgs.shield;
      if (iconImg) {
        const iScale = 0.7 + 0.3 * p;
        const iSize = 64 * iScale;
        ctx.drawImage(iconImg, 32 + (74 - iSize) / 2, (ph - iSize) / 2, iSize, iSize);
      }

      // Text on right
      ctx.textBaseline = 'middle';
      ctx.textAlign = feat.highlightNumber ? 'center' : 'left';
      const tx = feat.highlightNumber ? 266 : 124;

      if (feat.topText) {
        ctx.fillStyle = '#EFE2BE';
        ctx.font = '800 22px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.topText, tx, 46);
      }

      if (feat.highlightNumber) {
        const numGrad = ctx.createLinearGradient(tx - 80, 0, tx + 80, 0);
        numGrad.addColorStop(0, '#D8B15B');
        numGrad.addColorStop(0.5, '#FFF1BD');
        numGrad.addColorStop(1, '#D8B15B');
        ctx.fillStyle = numGrad;
        ctx.font = '900 58px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.mainText, tx, 100);
      } else {
        const lines = String(feat.mainText || '').split('\n');
        ctx.fillStyle = '#EFE2BE';
        ctx.font = '900 33px "Playfair Display", Georgia, serif';
        if (lines.length === 1) {
          ctx.fillText(lines[0], tx, feat.bottomText ? 58 : ph / 2);
        } else {
          ctx.fillText(lines[0], tx, 56);
          ctx.fillText(lines[1], tx, 95);
        }
      }

      if (feat.bottomText) {
        ctx.fillStyle = '#D8B15B';
        ctx.font = '700 21px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.bottomText, tx, 100);
      }

      ctx.restore();
    });
  }

  // =========================================================================
  // 6. BOTTOM CTA BAR (Crown Coin + Champagne Bar + Animated Clock Medallion)
  // =========================================================================
  const ctaIn = easeOutBack(clamp01((frame - 152) / 24));
  const ctaOp = clamp01((frame - 152) / 14);
  if (ctaOp > 0) {
    const cy = H - 62 - 88 + (1 - ctaIn) * 230;
    const ctaScale = 0.92 + 0.08 * ctaIn;

    ctx.save();
    ctx.globalAlpha = ctaOp;
    ctx.translate(W / 2, cy);
    ctx.scale(ctaScale, ctaScale);
    ctx.translate(-W / 2, -cy);

    // Champagne Gold Bar
    const barX = 112;
    const barW = W - 220;
    const barY = cy - 52;
    const barH = 104;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 35;
    ctx.shadowOffsetY = 12;
    const barGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
    barGrad.addColorStop(0, '#FFF5CC');
    barGrad.addColorStop(0.38, '#E5C270');
    barGrad.addColorStop(0.82, '#B58A37');
    barGrad.addColorStop(1, '#7D5817');
    ctx.fillStyle = barGrad;
    ctx.strokeStyle = '#FFF8DE';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, barX, barY, barW, barH, 20);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Diagonal light sheen across bar
    ctx.save();
    drawRoundedRect(ctx, barX, barY, barW, barH, 20);
    ctx.clip();
    const sheenPhase = (frame - 160) % 85;
    if (sheenPhase >= 0 && sheenPhase <= 38) {
      const sx = barX + lerp(-150, barW + 150, sheenPhase / 38);
      const sg = ctx.createLinearGradient(sx, 0, sx + 140, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, 'rgba(255,255,255,0.65)');
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sx + 30, barY);
      ctx.lineTo(sx + 170, barY);
      ctx.lineTo(sx + 120, barY + barH);
      ctx.lineTo(sx - 20, barY + barH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // CTA Text
    ctx.fillStyle = '#150F03';
    ctx.font = '900 42px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(props.ctaText || 'PROSES CEPAT TANPA RIBET', W / 2 + 2, cy + 2);

    // Left: Exact SVG 3D Gold Crown Coin (172x172)
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    if (svgs.crownCoin) {
      ctx.drawImage(svgs.crownCoin, 24, cy - 86, 172, 172);
    }
    ctx.restore();

    // Right: Exact 3D Gold Clock Medallion (164x164)
    const clockCx = W - 24 - 82;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    const clockGrad = ctx.createRadialGradient(clockCx - 16, cy - 22, 10, clockCx, cy, 80);
    clockGrad.addColorStop(0, '#FFF6D1');
    clockGrad.addColorStop(0.6, '#D7B25E');
    clockGrad.addColorStop(1, '#8E6620');
    ctx.beginPath();
    ctx.arc(clockCx, cy, 78, 0, Math.PI * 2);
    ctx.fillStyle = clockGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFF6D1';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(clockCx, cy, 64, 0, Math.PI * 2);
    ctx.fillStyle = '#10141D';
    ctx.fill();
    ctx.strokeStyle = '#D8B15B';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(clockCx, cy, 52, 0, Math.PI * 2);
    ctx.fillStyle = clockGrad;
    ctx.fill();

    // Hour markers (12, 3, 6, 9)
    ctx.strokeStyle = '#1A1305';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    [0, 90, 180, 270].forEach((deg) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(clockCx + Math.cos(rad) * 38, cy + Math.sin(rad) * 38);
      ctx.lineTo(clockCx + Math.cos(rad) * 47, cy + Math.sin(rad) * 47);
      ctx.stroke();
    });

    // Animated Minute & Hour Hands
    const minRad = ((frame * 8 - 90) * Math.PI) / 180;
    const hourRad = ((frame * 1.2 - 90) * Math.PI) / 180;
    ctx.strokeStyle = '#161003';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(clockCx, cy);
    ctx.lineTo(clockCx + Math.cos(minRad) * 36, cy + Math.sin(minRad) * 36);
    ctx.stroke();

    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(clockCx, cy);
    ctx.lineTo(clockCx + Math.cos(hourRad) * 26, cy + Math.sin(hourRad) * 26);
    ctx.stroke();

    ctx.fillStyle = '#161003';
    ctx.beginPath();
    ctx.arc(clockCx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Export full 1080x1920 promo video with mixed BGM + SFX + Voiceover directly in browser!
 */
export async function exportPromoVideoInBrowser(props, onProgress, durationInFrames = PROMO_DURATION) {
  const fps = 30;
  const totalFrames = Math.max(PROMO_DURATION, durationInFrames || PROMO_DURATION);
  const durationSec = totalFrames / fps;

  // Ensure web fonts (Playfair Display) are loaded before drawing to canvas
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // 1. Preload images & exact SVG assets
  const [artworkImg, logoImg, steam, users, check, shield, crownCoin, logoShield, trapezoid] =
    await Promise.all([
      loadImageElement(props.artworkUrl).catch(() => null),
      loadImageElement(props.logoUrl).catch(() => null),
      svgToImage(SVG_ASSETS.steam).catch(() => null),
      svgToImage(SVG_ASSETS.users).catch(() => null),
      svgToImage(SVG_ASSETS.check).catch(() => null),
      svgToImage(SVG_ASSETS.shield).catch(() => null),
      svgToImage(SVG_ASSETS.crownCoin).catch(() => null),
      svgToImage(SVG_ASSETS.logoShield).catch(() => null),
      svgToImage(SVG_ASSETS.trapezoid).catch(() => null),
    ]);

  const svgs = { steam, users, check, shield, crownCoin, logoShield, trapezoid };

  // 2. Setup AudioContext + MediaStreamDestination for mixing BGM, SFX, and Narration
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const dest = audioCtx.createMediaStreamDestination();

  const loadAudioBuffer = async (url) => {
    if (!url) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return await audioCtx.decodeAudioData(arr);
    } catch {
      return null;
    }
  };

  const audioUrls = {
    bgm: props.enableBgm ? '/video/bgm.wav' : null,
    narration: props.enableNarration ? props.narrationUrl : null,
    impact: props.enableSfx ? '/video/sfx-impact.wav' : null,
    shimmer: props.enableSfx ? '/video/sfx-shimmer.wav' : null,
    whoosh: props.enableSfx ? '/video/sfx-whoosh.wav' : null,
    chime1: props.enableSfx ? '/video/sfx-chime-1.wav' : null,
    chime2: props.enableSfx ? '/video/sfx-chime-2.wav' : null,
    chime3: props.enableSfx ? '/video/sfx-chime-3.wav' : null,
    chime4: props.enableSfx ? '/video/sfx-chime-4.wav' : null,
    slam: props.enableSfx ? '/video/sfx-slam.wav' : null,
  };

  const entries = await Promise.all(
    Object.entries(audioUrls).map(async ([k, url]) => [k, await loadAudioBuffer(url)])
  );
  const buffers = Object.fromEntries(entries);

  // 3. Setup Canvas & MediaRecorder
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  const canvasStream = canvas.captureStream(fps);
  const combinedStream = new MediaStream([
    ...canvasStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);

  const preferredMimeTypes = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType = preferredMimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 7_500_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const scheduleSound = (buf, offsetSec, volume, loop = false, fadeOutEndSec = null) => {
    if (!buf) return;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    const gain = audioCtx.createGain();
    const startAt = audioCtx.currentTime + offsetSec;
    gain.gain.setValueAtTime(volume, startAt);
    if (fadeOutEndSec && fadeOutEndSec > 1) {
      gain.gain.setValueAtTime(volume, audioCtx.currentTime + fadeOutEndSec - 0.8);
      gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + fadeOutEndSec);
    }
    src.connect(gain);
    gain.connect(dest);
    src.start(startAt);
    if (loop && fadeOutEndSec) {
      src.stop(audioCtx.currentTime + fadeOutEndSec + 0.05);
    }
  };

  return new Promise((resolve, reject) => {
    recorder.onerror = (err) => {
      audioCtx.close();
      reject(err);
    };

    recorder.onstop = () => {
      audioCtx.close();
      const blob = new Blob(chunks, { type: mimeType });
      resolve({ blob, ext });
    };

    scheduleSound(buffers.bgm, 0, props.bgmVolume ?? 0.22, true, durationSec);
    scheduleSound(buffers.narration, 0, props.narrationVolume ?? 1.0);
    scheduleSound(buffers.impact, 0, 0.65);
    scheduleSound(buffers.shimmer, 18 / fps, 0.45);
    scheduleSound(buffers.whoosh, 60 / fps, 0.6);
    scheduleSound(buffers.chime1, 72 / fps, 0.5);
    scheduleSound(buffers.chime2, 92 / fps, 0.52);
    scheduleSound(buffers.chime3, 112 / fps, 0.54);
    scheduleSound(buffers.chime4, 132 / fps, 0.58);
    scheduleSound(buffers.slam, 152 / fps, 0.72);

    recorder.start(200);
    const startTime = performance.now();

    const tick = (now) => {
      const elapsedSec = (now - startTime) / 1000;
      const currentFrame = Math.min(totalFrames - 1, Math.floor(elapsedSec * fps));

      drawPromoFrame(ctx, currentFrame, totalFrames, props, { artworkImg, logoImg, svgs });

      if (onProgress) {
        onProgress(Math.min(99, Math.round((elapsedSec / durationSec) * 100)));
      }

      if (elapsedSec < durationSec) {
        requestAnimationFrame(tick);
      } else {
        if (onProgress) onProgress(100);
        recorder.stop();
      }
    };

    requestAnimationFrame(tick);
  });
}

/**
 * Record the ACTUAL Live Remotion <Player> DOM at 100% identical visual quality
 * using Chrome/Edge Region Capture API (CropTarget.fromElement) + lossless Web Audio mixing!
 */
export async function recordLivePreviewInBrowser({
  captureElement,
  playerRef,
  props,
  durationInFrames = PROMO_DURATION,
  onProgress,
  onCaptureReady,
}) {
  if (!navigator.mediaDevices?.getDisplayMedia) {
    throw new Error('Browser tidak mendukung perekaman Live Preview. Gunakan Chrome atau Edge desktop.');
  }

  const fps = 30;
  const totalFrames = Math.max(PROMO_DURATION, durationInFrames || PROMO_DURATION);
  const durationSec = totalFrames / fps;

  // 1. Ask user to share current tab (1-click in Chrome/Edge)
  const displayStream = await navigator.mediaDevices.getDisplayMedia({
    video: {
      frameRate: { ideal: 60, max: 60 },
      displaySurface: 'browser',
    },
    audio: false,
    preferCurrentTab: true,
    selfBrowserSurface: 'include',
  });

  const [videoTrack] = displayStream.getVideoTracks();
  if (!videoTrack) {
    throw new Error('Track video tidak ditemukan.');
  }

  // Let React switch to fullscreen clean capture layout & wait for layout paint
  if (onCaptureReady) {
    await onCaptureReady();
  }
  await new Promise((r) => setTimeout(r, 220));

  // 2. Crop captured video track EXACTLY to the <Player> element
  try {
    if (typeof window.CropTarget !== 'undefined' && captureElement && videoTrack.cropTo) {
      const target = await window.CropTarget.fromElement(captureElement);
      await videoTrack.cropTo(target);
      await new Promise((r) => setTimeout(r, 120));
    }
  } catch (cropErr) {
    console.warn('CropTarget fallback:', cropErr);
  }

  // 3. Prepare clean Web Audio mixer (BGM + SFX + Mastered VO)
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const dest = audioCtx.createMediaStreamDestination();

  const loadAudioBuffer = async (url) => {
    if (!url) return null;
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return await audioCtx.decodeAudioData(arr);
    } catch {
      return null;
    }
  };

  const audioUrls = {
    bgm: props.enableBgm ? '/video/bgm.wav' : null,
    narration: props.enableNarration ? props.narrationUrl : null,
    impact: props.enableSfx ? '/video/sfx-impact.wav' : null,
    shimmer: props.enableSfx ? '/video/sfx-shimmer.wav' : null,
    whoosh: props.enableSfx ? '/video/sfx-whoosh.wav' : null,
    chime1: props.enableSfx ? '/video/sfx-chime-1.wav' : null,
    chime2: props.enableSfx ? '/video/sfx-chime-2.wav' : null,
    chime3: props.enableSfx ? '/video/sfx-chime-3.wav' : null,
    chime4: props.enableSfx ? '/video/sfx-chime-4.wav' : null,
    slam: props.enableSfx ? '/video/sfx-slam.wav' : null,
  };

  const entries = await Promise.all(
    Object.entries(audioUrls).map(async ([k, url]) => [k, await loadAudioBuffer(url)])
  );
  const buffers = Object.fromEntries(entries);

  const combinedStream = new MediaStream([
    videoTrack,
    ...dest.stream.getAudioTracks(),
  ]);

  const preferredMimeTypes = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const mimeType = preferredMimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 10_000_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const scheduleSound = (buf, offsetSec, volume, loop = false, fadeOutEndSec = null) => {
    if (!buf) return;
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.loop = loop;
    const gain = audioCtx.createGain();
    const startAt = audioCtx.currentTime + offsetSec;
    gain.gain.setValueAtTime(volume, startAt);
    if (fadeOutEndSec && fadeOutEndSec > 1) {
      gain.gain.setValueAtTime(volume, audioCtx.currentTime + fadeOutEndSec - 0.8);
      gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + fadeOutEndSec);
    }
    src.connect(gain);
    gain.connect(dest);
    // Also route to speakers so user hears live preview audio while recording
    gain.connect(audioCtx.destination);
    src.start(startAt);
    if (loop && fadeOutEndSec) {
      src.stop(audioCtx.currentTime + fadeOutEndSec + 0.05);
    }
  };

  const cleanup = () => {
    try { playerRef.current?.pause(); } catch {}
    try { videoTrack.stop(); } catch {}
    try { audioCtx.close(); } catch {}
  };

  return new Promise((resolve, reject) => {
    let finished = false;
    let progressTimer = null;

    const finishRecording = () => {
      if (finished) return;
      finished = true;
      if (progressTimer) clearInterval(progressTimer);
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch {}
    };

    videoTrack.addEventListener('ended', () => {
      if (!finished) {
        finished = true;
        if (progressTimer) clearInterval(progressTimer);
        cleanup();
        reject(new Error('Perekaman dibatalkan oleh pengguna.'));
      }
    });

    recorder.onerror = (err) => {
      if (progressTimer) clearInterval(progressTimer);
      cleanup();
      reject(err);
    };

    recorder.onstop = () => {
      cleanup();
      const blob = new Blob(chunks, { type: mimeType });
      resolve({ blob, ext });
    };

    // Reset Remotion Player to frame 0 and start simultaneously with audio + recorder
    playerRef.current?.pause();
    playerRef.current?.seekTo(0);

    recorder.start(150);
    scheduleSound(buffers.bgm, 0, props.bgmVolume ?? 0.22, true, durationSec);
    scheduleSound(buffers.narration, 0, props.narrationVolume ?? 1.0);
    scheduleSound(buffers.impact, 0, 0.65);
    scheduleSound(buffers.shimmer, 18 / fps, 0.45);
    scheduleSound(buffers.whoosh, 60 / fps, 0.6);
    scheduleSound(buffers.chime1, 72 / fps, 0.5);
    scheduleSound(buffers.chime2, 92 / fps, 0.52);
    scheduleSound(buffers.chime3, 112 / fps, 0.54);
    scheduleSound(buffers.chime4, 132 / fps, 0.58);
    scheduleSound(buffers.slam, 152 / fps, 0.72);
    playerRef.current?.play();

    const startTime = performance.now();
    progressTimer = setInterval(() => {
      const elapsedSec = (performance.now() - startTime) / 1000;
      if (onProgress) {
        onProgress(Math.min(99, Math.round((elapsedSec / durationSec) * 100)));
      }
      if (elapsedSec >= durationSec) {
        if (onProgress) onProgress(100);
        finishRecording();
      }
    }, 80);
  });
}
