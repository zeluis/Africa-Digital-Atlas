import React from 'react';
import '../styles/lazyViews.css';
import { AfriataExplorer } from '../components/ethnicTree/AfriataExplorer';
import { useOptionalTranslation } from '../i18n/LanguageContext';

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
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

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
      />
    </section>
  );
};

export default EthnicTreeOfLifeView;
