import { PROMO_DURATION } from './JagoPromoVideo';
import { loadImageElement } from './posterAnalyzer';

/**
 * Helper: ease-out cubic / spring-like curve for Canvas 2D export
 */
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

/**
 * Broadcast Vocal Mastering in Browser using Web Audio API
 * (Low-Shelf +5.5dB @ 140Hz, Presence +2.5dB @ 3.2kHz, High Air +3dB @ 7.5kHz, Compressor)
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

/**
 * Render the 1080x1920 Jago Promo frame onto a 2D canvas for direct browser MP4/WebM export.
 */
function drawPromoFrame(ctx, frame, totalFrames, props, assets) {
  const W = 1080;
  const H = 1920;
  const { artworkImg, logoImg } = assets;

  ctx.save();
  ctx.clearRect(0, 0, W, H);

  // Camera push-in at end
  const pushStart = Math.max(200, totalFrames - 90);
  const camZoom = frame >= pushStart ? lerp(1, 1.035, clamp01((frame - pushStart) / (totalFrames - pushStart))) : 1;
  ctx.translate(W / 2, H / 2);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-W / 2, -H / 2);

  // 1. Background Radial Gradient
  const bgGrad = ctx.createRadialGradient(W / 2, H * 0.28, 60, W / 2, H * 0.4, H * 0.78);
  bgGrad.addColorStop(0, '#1A2233');
  bgGrad.addColorStop(0.52, '#0C1018');
  bgGrad.addColorStop(1, '#06080D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Metallic top armor panels
  ctx.fillStyle = 'rgba(26, 31, 42, 0.92)';
  ctx.strokeStyle = '#394152';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(320, 0); ctx.lineTo(240, 190); ctx.lineTo(95, 190); ctx.lineTo(0, 250); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W, 0); ctx.lineTo(760, 0); ctx.lineTo(840, 190); ctx.lineTo(985, 190); ctx.lineTo(W, 250); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Thin curved gold accent line
  ctx.strokeStyle = 'rgba(197, 155, 71, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(710, 0);
  ctx.quadraticCurveTo(610, 920, 555, 1920);
  ctx.stroke();

  // 3D Stage Floor
  const floorGrad = ctx.createLinearGradient(0, 1540, 0, 1920);
  floorGrad.addColorStop(0, '#1B212E');
  floorGrad.addColorStop(0.45, '#0D1017');
  floorGrad.addColorStop(1, '#05070B');
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 1540, W, 380);

  // Diagonal embers/sparks
  for (let i = 0; i < 24; i++) {
    const seedX = (i * 151 + 40) % W;
    const speedY = 3.2 + (i % 5) * 1.4;
    const y = 1860 - ((frame * speedY + i * 173) % 1860);
    const driftX = Math.sin((frame + i * 30) / 22) * 30 + (i % 2 === 0 ? 1 : -1) * ((1860 - y) * 0.08);
    const op = y < 350 ? clamp01((y - 100) / 250) : y > 1500 ? clamp01((1850 - y) / 350) : 0.85;
    ctx.save();
    ctx.globalAlpha = op;
    ctx.translate(seedX + driftX, y);
    ctx.rotate((i % 2 === 0 ? 22 : -22) * (Math.PI / 180));
    ctx.fillStyle = '#FFB833';
    ctx.shadowColor = '#FFA500';
    ctx.shadowBlur = 12;
    ctx.fillRect(0, 0, 4 + (i % 3) * 2, 12 + (i % 4) * 4);
    ctx.restore();
  }

  // 2. READY STOCK Ribbon (Top Right)
  const ribIn = easeOutBack(clamp01((frame - 4) / 22));
  const ribY = 180 + (1 - ribIn) * -220 + Math.sin(frame / 18) * 2.5;
  ctx.save();
  ctx.translate(W - 34 - 158, ribY);
  const ribGrad = ctx.createLinearGradient(0, 0, 158, 196);
  ribGrad.addColorStop(0, '#FFF5CC');
  ribGrad.addColorStop(0.45, '#E5C068');
  ribGrad.addColorStop(1, '#855C18');
  ctx.fillStyle = ribGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(158, 0); ctx.lineTo(158, 196); ctx.lineTo(79, 158); ctx.lineTo(0, 196); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#161003';
  ctx.font = '900 30px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(props.readyStockLine1 || 'READY', 79, 64);
  ctx.fillText(props.readyStockLine2 || 'STOCK', 79, 102);
  ctx.restore();

  // 3. Header: Logo Shield + PC GAMES Trapezoid + GAME RESMI ORIGINAL
  const logoIn = easeOutBack(clamp01(frame / 20));
  ctx.save();
  ctx.translate(W / 2, 124);
  ctx.scale(logoIn, logoIn);
  ctx.fillStyle = '#0D111A';
  ctx.strokeStyle = '#D8B15B';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -92); ctx.lineTo(78, -64); ctx.lineTo(78, 22);
  ctx.quadraticCurveTo(78, 68, 0, 92);
  ctx.quadraticCurveTo(-78, 68, -78, 22);
  ctx.lineTo(-78, -64); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, -60, -60, 120, 120, 22);
    ctx.clip();
    ctx.drawImage(logoImg, -60, -60, 120, 120);
    ctx.restore();
  }
  ctx.restore();

  // Trapezoid PC GAMES
  const plateIn = easeOutBack(clamp01((frame - 8) / 22));
  ctx.save();
  ctx.translate(W / 2, 281);
  ctx.scale(0.82 + 0.18 * plateIn, 0.82 + 0.18 * plateIn);
  ctx.globalAlpha = clamp01((frame - 8) / 14);
  const trapGrad = ctx.createLinearGradient(-235, 0, 235, 0);
  trapGrad.addColorStop(0, '#B88B36');
  trapGrad.addColorStop(0.5, '#FFF5CC');
  trapGrad.addColorStop(1, '#946B24');
  ctx.fillStyle = trapGrad;
  ctx.strokeStyle = '#FFF8DE';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-225, -40); ctx.lineTo(225, -40); ctx.lineTo(195, 40); ctx.lineTo(-195, 40); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#161003';
  ctx.font = '900 44px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(props.badgeTop || 'PC GAMES', 0, 2);
  ctx.restore();

  // Headline GAME RESMI ORIGINAL
  const titleIn = easeOutBack(clamp01((frame - 14) / 22));
  ctx.save();
  ctx.globalAlpha = clamp01((frame - 14) / 14);
  const headGrad = ctx.createLinearGradient(120, 0, 960, 0);
  headGrad.addColorStop(0, '#8A6321');
  headGrad.addColorStop(0.3, '#E5C068');
  headGrad.addColorStop(0.5, '#FFF6D6');
  headGrad.addColorStop(0.7, '#D8B15B');
  headGrad.addColorStop(1, '#8A6321');
  ctx.fillStyle = headGrad;
  ctx.font = '900 66px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(props.headline || 'GAME RESMI ORIGINAL', W / 2, 406 + (1 - titleIn) * 28);
  ctx.restore();

  // 4. Game Card (Center -> Slide Left)
  const cardIn = easeOutBack(clamp01((frame - 4) / 24));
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
  ctx.globalAlpha = clamp01((frame - 4) / 14);

  // Neon cyan shadow + border
  ctx.shadowColor = '#27B8FF';
  ctx.shadowBlur = 32 + 12 * Math.sin(frame / 6);
  ctx.fillStyle = '#070B14';
  ctx.strokeStyle = '#27B8FF';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 8);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Clip inside card
  ctx.save();
  drawRoundedRect(ctx, -CARD_W / 2 + 3, -CARD_H / 2 + 3, CARD_W - 6, CARD_H - 6, 6);
  ctx.clip();

  if (artworkImg) {
    const imgZoom = lerp(1, 1.07, frame / totalFrames);
    const areaH = CARD_H - 64;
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

  // Bottom dark gradient overlay
  const cardGrad = ctx.createLinearGradient(0, -CARD_H / 2 + 380, 0, CARD_H / 2 - 64);
  cardGrad.addColorStop(0, 'rgba(6,9,16,0)');
  cardGrad.addColorStop(0.65, 'rgba(6,9,16,0.88)');
  cardGrad.addColorStop(1, '#060910');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(-CARD_W / 2, -CARD_H / 2 + 380, CARD_W, CARD_H - 380 - 64);

  // Game Title + Subtitle + Genre
  const titleSize = (props.gameTitle || '').length > 12 ? 50 : 62;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${titleSize}px "Playfair Display", Georgia, serif`;
  ctx.fillText(props.gameTitle || 'CYBERPUNK', 0, CARD_H / 2 - 172);

  if (props.gameSubtitle) {
    ctx.fillStyle = '#F5DA8B';
    ctx.font = '900 54px "Playfair Display", Georgia, serif';
    ctx.fillText(props.gameSubtitle, 0, CARD_H / 2 - 118);
  }

  ctx.fillStyle = '#EFE2BE';
  ctx.font = '700 22px "Playfair Display", Georgia, serif';
  ctx.fillText(props.genre || 'ACTION RPG', 0, CARD_H / 2 - 82);

  // Platform strip
  ctx.fillStyle = '#050810';
  ctx.fillRect(-CARD_W / 2, CARD_H / 2 - 64, CARD_W, 64);
  const plats = props.platforms || ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'];
  ctx.fillStyle = '#F3F6FA';
  ctx.font = '800 17px system-ui, sans-serif';
  const stepW = CARD_W / plats.length;
  plats.forEach((p, idx) => {
    ctx.fillText(p, -CARD_W / 2 + stepW * (idx + 0.5), CARD_H / 2 - 26);
  });

  ctx.restore();
  ctx.restore();

  // 5. Right Column: 4 Double-Ring Gold Feature Pills
  if (frame >= 58) {
    const feats = props.features || [];
    feats.slice(0, 4).forEach((feat, idx) => {
      const delay = 72 + idx * 20;
      const p = easeOutBack(clamp01((frame - delay) / 22));
      const op = clamp01((frame - delay) / 12);
      if (op <= 0) return;

      const px = 610 + (1 - p) * 320;
      const py = 560 + idx * 190 + Math.sin((frame + idx * 22) / 18) * 2.5;
      const pw = 435;
      const ph = 152;

      ctx.save();
      ctx.globalAlpha = op;
      // Outer ring
      ctx.strokeStyle = 'rgba(197,155,71,0.55)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, px, py, pw, ph, ph / 2);
      ctx.stroke();

      // Inner pill
      const pillFill = ctx.createLinearGradient(0, py, 0, py + ph);
      pillFill.addColorStop(0, 'rgba(27,32,44,0.95)');
      pillFill.addColorStop(1, 'rgba(11,14,21,0.97)');
      ctx.fillStyle = pillFill;
      ctx.strokeStyle = '#E5C068';
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, px + 8, py + 8, pw - 16, ph - 16, (ph - 16) / 2);
      ctx.fill();
      ctx.stroke();

      // Left gold emblem badge
      ctx.beginPath();
      ctx.arc(px + 68, py + ph / 2, 32, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(216,177,91,0.2)';
      ctx.fill();
      ctx.strokeStyle = '#FFF2BF';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#FFF2BF';
      ctx.font = '900 28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const iconChar = feat.icon === 'steam' ? '★' : feat.icon === 'users' ? '👥' : feat.icon === 'check' ? '✓' : '🛡';
      ctx.fillText(iconChar, px + 68, py + ph / 2 + 2);

      // Text
      ctx.textAlign = feat.highlightNumber ? 'center' : 'left';
      const tx = feat.highlightNumber ? px + 265 : px + 118;
      if (feat.topText) {
        ctx.fillStyle = '#EFE2BE';
        ctx.font = '800 21px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.topText, tx, py + 48);
      }
      if (feat.highlightNumber) {
        ctx.fillStyle = '#FFE89E';
        ctx.font = '900 56px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.mainText, tx, py + 102);
      } else {
        const lines = String(feat.mainText || '').split('\n');
        ctx.fillStyle = '#EFE2BE';
        ctx.font = '900 32px "Playfair Display", Georgia, serif';
        if (lines.length === 1) {
          ctx.fillText(lines[0], tx, feat.bottomText ? py + 62 : py + ph / 2);
        } else {
          ctx.fillText(lines[0], tx, py + 58);
          ctx.fillText(lines[1], tx, py + 96);
        }
      }
      if (feat.bottomText) {
        ctx.fillStyle = '#D8B15B';
        ctx.font = '700 20px "Playfair Display", Georgia, serif';
        ctx.fillText(feat.bottomText, tx, py + 102);
      }
      ctx.restore();
    });
  }

  // 6. Bottom CTA Bar (Crown + Champagne Bar + Clock)
  const ctaIn = easeOutBack(clamp01((frame - 152) / 24));
  const ctaOp = clamp01((frame - 152) / 14);
  if (ctaOp > 0) {
    const cy = H - 62 - 88 + (1 - ctaIn) * 220;
    ctx.save();
    ctx.globalAlpha = ctaOp;

    // Bar
    const barGrad = ctx.createLinearGradient(0, cy - 52, 0, cy + 52);
    barGrad.addColorStop(0, '#FFF5CC');
    barGrad.addColorStop(0.4, '#E5C270');
    barGrad.addColorStop(1, '#855C18');
    ctx.fillStyle = barGrad;
    ctx.strokeStyle = '#FFF8DE';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 110, cy - 52, W - 220, 104, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#150F03';
    ctx.font = '900 41px "Playfair Display", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(props.ctaText || 'PROSES CEPAT TANPA RIBET', W / 2, cy + 2);

    // Left Gold Crown Coin
    const coinGrad = ctx.createRadialGradient(90, cy - 20, 10, 110, cy, 84);
    coinGrad.addColorStop(0, '#FFF7D6');
    coinGrad.addColorStop(0.5, '#DEC072');
    coinGrad.addColorStop(1, '#6B4A14');
    ctx.beginPath();
    ctx.arc(110, cy, 82, 0, Math.PI * 2);
    ctx.fillStyle = coinGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFF5CC';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = '#FFF8DE';
    ctx.font = '900 66px Georgia, serif';
    ctx.fillText('♛', 110, cy + 4);

    // Right Gold Clock Medallion
    ctx.beginPath();
    ctx.arc(W - 106, cy, 78, 0, Math.PI * 2);
    ctx.fillStyle = coinGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFF6D1';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W - 106, cy, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#10141D';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W - 106, cy, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#E5C270';
    ctx.fill();

    // Animated clock hands
    const minRad = ((frame * 8 - 90) * Math.PI) / 180;
    ctx.strokeStyle = '#161003';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W - 106, cy);
    ctx.lineTo(W - 106 + Math.cos(minRad) * 34, cy + Math.sin(minRad) * 34);
    ctx.stroke();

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

  // 1. Preload images
  const [artworkImg, logoImg] = await Promise.all([
    loadImageElement(props.artworkUrl).catch(() => null),
    loadImageElement(props.logoUrl).catch(() => null),
  ]);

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
    videoBitsPerSecond: 6_500_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  // Helper to schedule an AudioBuffer at exact offset in seconds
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

    // Schedule all audio tracks synced to frame timestamps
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

      drawPromoFrame(ctx, currentFrame, totalFrames, props, { artworkImg, logoImg });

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
