// ============================================================================
// ASPECT RATIO DEFINITIONS & HELPERS FOR ALL TEMPLATES
// ============================================================================

export const POSTER_ASPECT_RATIOS = [
  { id: '3:4', name: '3:4', sub: 'Portrait', width: 900, height: 1200 },
  { id: '16:9', name: '16:9', sub: 'Wide', width: 1280, height: 720 },
  { id: '1:1', name: '1:1', sub: 'Square', width: 960, height: 960 },
  { id: '2:1', name: '2:1', sub: 'Banner', width: 1400, height: 700 }
];

/**
 * Returns the active aspect ratio ('3:4' | '16:9' | '1:1' | '2:1') for a given template.
 */
export const getTemplateAspectRatio = (activeTemplate, dataMap = {}) => {
  if (activeTemplate === 'template1') {
    return dataMap.t1Data?.catalogRatio || '3:4';
  }
  if (activeTemplate === 'template2') {
    return dataMap.t2Data?.aspectRatio || '1:1';
  }
  if (activeTemplate === 'template3') {
    return dataMap.t3Data?.aspectRatio || '1:1';
  }
  if (activeTemplate === 'template4') {
    return dataMap.t4Data?.aspectRatio || '1:1';
  }
  if (activeTemplate === 'template5') {
    return dataMap.t5Data?.aspectRatio || '1:1';
  }
  if (activeTemplate === 'psInfo') {
    return dataMap.psInfoData?.aspectRatio || '1:1';
  }
  return '1:1';
};

/**
 * Computes the optimal "Fit" zoom level for a given template & aspect ratio.
 */
export const getFitZoomForRatio = (activeTemplate, ratio) => {
  if (ratio === '3:4') return 0.68;
  if (ratio === '16:9') return 0.70;
  if (ratio === '2:1') return 0.64;
  // 1:1
  return activeTemplate === 'template1' ? 0.70 : 0.74;
};
