import React from 'react';
import { atlas } from '../../data/atlas-store';
import { CountrySilhouette } from '../CountrySilhouette';
import { CountryFlag } from '../CountryFlag';
import { RegionalHistoricCorridorsSection } from '../RegionalHistoricCorridorsSection';
import {
  Globe2,
  Compass,
  Layers,
  Award,
  ArrowRight,
  Landmark,
  Anchor,
} from 'lucide-react';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';
import {
  GEO_TYPE_KEY,
  GOVERNMENT_TYPE_KEY,
  UN_STATUS_KEY,
  localizeRegion,
  translateEditorialLookup,
} from '../../data/countryMetadataI18n';
import {
  C_AMBER_BTN,
  C_BODY,
  C_EM_BOX,
  C_FOOT_ROW,
  C_H3_XL,
  C_H4_MD,
  C_H4_SM,
  C_HDR_WRAP,
  C_LBL_600,
  C_ROW_B,
  C_TILE_XL,
  C_TITLE_2XS,
  C_VAL_BASE,
  C_VAL_SM,
  formatPctMetric,
  type PillarSectionCommonProps,
} from './pillarSectionShared';
import { PeoplePillarSection } from './PeoplePillarSection';

export type { PillarSectionCommonProps };
export { PeoplePillarSection };

