import React, { useState, useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { AtlasDialog } from './common/AtlasDialog';
import { 
  Compass, 
  BookOpen, 
  Globe2, 
  BarChart3, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Volume2, 
  ShieldCheck, 
  CheckCircle2, 
  X, 
  ChevronRight, 
  Layers, 
  Maximize2,
  TreeDeciduous,
  Database,
  Keyboard,
  FileText,
  GraduationCap,
  Building2,
  Scale,
  ExternalLink
} from 'lucide-react';
import { CanonicalNavTab } from './NavigationDrawer';
import { useTranslation } from '../i18n/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { AfricaUnLogo } from './AfricaUnLogo';
import { OnboardingContinentVisualizer } from './OnboardingContinentVisualizer';
import { PersonaSelector, PersonaTrack } from './onboarding/PersonaSelector';
import { InteractiveFeatureSpotlight } from './onboarding/InteractiveFeatureSpotlight';
import { speakAfriataGreeting, stopAfriataSpeech, playWarmAfricanChime } from '../utils/afriataVoiceEngine';
import { ONBOARDING_TRANSLATIONS, ensureOnboardingTranslationsLoaded, subscribeOnboardingTranslations } from '../data/onboardingTranslations';
import { resolveAssetPath } from '../utils/assetPath';
import { writeStorageString } from '../utils/storageCache';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: CanonicalNavTab) => void;
}

interface OnboardingScreenDef {
  id: number;
  stageNumber: string;
  stageBadge: string;
  header: string;
  body: string;
  artTheme: 'history' | 'economy' | 'future';
  regionFocus: string;
  primaryTone: string;
  secondaryTone: string;
  fullscreenBackdrop: string;
  cardBg: string;
  cardBorder: string;
  headerColor: string;
  bodyColor: string;
  accentBadgeBg: string;
  accentBadgeBorder: string;
  accentBadgeText: string;
  actionBtnBg: string;
  actionBtnBorder: string;
  actionBtnText: string;
  actionBtnHover: string;
}

