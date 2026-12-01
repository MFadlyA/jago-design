/**
 * Load an image from a dataURL / objectURL / public URL.
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Convert File to Data URL.
 */
export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Crop artwork (and optionally logo) from an uploaded Jago Games poster.
 * Supports:
 * - 'jago-poster': auto-crops the artwork area from a 1:1 Jago Games Single Showcase poster
 * - 'full-cover': uses the entire uploaded image directly as the game artwork
 */
export async function extractPosterAssets(dataUrl, cropMode = 'jago-poster') {
  if (cropMode === 'full-cover') {
    return {
      artworkUrl: dataUrl,
      logoUrl: null,
    };
  }

  const img = await loadImageElement(dataUrl);
  const w = img.naturalWidth;
  const h = img.naturalHeight;

  // For 1:1 Jago Games poster (like poster.jpg):
  // The artwork lives inside the blue neon card on the left:
  // approx x: 8.8% -> 45.2% (width ~36.4%), y: 35.8% -> 75.2% (height ~39.4%)
  const ratio = w / h;
  let cropX, cropY, cropW, cropH;

  if (ratio > 0.85 && ratio < 1.15) {
    // 1:1 Square Jago Showcase poster
    cropX = Math.round(w * 0.088);
    cropY = Math.round(h * 0.358);
    cropW = Math.round(w * 0.364);
    cropH = Math.round(h * 0.394);
  } else {
    // Fallback for non-square posters: center-crop 4:5 portrait
    const targetRatio = 470 / 602;
    if (ratio > targetRatio) {
      cropH = h;
      cropW = Math.round(h * targetRatio);
      cropX = Math.round((w - cropW) / 2);
      cropY = 0;
    } else {
      cropW = w;
      cropH = Math.round(w / targetRatio);
      cropX = 0;
      cropY = Math.round((h - cropH) / 2);
    }
  }

  const artCanvas = document.createElement('canvas');
  artCanvas.width = 640;
  artCanvas.height = Math.round((640 * cropH) / cropW);
  const artCtx = artCanvas.getContext('2d');
  artCtx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, artCanvas.width, artCanvas.height);

  return {
    artworkUrl: artCanvas.toDataURL('image/png'),
    logoUrl: null, // Keep crisp default Jago Games logo
  };
}

/**
 * Compress/resize poster image to max 1024px JPEG for fast, reliable Gemini Vision analysis.
 */
async function resizeImageForVision(dataUrl, maxDim = 1024) {
  const img = await loadImageElement(dataUrl);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.85);
  const base64 = jpegDataUrl.split(',')[1];
  return { mimeType: 'image/jpeg', base64Data: base64 };
}

/**
 * Analyze a poster image using Gemini Vision REST API (strict JSON mode + model fallback)
 * to auto-extract gameTitle, gameSubtitle, genre, badgeTop, ctaText, and platforms.
 */
export async function analyzePosterWithGemini(dataUrl, apiKey) {
  const key = (apiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  if (!key) {
    throw new Error('Gemini API Key belum diisi.');
  }

  const { mimeType, base64Data } = await resizeImageForVision(dataUrl, 1024);

  const prompt = `Baca semua teks pada poster game ini dengan teliti. Kembalikan JSON valid dengan field berikut:
{
  "gameTitle": "NAMA GAME UTAMA KAPITAL (misal: CALL OF DUTY, CYBERPUNK, RED DEAD REDEMPTION, GTA)",
  "gameSubtitle": "ANGKA SERI ATAU SUBJUDUL KAPITAL (misal: MW3, 2077, 2, V — isi string kosong '' jika tidak ada)",
  "genre": "GENRE GAME KAPITAL (misal: ACTION RPG, ACTION FPS, OPEN WORLD — tebak genre yang paling tepat jika tidak tertulis di poster)",
  "badgeTop": "TEKS PLAT ATAS (misal: PC GAMES atau PS5 GAMES, default 'PC GAMES')",
  "ctaText": "TEKS BANNER BAWAH (default 'PROSES CEPAT TANPA RIBET')",
  "platforms": ["PS5", "XBOX", "PC", "STEAM", "EPIC", "GOG"]
}
Untuk platforms, pilih hanya dari: PS5, XBOX, PC, STEAM, EPIC, GOG yang terlihat pada poster (jika tidak terlihat, kembalikan semua 6).`;

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  let lastError = null;

  for (const modelName of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inlineData: { mimeType, data: base64Data } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        throw new Error(`Gemini (${modelName}) error ${res.status}: ${errBody.slice(0, 140)}`);
      }

      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Respons AI tidak berisi JSON.');
      }

      const parsed = JSON.parse(jsonMatch[0]);
      const validPlats = ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'];
      const detectedPlats = Array.isArray(parsed.platforms)
        ? parsed.platforms
            .map((p) => String(p).toUpperCase().replace('EPIC GAMES', 'EPIC').trim())
            .filter((p) => validPlats.includes(p))
        : [];

      return {
        gameTitle: String(parsed.gameTitle || '').toUpperCase().trim(),
        gameSubtitle: String(parsed.gameSubtitle || '').toUpperCase().trim(),
        genre: String(parsed.genre || 'ACTION RPG').toUpperCase().trim(),
        badgeTop: String(parsed.badgeTop || 'PC GAMES').toUpperCase().trim(),
        ctaText: String(parsed.ctaText || 'PROSES CEPAT TANPA RIBET').toUpperCase().trim(),
        platforms: detectedPlats.length > 0 ? [...new Set(detectedPlats)] : validPlats,
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Gagal membaca poster dengan Gemini Vision.');
}
