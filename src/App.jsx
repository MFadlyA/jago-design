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

// ============================================================================
// MAIN STUDIO APPLICATION (LEAN ORCHESTRATOR)
// ============================================================================
export default function App() {
  const [activeSidebarTab, setActiveSidebarTab] = useState('images'); // 'images' | 'texts' | 'presets'
  const [zoom, setZoom] = useState(0.72);
  const [showParticles, setShowParticles] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);
  const [showTips, setShowTips] = useState(true);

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
    bundleShowcase,
    isBundleShowcase,
    setIsBundleShowcase,
    t3Data,
    setT3Data,
    t4Data,
    setT4Data,
    t5Data,
    setT5Data,
    currentColors,
    artboardCssVars,
    activePrimaryDerived,
    getActiveTemplateColors,
    handleUpdateActiveTemplateColors,
    handleResetActiveTemplateColors,
    handleResetTemplate
  } = useTemplateState();

  const templateData = {
    t1Data, setT1Data,
    t2Data, setT2Data,
    t3Data, setT3Data,
    t4Data, setT4Data,
    t5Data, setT5Data
  };

  const {
    selectedSlot,
    setSelectedSlot,
    fileInputRef,
    triggerSlotUpload,
    handleFileChange,
    activeAdjustments
  } = useSlotUpload(templateData, showToast);

  const selectShowcaseMode = (isBundle) => {
    if (isBundle === isBundleShowcase) return;
    const showcase = isBundle ? bundleShowcase : singleShowcase;
    setIsBundleShowcase(isBundle);
    setSelectedSlot(null);
    setZoom(getFitZoomForRatio('template2', showcase.aspectRatio));
  };

  const {
    posterRef,
    isExporting,
    exportingMode,
    handleDownloadPoster,
    handleDownloadPosterUnder2MB
  } = usePosterExport({
    activeTemplate,
    t1Data,
    t2Data,
    t3Data,
    t4Data,
    t5Data,
    showToast
  });

  const handleLogout = async () => {
    await logout();
    if (activeTemplate === 'admin') {
      setActiveTemplate('template1');
    }
    showToast('Anda telah keluar dari akun.');
  };

  // Loading Session State
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] text-zinc-400 flex flex-col items-center justify-center gap-2.5 font-sans">
        <Loader2 className="w-5 h-5 animate-spin text-[#e5b85b]" />
        <span className="text-xs">Memuat sesi akun...</span>
      </div>
    );
  }

  // Auth Gate: User must login with an Admin-approved account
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
            getTemplateAspectRatio(tmpl, { t1Data, t2Data, t3Data, t4Data, t5Data })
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
        onLogout={handleLogout}
      />

      {/* Main Studio Workspace */}
      {activeTemplate === 'admin' && isAdmin ? (
        <AdminDashboard
          currentProfile={profile}
          onBackToStudio={() => setActiveTemplate('template1')}
          showToast={showToast}
        />
      ) : activeTemplate === 'video' ? (
        <VideoStudioWorkspace t2Data={singleShowcase} showToast={showToast} />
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
            t1Data={t1Data}
            setT1Data={setT1Data}
            t2Data={t2Data}
            setT2Data={setT2Data}
            onSelectShowcaseMode={selectShowcaseMode}
            t3Data={t3Data}
            setT3Data={setT3Data}
            t4Data={t4Data}
            setT4Data={setT4Data}
            t5Data={t5Data}
            setT5Data={setT5Data}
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
