export const CLASSIC_VIDEO_TEMPLATE = 'classic';
export const SHOPEE_VIDEO_TEMPLATE = 'shopee-guide';

const featureLine = (features, fallback) => features.length
  ? features.map((feature) => feature.replace(/[.!?]+$/, '')).join(', ')
  : fallback;

export const VIDEO_TEMPLATES = [
  {
    id: CLASSIC_VIDEO_TEMPLATE,
    label: 'Jago Classic',
    description: 'Showcase emas dengan empat poin keunggulan.',
    scriptField: 'narrationScript',
    voiceId: 'Charon',
  },
  {
    id: 'cinematic-reveal',
    label: 'Cinematic Reveal',
    description: 'Pembuka ala trailer dengan musik sinematik dan dentuman bass.',
    scriptField: 'cinematicNarrationScript',
    voiceId: 'Charon',
    delivery: {
      direction: 'pakai suara rendah dan tenang seperti trailer film; beri jeda singkat setelah pembuka dan beri tekanan pada nama game',
      rate: '-4%',
      pitch: '-4Hz',
    },
    soundtrack: [
      { at: 0, file: 'impact', volume: 0.48 },
      { at: 6, file: 'riser', volume: 0.28 },
      { at: 72, file: 'resolve', volume: 0.34 },
    ],
    buildScript: ({ title, features }) =>
      `Setiap petualangan dimulai dengan satu pilihan. Inilah ${title}. ${featureLine(features.slice(0, 2), 'Temukan petualangan berikutnya')}. Mulai ceritamu bersama Jago Games.`,
  },
  {
    id: 'arcade-rush',
    label: 'Arcade Rush',
    description: 'Aksen neon dengan beat retro dan efek suara 8-bit.',
    scriptField: 'arcadeNarrationScript',
    voiceId: 'Fenrir',
    delivery: {
      direction: 'bacakan dengan tempo cepat, antusias, dan ritme tajam seperti pengumuman turnamen arcade',
      rate: '+28%',
      pitch: '+5Hz',
    },
    soundtrack: [
      { at: 8, file: 'boot', volume: 0.36 },
      { at: 37, file: 'combo', volume: 0.28 },
      { at: 65, file: 'confirm', volume: 0.34 },
    ],
    buildScript: ({ title, features }) => {
      const callouts = features.slice(0, 3).map((feature) => `${feature.replace(/[.!?]+$/, '')}!`);
      return [`Siap? Tiga, dua, satu! Saatnya main ${title}!`, ...callouts, 'Cek sekarang di Jago Games!'].join(' ');
    },
  },
  {
    id: 'game-spotlight',
    label: 'Game Spotlight',
    description: 'Tampilan katalog dengan piano elektrik dan efek transisi lembut.',
    scriptField: 'spotlightNarrationScript',
    voiceId: 'Aoede',
    delivery: {
      direction: 'gunakan nada hangat dan informatif seperti sedang merekomendasikan game kepada teman, dengan tempo santai dan artikulasi jelas',
      rate: '+3%',
      pitch: '-2Hz',
    },
    soundtrack: [
      { at: 6, file: 'swipe', volume: 0.25 },
      { at: 43, file: 'detail', volume: 0.28 },
      { at: 72, file: 'close', volume: 0.31 },
    ],
    buildScript: ({ title, features }) =>
      `Lagi cari ${title}? Ini beberapa detail yang bisa kamu pertimbangkan: ${featureLine(features.slice(0, 3), 'Cek fitur dan platform yang tersedia')}. Lihat detail produknya di Jago Games sebelum memilih.`,
  },
  {
    id: SHOPEE_VIDEO_TEMPLATE,
    label: 'Cara Beli di Shopee',
    description: 'Panduan tiga langkah dengan musik malet dan bunyi penanda langkah.',
    scriptField: 'purchaseNarrationScript',
    voiceId: 'Aoede',
    delivery: {
      direction: 'bacakan seperti pemandu belanja yang ramah; beri jeda antar langkah dan ucapkan nama tombol dengan jelas',
      rate: '+5%',
      pitch: '+1Hz',
    },
  },
];

export const VIDEO_SCRIPT_FIELDS = VIDEO_TEMPLATES.map(({ scriptField }) => scriptField);
export const DEFAULT_VIDEO_SCRIPTS = Object.fromEntries(VIDEO_SCRIPT_FIELDS.map((field) => [field, null]));

export const SHOPEE_MIN_DURATION = 540;
export const SHOPEE_INTRO_END = 0.17;
export const SHOPEE_OUTRO_START = 0.82;

export const DEFAULT_PURCHASE_TEXT = {
  shopName: 'Jago Games',
  purchaseHeadline: 'Cara beli game di Shopee',
  purchaseCta: 'Buka toko di Shopee',
  purchaseSteps: [
    { title: 'Temukan gamenya', detail: 'Cari toko kami di Shopee, lalu buka produk untuk game yang kamu inginkan.' },
    { title: 'Cek pilihan produk', detail: 'Baca deskripsi, pilih varian jika tersedia, lalu tekan Beli Sekarang.' },
    { title: 'Selesaikan pesanan', detail: 'Pilih metode pembayaran, cek rincian pesanan, lalu tekan Buat Pesanan.' },
  ],
};

export function getPurchaseStepStarts(duration, stepCount) {
  const stepFraction = (SHOPEE_OUTRO_START - SHOPEE_INTRO_END) / stepCount;
  return Array.from({ length: stepCount }, (_, index) =>
    Math.round(duration * (SHOPEE_INTRO_END + index * stepFraction)));
}

export function buildPurchaseScript(game, shopName, steps, callToAction) {
  const intro = `Mau beli ${game || 'game favoritmu'}? Ini caranya di Shopee, lewat toko ${shopName}.`;
  return [intro, ...steps.map(({ detail }) => detail.trim()), callToAction.trim()].filter(Boolean).join(' ');
}
