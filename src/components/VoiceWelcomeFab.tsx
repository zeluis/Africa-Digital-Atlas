import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { AFRIATA_SPEECH_STOP_EVENT } from '../data/topBarGreetings';
import { useDismissibleLayer } from '../hooks/useDismissibleLayer';

type VoiceEngineModule = typeof import('../utils/afriataVoiceEngine');

interface VoiceWelcomeFabProps {
  text: string;
  audioClipId?: string;
  langTag?: string;
  tooltip?: string;
  subtitle?: string;
  variant?: 'fab' | 'navbar' | 'inline';
  languageName?: string;
  ariaLabel?: string;
  className?: string;
}

export const VoiceWelcomeFab: React.FC<VoiceWelcomeFabProps> = ({
  text,
  audioClipId,
  langTag,
  tooltip,
  subtitle,
  variant = 'fab',
  languageName,
  ariaLabel,
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(false);
  const isStartingRef = useRef(false);
  const playTokenRef = useRef(0);
  const voiceEngineRef = useRef<VoiceEngineModule | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopPlayback = useCallback(() => {
    playTokenRef.current += 1;
    isPlayingRef.current = false;
    isStartingRef.current = false;
    voiceEngineRef.current?.stopAfriataSpeech();
    setIsPlaying(false);
  }, []);

  useDismissibleLayer({
    isOpen: isPlaying,
    onDismiss: stopPlayback,
    refs: [containerRef],
    restoreFocusRef: triggerButtonRef,
  });

  useEffect(() => {
    const handleGlobalStop = () => {
      if (isStartingRef.current) return;
      playTokenRef.current += 1;
      isPlayingRef.current = false;
      setIsPlaying(false);
    };

    window.addEventListener(AFRIATA_SPEECH_STOP_EVENT, handleGlobalStop);
    return () => {
      window.removeEventListener(AFRIATA_SPEECH_STOP_EVENT, handleGlobalStop);
      playTokenRef.current += 1;
      if (isPlayingRef.current) {
        isPlayingRef.current = false;
        voiceEngineRef.current?.stopAfriataSpeech();
      }
    };
  }, []);

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering parent card clicks

    if (isPlayingRef.current) {
      stopPlayback();
      return;
    }

    const token = ++playTokenRef.current;
    isStartingRef.current = true;
    isPlayingRef.current = true;
    setIsPlaying(true);

    const invokeSpeak = (engine: VoiceEngineModule) => {
      voiceEngineRef.current = engine;
      if (playTokenRef.current !== token || !isPlayingRef.current) {
        isStartingRef.current = false;
        return;
      }
      try {
        engine.speakAfriataGreeting({
          text,
          audioClipId,
          langTag,
          languageName,
          onStart: () => {
            if (playTokenRef.current !== token) return;
            isPlayingRef.current = true;
            setIsPlaying(true);
          },
          onEnd: () => {
            if (playTokenRef.current !== token) return;
            isPlayingRef.current = false;
            setIsPlaying(false);
          },
          onError: () => {
            if (playTokenRef.current !== token) return;
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        });
      } finally {
        isStartingRef.current = false;
      }
    };

    if (voiceEngineRef.current) {
      invokeSpeak(voiceEngineRef.current);
      return;
    }

    void import('../utils/afriataVoiceEngine')
      .then(invokeSpeak)
      .catch(() => {
        if (playTokenRef.current !== token) return;
        isStartingRef.current = false;
        isPlayingRef.current = false;
        setIsPlaying(false);
      });
  };

  if (variant === 'navbar') {
    return (
      <div ref={containerRef} className="relative flex items-center">
        <button
          ref={triggerButtonRef}
          type="button"
          onClick={handleTogglePlay}
          aria-expanded={isPlaying}
          className={`relative p-2 rounded-xl border transition-all duration-200 cursor-pointer flex items-center gap-1.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 select-none ${
            isPlaying
              ? 'bg-emerald-500/20 dark:bg-emerald-500/30 border-emerald-500 text-emerald-700 dark:text-emerald-300 shadow-md ring-2 ring-emerald-500/30 motion-safe:animate-pulse'
              : 'bg-zinc-100/90 dark:bg-zinc-900/90 hover:bg-zinc-200 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400'
          } ${className}`}
          title={tooltip || (isPlaying ? 'Stop Voice Welcome' : 'Listen to Afriata Welcome in current language')}
          aria-label={ariaLabel || 'Play warm African female welcome greeting'}
        >
          {isPlaying ? (
            <div className="flex items-center gap-1">
              <span className="flex items-end gap-0.5 h-3.5 w-3.5">
                <span className="w-0.5 h-3 bg-emerald-600 dark:bg-emerald-400 rounded-full motion-safe:animate-bounce" />
                <span className="w-0.5 h-4 bg-emerald-600 dark:bg-emerald-400 rounded-full motion-safe:animate-bounce [animation-delay:150ms]" />
                <span className="w-0.5 h-2 bg-emerald-600 dark:bg-emerald-400 rounded-full motion-safe:animate-bounce [animation-delay:300ms]" />
              </span>
              <span className="hidden xl:inline text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
                Playing
              </span>
            </div>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden xl:inline text-2xs font-medium">
                Welcome Audio
              </span>
            </>
          )}
        </button>

        {/* Floating Active Voice Toast Banner when speaking */}
        {isPlaying && (
          <div
            role="status"
            aria-label="Active welcome voice greeting"
            className="absolute top-full mt-2 right-0 z-50 min-w-[280px] max-w-sm p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-500/40 shadow-2xl text-left transition-all animate-in fade-in slide-in-from-top-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-3xs uppercase font-bold tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                <span>AFRIATA SOVEREIGN VOICE</span>
              </div>
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Stop Audio"
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Stop Audio"
              >
                <VolumeX className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="mt-1 text-xs font-serif italic text-zinc-800 dark:text-zinc-100 leading-snug">
              "{text}"
            </p>
            {languageName && (
              <div className="mt-1.5 pt-1.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-3xs text-zinc-500 dark:text-zinc-400 font-mono">
                <span>Language: {languageName}</span>
                <span className="text-emerald-600 dark:text-emerald-400">● Warm & Inviting Accent</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Standard Modern and Polished Floating Action Button (FAB) on Language Family Cards
  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      <button
        ref={triggerButtonRef}
        type="button"
        onClick={handleTogglePlay}
        aria-expanded={isPlaying}
        className={`group/fab relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-md active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
          isPlaying
            ? 'bg-gradient-to-tr from-emerald-600 to-amber-500 text-white shadow-emerald-600/30 scale-105 ring-2 ring-emerald-400 ring-offset-2 dark:ring-offset-zinc-950'
            : 'bg-white/90 dark:bg-zinc-900/90 hover:bg-emerald-500 dark:hover:bg-emerald-600 text-zinc-700 dark:text-zinc-200 hover:text-white border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 hover:shadow-lg'
        }`}
        title={tooltip || 'Listen to authentic greeting: "Welcome to Afriata—The Atlantic Ethnic Explorer. Please enjoy."'}
        aria-label={ariaLabel || `Listen to welcome greeting in ${languageName || 'indigenous language'}`}
      >
        {isPlaying ? (
          <span className="flex items-end gap-0.5 h-3.5 w-3.5">
            <span className="w-0.5 h-3 bg-white rounded-full motion-safe:animate-bounce" />
            <span className="w-0.5 h-4 bg-white rounded-full motion-safe:animate-bounce [animation-delay:150ms]" />
            <span className="w-0.5 h-2.5 bg-white rounded-full motion-safe:animate-bounce [animation-delay:300ms]" />
          </span>
        ) : (
          <Volume2 className="w-4 h-4 transition-transform group-hover/fab:scale-110" />
        )}
      </button>

      {/* Floating phonetic and meaning toast if speaking on card */}
      {isPlaying && (
        <div
          role="status"
          aria-label="Active greeting narration"
          onClick={(e) => e.stopPropagation()}
          className="absolute z-40 -bottom-20 right-0 sm:right-auto sm:left-0 min-w-[240px] max-w-xs p-2.5 rounded-2xl bg-zinc-950 dark:bg-zinc-900 text-white border border-emerald-500/40 shadow-xl text-left animate-in fade-in zoom-in-95"
        >
          <div className="flex items-center justify-between gap-2 text-4xs font-mono text-emerald-400 uppercase tracking-wider">
            <span>{languageName || 'Indigenous Phylum Greeting'}</span>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="cursor-pointer text-zinc-300 hover:text-white underline underline-offset-2 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              aria-label="Stop greeting narration"
            >
              Stop
            </button>
          </div>
          <p className="text-xs font-serif font-semibold text-emerald-200 mt-0.5 leading-tight">
            "{text}"
          </p>
          {subtitle && (
            <p className="text-3xs text-zinc-400 italic mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