export const GeographyPillarSection: React.FC<PillarSectionCommonProps> = ({
  currentEntity,
  headerData,
  silhouette,
  tonalBadgeText,
  calmClass,
  onSelectCountry,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const ph = (k: string) => _ed(`tp_ph.${k}`);
  const fmtNum = useFormatNumber();
  const forestCoverDisplay = formatPctMetric(
    currentEntity.facts?.forestCover,
    atlas.getIndicatorValue(currentEntity.id, 'AG.LND.FRST.ZS')
  );
  const arableLandDisplay = formatPctMetric(
    currentEntity.facts?.arableLand,
    atlas.getIndicatorValue(currentEntity.id, 'AG.LND.AGRI.ZS')
  );
  const coastlineDisplay =
    silhouette?.shapeType === 'landlocked'
      ? ph('landlocked')
      : currentEntity.facts?.coastline || ph('littoral');
  const timezoneDisplay = headerData?.utcOffset
    ? `${headerData.utcOffset}${headerData.timeZoneAbbr ? ` (${headerData.timeZoneAbbr})` : ''}`
    : '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className={C_HDR_WRAP}>
              <div className="space-y-1">
                <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  {ph('geo_eyebrow')}
                </span>
                <h3 className={C_H3_XL}>
                  <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{ph('geo_title').replace('{name}', currentEntity.name)}</span>
                </h3>
              </div>
            </div>

            <p className={C_BODY}>
              {ph('geo_desc').replace('{name}', currentEntity.name)}
            </p>
          </div>

          <div className={C_FOOT_ROW}>
            <span className="text-zinc-700 dark:text-zinc-300">
              {currentEntity.landAreaKm2 ? ph('geo_surface_val').replace('{area}', fmtNum(currentEntity.landAreaKm2)) : ph('geo_surface_na')}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 capitalize">
              {ph('geo_state_type').replace(
                '{type}',
                translateEditorialLookup(GEO_TYPE_KEY, currentEntity.geographicType, _ed)
              )}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900/60 bg-linear-to-br from-emerald-50/70 via-white to-emerald-50/40 dark:from-emerald-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-emerald-200/60 dark:border-emerald-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-800/80 shrink-0">
                  <Globe2 className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs font-mono uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 block">
                    {ph('geo_mat_eyebrow')}
                  </span>
                  <h4 className={C_H4_MD}>
                    {ph('geo_mat_title')}
                  </h4>
                </div>
              </div>
              <span className="text-3xs font-mono font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                {currentEntity.subregion}
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {ph('geo_mat_desc')
                .replace('{forest}', forestCoverDisplay)
                .replace('{region}', localizeRegion(currentEntity.region, tOr))}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40 text-center">
            <div className={C_EM_BOX}>
              <div className={C_LBL_600}>{ph('lbl_capital')}</div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">{headerData?.capital || currentEntity.capital || '—'}</div>
            </div>
            <div className={C_EM_BOX}>
              <div className={C_LBL_600}>{ph('lbl_forest')}</div>
              <div className="text-xs font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-0.5">{forestCoverDisplay}</div>
            </div>
            <div className={C_EM_BOX}>
              <div className={C_LBL_600}>{ph('lbl_coastline')}</div>
              <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate mt-0.5">{coastlineDisplay}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-5 shadow-sm">
            <div className={C_ROW_B}>
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className={C_H4_SM}>
                  {ph('geo_sil_h4')}
                </h4>
              </div>
              <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">Natural Earth 50m</span>
            </div>

            <div className="flex justify-center items-center py-4 bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl border border-zinc-100 dark:border-zinc-800/80">
              <CountrySilhouette entityId={currentEntity.id} size="lg" interactive={true} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className={C_TILE_XL}>
                <div className={C_LBL_600}>{ph('geo_center')}</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {silhouette?.geoCenter ? `${silhouette.geoCenter.lat.toFixed(2)}°N, ${silhouette.geoCenter.lng.toFixed(2)}°E` : tOr('pillars.status_documented', 'Documented')}
                </div>
              </div>
              <div className={C_TILE_XL}>
                <div className={C_LBL_600}>{tOr('country.capital_city', 'Capital City')}</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {headerData?.capital || currentEntity.capital || '—'}
                </div>
              </div>
              <div className={C_TILE_XL}>
                <div className={C_LBL_600}>{ph('lbl_subregion')}</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {currentEntity.subregion}
                </div>
              </div>
              <div className={C_TILE_XL}>
                <div className={C_LBL_600}>{ph('lbl_timezone')}</div>
                <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                  {timezoneDisplay}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 space-y-5 shadow-sm">
            <div className={C_ROW_B}>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h4 className={C_H4_SM}>
                  {ph('geo_basins_h4')}
                </h4>
              </div>
              <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">{ph('geo_unsd')}</span>
            </div>

            <div className="space-y-3">
              <div className={`p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 space-y-1.5 ${calmClass}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">{ph('geo_watershed')}</span>
                  <span className="text-3xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold">{ph('geo_transboundary')}</span>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {ph('geo_watershed_desc').replace('{region}', localizeRegion(currentEntity.region, tOr))}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-3xs uppercase font-mono text-zinc-500">{ph('geo_canopy')}</span>
                  <span className={C_VAL_BASE}>
                    {forestCoverDisplay}
                  </span>
                  <span className="text-3xs text-zinc-500 mt-1">WDI AG.LND.FRST.ZS</span>
                </div>
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-3xs uppercase font-mono text-zinc-500">{ph('geo_agri')}</span>
                  <span className={C_VAL_BASE}>
                    {arableLandDisplay}
                  </span>
                  <span className="text-3xs text-zinc-500 mt-1">WDI AG.LND.AGRI.ZS</span>
                </div>
                <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col justify-between ${calmClass}`}>
                  <span className="text-3xs uppercase font-mono text-zinc-500">{ph('geo_coast_status')}</span>
                  <span className={C_VAL_BASE}>
                    {silhouette?.shapeType === 'landlocked' ? ph('landlocked') : (currentEntity.facts?.coastline || ph('littoral_reach'))}
                  </span>
                  <span className="text-3xs text-zinc-500 mt-1">{ph('geo_waters_sub')}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-display text-zinc-800 dark:text-zinc-200">
                  {ph('geo_partners').replace('{region}', localizeRegion(currentEntity.region, tOr))}
                </span>
                <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">{ph('click_inspect')}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {atlas.getEntitiesByRegion(currentEntity.region).slice(0, 8).map(neighbor => (
                  <button
                    type="button"
                    key={neighbor.id}
                    onClick={() => onSelectCountry(neighbor.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      neighbor.id === currentEntity.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    <CountryFlag entityId={neighbor.id} size="sm" />
                    <span>{neighbor.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const HistoryPillarSection: React.FC<
  PillarSectionCommonProps & { kingdomsRoute?: string }
> = ({
  currentEntity,
  headerData,
  tonalBadgeText,
  calmClass,
  kingdomsRoute = 'archival-cartography?tab=kingdoms',
  onNavigateTab,
}) => {
  const _ed = useLocaleNamespace('editorial');
  const ph = (k: string) => _ed(`tp_ph.${k}`);
  const independenceDisplay = headerData?.independenceDate || currentEntity.independenceYear || '—';
  const unMemberDisplay = headerData?.unMemberDate || '—';

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div
          className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between ${calmClass}`}
        >
          <div className="space-y-3">
            <div className={C_HDR_WRAP}>
              <div className="space-y-1">
                <span className={`text-3xs font-mono font-bold uppercase tracking-wider block ${tonalBadgeText}`}>
                  {ph('hist_eyebrow')}
                </span>
                <h3 className={C_H3_XL}>
                  <Landmark className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{ph('hist_title').replace('{name}', currentEntity.name)}</span>
                </h3>
              </div>
            </div>

            <p className={C_BODY}>
              {ph('hist_desc')}
            </p>
          </div>

          <div className={C_FOOT_ROW}>
            <span className="text-amber-800 dark:text-amber-300">
              {ph('hist_proclaimed').replace('{date}', String(independenceDisplay))}
            </span>
            <span className="text-zinc-400" aria-hidden="true">·</span>
            <span className="text-zinc-700 dark:text-zinc-300">
              {ph('hist_un_admit').replace('{date}', String(unMemberDisplay))}
            </span>
          </div>
        </div>

        <div className="rounded-3xl border border-amber-200/80 dark:border-amber-900/60 bg-linear-to-br from-amber-50/70 via-white to-amber-50/40 dark:from-amber-950/30 dark:via-zinc-950 dark:to-zinc-900 p-6 md:p-7 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-amber-200/60 dark:border-amber-800/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800/80 shrink-0">
                  <Anchor className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-3xs font-mono uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 block">
                    {ph('hist_arc_eyebrow')}
                  </span>
                  <h4 className={C_H4_MD}>
                    {ph('hist_arc_title')}
                  </h4>
                </div>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('slave-trade')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                >
                  <span>{ph('btn_launch')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {ph('hist_arc_desc')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/40">
            <button
              type="button"
              onClick={() => onNavigateTab?.('slave-trade')}
              className={C_AMBER_BTN}
            >
              <div className={C_TITLE_2XS}>
                {ph('tile_voyages_t')}
              </div>
              <div className="text-3xs text-zinc-500 truncate">{ph('tile_voyages_s')}</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.(kingdomsRoute)}
              className={C_AMBER_BTN}
            >
              <div className={C_TITLE_2XS}>
                {ph('tile_kingdoms_t')}
              </div>
              <div className="text-3xs text-zinc-500 truncate">{ph('tile_kingdoms_s')}</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('african-development-foundations')}
              className={C_AMBER_BTN}
            >
              <div className={C_TITLE_2XS}>
                {ph('tile_foundations_t')}
              </div>
              <div className="text-3xs text-zinc-500 truncate">{ph('tile_foundations_s')}</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab?.('research-directory')}
              className={C_AMBER_BTN}
            >
              <div className={C_TITLE_2XS}>
                {ph('tile_dir_t')}
              </div>
              <div className="text-3xs text-zinc-500 truncate">{ph('tile_dir_s')}</div>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 space-y-5 shadow-sm">
            <div className={C_ROW_B}>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <h4 className={C_H4_SM}>
                  {ph('hist_const_h4')}
                </h4>
              </div>
              <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{ph('hist_treaty_reg')}</span>
            </div>

            <div className="space-y-3 text-xs">
              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-3xs font-mono text-zinc-500 uppercase">{ph('hist_indep_lbl')}</div>
                <div className={C_VAL_SM}>
                  {independenceDisplay}
                </div>
                <div className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">
                  {headerData?.independenceFrom ? ph('hist_indep_from').replace('{from}', headerData.independenceFrom) : ph('hist_indep_fallback')}
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-3xs font-mono text-zinc-500 uppercase">{ph('hist_un_lbl')}</div>
                <div className={C_VAL_SM}>
                  {unMemberDisplay}
                </div>
                <div className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">
                  {headerData?.unStatus
                    ? translateEditorialLookup(UN_STATUS_KEY, headerData.unStatus, _ed)
                    : ph('hist_un_fallback')}
                </div>
              </div>

              <div className={`p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 ${calmClass}`}>
                <div className="text-3xs font-mono text-zinc-500 uppercase">{ph('hist_gov_lbl')}</div>
                <div className={C_VAL_SM}>
                  {headerData?.governmentType || currentEntity.governmentType
                    ? translateEditorialLookup(
                        GOVERNMENT_TYPE_KEY,
                        headerData?.governmentType || currentEntity.governmentType,
                        _ed
                      )
                    : '—'}
                </div>
                <div className="text-2xs text-zinc-600 dark:text-zinc-400 mt-1">
                  {ph('hist_gov_desc')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <RegionalHistoricCorridorsSection region={currentEntity.region} />
        </div>
      </div>
    </div>
  );
};


export interface PhysicalHumanPillarSwitchProps extends PillarSectionCommonProps {
  activePillar: 'geography' | 'history' | 'people';
  kingdomsRoute: string;
  ethnicTreeRoute: string;
}

export const PhysicalHumanPillarSwitch: React.FC<PhysicalHumanPillarSwitchProps> = ({
  activePillar,
  kingdomsRoute,
  ethnicTreeRoute,
  ...commonProps
}) => {
  switch (activePillar) {
    case 'geography':
      return <GeographyPillarSection {...commonProps} />;
    case 'history':
      return <HistoryPillarSection {...commonProps} kingdomsRoute={kingdomsRoute} />;
    case 'people':
      return <PeoplePillarSection {...commonProps} ethnicTreeRoute={ethnicTreeRoute} />;
    default:
      return null;
  }
};

export default PhysicalHumanPillarSwitch;