// Quiet, calm, warm & inviting light palette with UN GeoScheme tonal variations
const ONBOARDING_SCREENS: OnboardingScreenDef[] = [
  {
    id: 1,
    stageNumber: '01',
    stageBadge: 'Screen 1: The Foundation (History & Heritage)',
    header: 'Discover the Diaspora',
    body: 'Welcome to Afriata, a curated gateway honoring the Atlantic Ethnic Explorer. Immerse yourself in the profound histories, resilience, and interconnected heritages that bridge Europe, Africa, and the Americas.',
    artTheme: 'history',
    regionFocus: 'Eastern & Northern Africa Tonal Axis',
    primaryTone: '#b47b4d', // Warm terracotta ochre
    secondaryTone: '#d4a373',
    fullscreenBackdrop: 'from-parchment-cream via-parchment-sepia to-stone-200 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    cardBg: 'bg-parchment/95 dark:bg-zinc-900/95',
    cardBorder: 'border-amber-200/80 dark:border-amber-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    accentBadgeBorder: 'border-amber-200 dark:border-amber-800/70',
    accentBadgeText: 'text-amber-900 dark:text-amber-200',
    actionBtnBg: 'bg-amber-700 dark:bg-amber-600',
    actionBtnBorder: 'border-amber-800/40 dark:border-amber-500/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-amber-800 dark:hover:bg-amber-500 shadow-sm'
  },
  {
    id: 2,
    stageNumber: '02',
    stageBadge: 'Screen 2: The Evolution (Socioeconomic Reality)',
    header: 'Shaping Development',
    body: 'Engage deeply with the complex socioeconomic forces, structural realities, and local innovations defining the continent today. Move beyond single narratives to understand Africa’s true economic landscape.',
    artTheme: 'economy',
    regionFocus: 'Western & Southern Africa Tonal Axis',
    primaryTone: '#4a7c59', // Calm warm mineral sage
    secondaryTone: '#6b9e7c',
    fullscreenBackdrop: 'from-emerald-50/70 via-stone-50 to-emerald-100/50 dark:from-zinc-950 dark:via-emerald-950/30 dark:to-zinc-900',
    cardBg: 'bg-emerald-50/80 dark:bg-zinc-900/95',
    cardBorder: 'border-emerald-200/80 dark:border-emerald-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    accentBadgeBorder: 'border-emerald-200 dark:border-emerald-800/70',
    accentBadgeText: 'text-emerald-900 dark:text-emerald-200',
    actionBtnBg: 'bg-emerald-700 dark:bg-emerald-600',
    actionBtnBorder: 'border-emerald-800/40 dark:border-emerald-500/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-emerald-800 dark:hover:bg-emerald-500 shadow-sm'
  },
  {
    id: 3,
    stageNumber: '03',
    stageBadge: 'Screen 3: The Horizon (The Future)',
    header: 'A Dynamic Tomorrow',
    body: 'Discover a forward-looking, rising Africa driven by vibrant youth demographics, tech-driven markets, and a sustainable future. Join us as we explore the continent\'s next chapter.',
    artTheme: 'future',
    regionFocus: 'Central Africa & Pan-African Innovation Axis',
    primaryTone: '#6b668f', // Calm warm slate lavender
    secondaryTone: '#8e8ab5',
    fullscreenBackdrop: 'from-indigo-50/70 via-stone-50 to-indigo-100/50 dark:from-zinc-950 dark:via-indigo-950/30 dark:to-zinc-900',
    cardBg: 'bg-indigo-50/80 dark:bg-zinc-900/95',
    cardBorder: 'border-indigo-200/80 dark:border-indigo-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-indigo-50 dark:bg-indigo-950/70',
    accentBadgeBorder: 'border-indigo-200 dark:border-indigo-800/70',
    accentBadgeText: 'text-indigo-900 dark:text-indigo-200',
    actionBtnBg: 'bg-indigo-600 dark:bg-indigo-500',
    actionBtnBorder: 'border-indigo-700/30 dark:border-indigo-400/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-indigo-700 dark:hover:bg-indigo-400 shadow-sm'
  },
  {
    id: 4,
    stageNumber: '04',
    stageBadge: 'Screen 4: Academic Integrity & Dual Space Entry',
    header: 'Historical Context & Content Continuity',
    body: 'Afriata operates under rigorous scholarly and socio-educational protocols. Review the ethical research framework and data provenance below, then choose your curated entry destination.',
    artTheme: 'economy',
    regionFocus: 'Scholarly Integrity & Transatlantic Synthesis',
    primaryTone: '#5c7f73',
    secondaryTone: '#7fa497',
    fullscreenBackdrop: 'from-stone-50 via-parchment-muted to-stone-200/70 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    cardBg: 'bg-parchment/95 dark:bg-zinc-900/95',
    cardBorder: 'border-stone-200 dark:border-zinc-800',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-stone-100 dark:bg-zinc-800',
    accentBadgeBorder: 'border-stone-200 dark:border-zinc-700',
    accentBadgeText: 'text-stone-800 dark:text-zinc-200',
    actionBtnBg: 'bg-stone-800 dark:bg-zinc-700',
    actionBtnBorder: 'border-stone-900 dark:border-zinc-600',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-stone-900 dark:hover:bg-zinc-600 shadow-sm'
  }
];

interface TopicCtaDef {
  id: CanonicalNavTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
  microMetrics: string;
  cardBg: string;
  cardBorder: string;
  cardHoverBorder: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  iconBg: string;
  iconColor: string;
  titleHover: string;
}

