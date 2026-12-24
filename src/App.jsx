import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import Toast from './components/common/Toast';
import AppHeader from './components/layout/AppHeader';
import AppSidebar from './components/sidebar/AppSidebar';
import PosterCanvas from './components/layout/PosterCanvas';
import VideoStudioWorkspace from './components/video/VideoStudioWorkspace';
import AuthScreen from './components/auth/AuthScreen';
import AdminDashboard from './components/admin/AdminDashboard';

import {
  useTemplateState,
  useSlotUpload,
  usePosterExport,
  useAuth
} from './hooks';
import { getTemplateAspectRatio, getFitZoomForRatio } from './constants/aspectRatios';
import { useSharedStudioText } from './hooks/useSharedStudioText';
import { collectStudioText } from './utils/studioText';

// ============================================================================
// MAIN STUDIO APPLICATION (LEAN ORCHESTRATOR)
// ============================================================================
export default function App() {
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const {
    profile,
    isLoading: isAuthLoading,
    isConfigured: isSupabaseConfigured,
    isAuthenticated,
    isAdmin,
    register,
    login,
    logout
  } = useAuth();

  if (isAuthLoading) return <StudioLoading message="Memuat sesi akun..." />;

  if (!isAuthenticated) {
    return (
      <>
        <Toast message={toastMessage} />
        <AuthScreen
          isConfigured={isSupabaseConfigured}
          onLogin={login}
          onRegister={register}
        />
      </>
    );
  }

  return (
    <Studio
      key={profile.id}
      profile={profile}
      isAdmin={isAdmin}
      onLogout={async () => {
        await logout();
        showToast('Anda telah keluar dari akun.');
      }}
      showToast={showToast}
      toastMessage={toastMessage}
    />
  );
}

function StudioLoading({ message }) {
  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-400 flex flex-col items-center justify-center gap-2.5 font-sans">
      <Loader2 className="w-5 h-5 animate-spin text-[#e5b85b]" />
      <span className="text-xs" role="status">{message}</span>
    </div>
  );
}

function Studio({ profile, ...props }) {
  const { drafts, loadError, saveDraft } = useSharedStudioText();
  if (!drafts) return <StudioLoading message="Memuat teks tersimpan..." />;

  return (
    <StudioWorkspace
      {...props}
      profile={profile}
      savedText={drafts}
      textLoadError={loadError}
      saveText={saveDraft}
    />
  );
}

