import { atlas } from '../../data/atlas-store';
import { CountryHeaderMetadata } from '../../data/countryHeaderData';
import { AtlasEntity, HeritageSite } from '../../data/types';
import {
  GEO_TYPE_KEY,
  GOVERNMENT_TYPE_KEY,
  INCOME_LEVEL_KEY,
  UN_STATUS_KEY,
  translateEditorialLookup,
  type EditorialTranslator,
} from '../../data/countryMetadataI18n';
import type { PillarIndicatorDeckItem } from './PillarIndicatorDeck';

export interface BuildPillarIndicatorsParams {
  entity: AtlasEntity;
  primaryIndicatorIds: string[];
  headerData?: CountryHeaderMetadata;
  heritageSites: HeritageSite[];
  tOr: (key: string, enExact: string) => string;
  e: EditorialTranslator;
  fmtNum: (value: number, options?: Intl.NumberFormatOptions) => string;
}

export function buildPillarIndicators({
  entity,
  primaryIndicatorIds,
  headerData,
  heritageSites,
  tOr,
  e,
  fmtNum,
}: BuildPillarIndicatorsParams): PillarIndicatorDeckItem[] {
  const stDoc = tOr('pillars.status_documented', 'Documented');
  const stVer = tOr('pillars.status_verified', 'Verified');
  const stObs = tOr('pillars.status_observed', 'Observed');
  const stLive = tOr('pillars.status_live', 'Live Index');
  const stProxy = tOr('pillars.status_proxy', 'Proxy Series');
  const stUnavail = tOr('pillars.status_unavailable', 'Unavailable');
  const undoc = tOr('pillars.undocumented', 'Undocumented');

  return primaryIndicatorIds.map((indId) => {
    const def = atlas.getIndicator(indId);
    const rawVal = atlas.getIndicatorValue(entity.id, indId);

    switch (indId) {
      case 'INDEPENDENCE_YEAR': {
        const dateStr =
          headerData?.independenceDate ||
          (entity.independenceYear ? String(entity.independenceYear) : undoc);
        const fromStr = headerData?.independenceFrom
          ? e('pillars.ind_indep_from').replace('{from}', headerData.independenceFrom)
          : e('pillars.ind_indep_proclaimed');
        return {
          id: indId,
          name: e('pillars.ind_indep_name'),
          domain: tOr('pillars.dom_history', 'History'),
          unit: e('pillars.unit_national_day'),
          formattedValue: dateStr,
          subtext: fromStr,
          source: 'Official State Gazette / UN Treaty',
          status: dateStr === undoc ? stUnavail : stDoc,
        };
      }

      case 'UN_MEMBER_DATE': {
        const dateStr = headerData?.unMemberDate || entity.unMemberDate || undoc;
        const statusStr = headerData?.unStatus
          ? translateEditorialLookup(UN_STATUS_KEY, headerData.unStatus, e)
          : e('pillars.ind_un_default');
        return {
          id: indId,
          name: e('pillars.ind_un_name'),
          domain: tOr('pillars.dom_history', 'History'),
          unit: e('pillars.unit_general_assembly'),
          formattedValue: dateStr,
          subtext: statusStr,
          source: 'United Nations (UNGA)',
          status: dateStr === undoc ? stUnavail : stVer,
        };
      }

      case 'PEACE_INDEX': {
        return {
          id: indId,
          name: e('pillars.ind_gpi_name'),
          domain: tOr('pillars.dom_gov_peace', 'Governance & Peace'),
          unit: e('pillars.unit_gpi_score'),
          formattedValue: rawVal !== null ? rawVal.toFixed(2) : 'N/A',
          subtext: e('pillars.ind_gpi_sub'),
          source: 'Institute for Economics & Peace',
          status: rawVal !== null ? stLive : stUnavail,
        };
      }

      case 'CONFLICT_EVENTS': {
        return {
          id: indId,
          name: e('pillars.ind_iiag_name'),
          domain: tOr('pillars.dom_institutions', 'Institutions'),
          unit: e('pillars.unit_score_100'),
          formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
          subtext: e('pillars.ind_iiag_sub').replace(
            '{regime}',
            translateEditorialLookup(GOVERNMENT_TYPE_KEY, entity.governmentType, e)
          ),
          source: 'Mo Ibrahim Foundation',
          status: rawVal !== null ? stProxy : stUnavail,
        };
      }

      case 'LAND_AREA': {
        return {
          id: indId,
          name: e('pillars.ind_land_name'),
          domain: tOr('pillars.dom_geography', 'Geography'),
          unit: 'km²',
          formattedValue: entity.landAreaKm2 ? `${fmtNum(entity.landAreaKm2)} km²` : 'N/A',
          subtext: e('pillars.ind_land_sub')
            .replace('{morph}', translateEditorialLookup(GEO_TYPE_KEY, entity.geographicType, e))
            .replace('{sub}', entity.subregion || ''),
          source: 'UN Statistics Division / FAO',
          status: entity.landAreaKm2 ? stDoc : stUnavail,
        };
      }

      case 'FOREST_COVER': {
        const parsedFact = entity.facts?.forestCover ? parseFloat(entity.facts.forestCover) : NaN;
        const val = rawVal ?? (!isNaN(parsedFact) ? parsedFact : null);
        return {
          id: indId,
          name: e('pillars.ind_forest_name'),
          domain: tOr('pillars.dom_ecology', 'Ecology'),
          unit: e('pillars.unit_pct_land'),
          formattedValue: val !== null ? `${val.toFixed(1)}%` : 'N/A',
          subtext: entity.name === 'Gabon' ? e('pillars.ind_forest_gabon') : e('pillars.ind_forest_default'),
          source: 'FAO Global Forest Assessment',
          status: val !== null ? stVer : stUnavail,
        };
      }

      case 'ARABLE_LAND': {
        return {
          id: indId,
          name: e('pillars.ind_arable_name'),
          domain: tOr('pillars.dom_geography', 'Geography'),
          unit: e('pillars.unit_pct_land'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_arable_sub'),
          source: 'FAO / World Bank WDI',
          status: rawVal !== null ? stObs : stUnavail,
        };
      }

      case 'POPULATION': {
        const popNum = rawVal !== null ? rawVal * 1e6 : null;
        return {
          id: indId,
          name: e('pillars.ind_pop_name'),
          domain: tOr('pillars.dom_demography', 'Demography'),
          unit: e('pillars.unit_inhabitants'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(2)}M` : 'N/A',
          subtext:
            popNum !== null
              ? e('pillars.ind_pop_sub').replace('{count}', fmtNum(popNum, { maximumFractionDigits: 0 }))
              : e('pillars.ind_series_pending'),
          source: 'UN DESA / World Bank',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'MEDIAN_AGE': {
        return {
          id: indId,
          name: e('pillars.ind_median_age_name'),
          domain: tOr('pillars.dom_demography', 'Demography'),
          unit: e('pillars.unit_years'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} ${tOr('pillars.yrs_short', 'yrs')}` : 'N/A',
          subtext: e('pillars.ind_median_age_sub'),
          source: 'UN Population Division',
          status: rawVal !== null ? stLive : stUnavail,
        };
      }

      case 'LIFE_EXPECTANCY': {
        return {
          id: indId,
          name: e('pillars.ind_life_exp_name'),
          domain: tOr('pillars.dom_health', 'Health'),
          unit: e('pillars.unit_years'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)} ${tOr('pillars.yrs_short', 'yrs')}` : 'N/A',
          subtext: e('pillars.ind_life_exp_sub'),
          source: 'WHO / World Bank WDI',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'HDI': {
        return {
          id: indId,
          name: e('pillars.ind_hdi_name'),
          domain: tOr('pillars.dom_development', 'Development'),
          unit: e('pillars.unit_index_0_1'),
          formattedValue: rawVal !== null ? rawVal.toFixed(3) : 'N/A',
          subtext: e('pillars.ind_hdi_sub').replace(
            '{level}',
            translateEditorialLookup(INCOME_LEVEL_KEY, entity.incomeLevel, e)
          ),
          source: 'UNDP Human Development Report',
          status: rawVal !== null ? stDoc : stUnavail,
        };
      }

      case 'OFFICIAL_LANGUAGES': {
        const langs = entity.languages.official.join(', ');
        return {
          id: indId,
          name: e('pillars.ind_langs_name'),
          domain: tOr('pillars.dom_languages', 'Languages'),
          unit: e('pillars.unit_state_idioms'),
          formattedValue: langs || 'N/A',
          subtext: e('pillars.ind_langs_sub').replace('{count}', String(entity.languages.official.length)),
          source: 'National Constitution',
          status: langs ? stDoc : stUnavail,
        };
      }

      case 'LITERACY_RATE': {
        return {
          id: indId,
          name: e('pillars.ind_literacy_name'),
          domain: tOr('pillars.dom_education', 'Education'),
          unit: e('pillars.unit_pct_pop'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_literacy_sub'),
          source: 'UNESCO Institute for Statistics',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'HERITAGE_SITES': {
        const count = heritageSites.length;
        const sitesStr =
          count > 0
            ? heritageSites
                .map((s) => s.name.split(/[:–-]/)[0].trim())
                .slice(0, 2)
                .join(' • ')
            : e('pillars.ind_heritage_empty');
        return {
          id: indId,
          name: e('pillars.ind_heritage_name'),
          domain: tOr('pillars.dom_culture', 'Culture'),
          unit: e('pillars.unit_inscribed_sites'),
          formattedValue: `${count} ${tOr('pillars.inscribed_word', 'Inscribed')}`,
          subtext: sitesStr,
          source: 'UNESCO World Heritage Centre',
          status: stDoc,
        };
      }

      case 'CREATIVE_EXPORTS': {
        const arrivals = rawVal;
        return {
          id: indId,
          name: e('pillars.ind_tourism_name'),
          domain: tOr('pillars.dom_culture', 'Culture'),
          unit: e('pillars.unit_annual_arrivals'),
          formattedValue:
            arrivals !== null ? `${fmtNum(arrivals)} ${tOr('pillars.arrivals_word', 'arrivals')}` : 'N/A',
          subtext: e('pillars.ind_tourism_sub'),
          source: 'UN Tourism (UNWTO)',
          status: arrivals !== null ? stProxy : stUnavail,
        };
      }

      case 'RENEWABLE_ENERGY_SHARE': {
        return {
          id: indId,
          name: e('pillars.ind_renewable_name'),
          domain: tOr('pillars.dom_climate_energy', 'Climate & Energy'),
          unit: e('pillars.unit_pct_energy'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_renewable_sub'),
          source: 'IEA / World Bank WDI',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'CO2_EMISSIONS': {
        return {
          id: indId,
          name: e('pillars.ind_co2_name'),
          domain: tOr('pillars.dom_climate_env', 'Climate & Environment'),
          unit: e('pillars.unit_mt_person'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(2)} MT` : 'N/A',
          subtext: e('pillars.ind_co2_sub'),
          source: 'Global Carbon Project / WDI',
          status: rawVal !== null ? stLive : stUnavail,
        };
      }

      case 'CLIMATE_VULNERABILITY': {
        const temp = headerData?.climate?.baseTempC;
        const hasTemp = typeof temp === 'number' && !isNaN(temp);
        return {
          id: indId,
          name: e('pillars.ind_climate_name'),
          domain: tOr('pillars.dom_climate_env', 'Climate & Environment'),
          unit: e('pillars.unit_surface_mean'),
          formattedValue: hasTemp ? `${temp}°C (${((temp * 9) / 5 + 32).toFixed(0)}°F)` : 'N/A',
          subtext: e('pillars.ind_climate_sub').replace(
            '{cond}',
            headerData?.climate?.condition || e('pillars.regional_climatology')
          ),
          source: 'WMO / CRU TS Climatology',
          status: hasTemp ? stProxy : stUnavail,
        };
      }

      case 'GDP_NOMINAL': {
        const perCap = atlas.getIndicatorValue(entity.id, 'NY.GDP.PCAP.CD');
        return {
          id: indId,
          name: e('pillars.ind_gdp_name'),
          domain: tOr('pillars.dom_economy', 'Economy'),
          unit: e('pillars.unit_usd_billion'),
          formattedValue: rawVal !== null ? `$${rawVal.toFixed(2)}B` : 'N/A',
          subtext:
            perCap !== null
              ? e('pillars.ind_gdp_pc_sub').replace('{val}', `$${fmtNum(perCap)}`)
              : e('pillars.ind_gdp_pc_na'),
          source: 'World Bank WDI / IMF WEO',
          status: rawVal !== null ? stDoc : stUnavail,
        };
      }

      case 'GDP_GROWTH': {
        return {
          id: indId,
          name: e('pillars.ind_gdp_growth_name'),
          domain: tOr('pillars.dom_economy', 'Economy'),
          unit: e('pillars.unit_annual_pct'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_gdp_growth_sub'),
          source: 'IMF World Economic Outlook',
          status: rawVal !== null ? stLive : stUnavail,
        };
      }

      case 'INFLATION_RATE': {
        return {
          id: indId,
          name: e('pillars.ind_inflation_name'),
          domain: tOr('pillars.dom_economy', 'Economy'),
          unit: e('pillars.unit_annual_cpi'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_inflation_sub'),
          source: 'Central Bank / IMF WEO',
          status: rawVal !== null ? stObs : stUnavail,
        };
      }

      case 'EXTERNAL_DEBT': {
        return {
          id: indId,
          name: e('pillars.ind_debt_name'),
          domain: tOr('pillars.dom_economy', 'Economy'),
          unit: e('pillars.unit_pct_gdp'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_debt_sub'),
          source: 'IMF / World Bank Debt Portal',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'INTERNET_PENETRATION': {
        return {
          id: indId,
          name: e('pillars.ind_internet_name'),
          domain: tOr('pillars.dom_innovation', 'Innovation'),
          unit: e('pillars.unit_pct_pop'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_internet_sub'),
          source: 'ITU / World Bank',
          status: rawVal !== null ? stVer : stUnavail,
        };
      }

      case 'MOBILE_SUBSCRIPTIONS': {
        return {
          id: indId,
          name: e('pillars.ind_mobile_name'),
          domain: tOr('pillars.dom_innovation', 'Innovation'),
          unit: e('pillars.unit_per_100'),
          formattedValue: rawVal !== null ? rawVal.toFixed(1) : 'N/A',
          subtext: e('pillars.ind_mobile_sub'),
          source: 'ITU Telecommunication Indicators',
          status: rawVal !== null ? stLive : stUnavail,
        };
      }

      case 'INNOVATION_INDEX': {
        return {
          id: indId,
          name: e('pillars.ind_elec_name'),
          domain: tOr('pillars.dom_infra', 'Infrastructure'),
          unit: e('pillars.unit_pct_pop'),
          formattedValue: rawVal !== null ? `${rawVal.toFixed(1)}%` : 'N/A',
          subtext: e('pillars.ind_elec_sub'),
          source: 'SE4ALL / World Bank',
          status: rawVal !== null ? stProxy : stUnavail,
        };
      }

      default: {
        const formattedVal =
          rawVal !== null
            ? typeof rawVal === 'number' && rawVal > 1000
              ? fmtNum(rawVal)
              : String(rawVal)
            : 'N/A';
        return {
          id: indId,
          name: def?.label || def?.name || indId,
          domain: def?.domain || tOr('pillars.dom_empirical', 'Empirical'),
          unit: def?.unit || '',
          formattedValue: formattedVal,
          subtext: rawVal === null ? e('pillars.ind_unreported') : undefined,
          source: def?.preferredSource || 'Harmonized Datasets',
          status: (rawVal !== null ? stVer : stUnavail) as string,
        };
      }
    }
  });
}
