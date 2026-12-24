import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { AtlasDialog } from './common/AtlasDialog';
import { 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Volume2, 
  X, 
  ChevronRight, 
  Keyboard,
} from 'lucide-react';
import { CanonicalNavTab } from './NavigationDrawer';
import { useTranslation, useTOr } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { AfricaUnLogo } from './AfricaUnLogo';
import { OnboardingContinentVisualizer } from './OnboardingContinentVisualizer';
import { PersonaSelector, PersonaTrack } from './onboarding/PersonaSelector';
import { InteractiveFeatureSpotlight } from './onboarding/InteractiveFeatureSpotlight';
import { ONBOARDING_SCREENS, TOPIC_CTAS } from './onboarding/onboardingConfig';
import { OnboardingEntryScreen } from './onboarding/OnboardingEntryScreen';
import { speakAfriataGreeting, stopAfriataSpeech, playWarmAfricanChime } from '../utils/afriataVoiceEngine';
import { ONBOARDING_TRANSLATIONS, useOnboardingTranslationsLoaded } from '../data/onboardingTranslations';
import { isImeComposingEvent, isFormOrEditableTarget } from '../hooks/panZoomCore';
import { writeStorageString } from '../utils/storageCache';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: CanonicalNavTab) => void;
}



export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const { language } = useTranslation();
  const tOr = useTOr();
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState<boolean>(false);
  const [showDualEntryPanels, setShowDualEntryPanels] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string | undefined>(undefined);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState<boolean>(false);

  useOnboardingTranslationsLoaded();

  const baseActiveScreen = ONBOARDING_SCREENS[currentStepIndex];
  
  // Resolve localized text for the active screen based on selected language
  const localizedScreenData = ONBOARDING_TRANSLATIONS[language]?.[baseActiveScreen.id] || 
                              ONBOARDING_TRANSLATIONS['en']?.[baseActiveScreen.id] || 
                              {
                                stageBadge: baseActiveScreen.stageBadge,
                                header: baseActiveScreen.header,
                                body: baseActiveScreen.body,
                                regionFocus: baseActiveScreen.regionFocus
                              };

  const activeScreen = {
    ...baseActiveScreen,
    stageBadge: localizedScreenData.stageBadge,
    header: localizedScreenData.header,
    body: localizedScreenData.body,
    regionFocus: localizedScreenData.regionFocus
  };

  // Stop speech when step changes, language changes, or modal closes
  useEffect(() => {
    stopAfriataSpeech();
    setIsSpeaking(false);
  }, [currentStepIndex, isOpen, language]);

  // Reset dual entry panel state when leaving screen 4
  useEffect(() => {
    if (currentStepIndex !== 3) {
      setShowDualEntryPanels(false);
    }
  }, [currentStepIndex]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isImeComposingEvent(e) || isFormOrEditableTarget(e.target)) return;
      if (e.key === 'ArrowRight' && currentStepIndex < ONBOARDING_SCREENS.length - 1) {
        e.stopPropagation();
        setSlideDirection(1);
        setCurrentStepIndex(prev => prev + 1);
      } else if (e.key === 'ArrowLeft' && currentStepIndex > 0) {
        e.stopPropagation();
        setSlideDirection(-1);
        setCurrentStepIndex(prev => prev - 1);
      } else if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        e.stopPropagation();
        setShowKeyboardShortcuts(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, currentStepIndex]);

  const handleNext = () => {
    if (currentStepIndex < ONBOARDING_SCREENS.length - 1) {
      setSlideDirection(1);
      setCurrentStepIndex(prev => prev + 1);
    } else {
      setShowDualEntryPanels(true);
    }
  };

  const handlePrev = () => {
    if (showDualEntryPanels) {
      setShowDualEntryPanels(false);
    } else if (currentStepIndex > 0) {
      setSlideDirection(-1);
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleJumpToStep = (index: number) => {
    setSlideDirection(index > currentStepIndex ? 1 : -1);
    setCurrentStepIndex(index);
    setShowDualEntryPanels(false);
  };

  const touchStartXRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (currentStepIndex < 3 && e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || currentStepIndex >= 3) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    const swipeThreshold = 50;
    if (deltaX < -swipeThreshold && currentStepIndex < ONBOARDING_SCREENS.length - 1) {
      setSlideDirection(1);
      setCurrentStepIndex(prev => prev + 1);
    } else if (deltaX > swipeThreshold && currentStepIndex > 0) {
      setSlideDirection(-1);
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSelectPersonaTrack = (track: PersonaTrack) => {
    setSelectedPersonaId(track.id);
    handleChooseDestination(track.targetTab);
  };

  const handleDirectCloseToDefaultApp = () => {
    stopAfriataSpeech();
    setIsSpeaking(false);
    setShowDualEntryPanels(false);
    writeStorageString('afriata_onboarding_v1', 'true');
    onClose();
    onNavigate('overview');
  };

  const handleChooseDestination = (destinationTab: CanonicalNavTab) => {
    stopAfriataSpeech();
    setIsSpeaking(false);
    playWarmAfricanChime();
    writeStorageString('afriata_onboarding_v1', 'true');
    onNavigate(destinationTab);
    onClose();
  };

  const handleToggleVoice = () => {
    if (isSpeaking) {
      stopAfriataSpeech();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const narrationText = `${activeScreen.header}. ${activeScreen.body}`;
      speakAfriataGreeting({
        text: narrationText,
        langTag: language,
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false)
      });
    }
  };

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={handleDirectCloseToDefaultApp}
      id="afriata-onboarding-container"
      label={tOr('onboarding.dialog_label', 'Afriata Onboarding Experience')}
      closeOnBackdropClick={false}
      overlayClassName="fixed inset-0 z-50"
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
    >
      {/* 1. Fullscreen Calmed Atmospheric Backdrop */}
      <m.div
        key={`backdrop-${activeScreen.id}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        className={`fixed inset-0 bg-gradient-to-br ${activeScreen.fullscreenBackdrop} backdrop-blur-2xl pointer-events-none transition-colors duration-700`}
      />

      {/* 2. Soft, Relaxed Ambient Universal Continental Vector (AfricaUnLogo) Aura */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <AnimatePresence mode="wait">
          <m.div
            key={`ambient-continent-${activeScreen.id}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 0.16, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-16 sm:top-20 md:top-24 -left-8 sm:-left-4 md:left-2 flex items-center justify-center select-none"
          >
            {/* Soft Ambient Underglow */}
            <div 
              className={`absolute w-[400px] sm:w-[540px] h-[400px] sm:h-[540px] rounded-full blur-[120px] transition-colors duration-700 opacity-40 pointer-events-none ${
                ({
                  1: 'bg-amber-600/50',
                  2: 'bg-emerald-700/50',
                  3: 'bg-indigo-500/50',
                  4: 'bg-teal-700/50',
                } as Record<number, string>)[activeScreen.id] || 'bg-amber-600/50'
              }`}
            />
            <div 
              className={`absolute w-[280px] sm:w-[400px] h-[280px] sm:h-[400px] rounded-full blur-[90px] transition-colors duration-700 opacity-25 pointer-events-none translate-x-12 translate-y-12 ${
                ({
                  1: 'bg-amber-400/50',
                  2: 'bg-emerald-500/50',
                  3: 'bg-indigo-400/50',
                  4: 'bg-teal-500/50',
                } as Record<number, string>)[activeScreen.id] || 'bg-amber-400/50'
              }`}
            />

            {/* Grand Continental Silhouette Watermark */}
            <AfricaUnLogo
              size="min(70vw, 560px)"
              interactive={false}
              glow={false}
              variant="themed"
              strokeColor={activeScreen.secondaryTone}
              strokeWidth={1}
              singleColor={activeScreen.primaryTone}
              className="filter drop-shadow-xl pointer-events-none opacity-80"
            />
          </m.div>
        </AnimatePresence>
      </div>

      {/* 3. Central Application Shell Wrapper */}
      <div className="relative z-10 flex flex-col justify-between h-full w-full">
        {/* Header Bar: Brand, Step Indicator, Narration & Controls */}
        <header className="flex items-center justify-between gap-2 px-3 sm:px-8 py-3 border-b border-stone-200/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md shrink-0 z-20 shadow-xs">
          {/* Brand & Progress Label */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <AfricaUnLogo 
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" 
              interactive={false} 
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="font-serif font-bold tracking-wider text-sm sm:text-base uppercase text-stone-900 dark:text-zinc-50">
                  Afriata
                </span>
                <span className="hidden xs:inline text-emerald-700 dark:text-emerald-300 font-semibold text-xs tracking-widest uppercase whitespace-nowrap">
                  • {tOr('onboarding.data_atlas', 'Data Atlas')}
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-2xs text-stone-600 dark:text-zinc-400 font-normal">
                <span className="hidden sm:inline">{tOr('onboarding.curated_orientation', 'Curated Orientation')}</span>
                <span className="hidden sm:inline w-1 h-1 rounded-full bg-amber-500" />
                <span className="font-mono text-amber-800 dark:text-amber-300 font-semibold whitespace-nowrap">{`${activeScreen.stageNumber} / 04`}</span>
              </div>
            </div>
          </div>

          {/* Action Controls: Voice Narration, Shortcuts, Language & Skip */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            {/* Keyboard Shortcuts Hint */}
            <button
              type="button"
              onClick={() => setShowKeyboardShortcuts(!showKeyboardShortcuts)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700 border border-stone-200 dark:border-zinc-700 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              title={tOr('onboarding.shortcuts_title', 'Keyboard navigation shortcuts (← / → / Esc)')}
              aria-label={tOr('onboarding.shortcuts_aria', 'Keyboard navigation shortcuts')}
            >
              <Keyboard className="w-3.5 h-3.5 text-stone-600 dark:text-zinc-300" />
              <span className="hidden md:inline text-2xs font-mono">{tOr('onboarding.shortcuts_btn', 'Shortcuts')}</span>
            </button>

            {/* Voice Narration Button */}
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`px-2 sm:px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer border ${
                isSpeaking 
                  ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700 ring-1 ring-amber-400/40' 
                  : 'bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 border-stone-200 dark:border-zinc-700 hover:bg-stone-200 dark:hover:bg-zinc-700 hover:text-stone-900 dark:hover:text-white'
              }`}
              title={isSpeaking ? tOr('onboarding.mute_voice', 'Mute narrator voice') : tOr('onboarding.listen_voice', 'Listen with natural African female narrator')}
              aria-label={tOr('onboarding.toggle_voice_aria', 'Toggle voice narration')}
            >
              {isSpeaking ? (
                <>
                  <div className="flex items-end gap-0.5 h-3.5 w-4">
                    <span className="w-1 bg-amber-600 dark:bg-amber-400 rounded-full motion-safe:animate-bounce [animation-delay:-0.3s] h-full" />
                    <span className="w-1 bg-amber-500 dark:bg-amber-300 rounded-full motion-safe:animate-bounce [animation-delay:-0.15s] h-2/3" />
                    <span className="w-1 bg-amber-700 dark:bg-amber-500 rounded-full motion-safe:animate-bounce h-full" />
                  </div>
                  <span className="hidden sm:inline font-medium text-amber-900 dark:text-amber-200">{tOr('onboarding.narrating', 'Narrating')}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span className="hidden sm:inline">{tOr('onboarding.audio', 'Audio')}</span>
                </>
              )}
            </button>

            {/* Multilingual Selector */}
            <div className="shrink-0">
              <LanguageSelector />
            </div>

            {/* Direct Close & Enter Default App */}
            <button
              type="button"
              onClick={handleDirectCloseToDefaultApp}
              className="min-touch-target p-2 rounded-xl text-stone-600 dark:text-zinc-300 hover:text-stone-900 dark:hover:text-white bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700 border border-stone-200 dark:border-zinc-700 transition-colors cursor-pointer"
              title={tOr('onboarding.close_title', 'Close & Enter Data Atlas')}
              aria-label={tOr('onboarding.close_aria', 'Close onboarding and enter default app')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Floating Keyboard Shortcuts Drawer */}
        <AnimatePresence>
          {showKeyboardShortcuts && (
            <m.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-4 sm:px-8 py-2 bg-white/95 dark:bg-zinc-900/95 border-b border-stone-200 dark:border-zinc-800 text-xs text-stone-700 dark:text-zinc-300 flex items-center justify-between z-20 backdrop-blur-md shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-4 text-2xs font-mono">
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">→</kbd> {tOr('onboarding.key_next', 'Next Screen')}</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">←</kbd> {tOr('onboarding.key_prev', 'Previous Screen')}</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">Esc</kbd> {tOr('onboarding.key_exit', 'Exit to Atlas')}</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">{tOr('onboarding.key_swipe', 'Swipe')}</kbd> {tOr('onboarding.key_gesture', 'Mobile gesture')}</span>
              </div>
              <button type="button" 
                onClick={() => setShowKeyboardShortcuts(false)}
                className="text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200 text-xs cursor-pointer"
              >
                {tOr('cite_modal.close', 'Close')}
              </button>
            </m.div>
          )}
        </AnimatePresence>

        {/* 4. Centered Content Slides & Cards Area */}
        <div className="flex-1 overflow-y-auto overscroll-contain sleek-scrollbar px-4 sm:px-6 md:px-8 py-4 sm:py-6 flex items-center justify-center min-h-0 z-10 transition-opacity duration-300">
          <div className="w-full max-w-5xl mx-auto my-auto">
            <AnimatePresence mode="wait" custom={slideDirection}>
              <m.div
                key={currentStepIndex}
                custom={slideDirection}
                initial={{ opacity: 0, x: slideDirection * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: slideDirection * -40 }}
                transition={{ duration: 0.32, ease: [0.2, 0, 0, 1] }}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className={`rounded-3xl border ${activeScreen.cardBorder} ${activeScreen.cardBg} shadow-lg p-4 sm:p-6 md:p-8 relative overflow-hidden flex flex-col justify-between gap-4 sm:gap-5 touch-pan-y backdrop-blur-md`}
              >
                {/* Stage Header, Badge & Narrative */}
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-2 mb-2 text-xs font-mono">
                    <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{activeScreen.stageBadge}</span>
                    </span>
                    <span className="text-stone-400 dark:text-zinc-600" aria-hidden="true">·</span>
                    <span className="text-2xs font-mono text-stone-600 dark:text-zinc-400 font-medium">
                      {activeScreen.regionFocus}
                    </span>
                  </div>

                  <h1 className={`text-2xl sm:text-3xl md:text-4xl font-serif font-bold tracking-tight ${activeScreen.headerColor} mb-2`}>
                    {activeScreen.header}
                  </h1>

                  <p className={`text-sm sm:text-base md:text-lg ${activeScreen.bodyColor} leading-relaxed font-normal`}>
                    {activeScreen.body}
                  </p>
                </div>

                {/* ========================================================= */}
                {/* SCREEN 1: PERSONA SELECTOR TRACKS (HISTORY & HERITAGE)    */}
                {/* ========================================================= */}
                {currentStepIndex === 0 && (
                  <div className="relative z-10 w-full pt-1">
                    <PersonaSelector 
                      stage="history"
                      onSelectTrack={handleSelectPersonaTrack} 
                      selectedTrackId={selectedPersonaId}
                    />
                  </div>
                )}

                {/* ========================================================= */}
                {/* SCREEN 2: PERSONA SELECTOR TRACKS (ECONOMY & DEVELOPMENT) */}
                {/* ========================================================= */}
                {currentStepIndex === 1 && (
                  <div className="relative z-10 w-full pt-1">
                    <PersonaSelector 
                      stage="economy"
                      onSelectTrack={handleSelectPersonaTrack} 
                      selectedTrackId={selectedPersonaId}
                    />
                  </div>
                )}

                {/* Dynamic Vector Continent Visualizer (Screens 1, 2, 3) */}
                {currentStepIndex < 3 && (
                  <div className="relative z-10 w-full">
                    <OnboardingContinentVisualizer theme={activeScreen.artTheme} />
                  </div>
                )}

                {/* Interactive Live Mini Feature Spotlights (Screens 1, 2, 3) */}
                {currentStepIndex < 3 && (
                  <div className="relative z-10 w-full">
                    <InteractiveFeatureSpotlight stage={activeScreen.artTheme} />
                  </div>
                )}

                {/* ========================================================= */}
                {/* SCREEN 3: TOPIC DESTINATION CARDS                         */}
                {/* ========================================================= */}
                {currentStepIndex === 2 && (
                  <div className="relative z-10 w-full space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                          {tOr('onboarding.gateways_title', 'Curated Exploratory Gateways')}
                        </h2>
                      </div>
                      <span className="text-xs text-stone-500 dark:text-zinc-400 font-normal hidden sm:inline">
                        {tOr('onboarding.gateways_hint', 'Tap any topic gateway to navigate directly to its dedicated page')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {TOPIC_CTAS.map((topic) => {
                        const Icon = topic.icon;
                        const topicTitleKey =
                          topic.id === 'explore'
                            ? 'nav.explore'
                            : topic.id === 'slave-trade'
                              ? 'nav.history'
                              : topic.id === 'research-directory'
                                ? 'nav.reports'
                                : topic.id === 'regions'
                                  ? 'nav.regions'
                                  : 'nav.analytics';
                        return (
                          <button
                            type="button"
                            key={topic.id}
                            onClick={() => handleChooseDestination(topic.id)}
                            className={`text-left p-3.5 rounded-2xl border ${topic.cardBorder} ${topic.cardHoverBorder} ${topic.cardBg} transition-all duration-200 cursor-pointer group flex flex-col justify-between gap-2`}
                          >
                            <div className="flex items-start justify-between w-full">
                              <div className={`p-2 rounded-xl ${topic.iconBg}`}>
                                <Icon className={`w-4 h-4 ${topic.iconColor}`} />
                              </div>
                              <span className={`text-3xs uppercase font-medium tracking-wider px-2 py-0.5 rounded-lg border ${topic.badgeBg} ${topic.badgeBorder} ${topic.badgeText}`}>
                                {tOr(`onboarding.cta_${topic.id}_tag`, topic.tag)}
                              </span>
                            </div>
                            <div>
                              <h3 className={`font-serif font-bold text-sm text-stone-900 dark:text-zinc-50 flex items-center justify-between ${topic.titleHover} transition-colors`}>
                                <span>{tOr(topicTitleKey, topic.title)}</span>
                                <ChevronRight className="w-4 h-4 text-stone-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                              </h3>
                              <p className="text-2xs text-stone-600 dark:text-zinc-300 leading-snug mt-0.5 font-normal">
                                {tOr(`onboarding.cta_${topic.id}_sub`, topic.subtitle)}
                              </p>
                              <div className="mt-1.5 pt-1.5 border-t border-stone-100 dark:border-zinc-800 flex items-center gap-1.5 text-3xs font-mono text-stone-500 dark:text-zinc-400">
                                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                                <span>{tOr(`onboarding.cta_${topic.id}_metrics`, topic.microMetrics)}</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}

                      {/* Master Continental Dashboard Entry Card */}
                      <button
                        type="button"
                        onClick={() => handleChooseDestination('overview')}
                        className="text-left p-3.5 rounded-2xl border border-dashed border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900/90 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:border-emerald-500 transition-all duration-200 cursor-pointer group flex flex-col justify-between gap-2 shadow-xs"
                      >
                        <div className="flex items-start justify-between w-full">
                          <div className="p-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
                            <AfricaUnLogo size={22} interactive={false} />
                          </div>
                          <span className="text-3xs uppercase font-medium tracking-wider px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 font-semibold">
                            {tOr('onboarding.core_atlas', 'Core Atlas')}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-zinc-50 flex items-center justify-between group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                            <span>{tOr('onboarding.complete_overview', 'Complete Overview')}</span>
                            <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                          </h3>
                          <p className="text-2xs text-stone-600 dark:text-zinc-300 leading-snug mt-0.5 font-normal">
                            {tOr('onboarding.overview_sub', 'Master Continental Dashboard, Map, Weather & Indicators')}
                          </p>
                          <div className="mt-1.5 pt-1.5 border-t border-stone-100 dark:border-zinc-800 flex items-center gap-1.5 text-3xs font-mono text-emerald-700 dark:text-emerald-300">
                            <span className="w-1 h-1 rounded-full bg-emerald-500" />
                            <span>{tOr('onboarding.overview_metrics', '54 Flags • Real-time Data Feeds')}</span>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* ========================================================= */}
                {/* SCREEN 4: FULL ACADEMIC ADVISORY & DUAL SPACE ENTRY       */}
                {/* ========================================================= */}
                {currentStepIndex === 3 && (
                  <OnboardingEntryScreen
                    showDualEntryPanels={showDualEntryPanels}
                    setShowDualEntryPanels={setShowDualEntryPanels}
                    isMethodologyOpen={isMethodologyOpen}
                    setIsMethodologyOpen={setIsMethodologyOpen}
                    onChooseDestination={handleChooseDestination}
                  />
                )}
              </m.div>
            </AnimatePresence>
          </div>
        </div>

        {/* 5. Bottom Navigation Footer */}
        <footer className="flex items-center justify-between px-4 sm:px-8 py-3 safe-pb border-t border-stone-200/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md shrink-0 z-20 shadow-xs">
          {/* Step Progression Indicators with Step Names */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {ONBOARDING_SCREENS.map((screen, idx) => {
              const stepTitles = [
                tOr('onboarding.step_heritage', 'Heritage'),
                tOr('onboarding.step_realities', 'Realities'),
                tOr('onboarding.step_horizon', 'Horizon'),
                tOr('onboarding.step_entry', 'Entry'),
              ];
              return (
                <button
                  type="button"
                  key={screen.id}
                  onClick={() => handleJumpToStep(idx)}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full cursor-pointer group"
                  aria-label={tOr('onboarding.step_jump', 'Jump to step {step}: {title}').replace('{step}', String(idx + 1)).replace('{title}', stepTitles[idx])}
                  title={tOr('onboarding.step_title', 'Step {step}: {title}').replace('{step}', String(idx + 1)).replace('{title}', stepTitles[idx])}
                >
                  <span
                    className={`h-2 rounded-full transition-all duration-300 block ${
                      idx === currentStepIndex
                        ? 'w-10 bg-amber-600 dark:bg-amber-400'
                        : 'w-3 bg-stone-300 dark:bg-zinc-700 group-hover:bg-stone-400 dark:group-hover:bg-zinc-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Navigation Action Buttons */}
          <div className="flex items-center gap-2.5">
            {(currentStepIndex > 0 || showDualEntryPanels) && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 hover:bg-stone-200 dark:hover:bg-zinc-700 hover:text-stone-900 dark:hover:text-white text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{tOr('onboarding.back', 'Back')}</span>
              </button>
            )}

            {currentStepIndex < ONBOARDING_SCREENS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className={`px-5 py-2 rounded-xl ${activeScreen.actionBtnBg} ${activeScreen.actionBtnHover} ${activeScreen.actionBtnText} text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${activeScreen.actionBtnBorder}`}
              >
                <span>{tOr('onboarding.next', 'Next')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !showDualEntryPanels ? (
              <button
                type="button"
                onClick={() => setShowDualEntryPanels(true)}
                className={`px-5 py-2 rounded-xl ${activeScreen.actionBtnBg} ${activeScreen.actionBtnHover} ${activeScreen.actionBtnText} text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${activeScreen.actionBtnBorder}`}
              >
                <span>{tOr('onboarding.enter_space', 'Enter Space')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </footer>
      </div>
    </AtlasDialog>
  );
};

export default OnboardingModal;
