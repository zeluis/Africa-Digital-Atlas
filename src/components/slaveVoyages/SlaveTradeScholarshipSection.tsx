import React, { Suspense } from 'react';
import { ExternalLink } from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AtlasTabList } from '../common/AtlasTabList';
import type { CanonicalVoyage } from '../../data/slaveVoyagesTypes';
import { useTOr } from '../../i18n/LanguageContext';

const MolecularLegaciesView = lazyWithRetry(
  () => import('./MolecularLegaciesView').then(m => ({ default: m.MolecularLegaciesView })),
  'MolecularLegaciesView'
);
const AfricanDevelopmentMasterReportView = lazyWithRetry(
  () => import('../../views/AfricanDevelopmentMasterReportView').then(m => ({ default: m.AfricanDevelopmentMasterReportView })),
  'AfricanDevelopmentMasterReportView'
);
const SlaveVoyagesEssaysViewer = lazyWithRetry(
  () => import('./SlaveVoyagesEssaysViewer').then(m => ({ default: m.SlaveVoyagesEssaysViewer })),
  'SlaveVoyagesEssaysViewer'
);
const StorytellingGallery = lazyWithRetry(
  () => import('./StorytellingGallery').then(m => ({ default: m.StorytellingGallery })),
  'StorytellingGallery'
);
const SlaveTradeIconography = lazyWithRetry(
  () => import('./SlaveTradeIconography').then(m => ({ default: m.SlaveTradeIconography })),
  'SlaveTradeIconography'
);
const SlaveTradeMethodologyPanel = lazyWithRetry(
  () => import('./SlaveTradeMethodologyPanel').then(m => ({ default: m.SlaveTradeMethodologyPanel })),
  'SlaveTradeMethodologyPanel'
);

export interface ScholarshipTabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface CompanionLinkItem {
  id: string;
  title: string;
  onClick: () => void;
}

export interface SlaveTradeScholarshipSectionProps {
  activeSubTab: string;
  selectSubTab: (tab: string) => void;
  scholarshipTabs: ScholarshipTabItem[];
  companionLinks: CompanionLinkItem[];
  activeEssayId: string;
  setActiveEssayId: (id: string) => void;
  onSelectVoyage: (voyage: CanonicalVoyage) => void;
}

export const SlaveTradeScholarshipSection: React.FC<SlaveTradeScholarshipSectionProps> = ({
  activeSubTab,
  selectSubTab,
  scholarshipTabs,
  companionLinks,
  activeEssayId,
  setActiveEssayId,
  onSelectVoyage,
}) => {
  const tOr = useTOr();
  return (
  <div
    role="tabpanel"
    id="slavetrade-section-panel-scholarship"
    aria-labelledby="slavetrade-section-tab-scholarship"
    className="space-y-6"
  >
    <div className="flex flex-wrap items-center justify-between gap-3">
      <AtlasTabList
        ariaLabel={tOr('slave_trade.sch_views_aria', 'Scholarship and methodology views')}
        value={activeSubTab}
        onChange={selectSubTab}
        className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
        items={scholarshipTabs.map(tab => {
          const Icon = tab.icon;
          return {
            id: tab.id,
            tabId: `slavetrade-sch-tab-${tab.id}`,
            controlsId: `slavetrade-sch-panel-${tab.id}`,
            icon: <Icon className="w-3.5 h-3.5 shrink-0" />,
            label: tab.label,
          };
        })}
        getTabClassName={(_item, isActive) =>
          `px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
            isActive
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`
        }
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {companionLinks.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={item.onClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-amber-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold transition-colors cursor-pointer"
          >
            <span>{item.title}</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </button>
        ))}
      </div>
    </div>

    {activeSubTab === 'essays' && (
      <div
        role="tabpanel"
        id="slavetrade-sch-panel-essays"
        aria-labelledby="slavetrade-sch-tab-essays"
      >
        <Suspense
          fallback={
            <div className="p-12 text-center text-xs font-mono text-zinc-400">
              {tOr('slave_trade.loading_essays', 'Loading Scholarly Essays & Visual Storytelling...')}
            </div>
          }
        >
          <div className="space-y-12">
            <StorytellingGallery
              onSelectVoyage={onSelectVoyage}
              onSelectEssay={(essayId: string) => {
                setActiveEssayId(essayId);
                const element = document.getElementById('academic-essay-reader');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            />
            <div id="academic-essay-reader" className="pt-4">
              <SlaveVoyagesEssaysViewer
                activeEssayId={activeEssayId}
                onSelectEssay={(id: string) => setActiveEssayId(id)}
              />
            </div>
          </div>
        </Suspense>
      </div>
    )}

    {activeSubTab === 'methodology' && (
      <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_methodology', 'Loading Methodology & API Specification...')}</div>}>
        <SlaveTradeMethodologyPanel />
      </Suspense>
    )}

    {activeSubTab === 'molecular' && (
      <div role="tabpanel" id="slavetrade-sch-panel-molecular">
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_molecular', 'Loading Paleogenomics Synthesis...')}</div>}>
          <MolecularLegaciesView />
        </Suspense>
      </div>
    )}

    {activeSubTab === 'foundations' && (
      <div role="tabpanel" id="slavetrade-sch-panel-foundations">
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_foundations', 'Loading Foundations of African Development Monograph...')}</div>}>
          <AfricanDevelopmentMasterReportView />
        </Suspense>
      </div>
    )}

    {activeSubTab === 'iconography' && (
      <div role="tabpanel" id="slavetrade-sch-panel-iconography">
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_iconography', 'Loading Historical Iconography Archive...')}</div>}>
          <SlaveTradeIconography />
        </Suspense>
      </div>
    )}
  </div>
  );
};

export default SlaveTradeScholarshipSection;
