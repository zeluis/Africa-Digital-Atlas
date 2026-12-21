import React from 'react';
import { Sparkles, VolumeX } from 'lucide-react';
import { useLocaleNamespace } from '../i18n/LanguageContext';

export interface VoiceWelcomeToastProps {
  variant: 'navbar' | 'fab' | 'inline';
  text: string;
  subtitle?: string;
  languageName?: string;
  onStop: (e: React.MouseEvent) => void;
}

export const VoiceWelcomeToast: React.FC<VoiceWelcomeToastProps> = ({
  variant,
  text,
  subtitle,
  languageName,
  onStop,
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`voice_toast.${k}`);
  if (variant === 'navbar') {
    return (
      <div
        role="status"
        aria-label={e('nav_aria')}
        className="absolute top-full mt-2 right-0 z-50 min-w-[280px] max-w-sm p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-500/40 shadow-2xl text-left transition-all animate-in fade-in slide-in-from-top-2"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 text-3xs uppercase font-bold tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>{e('badge')}</span>
          </div>
          <button
            type="button"
            onClick={onStop}
            aria-label={e('stop_audio')}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            title={e('stop_audio')}
          >
            <VolumeX className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="mt-1 text-xs font-serif italic text-zinc-800 dark:text-zinc-100 leading-snug">
          "{text}"
        </p>
        {languageName && (
          <div className="mt-1.5 pt-1.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-3xs text-zinc-500 dark:text-zinc-400 font-mono">
            <span>{e('language').replace('{lang}', languageName)}</span>
            <span className="text-emerald-600 dark:text-emerald-400">● {e('warm_accent')}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={e('greeting_aria')}
      onClick={(e) => e.stopPropagation()}
      className="absolute z-40 -bottom-20 right-0 sm:right-auto sm:left-0 min-w-[240px] max-w-xs p-2.5 rounded-2xl bg-zinc-950 dark:bg-zinc-900 text-white border border-emerald-500/40 shadow-xl text-left animate-in fade-in zoom-in-95"
    >
      <div className="flex items-center justify-between gap-2 text-4xs font-mono text-emerald-400 uppercase tracking-wider">
        <span>{languageName || e('phylum_fallback')}</span>
        <button
          type="button"
          onClick={onStop}
          className="cursor-pointer text-zinc-300 hover:text-white underline underline-offset-2 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          aria-label={e('stop_greeting_aria')}
        >
          {e('stop')}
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
  );
};

export default VoiceWelcomeToast;
