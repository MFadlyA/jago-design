import { GoogleGenerativeAI } from '@google/generative-ai';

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
 * Analyze a poster image using Gemini Vision API to auto-extract
 * gameTitle, gameSubtitle, genre, platforms, and headline.
 */
export async function analyzePosterWithGemini(dataUrl, apiKey) {
  const key = (apiKey || import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  if (!key) {
    return null;
  }

  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;

  const mimeType = match[1];
  const base64Data = match[2];

  const genAI = new GoogleGenerativeAI(key);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `Analisis poster game ini dan kembalikan HANYA JSON valid (tanpa markdown/backtick) dengan struktur persis berikut:
{
  "gameTitle": "NAMA GAME UTAMA DALAM HURUF KAPITAL (contoh: CYBERPUNK atau CALL OF DUTY)",
  "gameSubtitle": "SUBJUDUL ATAU ANGKA SERI (contoh: 2077 atau MW3, kosongkan string '' jika tidak ada)",
  "genre": "GENRE GAME KAPITAL (contoh: ACTION RPG atau ACTION FPS)",
  "badgeTop": "PC GAMES",
  "platforms": ["PS5", "XBOX", "PC", "STEAM", "EPIC", "GOG"]
}`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Data,
        mimeType,
      },
    },
  ]);

  const rawText = result.response.text().trim();
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    gameTitle: String(parsed.gameTitle || '').toUpperCase().trim(),
    gameSubtitle: String(parsed.gameSubtitle || '').toUpperCase().trim(),
    genre: String(parsed.genre || 'ACTION RPG').toUpperCase().trim(),
    badgeTop: String(parsed.badgeTop || 'PC GAMES').toUpperCase().trim(),
    platforms: Array.isArray(parsed.platforms) && parsed.platforms.length > 0
      ? parsed.platforms.map((p) => String(p).toUpperCase().trim()).slice(0, 6)
      : ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'],
  };
}
