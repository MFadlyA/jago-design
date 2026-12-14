import React, { useState, useRef } from 'react';
import { Player } from '@remotion/player';
import {
  Upload,
  Download,
  Volume2,
  Music,
  Mic,
  Wand2,
  RefreshCw,
  Check,
  Loader2,
  Gamepad2,
  ShoppingBag,
} from 'lucide-react';
import SaveTextButton from '../common/SaveTextButton';
import { collectStudioText } from '../../utils/studioText';
import { useSharedTemplateState } from '../../hooks/useSharedTemplateState';
import ShopeeGuideControls from './ShopeeGuideControls';
import StorePromoControls from './StorePromoControls';
import PromoVideo from '../../video/PromoVideo';
import {
  PROMO_DURATION,
  DEFAULT_VIDEO_PROPS,
} from '../../video/JagoPromoVideo';
import {
  CLASSIC_VIDEO_TEMPLATE,
  DEFAULT_PURCHASE_TEXT,
  DEFAULT_STORE_TEXT,
  DEFAULT_VIDEO_SCRIPTS,
  SHOPEE_MIN_DURATION,
  SHOPEE_VIDEO_TEMPLATE,
  VIDEO_TEMPLATE_GROUPS,
  buildPurchaseScript,
} from '../../video/videoTemplates';
import {
  fileToDataUrl,
  extractPosterAssets,
} from '../../video/posterAnalyzer';
import {
  renderExactPromoMp4OnWeb,
  masterAudioFileInBrowser,
} from '../../video/videoExporter';
import {
  VOICE_OPTIONS,
  generateDynamicVoiceover,
} from '../../video/voiceGenerator';

const ALL_PLATFORMS = ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'];
const TEMPLATE_CATEGORIES = [
  { id: 'game', label: 'Promo Game', Icon: Gamepad2 },
  { id: 'shopee', label: 'Promo Shopee', Icon: ShoppingBag },
];

const cloneDefaultFeatures = () =>
  DEFAULT_VIDEO_PROPS.features.map((feat) => ({ ...feat }));

