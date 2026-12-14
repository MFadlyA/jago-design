import { ANIME_PROMO_TEMPLATES } from './animePromoTemplates';
import { REFERENCE_PROMO_TEMPLATES } from './referencePromoTemplates';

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
  {
    id: 'signal-drop',
    label: 'Signal Drop',
    description: 'Siaran gelap dengan radar, denyut synth, dan potongan sinyal.',
    scriptField: 'signalNarrationScript',
    voiceId: 'Charon',
    voiceProfile: 'cinematic-reveal',
    delivery: {
      direction: 'seperti operator radio yang melaporkan sinyal misterius, singkat dan tegas',
      rate: '+2%',
      pitch: '-3Hz',
    },
    soundtrack: [
      { at: 5, file: 'scan', volume: 0.31 },
      { at: 104, file: 'switch', volume: 0.29 },
      { at: 286, file: 'lock', volume: 0.35 },
    ],
    buildScript: ({ title, features }) =>
      `Sinyal terdeteksi. Target ditemukan: ${title}. ${featureLine(features.slice(0, 2), 'Buka detail produknya')}. Transmisi selesai. Temukan gamenya di Jago Games.`,
  },
  {
    id: 'paper-cut',
    label: 'Paper Cut',
    description: 'Kolase stiker yang bergerak dengan beat funk dan bunyi sobekan kertas.',
    scriptField: 'paperCutNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: {
      direction: 'bergaya pembawa acara pop yang spontan dan ceria, dengan aksen kuat pada kata seru',
      rate: '+18%',
      pitch: '+3Hz',
    },
    soundtrack: [
      { at: 7, file: 'rip', volume: 0.32 },
      { at: 120, file: 'stamp', volume: 0.28 },
      { at: 274, file: 'pop', volume: 0.33 },
    ],
    buildScript: ({ title, features }) =>
      `Stop scroll! ${title} masuk daftar main hari ini. ${featureLine(features.slice(0, 2), 'Kenali fitur dan platformnya')}. Penasaran? Cek detailnya di Jago Games!`,
  },
  {
    id: 'shopee-shop-ticket',
    kind: 'store',
    label: 'Tiket Toko Shopee',
    description: 'Tiket belanja, stempel animasi, dan musik swing ringan untuk promo toko.',
    scriptField: 'shopTicketNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'shopee-guide',
    delivery: {
      direction: 'sambutan singkat yang hangat dan menyenangkan seperti menyapa orang yang baru masuk toko',
      rate: '+8%',
      pitch: '+1Hz',
    },
    soundtrack: [
      { at: 7, file: 'print', volume: 0.3 },
      { at: 108, file: 'stamp', volume: 0.33 },
      { at: 266, file: 'bell', volume: 0.32 },
    ],
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Selamat datang di ${storeName} di Shopee! ${featureLine(storeHighlights.map(({ detail }) => detail.trim()).filter(Boolean), 'Mampir dan lihat etalase kami')}. ${storeCta}.`,
  },
  {
    id: 'shopee-shop-orbit',
    kind: 'store',
    label: 'Orbit Toko Shopee',
    description: 'Panggung ungu, ikon belanja yang berputar, dan musik house ringan.',
    scriptField: 'shopOrbitNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: {
      direction: 'seperti promosi singkat media sosial, ramah dan percaya diri dengan ritme cepat',
      rate: '+14%',
      pitch: '+2Hz',
    },
    soundtrack: [
      { at: 9, file: 'lift', volume: 0.33 },
      { at: 115, file: 'bounce', volume: 0.30 },
      { at: 285, file: 'shine', volume: 0.36 },
    ],
    buildScript: ({ storeName, storeHeadline, storeCta }) =>
      `${storeHeadline}! Cari ${storeName} di Shopee. Lihat etalasenya, simpan toko untuk nanti, atau kirim chat kalau ada pertanyaan. ${storeCta}!`,
  },
  {
    id: 'zine-blitz',
    label: 'Zine Blitz',
    description: 'Fanzine biru-limau dengan potongan cover miring, beat patah, dan efek stempel.',
    scriptField: 'zineBlitzNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: { direction: 'seperti pembawa acara zine yang bersemangat, ringkas dan ritmis', rate: '+19%', pitch: '+2Hz' },
    soundtrack: [
      { at: 8, file: 'peel', volume: 0.32 },
      { at: 112, file: 'flip', volume: 0.29 },
      { at: 272, file: 'stamp', volume: 0.33 },
    ],
    buildScript: ({ title, features }) =>
      `Masuk daftar main minggu ini: ${title}! ${featureLine(features.slice(0, 2), 'Lihat detail dan pilih platform yang cocok')}. Simpan judulnya dan cek di Jago Games.`,
  },
  {
    id: 'sticker-stack',
    label: 'Sticker Stack',
    description: 'Bingkai stiker ungu-oranye, kartu bertumpuk, dan beat bounce.',
    scriptField: 'stickerStackNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'game-spotlight',
    delivery: { direction: 'ceria dan santai seperti memberi rekomendasi game kepada teman', rate: '+6%', pitch: '+1Hz' },
    soundtrack: [
      { at: 12, file: 'peel', volume: 0.31 },
      { at: 112, file: 'flip', volume: 0.28 },
      { at: 272, file: 'stamp', volume: 0.34 },
    ],
    buildScript: ({ title, features }) =>
      `Lihat lebih dekat: ${title}. ${featureLine(features.slice(0, 3), 'Cek detail yang kamu cari')}. Kalau sudah cocok, buka Jago Games dan pilih edisimu.`,
  },
  {
    id: 'shopee-shop-scrapbook',
    kind: 'store',
    label: 'Scrapbook Toko Shopee',
    description: 'Kertas buku, selotip, dan catatan toko dengan musik pop akustik.',
    scriptField: 'shopScrapbookNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'shopee-guide',
    delivery: { direction: 'hangat seperti menulis catatan kecil untuk pengunjung toko', rate: '+3%', pitch: '+0Hz' },
    soundtrack: [
      { at: 9, file: 'peel', volume: 0.28 },
      { at: 112, file: 'flip', volume: 0.28 },
      { at: 272, file: 'stamp', volume: 0.31 },
    ],
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Catat nama ini: ${storeName}, toko kami di Shopee. ${featureLine(storeHighlights.map(({ detail }) => detail.trim()).filter(Boolean), 'Mampir dan lihat etalase kami')}. ${storeCta}.`,
  },
  {
    id: 'shopee-shop-stickers',
    kind: 'store',
    label: 'Stiker Toko Shopee',
    description: 'Kisi mint dan stiker koral yang memantul dengan musik pop elektronik.',
    scriptField: 'shopStickersNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: { direction: 'ceria dan lincah seperti menyapa penonton dalam video pendek', rate: '+16%', pitch: '+2Hz' },
    soundtrack: [
      { at: 10, file: 'peel', volume: 0.30 },
      { at: 112, file: 'flip', volume: 0.30 },
      { at: 272, file: 'stamp', volume: 0.35 },
    ],
    buildScript: ({ storeName, storeCta }) =>
      `Lagi scroll Shopee? Mampir ke ${storeName}! Intip etalasenya, tanya lewat chat, dan ikuti tokonya supaya gampang kembali. ${storeCta}!`,
  },
  {
    id: 'game-admit-ticket',
    label: 'Tiket Masuk Game',
    description: 'Tiket hijau-emas bergaya pemutaran perdana, dengan cover dan stempel detail game.',
    scriptField: 'gameAdmitTicketNarrationScript',
    voiceId: 'Charon',
    voiceProfile: 'cinematic-reveal',
    delivery: { direction: 'bawakan seperti pengumuman pemutaran perdana, tegas dan bersemangat', rate: '+9%', pitch: '-2Hz' },
    soundtrack: [
      { at: 7, file: 'feed', volume: 0.30 },
      { at: 116, file: 'punch', volume: 0.30 },
      { at: 270, file: 'tear', volume: 0.33 },
    ],
    buildScript: ({ title, features }) =>
      `Tiket masuk sudah siap. Tujuan berikutnya: ${title}. ${featureLine(features.slice(0, 2), 'Lihat fitur dan platformnya sebelum memilih')}. Buka Jago Games untuk melihat detailnya.`,
  },
  {
    id: 'shopee-shopping-ticket',
    kind: 'store',
    label: 'Tiket Belanja Shopee',
    description: 'Undangan toko berwarna merah muda dengan cap belanja dan potongan tiket yang bergerak.',
    scriptField: 'shopShoppingTicketNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'shopee-guide',
    delivery: { direction: 'ramah dan ceria, seperti membacakan undangan singkat kepada pelanggan toko', rate: '+7%', pitch: '+1Hz' },
    soundtrack: [
      { at: 8, file: 'feed', volume: 0.28 },
      { at: 116, file: 'punch', volume: 0.29 },
      { at: 270, file: 'tear', volume: 0.33 },
    ],
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Ada undangan buat kamu! Mampir ke ${storeName} di Shopee. ${featureLine(storeHighlights.map(({ detail }) => detail.trim()).filter(Boolean), 'Lihat etalase kami')}. ${storeCta}.`,
  },
  ...ANIME_PROMO_TEMPLATES,
  ...REFERENCE_PROMO_TEMPLATES,
];

export const VIDEO_TEMPLATE_GROUPS = {
  game: VIDEO_TEMPLATES.filter(({ kind, id }) => kind !== 'store' && id !== SHOPEE_VIDEO_TEMPLATE),
  shopee: [
    ...VIDEO_TEMPLATES.filter(({ kind }) => kind === 'store'),
    ...VIDEO_TEMPLATES.filter(({ id }) => id === SHOPEE_VIDEO_TEMPLATE),
  ],
};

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

export const DEFAULT_STORE_TEXT = {
  storeName: 'Jago Games',
  storeHandle: '',
  storeHeadline: 'Mampir ke toko kami!',
  storeCta: 'Cari Jago Games di Shopee',
  storeHighlights: [
    { title: 'Jelajahi etalase', detail: 'Lihat pilihan yang tersedia.' },
    { title: 'Tanya lewat chat', detail: 'Hubungi kami jika ada pertanyaan.' },
    { title: 'Ikuti toko', detail: 'Temukan toko kami kembali dengan mudah.' },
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
