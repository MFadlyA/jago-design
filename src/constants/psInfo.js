import { DEFAULT_TEMPLATE_COLORS } from '../utils/colorUtils';
import { PLAYSTATION_LABELS } from './showcasePlatforms';

export const PS_INFO_DETAILS = [
  { key: 'edition', label: 'Edisi', placeholder: 'Standard Edition' },
  { key: 'format', label: 'Format', placeholder: 'Digital / Disc' },
  { key: 'playMode', label: 'Mode Main', placeholder: 'Offline / Online' },
  { key: 'players', label: 'Jumlah Pemain', placeholder: '1 pemain / 2 pemain lokal' },
  { key: 'language', label: 'Bahasa', placeholder: 'Teks Inggris, audio Jepang' },
  { key: 'region', label: 'Region', placeholder: 'Region 3 / Asia' }
];

export const PS_INFO_TEXT_FIELDS = [
  { key: 'gameTitle', label: 'Judul Game', maxLength: 72 },
  ...PS_INFO_DETAILS,
  { key: 'footerNote', label: 'Catatan Pembelian', placeholder: 'Contoh PS Plus diperlukan untuk multiplayer online', maxLength: 120 }
];

export const INITIAL_PS_INFO = {
  aspectRatio: '1:1',
  gameTitle: 'Judul Game',
  ...Object.fromEntries(PS_INFO_DETAILS.map(({ key }) => [key, ''])),
  footerNote: '',
  platforms: Object.fromEntries(Object.keys(PLAYSTATION_LABELS).map((key) => [key, false])),
  cover: { image: null, fit: 'contain', zoom: 1, x: 0, y: 0 },
  backdrop: { image: null, fit: 'cover', zoom: 1, x: 0, y: 0 },
  colors: DEFAULT_TEMPLATE_COLORS.psInfo
};
