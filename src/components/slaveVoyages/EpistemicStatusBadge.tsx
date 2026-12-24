import React, { useState } from 'react';
import { EpistemicMode } from '../../data/slaveVoyagesTypes';
import { Info, HelpCircle } from 'lucide-react';
import { AtlasDialog } from '../common/AtlasDialog';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

interface EpistemicStatusBadgeProps {
  currentMode: EpistemicMode;
  onSelectMode?: (mode: EpistemicMode) => void;
  interactive?: boolean;
  showExplanation?: boolean;
  imputedCount?: number;
  observedCount?: number;
}

export const EpistemicStatusBadge: React.FC<EpistemicStatusBadgeProps> = ({
  currentMode,
  onSelectMode,
  interactive = true
}) => {
  const ed = useLocaleNamespace('editorial');
  const [showModal, setShowModal] = useState(false);

  const getBadgeStyle = () => {
    switch (currentMode) {
      case 'observed':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300',
          dot: 'bg-emerald-500',
          label: ed('epist_b.mode_obs_label'),
          sub: ed('epist_b.mode_obs_sub')
        };
      case 'imputed':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300',
          dot: 'bg-amber-500',
          label: ed('epist_b.mode_imp_label'),
          sub: ed('epist_b.mode_imp_sub')
        };
      case 'estimates':
        return {
          bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-800 dark:text-indigo-300',
          dot: 'bg-indigo-500',
          label: ed('epist_b.mode_est_label'),
          sub: ed('epist_b.mode_est_sub')
        };
    }
  };

  const style = getBadgeStyle();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      {/* Mode Selector Buttons */}
      {interactive && onSelectMode ? (
        <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xs text-xs font-medium">
          <button
            type="button"
            onClick={() => onSelectMode('observed')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentMode === 'observed'
                ? 'bg-white dark:bg-zinc-800 text-emerald-800 dark:text-emerald-300 shadow-xs font-bold'
                : 'text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title={ed('epist_b.btn_obs_title')}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{ed('epist_b.btn_obs')}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('imputed')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentMode === 'imputed'
                ? 'bg-white dark:bg-zinc-800 text-amber-800 dark:text-amber-300 shadow-xs font-bold'
                : 'text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title={ed('epist_b.btn_imp_title')}
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>{ed('epist_b.btn_imp')}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('estimates')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentMode === 'estimates'
                ? 'bg-white dark:bg-zinc-800 text-indigo-800 dark:text-indigo-300 shadow-xs font-bold'
                : 'text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
            title={ed('epist_b.btn_est_title')}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>{ed('epist_b.btn_est')}</span>
          </button>
        </div>
      ) : (
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-xs font-semibold ${style.bg}`}>
          <span className={`w-2 h-2 rounded-full ${style.dot} motion-safe:animate-pulse`} />
          <span>{style.label}</span>
        </div>
      )}

      {/* Methodology Info Trigger */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="inline-flex items-center gap-1 text-2xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 font-mono transition-colors px-2 py-1 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
        aria-label={ed('epist_b.note_aria')}
      >
        <HelpCircle className="w-3.5 h-3.5" />
        <span>{ed('epist_b.note_btn')}</span>
      </button>

      {/* Epistemic Detail Modal */}
      {showModal && (
        <AtlasDialog
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          label={ed('epist_b.modal_title')}
          overlayClassName="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in duration-150 text-left"
        >
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                    {ed('epist_b.modal_title')}
                  </h3>
                  <p className="text-xs text-zinc-500">{ed('epist_b.modal_sub')}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label={ed('epist_b.close_aria')}
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                {ed('epist_b.intro_pre')} <strong className="text-zinc-900 dark:text-zinc-100">SlaveVoyages</strong> {ed('epist_b.intro_mid')} <em>{ed('epist_b.intro_emph')}</em>.
              </p>

              <div className="space-y-2 pt-1">
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900 dark:text-emerald-300 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>{ed('epist_b.c1_title')}</span>
                  </div>
                  <p className="text-2xs text-emerald-800/80 dark:text-emerald-300/80">
                    {ed('epist_b.c1_body')}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300 mb-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>{ed('epist_b.c2_title')}</span>
                  </div>
                  <p className="text-2xs text-amber-800/80 dark:text-amber-300/80">
                    {ed('epist_b.c2_pre')} <strong>{ed('epist_b.c2_bold')}</strong>: {ed('epist_b.c2_post')}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/40">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-900 dark:text-indigo-300 mb-1">
                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    <span>{ed('epist_b.c3_title')}</span>
                  </div>
                  <p className="text-2xs text-indigo-800/80 dark:text-indigo-300/80">
                    {ed('epist_b.c3_body')}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-bold rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
              >
                {ed('epist_b.understood')}
              </button>
            </div>
        </AtlasDialog>
      )}
    </div>
  );
};
