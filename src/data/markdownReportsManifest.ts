import type { AfriataReport } from '../types/afriataReport';

export interface MarkdownManifestEntry {
  sourceKey: string;
  keyFindings: string[];
  report: Partial<AfriataReport> & { id: string; title: string; executiveSummary: string; category: string; categoryLabel: string; categoryColor: string; publicationDate: string; readingTimeMinutes: number; doi: string; authors: string[]; institutions: string[]; isWorkingPaper?: boolean; seriesNumber?: string; jelCodes?: string[]; icon?: string };
}

export const MARKDOWN_REPORTS_MANIFEST: MarkdownManifestEntry[] = [
  {
    "sourceKey": "../content/reports/bantu-expansion-genomics.md",
    "keyFindings": [],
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
      "executiveSummary": "",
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
    "keyFindings": [],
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
      "executiveSummary": "",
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
    "keyFindings": [],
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
      "executiveSummary": "",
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