function formatFeatureForScript(feat) {
  if (!feat) return '';
  if (feat.highlightNumber) {
    return [feat.mainText, feat.topText].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  }
  return [feat.topText, String(feat.mainText || '').replace(/\n/g, ' '), feat.bottomText]
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildPromoScript(gameTitle, gameSubtitle, features = DEFAULT_VIDEO_PROPS.features) {
  const fullTitle = [gameTitle, gameSubtitle].filter(Boolean).join(' ').trim() || 'Game favoritmu';
  const items = (features || DEFAULT_VIDEO_PROPS.features)
    .slice(0, 4)
    .map(formatFeatureForScript)
    .filter(Boolean);
  const featureSentence =
    items.length > 1
      ? `${items.slice(0, -1).join(', ')}, dan ${items[items.length - 1]}`
      : items[0] || '100% original Steam, bebas antrian, full DLC, dan garansi seumur hidup';
  return `Game PC resmi original, ready stock! ${fullTitle}! ${featureSentence}. Proses cepat tanpa ribet hanya di Jago Games!`;
}

const INITIAL_PROMO_PROPS = {
  ...DEFAULT_VIDEO_PROPS,
  gameTitle: '',
  gameSubtitle: '',
};
const INITIAL_STUDIO_PROPS = { ...INITIAL_PROMO_PROPS, ...DEFAULT_PURCHASE_TEXT, ...DEFAULT_STORE_TEXT, ...DEFAULT_VIDEO_SCRIPTS };

function getDefaultScript(template, videoProps, fullGameTitle) {
  if (template.kind === 'store' || template.storyStyle) return template.buildScript(videoProps);
  if (template.id === SHOPEE_VIDEO_TEMPLATE) {
    return buildPurchaseScript(fullGameTitle, videoProps.shopName, videoProps.purchaseSteps, videoProps.purchaseCta);
  }
  if (template.id === CLASSIC_VIDEO_TEMPLATE) {
    return buildPromoScript(videoProps.gameTitle, videoProps.gameSubtitle, videoProps.features);
  }
  return template.buildScript({
    title: fullGameTitle || 'game favoritmu',
    features: videoProps.features.map(formatFeatureForScript).filter(Boolean),
  });
}

export default function VideoStudioWorkspace({ t2Data, showToast, savedText, onSaveText, textLoadError }) {
  const [videoProps, setVideoProps, revision] = useSharedTemplateState('video', INITIAL_STUDIO_PROPS, savedText);
  const [templateCategory, setTemplateCategory] = useState('game');
  const [templateChoices, setTemplateChoices] = useState({});
  const [cropMode, setCropMode] = useState('jago-poster'); // 'jago-poster' | 'full-cover'
  const [uploadedPosterRaw, setUploadedPosterRaw] = useState(null);
  const [hasPosterReady, setHasPosterReady] = useState(false);
  const [voiceTracks, setVoiceTracks] = useState({});
  const [geminiApiKey, setGeminiApiKey] = useState(
    () => localStorage.getItem('jago_gemini_key') || ''
  );
  const [isMasteringVoice, setIsMasteringVoice] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [voiceSelections, setVoiceSelections] = useState({});
  const [needsKeyHint, setNeedsKeyHint] = useState(false);
  const templates = VIDEO_TEMPLATE_GROUPS[templateCategory];
  const selectedTemplate = templates.find(({ id }) => id === templateChoices[templateCategory]) ?? templates[0];
  const templateId = selectedTemplate.id;
  const isClassic = templateId === CLASSIC_VIDEO_TEMPLATE;
  const isPurchaseGuide = templateId === SHOPEE_VIDEO_TEMPLATE;
  const isStorePromo = selectedTemplate.kind === 'store';
  const animateMouth = Boolean(selectedTemplate.animeTheme || selectedTemplate.storyStyle);
  const selectedVoice = voiceSelections[templateId] ?? selectedTemplate.voiceId;
  const minimumDuration = isPurchaseGuide ? SHOPEE_MIN_DURATION : selectedTemplate.minimumDuration ?? PROMO_DURATION;
  const { scriptField, delivery, voiceProfile } = selectedTemplate;
  const isScriptCustom = videoProps[scriptField] !== null;
  const fullGameTitle = [videoProps.gameTitle, videoProps.gameSubtitle].filter(Boolean).join(' ').trim();
  const narrationScript = videoProps[scriptField] ?? getDefaultScript(selectedTemplate, videoProps, fullGameTitle);
  const storedVoiceTrack = voiceTracks[templateId];
  const generatedFor = storedVoiceTrack?.generatedFor;
  const needsNewVoice = !isClassic && generatedFor
    && (generatedFor.text !== narrationScript.trim() || generatedFor.voice !== selectedVoice);
  const voiceTrack = needsNewVoice ? undefined : storedVoiceTrack;
  const durationWithVoice = (frames) => Math.max(selectedTemplate.storyStyle && frames ? PROMO_DURATION : minimumDuration, frames ?? 0);
  const durationInFrames = durationWithVoice(voiceTrack?.durationInFrames);
  const renderProps = {
    ...videoProps,
    videoTemplate: templateId,
    narrationUrl: voiceTrack?.url ?? (isClassic ? videoProps.narrationUrl : null),
    mouthTrack: voiceTrack?.mouthTrack,
    narrationDurationSec: voiceTrack?.durationSec,
    storyCaptionScript: selectedTemplate.storyStyle ? narrationScript : undefined,
  };
  const saveVideoText = () => onSaveText(collectStudioText('video', videoProps), revision);

  const isPosterChecked = hasPosterReady;
  const guideFields = [
    videoProps.shopName, videoProps.purchaseHeadline, videoProps.purchaseCta,
    ...videoProps.purchaseSteps.flatMap(({ title, detail }) => [title, detail])
  ];
  const isDetailsChecked = isStorePromo
    ? [videoProps.storeName, videoProps.storeHeadline, videoProps.storeCta].every((field) => field.trim())
      && videoProps.storeHighlights.some(({ title }) => title.trim())
    : videoProps.gameTitle.trim().length > 0 && (!isPurchaseGuide || guideFields.every((field) => field.trim()));
  const isAudioChecked = Boolean(voiceTrack);
  const isReadyToRender = isDetailsChecked && (isStorePromo || (isPosterChecked && isAudioChecked));
  const isTemplateSwitchDisabled = isExportingVideo || isGeneratingVoice || isMasteringVoice;
  const checklist = isStorePromo
    ? [{ label: 'Detail Toko', done: isDetailsChecked }]
    : [
      { label: '1. Poster', done: isPosterChecked },
      { label: '2. Detail', done: isDetailsChecked },
      { label: '3. Audio VO', done: isAudioChecked },
    ];

  const posterInputRef = useRef(null);
  const voiceInputRef = useRef(null);

  const updateProp = (key, value) => {
    setVideoProps((prev) => ({
      ...prev,
      [key]: typeof value === 'function' ? value(prev[key]) : value,
    }));
  };

  const updatePurchaseStep = (index, field, value) => {
    setVideoProps((prev) => ({
      ...prev,
      purchaseSteps: prev.purchaseSteps.map((step, stepIndex) =>
        stepIndex === index ? { ...step, [field]: value } : step
      ),
    }));
  };

  const setVoiceTrack = ({ url, label, durationSec, generatedFor, mouthTrack }) => {
    const frames = durationSec ? Math.ceil((durationSec + 0.8) * 30) : durationInFrames;
    setVoiceTracks((current) => ({
      ...current,
      [templateId]: { url, label, durationInFrames: frames, durationSec, generatedFor, mouthTrack },
    }));
    return durationWithVoice(frames);
  };

  const resetVideo = () => {
    const resetProps = isStorePromo
      ? { ...DEFAULT_STORE_TEXT, storeLogoUrl: null }
      : isPurchaseGuide ? {
        ...DEFAULT_PURCHASE_TEXT,
        gameTitle: '',
        gameSubtitle: '',
        artworkUrl: DEFAULT_VIDEO_PROPS.artworkUrl,
        logoUrl: DEFAULT_VIDEO_PROPS.logoUrl,
      } : INITIAL_PROMO_PROPS;
    setVideoProps((current) => ({
      ...current,
      ...resetProps,
      [scriptField]: null,
    }));
    if (!isStorePromo) {
      setUploadedPosterRaw(null);
      setHasPosterReady(false);
    }
    setVoiceTracks((current) => ({ ...current, [templateId]: undefined }));
    showToast('Template video dikembalikan ke awal');
  };

  const updateFeature = (index, patch) => {
    setVideoProps((prev) => {
      const baseFeatures = prev.features || cloneDefaultFeatures();
      const nextFeatures = baseFeatures.map((feat, idx) =>
        idx === index ? { ...feat, ...patch } : feat
      );
      return { ...prev, features: nextFeatures };
    });
  };

  const handleSaveApiKey = (val) => {
    setGeminiApiKey(val);
    localStorage.setItem('jago_gemini_key', val);
  };

  // Upload Poster -> Auto-Crop
  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    try {
      const dataUrl = await fileToDataUrl(file);
      setUploadedPosterRaw(dataUrl);

      const { artworkUrl } = await extractPosterAssets(dataUrl, cropMode);
      updateProp('artworkUrl', artworkUrl);
      setHasPosterReady(true);
      showToast('Poster berhasil di-crop & dipasang ke video!');
    } catch (err) {
      console.error(err);
      showToast('Gagal memproses gambar poster.');
    }
  };

  // Switch crop mode dynamically on already-uploaded poster
  const handleSwitchCropMode = async (nextMode) => {
    setCropMode(nextMode);
    if (uploadedPosterRaw) {
      try {
        const { artworkUrl } = await extractPosterAssets(uploadedPosterRaw, nextMode);
        updateProp('artworkUrl', artworkUrl);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // 1-Click Sync from Single Showcase Editor (Template 2)
  const handleSyncFromSingleShowcase = () => {
    if (!t2Data) return;
    const rawTitle = (t2Data.gameTitle || 'GAME TITLE').trim();
    const parts = rawTitle.split(/\s+/);
    let mainTitle = rawTitle;
    let subTitle = '';
    if (parts.length >= 2 && /\d|II|III|IV|V/i.test(parts[parts.length - 1])) {
      subTitle = parts.pop();
      mainTitle = parts.join(' ');
    }

    const activePlats = Object.entries(t2Data.platforms || {})
      .filter(([, enabled]) => enabled)
      .map(([k]) => k.toUpperCase());

    setVideoProps((prev) => ({
      ...prev,
      ...(!isPurchaseGuide && {
        badgeTop: t2Data.topPlaque || prev.badgeTop,
        headline: t2Data.mainTitle || prev.headline,
        readyStockLine1: t2Data.ribbonLine1 || 'READY',
        readyStockLine2: t2Data.ribbonLine2 || 'STOCK',
        genre: (t2Data.gameSubtitle || prev.genre).toUpperCase(),
        platforms: activePlats.length > 0 ? activePlats : prev.platforms,
        ctaText: t2Data.bannerText || prev.ctaText,
      }),
      gameTitle: mainTitle.toUpperCase(),
      gameSubtitle: subTitle.toUpperCase(),
      artworkUrl: t2Data.gameCover || prev.artworkUrl,
      logoUrl: t2Data.logoCustom || prev.logoUrl,
    }));
    setHasPosterReady(true);
    showToast('Data & artwork ditarik dari Single Showcase!');
  };

  // Auto-Generate Voiceover via Gemini AI TTS (browser direct) or /api/tts + Studio Mastering
  const handleGenerateVoiceover = async () => {
    if (isGeneratingVoice || isMasteringVoice) return;
    const text = narrationScript.trim();
    if (!text) {
      showToast('Isi naskah voiceover terlebih dahulu.');
      return;
    }

    setIsGeneratingVoice(true);
    setNeedsKeyHint(false);
    try {
      const { audioUrl, durationSec, engine, mouthTrack } = await generateDynamicVoiceover({
        text,
        voiceOption: selectedVoice,
        apiKey: geminiApiKey,
        delivery,
        template: voiceProfile ?? templateId,
        animateMouth,
      });

      // Otomatis sesuaikan durasi video agar VO selesai tuntas + 0.8 detik jeda penutup
      const titleTag = isStorePromo ? videoProps.storeName : (fullGameTitle || 'Game');
      const syncedFrames = setVoiceTrack({
        url: audioUrl,
        label: `${engine} — ${titleTag} (${durationSec.toFixed(1)}d)`,
        durationSec,
        generatedFor: { text, voice: selectedVoice },
        mouthTrack,
      });
      updateProp('enableNarration', true);
      showToast(`VO "${titleTag}" siap! Durasi video otomatis disesuaikan ke ${(syncedFrames / 30).toFixed(1)} detik.`);
    } catch (err) {
      if (err?.code === 'NEED_GEMINI_KEY') {
        setNeedsKeyHint(true);
        showToast('Minta admin mengatur API key bersama, atau gunakan API key pribadi di bagian Audio.');
      } else if (err?.code === 'PERSONAL_GEMINI_ERROR') {
        setNeedsKeyHint(true);
        showToast(err.message);
      } else {
        console.error('Auto VO generation failed:', err);
        showToast(err?.message || 'Gagal generate VO. Cek API Key Gemini Anda.');
      }
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  // Upload custom voiceover + Broadcast Mastering in browser
  const handleVoiceUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (isGeneratingVoice || isMasteringVoice) return;

    setIsMasteringVoice(true);
    try {
      const { url, durationSec, mouthTrack } = await masterAudioFileInBrowser(file, { animateMouth });
      const syncedFrames = setVoiceTrack({ url, label: `${file.name} (${durationSec.toFixed(1)}d)`, durationSec, mouthTrack });
      updateProp('enableNarration', true);
      showToast(`Voiceover di-mastering! Durasi video otomatis jadi ${(syncedFrames / 30).toFixed(1)} detik.`);
    } catch (err) {
      console.error(err);
      const fallbackUrl = URL.createObjectURL(file);
      setVoiceTrack({ url: fallbackUrl, label: file.name });
      updateProp('enableNarration', true);
      showToast(animateMouth ? 'Audio dipasang. Gunakan WAV atau MP3 yang bisa dibaca browser untuk mengaktifkan gerak mulut.' : 'Voiceover dipasang!');
    } finally {
      setIsMasteringVoice(false);
    }
  };

  // Toggle platform badge
  const togglePlatform = (plat) => {
    setVideoProps((prev) => {
      const exists = prev.platforms.includes(plat);
      const next = exists
        ? prev.platforms.filter((p) => p !== plat)
        : [...prev.platforms, plat];
      return { ...prev, platforms: next.length > 0 ? next : [plat] };
    });
  };

  const triggerBlobDownload = (blob, ext) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const outputName = isStorePromo ? videoProps.storeName : `${videoProps.gameTitle}-${videoProps.gameSubtitle}`;
    const slug = outputName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.href = url;
    const prefix = templateId === CLASSIC_VIDEO_TEMPLATE ? 'jago-promo' : `jago-${templateId}`;
    a.download = `${prefix}-${slug || 'video'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  // Official Remotion Web Renderer — renders EXACT Live Preview component directly to MP4!
  const handleExportVideo = async () => {
    if (isExportingVideo) return;
    if (!isReadyToRender) {
      showToast(isStorePromo
        ? 'Isi nama, judul, ajakan kunjungi toko, dan minimal satu pesan toko sebelum merender.'
        : 'Lengkapi semua 3 checklist (Poster, Detail Game, Audio & VO) sebelum merender!');
      return;
    }
    setIsExportingVideo(true);
    setExportProgress(1);
    showToast('Merender MP4 1080×1920 persis Live Preview (tanpa rekam layar)...');

    try {
      const { blob, ext } = await renderExactPromoMp4OnWeb({
        props: renderProps,
        durationInFrames,
        onProgress: (pct) => {
          setExportProgress(pct);
        },
      });
      triggerBlobDownload(blob, ext);
      showToast(`Video ${ext.toUpperCase()} berhasil diunduh!`);
    } catch (err) {
      console.error('Remotion web render error:', err);
      showToast(err?.message || 'Gagal merender video. Gunakan Chrome/Edge terbaru.');
    } finally {
      setIsExportingVideo(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#0a0a0b]">
      {/* Hidden Inputs */}
      {!isStorePromo && (
        <input ref={posterInputRef} type="file" accept="image/*" onChange={handlePosterUpload} className="hidden" />
      )}
      <input
        ref={voiceInputRef}
        type="file"
        accept="audio/*"
        onChange={handleVoiceUpload}
        className="hidden"
      />

      {/* LEFT SIDEBAR: Video Generator Controls */}
      <aside className="w-full lg:w-[390px] border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#111113] flex flex-col h-auto lg:h-[calc(100vh-3.5rem)] shrink-0">
        <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-semibold text-zinc-100 tracking-tight">
              Video Promo Studio
            </h2>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              {isStorePromo ? 'Promosi toko Shopee dalam video vertikal 9:16' : 'Poster ke video vertikal 9:16 lengkap dengan narasi & SFX'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <SaveTextButton onSave={saveVideoText} disabled={textLoadError} showToast={showToast} />
            <button
              type="button"
              onClick={resetVideo}
              title="Reset ke pengaturan awal"
              className="p-1.5 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-5 flex-1 overflow-y-auto">
          <fieldset className="space-y-2">
            <legend className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">Template Video</legend>
            <div role="group" aria-label="Kategori template video" className="grid grid-cols-2 gap-1.5">
              {TEMPLATE_CATEGORIES.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={templateCategory === id}
                  disabled={isTemplateSwitchDisabled}
                  onClick={() => setTemplateCategory(id)}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151518] px-2 py-2 text-xs font-semibold text-zinc-400 transition hover:text-zinc-100 focus-visible:outline focus-visible:outline-[#e5b85b] disabled:opacity-60 aria-pressed:border-[#e5b85b]/50 aria-pressed:bg-[#e5b85b]/12 aria-pressed:text-[#f2d089]"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <select
              id="video-template"
              aria-label="Pilih template video"
              aria-describedby="video-template-description"
              value={templateId}
              onChange={(event) => setTemplateChoices({ ...templateChoices, [templateCategory]: event.target.value })}
              disabled={isTemplateSwitchDisabled}
              className="w-full rounded-lg border border-white/[0.12] bg-[#18181b] px-3 py-2 text-xs font-semibold text-zinc-100 focus:border-[#e5b85b]/60 focus:outline-none disabled:opacity-60"
            >
              {templates.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
            <p id="video-template-description" className="text-[11px] text-zinc-500">{selectedTemplate.description}</p>
          </fieldset>

          {/* 1. UPLOAD POSTER GAME */}
          <section hidden={isStorePromo} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                1. Sumber Poster / Cover
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isPosterChecked
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-zinc-900 border-white/[0.08] text-zinc-500'
                }`}
              >
                {isPosterChecked ? <Check className="w-2.5 h-2.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />}
                {isPosterChecked ? 'Siap' : 'Wajib'}
              </span>
            </div>

            {/* Mode Crop Toggle */}
            <div className="grid grid-cols-2 gap-1 bg-[#0a0a0c] p-0.5 rounded-lg border border-white/[0.08]">
              <button
                type="button"
                onClick={() => handleSwitchCropMode('jago-poster')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-colors ${
                  cropMode === 'jago-poster'
                    ? 'bg-[#202024] text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Auto-Crop Poster
              </button>
              <button
                type="button"
                onClick={() => handleSwitchCropMode('full-cover')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-colors ${
                  cropMode === 'full-cover'
                    ? 'bg-[#202024] text-zinc-100'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Cover Penuh
              </button>
            </div>

            {/* Preview Kecil Foto Poster/Cover yang Dimasukkan */}
            {hasPosterReady && videoProps.artworkUrl && (
              <div className="flex items-center gap-3 p-2 rounded-lg bg-[#161619] border border-white/[0.08]">
                <div className="w-12 h-16 rounded-md overflow-hidden bg-black border border-white/[0.1] shrink-0">
                  <img
                    src={videoProps.artworkUrl}
                    alt="Preview Poster"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-zinc-200 truncate">
                    Poster terpasang
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    Mode: {cropMode === 'jago-poster' ? 'Auto-Crop Poster' : 'Cover Penuh'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedPosterRaw(null);
                    setHasPosterReady(false);
                    updateProp('artworkUrl', DEFAULT_VIDEO_PROPS.artworkUrl);
                  }}
                  className="px-2 py-1 rounded-md bg-[#202024] hover:bg-red-500/15 hover:text-red-300 border border-white/[0.07] text-[10px] font-medium text-zinc-400 transition-colors shrink-0"
                >
                  Hapus
                </button>
              </div>
            )}

            {/* Upload & Sync Buttons */}
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => posterInputRef.current?.click()}
                className="w-full py-2.5 px-3 rounded-lg border border-dashed border-white/[0.2] bg-[#161619] hover:bg-[#1c1c20] hover:border-[#e5b85b]/50 text-zinc-100 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-[#e5b85b]" />
                Upload Poster Game (JPG / PNG)
              </button>

              <button
                type="button"
                onClick={handleSyncFromSingleShowcase}
                className="w-full py-2 px-3 rounded-lg bg-[#18181b] hover:bg-[#222226] border border-white/[0.08] text-zinc-300 hover:text-zinc-100 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <Wand2 className="w-3.5 h-3.5 text-zinc-400" />
                Tarik Desain dari Single Showcase
              </button>
            </div>
          </section>

          {/* 2. TEKS & PLATFORM */}
          <section hidden={isStorePromo} className="space-y-3 pt-4 border-t border-white/[0.07]">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                2. Detail Game &amp; Teks
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isDetailsChecked
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-zinc-900 border-white/[0.08] text-zinc-500'
                }`}
              >
                {isDetailsChecked ? <Check className="w-2.5 h-2.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />}
                {isDetailsChecked ? 'Siap' : 'Wajib'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <span className="text-[11px] text-zinc-400 block mb-1">Judul Utama</span>
                <input
                  type="text"
                  value={videoProps.gameTitle}
                  onChange={(e) => updateProp('gameTitle', e.target.value.toUpperCase())}
                  placeholder="CYBERPUNK"
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 font-semibold placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                />
              </div>
              <div>
                <span className="text-[11px] text-zinc-400 block mb-1">Seri / Angka</span>
                <input
                  type="text"
                  value={videoProps.gameSubtitle}
                  onChange={(e) => updateProp('gameSubtitle', e.target.value.toUpperCase())}
                  placeholder="2077"
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-[#e5b85b] font-semibold placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                />
              </div>
            </div>

            {isPurchaseGuide ? (
              <ShopeeGuideControls videoProps={videoProps} updateProp={updateProp} updateStep={updatePurchaseStep} />
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-zinc-400 block mb-1">Genre</span>
                    <input
                      type="text"
                      value={videoProps.genre}
                      onChange={(e) => updateProp('genre', e.target.value.toUpperCase())}
                      className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block mb-1">Plat Atas</span>
                    <input
                      type="text"
                      value={videoProps.badgeTop}
                      onChange={(e) => updateProp('badgeTop', e.target.value.toUpperCase())}
                      className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1">Headline Atas</span>
                  <input
                    type="text"
                    value={videoProps.headline}
                    onChange={(e) => updateProp('headline', e.target.value.toUpperCase())}
                    placeholder="GAME RESMI ORIGINAL"
                    className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 font-semibold placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1">CTA Banner Bawah</span>
                  <input
                    type="text"
                    value={videoProps.ctaText}
                    onChange={(e) => updateProp('ctaText', e.target.value.toUpperCase())}
                    className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                  />
                </div>

                {/* 4 Poin Keunggulan (Editable Feature Pills) */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-zinc-400">4 Poin Keunggulan</span>
                    <button
                      type="button"
                      onClick={() => {
                        const resetFeatures = cloneDefaultFeatures();
                        updateProp('features', resetFeatures);
                        showToast('4 poin keunggulan dikembalikan ke default');
                      }}
                      className="text-[11px] text-zinc-500 hover:text-[#e5b85b] transition-colors"
                    >
                      Reset Poin
                    </button>
                  </div>

                  {/* Poin 1: ORIGINAL STEAM + 100% */}
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={videoProps.features?.[0]?.topText || ''}
                      onChange={(e) =>
                        updateFeature(0, { topText: e.target.value.toUpperCase() })
                      }
                      placeholder="ORIGINAL STEAM"
                      className="flex-1 px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                    <input
                      type="text"
                      value={videoProps.features?.[0]?.mainText || ''}
                      onChange={(e) =>
                        updateFeature(0, { mainText: e.target.value.toUpperCase() })
                      }
                      placeholder="100%"
                      className="w-20 px-2 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-[#e5b85b] font-semibold text-center placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60 shrink-0"
                    />
                  </div>

                  {/* Poin 2: BEBAS / ANTRIAN */}
                  {(() => {
                    const lines = String(videoProps.features?.[1]?.mainText || '').split('\n');
                    const line1 = lines[0] || '';
                    const line2 = lines[1] || '';
                    return (
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={line1}
                          onChange={(e) => {
                            const v1 = e.target.value.toUpperCase();
                            updateFeature(1, { mainText: line2 ? `${v1}\n${line2}` : v1 });
                          }}
                          placeholder="BEBAS"
                          className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                        />
                        <input
                          type="text"
                          value={line2}
                          onChange={(e) => {
                            const v2 = e.target.value.toUpperCase();
                            updateFeature(1, { mainText: v2 ? `${line1}\n${v2}` : line1 });
                          }}
                          placeholder="ANTRIAN"
                          className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                        />
                      </div>
                    );
                  })()}

                  {/* Poin 3: FULL DLC */}
                  <input
                    type="text"
                    value={videoProps.features?.[2]?.mainText || ''}
                    onChange={(e) =>
                      updateFeature(2, { mainText: e.target.value.toUpperCase() })
                    }
                    placeholder="FULL DLC"
                    className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                  />

                  {/* Poin 4: GARANSI + SEUMUR HIDUP */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={videoProps.features?.[3]?.mainText || ''}
                      onChange={(e) =>
                        updateFeature(3, { mainText: e.target.value.toUpperCase() })
                      }
                      placeholder="GARANSI"
                      className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                    <input
                      type="text"
                      value={videoProps.features?.[3]?.bottomText || ''}
                      onChange={(e) =>
                        updateFeature(3, { bottomText: e.target.value.toUpperCase() })
                      }
                      placeholder="SEUMUR HIDUP"
                      className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#e5b85b]/60"
                    />
                  </div>
                </div>

                {/* Platform Toggles */}
                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1.5">Platform Aktif</span>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_PLATFORMS.map((plat) => {
                      const active = videoProps.platforms.includes(plat);
                      return (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => togglePlatform(plat)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors flex items-center gap-1 ${
                            active
                              ? 'bg-[#e5b85b]/12 border-[#e5b85b]/45 text-[#f2d089]'
                              : 'bg-[#161619] border-white/[0.07] text-zinc-500 hover:text-zinc-300'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          {plat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          {isStorePromo && <StorePromoControls videoProps={videoProps} updateProp={updateProp} showToast={showToast} />}

          {/* 3. AUDIO, BGM, SFX & VOICEOVER */}
          <section className="space-y-3 pt-4 border-t border-white/[0.07]">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {isStorePromo ? 'Audio & Voiceover' : '3. Audio & Voiceover'}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isAudioChecked
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-zinc-900 border-white/[0.08] text-zinc-500'
                }`}
              >
                {isAudioChecked ? <Check className="w-2.5 h-2.5" /> : <span className="w-1.5 h-1.5 rounded-full bg-zinc-600" />}
                {isAudioChecked ? 'Siap' : (isStorePromo ? 'VO opsional' : 'Wajib')}
              </span>
            </div>

            {/* Track Toggles */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => updateProp('enableNarration', !videoProps.enableNarration)}
                className={`py-2 px-2 rounded-lg border text-[11px] font-medium flex flex-col items-center gap-1 transition-colors ${
                  videoProps.enableNarration
                    ? 'bg-[#e5b85b]/12 border-[#e5b85b]/45 text-zinc-100'
                    : 'bg-[#161619] border-white/[0.07] text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Voiceover
              </button>
              <button
                type="button"
                onClick={() => updateProp('enableBgm', !videoProps.enableBgm)}
                className={`py-2 px-2 rounded-lg border text-[11px] font-medium flex flex-col items-center gap-1 transition-colors ${
                  videoProps.enableBgm
                    ? 'bg-[#e5b85b]/12 border-[#e5b85b]/45 text-zinc-100'
                    : 'bg-[#161619] border-white/[0.07] text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                BGM Beat
              </button>
              <button
                type="button"
                onClick={() => updateProp('enableSfx', !videoProps.enableSfx)}
                className={`py-2 px-2 rounded-lg border text-[11px] font-medium flex flex-col items-center gap-1 transition-colors ${
                  videoProps.enableSfx
                    ? 'bg-[#e5b85b]/12 border-[#e5b85b]/45 text-zinc-100'
                    : 'bg-[#161619] border-white/[0.07] text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5" />
                SFX Transisi
              </button>
            </div>

            {/* Volume BGM */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">Volume Musik Latar (BGM)</span>
                <span className="text-zinc-200 font-mono">
                  {Math.round(videoProps.bgmVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.6"
                step="0.02"
                value={videoProps.bgmVolume}
                onChange={(e) => updateProp('bgmVolume', parseFloat(e.target.value))}
                className="w-full cursor-pointer"
              />
            </div>

            {/* Voiceover & Script Editor */}
            <div className="p-3 rounded-xl bg-[#161619] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-zinc-300 font-medium truncate">
                  {needsNewVoice ? 'Naskah atau suara berubah. Buat VO lagi.' : (voiceTrack?.label ?? 'Belum ada VO (Generate / Upload)')}
                </span>
                <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                  EQ Studio
                </span>
              </div>

              {animateMouth && (
                <p className="text-[11px] text-zinc-400">
                  Buat suara karakter atau unggah rekaman. Mulut maskot akan mengikuti audionya.
                </p>
              )}

              {/* Voice Character Selector */}
              <div className="grid grid-cols-1 gap-1 bg-[#0b0b0d] p-1 rounded-lg border border-white/[0.07]">
                {VOICE_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVoiceSelections((current) => ({ ...current, [templateId]: v.id }))}
                    className={`py-1.5 px-2.5 rounded-md text-[11px] font-medium text-left flex items-center justify-between transition-colors ${
                      selectedVoice === v.id
                        ? 'bg-[#202024] text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <span>{v.label}</span>
                    {selectedVoice === v.id && <Check className="w-3 h-3 text-[#e5b85b]" />}
                  </button>
                ))}
              </div>

              {/* Inline Gemini API Key Box */}
              {needsKeyHint && !import.meta.env.VITE_GEMINI_API_KEY && (
                <div className="p-2.5 rounded-lg bg-[#1d1a14] border border-[#e5b85b]/30 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-zinc-200">
                      Gemini API Key Pribadi (Opsional)
                    </span>
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#e5b85b] hover:underline shrink-0"
                    >
                      Ambil Key ↗
                    </a>
                  </div>
                  <input
                    type="password"
                    value={geminiApiKey}
                    onChange={(e) => handleSaveApiKey(e.target.value)}
                    placeholder="Tempel AIzaSy... (tersimpan lokal di browser)"
                    className="w-full px-2.5 py-1.5 rounded-md bg-[#0b0b0d] border border-white/[0.1] text-[11px] text-zinc-100 focus:outline-none focus:border-[#e5b85b]/60"
                  />
                </div>
              )}

              {/* Editable Script */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">Naskah Narasi</span>
                  {isScriptCustom && (
                    <button
                      type="button"
                      onClick={() => updateProp(scriptField, null)}
                      className="text-[11px] text-[#e5b85b] hover:underline"
                    >
                      {isStorePromo ? 'Sinkronkan Teks Toko' : isPurchaseGuide ? 'Sinkronkan Langkah' : 'Sinkronkan Judul'}
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={narrationScript}
                  onChange={(e) => updateProp(scriptField, e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#0b0b0d] border border-white/[0.09] text-[11px] text-zinc-200 leading-relaxed focus:outline-none focus:border-[#e5b85b]/60 resize-none"
                />
              </div>

              {/* Generate Auto VO Button */}
              <button
                type="button"
                onClick={handleGenerateVoiceover}
                disabled={isGeneratingVoice || isMasteringVoice}
                className="w-full py-2 px-3 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                {isGeneratingVoice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Membuat &amp; Mastering VO...
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    {animateMouth ? 'Buat Suara Karakter' : 'Generate VO Otomatis'}
                  </>
                )}
              </button>

              {/* Upload Custom VO Fallback */}
              <button
                type="button"
                onClick={() => voiceInputRef.current?.click()}
                disabled={isMasteringVoice || isGeneratingVoice}
                className="w-full py-1.5 px-3 rounded-lg bg-[#1d1d21] hover:bg-[#26262b] border border-white/[0.08] text-zinc-300 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                {isMasteringVoice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Mastering Audio...
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5 text-zinc-400" />
                    Upload File VO Sendiri
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* EXPORT BUTTON STICKY FOOTER WITH 3-STEP CHECKLIST */}
        <div className="p-4 border-t border-white/[0.08] bg-[#111113] sticky bottom-0 space-y-2.5">
          {/* 3-Step Render Checklist */}
          <div className={`grid gap-1.5 ${isStorePromo ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {checklist.map((item) => (
              <div
                key={item.label}
                className={`px-2 py-1.5 rounded-md border text-[10px] font-medium flex items-center justify-center gap-1 transition-colors ${
                  item.done
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-[#161619] border-white/[0.07] text-zinc-500'
                }`}
              >
                {item.done ? (
                  <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : (
                  <span className="w-2.5 h-2.5 rounded-full border border-zinc-600 shrink-0" />
                )}
                <span className="truncate">{item.label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportVideo}
            disabled={isExportingVideo || !isReadyToRender}
            className="w-full py-2.5 px-4 rounded-lg bg-[#e5b85b] hover:bg-[#ecc470] disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-zinc-950 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
          >
            {isExportingVideo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Merender MP4 ({exportProgress}%)...
              </>
            ) : !isReadyToRender ? (
              <>
                <Download className="w-4 h-4" />
                {isStorePromo ? 'Lengkapi Detail Toko' : 'Lengkapi 3 Checklist untuk Render'}
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Render &amp; Download MP4 (1080×1920)
              </>
            )}
          </button>

          {isExportingVideo && (
            <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-[#e5b85b] transition-all duration-200"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT WORKSPACE: Clean Precision Studio Monitor */}
      <main className="flex-1 canvas-grid-bg flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto relative">
        {/* Technical Spec Readout */}
        <div className="mb-4 flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#141417]/95 border border-white/[0.08] font-mono text-[11px] text-zinc-400">
          <span className="text-zinc-200 font-medium">1080×1920</span>
          <span className="text-zinc-700">•</span>
          <span>9:16</span>
          <span className="text-zinc-700">•</span>
          <span>30 FPS</span>
          <span className="text-zinc-700">•</span>
          <span>{(durationInFrames / 30).toFixed(1)}s</span>
        </div>

        {/* Clean Precision Monitor Frame */}
        <div
          className="relative rounded-xl overflow-hidden bg-black border border-white/[0.1] shadow-[0_24px_72px_rgba(0,0,0,0.85)]"
          style={{
            height: 'min(76vh, 760px)',
            aspectRatio: '9 / 16',
          }}
        >
          <Player
            key={templateId}
            component={PromoVideo}
            inputProps={renderProps}
            durationInFrames={durationInFrames}
            fps={30}
            compositionWidth={1080}
            compositionHeight={1920}
            style={{ width: '100%', height: '100%' }}
            controls
            loop
            acknowledgeRemotionLicense
          />
        </div>

        <p className="mt-3 text-[11px] text-zinc-500 text-center max-w-md">
          Tekan <span className="text-zinc-300 font-medium">Play</span> untuk preview animasi &amp; audio real-time, lalu klik{' '}
          <span className="text-zinc-300 font-medium">Render &amp; Download MP4</span> untuk menyimpan video.
        </p>
      </main>
    </div>
  );
}
