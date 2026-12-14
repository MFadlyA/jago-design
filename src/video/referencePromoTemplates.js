const SCENES = ['intro', 'catalog', 'details', 'close'];
const SCENE_STARTS = [0, 0.17, 0.47, 0.77];

function compact(text = '') {
  return text.replace(/\s+/g, ' ').trim();
}

function sentence(text) {
  const value = compact(text);
  return value && (/[.!?]$/.test(value) ? value : `${value}.`);
}

export function getReferencePromoCopy(storyStyle, props) {
  if (storyStyle === 'store') {
    const storeName = compact(props.storeName) || 'toko kami';
    return [
      ['Mau cari game di Shopee?', 'Yuk, intip etalase kami.'],
      [`Di Shopee, cari ${storeName}.`, 'Buka halaman tokonya dan lihat pilihan game yang tersedia.'],
      [
        ...props.storeHighlights.map(({ title, detail }) => sentence(detail || title)).filter(Boolean),
        'Baca detail produk dan tanya lewat chat kalau ada yang ingin kamu pastikan.',
      ],
      ['Sudah menemukan pilihanmu?', sentence(props.storeCta) || `Kunjungi ${storeName} di Shopee.`, 'Sampai jumpa di etalase!'],
    ];
  }

  const title = compact([props.gameTitle, props.gameSubtitle].filter(Boolean).join(' ')) || 'game pilihan ini';
  return [
    ['Lagi cari game berikutnya?', 'Sebelum pilih, lihat dulu yang satu ini.'],
    [`Ini ${title}, pilihan dari Jago Games.`, 'Cek platform dan detail produknya sebelum kamu pilih.'],
    [
      ...props.features.map(({ topText, mainText, bottomText, highlightNumber }) => {
        const words = highlightNumber ? [mainText, topText, bottomText] : [topText, mainText, bottomText];
        return sentence(words.filter(Boolean).join(' '));
      }).filter(Boolean),
      'Cocokkan edisinya dengan cara kamu main.',
    ],
    ['Kalau sudah cocok, cek judulnya di Jago Games.', sentence(props.ctaText) || 'Lihat pilihan game lainnya di etalase kami.'],
  ];
}

export function buildReferencePromoScript(storyStyle, props) {
  return getReferencePromoCopy(storyStyle, props).flat().join(' ');
}

function splitCaptions(text) {
  const lines = [];
  let line = [];
  for (const word of compact(text).split(' ')) {
    if (!word) continue;
    if (line.length && (line.length === 6 || [...line, word].join(' ').length > 54)) {
      lines.push(line.join(' '));
      line = [];
    }
    line.push(word);
    if (/[.!?]$/.test(word)) {
      lines.push(line.join(' '));
      line = [];
    }
  }
  if (line.length) lines.push(line.join(' '));
  return lines;
}

export function buildReferencePromoTimeline(storyStyle, props, duration, fps) {
  const copy = getReferencePromoCopy(storyStyle, props);
  const custom = compact(props.storyCaptionScript);
  const usesCustom = custom && custom !== copy.flat().join(' ');
  const rows = usesCustom
    ? splitCaptions(custom).map((text) => ({ text }))
    : copy.flatMap((phrases, index) => phrases.flatMap(splitCaptions).map((text) => ({ text, scene: SCENES[index] })));
  const weights = rows.map(({ text }) => Math.max(2.8, text.split(' ').length) + (/[.!?]$/.test(text) ? 1 : 0));
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const hasNarration = props.enableNarration && props.narrationUrl && props.narrationDurationSec > 0;
  const voiceFrames = hasNarration ? Math.round(props.narrationDurationSec * fps) : Math.round(duration * 0.93);
  const captionEnd = Math.min(duration, Math.max(1, voiceFrames));
  let playedWeight = 0;

  const cues = rows.map(({ text, scene }, index) => {
    const portion = playedWeight / totalWeight;
    const start = Math.round(portion * captionEnd);
    playedWeight += weights[index];
    const end = Math.round(playedWeight / totalWeight * captionEnd);
    return { text, scene, start, end };
  });
  const cuts = SCENES.map((scene, index) => ({
    scene,
    start: cues.find((cue) => cue.scene === scene)?.start ?? Math.round(captionEnd * SCENE_STARTS[index]),
  }));
  return { cues, cuts };
}

export const REFERENCE_PROMO_TEMPLATES = [
  {
    id: 'reference-game-catalog',
    label: 'Katalog Game Pop',
    description: 'Pembuka dengan Ryo, potongan katalog dan cover, teks per frasa, lalu ajakan di latar kertas.',
    storyStyle: 'game',
    minimumDuration: 1020,
    scriptField: 'referenceGameCatalogNarrationScript',
    voiceId: 'Fenrir',
    voiceProfile: 'arcade-rush',
    delivery: { direction: 'bacakan seperti promo video pendek, ringan dan jelas, beri jeda di akhir setiap kalimat', rate: '+8%', pitch: '+1Hz' },
    soundtrackFolder: 'arcade-rush',
    soundtrack: [{ at: 4, file: 'boot', volume: 0.29 }, { fraction: 0.2, file: 'combo', volume: 0.24 }, { fraction: 0.78, file: 'confirm', volume: 0.32 }],
    buildScript: (props) => buildReferencePromoScript('game', props),
  },
  {
    id: 'reference-shopee-tour',
    kind: 'store',
    label: 'Jelajah Toko Shopee',
    description: 'Mira menemani tur etalase dengan potongan meja packing, sorotan teks, dan penutup ajakan belanja.',
    storyStyle: 'store',
    minimumDuration: 1020,
    scriptField: 'referenceShopeeTourNarrationScript',
    voiceId: 'Aoede',
    voiceProfile: 'shopee-guide',
    delivery: { direction: 'bicara seperti mengajak teman belanja, natural, pendek per frasa dan jelas menyebut nama toko', rate: '+5%', pitch: '+0Hz' },
    soundtrackFolder: 'shopee-shop-ticket',
    soundtrack: [{ at: 4, file: 'print', volume: 0.28 }, { fraction: 0.2, file: 'stamp', volume: 0.24 }, { fraction: 0.78, file: 'bell', volume: 0.31 }],
    buildScript: (props) => buildReferencePromoScript('store', props),
  },
];
