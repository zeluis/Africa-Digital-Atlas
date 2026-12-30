import React from 'react';
import { AfriataExplorer } from '../components/ethnicTree/AfriataExplorer';
import { useTOr } from '../i18n/LanguageContext';

interface EthnicTreeOfLifeViewProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToLanguages?: (langId?: string) => void;
  initialEthnicGroupId?: string;
  initialPanelOpen?: boolean;
  initialMolecularOpen?: boolean;
  initialTastLayer?: 'all' | 'first' | 'second' | 'third';
  onPanelOpenChange?: (open: boolean) => void;
  onMolecularOpenChange?: (open: boolean) => void;
  onTastLayerChange?: (layer: 'all' | 'first' | 'second' | 'third') => void;
}

export const EthnicTreeOfLifeView: React.FC<EthnicTreeOfLifeViewProps> = ({
  onSelectReport,
  onNavigateToSlaveTrade,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToLanguages,
  initialEthnicGroupId,
  initialPanelOpen,
  initialMolecularOpen,
  initialTastLayer,
  onPanelOpenChange,
  onMolecularOpenChange,
  onTastLayerChange,
}) => {
  const tOr = useTOr();

  return (
    <section 
      id="ethnic-tree-viewport-container" 
      aria-label={tOr('ethnic_tree.aria_label', 'Afriata Ethnic Tree of Life Cartographic Explorer')}
      className="relative w-full h-[calc(100dvh-64px)] max-h-[calc(100dvh-64px)] min-h-[640px] shrink-0 overflow-hidden flex flex-col bg-parchment dark:bg-stone-950"
    >
      <h1 className="sr-only">{tOr('ethnic_tree.sr_title', 'Afriata Sovereign Ethnic Tree of Life Explorer')}</h1>
      {/* Full-Screen Sovereign Cartography Engine displaying the authentic raw SVG with 100% fidelity */}
      <AfriataExplorer
        onSelectReport={onSelectReport}
        onNavigateToSlaveTrade={onNavigateToSlaveTrade}
        onNavigateToMolecular={onNavigateToMolecular}
        onNavigateToFoundations={onNavigateToFoundations}
        onNavigateToLanguages={onNavigateToLanguages}
        initialEthnicGroupId={initialEthnicGroupId}
        initialPanelOpen={initialPanelOpen}
        initialMolecularOpen={initialMolecularOpen}
        initialTastLayer={initialTastLayer}
        onPanelOpenChange={onPanelOpenChange}
        onMolecularOpenChange={onMolecularOpenChange}
        onTastLayerChange={onTastLayerChange}
      />
    </section>
  );
};

export default EthnicTreeOfLifeView;
