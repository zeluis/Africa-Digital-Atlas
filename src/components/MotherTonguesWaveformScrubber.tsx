import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocaleNamespace } from '../i18n/LanguageContext';
import { m, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  Sparkles, 
  Languages, 
  Info,
  Radio,
  Sliders,
  Globe2,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { 
  AFRICAN_MOTHER_TONGUES, 
  MotherTongueEntry, 
  MotherTongueSyllable, 
  playMotherTongueAudio,
  useMotherTonguesAudioLoaded
} from '../data/motherTonguesAudioData';
import { AFRIATA_SPEECH_STOP_EVENT } from '../data/topBarGreetings';
import { STATIC_AFRICAN_AUDIO_CLIPS, useStaticAudioClipsLoaded } from '../data/staticAfricanAudioClips';
import {
  speakAcademicNarration,
  stopAfriataSpeech
} from '../utils/afriataVoiceEngine';
import { AtlasTabList } from './common/AtlasTabList';
import { useAnimationActive } from '../hooks/useAnimationActive';

interface MotherTonguesWaveformScrubberProps {
  initialLanguageId?: string;
  className?: string;
  onSelectLanguage?: (langId: string) => void;
}

export const MotherTonguesWaveformScrubber: React.FC<MotherTonguesWaveformScrubberProps> = ({
  initialLanguageId = 'yoruba',
  className = '',
  onSelectLanguage
}) => {
  const ed = useLocaleNamespace('editorial');
  const tonguesLoaded = useMotherTonguesAudioLoaded();
  useStaticAudioClipsLoaded();
  const [selectedLangId, setSelectedLangId] = useState<string>(initialLanguageId);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isPlayingProverb, setIsPlayingProverb] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0); // 0.0 to 1.0
  const [isScrubbing, setIsScrubbing] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0); // 0.5, 0.75, 1.0
  const [hoveredFraction, setHoveredFraction] = useState<number | null>(null);

  const activeEntry: MotherTongueEntry | undefined = AFRICAN_MOTHER_TONGUES[selectedLangId] || AFRICAN_MOTHER_TONGUES.yoruba;
  const activeClipSpec = activeEntry ? STATIC_AFRICAN_AUDIO_CLIPS[activeEntry.audioClipId] : undefined;
  const duration = activeEntry?.durationSeconds || 3.0;
  const waveform = activeEntry?.waveformProfile || Array.from({ length: 48 }, (_, i) => 0.2 + 0.6 * Math.sin(i * 0.25));

  const animFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const startProgressRef = useRef<number>(0);
  const waveformContainerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isStartingRef = useRef<boolean>(false);

  // Play a quick resonant micro-chime on scrub
  const playScrubMicroChime = useCallback((fraction: number) => {
    try {
      const AudioContextClass =
        window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const now = ctx.currentTime;
      const harmonics = activeEntry?.tonalHarmonics || [440, 554, 659];
      const harmonicIndex = Math.min(harmonics.length - 1, Math.floor(fraction * harmonics.length));
      const freq = harmonics[harmonicIndex];

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Ignore user gesture restrictions
    }
  }, [activeEntry]);

  // Clean speech synthesis & animation loop
  const cancelAnimation = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    cancelAnimation();
    stopAfriataSpeech();
    setIsPlaying(false);
    setIsPlayingProverb(false);
  }, [cancelAnimation]);

  const handleStartPlay = useCallback((fromFraction = progress >= 0.98 ? 0 : progress) => {
    cancelAnimation();
    setIsPlayingProverb(false);
    setIsPlaying(true);
    setProgress(fromFraction);
    startProgressRef.current = fromFraction;
    startTimeRef.current = performance.now();
    let realAudioDriving = false;

    // Route speech synchronously through static African audio pack or OS native voice engine
    isStartingRef.current = true;
    try {
      speakAcademicNarration({
        text: activeEntry.greetingText,
        audioClipId: activeEntry.audioClipId,
        langTag: activeEntry.bcp47Tag,
        playChime: false,
        rate: playbackSpeed,
        pitch: 1.05,
        startFraction: fromFraction,
        onProgress: (frac) => {
          realAudioDriving = true;
          cancelAnimation();
          setProgress(frac);
        },
        onEnd: () => {
          cancelAnimation();
          setIsPlaying(false);
          setProgress(1.0);
        },
        onError: () => {
          cancelAnimation();
          setIsPlaying(false);
        },
      });
    } finally {
      isStartingRef.current = false;
    }

    // Play complementary acoustic chord without cancelling the active utterance
    if (fromFraction < 0.1) {
      playMotherTongueAudio(activeEntry, { skipSpeech: true });
    }

    // Fallback animation progress loop when OS speechSynthesis (which lacks currentTime) is running
    const totalDurationMs = (duration * 1000) / playbackSpeed;

    const step = (timestamp: number) => {
      if (realAudioDriving) {
        animFrameRef.current = null;
        return;
      }
      const elapsed = timestamp - startTimeRef.current;
      const currentFrac = Math.min(1.0, fromFraction + elapsed / totalDurationMs);
      setProgress(currentFrac);

      if (currentFrac < 1.0) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsPlaying(false);
        setProgress(1.0);
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, [activeEntry, cancelAnimation, duration, playbackSpeed, progress]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      handleStartPlay();
    }
  };

  const handleReset = () => {
    stopAudio();
    setProgress(0);
  };

  const clientXFraction = (clientX: number, rect: DOMRect) => {
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  // Scrubber mouse/touch drag handlers
  const handleScrubMove = useCallback((clientX: number) => {
    if (!waveformContainerRef.current) return;
    const rect = waveformContainerRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const frac = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setProgress(frac);
    playScrubMicroChime(frac);
  }, [playScrubMicroChime]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsScrubbing(true);
    if (isPlaying) stopAudio();
    handleScrubMove(e.clientX);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isScrubbing) {
      handleScrubMove(e.clientX);
    } else if (waveformContainerRef.current) {
      const rect = waveformContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      setHoveredFraction(clientXFraction(e.clientX, rect));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isScrubbing) {
      setIsScrubbing(false);
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    }
  };

  const handleWaveformKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let nextFraction: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextFraction = Math.min(1, progress + 0.05);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextFraction = Math.max(0, progress - 0.05);
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextFraction = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextFraction = 1;
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleTogglePlay();
      return;
    }

    if (nextFraction !== null) {
      if (isPlaying) stopAudio();
      setProgress(nextFraction);
      playScrubMicroChime(nextFraction);
    }
  };

  // Syllable jump
  const handleJumpToSyllable = (syllable: MotherTongueSyllable) => {
    stopAudio();
    setProgress(syllable.startFraction);
    playScrubMicroChime(syllable.startFraction);
    handleStartPlay(syllable.startFraction);
  };

  // Change language
  const handleSelectLanguage = (langId: string) => {
    stopAudio();
    setSelectedLangId(langId);
    setProgress(0);
    onSelectLanguage?.(langId);
  };

  // Toggle extended-tier indigenous proverb audio
  const handleToggleProverbAudio = () => {
    if (!activeEntry.proverbAudioClipId) return;
    if (isPlayingProverb) {
      stopAudio();
      return;
    }
    cancelAnimation();
    setIsPlaying(false);
    isStartingRef.current = true;
    setIsPlayingProverb(true);
    try {
      speakAcademicNarration({
        text: activeEntry.proverbText,
        audioClipId: activeEntry.proverbAudioClipId,
        langTag: activeEntry.bcp47Tag,
        playChime: false,
        rate: playbackSpeed,
        pitch: 1.02,
        onEnd: () => {
          setIsPlayingProverb(false);
        },
        onError: () => {
          setIsPlayingProverb(false);
        },
      });
    } finally {
      isStartingRef.current = false;
    }
  };

  const prevInitialLangRef = useRef<string | undefined>(initialLanguageId);

  useEffect(() => {
    if (initialLanguageId && AFRICAN_MOTHER_TONGUES[initialLanguageId]) {
      if (prevInitialLangRef.current !== initialLanguageId) {
        stopAudio();
        prevInitialLangRef.current = initialLanguageId;
      }
      setSelectedLangId(initialLanguageId);
      setProgress(0);
    }
  }, [initialLanguageId, tonguesLoaded, stopAudio]);

  const { isDocumentHidden } = useAnimationActive(waveformContainerRef, {
    enabled: isPlaying || isPlayingProverb,
  });

  useEffect(() => {
    if (isDocumentHidden) {
      stopAudio();
    }
  }, [isDocumentHidden, stopAudio]);

  useEffect(() => {
    const handleGlobalStop = () => {
      if (isStartingRef.current) return;
      cancelAnimation();
      setIsPlaying(false);
      setIsPlayingProverb(false);
    };
    window.addEventListener(AFRIATA_SPEECH_STOP_EVENT, handleGlobalStop);
    return () => {
      window.removeEventListener(AFRIATA_SPEECH_STOP_EVENT, handleGlobalStop);
      stopAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [cancelAnimation, stopAudio]);

  if (!activeEntry) {
    return (
      <div
        aria-busy="true"
        className={`rounded-3xl border border-emerald-500/30 bg-white dark:bg-zinc-950 p-6 sm:p-7 shadow-xl min-h-[260px] flex items-center justify-center ${className}`}
      >
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          {ed('mtws.loading')}
        </p>
      </div>
    );
  }

  // Current active syllable
  const currentSyllable = activeEntry.syllables?.find(
    s => progress >= s.startFraction && progress <= s.endFraction
  ) || activeEntry.syllables?.[activeEntry.syllables.length - 1];

  const currentTime = (progress * duration).toFixed(1);
  const totalTime = duration.toFixed(1);

  return (
    <div className={`rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/50 dark:from-emerald-950/40 dark:via-zinc-950 dark:to-zinc-900/60 p-5 sm:p-7 shadow-xl backdrop-blur-md space-y-6 ${className}`}>
      {/* Header with Title and Language Family Tag */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-200/60 dark:border-emerald-900/40 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 font-mono text-2xs font-bold tracking-wide">
              <Radio className="w-3.5 h-3.5 text-emerald-600" />
              {ed('mtws.eyebrow')}
            </span>
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {activeEntry.provenanceBadge || activeClipSpec?.provenanceBadge || activeClipSpec?.engineLabel || ed('mtws.proxy_default')} {ed('mtws.engine_suffix')}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-display text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            {ed('mtws.title')}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            {ed('mtws.subtitle')}
          </p>
        </div>

        {/* Playback speed controls */}
        <div className="flex items-center gap-2 self-start sm:self-center bg-white/80 dark:bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs">
          <span className="text-3xs font-mono text-zinc-500 uppercase px-2 font-bold">{ed('mtws.speed')}</span>
          {[0.5, 0.75, 1.0].map(speed => (
            <button
              key={speed}
              type="button"
              onClick={() => {
                setPlaybackSpeed(speed);
                if (isPlaying) {
                  handleStartPlay(progress);
                }
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                playbackSpeed === speed
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-300'
              }`}
            >
              {speed}×
            </button>
          ))}
        </div>
      </div>

      {/* Mother Tongue Selector Tabs */}
      <AtlasTabList
        ariaLabel={ed('mtws.select_aria')}
        value={selectedLangId}
        onChange={handleSelectLanguage}
        className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
        items={Object.values(AFRICAN_MOTHER_TONGUES).map(lang => ({
          id: lang.id,
          label: lang.language,
          badge: lang.autonym,
        }))}
        getTabClassName={(_item, isSelected) =>
          `px-3 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isSelected
              ? 'bg-emerald-700 text-white border-emerald-600 shadow-md shadow-emerald-700/20 scale-[1.02]'
              : 'bg-white/80 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-300 dark:hover:border-emerald-700'
          }`
        }
        renderItem={({ item, isActive: isSelected }) => (
          <>
            <span className="font-bold">{item.label}</span>
            <span className={`text-3xs font-mono px-1.5 py-0.5 rounded-md ${
              isSelected ? 'bg-emerald-800 text-emerald-100' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
            }`}>
              {item.badge}
            </span>
          </>
        )}
      />

      {/* Active Language Greeting Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white/90 dark:bg-zinc-900/90 rounded-2xl p-4 sm:p-5 border border-emerald-500/20 shadow-xs">
        <div className="md:col-span-2 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
              {activeEntry.family}
            </span>
            <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
            <span className="text-zinc-700 dark:text-zinc-400 font-medium">
              {activeEntry.country}
            </span>
            <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">•</span>
            <span className="text-zinc-600 dark:text-zinc-400">
              {ed('mtws.bcp47', { tag: activeEntry.bcp47Tag })}
            </span>
          </div>

          <div className="flex items-baseline gap-3 pt-1">
            <h3 className="text-2xl sm:text-3xl font-serif font-black text-zinc-950 dark:text-white tracking-tight">
              "{activeEntry.greetingText}"
            </h3>
            <span className="font-mono text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              {activeEntry.greetingPhonetic}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 italic font-medium">
            {ed('mtws.meaning', { meaning: activeEntry.greetingMeaning })}
          </p>

          {(activeEntry.isProxy || activeClipSpec?.isProxy) && (activeEntry.proxyNote || activeClipSpec?.proxyNote) && (
            <p className="text-2xs text-amber-800 dark:text-amber-300 font-medium flex items-start gap-1.5 pt-1">
              <Info className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>{ed('mtws.proxy_disclosure')}</strong> {activeEntry.proxyNote || activeClipSpec?.proxyNote}
              </span>
            </p>
          )}
        </div>

        {/* Ancestral Proverb Capsule */}
        <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 flex flex-col justify-between text-xs gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-3xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-amber-600" />
              {ed('mtws.proverb')}
            </span>
            {activeEntry.proverbAudioClipId && (
              <button
                type="button"
                onClick={handleToggleProverbAudio}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-3xs font-mono font-bold transition-colors cursor-pointer ${
                  isPlayingProverb
                    ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                    : 'bg-amber-200/70 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 hover:bg-amber-300/80 dark:hover:bg-amber-800/80'
                }`}
                aria-label={isPlayingProverb ? ed('mtws.stop_proverb_aria', { lang: activeEntry.language }) : ed('mtws.listen_proverb_aria', { lang: activeEntry.language })}
              >
                {isPlayingProverb ? <Pause className="w-2.5 h-2.5" /> : <Volume2 className="w-2.5 h-2.5" />}
                <span>{isPlayingProverb ? ed('mtws.stop') : ed('mtws.listen')}</span>
              </button>
            )}
          </div>
          <p className="font-serif font-bold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm my-0.5">
            "{activeEntry.proverbText}"
          </p>
          <p className="text-2xs text-zinc-600 dark:text-zinc-400">
            {activeEntry.proverbTranslation}
          </p>
        </div>
      </div>

      {/* Main Interactive Waveform Display & Scrubbing Track */}
      <div className="space-y-3 bg-white/95 dark:bg-zinc-900/95 p-4 sm:p-6 rounded-2xl border border-emerald-500/30 shadow-md">
        <div className="flex items-center justify-between text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="font-bold text-emerald-900 dark:text-emerald-200">
              {ed('mtws.canvas_title')}
            </span>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 hidden sm:inline">
              {ed('mtws.scrub_hint')}
            </span>
          </div>

          {/* Time indicator */}
          <div className="flex items-center gap-1.5 font-bold font-tabular tabular-nums">
            <span className="text-emerald-700 dark:text-emerald-400">{ed('mtws.sec_short', { s: currentTime })}</span>
            <span aria-hidden="true" className="text-zinc-600 dark:text-zinc-400">/</span>
            <span className="text-zinc-600 dark:text-zinc-400">{ed('mtws.sec_short', { s: totalTime })}</span>
          </div>
        </div>

        {/* Waveform Bars Container */}
        <div
          ref={waveformContainerRef}
          role="slider"
          tabIndex={0}
          aria-label={ed('mtws.slider_aria', { lang: activeEntry.language })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuetext={ed('mtws.slider_val', {
            cur: currentTime,
            tot: totalTime,
            morph: currentSyllable ? ed('mtws.morpheme_part', { text: currentSyllable.text }) : '',
          })}
          onKeyDown={handleWaveformKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onMouseLeave={() => setHoveredFraction(null)}
          className="relative h-28 sm:h-32 w-full bg-gradient-to-b from-zinc-50 to-zinc-100/80 dark:from-zinc-950 dark:to-zinc-900 rounded-xl p-3 flex items-center justify-between gap-1 cursor-pointer select-none overflow-hidden border border-zinc-200/90 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          {/* Subtle Graticule Background Grid */}
          <div className="absolute inset-0 pointer-events-none opacity-20 flex flex-col justify-between p-2">
            <div className="border-b border-dashed border-zinc-400 w-full" />
            <div className="border-b border-dashed border-zinc-400 w-full" />
            <div className="border-b border-dashed border-zinc-400 w-full" />
          </div>

          {/* Waveform Bars */}
          {waveform.map((amp, idx) => {
            const barFraction = idx / (waveform.length - 1);
            const isPlayed = barFraction <= progress;
            const isHovered = hoveredFraction !== null && Math.abs(barFraction - hoveredFraction) < 0.03;
            const barHeightPct = Math.max(12, Math.min(100, amp * 100));

            return (
              <div
                key={idx}
                className="flex-1 h-full flex items-center justify-center relative"
              >
                <div
                  className={`w-full rounded-full transition-all duration-100 ${
                    isPlayed
                      ? 'bg-gradient-to-t from-emerald-600 to-teal-400 dark:from-emerald-500 dark:to-teal-300 shadow-xs shadow-emerald-500/30'
                      : isHovered
                      ? 'bg-emerald-300 dark:bg-emerald-800'
                      : 'bg-zinc-200 dark:bg-zinc-800'
                  }`}
                  style={{
                    height: `${barHeightPct}%`,
                    transform: isPlayed ? 'scaleY(1.05)' : 'scaleY(1)'
                  }}
                />
              </div>
            );
          })}

          {/* Floating Playhead Cursor Line with Glow */}
          <div
            className="absolute top-0 bottom-0 pointer-events-none transition-none z-20 flex flex-col items-center"
            style={{ left: `${progress * 100}%`, transform: 'translateX(-50%)' }}
          >
            {/* Top Indicator Handle */}
            <div className="w-3.5 h-3.5 rounded-full bg-emerald-600 dark:bg-emerald-400 border-2 border-white dark:border-zinc-950 shadow-md ring-2 ring-emerald-500/40 -mt-1" />
            <div className="w-0.5 h-full bg-emerald-600 dark:bg-emerald-400 shadow-sm" />
            <div className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
          </div>

          {/* Hover Preview Marker */}
          {hoveredFraction !== null && !isScrubbing && (
            <div
              className="absolute top-0 bottom-0 pointer-events-none z-10 w-px bg-zinc-400 dark:bg-zinc-600 border-dashed"
              style={{ left: `${hoveredFraction * 100}%` }}
            />
          )}
        </div>

        {/* Syllable Segments Pill Row */}
        {activeEntry.syllables && activeEntry.syllables.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-2xs font-mono text-zinc-500">
              <span className="font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                {ed('mtws.syllabic_title')}
              </span>
              <span>{ed('mtws.click_morpheme')}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {activeEntry.syllables.map((syl, i) => {
                const isActive = progress >= syl.startFraction && progress <= syl.endFraction;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleJumpToSyllable(syl)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isActive
                        ? 'bg-emerald-700 text-white border-emerald-600 shadow-md scale-[1.02]'
                        : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm sm:text-base font-serif">
                        {syl.text}
                      </span>
                      {syl.tone && (
                        <span className={`text-4xs font-mono uppercase px-1.5 py-0.2 rounded-md ${
                          isActive
                            ? 'bg-emerald-800 text-emerald-100 font-bold'
                            : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'
                        }`}>
                          {ed('mtws.tone_fmt', { tone: syl.tone })}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-mono mt-0.5 ${isActive ? 'text-emerald-100' : 'text-zinc-600 dark:text-zinc-400'}`}>
                      {syl.phonetic}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Playback Transport Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            {/* Play/Pause Button */}
            <button
              type="button"
              onClick={handleTogglePlay}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-xs ${
                isPlaying
                  ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-amber-700/30'
                  : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-700/30'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? ed('mtws.pause_greeting') : ed('mtws.play_greeting')}</span>
            </button>

            {/* Reset / Replay Button */}
            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              title={ed('mtws.reset_title')}
              aria-label={ed('mtws.reset_title')}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Active Status Badge */}
          <div className="flex items-center gap-2 text-xs font-mono">
            {currentSyllable ? (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                {ed('mtws.active_morpheme', { text: currentSyllable.text, phonetic: currentSyllable.phonetic })}
              </span>
            ) : (
              <span className="text-zinc-400">{ed('mtws.ready')}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
