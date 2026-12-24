import { MIN_BUNDLE_GAMES, MAX_BUNDLE_GAMES } from '../constants/templateDefaults';
import { PS_INFO_TEXT_FIELDS } from '../constants/psInfo';
import { PLAYSTATION_LABELS } from '../constants/showcasePlatforms';
import { VIDEO_SCRIPT_FIELDS } from '../video/videoTemplates';

const RIBBON = ['ribbonLine1', 'ribbonLine2'];
const SHOWCASE = ['topPlaque', 'mainTitle', 'bannerText', ...RIBBON];
const SINGLE_SHOWCASE_TEXT = {
  fields: [...SHOWCASE, 'gameTitle', 'gameSubtitle'],
  groups: { features: ['text', 'highlight'] }
};
const SPECS = ['title', 'os', 'processor', 'memory', 'graphics', 'directx', 'network', 'storage'];
const QA = ['question', 'answer'];

// Only editor text fields go to Supabase. Nested entries keep their media and styling locally.
const TEXT_FIELDS = {
  template1: {
    fields: ['mainTitle', 'subTitle', 'collectionTitle', 'whyTitle', 'bannerText', 'footerText', ...RIBBON],
    groups: { categories: ['line1', 'line2'], features: ['text'] }
  },
  template2: SINGLE_SHOWCASE_TEXT,
  showcasePs: SINGLE_SHOWCASE_TEXT,
  showcaseBundle: {
    fields: SHOWCASE,
    groups: { features: ['text', 'highlight'], bundleGames: ['title'] }
  },
  template3: { fields: ['mainTitle', 'subTitle', 'footerBadge', ...RIBBON] },
  template4: {
    fields: ['gameTitle', 'footerNote', ...RIBBON],
    groups: { minimum: SPECS, recommended: SPECS }
  },
  template5: {
    fields: ['mainTitle', 'subTitle', 'gameTitle', 'footerBadge', 'footerBrand', ...RIBBON],
    groups: { screenshots: ['title'] }
  },
  psInfo: { fields: PS_INFO_TEXT_FIELDS.map(({ key }) => key) },
  video: {
    fields: [
      'badgeTop', 'headline', 'readyStockLine1', 'readyStockLine2', 'gameTitle', 'gameSubtitle', 'genre', 'ctaText',
      'shopName', 'purchaseHeadline', 'purchaseCta', 'storeName', 'storeHandle', 'storeHeadline', 'storeCta'
    ],
    groups: { features: ['topText', 'mainText', 'bottomText'], purchaseSteps: ['title', 'detail'], storeHighlights: ['title', 'detail'] }
  }
};

const pickText = (source, fields) => Object.fromEntries(
  fields.filter((field) => typeof source?.[field] === 'string').map((field) => [field, source[field]])
);

const pickPsPlatforms = (source) => Object.fromEntries(
  Object.keys(PLAYSTATION_LABELS)
    .filter((key) => typeof source?.[key] === 'boolean')
    .map((key) => [key, source[key]])
);

export function collectStudioText(template, data) {
  const { fields, groups = {} } = TEXT_FIELDS[template];
  const content = pickText(data, fields);
  for (const [key, groupFields] of Object.entries(groups)) {
    content[key] = Array.isArray(data[key])
      ? data[key].map((item) => pickText(item, groupFields))
      : pickText(data[key], groupFields);
  }
  if (template === 'template3') content.qas = data.qas.map((item) => pickText(item, QA));
  if (template === 'showcaseBundle') content.bundleCount = data.bundleCount;
  if (template === 'psInfo') content.platforms = pickPsPlatforms(data.platforms);
  if (template === 'video') {
    for (const script of VIDEO_SCRIPT_FIELDS) content[script] = data[script] ?? null;
  }
  return content;
}

export function restoreStudioText(template, defaults, content) {
  if (!content) return defaults;
  const { fields, groups = {} } = TEXT_FIELDS[template];
  const restored = { ...defaults, ...pickText(content, fields) };
  if (template === 'psInfo') {
    restored.platforms = { ...defaults.platforms, ...pickPsPlatforms(content.platforms) };
  }
  for (const [key, groupFields] of Object.entries(groups)) {
    if (Array.isArray(defaults[key])) {
      if (Array.isArray(content[key])) {
        restored[key] = defaults[key].map((item, index) => ({
          ...item,
          ...pickText(content[key][index], groupFields)
        }));
      }
    } else {
      restored[key] = { ...defaults[key], ...pickText(content[key], groupFields) };
    }
  }
  if (template === 'template3' && Array.isArray(content.qas)) {
    const items = content.qas
      .filter((item) => typeof item?.question === 'string' && typeof item?.answer === 'string')
      .map((item, index) => ({ id: `qa-saved-${index}`, ...pickText(item, QA) }));
    if (items.length > 0) restored.qas = items;
  }
  if (template === 'showcaseBundle' && Number.isInteger(content.bundleCount)
    && content.bundleCount >= MIN_BUNDLE_GAMES && content.bundleCount <= MAX_BUNDLE_GAMES) {
    restored.bundleCount = content.bundleCount;
  }
  if (template === 'video') {
    for (const script of VIDEO_SCRIPT_FIELDS) {
      if (content[script] === null || typeof content[script] === 'string') restored[script] = content[script];
    }
  }
  return restored;
}

function mergeTextValue(previous, local, incoming, field) {
  if (Array.isArray(previous) && field !== 'qas') {
    return previous.map((value, index) => mergeTextValue(value, local?.[index], incoming?.[index]));
  }
  if (previous && typeof previous === 'object' && !Array.isArray(previous)) {
    const keys = new Set([...Object.keys(previous), ...Object.keys(local ?? {}), ...Object.keys(incoming ?? {})]);
    return Object.fromEntries([...keys].map((key) => [
      key, mergeTextValue(previous[key], local?.[key], incoming?.[key], key)
    ]));
  }
  return JSON.stringify(local) === JSON.stringify(previous) ? incoming : local;
}

export function mergeSharedStudioText(template, defaults, current, previousContent, incomingContent) {
  const previous = collectStudioText(template, restoreStudioText(template, defaults, previousContent));
  const incoming = collectStudioText(template, restoreStudioText(template, defaults, incomingContent));
  const local = collectStudioText(template, current);
  const merged = mergeTextValue(previous, local, incoming);
  if (JSON.stringify(merged.qas) === JSON.stringify(local.qas)) delete merged.qas;
  return restoreStudioText(template, current, merged);
}
