import React, { useState } from 'react';
import { usePrefersReducedMotion } from '../utils/motion';
import { AtlasTabList } from './common/AtlasTabList';
import { AtlasDialog } from './common/AtlasDialog';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import { 
  ShieldCheck, 
  Database, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Fingerprint, 
  Scale, 
  X, 
  BookOpen,
  RefreshCw,
  Sliders,
  Layers,
  FileCheck,
  Anchor,
  GitBranch
} from 'lucide-react';
import { 
  MULTILATERAL_HARMONIZATION_RULES, 
  DATASET_INTEGRITY_HASHES, 
  DatasetIntegrityHash,
  computeDatasetSha256InBrowser,
  useMethodologyDetailsLoaded
} from '../data/methodologyDossierData';
import facts from '../../research/facts.json';

interface MethodologyAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCitationModal?: () => void;
}

type MethodologyTab = 'provenance' | 'flags' | 'voyages_ethnic' | 'hashes' | 'limitations';

interface HashVerificationState {
  status: 'idle' | 'verifying' | 'matched' | 'mismatch' | 'unavailable' | 'error';
  computedHash?: string;
  errorMessage?: string;
}

export const MethodologyAuditModal: React.FC<MethodologyAuditModalProps> = ({
  isOpen,
  onClose,
  onOpenCitationModal
}) => {
  useMethodologyDetailsLoaded();
  const [activeTab, setActiveTab] = useState<MethodologyTab>('provenance');
  const { copiedKey, liveAnnouncement, copyToClipboard } = useCopyToClipboard();
  const [verificationStates, setVerificationStates] = useState<Record<string, HashVerificationState>>({});
  const [isVerifyingAll, setIsVerifyingAll] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, tOr('methodology.copied_sha', 'Copied SHA-256 digest to clipboard'));
  };

  const handleVerifyHash = async (hashEntry: DatasetIntegrityHash) => {
    const key = hashEntry.fileScope;
    setVerificationStates(prev => ({
      ...prev,
      [key]: { status: 'verifying' }
    }));

    try {
      const result = await computeDatasetSha256InBrowser(hashEntry.fileScope);
      if (result.status === 'static-unavailable') {
        setVerificationStates(prev => ({
          ...prev,
          [key]: {
            status: 'unavailable',
            errorMessage: result.reason
          }
        }));
        return;
      }

      const isMatch = result.sha256.toLowerCase() === hashEntry.sha256.toLowerCase();
      setVerificationStates(prev => ({
        ...prev,
        [key]: {
          status: isMatch ? 'matched' : 'mismatch',
          computedHash: result.sha256
        }
      }));
    } catch (err) {
      setVerificationStates(prev => ({
        ...prev,
        [key]: {
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Unable to compute digest'
        }
      }));
    }
  };

  const handleVerifyAllHashes = async () => {
    setIsVerifyingAll(true);
    try {
      for (const entry of DATASET_INTEGRITY_HASHES) {
        await handleVerifyHash(entry);
      }
    } finally {
      setIsVerifyingAll(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="methodology-audit-modal-title"
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-stone-950/80 backdrop-blur-md overflow-hidden"
      motionProps={{
        initial: reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 20 },
        animate: reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
        transition: reducedMotion ? { duration: 0.01 } : { duration: 0.25, ease: [0.16, 1, 0.3, 1] }
      }}
      className="relative w-full max-w-5xl max-h-[92dvh] bg-parchment dark:bg-stone-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col z-10"
    >
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {isVerifyingAll ? e('methodology.verifying_sr') : ''}
          </div>
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 id="methodology-audit-modal-title" className="text-sm font-extrabold text-stone-900 dark:text-stone-100 font-serif tracking-tight truncate">
                  {tOr('methodology.title', 'Methodological & Data Provenance Dossier')}
                </h2>
                <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  {tOr('methodology.subtitle', 'Data Provenance, Status Flags, SlaveVoyages & Ethnic Frameworks · Build-Time SHA-256')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-touch-target flex items-center justify-center p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer shrink-0"
              title={tOr('methodology.close_title', 'Close Dossier')}
              aria-label={tOr('methodology.close_aria', 'Close Methodology & Data Provenance Dossier')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Bar */}
          <div className="bg-white/95 dark:bg-stone-900/95 border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-2.5 shrink-0 shadow-xs">
            <AtlasTabList<MethodologyTab>
              ariaLabel={tOr('methodology.tabs_aria', 'Methodology Dossier Sections')}
              className="p-1 rounded-2xl bg-stone-100 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 flex flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x items-center gap-1"
              value={activeTab}
              onChange={setActiveTab}
              items={[
                { id: 'provenance', tabId: 'methodology-tab-provenance', controlsId: 'methodology-panel-provenance', icon: <Scale className="w-3.5 h-3.5" />, label: <span>{tOr('methodology.tab_provenance', '1. Data Provenance')}</span> },
                { id: 'flags', tabId: 'methodology-tab-flags', controlsId: 'methodology-panel-flags', icon: <Sliders className="w-3.5 h-3.5" />, label: <span>{tOr('methodology.tab_flags', '2. Status Flags')}</span> },
                { id: 'voyages_ethnic', tabId: 'methodology-tab-voyages_ethnic', controlsId: 'methodology-panel-voyages_ethnic', icon: <Anchor className="w-3.5 h-3.5" />, label: <span>{tOr('methodology.tab_voyages_ethnic', '3–4. Voyages & Ethnic Framework')}</span> },
                { id: 'hashes', tabId: 'methodology-tab-hashes', controlsId: 'methodology-panel-hashes', icon: <Fingerprint className="w-3.5 h-3.5" />, label: <span>{tOr('methodology.tab_hashes', '5. Dataset Integrity (SHA-256)')}</span> },
                { id: 'limitations', tabId: 'methodology-tab-limitations', controlsId: 'methodology-panel-limitations', icon: <FileCheck className="w-3.5 h-3.5" />, label: <span>{tOr('methodology.tab_limitations', '6. Limitations & FAIR')}</span> },
              ]}
              getTabClassName={(_item, isSelected) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`
              }
            />
          </div>

          {/* Scrollable Content Body */}
          <div className="density-card density-section flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-4 sm:p-8 space-y-6 text-stone-800 dark:text-stone-200 font-sans">
            {/* TAB 1: Data Provenance & Harmonization */}
            {activeTab === 'provenance' && (
              <div id="methodology-panel-provenance" role="tabpanel" aria-labelledby="methodology-tab-provenance" className="density-section space-y-6">
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('methodology.tab_provenance', '1. Data Provenance')}
                  </h3>
                  <p className="density-prose text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {e('methodology.s1_body')
                      .replace('{states}', String(facts.states))
                      .replace('{pillars}', String(facts.pillars))
                      .replace('{period}', facts.indicators.period)}
                  </p>
                </div>

                <div className="density-section space-y-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-stone-500 font-bold">
                    {tOr('methodology.reconciliation_heading', 'Cross-Source Reconciliation Rules')}
                  </h4>
                  {MULTILATERAL_HARMONIZATION_RULES.map((rule) => (
                    <div 
                      key={rule.id}
                      className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 dark:border-stone-800 pb-2">
                        <div>
                          <span className="text-3xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold block">
                            {tOr('methodology.domain_label', 'Domain:')} {rule.conflictDomain}
                          </span>
                          <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 font-serif">
                            {rule.reconciliationProtocol}
                          </h4>
                        </div>
                        <span className="text-3xs font-mono font-semibold text-stone-500 dark:text-stone-400 self-start sm:self-auto">
                          {tOr('methodology.documented_rule', 'Documented Rule')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                          <span className="text-3xs font-mono text-stone-400 block">{tOr('methodology.source_a', 'Primary Source A:')}</span>
                          <span className="font-semibold text-stone-800 dark:text-stone-200">{rule.sourceA}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                          <span className="text-3xs font-mono text-stone-400 block">{tOr('methodology.source_b', 'Primary Source B:')}</span>
                          <span className="font-semibold text-stone-800 dark:text-stone-200">{rule.sourceB}</span>
                        </div>
                      </div>

                      <div className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed bg-amber-500/[0.04] p-3 rounded-xl border border-amber-500/20">
                        <strong className="text-stone-900 dark:text-stone-100 block mb-1">{tOr('methodology.rationale', 'Reconciliation Rationale:')}</strong>
                        {rule.rationalization}
                      </div>

                      <div className="text-2xs text-stone-500 font-mono">
                        <span className="font-bold">{tOr('methodology.ref_lit', 'Reference Literature:')}</span> {rule.scholarlyPrecedent}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: Status Flags */}
            {activeTab === 'flags' && (
              <div id="methodology-panel-flags" role="tabpanel" aria-labelledby="methodology-tab-flags" className="density-section space-y-6">
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('methodology.tab_flags', '2. Status Flags')}
                  </h3>
                  <p className="density-prose text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {e('methodology.s2_body').replace('{period}', facts.indicators.period)}
                  </p>
                </div>

                <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                      • {e('methodology.status_observed')} (status: &apos;observed&apos;)
                    </span>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.flag_observed')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 block">
                      • {e('methodology.status_estimated')} (status: &apos;estimated&apos;)
                    </span>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.flag_estimated')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 block">
                      • {e('methodology.status_forecast')} (status: &apos;forecast&apos;)
                    </span>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.flag_forecast')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                    <span className="text-xs font-mono font-bold text-purple-600 dark:text-purple-400 block">
                      • {e('methodology.status_derived')} (status: &apos;derived&apos;)
                    </span>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.flag_derived')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Slave-Trade Figures & Ethnic Groups Framework */}
            {activeTab === 'voyages_ethnic' && (
              <div id="methodology-panel-voyages_ethnic" role="tabpanel" aria-labelledby="methodology-tab-voyages_ethnic" className="density-section space-y-6">
                {/* Section 3: Slave-trade figures */}
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <Anchor className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                      {tOr('methodology.s3_title', '3. Slave-Trade Figures')}
                    </h3>
                  </div>
                  <p className="density-prose text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {e('methodology.s3_body')
                      .replace('{database}', facts.voyages.database)
                      .replace('{documented}', fmtNum(facts.voyages.documented))
                      .replace('{yearsObserved}', facts.voyages.yearsObserved)
                      .replace('{curatedDossiers}', String(facts.voyages.curatedDossiers))}
                  </p>

                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-semibold text-stone-800 dark:text-stone-200 block">
                      {tOr('methodology.layers_apart', 'Three layers are kept apart:')}
                    </span>
                    <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="density-card-sm p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                        <strong className="text-emerald-700 dark:text-emerald-400 font-mono block">{e('methodology.status_observed')} ({facts.voyages.yearsObserved})</strong>
                        <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                          {e('methodology.layer_observed')}
                        </p>
                      </div>
                      <div className="density-card-sm p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                        <strong className="text-amber-700 dark:text-amber-400 font-mono block">{e('methodology.status_imputed')} ({facts.voyages.yearsObserved})</strong>
                        <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                          {e('methodology.layer_imputed')}
                        </p>
                      </div>
                      <div className="density-card-sm p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 space-y-1">
                        <strong className="text-indigo-700 dark:text-indigo-400 font-mono block">{e('methodology.status_estimated')} ({facts.voyages.yearsEstimates})</strong>
                        <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                          {e('methodology.layer_estimated').replace('{yearsEstimates}', facts.voyages.yearsEstimates)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 4: Ethnic groups and the clustering framework */}
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                      {tOr('methodology.s4_title', '4. Ethnic Groups and the Clustering Framework')}
                    </h3>
                  </div>
                  <p className="density-prose text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {e('methodology.s4_body').replace('{entries}', String(facts.ethnicGroupList.entries))}
                  </p>
                  <p className="density-prose text-xs sm:text-sm text-stone-700 dark:text-stone-300 font-medium bg-stone-50 dark:bg-stone-950 p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800">
                    {e('methodology.s4_note')}
                  </p>
                  <div className="text-2xs font-mono text-stone-500 space-y-1 pt-1">
                    <div>• Bird, N., et al. (2023). Dense sampling of ethnic groups within African countries reveals fine-scale genetic structure and extensive historical admixture. <em>Science Advances</em>, 9(13), eabq2616. https://doi.org/10.1126/sciadv.abq2616</div>
                    <div>• Tishkoff, S. A., et al. (2009). The genetic structure and history of Africans and African Americans. <em>Science</em>, 324(5930), 1035–1044. https://doi.org/10.1126/science.1172257</div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Dataset Integrity (SHA-256 Checksums) */}
            {activeTab === 'hashes' && (
              <div id="methodology-panel-hashes" role="tabpanel" aria-labelledby="methodology-tab-hashes" className="density-section space-y-6">
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                      {tOr('methodology.s5_title', '5. Dataset Integrity')}
                    </h3>
                    <p className="density-prose text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-w-2xl">
                      {e('methodology.s5_body')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleVerifyAllHashes}
                    disabled={isVerifyingAll}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-mono font-bold transition-colors shrink-0 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingAll ? 'motion-safe:animate-spin' : ''}`} />
                    <span>{isVerifyingAll ? tOr('methodology.verifying_all', 'Re-computing All...') : tOr('methodology.verify_available', 'Verify Available Files')}</span>
                  </button>
                </div>

                <div className="density-section space-y-3">
                  {DATASET_INTEGRITY_HASHES.map((hash) => {
                    const state = verificationStates[hash.fileScope] || { status: 'idle' };
                    const isVerifying = state.status === 'verifying';
                    const isMatched = state.status === 'matched';
                    const isUnavailable = state.status === 'unavailable';
                    const isMismatch = state.status === 'mismatch' || state.status === 'error';

                    return (
                      <div 
                        key={hash.fileScope}
                        className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <span className="font-bold text-xs text-stone-900 dark:text-stone-100 font-mono">
                              {hash.datasetName}
                            </span>
                            <span className="text-3xs text-stone-500 block font-mono">
                              {hash.fileScope} • {fmtNum(hash.bytes)} B • {fmtNum(hash.recordCount)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleVerifyHash(hash)}
                              disabled={isVerifying}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                isMatched
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : isUnavailable
                                  ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                                  : isMismatch
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20'
                              }`}
                            >
                              {isVerifying ? (
                                <RefreshCw className="w-3.5 h-3.5 motion-safe:animate-spin" />
                              ) : isMatched ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              ) : isUnavailable || isMismatch ? (
                                <AlertTriangle className={`w-3.5 h-3.5 ${isUnavailable ? 'text-amber-500' : 'text-rose-500'}`} />
                              ) : (
                                <Fingerprint className="w-3.5 h-3.5" />
                              )}
                              <span>
                                {isVerifying
                                  ? tOr('methodology.computing_sha', 'Computing SHA-256...')
                                  : isMatched
                                  ? tOr('methodology.matched', 'Checksum Matched')
                                  : isUnavailable
                                  ? tOr('methodology.unavailable', 'Static Host · Verify via CLI')
                                  : isMismatch
                                  ? tOr('methodology.mismatch', 'Mismatch / Error')
                                  : tOr('methodology.verify_btn', 'Verify')}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopy(hash.sha256, hash.fileScope)}
                              className="min-touch-target inline-flex items-center justify-center p-2 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 text-xs cursor-pointer"
                              title={tOr('methodology.copy_sha', 'Copy Published SHA-256 Checksum')}
                              aria-label={`${tOr('methodology.copy_sha', 'Copy Published SHA-256 Checksum')}: ${hash.datasetName}`}
                            >
                              {copiedKey === hash.fileScope ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 font-mono text-2xs text-stone-700 dark:text-stone-300 break-all border border-stone-200/80 dark:border-stone-800 space-y-1">
                          <div>{tOr('methodology.published_sha', 'Published SHA-256:')} {hash.sha256}</div>
                          {state.computedHash && (
                            <div className={isMatched ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                              {tOr('methodology.computed_sha', 'Browser Computed :')} {state.computedHash}
                            </div>
                          )}
                          {state.errorMessage && (
                            <div className={isUnavailable ? 'text-amber-700 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400'}>
                              {state.errorMessage}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 5: Limitations & FAIR Open Science */}
            {activeTab === 'limitations' && (
              <div id="methodology-panel-limitations" role="tabpanel" aria-labelledby="methodology-tab-limitations" className="density-section space-y-6">
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('methodology.s6_title', '6. Limitations')}
                  </h3>
                  <ul className="density-prose list-disc pl-5 space-y-2 text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    <li>{e('methodology.lim_1').replace('{period}', facts.indicators.period)}</li>
                    <li>{e('methodology.lim_2')}</li>
                    <li>{e('methodology.lim_3')}</li>
                    <li>{e('methodology.lim_4')}</li>
                    <li>{e('methodology.lim_5')}</li>
                  </ul>
                </div>

                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif">
                    {tOr('methodology.is_not_title', 'What the Atlas Is, and Is Not')}
                  </h3>
                  <p className="density-prose text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    {e('methodology.is_not_body')}
                  </p>
                </div>

                <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
                    <strong className="text-amber-800 dark:text-amber-300 font-mono text-xs uppercase block">
                      {e('methodology.fair_f_title')}
                    </strong>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.fair_f')
                        .replace('{orcid}', facts.orcid)
                        .replace('{doi}', facts.doi || '')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
                    <strong className="text-emerald-800 dark:text-emerald-300 font-mono text-xs uppercase block">
                      {e('methodology.fair_a_title')}
                    </strong>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.fair_a')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
                    <strong className="text-blue-800 dark:text-blue-300 font-mono text-xs uppercase block">
                      {e('methodology.fair_i_title')}
                    </strong>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.fair_i')}
                    </p>
                  </div>

                  <div className="density-card-sm p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1.5">
                    <strong className="text-purple-800 dark:text-purple-300 font-mono text-xs uppercase block">
                      {e('methodology.fair_r_title')}
                    </strong>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {e('methodology.fair_r')}
                    </p>
                  </div>
                </div>

                {/* Public Errata & Corrections Log (CORRECTIONS.md) */}
                <div className="density-card p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-stone-800 dark:text-stone-200">
                        {tOr('methodology.errata_title', 'Public Errata & Corrections Log (CORRECTIONS.md)')}
                      </h4>
                      <p className="text-2xs text-stone-500 dark:text-stone-400">
                        {e('methodology.errata_desc')}
                      </p>
                    </div>
                    <a
                      href="https://github.com/zeluis/Africa-Digital-Atlas/issues/new?template=data-correction.md"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-mono font-bold transition-colors shrink-0"
                    >
                      <span>{tOr('methodology.report_correction', 'Report a Data or Citation Correction')}</span>
                      <span>→</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-2xs text-stone-600 dark:text-stone-400">
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200 block">CORR-2026-01</span>
                      {e('methodology.corr_1')}
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200 block">CORR-2026-02</span>
                      {e('methodology.corr_2')}
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200 block">CORR-2026-03</span>
                      {e('methodology.corr_3')}
                    </div>
                    <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800">
                      <span className="font-mono font-bold text-stone-800 dark:text-stone-200 block">CORR-2026-05/06</span>
                      {e('methodology.corr_4')}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
            <span className="text-2xs sm:text-xs text-stone-500 font-mono text-center sm:text-left">
              {tOr('methodology.footer_note', 'Methodology & Provenance Dossier · Browser SHA-256 Checksum Verifier')}
            </span>
            <div className="flex items-center gap-2">
              {onOpenCitationModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCitationModal();
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {tOr('methodology.cite_btn', 'Cite this Methodology')}
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer"
              >
                {tOr('methodology.close_title', 'Close Dossier')}
              </button>
            </div>
          </div>
    </AtlasDialog>
  );
};

export default MethodologyAuditModal;
