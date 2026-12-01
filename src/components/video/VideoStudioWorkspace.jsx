import React, { useState, useRef } from 'react';
import { Player } from '@remotion/player';
import {
  Film,
  Upload,
  Sparkles,
  Download,
  Volume2,
  Music,
  Mic,
  Wand2,
  RefreshCw,
  Check,
  Loader2,
  Image as ImageIcon,
  Sliders,
} from 'lucide-react';
import JagoPromoVideo, {
  PROMO_DURATION,
  DEFAULT_VIDEO_PROPS,
} from '../../video/JagoPromoVideo';
import {
  fileToDataUrl,
  extractPosterAssets,
  analyzePosterWithGemini,
} from '../../video/posterAnalyzer';
import {
  exportPromoVideoInBrowser,
  recordLivePreviewInBrowser,
  masterAudioFileInBrowser,
} from '../../video/videoExporter';
import {
  VOICE_OPTIONS,
  generateDynamicVoiceover,
} from '../../video/voiceGenerator';

const ALL_PLATFORMS = ['PS5', 'XBOX', 'PC', 'STEAM', 'EPIC', 'GOG'];

function buildPromoScript(gameTitle, gameSubtitle) {
  const fullTitle = [gameTitle, gameSubtitle].filter(Boolean).join(' ').trim() || 'Game favoritmu';
  return `Game PC resmi original, ready stock! ${fullTitle}! Seratus persen original Steam, bebas antrian, full DLC, dan garansi seumur hidup. Proses cepat tanpa ribet hanya di Jago Games!`;
}

