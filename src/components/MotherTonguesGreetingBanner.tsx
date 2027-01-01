import React from 'react';
import { BookOpen, Info, Pause, Volume2 } from 'lucide-react';
import type { MotherTongueEntry } from '../data/motherTonguesAudioData';
import type { StaticAudioClipSpec } from '../data/staticAfricanAudioClips';

export interface MotherTonguesGreetingBannerProps {
  activeEntry: MotherTongueEntry;
  activeClipSpec: StaticAudioClipSpec | undefined;
  isPlayingProverb: boolean;
  onToggleProverbAudio: () => void;
  ed: (key: string, params?: Record<string, string | number>) => string;
}

export const MotherTonguesGreetingBanner: React.FC<MotherTonguesGreetingBannerProps> = ({
  activeEntry,
  activeClipSpec,
  isPlayingProverb,
  onToggleProverbAudio,
  ed,
}) => {
  return (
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
              onClick={onToggleProverbAudio}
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
  );
};

export default MotherTonguesGreetingBanner;
