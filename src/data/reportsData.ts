import type { AfriataClassification } from '../types/afriataReport';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface ReportSection {
  id: string;
  title: string;
  content: string;
  keyTakeaway?: string;
  pullQuote?: string;
}

export interface ReportCitation {
  id: string;
  authors: string;
  year: number;
  title: string;
  journalOrPublisher: string;
  doiOrUrl: string;
}

export type ReportCategory = 'genetics' | 'international-law' | 'development-sociology';

export interface ResearchReport {
  id: string;
  title: string;
  subtitle: string | null;
  category: ReportCategory;
  categoryLabel: string;
  categoryColor: string; // e.g. '#6366F1' for genetics, '#F59E0B' for law, '#10B981' for development
  authors: string[];
  institutions: string[];
  publicationDate: string;
  readingTimeMinutes: number;
  doi: string;
  classification: string | AfriataClassification;
  executiveSummary: string;
  sections: ReportSection[];
  citations: ReportCitation[];
  relatedEthnicNodes?: string[];
  icon?: string;
  isWorkingPaper?: boolean;
  seriesNumber?: string;
  jelCodes?: string[];
}

export const RESEARCH_REPORTS: Record<string, ResearchReport> = {
  'report-genetic-linguistic-blueprints': {
    id: 'report-genetic-linguistic-blueprints',
    title: 'Genetic and Linguistic Blueprints of the African Atlantic Creole',
    subtitle: 'Reconstructing Upper Guinea Admixture, Substrate Syntax, and Demographic Reconstitution',
    category: 'genetics',
    categoryLabel: 'Genetics & Admixture',
    categoryColor: '#6366F1',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'October 2025',
    readingTimeMinutes: 24,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Genomic Anthropology & Historical Linguistics',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['cape-verde-creole', 'wolof', 'mandinka']
  },

  'report-genetic-social-structure-cape-verde': {
    id: 'report-genetic-social-structure-cape-verde',
    title: 'Genetic and Social Structure of Cape Verde',
    subtitle: 'Genealogies, Social Stratification, and Sex-Biased Gene Flow Across the Archipelago',
    category: 'genetics',
    categoryLabel: 'Genetics & Admixture',
    categoryColor: '#6366F1',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'July 2024',
    readingTimeMinutes: 21,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Population Genomics & Social Demography',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['cape-verde-creole']
  },

  'report-creole-admixture-cabo-verde': {
    id: 'report-creole-admixture-cabo-verde',
    title: 'The Trans-Atlantic Slave Trade and Creole Admixture: Cabo Verde & São Tomé',
    subtitle: 'Comparative Bio-History of Two Maritime Slave Trade Crucible Archipelagos',
    category: 'genetics',
    categoryLabel: 'Genetics & Admixture',
    categoryColor: '#6366F1',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'January 2025',
    readingTimeMinutes: 28,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Comparative Archaeogenomics & Maritime History',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['cape-verde-creole', 'bakongo', 'mbundu']
  },

  'report-latest-developments-genetic-legacy': {
    id: 'report-latest-developments-genetic-legacy',
    title: 'Latest Developments: Genetic Legacy of Transatlantic Slave Trade',
    subtitle: 'Ancient DNA from Burial Contexts, Mitochondrial Clocks, and Diaspora Haplotypes',
    category: 'genetics',
    categoryLabel: 'Genetics & Admixture',
    categoryColor: '#6366F1',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'February 2026',
    readingTimeMinutes: 26,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Ancient Biomolecules & Diaspora Genomics',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['bakongo', 'igbo', 'yoruba', 'makua']
  },

  'report-slavery-international-law-reparatory': {
    id: 'report-slavery-international-law-reparatory',
    title: 'Scholarly Analysis: Slavery, International Law, and Reparatory Justice',
    subtitle: 'State Responsibility, Inter-Temporal Law, and the Doctrine of Continuing Wrong',
    category: 'international-law',
    categoryLabel: 'International Law & Reparations',
    categoryColor: '#F59E0B',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'August 2025',
    readingTimeMinutes: 32,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Public International Law & Reparatory Jurisprudence',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['fon', 'akan-ashanti', 'yoruba']
  },

  'report-sovereign-responsibility-reparations': {
    id: 'report-sovereign-responsibility-reparations',
    title: 'Sovereign Responsibility and the Jurisprudence of Global Reparations',
    subtitle: 'Institutional Complicity, Central Bank Balance Sheets, and Metropole Asset Tracing',
    category: 'international-law',
    categoryLabel: 'International Law & Reparations',
    categoryColor: '#F59E0B',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'November 2025',
    readingTimeMinutes: 29,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · International Economic Law & Sovereign Liability',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['akan-ashanti', 'igbo']
  },

  'report-reparations-debt-anthropocene': {
    id: 'report-reparations-debt-anthropocene',
    title: 'Reparations, Debt & Anthropocene Report',
    subtitle: 'Colonial Ecological Extraction, Climate Vulnerability, and the Financial Architecture',
    category: 'international-law',
    categoryLabel: 'International Law & Reparations',
    categoryColor: '#F59E0B',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'December 2025',
    readingTimeMinutes: 35,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Ecological Economics & Global Climate Justice',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['dinka', 'oromo', 'duala']
  },

  'report-ancestry-ideology-underdevelopment': {
    id: 'report-ancestry-ideology-underdevelopment',
    title: 'Ancestry, Ideology, and Underdevelopment',
    subtitle: 'The Genetic, Sociological, and Material Legacies of the Transatlantic Slave Trade',
    category: 'development-sociology',
    categoryLabel: 'Development & Sociology',
    categoryColor: '#10B981',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'September 2025',
    readingTimeMinutes: 38,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Cliometrics & Historical Political Economy',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['igbo', 'yoruba', 'edo-bini', 'akan-ashanti', 'bamileke']
  },

  'report-rao-model-socioeconomic': {
    id: 'report-rao-model-socioeconomic',
    title: 'Research: RAO Model and African Socioeconomic Legacies',
    subtitle: 'Resource Allocation Optimization and Structural Transformation in Post-Colonial States',
    category: 'development-sociology',
    categoryLabel: 'Development & Sociology',
    categoryColor: '#10B981',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'May 2025',
    readingTimeMinutes: 30,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Development Macroeconomics & Industrial Policy',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['tiv', 'duala']
  },

  'report-sociological-origins-racism': {
    id: 'report-sociological-origins-racism',
    title: 'Sociological Origins of Racism and African Underdevelopment',
    subtitle: 'From Religious Justification to Racialized Capitalism and Global Stratification',
    category: 'development-sociology',
    categoryLabel: 'Development & Sociology',
    categoryColor: '#10B981',
    authors: ['Afriata Research Synthesis (ZéLuis F. Correia)'],
    institutions: ['Afriata Cartographic & Econometric Observatory'],
    publicationDate: 'January 2026',
    readingTimeMinutes: 34,
    doi: '10.6084/m9.figshare.34065711',
    classification: 'Literature Synthesis · Historical Sociology & Political Economy',
    executiveSummary: '',
    sections: [],
    citations: [],
    relatedEthnicNodes: ['hausa', 'yoruba', 'bakongo']
  }
};

