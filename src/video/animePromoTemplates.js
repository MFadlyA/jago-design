export const ANIME_DETAILS_START = 0.23;
export const ANIME_CTA_START = 0.76;

function animeTrack(opening, details, closing) {
  return [
    { at: 6, file: opening, volume: 0.34 },
    { fraction: ANIME_DETAILS_START, file: details, volume: 0.27 },
    { fraction: ANIME_CTA_START, file: closing, volume: 0.34 },
  ];
}

const joinDetails = (items) => items.map((item) => item.trim().replace(/[.!?]+$/, '')).filter(Boolean).join('. ');

export const ANIME_PROMO_TEMPLATES = [
  {
    id: 'anime-neon-rush',
    label: 'Anime Neon Rush',
    description: 'Ryo, aksen neon, dan kartu cover miring dengan transisi cepat.',
    animeTheme: 'neon',
    animeHook: 'Siap masuk game?',
    scriptField: 'animeNeonRushNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: { direction: 'energik dengan jeda singkat setelah pertanyaan pembuka', rate: '+18%', pitch: '+3Hz' },
    soundtrackFolder: 'arcade-rush',
    soundtrack: animeTrack('boot', 'combo', 'confirm'),
    buildScript: ({ title, features }) =>
      `Siap masuk game? Kenalan dengan ${title}. ${joinDetails(features.slice(0, 3)) || 'Cek detail dan platform yang tersedia'}. Temukan gamenya di Jago Games!`,
  },
  {
    id: 'anime-panel-pilihan',
    label: 'Anime Panel Pilihan',
    description: 'Mira membawakan rekomendasi di panel komik dengan aksen magenta.',
    animeTheme: 'comic',
    animeHook: 'Masuk daftar main!',
    scriptField: 'animePanelPilihanNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'game-spotlight',
    delivery: { direction: 'ceria seperti memberi rekomendasi game kepada teman', rate: '+9%', pitch: '+2Hz' },
    soundtrackFolder: 'paper-cut',
    soundtrack: animeTrack('rip', 'stamp', 'pop'),
    buildScript: ({ title, features }) =>
      `Masuk daftar main! Kali ini ada ${title}. ${joinDetails(features.slice(0, 3)) || 'Intip dulu detail produknya'}. Kalau sudah cocok, cek di Jago Games.`,
  },
  {
    id: 'anime-quest-malam',
    label: 'Anime Quest Malam',
    description: 'Ren membuka kartu misi dengan palet malam, garis orbit, dan aksen emas.',
    animeTheme: 'quest',
    animeHook: 'Petualangan berikutnya',
    scriptField: 'animeQuestMalamNarrationScript',
    voiceId: 'Charon',
    voiceProfile: 'cinematic-reveal',
    delivery: { direction: 'tegas dan tenang, beri tekanan pada nama game', rate: '+0%', pitch: '-2Hz' },
    soundtrackFolder: 'cinematic-reveal',
    soundtrack: animeTrack('riser', 'impact', 'resolve'),
    buildScript: ({ title, features }) =>
      `Petualangan berikutnya menanti. Judulnya ${title}. ${joinDetails(features.slice(0, 3)) || 'Lihat fitur dan platform yang tersedia'}. Mulai dari Jago Games.`,
  },
  {
    id: 'shopee-anime-etalase',
    kind: 'store',
    label: 'Anime Etalase Kilat',
    description: 'Ryo mengajak penonton melihat toko lewat papan etalase oranye.',
    animeTheme: 'market',
    animeHook: 'Intip etalasenya!',
    scriptField: 'animeEtalaseNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: { direction: 'lantang dan ramah dengan artikulasi jelas pada nama toko', rate: '+13%', pitch: '+1Hz' },
    soundtrackFolder: 'shopee-shop-orbit',
    soundtrack: animeTrack('lift', 'bounce', 'shine'),
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Intip etalasenya! Cari ${storeName} di Shopee. ${joinDetails(storeHighlights.map(({ detail }) => detail)) || 'Mampir dan lihat pilihan yang tersedia'}. ${storeCta}.`,
  },
  {
    id: 'shopee-anime-paket',
    kind: 'store',
    label: 'Anime Paket Pilihan',
    description: 'Mira menyambut pengunjung dengan kartu belanja dan palet lilac.',
    animeTheme: 'gift',
    animeHook: 'Lagi cari game?',
    scriptField: 'animePaketPilihanNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'shopee-guide',
    delivery: { direction: 'hangat dan ringan seperti menyambut teman di toko', rate: '+5%', pitch: '+1Hz' },
    soundtrackFolder: 'shopee-shop-scrapbook',
    soundtrack: animeTrack('peel', 'flip', 'stamp'),
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Lagi cari game? Mampir ke ${storeName} di Shopee. ${joinDetails(storeHighlights.map(({ detail }) => detail)) || 'Cek etalase untuk melihat pilihannya'}. ${storeCta}.`,
  },
  {
    id: 'shopee-anime-kurir',
    kind: 'store',
    label: 'Anime Kurir Jago',
    description: 'Ren membawa papan pesan toko dengan pola rute dan aksen hijau-emas.',
    animeTheme: 'courier',
    animeHook: 'Ada pesan buat kamu',
    scriptField: 'animeKurirJagoNarrationScript',
    voiceId: 'Charon',
    voiceProfile: 'shopee-guide',
    delivery: { direction: 'bersahabat seperti menyampaikan undangan singkat', rate: '+7%', pitch: '+0Hz' },
    soundtrackFolder: 'shopee-shopping-ticket',
    soundtrack: animeTrack('feed', 'punch', 'tear'),
    buildScript: ({ storeName, storeHighlights, storeCta }) =>
      `Ada pesan buat kamu dari ${storeName}. Kami ada di Shopee! ${joinDetails(storeHighlights.map(({ detail }) => detail)) || 'Kenali toko kami lewat etalase'}. ${storeCta}.`,
  },
].map((template) => ({ ...template, minimumDuration: 450 }));
