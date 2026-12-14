import { masterAudioFileInBrowser } from './videoExporter';
import { requestStudioVoice } from '../lib/studioVoice';

export const VOICE_OPTIONS = [
  { id: 'Charon', edgeId: 'id-ID-ArdiNeural', label: 'Pria — Bulat & Berwibawa', gender: 'male' },
  { id: 'Fenrir', edgeId: 'id-ID-ArdiNeural', label: 'Pria — Enerjik & Tegas', gender: 'male' },
  { id: 'Aoede', edgeId: 'id-ID-GadisNeural', label: 'Wanita — Cerah & Jernih', gender: 'female' },
];

/**
 * Wrap raw 16-bit little-endian mono PCM (24000 Hz from Gemini TTS) in a standard WAV header.
 */
function pcm16ToWavBlob(pcmBytes, sampleRate = 24000, channels = 1) {
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = pcmBytes.byteLength;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: 'audio/wav' });
}

function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generate expressive Indonesian Voiceover directly from the browser via Gemini 2.5 Flash TTS.
 * Works 100% on static hosting (Cloudflare Workers Static Assets, Cloudflare Pages, localhost).
 */
async function generateWithGeminiTts(text, voiceId, apiKey, delivery) {
  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent';

  const styledPrompt = delivery
    ? `Bacakan naskah berikut dalam bahasa Indonesia: ${delivery.direction}. Ikuti isi naskah tanpa menambahkan kata lain.\n\n${text}`
    : `Bacakan naskah iklan game Bahasa Indonesia berikut dengan suara penyiar iklan profesional yang bulat, mantap, berwibawa, tempo cepat-enerjik, dan penuh semangat (tanpa menambahkan kata lain):\n\n${text}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ parts: [{ text: styledPrompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voiceId || 'Charon',
            },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    throw Object.assign(
      new Error(`Gemini TTS gagal (${res.status}). Periksa akses API key pribadi Anda.`),
      { code: 'PERSONAL_GEMINI_ERROR' },
    );
  }

  const json = await res.json();
  const inlineData = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inlineData?.data) {
    throw new Error('Gemini TTS tidak mengembalikan data audio.');
  }

  const mime = inlineData.mimeType || 'audio/L16;rate=24000';
  const rawBytes = base64ToUint8Array(inlineData.data);

  if (mime.toLowerCase().includes('pcm') || mime.toLowerCase().includes('l16')) {
    const rateMatch = mime.match(/rate=(\d+)/i);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;
    return pcm16ToWavBlob(rawBytes, sampleRate, 1);
  }

  return new Blob([rawBytes], { type: mime });
}

/**
 * Try /api/tts backend if deployed on Cloudflare Pages Functions.
 */
async function generateWithBackendApi(text, edgeVoiceId, delivery) {
  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voice: edgeVoiceId || 'id-ID-ArdiNeural',
      rate: delivery?.rate ?? '+20%',
      pitch: delivery?.pitch ?? (edgeVoiceId === 'id-ID-ArdiNeural' ? '-1Hz' : '+0Hz'),
    }),
  });

  if (!res.ok) {
    throw new Error(`API_UNAVAILABLE_${res.status}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('audio')) {
    throw new Error('API_UNAVAILABLE_NON_AUDIO');
  }

  return await res.blob();
}

/**
 * Main Voiceover generator:
 * 1. Use the shared Gemini key through the authenticated Supabase Edge Function.
 * 2. Without a configured shared key, use the existing personal key or /api/tts.
 * 3. Applies Broadcast Studio Mastering (EQ + Compressor) to the result.
 */
export async function generateDynamicVoiceover({ text, voiceOption, apiKey, delivery, template = 'classic', animateMouth = false }) {
  const effectiveKey = (apiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const selected = VOICE_OPTIONS.find((v) => v.id === voiceOption) || VOICE_OPTIONS[0];

  let rawBlob;
  let engine;

  try {
    rawBlob = await requestStudioVoice({ action: 'generate', text, voice: selected.id, template });
    engine = 'Gemini VO Bersama';
  } catch (error) {
    if (!['VOICE_KEY_NOT_CONFIGURED', 'VOICE_FUNCTION_NOT_DEPLOYED'].includes(error.code)) throw error;
  }

  if (!rawBlob && effectiveKey) {
    rawBlob = await generateWithGeminiTts(text, selected.id, effectiveKey, delivery);
    engine = 'Gemini AI Voice';
  } else if (!rawBlob) {
    try {
      rawBlob = await generateWithBackendApi(text, selected.edgeId, delivery);
      engine = 'Edge Neural';
    } catch {
      const err = new Error('NEED_GEMINI_KEY');
      err.code = 'NEED_GEMINI_KEY';
      throw err;
    }
  }

  const { url: masteredUrl, durationSec, mouthTrack } = await masterAudioFileInBrowser(rawBlob, { animateMouth });
  return {
    audioUrl: masteredUrl,
    durationSec,
    mouthTrack,
    engine,
    voiceLabel: selected.label,
  };
}