const reportsBodiesUrl = resolveLazyAssetUrl(() => new URL('./reportsDataBodies.json', import.meta.url).href);
const reportsSummariesUrl = resolveLazyAssetUrl(() => new URL('./reportsDataSummaries.json', import.meta.url).href);

export function seedReportSummariesForTest(summaries: Record<string, string>): void {
  if (!summaries || typeof summaries !== 'object') return;
  for (const [id, text] of Object.entries(summaries)) {
    if (RESEARCH_REPORTS[id] && !RESEARCH_REPORTS[id].executiveSummary && typeof text === 'string') {
      RESEARCH_REPORTS[id] = { ...RESEARCH_REPORTS[id], executiveSummary: text };
    }
  }
}

const reportsBodiesStore = createLazyAssetStore<Record<string, ResearchReport>>(
  [reportsBodiesUrl, reportsSummariesUrl],
  ([payload, summariesPayload]) => {
    const summaries = (summariesPayload && typeof summariesPayload === 'object' ? summariesPayload : {}) as Record<string, string>;
    if (payload && typeof payload === 'object') {
      for (const [id, body] of Object.entries(payload as Record<string, { sections?: ReportSection[]; citations?: ReportCitation[] }>)) {
        if (RESEARCH_REPORTS[id] && body) {
          RESEARCH_REPORTS[id] = {
            ...RESEARCH_REPORTS[id],
            executiveSummary: summaries[id] || RESEARCH_REPORTS[id].executiveSummary,
            sections: body.sections || RESEARCH_REPORTS[id].sections,
            citations: body.citations || RESEARCH_REPORTS[id].citations
          };
        }
      }
    }
    for (const [id, text] of Object.entries(summaries)) {
      if (RESEARCH_REPORTS[id] && typeof text === 'string' && !RESEARCH_REPORTS[id].executiveSummary) {
        RESEARCH_REPORTS[id] = { ...RESEARCH_REPORTS[id], executiveSummary: text };
      }
    }
    return RESEARCH_REPORTS;
  },
  () => RESEARCH_REPORTS
);

export const ensureReportsBodiesLoaded = reportsBodiesStore.ensureLoaded;
export const isReportsBodiesLoaded = reportsBodiesStore.isLoaded;
export const subscribeReportsBodies = reportsBodiesStore.subscribe;
export const useReportsBodiesLoaded = reportsBodiesStore.useLoaded;
export const useReportsBodiesStatus = reportsBodiesStore.useStatus;
