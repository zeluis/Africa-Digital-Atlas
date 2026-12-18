import React from 'react';
import '../styles/lazyViews.css';
import { AfriataExplorer } from '../components/ethnicTree/AfriataExplorer';

interface EthnicTreeOfLifeViewProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToLanguages?: (langId?: string) => void;
  initialEthnicGroupId?: string;
}

export const EthnicTreeOfLifeView: React.FC<EthnicTreeOfLifeViewProps> = ({
  onSelectReport,
  onNavigateToSlaveTrade,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToLanguages,
  initialEthnicGroupId
}) => {
  return (
    <section 
      id="ethnic-tree-viewport-container" 
      aria-label="Afriata Ethnic Tree of Life Cartographic Explorer"
      className="relative w-full h-[calc(100dvh-64px)] max-h-[calc(100dvh-64px)] min-h-[640px] shrink-0 overflow-hidden flex flex-col bg-parchment dark:bg-stone-950"
    >
      <h1 className="sr-only">Afriata Sovereign Ethnic Tree of Life Explorer</h1>
      {/* Full-Screen Sovereign Cartography Engine displaying the authentic raw SVG with 100% fidelity */}
      <AfriataExplorer
        onSelectReport={onSelectReport}
        onNavigateToSlaveTrade={onNavigateToSlaveTrade}
        onNavigateToMolecular={onNavigateToMolecular}
        onNavigateToFoundations={onNavigateToFoundations}
        onNavigateToLanguages={onNavigateToLanguages}
        initialEthnicGroupId={initialEthnicGroupId}
      />
    </section>
  );
};

export default EthnicTreeOfLifeView;