function StudioWorkspace({ profile, isAdmin, onLogout, toastMessage, showToast, savedText, textLoadError, saveText }) {
  const [activeSidebarTab, setActiveSidebarTab] = useState('images');
  const [zoom, setZoom] = useState(0.72);
  const [showParticles, setShowParticles] = useState(true);
  const [showTips, setShowTips] = useState(true);

  const {
    activeTemplate,
    setActiveTemplate,
    posterTheme,
    setPosterTheme,
    t1Data,
    setT1Data,
    t2Data,
    setT2Data,
    singleShowcase,
    showcaseData,
    showcaseMode,
    setShowcaseMode,
    t3Data,
    setT3Data,
    t4Data,
    setT4Data,
    t5Data,
    setT5Data,
    psInfoData,
    setPsInfoData,
    textRevisions,
    currentColors,
    artboardCssVars,
    activePrimaryDerived,
    getActiveTemplateColors,
    handleUpdateActiveTemplateColors,
    handleResetActiveTemplateColors,
    handleResetTemplate
  } = useTemplateState(savedText);

  const templateData = {
    t1Data, setT1Data,
    t2Data, setT2Data,
    t3Data, setT3Data,
    t4Data, setT4Data,
    t5Data, setT5Data,
    psInfoData, setPsInfoData
  };

  const {
    selectedSlot,
    setSelectedSlot,
    fileInputRef,
    triggerSlotUpload,
    handleFileChange,
    activeAdjustments
  } = useSlotUpload(templateData, showToast);

  const selectShowcaseMode = (mode) => {
    if (mode === showcaseMode) return;
    setShowcaseMode(mode);
    setSelectedSlot(null);
    setZoom(getFitZoomForRatio('template2', showcaseData[mode].aspectRatio));
  };

  const {
    posterRef,
    isExporting,
    exportingMode,
    handleDownloadPoster,
    handleDownloadPosterUnder2MB
  } = usePosterExport({
    activeTemplate,
    showcaseMode,
    t1Data,
    t2Data,
    t3Data,
    t4Data,
    t5Data,
    psInfoData,
    showToast
  });

  const posterDraftKey = activeTemplate === 'template2' ? showcaseMode : activeTemplate;
  const isBundleShowcase = showcaseMode === 'showcaseBundle';
  const activePoster = { template1: t1Data, template2: t2Data, template3: t3Data, template4: t4Data, template5: t5Data, psInfo: psInfoData }[activeTemplate];

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100 flex flex-col font-sans selection:bg-[#e5b85b] selection:text-zinc-950">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Toast Notification */}
      <Toast message={toastMessage} />

      {/* Top Header Bar */}
      <AppHeader
        activeTemplate={activeTemplate}
        isBundleShowcase={isBundleShowcase}
        setActiveTemplate={setActiveTemplate}
        setSelectedSlot={setSelectedSlot}
        setZoom={setZoom}
        getTemplateFitZoom={(tmpl) =>
          getFitZoomForRatio(
            tmpl,
            getTemplateAspectRatio(tmpl, templateData)
          )
        }
        setActiveSidebarTab={setActiveSidebarTab}
        posterTheme={posterTheme}
        setPosterTheme={setPosterTheme}
        showToast={showToast}
        activePrimaryDerived={activePrimaryDerived}
        onResetTemplate={() => {
          handleResetTemplate(showToast);
          if (activeTemplate === 'template2' && isBundleShowcase) setSelectedSlot(null);
        }}
        onDownloadPoster={handleDownloadPoster}
        onDownloadPosterUnder2MB={handleDownloadPosterUnder2MB}
        isExporting={isExporting}
        exportingMode={exportingMode}
        currentProfile={profile}
        isAdmin={isAdmin}
        onLogout={onLogout}
      />

      {textLoadError && (
        <p role="status" className="border-b border-amber-600/30 bg-amber-950/40 px-4 py-2 text-xs text-amber-200">
          Teks bersama gagal dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      )}

      {/* Main Studio Workspace */}
      {activeTemplate === 'admin' && isAdmin ? (
        <AdminDashboard
          currentProfile={profile}
          onBackToStudio={() => setActiveTemplate('template1')}
          showToast={showToast}
        />
      ) : activeTemplate === 'video' ? (
        <VideoStudioWorkspace
          t2Data={singleShowcase}
          showToast={showToast}
          savedText={savedText.video}
          onSaveText={(content, revision) => saveText('video', content, revision)}
          textLoadError={textLoadError}
        />
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Left Control Sidebar */}
          <AppSidebar
            activeSidebarTab={activeSidebarTab}
            setActiveSidebarTab={setActiveSidebarTab}
            activeTemplate={activeTemplate}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
            activeAdjustments={activeAdjustments}
            triggerSlotUpload={triggerSlotUpload}
            showToast={showToast}
            onSaveText={() => saveText(
              posterDraftKey,
              collectStudioText(posterDraftKey, activePoster),
              textRevisions[posterDraftKey]
            )}
            textLoadError={textLoadError}
            t1Data={t1Data}
            setT1Data={setT1Data}
            t2Data={t2Data}
            setT2Data={setT2Data}
            showcaseMode={showcaseMode}
            onSelectShowcaseMode={selectShowcaseMode}
            t3Data={t3Data}
            setT3Data={setT3Data}
            t4Data={t4Data}
            setT4Data={setT4Data}
            t5Data={t5Data}
            setT5Data={setT5Data}
            psInfoData={psInfoData}
            setPsInfoData={setPsInfoData}
            getActiveTemplateColors={getActiveTemplateColors}
            handleUpdateActiveTemplateColors={handleUpdateActiveTemplateColors}
            handleResetActiveTemplateColors={handleResetActiveTemplateColors}
            posterTheme={posterTheme}
            setPosterTheme={setPosterTheme}
            showParticles={showParticles}
            setShowParticles={setShowParticles}
          />

          {/* Scalable Artboard Canvas Workspace */}
          <PosterCanvas
            showTips={showTips}
            setShowTips={setShowTips}
            zoom={zoom}
            setZoom={setZoom}
            activeTemplate={activeTemplate}
            showcaseMode={showcaseMode}
            posterTheme={posterTheme}
            artboardCssVars={artboardCssVars}
            t1Data={t1Data}
            setT1Data={setT1Data}
            t2Data={t2Data}
            setT2Data={setT2Data}
            t3Data={t3Data}
            setT3Data={setT3Data}
            t4Data={t4Data}
            setT4Data={setT4Data}
            t5Data={t5Data}
            setT5Data={setT5Data}
            psInfoData={psInfoData}
            setPsInfoData={setPsInfoData}
            posterRef={posterRef}
            activePrimaryDerived={activePrimaryDerived}
            currentColors={currentColors}
            showParticles={showParticles}
            triggerSlotUpload={triggerSlotUpload}
            selectedSlot={selectedSlot}
            setSelectedSlot={setSelectedSlot}
          />
        </div>
      )}
    </div>
  );
}
