import React, { useState, useMemo } from 'react';
import { 
  ArrowRightLeft, 
  Volume2, 
  Check, 
  Radio
} from 'lucide-react';
import { speakAcademicNarration } from '../../utils/afriataVoiceEngine';
import { AtlasSelect } from '../common/AtlasSelect';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import {
  COMPARATIVE_LANGUAGES,
  useLanguagesCatalogLoaded,
  type LanguageTypologyProfile,
} from './languagesCatalog';

export { COMPARATIVE_LANGUAGES };
export type { LanguageTypologyProfile };

export interface LinguisticTypologyComparatorProps {
  onOpenWaveform?: (langId: string) => void;
}

export const LinguisticTypologyComparator: React.FC<LinguisticTypologyComparatorProps> = ({
  onOpenWaveform,
}) => {
  const catalogLoaded = useLanguagesCatalogLoaded();
  const [langAId, setLangAId] = useState<string>('swahili');
  const [langBId, setLangBId] = useState<string>('zulu');
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`lang_cmp.${k}`);

  const langA = useMemo(
    () => COMPARATIVE_LANGUAGES.find(l => l.id === langAId) || COMPARATIVE_LANGUAGES[0],
    [langAId, catalogLoaded]
  );
  const langB = useMemo(
    () => COMPARATIVE_LANGUAGES.find(l => l.id === langBId) || COMPARATIVE_LANGUAGES[1] || COMPARATIVE_LANGUAGES[0],
    [langBId, catalogLoaded]
  );

  // Calculate typological concordance score (0 - 100%)
  const similarityScore = useMemo(() => {
    if (!langA || !langB) return 0;
    let score = 0;
    let totalWeights = 0;

    // 1. Phylum / Family (Weight: 25)
    totalWeights += 25;
    if (langA.family === langB.family) score += 25;

    // 2. Word Order (Weight: 15)
    totalWeights += 15;
    if (langA.wordOrder === langB.wordOrder) score += 15;

    // 3. Morphology Type (Weight: 15)
    totalWeights += 15;
    if (langA.morphologyType === langB.morphologyType) score += 15;

    // 4. Tone System (Weight: 15)
    totalWeights += 15;
    if (langA.toneSystem === langB.toneSystem) score += 15;

    // 5. Clicks presence (Weight: 10)
    totalWeights += 10;
    if (langA.hasClicks === langB.hasClicks) score += 10;

    // 6. Implosives presence (Weight: 10)
    totalWeights += 10;
    if (langA.hasImplosives === langB.hasImplosives) score += 10;

    // 7. Labial-Velars presence (Weight: 10)
    totalWeights += 10;
    if (langA.hasLabialVelars === langB.hasLabialVelars) score += 10;

    return Math.round((score / totalWeights) * 100);
  }, [langA, langB]);

  const handleSpeak = (lang: LanguageTypologyProfile) => {
    speakAcademicNarration({
      text: lang.greetingWord,
      audioClipId: lang.audioClipId,
      langTag: lang.bcp47Tag,
      playChime: true,
    });
  };

  if (!langA || !langB) {
    return null;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* 1. Header & Selector Plaque */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{e('badge')}</span>
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
              {e('title')}
            </h3>
            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
              {e('subtitle')}
            </p>
          </div>

          {/* Language Pair Selectors */}
          <div className="flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800/80 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-700">
            <AtlasSelect
              value={langAId}
              onChange={(e) => setLangAId(e.target.value)}
              accent="amber"
              size="xs"
              className="font-bold py-1.5"
              aria-label={e('select_a_aria')}
            >
              {COMPARATIVE_LANGUAGES.map(l => (
                <option key={`a-${l.id}`} value={l.id} disabled={l.id === langBId}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </AtlasSelect>
            <ArrowRightLeft className="w-4 h-4 text-zinc-400 shrink-0" />
            <AtlasSelect
              value={langBId}
              onChange={(e) => setLangBId(e.target.value)}
              accent="amber"
              size="xs"
              className="font-bold py-1.5"
              aria-label={e('select_b_aria')}
            >
              {COMPARATIVE_LANGUAGES.map(l => (
                <option key={`b-${l.id}`} value={l.id} disabled={l.id === langAId}>
                  {l.name} ({l.nativeName})
                </option>
              ))}
            </AtlasSelect>
          </div>
        </div>

        {/* 2. Concordance Meter */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80 md:col-span-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase text-zinc-500 font-bold">{e('congruence_index')}</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                {e('pct_match').replace('{pct}', String(similarityScore))}
              </span>
            </div>
            <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-2 rounded-full mt-2 overflow-hidden">
              <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
                <rect x="0" y="0" width={Math.max(0, Math.min(100, similarityScore))} height="8" rx="4" className="fill-emerald-500 transition-all duration-300" />
              </svg>
            </div>
            <p className="text-2xs text-zinc-500 mt-2">
              {e(similarityScore >= 80 ? 'affinity_high' : similarityScore >= 50 ? 'affinity_mod' : 'affinity_low')}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80 flex flex-col justify-between gap-2">
            <div className="text-2xs font-mono uppercase text-zinc-500">{e('audio_playback')}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSpeak(langA)}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
                title={e('listen_greeting_tip').replace('{lang}', langA.name)}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{langA.name}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSpeak(langB)}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-xs font-semibold transition-colors cursor-pointer"
                title={e('listen_greeting_tip').replace('{lang}', langB.name)}
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{langB.name}</span>
              </button>
            </div>
            {onOpenWaveform && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenWaveform(langA.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 px-2 rounded-lg text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  title={e('waveform_lab_tip').replace('{lang}', langA.name)}
                >
                  <Radio className="w-3 h-3" />
                  <span>{e('waveform_btn').replace('{lang}', langA.name)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWaveform(langB.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-1 px-2 rounded-lg text-3xs font-mono font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  title={e('waveform_lab_tip').replace('{lang}', langB.name)}
                >
                  <Radio className="w-3 h-3" />
                  <span>{e('waveform_btn').replace('{lang}', langB.name)}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Side-by-Side Typological Matrix Table */}
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
        <div className="grid grid-cols-3 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/80 text-xs font-bold text-zinc-500 uppercase tracking-wider font-mono p-4">
          <div>{e('col_feature')}</div>
          <div className="text-zinc-900 dark:text-zinc-100">{langA.name}</div>
          <div className="text-zinc-900 dark:text-zinc-100">{langB.name}</div>
        </div>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800/60 text-xs">
          {/* Family & Branch */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_phylum')}</div>
            <div className="font-mono text-zinc-900 dark:text-zinc-100">{langA.family} ({langA.branch})</div>
            <div className="font-mono text-zinc-900 dark:text-zinc-100">{langB.family} ({langB.branch})</div>
          </div>

          {/* Canonical Word Order */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_word_order')}</div>
            <div className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{langA.wordOrder}</div>
            <div className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">{langB.wordOrder}</div>
          </div>

          {/* Noun Classes & Gender */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_nominal')}</div>
            <div className="text-zinc-800 dark:text-zinc-200">{langA.nounClasses}</div>
            <div className="text-zinc-800 dark:text-zinc-200">{langB.nounClasses}</div>
          </div>

          {/* Tone & Pitch Registers */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_tone')}</div>
            <div className="text-zinc-800 dark:text-zinc-200">{langA.toneSystem}</div>
            <div className="text-zinc-800 dark:text-zinc-200">{langB.toneSystem}</div>
          </div>

          {/* Click Consonants */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_clicks')}</div>
            <div className="flex items-center gap-1.5">
              {langA.hasClicks ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {e('present_clicks')}
                </span>
              ) : (
                <span className="text-zinc-400">{e('absent')}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {langB.hasClicks ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {e('present_clicks')}
                </span>
              ) : (
                <span className="text-zinc-400">{e('absent')}</span>
              )}
            </div>
          </div>

          {/* Glottalic Implosives */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_implosives')}</div>
            <div>{langA.hasImplosives ? e('present_implosives') : e('absent')}</div>
            <div>{langB.hasImplosives ? e('present_implosives') : e('absent')}</div>
          </div>

          {/* Labial-Velars */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_labial_velars')}</div>
            <div>{langA.hasLabialVelars ? e('present_lv') : e('absent')}</div>
            <div>{langB.hasLabialVelars ? e('present_lv') : e('absent')}</div>
          </div>

          {/* Morphology Type */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_morphology')}</div>
            <div>{langA.morphologyType}</div>
            <div>{langB.morphologyType}</div>
          </div>

          {/* Writing Tradition */}
          <div className="grid grid-cols-3 p-4 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/20">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_scripts')}</div>
            <div>{langA.writingTraditions.join(', ')}</div>
            <div>{langB.writingTraditions.join(', ')}</div>
          </div>

          {/* Greeting Word & IPA */}
          <div className="grid grid-cols-3 p-4 bg-zinc-50/60 dark:bg-zinc-800/40">
            <div className="font-semibold text-zinc-700 dark:text-zinc-300">{e('row_greeting')}</div>
            <div>
              <div className="font-bold text-zinc-900 dark:text-zinc-100">{langA.greetingWord}</div>
              <div className="font-mono text-2xs text-zinc-500">{langA.greetingIpa}</div>
              <div className="text-3xs text-zinc-400 italic mt-0.5">"{langA.greetingMeaning}"</div>
            </div>
            <div>
              <div className="font-bold text-zinc-900 dark:text-zinc-100">{langB.greetingWord}</div>
              <div className="font-mono text-2xs text-zinc-500">{langB.greetingIpa}</div>
              <div className="text-3xs text-zinc-400 italic mt-0.5">"{langB.greetingMeaning}"</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinguisticTypologyComparator;
