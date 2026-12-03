import React from 'react';

export function getSplitViewerMinimapBottomClass(isStripOpen: boolean): string {
  return isStripOpen ? 'bottom-[102px]' : 'bottom-4';
}

export interface SplitViewerShellProps {
  isInspectorOpen: boolean;
  hasOpenLeftRail?: boolean;
  leftRail?: React.ReactNode;
  canvas: React.ReactNode;
  inspector?: React.ReactNode;
  inspectorAriaLabel?: string;
  className?: string;
  canvasClassName?: string;
  inspectorClassName?: string;
}

/**
 * Shared split-viewer container enforcing exact lg:w-7/12 xl:w-2/3 vs lg:w-5/12 xl:w-1/3 proportions
 * with zero horizontal gap and flush border seam across archival plate and cartographic viewers.
 */
export const SplitViewerShell: React.FC<SplitViewerShellProps> = ({
  isInspectorOpen,
  hasOpenLeftRail = false,
  leftRail,
  canvas,
  inspector,
  inspectorAriaLabel = 'Dossier and Scholarly Metadata',
  className = '',
  canvasClassName = '',
  inspectorClassName = '',
}) => {
  const canvasWidthClass = isInspectorOpen
    ? hasOpenLeftRail
      ? 'min-w-0 flex-1 border-b lg:border-b-0 lg:border-r border-stone-200/90 dark:border-stone-800'
      : 'w-full lg:w-7/12 xl:w-2/3 border-b lg:border-b-0 lg:border-r border-stone-200/90 dark:border-stone-800'
    : 'w-full flex-1 min-w-0';

  return (
    <div className={`flex-1 min-h-0 overflow-hidden relative flex flex-col lg:flex-row ${className}`.trim()}>
      {leftRail}

      <div
        className={`relative flex flex-col justify-between select-none overflow-hidden group bg-[#EFEAE1] dark:bg-[#121110] transition-all duration-300 h-full min-h-0 ${canvasWidthClass} ${canvasClassName}`.trim()}
      >
        {canvas}
      </div>

      {isInspectorOpen && inspector && (
        <aside
          aria-label={inspectorAriaLabel}
          className={`w-full lg:w-5/12 xl:w-1/3 bg-[#FAF8F5] dark:bg-[#161413] flex flex-col shrink-0 h-full min-h-0 max-h-full border-t lg:border-t-0 border-stone-200/90 dark:border-stone-800 text-stone-900 dark:text-stone-100 overflow-hidden relative ${inspectorClassName}`.trim()}
        >
          {inspector}
        </aside>
      )}
    </div>
  );
};

export default SplitViewerShell;
