const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-region',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};

const NARRATION_STYLES: Record<string, string> = {
  classic: 'Penyiar iklan game Indonesia dengan suara bulat, mantap, berwibawa, tempo cepat dan penuh semangat.',
  'cinematic-reveal': 'Suara rendah dan tenang seperti trailer film Indonesia, dengan jeda singkat dan penekanan pada nama game.',
  'arcade-rush': 'Tempo cepat, antusias, dan ritme tajam seperti pengumuman turnamen arcade Indonesia.',
  'game-spotlight': 'Nada hangat dan informatif seperti merekomendasikan game kepada teman dalam bahasa Indonesia.',
  'shopee-guide': 'Pemandu belanja Indonesia yang ramah, dengan jeda antar langkah dan pengucapan nama tombol yang jelas.',
};

const VOICES = new Set(['Charon', 'Fenrir', 'Aoede']);
const MAX_BODY_BYTES = 24_000;
const MAX_SCRIPT_LENGTH = 3000;
const MAX_KEY_LENGTH = 4096;
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: HEADERS });
}

function failure(code: string, status: number) {
  return json({ code }, status);
}

async function collectRequest(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    return null;
  }
}

async function generateVoice(apiKey: string, text: string, voice: string, template: string) {
  const response = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    signal: AbortSignal.timeout(65_000),
    body: JSON.stringify({
      model: 'gemini-3.8-flash-tts',
      store: false,
      input: [{ type: 'user_input', content: [{
        type: 'text',
        text,
        annotations: [{ type: 'speech_metadata', style: NARRATION_STYLES[template] }],
      }] }],
      response_format: { type: 'audio', mime_type: 'audio/wav' },
      generation_config: { speech_config: [{ voice }] },
    }),
  });

  if (!response.ok) {
    if (response.status === 429) return failure('GEMINI_QUOTA', 503);
    if ([400, 401, 403].includes(response.status)) return failure('GEMINI_REQUEST_REJECTED', 502);
    return failure('GEMINI_UNAVAILABLE', 502);
  }

  const result = await response.json();
  const audio = result.steps?.filter((step: { type: string }) => step.type === 'model_output')
    .flatMap((step: { content: { type: string, data?: string }[] }) => step.content)
    .findLast((item: { type: string, data?: string }) => item.type === 'audio' && item.data);
  if (!audio?.data) return failure('GEMINI_NO_AUDIO', 502);
  const binary = atob(audio.data);
  if (!binary.startsWith('RIFF') || binary.slice(8, 12) !== 'WAVE') {
    return failure('GEMINI_NO_AUDIO', 502);
  }
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new Response(bytes, { headers: { ...HEADERS, 'Content-Type': 'application/octet-stream' } });
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: HEADERS });
  if (request.method !== 'POST') return failure('METHOD_NOT_ALLOWED', 405);
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return failure('LOGIN_REQUIRED', 401);

  const url = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !anonKey || !serviceKey) return failure('VOICE_CONFIG_UNAVAILABLE', 503);

  try {
    const identity = await fetch(`${url}/auth/v1/user`, {
      headers: { Authorization: auth, apikey: anonKey },
      signal: AbortSignal.timeout(10_000),
    });
    if (identity.status === 401 || identity.status === 403) return failure('LOGIN_REQUIRED', 401);
    if (!identity.ok) return failure('VOICE_CONFIG_UNAVAILABLE', 503);
    const { id } = await identity.json();
    if (typeof id !== 'string') return failure('LOGIN_REQUIRED', 401);

    const body = await collectRequest(request);
    let rpc: string;
    let params: Record<string, string>;
    let voiceRequest: { text: string; voice: string; template: string } | undefined;
    switch (body?.action) {
      case 'status':
        rpc = 'studio_voice_key_status';
        params = { p_admin_id: id };
        break;
      case 'save': {
        const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
        // Treat Google keys as opaque HTTP header values, including authorization keys with dots.
        if (!apiKey || apiKey.length > MAX_KEY_LENGTH || /[^\x21-\x7e]/.test(apiKey)) {
          return failure('INVALID_KEY_FORMAT', 400);
        }
        rpc = 'studio_voice_save_key';
        params = { p_admin_id: id, p_api_key: apiKey };
        break;
      }
      case 'generate': {
        const text = typeof body.text === 'string' ? body.text.trim() : '';
        if (!text || text.length > MAX_SCRIPT_LENGTH) return failure('INVALID_VOICE_SCRIPT', 400);
        if (!VOICES.has(body.voice) || !Object.hasOwn(NARRATION_STYLES, body.template)) {
          return failure('INVALID_VOICE_SETTINGS', 400);
        }
        voiceRequest = { text, voice: body.voice, template: body.template };
        rpc = 'studio_voice_claim_request';
        params = { p_user_id: id };
        break;
      }
      default:
        return failure('INVALID_VOICE_ACTION', 400);
    }

    const response = await fetch(`${url}/rest/v1/rpc/${rpc}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`, apikey: serviceKey, 'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify(params),
    });
    if (response.status === 403) return failure('VOICE_ACCESS_DENIED', 403);
    if (response.status === 429) return failure('VOICE_RATE_LIMIT', 429);
    if (!response.ok) return failure('VOICE_CONFIG_UNAVAILABLE', 503);
    const data = await response.json();
    if (!voiceRequest) return json({
      configured: data?.configured === true,
      updatedAt: typeof data?.updatedAt === 'string' ? data.updatedAt : null,
    });
    if (typeof data !== 'string' || !data) return failure('VOICE_KEY_NOT_CONFIGURED', 409);

    try {
      return await generateVoice(data, voiceRequest.text, voiceRequest.voice, voiceRequest.template);
    } catch {
      return failure('GEMINI_UNAVAILABLE', 502);
    }
  } catch {
    return failure('VOICE_CONFIG_UNAVAILABLE', 503);
  }
});
