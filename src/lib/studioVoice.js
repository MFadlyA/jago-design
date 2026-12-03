import { supabase } from './supabaseClient';

const MESSAGES = {
  LOGIN_REQUIRED: 'Sesi akun berakhir. Silakan login lagi.',
  VOICE_ACCESS_DENIED: 'Akun ini tidak memiliki akses ke pengaturan atau layanan VO.',
  VOICE_CONFIG_UNAVAILABLE: 'Pengaturan VO bersama belum dapat diakses.',
  VOICE_FUNCTION_NOT_DEPLOYED: 'Edge Function studio-voice belum tersedia di proyek Supabase.',
  VOICE_KEY_NOT_CONFIGURED: 'API key bersama belum disimpan oleh admin.',
  VOICE_RATE_LIMIT: 'Terlalu banyak permintaan VO. Coba lagi dalam satu menit.',
  INVALID_KEY_FORMAT: 'Salin Gemini API key lengkap dari Google AI Studio. Pastikan tidak ada spasi atau baris baru di tengah key.',
  INVALID_VOICE_SCRIPT: 'Isi naskah narasi dengan maksimal 3.000 karakter.',
  INVALID_VOICE_SETTINGS: 'Pilihan template atau suara tidak dikenali.',
  GEMINI_REQUEST_REJECTED: 'Gemini menolak permintaan VO. Minta admin memeriksa API key dan akses model TTS.',
  GEMINI_QUOTA: 'Kuota Gemini sedang habis. Coba lagi nanti atau hubungi admin.',
  GEMINI_UNAVAILABLE: 'Layanan Gemini gagal merespons. Silakan coba lagi.',
  GEMINI_NO_AUDIO: 'Gemini tidak menghasilkan audio. Periksa naskah dan coba lagi.',
};

function voiceError(code) {
  return Object.assign(new Error(MESSAGES[code] || 'Layanan VO bersama belum dapat diakses.'), { code });
}

export async function requestStudioVoice(body, signal) {
  if (!supabase) throw voiceError('VOICE_FUNCTION_NOT_DEPLOYED');
  const { data, error, response } = await supabase.functions.invoke('studio-voice', {
    body,
    signal,
    timeout: body.action === 'generate' ? 90_000 : 20_000,
  });
  if (!error) return data;
  const details = await response?.json().catch(() => null);
  if (details?.code && Object.hasOwn(MESSAGES, details.code)) throw voiceError(details.code);
  if (response?.status === 404) throw voiceError('VOICE_FUNCTION_NOT_DEPLOYED');
  if (response?.status === 401) throw voiceError('LOGIN_REQUIRED');
  throw voiceError('VOICE_CONFIG_UNAVAILABLE');
}
