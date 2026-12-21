import type { AfriataReport } from '../types/afriataReport';

export interface MarkdownManifestEntry {
  sourceKey: string;
  keyFindings: string[];
  report: Partial<AfriataReport> & { id: string; title: string; executiveSummary: string; category: string; categoryLabel: string; categoryColor: string; publicationDate: string; readingTimeMinutes: number; doi: string; authors: string[]; institutions: string[]; isWorkingPaper?: boolean; seriesNumber?: string; jelCodes?: string[]; icon?: string };
}

export const MARKDOWN_REPORTS_MANIFEST: MarkdownManifestEntry[] = [
  {
    "sourceKey": "../content/reports/bantu-expansion-genomics.md",
    "keyFindings": [
      "1. Demographic Radiations Along the Congo River Basin: Ancient DNA studies document distinct westward and southward migratory pulses occurring across roughly 2500 BCE and 1000 BCE.",
      "2. Admixture Dynamics with Indigenous Forager Populations: Admixture with indigenous forager groups contributed adaptive immune-system alleles (HLA variations) beneficial across diverse ecological micro-niches.",
      "3. Methodological Convergence: Molecular Clocks and Glottochronology — Combining Bayesian phylolinguistic trees of Niger-Congo languages with coalescence-time estimates from whole-genome sequences yields close temporal alignment. The timing of linguistic divergence between Western and Eastern Bantu sub-branches (circa 1500 BCE) a..."
    ],
    "report": {
      "id": "rep-bantu-expansion-genomics",
      "title": "Molecular Genetics of the Bantu Expansion & Sub-Saharan Admixture",
      "subtitle": "High-density autosomal SNP analysis reconstructing demographic expansion from the Benue-Cross River Basin",
      "date": "2026-03-15",
      "version": "1",
      "status": "published",
      "authors": [
        "Afriata Research Synthesis (ZéLuis F. Correia)"
      ],
      "executiveSummary": "The expansion of Bantu-speaking agriculturalists across Sub-Saharan Africa constitutes one of the most significant demographic events in human evolutionary history. Synthesizing published ancient DNA findings alongside modern genomic datasets across contemporary populations, this brief summarizes genetic continuity spanning 4,000 years, tracing ancestral agriculturalist groups to the Grassfields region of Cameroon and the Benue-Cross River Basin of modern Nigeria [REF:cit-patin-2017|Patin et al., 2017].",
      "sections": [],
      "citations": [],
      "category": "genetics",
      "categoryLabel": "Genetics & Admixture",
      "categoryColor": "#6366F1",
      "publicationDate": "2026-03-15",
      "readingTimeMinutes": 18,
      "doi": "10.6084/m9.figshare.34065711",
      "institutions": [
        "Afriata Cartographic & Econometric Observatory"
      ],
      "relatedEthnicNodes": [],
      "icon": "lucide:dna",
      "isWorkingPaper": false,
      "seriesNumber": "Synthesis No. 04",
      "jelCodes": [
        "J15",
        "N37",
        "I15",
        "Z13"
      ]
    }
  },
  {
    "sourceKey": "../content/reports/trans-saharan-jurisprudence.md",
    "keyFindings": [
      "1. The Legal Architecture of Caravan Covenants (*Aman*): Pre-colonial Sahelian jurisprudence established documented frameworks for extraterritoriality, contract enforcement, and commercial arbitration across sovereign jurisdictions.",
      "2. Invalidation of Unlawful Captivity in Timbuktu Responsa: Sahelian legal scholars articulated evidentiary standards to challenge unlawful captures, establishing written legal mechanisms for petitioning emancipation.",
      "3. Commercial Arbitration and Cross-Saharan Credit Instruments — Credit instruments (suftaja) and debt-clearing mechanisms enabled long-distance trans-Saharan transactions without continuous physical transport of bullion. These instruments were supported by judicial tribunals located in major trading hubs, forming an interc..."
    ],
    "report": {
      "id": "rep-trans-saharan-jurisprudence",
      "title": "Trans-Saharan Jurisprudence & Treaties of Timbuktu",
      "subtitle": "Historical analysis of pre-colonial commercial covenants, asylum charters, and Islamic contract law",
      "date": "2026-02-18",
      "version": "1",
      "status": "published",
      "authors": [
        "Afriata Research Synthesis (ZéLuis F. Correia)"
      ],
      "executiveSummary": "Centuries prior to the Westphalian formulation of sovereign borders and treaty mechanisms, trans-Saharan commercial corridors operated under structured juridical architectures. Synthesizing historical scholarship on manuscripts preserved in the Ahmed Baba Institute in Timbuktu and family libraries across Chinguetti and Gao (Hunwick & Boye, 2008; Hall, 2011), this overview examines the legal conventions governing trade caravans, safe-passage guarantees (*aman*), commercial arbitration, and the legal status of captives.",
      "sections": [],
      "citations": [],
      "category": "international-law",
      "categoryLabel": "International Law & Sovereignty",
      "categoryColor": "#F59E0B",
      "publicationDate": "2026-02-18",
      "readingTimeMinutes": 22,
      "doi": "10.6084/m9.figshare.34065711",
      "institutions": [
        "Afriata Cartographic & Econometric Observatory"
      ],
      "relatedEthnicNodes": [],
      "icon": "ph:scales-bold",
      "isWorkingPaper": false,
      "seriesNumber": "Synthesis No. 05",
      "jelCodes": [
        "K33",
        "N47",
        "F53",
        "P48"
      ]
    }
  },
  {
    "sourceKey": "../content/working-papers/economics-europe-atlantic.md",
    "keyFindings": [
      "1. Revision summary — Changes introduced in v2 (methodological review):",
      "0. Normative and Legal Scope: A finding that net economic gains to Europe were small would not weaken the wrongfulness of slavery or any reparative claim grounded in it. A finding that they were large would not by itself establish legal liability. The report states this wherever results are summarized.",
      "1. Research Questions — The first draft posed one question. It is split here into six, because they require different data, estimands and identification strategies.",
      "2. Conceptual Framework: Pathway A can be measured as *gross* activity (value added in the slave system) or as *net surplus* (value added minus what the same factors would have earned elsewhere). Only net surplus is a causal contribution. Gross value added measures scale.",
      "3. Estimands and Definitions — 3.1 Gross value added (descriptive)",
      "4. Counterfactual Design — 4.1 Specifying the replacement world"
    ],
    "report": {
      "id": "wkp-economics-europe-atlantic-2026",
      "title": "Atlantic Slavery, European Development, and Colonial Extraction",
      "subtitle": "A Quantitative Historical-Economics Research Proposal (Consolidated Version 3)",
      "date": "2026-10-04",
      "version": "1",
      "status": "published",
      "authors": [
        "Afriata"
      ],
      "executiveSummary": "The proposal develops a quantitative program to test a strong historical proposition: that the Atlantic slave system was a major causal contributor to the economic divergence between participating European economies and other regions, and that colonial extraction later reinforced it. It separates five mechanisms that are often conflated: the transatlantic slave trade, plantation production based on enslaved labour, the European value chains built on plantation commodities, broader Atlantic trade and institutional change, and later colonial extraction.\n\nThe central empirical object is a set of explicitly specified counterfactual economies. For each, the proposal defines what is removed, what replaces it, and how freed resources are reallocated. Estimates combine historical voyage and trade records, European city and national data, wealth-holder and documented-transfer records, and non-European comparator series, including Caribbean and African economies, with tiered causal identification and a multi-region structural model. The contribution of each mechanism is reported with uncertainty, and the term \"main driver\" is defined in advance by pre-registered criteria.\n\nThe proposal does not assume that slavery was the largest cause of European development, and it does not address whether reparations are owed; it produces evidence that may inform that debate under stated limits. All numerical examples are hypothetical.",
      "sections": [],
      "citations": [],
      "category": "development-sociology",
      "categoryLabel": "Development & Historical Economics",
      "categoryColor": "#10B981",
      "publicationDate": "2026-10-04",
      "readingTimeMinutes": 22,
      "doi": "10.6084/m9.figshare.34063314",
      "institutions": [
        "Afriata Research Platform"
      ],
      "relatedEthnicNodes": [],
      "icon": "ph:scales-bold",
      "isWorkingPaper": true,
      "seriesNumber": "Afriata Working Paper No. 08",
      "jelCodes": [
        "N17",
        "O10",
        "N37",
        "F54"
      ]
    }
  }
];
