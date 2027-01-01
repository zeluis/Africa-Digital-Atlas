import type { AkpDatasetRecord } from '../../data/akpRegistry241';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import type { SearchItemType } from './searchIndexBuilder';

export interface ExecuteSearchSelectionParams {
  item: SearchItemType;
  addRecentSearch: (term: string) => void;
  onSelectCountry: (id: string) => void;
  onSelectIndicator: (id: string) => void;
  onSelectTab?: (tab: string) => void;
  onToggleTheme?: () => void;
  onClose: () => void;
  resolveDatasetRoute?: (dataset: AkpDatasetRecord) => string;
}

export function executeSearchSelection({
  item,
  addRecentSearch,
  onSelectCountry,
  onSelectIndicator,
  onSelectTab,
  onToggleTheme,
  onClose,
  resolveDatasetRoute,
}: ExecuteSearchSelectionParams): void {
  if (item.type === 'command') {
    addRecentSearch(item.data.title);
    if (item.data.action === 'toggleTheme') onToggleTheme?.();
    else if (item.data.action === 'openAfcfta') atlasModalStore.openAfcftaSimulator();
    else if (item.data.action === 'openAcademicExport') atlasModalStore.openAcademicExport();
    else if (item.data.action === 'openDoiVerification') atlasModalStore.openDoiVerification();
    else navigateToAtlasRoute(item.data.tab, onSelectTab);
    onClose();
  } else if (item.type === 'entity') {
    addRecentSearch(item.data.name);
    onSelectCountry(item.data.id);
    onClose();
  } else if (item.type === 'admin1') {
    addRecentSearch(item.data.name);
    const iso = item.data.iso3 || item.data.parent;
    const target = `map?country=${encodeURIComponent(iso)}&admin1=${encodeURIComponent(item.data.name)}`;
    if (onSelectTab) onSelectTab(target);
    else onSelectCountry(iso);
    onClose();
  } else if (item.type === 'bloc') {
    addRecentSearch(item.data.shortName);
    navigateToAtlasRoute(`blocs?bloc=${encodeURIComponent(item.data.id)}`, onSelectTab);
    onClose();
  } else if (item.type === 'region') {
    addRecentSearch(item.data.region);
    navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.region)}`, onSelectTab);
    onClose();
  } else if (item.type === 'mineral') {
    addRecentSearch(`${item.data.deposit.mineral} (${item.data.countryName})`);
    navigateToAtlasRoute(`countries/${encodeURIComponent(item.data.iso3)}?tab=economy`, onSelectTab);
    onClose();
  } else if (item.type === 'dataset') {
    addRecentSearch(item.data.title);
    const route = resolveDatasetRoute
      ? resolveDatasetRoute(item.data)
      : item.data.choroplethMetricId
        ? `map?metric=${encodeURIComponent(item.data.choroplethMetricId)}`
        : `pillars?pillar=${encodeURIComponent(item.data.pillar)}`;
    navigateToAtlasRoute(route, onSelectTab);
    onClose();
  } else if (item.type === 'kingdom') {
    addRecentSearch(item.data.name);
    navigateToAtlasRoute(`archival-cartography?tab=kingdoms&kingdom=${item.data.id}`, onSelectTab);
    onClose();
  } else if (item.type === 'toponym') {
    addRecentSearch(item.data.antiqueName);
    navigateToAtlasRoute(`archival-cartography?tab=curtain&toponym=${encodeURIComponent(item.data.antiqueName)}`, onSelectTab);
    onClose();
  } else if (item.type === 'corridor') {
    addRecentSearch(item.data.corridor.name);
    if (item.data.source === 'precolonial') {
      const kId = item.data.corridor.kingdomId;
      navigateToAtlasRoute(
        kId ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(kId)}` : 'archival-cartography?tab=kingdoms',
        onSelectTab
      );
    } else {
      navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.corridor.region)}?section=afcfta`, onSelectTab);
    }
    onClose();
  } else if (item.type === 'powerPool') {
    addRecentSearch(item.data.pool.acronym);
    navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.region)}?section=power-pools`, onSelectTab);
    onClose();
  } else if (item.type === 'ethnic') {
    addRecentSearch(item.data.name);
    navigateToAtlasRoute(`ethnic-tree?group=${encodeURIComponent(item.data.name || item.data.id)}`, onSelectTab);
    onClose();
  } else if (item.type === 'port') {
    addRecentSearch(item.data.name);
    navigateToAtlasRoute(`slave-trade?subtab=ports&port=${encodeURIComponent(item.data.id)}`, onSelectTab);
    onClose();
  } else if (item.type === 'language') {
    addRecentSearch(item.data.language);
    navigateToAtlasRoute(`languages?lang=${item.data.id}`, onSelectTab);
    onClose();
  } else if (item.type === 'indicator') {
    addRecentSearch(item.data.name);
    onSelectIndicator(item.data.id);
    onClose();
  } else if (item.type === 'heritage') {
    addRecentSearch(item.data.name);
    if (item.data.whcId && onSelectTab) onSelectTab(`heritage?id=${item.data.whcId}`);
    else onSelectCountry(item.data.entityId);
    onClose();
  } else if (item.type === 'iconography') {
    addRecentSearch(item.data.title);
    if (onSelectTab) onSelectTab(`iconography?plate=${item.data.objectId}`);
    onClose();
  } else if (item.type === 'castas') {
    addRecentSearch(item.data.title);
    if (onSelectTab) onSelectTab(`iconography?castas=${item.data.id}`);
    onClose();
  } else if (item.type === 'report') {
    addRecentSearch(item.data.title);
    if (onSelectTab) onSelectTab(item.data.id);
    onClose();
  } else if (item.type === 'workingPaper') {
    addRecentSearch(item.data.title);
    atlasModalStore.openWorkingPapers();
    onClose();
  }
}