const TOPIC_CTAS: TopicCtaDef[] = [
  {
    id: 'explore',
    title: 'Explore',
    subtitle: '54 Sovereign Nations, 8 Thematic Pillars & Blocs',
    icon: Compass,
    tag: '54 Nations',
    microMetrics: '54 Countries • 8 Pillars • 1.4B Pop',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/40 shadow-xs',
    cardBorder: 'border-emerald-200 dark:border-emerald-800/70',
    cardHoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800/70',
    badgeText: 'text-emerald-800 dark:text-emerald-200',
    iconBg: 'bg-emerald-100 dark:bg-emerald-950/80',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    titleHover: 'group-hover:text-emerald-900 dark:group-hover:text-emerald-300'
  },
  {
    id: 'slave-trade',
    title: 'History',
    subtitle: 'Atlantic Slave Trade Archive & Ethnic Tree',
    icon: TreeDeciduous,
    tag: 'TAST & Genetics',
    microMetrics: '36k+ Voyages • Ancestral Trees',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-rose-50/40 dark:hover:bg-rose-950/40 shadow-xs',
    cardBorder: 'border-rose-200 dark:border-rose-800/70',
    cardHoverBorder: 'hover:border-rose-400 dark:hover:border-rose-600',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/70',
    badgeBorder: 'border-rose-200 dark:border-rose-800/70',
    badgeText: 'text-rose-800 dark:text-rose-200',
    iconBg: 'bg-rose-100 dark:bg-rose-950/80',
    iconColor: 'text-rose-700 dark:text-rose-300',
    titleHover: 'group-hover:text-rose-900 dark:group-hover:text-rose-300'
  },
  {
    id: 'research-directory',
    title: 'Reports',
    subtitle: 'Curated Syntheses & Reparatory Jurisprudence',
    icon: BookOpen,
    tag: 'Academic',
    microMetrics: 'Research Syntheses • AU Agenda 2063',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 shadow-xs',
    cardBorder: 'border-indigo-200 dark:border-indigo-800/70',
    cardHoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/70',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800/70',
    badgeText: 'text-indigo-800 dark:text-indigo-200',
    iconBg: 'bg-indigo-100 dark:bg-indigo-950/80',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
    titleHover: 'group-hover:text-indigo-900 dark:group-hover:text-indigo-300'
  },
  {
    id: 'regions',
    title: 'Regions',
    subtitle: '5 UN Macro-Regions & Living Mother Tongues',
    icon: Globe2,
    tag: '5 Ecosystems',
    microMetrics: '5 UN Zones • 2,000+ Tongues',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-amber-50/40 dark:hover:bg-amber-950/40 shadow-xs',
    cardBorder: 'border-amber-200 dark:border-amber-800/70',
    cardHoverBorder: 'hover:border-amber-400 dark:hover:border-amber-600',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    badgeBorder: 'border-amber-200 dark:border-amber-800/70',
    badgeText: 'text-amber-800 dark:text-amber-200',
    iconBg: 'bg-amber-100 dark:bg-amber-950/80',
    iconColor: 'text-amber-700 dark:text-amber-300',
    titleHover: 'group-hover:text-amber-900 dark:group-hover:text-amber-300'
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Multilateral Indicators & Cartographic Trends',
    icon: BarChart3,
    tag: 'Live Feeds',
    microMetrics: 'WB, IMF & UNESCO Feeds',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 shadow-xs',
    cardBorder: 'border-blue-200 dark:border-blue-800/70',
    cardHoverBorder: 'hover:border-blue-400 dark:hover:border-blue-600',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/70',
    badgeBorder: 'border-blue-200 dark:border-blue-800/70',
    badgeText: 'text-blue-800 dark:text-blue-200',
    iconBg: 'bg-blue-100 dark:bg-blue-950/80',
    iconColor: 'text-blue-700 dark:text-blue-300',
    titleHover: 'group-hover:text-blue-900 dark:group-hover:text-blue-300'
  }
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onNavigate
}) => {
  const { t, language } = useTranslation();
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [isMethodologyOpen, setIsMethodologyOpen] = useState<boolean>(false);
  const [showDualEntryPanels, setShowDualEntryPanels] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState<string | undefined>(undefined);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState<boolean>(false);

  const [, setTranslationsVersion] = useState<number>(0);

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeOnboardingTranslations(() => setTranslationsVersion(v => v + 1));
    void ensureOnboardingTranslationsLoaded();
    return unsub;
  }, [isOpen]);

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
      if (e.isComposing || e.keyCode === 229) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return;
      }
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
      label="Afriata Onboarding Experience"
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
                  • Data Atlas
                </span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-2xs text-stone-600 dark:text-zinc-400 font-normal">
                <span className="hidden sm:inline">{t('onboarding.curated_orientation', 'Curated Orientation')}</span>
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
              title="Keyboard navigation shortcuts (← / → / Esc)"
              aria-label="Keyboard navigation shortcuts"
            >
              <Keyboard className="w-3.5 h-3.5 text-stone-600 dark:text-zinc-300" />
              <span className="hidden md:inline text-2xs font-mono">Shortcuts</span>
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
              title={isSpeaking ? 'Mute narrator voice' : 'Listen with natural African female narrator'}
              aria-label="Toggle voice narration"
            >
              {isSpeaking ? (
                <>
                  <div className="flex items-end gap-0.5 h-3.5 w-4">
                    <span className="w-1 bg-amber-600 dark:bg-amber-400 rounded-full motion-safe:animate-bounce [animation-delay:-0.3s] h-full" />
                    <span className="w-1 bg-amber-500 dark:bg-amber-300 rounded-full motion-safe:animate-bounce [animation-delay:-0.15s] h-2/3" />
                    <span className="w-1 bg-amber-700 dark:bg-amber-500 rounded-full motion-safe:animate-bounce h-full" />
                  </div>
                  <span className="hidden sm:inline font-medium text-amber-900 dark:text-amber-200">Narrating</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Audio</span>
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
              title="Close & Enter Data Atlas"
              aria-label="Close onboarding and enter default app"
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
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">→</kbd> Next Screen</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">←</kbd> Previous Screen</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">Esc</kbd> Exit to Atlas</span>
                <span><kbd className="px-1.5 py-0.5 bg-stone-100 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 rounded text-amber-800 dark:text-amber-300 font-semibold">Swipe</kbd> Mobile gesture</span>
              </div>
              <button 
                onClick={() => setShowKeyboardShortcuts(false)}
                className="text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200 text-xs cursor-pointer"
              >
                Close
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
                          Curated Exploratory Gateways
                        </h2>
                      </div>
                      <span className="text-xs text-stone-500 dark:text-zinc-400 font-normal hidden sm:inline">
                        Tap any topic gateway to navigate directly to its dedicated page
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {TOPIC_CTAS.map((topic) => {
                        const Icon = topic.icon;
                        return (
                          <button
                            key={topic.id}
                            onClick={() => handleChooseDestination(topic.id)}
                            className={`text-left p-3.5 rounded-2xl border ${topic.cardBorder} ${topic.cardHoverBorder} ${topic.cardBg} transition-all duration-200 cursor-pointer group flex flex-col justify-between gap-2`}
                          >
                            <div className="flex items-start justify-between w-full">
                              <div className={`p-2 rounded-xl ${topic.iconBg}`}>
                                <Icon className={`w-4 h-4 ${topic.iconColor}`} />
                              </div>
                              <span className={`text-3xs uppercase font-medium tracking-wider px-2 py-0.5 rounded-lg border ${topic.badgeBg} ${topic.badgeBorder} ${topic.badgeText}`}>
                                {topic.tag}
                              </span>
                            </div>
                            <div>
                              <h3 className={`font-serif font-bold text-sm text-stone-900 dark:text-zinc-50 flex items-center justify-between ${topic.titleHover} transition-colors`}>
                                <span>{topic.title}</span>
                                <ChevronRight className="w-4 h-4 text-stone-400 dark:text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                              </h3>
                              <p className="text-2xs text-stone-600 dark:text-zinc-300 leading-snug mt-0.5 font-normal">
                                {topic.subtitle}
                              </p>
                              <div className="mt-1.5 pt-1.5 border-t border-stone-100 dark:border-zinc-800 flex items-center gap-1.5 text-3xs font-mono text-stone-500 dark:text-zinc-400">
                                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                                <span>{topic.microMetrics}</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}

                      {/* Master Continental Dashboard Entry Card */}
                      <button
                        onClick={() => handleChooseDestination('overview')}
                        className="text-left p-3.5 rounded-2xl border border-dashed border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-900/90 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/40 hover:border-emerald-500 transition-all duration-200 cursor-pointer group flex flex-col justify-between gap-2 shadow-xs"
                      >
                        <div className="flex items-start justify-between w-full">
                          <div className="p-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
                            <AfricaUnLogo size={22} interactive={false} />
                          </div>
                          <span className="text-3xs uppercase font-medium tracking-wider px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 font-semibold">
                            Core Atlas
                          </span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-zinc-50 flex items-center justify-between group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                            <span>Complete Overview</span>
                            <ChevronRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                          </h3>
                          <p className="text-2xs text-stone-600 dark:text-zinc-300 leading-snug mt-0.5 font-normal">
                            Master Continental Dashboard, Map, Weather & Indicators
                          </p>
                          <div className="mt-1.5 pt-1.5 border-t border-stone-100 dark:border-zinc-800 flex items-center gap-1.5 text-3xs font-mono text-emerald-700 dark:text-emerald-300">
                            <span className="w-1 h-1 rounded-full bg-emerald-500" />
                            <span>54 Flags • Real-time Data Feeds</span>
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
                  <div className="relative z-10 w-full space-y-4">
                    {!showDualEntryPanels ? (
                      <div className="space-y-4">
                        <div className="p-4 sm:p-5 rounded-2xl bg-stone-50/90 dark:bg-zinc-900/90 border border-stone-200 dark:border-zinc-800 text-sm text-stone-700 dark:text-zinc-300 leading-relaxed shadow-xs">
                          {/* Main Title & Status */}
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold font-serif text-base">
                              <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                              <span>Academic Protocol, Provenance &amp; Institutional Independence</span>
                            </div>
                            <span className="text-2xs font-mono font-bold text-amber-900 dark:text-amber-300">
                              Open-Access Scholarly Standard
                            </span>
                          </div>

                          {/* Foundational Framing Callout */}
                          <p className="font-medium text-stone-900 dark:text-zinc-100 text-xs sm:text-sm md:text-[14.5px] border-l-4 border-amber-600 pl-4 sm:pl-5 pr-4 py-3 sm:py-3.5 bg-amber-50/80 dark:bg-amber-950/50 rounded-r-2xl mb-5 leading-relaxed sm:leading-loose shadow-2xs">
                            Afriata is an independent, open-access digital humanities portal dedicated to historical documentation, demographic cartography, and macroeconomic analysis across the African continent and transatlantic diaspora.
                          </p>

                          {/* 4 Structured Academic Protocol Pillars */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 pt-1">
                            {/* Pillar 1: Institutional Non-Affiliation */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <Building2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                                  <strong className="text-amber-950 dark:text-amber-200 text-xs font-bold font-serif">
                                    Institutional Independence:
                                  </strong>
                                </div>
                                <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                                  Afriata is an independent platform and is <strong>not affiliated with, sponsored by, or an official organ</strong> of the United Nations (UN), African Union (AU), World Bank, AfDB, or national governments. Standard taxonomies (UN Geoscheme, AU RECs) are applied solely for analytical standardization.
                                </p>
                              </div>
                            </div>

                            {/* Pillar 2: Authorship & Researcher Autonomy */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <GraduationCap className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                                  <strong className="text-emerald-950 dark:text-emerald-200 text-xs font-bold font-serif">
                                    Scholarly Authorship & Autonomy:
                                  </strong>
                                </div>
                                <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                                  All indexed academic treatises, peer-reviewed monographs, and historical datasets belong exclusively to their respective authors and journals. <strong>Inclusion does not imply that cited scholars endorse or are associated with Afriata</strong> unless formal bilateral affiliation is explicitly documented.
                                </p>
                              </div>
                            </div>

                            {/* Pillar 3: Source Integrity & Verifiability */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <Database className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-300 shrink-0" />
                                  <strong className="text-indigo-950 dark:text-indigo-200 text-xs font-bold font-serif">
                                    Source Integrity & Verifiability:
                                  </strong>
                                </div>
                                <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                                  Primary archival voyage records (TAST 36,000+ voyages) and multilateral indicators (WDI, IMF WEO) link directly to source DOIs and open repositories. Raw historical records and manifests are rendered <strong>without algorithmic alteration or ideological revisionism</strong>.
                                </p>
                              </div>
                            </div>

                            {/* Pillar 4: Ethical Archival Protocol */}
                            <div className="p-4 rounded-xl bg-white dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 shadow-xs flex flex-col justify-between">
                              <div>
                                <div className="flex items-center gap-1.5 mb-2">
                                  <Scale className="w-3.5 h-3.5 text-stone-700 dark:text-zinc-300 shrink-0" />
                                  <strong className="text-stone-950 dark:text-zinc-100 text-xs font-bold font-serif">
                                    Sensitive Archival Ethics:
                                  </strong>
                                </div>
                                <p className="text-2xs text-stone-600 dark:text-zinc-300 font-normal leading-relaxed">
                                  All transatlantic demographic records, captivity manifests, and ethnolinguistic classifications adhere to international digital humanities ethics (UNESCO Slave Route Project), treating sensitive human records with scholarly rigor, dignity, and cultural respect.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Toggleable Scholarly Methodology & Errata Framework */}
                          <div className="mt-3 pt-3 border-t border-stone-200 dark:border-zinc-800">
                            <button
                              type="button"
                              onClick={() => setIsMethodologyOpen(!isMethodologyOpen)}
                              className="text-xs text-stone-700 dark:text-zinc-200 hover:text-amber-900 dark:hover:text-amber-200 flex items-center justify-between w-full font-medium transition-colors cursor-pointer bg-white/70 dark:bg-zinc-950/70 hover:bg-white dark:hover:bg-zinc-950 p-2 rounded-xl border border-stone-200/80 dark:border-zinc-800"
                            >
                              <div className="flex items-center gap-2">
                                <FileText className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                                <span className="font-semibold text-stone-800 dark:text-zinc-100">
                                  {isMethodologyOpen ? 'Hide Scholarly Citation & Methodology Framework' : 'View Full Scholarly Citation, Methodology & Errata Protocol'}
                                </span>
                              </div>
                              <span className="text-2xs text-amber-800 dark:text-amber-300 font-mono underline">
                                {isMethodologyOpen ? 'Collapse' : 'Expand Details'}
                              </span>
                            </button>

                            {isMethodologyOpen && (
                              <m.div 
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-2.5 p-3.5 rounded-xl bg-white dark:bg-zinc-950 border border-stone-200 dark:border-zinc-800 text-xs text-stone-700 dark:text-zinc-300 space-y-2.5 shadow-xs"
                              >
                                <div className="font-semibold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                                  <Layers className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                  <span>Primary Academic Sources & Data Providers:</span>
                                </div>
                                <ul className="space-y-1 text-2xs text-stone-600 dark:text-zinc-300 pl-2">
                                  <li className="list-disc ml-3">
                                    <strong>Trans-Atlantic Slave Trade Database (TAST)</strong>: Emory University, Harvard Hutchins Center, and W.E.B. Du Bois Institute (36,000+ documented voyages; Eltis et al. methodology).
                                  </li>
                                  <li className="list-disc ml-3">
                                    <strong>Multilateral Macroeconomic Indicators</strong>: World Bank World Development Indicators (WDI), IMF World Economic Outlook, UN DESA Population Division & UNESCO Institute for Statistics.
                                  </li>
                                  <li className="list-disc ml-3">
                                    <strong>Regional Integration & Trade</strong>: AfCFTA Secretariat, African Union Commission Agenda 2063 frameworks, and regional power pool synchronizations (SAPP, WAPP, EAPP).
                                  </li>
                                </ul>

                                <div className="pt-2 border-t border-stone-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-3xs text-stone-500 dark:text-zinc-400">
                                  <span><strong>Citation Standard:</strong> APA 7th / Chicago 17th / BibTeX formats available in all export modules.</span>
                                  <span><strong>Peer Errata Policy:</strong> Corrections welcomed via open research repository audit.</span>
                                </div>
                              </m.div>
                            )}
                          </div>
                        </div>

                        {/* Primary Action Button */}
                        <button
                          onClick={() => setShowDualEntryPanels(true)}
                          className="w-full py-3.5 px-6 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-800/40 shadow-sm active:scale-[0.99]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-white" />
                          <span>I Understand & Enter Space</span>
                        </button>
                      </div>
                    ) : (
                      /* State 2: Dual Entry Panels */
                      <m.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', damping: 24, stiffness: 280 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            <h2 className="font-serif font-bold text-sm sm:text-base text-stone-900 dark:text-zinc-50">
                              Select Your Curated Entry Space
                            </h2>
                          </div>
                          <button
                            onClick={() => setShowDualEntryPanels(false)}
                            className="text-xs text-stone-500 dark:text-zinc-400 hover:text-stone-800 dark:hover:text-zinc-200 underline cursor-pointer"
                          >
                            ← Review Academic Protocol
                          </button>
                        </div>

                        {/* Dual Interactive Panels */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                          {/* OPTION 1: ETHNIC TREE EXPLORER */}
                          <div
                            onClick={() => handleChooseDestination('ethnic-tree')}
                            className="group relative p-5 rounded-3xl bg-white dark:bg-zinc-900/95 border border-amber-200 dark:border-amber-800/70 hover:border-amber-400 dark:hover:border-amber-600 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
                                    <TreeDeciduous className="w-5 h-5 text-amber-700 dark:text-amber-300" />
                                  </div>
                                  <div>
                                    <span className="text-2xs uppercase font-semibold tracking-widest text-amber-700 dark:text-amber-300 block">
                                      Option 1 • Atlantic Lineages
                                    </span>
                                    <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-zinc-50 group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
                                      Ethnic Tree Explorer
                                    </h3>
                                  </div>
                                </div>
                                <span className="text-2xs uppercase font-mono font-semibold tracking-wider text-amber-800 dark:text-amber-200 shrink-0">
                                  TAST · Lineages
                                </span>
                              </div>

                              <div className="relative w-full h-44 sm:h-48 md:h-52 rounded-2xl overflow-hidden bg-stone-100 dark:bg-zinc-800 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center mb-3">
                                <img 
                                  src={resolveAssetPath('/afriata-ethnic-tree.svg')} 
                                  alt="Ethnic Tree of Life Vector Diagram" 
                                  width={640}
                                  height={360}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                                  onError={(e) => {
                                    e.currentTarget.classList.add('hidden');
                                  }}
                                />
                                <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-stone-800 dark:text-zinc-100 border border-stone-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1.5 shadow-sm backdrop-blur-md">
                                  <Maximize2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                  <span className="font-semibold text-stone-900 dark:text-zinc-50">Ethnolinguistic Tree</span>
                                  <span className="text-stone-500 dark:text-zinc-400">| 36K+ Voyages</span>
                                </div>
                              </div>

                              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 space-y-1">
                                <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 text-xs font-semibold uppercase tracking-wider">
                                  <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                  <span>Ancestral Homeland & Genetic Blueprint</span>
                                </div>
                                <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed font-normal">
                                  Immerse in the Transatlantic Ethnic Tree of Life — indexing 36,000+ historical slave trade voyages, ancestral homelands, linguistic branches, and molecular genetic blueprints connecting the Atlantic Diaspora across continents.
                                </p>
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleChooseDestination('ethnic-tree');
                              }}
                              className="w-full py-3 px-5 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-800/40 shadow-sm"
                            >
                              <span>Launch Ethnic Tree Explorer</span>
                              <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                            </button>
                          </div>

                          {/* OPTION 2: DIGITAL DATA ATLAS */}
                          <div
                            onClick={() => handleChooseDestination('overview')}
                            className="group relative p-5 rounded-3xl bg-white dark:bg-zinc-900/95 border border-emerald-200 dark:border-emerald-800/70 hover:border-emerald-400 dark:hover:border-emerald-600 shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2.5">
                                  <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
                                    <Database className="w-5 h-5 text-emerald-700 dark:text-emerald-300" />
                                  </div>
                                  <div>
                                    <span className="text-2xs uppercase font-semibold tracking-widest text-emerald-700 dark:text-emerald-300 block">
                                      Option 2 • Continental Intelligence
                                    </span>
                                    <h3 className="font-serif font-bold text-lg sm:text-xl text-stone-900 dark:text-zinc-50 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                                      Digital Data Atlas
                                    </h3>
                                  </div>
                                </div>
                                <span className="text-2xs uppercase font-mono font-semibold tracking-wider text-emerald-800 dark:text-emerald-200 shrink-0">
                                  Overview · GIS
                                </span>
                              </div>

                              <div className="relative w-full h-44 sm:h-48 md:h-52 rounded-2xl overflow-hidden bg-stone-100 dark:bg-zinc-800 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center mb-3">
                                <img 
                                  src={resolveAssetPath('/hero-preview.webp')} 
                                  alt="Digital Data Atlas Continental Overview Screenshot" 
                                  width={640}
                                  height={360}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover object-center group-hover:scale-103 transition-transform duration-500"
                                  onError={(e) => {
                                    e.currentTarget.classList.add('hidden');
                                  }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <AfricaUnLogo size={70} interactive={false} glow={false} />
                                </div>
                                <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-stone-800 dark:text-zinc-100 border border-stone-200 dark:border-zinc-700 text-xs font-medium flex items-center gap-1.5 shadow-sm backdrop-blur-md">
                                  <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  <span className="font-semibold text-stone-900 dark:text-zinc-50">54 Nations GIS</span>
                                  <span className="text-stone-500 dark:text-zinc-400">| 2015–2024 Snapshot</span>
                                </div>
                              </div>

                              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-zinc-950/90 border border-stone-200 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 space-y-1">
                                <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-xs font-semibold uppercase tracking-wider">
                                  <BarChart3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                  <span>Multilateral Indicators & AfCFTA Corridor</span>
                                </div>
                                <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed font-normal">
                                  Explore curated 2015–2024 multilateral indicator snapshots with per-value status flags, 54 sovereign country dossiers across 8 thematic pillars, $3.4T AfCFTA trade corridors, and AU Agenda 2063 benchmarks.
                                </p>
                              </div>
                            </div>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleChooseDestination('overview');
                              }}
                              className="w-full py-3 px-5 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-emerald-800/40 shadow-sm"
                            >
                              <span>Launch Digital Data Atlas</span>
                              <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </m.div>
                    )}
                  </div>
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
              const stepTitles = ['Heritage', 'Realities', 'Horizon', 'Entry'];
              return (
                <button
                  type="button"
                  key={screen.id}
                  onClick={() => handleJumpToStep(idx)}
                  className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full cursor-pointer group"
                  aria-label={`Jump to step ${idx + 1}: ${stepTitles[idx]}`}
                  title={`Step ${idx + 1}: ${stepTitles[idx]}`}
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
                onClick={handlePrev}
                className="px-3.5 py-2 rounded-xl border border-stone-200 dark:border-zinc-700 bg-stone-100 dark:bg-zinc-800 text-stone-700 dark:text-zinc-200 hover:bg-stone-200 dark:hover:bg-zinc-700 hover:text-stone-900 dark:hover:text-white text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            )}

            {currentStepIndex < ONBOARDING_SCREENS.length - 1 ? (
              <button
                onClick={handleNext}
                className={`px-5 py-2 rounded-xl ${activeScreen.actionBtnBg} ${activeScreen.actionBtnHover} ${activeScreen.actionBtnText} text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${activeScreen.actionBtnBorder}`}
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !showDualEntryPanels ? (
              <button
                onClick={() => setShowDualEntryPanels(true)}
                className={`px-5 py-2 rounded-xl ${activeScreen.actionBtnBg} ${activeScreen.actionBtnHover} ${activeScreen.actionBtnText} text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${activeScreen.actionBtnBorder}`}
              >
                <span>Enter Space</span>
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
