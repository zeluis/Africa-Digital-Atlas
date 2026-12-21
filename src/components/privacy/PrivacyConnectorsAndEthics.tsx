import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  ExternalLink,
  Info,
} from 'lucide-react';
import type { CanonicalNavTab } from '../NavigationDrawer';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export const DATA_CONNECTORS_CATALOG = [
  { name: 'World Bank Open Data', provider: 'World Bank Group', coverage: 'GDP, GNI, Poverty Headcount, CPI, Trade Deficit', verified: true },
  { name: 'IMF World Economic Outlook', provider: 'International Monetary Fund', coverage: 'Fiscal Balance, Public Debt, Growth Projections', verified: true },
  { name: 'WHO Global Health Observatory', provider: 'World Health Organization', coverage: 'Life Expectancy, Maternal Mortality, Immunization', verified: true },
  { name: 'UNESCO Institute for Statistics', provider: 'UNESCO', coverage: 'Literacy, Tertiary Enrollment, Education Expenditure', verified: true },
  { name: 'UN Comtrade Database', provider: 'United Nations Statistics Division', coverage: 'Bilateral Trade Matrices, Export/Import Volumes', verified: true },
  { name: 'Freedom House (FIW)', provider: 'Freedom House', coverage: 'Civil Liberties, Political Rights Scores', verified: true },
  { name: 'UNDP Human Development', provider: 'UN Development Programme', coverage: 'HDI Index, Inequality-Adjusted HDI (IHDI)', verified: true },
  { name: 'UNHCR Refugee Data Finder', provider: 'UN Refugee Agency', coverage: 'Cross-Border Displaced & IDP Populations', verified: true },
  { name: 'ILOSTAT Database', provider: 'International Labour Organization', coverage: 'Informal Employment, Youth Unemployment', verified: true },
  { name: 'FAO STAT', provider: 'Food & Agriculture Organization', coverage: 'Cereal Yields, Food Security Severity Index', verified: true },
  { name: 'ITU World Telecommunication', provider: 'International Telecommunication Union', coverage: 'Broadband Penetration, Mobile Cellular Subscriptions', verified: true },
  { name: 'World Bank WGI', provider: 'World Bank Group', coverage: 'Rule of Law, Government Effectiveness, Control of Corruption', verified: true },
  { name: 'Global Peace Index (GPI)', provider: 'Institute for Economics & Peace', coverage: 'Societal Safety, Militarisation, Ongoing Conflict', verified: true },
  { name: 'UNESCO World Heritage Centre', provider: 'UNESCO', coverage: '54 African Sovereign Inscribed Cultural/Natural Sites', verified: true },
  { name: 'Slave Voyages Consortium', provider: 'Emory University & Academic Partners', coverage: 'Trans-Atlantic, Indian Ocean & Saharan Trade Records', verified: true },
  { name: 'Afriata Vector Engine', provider: 'Internal GeoJSON/TopoJSON', coverage: 'Sovereign Borders, Continental Coastlines, 8 Regional Blocs', verified: true },
];

export const PrivacyConnectorsRegistry: React.FC = () => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-white">
              {tOr('privacy.conn_title', 'Institutional 16-Connector API Registry')}
            </h3>
          </div>
          <p className="text-xs text-zinc-500">
            {e('privacy.conn_subtitle')}
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
          {tOr('privacy.conn_active', '16 Connectors Active')}
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-zinc-50 dark:bg-zinc-800/80 text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="p-3">{tOr('privacy.col_connector', 'Data Connector')}</th>
              <th className="p-3">{tOr('privacy.col_provider', 'Provider Institution')}</th>
              <th className="p-3">{tOr('privacy.col_coverage', 'Harmonized Coverage')}</th>
              <th className="p-3 text-right">{tOr('privacy.col_status', 'Status')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {DATA_CONNECTORS_CATALOG.map((conn, idx) => (
              <tr key={idx} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">{conn.name}</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-300">{conn.provider}</td>
                <td className="p-3 font-sans text-xs text-zinc-500">{conn.coverage}</td>
                <td className="p-3 text-right">
                  <span className="inline-flex items-center gap-1 text-2xs text-emerald-600 dark:text-emerald-400 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{tOr('privacy.verified_badge', 'Verified')}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export interface PrivacyHistoricalSensitivitiesProps {
  onNavigateTab: (tab: CanonicalNavTab) => void;
}

export const PrivacyHistoricalSensitivities: React.FC<PrivacyHistoricalSensitivitiesProps> = ({
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/80 flex items-center justify-center text-amber-700 dark:text-amber-300">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-white">
              {tOr('privacy.sens_title', 'Historical Sensitivity Advisory & Pedagogical Ethics')}
            </h2>
            <p className="text-xs font-mono text-zinc-500">
              {tOr('privacy.sens_sub', 'UNESCO Memory of the World Standards · Dignified Ancestral Representation')}
            </p>
          </div>
        </div>

        <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
          {e('privacy.sens_intro_body')}
        </p>

        <div className="p-6 rounded-2xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 space-y-3">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-mono text-xs font-bold uppercase tracking-wider">
            <Info className="w-4 h-4" />
            <span>{tOr('privacy.sens_commit_title', 'Pedagogical Commitment & Memory Preservation')}</span>
          </div>
          <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 leading-relaxed font-sans">
            {e('privacy.sens_commit_body')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase text-zinc-900 dark:text-white">
              {tOr('privacy.sens_stv_title', 'Transatlantic Slave Voyages Protocol')}
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {e('privacy.sens_stv_body')}
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('slave-trade')}
              className="text-xs font-mono text-amber-700 dark:text-amber-400 hover:underline pt-2 flex items-center gap-1 cursor-pointer"
            >
              <span>{tOr('privacy.launch_stv_3d', 'Launch Slave Voyages 3D Visualizer')}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase text-zinc-900 dark:text-white">
              {tOr('privacy.sens_ethnic_title', 'Ethnic & Bioarchaeological Lineages')}
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {e('privacy.sens_ethnic_body')}
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('ethnic-tree')}
              className="text-xs font-mono text-amber-700 dark:text-amber-400 hover:underline pt-2 flex items-center gap-1 cursor-pointer"
            >
              <span>{tOr('privacy.explore_ethnic_tree', 'Explore Ethnic Tree of Life')}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyConnectorsRegistry;
