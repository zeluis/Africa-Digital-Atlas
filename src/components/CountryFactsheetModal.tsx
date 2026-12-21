import React, { useState } from 'react';
import { atlas } from '../data/atlas-store';
import { CountryFlag } from './CountryFlag';
import { CountrySilhouette } from './CountrySilhouette';
import { AtlasDialog } from './common/AtlasDialog';
import { UN_M49_NUMERIC_CODES, getEntityGeographyMetadata, useM49EntitiesLoaded } from '../data/svgGeographySystem';
import { ENTITY_BLOC_MEMBERSHIP } from '../data/entityBlocs';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { getCountryHistoricalDevelopmentDossier, useCountryHistoricalLoaded } from '../data/countryHistoricalDevelopmentData';
import { 
  formatPopulation, 
  formatGDP, 
  formatCurrency, 
  formatPercentage, 
  formatHDI, 
  formatArea 
} from '../data/atlas-formatters';
import { downloadFile } from '../utils/exportUtils';
import { buildFactsheetSvg, buildFactsheetHtml, type FactsheetExportPayload } from '../utils/factsheetExportTemplates';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { 
  exportCountryIntelligenceBriefingPDF,
  exportCountryDossierBibTeX,
  exportCountryDossierRIS
} from '../utils/academicExport';
import { 
  Printer, 
  Download, 
  FileDown,
  Copy, 
  Check, 
  X, 
  Landmark, 
  ShieldCheck, 
  Globe2, 
  Sparkles, 
  Layers, 
  Calendar,
  Zap,
  Building2,
  Trees,
  FileText,
  AlertTriangle
} from 'lucide-react';

interface CountryFactsheetModalProps {
  entityId: string;
  isOpen: boolean;
  onClose: () => void;
}

const PPP_PRICE_LEVEL_FACTORS: Record<string, number> = {
  EGY: 4.55, NGA: 5.40, ZAF: 2.38, DZA: 2.63, ETH: 2.48, MAR: 2.58,
  KEN: 2.95, AGO: 2.72, GHA: 3.08, TZA: 2.70, CIV: 2.45, COD: 2.20,
  UGA: 3.10, CMR: 2.35, TUN: 2.85, SEN: 2.60, ZWE: 2.15, ZMB: 2.80,
  MOZ: 2.65, MDG: 3.25, SDN: 3.80, MLI: 2.90, BFA: 3.05, BEN: 2.80,
  GIN: 2.95, TCD: 2.75, NER: 3.10, RWA: 3.00, MWI: 3.40, SOM: 2.90,
  BWA: 2.30, GAB: 1.85, MUS: 1.95, NAM: 2.10, GNQ: 1.75, MRT: 2.85,
  SWZ: 2.40, LSO: 2.60, TGO: 2.90, SLE: 3.35, LBR: 2.80, CPV: 2.10,
  BDI: 3.15, DJI: 1.90, ERI: 2.90, GMB: 3.20, GNB: 2.95, COM: 2.60,
  STP: 2.30, SYC: 1.65, SSD: 2.40, CAF: 2.70, COG: 2.10, LBY: 2.30
};

