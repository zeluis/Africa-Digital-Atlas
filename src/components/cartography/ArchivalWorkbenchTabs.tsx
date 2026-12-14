import React from 'react';
import { Compass, SlidersHorizontal, Wind } from 'lucide-react';
import { AtlasTabList } from '../common/AtlasTabList';

export type ArchivalWorkbenchTab = 'curtain' | 'streamlines' | 'kingdoms';

interface ArchivalWorkbenchTabsProps {
  activeTab: ArchivalWorkbenchTab;
  onSelectTab: (tab: ArchivalWorkbenchTab) => void;
  curtainLabel?: string;
  kingdomsCount?: number;
}

const TAB_ACTIVE_STYLE: Record<ArchivalWorkbenchTab, string> = {
  curtain: 'bg-amber-700 text-white shadow-xs',
  streamlines: 'bg-cyan-700 text-white shadow-xs',
  kingdoms: 'bg-purple-700 text-white shadow-xs',
};

export const ArchivalWorkbenchTabs: React.FC<ArchivalWorkbenchTabsProps> = ({
  activeTab,
  onSelectTab,
  curtainLabel = 'Map Curtain',
  kingdomsCount,
}) => {
  const kingdomLabel = kingdomsCount !== undefined ? `Kingdoms (${kingdomsCount})` : 'Kingdoms';

  return (
    <AtlasTabList<ArchivalWorkbenchTab>
      ariaLabel="Archival cartography workbench modes"
      className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark"
      value={activeTab}
      onChange={onSelectTab}
      items={[
        {
          id: 'curtain',
          tabId: 'archival-workbench-tab-curtain',
          controlsId: 'archival-workbench-panel-curtain',
          label: curtainLabel,
          icon: <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />,
        },
        {
          id: 'streamlines',
          tabId: 'archival-workbench-tab-streamlines',
          controlsId: 'archival-workbench-panel-streamlines',
          label: 'Streamlines',
          icon: <Wind className="w-3 h-3 text-cyan-400" aria-hidden="true" />,
        },
        {
          id: 'kingdoms',
          tabId: 'archival-workbench-tab-kingdoms',
          controlsId: 'archival-workbench-panel-kingdoms',
          label: kingdomLabel,
          icon: <Compass className="w-3 h-3 text-purple-400" aria-hidden="true" />,
        },
      ]}
      getTabClassName={(item, isActive) =>
        `flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-3xs font-mono font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isActive
            ? TAB_ACTIVE_STYLE[item.id]
            : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
        }`
      }
      renderItem={({ item }) => (
        <>
          {item.icon}
          <span>{item.label}</span>
        </>
      )}
    />
  );
};

export default ArchivalWorkbenchTabs;
