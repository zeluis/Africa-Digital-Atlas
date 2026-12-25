import React from 'react';
import { Radio } from 'lucide-react';
import { VoiceWelcomeFab } from '../VoiceWelcomeFab';
import { AFRICAN_MOTHER_TONGUES } from '../../data/motherTonguesAudioData';
import { INDIGENOUS_LINGUA_FRANCAS } from './languagesCatalog';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useTOr } from '../../i18n/LanguageContext';

export interface LanguagesLinguaFrancasTabProps {
  onSelectWaveformLang: (langId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const LanguagesLinguaFrancasTab: React.FC<LanguagesLinguaFrancasTabProps> = ({
  onSelectWaveformLang,
  onNavigateTab,
}) => {
  const tOr = useTOr();

  return (
    <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-6">
      {INDIGENOUS_LINGUA_FRANCAS.map(lf => {
        const voiceEntry = AFRICAN_MOTHER_TONGUES[lf.motherTongueId];
        return (
          <div
            key={lf.name}
            className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4 hover:border-emerald-500/50 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-2xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                  {lf.family}
                </span>
                <h3 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {lf.name} <span className="text-sm font-normal text-zinc-500 font-sans">({lf.nativeName})</span>
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono font-bold text-zinc-800 dark:text-zinc-200 tabular-nums">
                  {lf.speakers}
                </span>
                {voiceEntry && (
                  <VoiceWelcomeFab
                    text={voiceEntry.greetingText}
                    audioClipId={voiceEntry.audioClipId}
                    langTag={voiceEntry.bcp47Tag}
                    languageName={voiceEntry.language}
                    subtitle={voiceEntry.greetingMeaning}
                    tooltip={tOr('languages.listen_greeting_tpl', 'Listen to greeting in {lang}').replace('{lang}', voiceEntry.language)}
                    ariaLabel={tOr('languages.listen_greeting_aria_tpl', 'Listen to greeting in {lang}').replace('{lang}', lf.name)}
                  />
                )}
              </div>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {lf.description}
            </p>

            <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-zinc-500 shrink-0">{tOr('languages.writing_systems', 'Writing Systems:')}</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-right">{lf.writingSystems.join(', ')}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-zinc-500">{tOr('languages.primary_countries', 'Primary Countries:')}</span>
                <span className="text-2xs font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {lf.countriesSpoken.join(' · ')}
                </span>
              </div>
              <div className="pt-2 text-2xs text-emerald-600 dark:text-emerald-400 font-medium">
                {lf.status}
              </div>
              <div className="pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800/70 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectWaveformLang(lf.motherTongueId)}
                  className="inline-flex items-center gap-1 text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <Radio className="w-3 h-3" />
                  <span>{tOr('languages.sub_waveforms', 'Waveform Lab')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigateToAtlasRoute(
                      `ethnic-tree?group=${encodeURIComponent(lf.name.split('/')[0].trim())}`,
                      onNavigateTab
                    )
                  }
                  className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <span>{tOr('languages.lineage_tree_link', 'Lineage Tree →')}</span>
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LanguagesLinguaFrancasTab;
