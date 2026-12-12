import { onRequestOptions, onRequestPost } from './functions/api/tts.js';

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/tts') {
      return env.ASSETS.fetch(request);
    }
    if (request.method === 'OPTIONS') return onRequestOptions();
    if (request.method === 'POST') return onRequestPost({ request });
    return new Response(null, { status: 405, headers: { Allow: 'POST, OPTIONS' } });
  }
};
