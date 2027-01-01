import React, { Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import type { CartographicIntelligenceDeckPanelProps } from '../CartographicIntelligenceDeckPanel';
import type { AfricaMapFloatingCardsProps } from './AfricaMapFloatingCards';
import type { CriticalMineralsInspectorProps } from '../cartography/CriticalMineralsMapLayer';

export interface AfricaMapOverlayPanelsProps {
  showDeck: boolean;
  DeckPanel: React.ComponentType<CartographicIntelligenceDeckPanelProps>;
  deckProps: CartographicIntelligenceDeckPanelProps;
  showMineralsInspector: boolean;
  MineralsInspector: React.ComponentType<CriticalMineralsInspectorProps>;
  mineralsProps: CriticalMineralsInspectorProps;
  showFloatingCards: boolean;
  FloatingCards: React.ComponentType<AfricaMapFloatingCardsProps>;
  floatingProps: AfricaMapFloatingCardsProps;
}

export const AfricaMapOverlayPanels: React.FC<AfricaMapOverlayPanelsProps> = ({
  showDeck,
  DeckPanel,
  deckProps,
  showMineralsInspector,
  MineralsInspector,
  mineralsProps,
  showFloatingCards,
  FloatingCards,
  floatingProps,
}) => (
  <>
    <AnimatePresence>
      {showDeck && (
        <Suspense fallback={null}>
          <DeckPanel {...deckProps} />
        </Suspense>
      )}
    </AnimatePresence>

    <AnimatePresence>
      {showMineralsInspector && (
        <Suspense fallback={null}>
          <MineralsInspector {...mineralsProps} />
        </Suspense>
      )}
    </AnimatePresence>

    {showFloatingCards && (
      <Suspense fallback={null}>
        <FloatingCards {...floatingProps} />
      </Suspense>
    )}
  </>
);

export default AfricaMapOverlayPanels;