export const CountryFactsheetModal: React.FC<CountryFactsheetModalProps> = ({
  entityId,
  isOpen,
  onClose
}) => {
  useCountryHeaderDataLoaded();
  useCountryHistoricalLoaded();
  useM49EntitiesLoaded();
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const cf = (k: string) => _ir(`cf_mod.${k}`);
  const { copied, copyToClipboard } = useCopyToClipboard({ resetMs: 2200 });
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const country = atlas.getEntity(entityId);
  if (!country) return null;

  const header = COUNTRY_HEADER_DATA[entityId];
  const geo = getEntityGeographyMetadata(entityId);
  const hist = getCountryHistoricalDevelopmentDossier(country.name || entityId);
  const heritageSites = atlas.getHeritageSites(entityId);
  const memberBlocs = (ENTITY_BLOC_MEMBERSHIP[entityId.toUpperCase()] || ['AU']) as string[];

  // Indicators
  const pop = atlas.getIndicatorValue(entityId, 'SP.POP.TOTL') || 0;
  const gdpNominal = atlas.getIndicatorValue(entityId, 'NY.GDP.MKTP.CD') || 0;
  const pppFactor = PPP_PRICE_LEVEL_FACTORS[entityId] || 2.6;
  const gdpPpp = gdpNominal * pppFactor;
  const gdpPerCapitaNominal = pop > 0 ? Math.round((gdpNominal * 1e9) / (pop * 1e6)) : 0;
  const gdpPerCapitaPpp = pop > 0 ? Math.round((gdpPpp * 1e9) / (pop * 1e6)) : 0;
  const growth = atlas.getIndicatorValue(entityId, 'NY.GDP.MKTP.KD.ZG');
  const inflation = atlas.getIndicatorValue(entityId, 'FP.CPI.TOTL.ZG');
  const hdi = atlas.getIndicatorValue(entityId, 'UNDP.HDI.INDEX');
  const lifeExp = atlas.getIndicatorValue(entityId, 'SP.DYN.LE00.IN');
  const elec = atlas.getIndicatorValue(entityId, 'EG.ELC.ACCS.ZS');
  const renew = atlas.getIndicatorValue(entityId, 'EG.FEC.RNEW.ZS');
  const literacy = atlas.getIndicatorValue(entityId, 'SE.ADT.LITR.ZS');
  const forest = atlas.getIndicatorValue(entityId, 'AG.LND.FRST.ZS');
  const internet = atlas.getIndicatorValue(entityId, 'IT.NET.USER.ZS');
  const m49 = UN_M49_NUMERIC_CODES[entityId] || '—';

  const handlePrint = () => {
    window.print();
  };

  const handleCopyMarkdown = () => {
    const md = `# ${country.name} (${country.id}) — Executive Country Brief
**Official Name:** ${country.officialName || country.name}  
**UN Region:** ${country.region} | **M49:** ${m49} | **Capital:** ${country.capital || 'N/A'}  
**Independence Year:** ${country.independenceYear || header?.independenceDate || 'N/A'}  

## Macroeconomic Profile (Harmonized 2024)
- **Population:** ${formatPopulation(pop)}
- **Nominal GDP:** ${formatGDP(gdpNominal)}
- **PPP-Adjusted GDP:** ${formatGDP(gdpPpp)} (Factor: ${pppFactor}x)
- **GDP Per Capita (Nominal):** ${formatCurrency(gdpPerCapitaNominal)}
- **GDP Per Capita (PPP):** ${formatCurrency(gdpPerCapitaPpp)}
- **Real GDP Growth:** ${formatPercentage(growth)}
- **Inflation (CPI):** ${formatPercentage(inflation)}
- **Human Development Index (HDI):** ${formatHDI(hdi)}
- **Life Expectancy:** ${lifeExp ? `${lifeExp.toFixed(1)} years` : 'N/A'}

## Development & Infrastructure
- **Electricity Access:** ${formatPercentage(elec)}
- **Renewable Energy Share:** ${formatPercentage(renew)}
- **Adult Literacy Rate:** ${formatPercentage(literacy)}
- **Internet Penetration:** ${formatPercentage(internet)}
- **Forest Cover:** ${formatPercentage(forest)}
- **UNESCO World Heritage Sites:** ${heritageSites.length} documented sites

---
*Source: Afriata Africa Data Atlas (World Bank WDI, IMF WEO, UN DESA, UNESCO, AfDB).*`;

    void copyToClipboard(md, 'factsheet', cf('copied_toast').replace('{name}', country.name));
  };

  const buildExportPayload = (): FactsheetExportPayload => ({
    entityId: country.id,
    countryName: country.name,
    officialName: country.officialName,
    capital: country.capital,
    region: country.region,
    m49,
    pop,
    gdpNominal,
    gdpPpp,
    pppFactor,
    gdpPerCapitaNominal,
    gdpPerCapitaPpp,
    growth,
    hdi,
    lifeExp,
    elec,
    renew,
    literacy,
    forest,
    internet,
    heritageCount: heritageSites.length,
    heritageNames: heritageSites.map(s => s.name),
    memberBlocs,
  });

  const handleExportSvg = () => {
    setExportError(null);
    try {
      const svgContent = buildFactsheetSvg(buildExportPayload());
      downloadFile(`afriata-factsheet-${country.id.toLowerCase()}.svg`, svgContent, 'image/svg+xml');
    } catch (err) {
      setExportError(err instanceof Error ? err.message : cf('err_svg'));
    }
  };

  const handleExportHtml = () => {
    setExportError(null);
    try {
      const htmlDoc = buildFactsheetHtml(buildExportPayload());
      downloadFile(`afriata-factsheet-${country.id.toLowerCase()}.html`, htmlDoc, 'text/html');
    } catch (err) {
      setExportError(err instanceof Error ? err.message : cf('err_html'));
    }
  };

  const handleExportPdf = async () => {
    setExportError(null);
    setIsExportingPdf(true);
    try {
      await exportCountryIntelligenceBriefingPDF(country, { headerElementId: 'country-dossier-header-card' });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : cf('err_pdf'));
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label={cf('dialog_label').replace('{name}', country.name)}
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 atlas-modal-backdrop print:p-0 print:bg-white print:block"
      className="relative w-full max-w-4xl max-h-[92dvh] flex flex-col overflow-hidden bg-white dark:bg-zinc-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 atlas-modal-panel print:max-h-none print:overflow-visible print:border-none print:shadow-none print:rounded-none"
    >
        {/* Action Header Controls (Hidden during browser print) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3 sm:py-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 shrink-0 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>{cf('header_badge')}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={cf('close_aria')}
              className="sm:hidden min-touch-target p-2 rounded-xl text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-shadow-x pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('print_title')}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{cf('print_btn')}</span>
            </button>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={handleExportPdf}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('pdf_title')}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{isExportingPdf ? cf('pdf_loading') : cf('pdf_btn')}</span>
            </button>

            <button
              type="button"
              onClick={() => exportCountryDossierBibTeX(country)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 text-xs font-mono font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('bib_title')}
            >
              <FileDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>.bib</span>
            </button>

            <button
              type="button"
              onClick={() => exportCountryDossierRIS(country)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 text-xs font-mono font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('ris_title')}
            >
              <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>.ris</span>
            </button>

            <button
              type="button"
              onClick={handleExportSvg}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('svg_title')}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{cf('svg_btn')}</span>
            </button>

            <button
              type="button"
              onClick={handleExportHtml}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('html_title')}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{cf('html_btn')}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-300 dark:border-zinc-700 transition-all cursor-pointer shrink-0 whitespace-nowrap"
              title={cf('md_title')}
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? cf('copied') : cf('md_btn')}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={cf('close_aria')}
              className="hidden sm:inline-flex min-touch-target p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer ml-1 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {exportError && (
          <div
            role="alert"
            aria-live="polite"
            className="mx-4 sm:mx-6 mt-3 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-3 shrink-0 print:hidden"
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span className="font-medium truncate">{exportError}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportError(null)}
              aria-label={cf('dismiss_err_aria')}
              className="p-1 rounded-lg hover:bg-rose-200/60 dark:hover:bg-rose-900/60 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Printable 1-Page Document Body */}
        <div id="printable-country-factsheet" className="density-section flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-5 sm:p-6 md:p-8 safe-pb space-y-6 text-zinc-900 dark:text-zinc-100 print:overflow-visible print:text-black print:p-0">
          {/* Header Banner */}
          <div className="flex items-start justify-between gap-4 sm:gap-6 pb-6 border-b border-zinc-200 dark:border-zinc-800 print:border-black/20">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-3">
                <CountryFlag entityId={entityId} size="lg" className="shadow-sm shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-2xl md:text-3xl font-black font-display tracking-tight text-zinc-950 dark:text-white print:text-black">
                    {country.name}
                  </h1>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 print:text-zinc-600">
                    {country.officialName || country.name}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-zinc-600 dark:text-zinc-300">
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  ISO-3: {country.id}
                </span>
                <span className="text-zinc-400">·</span>
                <span>{tOr('common.region_label', 'Region')}: {country.region}</span>
                <span className="text-zinc-400">·</span>
                <span>{cf('capital')}: {country.capital || 'N/A'}</span>
                <span className="text-zinc-400">·</span>
                <span>M49: {m49}</span>
              </div>
            </div>

            {/* Silhouette Map & Area */}
            <div className="flex flex-col items-end shrink-0">
              <div className="w-20 h-20 opacity-80 dark:opacity-90">
                <CountrySilhouette entityId={entityId} size="lg" />
              </div>
              <span className="text-2xs font-mono text-zinc-500 font-semibold mt-1">
                {formatArea(country.landAreaKm2)}
              </span>
            </div>
          </div>

          {/* Section 1: Executive Macroeconomic Dashboard */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-2">
              <span>{cf('sec1_title')}</span>
            </h2>

            <div className="density-grid grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_pop')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-zinc-900 dark:text-white print:text-black">
                  {formatPopulation(pop)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_pop_sub')}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_gdp')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-zinc-900 dark:text-white print:text-black">
                  {formatGDP(gdpNominal)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_gdp_sub')}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 print:border-purple-300">
                <span className="text-3xs text-purple-700 dark:text-purple-300 font-medium block">{cf('k_ppp')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-purple-950 dark:text-purple-100 print:text-black">
                  {formatGDP(gdpPpp)}
                </span>
                <span className="text-4xs text-purple-600 dark:text-purple-400 block mt-0.5">{cf('k_ppp_sub').replace('{val}', String(pppFactor))}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_gdppc')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-zinc-900 dark:text-white print:text-black">
                  {formatCurrency(gdpPerCapitaNominal)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">PPP: {formatCurrency(gdpPerCapitaPpp)}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_growth')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatPercentage(growth)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_growth_sub')}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_infl')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-zinc-900 dark:text-white print:text-black">
                  {formatPercentage(inflation)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_infl_sub')}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_hdi')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatHDI(hdi)}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_hdi_sub')}</span>
              </div>

              <div className="density-kpi p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 print:border-zinc-300">
                <span className="text-3xs text-zinc-500 font-medium block">{cf('k_life')}</span>
                <span className="text-base font-black font-mono font-tabular tabular-nums text-zinc-900 dark:text-white print:text-black">
                  {lifeExp ? cf('yrs').replace('{val}', lifeExp.toFixed(1)) : 'N/A'}
                </span>
                <span className="text-4xs text-zinc-400 block mt-0.5">{cf('k_life_sub')}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Sectoral Indicators & Quality of Life */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-2">
              <span>{cf('sec2_title')}</span>
            </h2>

            <div className="density-grid grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_elec')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {formatPercentage(elec)}
                  </span>
                </div>
                <Zap className="w-4 h-4 text-amber-500" />
              </div>

              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_renew')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {formatPercentage(renew)}
                  </span>
                </div>
                <Trees className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_lit')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {formatPercentage(literacy)}
                  </span>
                </div>
                <Building2 className="w-4 h-4 text-blue-500" />
              </div>

              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_net')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {formatPercentage(internet)}
                  </span>
                </div>
                <Globe2 className="w-4 h-4 text-purple-500" />
              </div>

              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_forest')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {formatPercentage(forest)}
                  </span>
                </div>
                <Trees className="w-4 h-4 text-emerald-600" />
              </div>

              <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <div>
                  <span className="text-3xs text-zinc-500 font-medium block">{cf('s_heritage')}</span>
                  <span className="font-bold font-mono font-tabular text-zinc-900 dark:text-zinc-100">
                    {cf('sites_count').replace('{n}', String(heritageSites.length))}
                  </span>
                </div>
                <Landmark className="w-4 h-4 text-amber-600" />
              </div>
            </div>
          </div>

          {/* Section 3: Sovereignty, Blocs & Cultural Reserves */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-2">
              <span>{cf('sec3_title')}</span>
            </h2>

            <div className="density-card-sm p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 text-xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
                <div>
                  <span className="text-3xs text-zinc-500 block font-medium">{cf('blocs_label')}</span>
                  <div className="text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                    {memberBlocs.join(' · ')}
                  </div>
                </div>

                <div className="text-start sm:text-end">
                  <span className="text-3xs text-zinc-500 block font-medium">{cf('indep_label')}</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {header?.independenceDate || country.independenceYear || cf('hist_statehood')}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-3xs text-zinc-500 block font-medium mb-1">
                  {cf('unesco_label').replace('{n}', String(heritageSites.length))}
                </span>
                {heritageSites.length > 0 ? (
                  <p className="text-2xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {heritageSites.map(s => `${s.name} (${s.category})`).join(' · ')}
                  </p>
                ) : (
                  <span className="text-2xs text-zinc-500 italic">{cf('unesco_empty')}</span>
                )}
              </div>
            </div>
          </div>

          {/* Section 4: Provenance Stamp & Official Citation */}
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-3xs font-mono text-zinc-500 dark:text-zinc-400">
            <div>
              <span>{cf('foot_cite').replace('{name}', country.name)}</span>
            </div>
            <div>
              <span>{cf('foot_verify')}</span>
            </div>
          </div>
        </div>
    </AtlasDialog>
  );
};

export default CountryFactsheetModal;

