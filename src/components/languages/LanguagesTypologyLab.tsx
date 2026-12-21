import React from 'react';
import { m } from 'motion/react';
import { BookOpen, Globe2, Radio, Sparkles, Volume2 } from 'lucide-react';
import { AFRICAN_TYPOLOGICAL_FEATURES } from '../../data/africanLinguisticTypology';
import { STATIC_AFRICAN_AUDIO_CLIPS, useStaticAudioClipsLoaded } from '../../data/staticAfricanAudioClips';
import { resolveMotherTongueAudioMatch } from '../../data/atlasCrossLinks';
import { VoiceWelcomeFab } from '../VoiceWelcomeFab';
import { SPRING_TACTILE } from '../../utils/motion';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface LanguagesTypologyLabProps {
  typologyLoaded: boolean;
  selectedTypologyId: string;
  onSelectTypologyId: (id: string) => void;
  prefersReducedMotion: boolean;
  onOpenWaveformLang: (langId: string) => void;
}

export const LanguagesTypologyLab: React.FC<LanguagesTypologyLabProps> = ({
  typologyLoaded,
  selectedTypologyId,
  onSelectTypologyId,
  prefersReducedMotion,
  onOpenWaveformLang,
}) => {
  useStaticAudioClipsLoaded();
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`lang_lab.${k}`);

  const activeFeature =
    AFRICAN_TYPOLOGICAL_FEATURES.find((f) => f.id === selectedTypologyId) ||
    AFRICAN_TYPOLOGICAL_FEATURES[0];

  if (!typologyLoaded || !activeFeature) {
    return (
      <div className="rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
        {e('loading')}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feature Selection Ribbon Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {AFRICAN_TYPOLOGICAL_FEATURES.map((feat) => {
          const isSelected = feat.id === activeFeature.id;
          return (
            <button
              key={feat.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectTypologyId(feat.id)}
              className={`relative p-4 rounded-2xl border text-left transition-colors cursor-pointer select-none flex flex-col justify-between min-h-[118px] overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? 'text-white border-zinc-900 dark:border-zinc-100 shadow-lg shadow-zinc-950/15'
                  : 'bg-white dark:bg-zinc-900/90 border-zinc-200/90 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/60 dark:hover:bg-zinc-850'
              }`}
            >
              {isSelected && (
                <m.div
                  layoutId="languagesTypologyPill"
                  className="absolute inset-0 rounded-2xl bg-zinc-900 dark:bg-zinc-100 ring-2 ring-emerald-500/60"
                  transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
                />
              )}
              <div className="relative z-10 space-y-1.5 w-full">
                <div className="flex items-center justify-between text-3xs font-mono font-bold uppercase tracking-wider">
                  <span className={isSelected ? 'text-emerald-400 dark:text-emerald-600' : 'text-emerald-600 dark:text-emerald-400'}>
                    {feat.category}
                  </span>
                  <span className={`text-2xs font-mono font-bold ${isSelected ? 'text-zinc-300 dark:text-zinc-700' : 'text-zinc-400'}`}>
                    {feat.glyph}
                  </span>
                </div>
                <h4 className="font-extrabold text-xs sm:text-sm leading-snug font-display">
                  {feat.shortName}
                </h4>
              </div>

              <div className="relative z-10 pt-2 mt-2 border-t border-zinc-200/30 dark:border-zinc-800/60 flex items-center justify-between text-2xs font-medium">
                <span className={isSelected ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'}>
                  {feat.leadSummary}
                </span>
                <span className={`text-3xs font-mono font-bold tabular-nums ${
                  isSelected ? 'text-white dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400'
                }`}>
                  {feat.keyPhonemesOrClasses.length}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Feature Deep Dive Dossier */}
      <div className="density-card rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 p-6 sm:p-8 shadow-xl space-y-7">
        {/* Top Overview & Prevalence Banner */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 border-b border-zinc-200/90 dark:border-zinc-800/90 pb-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {activeFeature.category} {e('system_suffix')}
              </span>
              <span aria-hidden="true" className="text-zinc-400">·</span>
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                {e('wals_label')}
              </span>
              <span aria-hidden="true" className="text-zinc-400">·</span>
              <span className="text-zinc-500 dark:text-zinc-400 font-semibold">
                {e('phono_typology')}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight font-display leading-tight">
              {activeFeature.name}
            </h2>
          </div>

          {/* Continental Prevalence Card */}
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/80 dark:border-zinc-800/80 lg:max-w-md w-full space-y-1.5 shadow-2xs">
            <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider font-mono">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{tOr('languages.continental_prevalence', 'Continental Prevalence')}</span>
            </div>
            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              {activeFeature.prevalenceInAfrica}
            </p>
          </div>
        </div>

        {/* Mechanism and Geographic Distribution Cards */}
        <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50/40 to-zinc-50 dark:from-emerald-950/20 dark:to-zinc-900/50 border border-emerald-500/20 dark:border-emerald-500/20 space-y-2.5 shadow-2xs">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-2 font-mono">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {tOr('languages.articulatory_production', 'Articulatory & Acoustic Production')}
            </span>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              {activeFeature.acousticMechanism}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-50/40 to-zinc-50 dark:from-cyan-950/20 dark:to-zinc-900/50 border border-cyan-500/20 dark:border-cyan-500/20 space-y-2.5 shadow-2xs">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300 flex items-center gap-2 font-mono">
              <Globe2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              {tOr('languages.spatial_distribution', 'Phylogenetic & Spatial Distribution')}
            </span>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              {activeFeature.geographicDistribution}
            </p>
          </div>
        </div>

        {/* Phoneme & Class Breakdown Cards */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-2">
              <span>{e('inventory_heading')}</span>
              <span className="text-zinc-400">({e('doc_classes').replace('{count}', String(activeFeature.keyPhonemesOrClasses.length))})</span>
            </h3>
            {(activeFeature.id === 'clicks' || activeFeature.id === 'tone') && (() => {
              const clipId = activeFeature.id === 'clicks' ? 'typology-nguni-clicks' : 'typology-yoruba-tones';
              const clip = STATIC_AFRICAN_AUDIO_CLIPS[clipId];
              if (!clip) return null;
              return (
                <div className="flex items-center gap-2">
                  <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                    {e('audio_sample')} <strong className="text-zinc-800 dark:text-zinc-200">{clip.phrase}</strong>
                  </span>
                  <VoiceWelcomeFab
                    text={clip.phrase}
                    audioClipId={clip.id}
                    langTag={clip.langTag}
                    languageName={clip.provenanceBadge || clip.engineLabel}
                    subtitle={e(activeFeature.id === 'clicks' ? 'clicks_sub' : 'tone_sub')}
                    tooltip={e('listen_sample_tip').replace('{name}', activeFeature.shortName)}
                    ariaLabel={e('listen_sample_aria').replace('{name}', activeFeature.shortName)}
                  />
                </div>
              );
            })()}
          </div>

          <div className="density-grid grid grid-cols-1 lg:grid-cols-2 gap-5">
            {activeFeature.keyPhonemesOrClasses.map((item, idx) => (
              <div
                key={idx}
                className="density-card p-5 rounded-2xl bg-zinc-50/70 dark:bg-zinc-900/60 border border-zinc-200/90 dark:border-zinc-800/90 space-y-4 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col justify-between"
              >
                {/* Item Header */}
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-serif font-black text-xl flex items-center justify-center shrink-0 shadow-2xs">
                    {item.symbol}
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 leading-snug">
                      {item.ipaName}
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-sans">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Sample Words / Attested Lexicon */}
                <div className="space-y-2 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
                  <div className="text-3xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {e('attested_lexicon')}
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {item.sampleWords.map((sample, sIdx) => {
                      const audioMatch = resolveMotherTongueAudioMatch(sample.language);
                      return (
                        <div
                          key={sIdx}
                          className="p-3 rounded-xl bg-white dark:bg-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800/70 shadow-2xs space-y-1.5"
                        >
                          {/* Row 1: Word and English Translation */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 font-serif">
                                {sample.word}
                              </span>
                              <span className="text-xs text-zinc-600 dark:text-zinc-400 italic">
                                "{sample.translation}"
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  void import('../../utils/afriataVoiceEngine').then(({ speakAcademicNarration }) => {
                                    speakAcademicNarration({
                                      text: sample.word,
                                      langTag: audioMatch?.bcp47Tag || 'en',
                                      playChime: false,
                                    });
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-emerald-500/15 text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-300 text-3xs font-mono font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                aria-label={e('pronounce_aria').replace('{word}', sample.word).replace('{lang}', sample.language)}
                                title={e('pronounce_tip').replace('{word}', sample.word).replace('{lang}', sample.language)}
                              >
                                <Volume2 className="w-3 h-3" />
                                <span>{tOr('languages.listen', 'Listen')}</span>
                              </button>
                              {audioMatch && (
                                <button
                                  type="button"
                                  onClick={() => onOpenWaveformLang(audioMatch.id)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-3xs font-mono font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                  title={e('open_waveform_tip').replace('{lang}', audioMatch.language)}
                                >
                                  <Radio className="w-3 h-3" />
                                  <span>{tOr('languages.waveform', 'Waveform')}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Row 2: IPA transcription and Language attribution */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-zinc-100 dark:border-zinc-900 text-xs font-mono">
                            <span className="text-2xs font-bold text-emerald-700 dark:text-emerald-300">
                              IPA: {sample.ipa}
                            </span>
                            <span className="text-2xs text-zinc-600 dark:text-zinc-400 font-semibold">
                              {sample.language}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Theoretical Linguistic Significance */}
        <div className="p-5 rounded-2xl bg-amber-500/10 dark:bg-amber-950/30 border border-amber-500/30 dark:border-amber-600/30 text-amber-950 dark:text-amber-200 space-y-2 shadow-2xs">
          <div className="font-bold text-xs uppercase tracking-wider font-mono flex items-center gap-2 text-amber-900 dark:text-amber-300">
            <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{tOr('languages.theoretical_significance', 'Theoretical Linguistic & Anthropological Significance')}</span>
          </div>
          <p className="text-sm leading-relaxed font-sans text-amber-900/90 dark:text-amber-200/90">
            {activeFeature.theoreticalSignificance}
          </p>
        </div>
      </div>
    </div>
  );
};

export default LanguagesTypologyLab;
