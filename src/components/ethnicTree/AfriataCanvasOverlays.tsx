import React, { Suspense } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { VBW, VBH } from '../../data/afriataMasterTreeData';
import type { SelectedEntityData } from './afriataExplorerMaps';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
import { RadialTreeSkeleton } from './RadialTreeSkeleton';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const loadMolecularMigrationOverlay = () => import('./MolecularMigrationOverlay');
const MolecularMigrationDrawer = lazyWithRetry(
  () => loadMolecularMigrationOverlay().then((mod) => ({ default: mod.MolecularMigrationDrawer })),
  'MolecularMigrationDrawer'
);
const MolecularMigrationCanvasLayer = lazyWithRetry(
  () => loadMolecularMigrationOverlay().then((mod) => ({ default: mod.MolecularMigrationCanvasLayer })),
  'MolecularMigrationCanvasLayer'
);

interface AfriataCanvasVectorOverlaysProps {
  selectedEntity: SelectedEntityData | null;
  isMolecularOverlayOpen: boolean;
  selectedMolecularNode: MolecularDivergenceNode | null;
  onSelectMolecularNode: React.Dispatch<React.SetStateAction<MolecularDivergenceNode | null>>;
  panToCoordinates: (x: number, y: number, zoom?: number, opts?: { xOffset?: number }) => void;
}

export const AfriataCanvasVectorOverlays: React.FC<AfriataCanvasVectorOverlaysProps> = React.memo(({
  selectedEntity,
  isMolecularOverlayOpen,
  selectedMolecularNode,
  onSelectMolecularNode,
  panToCoordinates,
}) => (
  <>
    {/* Interactivity Overlay Layer (Reticle & Highlight Rings) */}
    {selectedEntity?.coords && (
      <svg
        width={VBW}
        height={VBH}
        className="absolute inset-0 pointer-events-none"
        viewBox={`0 0 ${VBW} ${VBH}`}
      >
        <g transform={`translate(${selectedEntity.coords.x}, ${selectedEntity.coords.y})`}>
          <circle
            cx={0}
            cy={0}
            r={selectedEntity.coords.r + 10}
            fill="none"
            stroke="#E67E48"
            strokeWidth="3.5"
            className="motion-safe:animate-pulse"
          />
          <circle
            cx={0}
            cy={0}
            r={selectedEntity.coords.r + 20}
            fill="none"
            stroke="#E67E48"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
        </g>
      </svg>
    )}

    {/* Molecular Anthropology & Genetic Migration Canvas Vector Layer */}
    {isMolecularOverlayOpen && (
      <svg
        width={VBW}
        height={VBH}
        className="absolute inset-0 pointer-events-auto z-50 overflow-visible"
        viewBox={`0 0 ${VBW} ${VBH}`}
      >
        <Suspense fallback={null}>
          <MolecularMigrationCanvasLayer
            isVisible={isMolecularOverlayOpen}
            selectedNode={selectedMolecularNode}
            onSelectNode={onSelectMolecularNode}
            zoomToCoords={(x, y) => panToCoordinates(x, y, 2.2, { xOffset: 0 })}
          />
        </Suspense>
      </svg>
    )}
  </>
));

interface AfriataStageScreenOverlaysProps {
  isMolecularOverlayOpen: boolean;
  onToggleMolecularOverlay: () => void;
  selectedMolecularNode: MolecularDivergenceNode | null;
  onSelectMolecularNode: React.Dispatch<React.SetStateAction<MolecularDivergenceNode | null>>;
  panToCoordinates: (x: number, y: number, zoom?: number, opts?: { xOffset?: number }) => void;
  isSvgLoading: boolean;
  canvasBg: 'parchment' | 'white' | 'sepia';
  showPinchFeedback: boolean;
  isPinching: boolean;
  zoom: number;
}

export const AfriataStageScreenOverlays: React.FC<AfriataStageScreenOverlaysProps> = React.memo(({
  isMolecularOverlayOpen,
  onToggleMolecularOverlay,
  selectedMolecularNode,
  onSelectMolecularNode,
  panToCoordinates,
  isSvgLoading,
  canvasBg,
  showPinchFeedback,
  isPinching,
  zoom,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
  <>
    {isMolecularOverlayOpen && (
      <Suspense fallback={null}>
        <MolecularMigrationDrawer
          isVisible={isMolecularOverlayOpen}
          onToggle={onToggleMolecularOverlay}
          selectedNode={selectedMolecularNode}
          onSelectNode={onSelectMolecularNode}
          zoomToCoords={(x, y) => panToCoordinates(x, y, 2.2, { xOffset: 0 })}
        />
      </Suspense>
    )}

    <AnimatePresence>
      {isSvgLoading && (
        <m.div
          key="radial-tree-canvas-skeleton"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          }}
          className="absolute inset-0 z-40 w-full h-full pointer-events-none"
        >
          <RadialTreeSkeleton canvasBg={canvasBg} />
        </m.div>
      )}
    </AnimatePresence>

    <AnimatePresence>
      {(showPinchFeedback || isPinching) && (
        <m.div
          initial={{ opacity: 0, scale: 0.85, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -8, transition: { duration: 0.3 } }}
          transition={{ type: 'spring', damping: 20, stiffness: 350 }}
          className="absolute top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className="px-4 py-2 rounded-2xl bg-stone-900/95 text-amber-200 border border-amber-500/40 shadow-2xl flex items-center gap-2 text-xs font-mono font-bold tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 motion-safe:animate-spin-3s" />
            <span>{ed('ethnic_tree.zoom_scale_label')}</span>
            <span className="text-white text-sm font-black">{Math.round(zoom * 100)}%</span>
            {zoom < 0.8 && (
              <span className="text-3xs text-amber-400/80 uppercase font-sans font-normal ml-1">
                {ed('ethnic_tree.overview_lod')}
              </span>
            )}
          </div>
        </m.div>
      )}
    </AnimatePresence>
  </>
  );
});