export default function VideoStudioWorkspace({ t2Data, showToast }) {
  const [videoProps, setVideoProps] = useState({ ...DEFAULT_VIDEO_PROPS });
  const [cropMode, setCropMode] = useState('jago-poster'); // 'jago-poster' | 'full-cover'
  const [uploadedPosterRaw, setUploadedPosterRaw] = useState(null);
  const [geminiApiKey, setGeminiApiKey] = useState(
    () => localStorage.getItem('jago_gemini_key') || ''
  );
  const [showAiConfig, setShowAiConfig] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isMasteringVoice, setIsMasteringVoice] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [isRecordingLive, setIsRecordingLive] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [durationInFrames, setDurationInFrames] = useState(PROMO_DURATION);
  const [voiceLabel, setVoiceLabel] = useState('VO Universal (Cocok Semua Game)');
  const [selectedVoice, setSelectedVoice] = useState('Charon');
  const [needsKeyHint, setNeedsKeyHint] = useState(false);
  const [isScriptCustom, setIsScriptCustom] = useState(false);
  const [narrationScript, setNarrationScript] = useState(() =>
    buildPromoScript(DEFAULT_VIDEO_PROPS.gameTitle, DEFAULT_VIDEO_PROPS.gameSubtitle)
  );

  const posterInputRef = useRef(null);
  const voiceInputRef = useRef(null);
  const playerRef = useRef(null);
  const captureBoxRef = useRef(null);

  const updateProp = (key, value) => {
    setVideoProps((prev) => {
      const next = { ...prev, [key]: value };
      if (!isScriptCustom && (key === 'gameTitle' || key === 'gameSubtitle')) {
        setNarrationScript(buildPromoScript(next.gameTitle, next.gameSubtitle));
      }
      return next;
    });
  };

  const handleSaveApiKey = (val) => {
    setGeminiApiKey(val);
    localStorage.setItem('jago_gemini_key', val);
  };

  // Upload Poster -> Auto-Crop + Optional AI Vision Read
  const handlePosterUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    try {
      const dataUrl = await fileToDataUrl(file);
      setUploadedPosterRaw(dataUrl);

      const { artworkUrl } = await extractPosterAssets(dataUrl, cropMode);
      updateProp('artworkUrl', artworkUrl);
      showToast('Poster berhasil di-crop & dipasang ke video!');

      // Auto-analyze via Gemini if key is available
      const effectiveKey = geminiApiKey.trim() || import.meta.env.VITE_GEMINI_API_KEY || '';
      if (effectiveKey) {
        setIsAnalyzing(true);
        try {
          const parsed = await analyzePosterWithGemini(dataUrl, effectiveKey);
          if (parsed) {
            setVideoProps((prev) => ({
              ...prev,
              artworkUrl,
              gameTitle: parsed.gameTitle || prev.gameTitle,
              gameSubtitle: parsed.gameSubtitle,
              genre: parsed.genre || prev.genre,
              badgeTop: parsed.badgeTop || prev.badgeTop,
              platforms: parsed.platforms || prev.platforms,
            }));
            if (!isScriptCustom) {
              setNarrationScript(buildPromoScript(parsed.gameTitle, parsed.gameSubtitle));
            }
            showToast(`AI mendeteksi: ${parsed.gameTitle} ${parsed.gameSubtitle}`);
          }
        } catch (aiErr) {
          console.warn('Gemini poster analysis failed:', aiErr);
          showToast('Artwork terpasang. Edit teks manual di panel kiri.');
        } finally {
          setIsAnalyzing(false);
        }
      }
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
      badgeTop: t2Data.topPlaque || prev.badgeTop,
      headline: t2Data.mainTitle || prev.headline,
      readyStockLine1: t2Data.ribbonLine1 || 'READY',
      readyStockLine2: t2Data.ribbonLine2 || 'STOCK',
      gameTitle: mainTitle.toUpperCase(),
      gameSubtitle: subTitle.toUpperCase(),
      genre: (t2Data.gameSubtitle || prev.genre).toUpperCase(),
      artworkUrl: t2Data.gameCover || prev.artworkUrl,
      logoUrl: t2Data.logoCustom || prev.logoUrl,
      platforms: activePlats.length > 0 ? activePlats : prev.platforms,
      ctaText: t2Data.bannerText || prev.ctaText,
    }));
    if (!isScriptCustom) {
      setNarrationScript(buildPromoScript(mainTitle.toUpperCase(), subTitle.toUpperCase()));
    }
    showToast('Data & artwork ditarik dari Single Showcase!');
  };

  // Auto-Generate Voiceover via Gemini AI TTS (browser direct) or /api/tts + Studio Mastering
  const handleGenerateVoiceover = async () => {
    if (isGeneratingVoice) return;
    const text = narrationScript.trim();
    if (!text) {
      showToast('Isi naskah voiceover terlebih dahulu.');
      return;
    }

    setIsGeneratingVoice(true);
    setNeedsKeyHint(false);
    try {
      const { audioUrl, durationSec, engine } = await generateDynamicVoiceover({
        text,
        voiceOption: selectedVoice,
        apiKey: geminiApiKey,
      });

      // Otomatis sesuaikan durasi video agar VO selesai tuntas + 0.8 detik jeda penutup
      const syncedFrames = Math.max(PROMO_DURATION, Math.ceil((durationSec + 0.8) * 30));
      setDurationInFrames(syncedFrames);
      updateProp('narrationUrl', audioUrl);
      updateProp('enableNarration', true);

      const titleTag = [videoProps.gameTitle, videoProps.gameSubtitle].filter(Boolean).join(' ');
      setVoiceLabel(`${engine} — ${titleTag} (${durationSec.toFixed(1)}d)`);
      showToast(`VO "${titleTag}" siap! Durasi video otomatis disesuaikan ke ${(syncedFrames / 30).toFixed(1)} detik.`);
    } catch (err) {
      if (err?.code === 'NEED_GEMINI_KEY') {
        setNeedsKeyHint(true);
        setShowAiConfig(true);
        showToast('Masukkan Gemini API Key (gratis) di bawah untuk Generate VO langsung di browser!');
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

    setIsMasteringVoice(true);
    try {
      const { url: masteredUrl, durationSec } = await masterAudioFileInBrowser(file);
      const syncedFrames = Math.max(PROMO_DURATION, Math.ceil((durationSec + 0.8) * 30));
      setDurationInFrames(syncedFrames);
      updateProp('narrationUrl', masteredUrl);
      updateProp('enableNarration', true);
      setVoiceLabel(`${file.name} (${durationSec.toFixed(1)}d)`);
      showToast(`Voiceover di-mastering! Durasi video otomatis jadi ${(syncedFrames / 30).toFixed(1)} detik.`);
    } catch (err) {
      console.error(err);
      const fallbackUrl = URL.createObjectURL(file);
      updateProp('narrationUrl', fallbackUrl);
      setVoiceLabel(file.name);
      showToast('Voiceover dipasang!');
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
    const slug = `${videoProps.gameTitle}-${videoProps.gameSubtitle}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    a.href = url;
    a.download = `jago-promo-${slug || 'video'}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  // PRIMARY: Record the ACTUAL Live Remotion Preview (100% identical & silky smooth!)
  const handleDownloadLivePreview = async () => {
    if (isExportingVideo || isRecordingLive) return;
    setIsExportingVideo(true);
    setExportProgress(1);

    try {
      const { blob, ext } = await recordLivePreviewInBrowser({
        captureElement: captureBoxRef.current,
        playerRef,
        props: videoProps,
        durationInFrames,
        onCaptureReady: () => {
          setIsRecordingLive(true);
        },
        onProgress: (pct) => {
          setExportProgress(pct);
        },
      });
      triggerBlobDownload(blob, ext);
      showToast(`Live Preview berhasil didownload (.${ext.toUpperCase()})!`);
    } catch (err) {
      console.error('Live preview capture error:', err);
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('permission') || err?.name === 'NotAllowedError') {
        showToast('Izin Share Tab dibatalkan. Klik "Share" pada tab ini untuk merekam Live Preview.');
      } else {
        showToast(msg || 'Gagal merekam Live Preview. Coba tombol Export Cepat di bawah.');
      }
    } finally {
      setIsRecordingLive(false);
      setIsExportingVideo(false);
      setExportProgress(0);
    }
  };

  // SECONDARY: Canvas 2D Fallback Export (without tab share prompt, works on mobile)
  const handleExportVideo = async () => {
    if (isExportingVideo || isRecordingLive) return;
    setIsExportingVideo(true);
    setExportProgress(1);
    const estSec = (durationInFrames / 30).toFixed(1);
    showToast(`Merender video cepat (~${estSec} detik)...`);

    try {
      const { blob, ext } = await exportPromoVideoInBrowser(
        videoProps,
        (pct) => {
          setExportProgress(pct);
        },
        durationInFrames
      );
      triggerBlobDownload(blob, ext);
      showToast(`Video berhasil didownload (.${ext.toUpperCase()})!`);
    } catch (err) {
      console.error('Export video error:', err);
      showToast('Gagal export video. Gunakan Chrome/Edge desktop terbaru.');
    } finally {
      setIsExportingVideo(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-[#0b0f19]">
      {/* Hidden Inputs */}
      <input
        ref={posterInputRef}
        type="file"
        accept="image/*"
        onChange={handlePosterUpload}
        className="hidden"
      />
      <input
        ref={voiceInputRef}
        type="file"
        accept="audio/*"
        onChange={handleVoiceUpload}
        className="hidden"
      />

      {/* LEFT SIDEBAR: Video Generator Controls */}
      <aside className="w-full lg:w-[410px] border-r border-slate-800/80 bg-[#0d121f] flex flex-col overflow-y-auto shrink-0">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
              <Film className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Video Promo Generator</h2>
              <p className="text-[11px] text-slate-400">Poster → Video 9:16 + Narasi &amp; SFX</p>
            </div>
          </div>
          <button
            onClick={() => {
              setVideoProps({ ...DEFAULT_VIDEO_PROPS });
              setDurationInFrames(PROMO_DURATION);
              setUploadedPosterRaw(null);
              setIsScriptCustom(false);
              setNarrationScript(
                buildPromoScript(DEFAULT_VIDEO_PROPS.gameTitle, DEFAULT_VIDEO_PROPS.gameSubtitle)
              );
              setVoiceLabel('VO Universal (Cocok Semua Game)');
              showToast('Template video di-reset ke default');
            }}
            title="Reset ke Default"
            className="p-2 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-amber-300 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 space-y-5 flex-1">
          {/* 1. UPLOAD POSTER GAME */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                1. Sumber Poster / Cover
              </label>
              <button
                onClick={() => setShowAiConfig((v) => !v)}
                className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 transition"
              >
                <Sparkles className="w-3 h-3" />
                {showAiConfig ? 'Tutup AI Key' : 'Auto-Read AI'}
              </button>
            </div>

            {showAiConfig && (
              <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/25 space-y-1.5">
                <label className="text-[11px] font-semibold text-amber-200 block">
                  Gemini API Key (Opsional untuk baca teks poster otomatis)
                </label>
                <input
                  type="password"
                  value={geminiApiKey}
                  onChange={(e) => handleSaveApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
                <p className="text-[10px] text-slate-400">
                  Disimpan lokal di browser Anda. Tanpa API key, crop poster & edit manual tetap 100% berfungsi.
                </p>
              </div>
            )}

            {/* Mode Crop Toggle */}
            <div className="grid grid-cols-2 gap-1.5 bg-slate-950/70 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => handleSwitchCropMode('jago-poster')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition ${
                  cropMode === 'jago-poster'
                    ? 'bg-slate-800 text-amber-200 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Auto-Crop Poster Jago
              </button>
              <button
                onClick={() => handleSwitchCropMode('full-cover')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition ${
                  cropMode === 'full-cover'
                    ? 'bg-slate-800 text-amber-200 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Cover Game Penuh
              </button>
            </div>

            {/* Upload & Sync Buttons */}
            <div className="grid grid-cols-1 gap-2">
              <button
                onClick={() => posterInputRef.current?.click()}
                disabled={isAnalyzing}
                className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-amber-400/40 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-400/70 text-amber-200 font-semibold text-xs flex items-center justify-center gap-2 transition"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menganalisis Poster dengan AI...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload Poster Game (JPG / PNG)
                  </>
                )}
              </button>

              <button
                onClick={handleSyncFromSingleShowcase}
                className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 transition"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                Tarik Desain dari Tab Single Showcase
              </button>
            </div>
          </section>

          {/* 2. TEKS & PLATFORM */}
          <section className="space-y-3 pt-2 border-t border-slate-800/80">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              2. Detail Game & Teks
            </label>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <span className="text-[11px] text-slate-400 block mb-1">Judul Utama</span>
                <input
                  type="text"
                  value={videoProps.gameTitle}
                  onChange={(e) => updateProp('gameTitle', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 font-semibold focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Seri / Angka</span>
                <input
                  type="text"
                  value={videoProps.gameSubtitle}
                  onChange={(e) => updateProp('gameSubtitle', e.target.value.toUpperCase())}
                  placeholder="2077"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-amber-200 font-semibold focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Genre</span>
                <input
                  type="text"
                  value={videoProps.genre}
                  onChange={(e) => updateProp('genre', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block mb-1">Plat Atas</span>
                <input
                  type="text"
                  value={videoProps.badgeTop}
                  onChange={(e) => updateProp('badgeTop', e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <span className="text-[11px] text-slate-400 block mb-1">CTA Banner Bawah</span>
              <input
                type="text"
                value={videoProps.ctaText}
                onChange={(e) => updateProp('ctaText', e.target.value.toUpperCase())}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Platform Toggles */}
            <div>
              <span className="text-[11px] text-slate-400 block mb-1.5">Platform Aktif</span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_PLATFORMS.map((plat) => {
                  const active = videoProps.platforms.includes(plat);
                  return (
                    <button
                      key={plat}
                      onClick={() => togglePlatform(plat)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition flex items-center gap-1 ${
                        active
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                          : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {plat}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3. AUDIO, BGM, SFX & VOICEOVER */}
          <section className="space-y-3 pt-2 border-t border-slate-800/80">
            <label className="text-xs font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              3. Audio & Voiceover Studio
            </label>

            {/* Toggles */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => updateProp('enableNarration', !videoProps.enableNarration)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition ${
                  videoProps.enableNarration
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                Voiceover
              </button>
              <button
                onClick={() => updateProp('enableBgm', !videoProps.enableBgm)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition ${
                  videoProps.enableBgm
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                BGM Beat
              </button>
              <button
                onClick={() => updateProp('enableSfx', !videoProps.enableSfx)}
                className={`py-2 px-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition ${
                  videoProps.enableSfx
                    ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                SFX Transisi
              </button>
            </div>

            {/* Volume BGM */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Volume Musik Latar (BGM)</span>
                <span className="text-amber-300 font-mono">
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
                className="w-full"
              />
            </div>

            {/* Auto-Generate Voiceover + Script Editor */}
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-300 font-medium truncate max-w-[215px]">
                  {voiceLabel}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                  Broadcast EQ
                </span>
              </div>

              {/* Voice Character Selector */}
              <div className="grid grid-cols-1 gap-1 bg-slate-950/70 p-1 rounded-lg border border-slate-800">
                {VOICE_OPTIONS.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVoice(v.id)}
                    className={`py-1.5 px-2.5 rounded text-[11px] font-semibold text-left flex items-center justify-between transition ${
                      selectedVoice === v.id
                        ? 'bg-slate-800 text-amber-200 border border-amber-500/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{v.label}</span>
                    {selectedVoice === v.id && <Check className="w-3 h-3 text-amber-300" />}
                  </button>
                ))}
              </div>

              {/* Inline Gemini API Key Box when needed */}
              {(needsKeyHint || !geminiApiKey.trim()) && !import.meta.env.VITE_GEMINI_API_KEY && (
                <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-400/30 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-amber-200">
                      Gemini API Key (Gratis untuk AI VO &amp; Auto-Read)
                    </span>
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] text-sky-300 hover:underline shrink-0"
                    >
                      Ambil Key Gratis ↗
                    </a>
                  </div>
                  <input
                    type="password"
                    value={geminiApiKey}
                    onChange={(e) => {
                      handleSaveApiKey(e.target.value);
                      if (e.target.value.trim()) setNeedsKeyHint(false);
                    }}
                    placeholder="Tempel AIzaSy... (disimpan otomatis di browser)"
                    className="w-full px-2.5 py-1.5 rounded-md bg-slate-950 border border-slate-700 text-[11px] text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              )}

              {/* Editable Script */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">Naskah Narasi (otomatis ikut judul)</span>
                  {isScriptCustom && (
                    <button
                      onClick={() => {
                        setIsScriptCustom(false);
                        setNarrationScript(
                          buildPromoScript(videoProps.gameTitle, videoProps.gameSubtitle)
                        );
                      }}
                      className="text-[10px] text-amber-300 hover:underline"
                    >
                      Sinkronkan Judul
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={narrationScript}
                  onChange={(e) => {
                    setIsScriptCustom(true);
                    setNarrationScript(e.target.value);
                  }}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700/80 text-[11px] text-slate-200 leading-relaxed focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* Generate Auto VO Button */}
              <button
                onClick={handleGenerateVoiceover}
                disabled={isGeneratingVoice}
                className="w-full py-2 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 transition disabled:opacity-60"
              >
                {isGeneratingVoice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Membuat & Mastering VO...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate VO Otomatis (Sesuai Judul)
                  </>
                )}
              </button>

              {/* Upload Custom VO Fallback */}
              <button
                onClick={() => voiceInputRef.current?.click()}
                disabled={isMasteringVoice}
                className="w-full py-1.5 px-3 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
              >
                {isMasteringVoice ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Mastering Audio...
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-slate-400" />
                    Atau Upload File VO Sendiri
                  </>
                )}
              </button>
            </div>
          </section>
        </div>

        {/* EXPORT BUTTON STICKY FOOTER */}
        <div className="p-4 border-t border-slate-800/80 bg-[#0b101c] sticky bottom-0 space-y-2">
          <button
            onClick={handleDownloadLivePreview}
            disabled={isExportingVideo}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-500 hover:brightness-110 disabled:opacity-70 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition"
          >
            {isExportingVideo ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isRecordingLive
                  ? `Merekam Live Preview (${exportProgress}%)...`
                  : `Memproses Video (${exportProgress}%)...`}
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download Live Preview (100% Persis)
              </>
            )}
          </button>

          <button
            onClick={handleExportVideo}
            disabled={isExportingVideo}
            className="w-full py-1.5 px-3 rounded-lg bg-slate-800/70 hover:bg-slate-800 disabled:opacity-50 text-slate-300 text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
          >
            Mode Export Cepat (Tanpa Share Tab)
          </button>

          {isExportingVideo && (
            <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-200"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}
        </div>
      </aside>

      {/* RIGHT WORKSPACE: Live Remotion Player Preview */}
      <main className="flex-1 canvas-grid-bg flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto relative">
        {/* Top Info Strip */}
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-slate-300">
          <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-700/80">
            9:16 Vertical (1080×1920)
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-700/80">
            30 FPS • {(durationInFrames / 30).toFixed(1)} Detik (Auto-Sync VO)
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200">
            Live Preview Remotion Engine
          </span>
        </div>

        {/* Phone / Reels Frame Container (expands cleanly during Live Preview recording for maximum HD crispness) */}
        <div
          className={
            isRecordingLive
              ? 'fixed inset-0 z-50 bg-black flex flex-col items-center justify-center'
              : 'relative rounded-[28px] p-2.5 bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-700/70 shadow-2xl shadow-black/80'
          }
          style={
            isRecordingLive
              ? undefined
              : {
                  height: 'min(76vh, 760px)',
                  aspectRatio: '9 / 16',
                }
          }
        >
          {isRecordingLive && (
            <div className="fixed top-4 right-5 z-[60] px-3 py-1.5 rounded-full bg-red-600/90 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Merekam Live Preview {exportProgress}% (Jangan pindah tab)
            </div>
          )}
          <div
            ref={captureBoxRef}
            className={
              isRecordingLive
                ? 'overflow-hidden bg-black'
                : 'w-full h-full rounded-[20px] overflow-hidden bg-black'
            }
            style={
              isRecordingLive
                ? {
                    height: '94vh',
                    aspectRatio: '9 / 16',
                  }
                : undefined
            }
          >
            <Player
              ref={playerRef}
              component={JagoPromoVideo}
              inputProps={{ ...videoProps, muteAllAudio: isRecordingLive }}
              durationInFrames={durationInFrames}
              fps={30}
              compositionWidth={1080}
              compositionHeight={1920}
              style={{ width: '100%', height: '100%' }}
              controls={!isRecordingLive}
              loop={!isRecordingLive}
              acknowledgeRemotionLicense
            />
          </div>
        </div>

        <p className="mt-3 text-[11px] text-slate-400 text-center max-w-md">
          Klik <strong className="text-slate-200">Play</strong> untuk preview animasi & suara secara real-time, lalu klik{' '}
          <strong className="text-amber-300">Export & Download Video</strong> untuk menyimpan file video lengkap dengan BGM, SFX, dan Voiceover.
        </p>
      </main>
    </div>
  );
}
