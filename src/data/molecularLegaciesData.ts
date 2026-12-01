/**
 * Molecular and Material Legacies of Slavery Dataset
 * An Interdisciplinary Synthesis of Genomic, Historical, and Archaeological Records
 * Based on research by Micheletti et al. (2020), Schroeder et al. (2015),
 * Fortes-Lima et al. (2017), Abel (2016), Lund (2024), and the NY African Burial Ground Project.
 */
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface GenomicAncestryRecord {
  region: string;
  historicalManifestPct: number;
  presentDayGenomicPct: number;
  ibdOverrepresentationNote: string;
  primaryAfricanRoots: string[];
}

export interface SexBiasedAdmixtureData {
  population: string;
  europeanPaternalY: number; // % European Y-chromosome
  africanPaternalY: number;   // % African Y-chromosome
  indigenousPaternalY: number;
  africanMaternalMt: number;  // % African mtDNA
  europeanMaternalMt: number; // % European mtDNA
  indigenousMaternalMt: number;
  historicalContext: string;
}

export interface AncientDnaStudy {
  id: string;
  title: string;
  leadAuthor: string;
  dating: string;
  location: string;
  individuals: string;
  genomicFindings: string;
  historicalSignificance: string;
  counterArchiveValue: string;
}

export interface TaxonomicFramework {
  scholarOrEvent: string;
  era: string;
  paradigm: string;
  classificationSystem: string;
  keyVarietiesAndRanking: string;
  economicAndLegalFunction: string;
}

export interface StructuralUnderdevelopmentData {
  africanDemographicDrain: {
    totalExtracted: string;
    ageDemographics: string;
    economicImpact: string;
  };
  plantationDemographicSink: {
    commodityCrops: string[];
    mortalityAttrition: string;
    regimeComparison: string;
  };
  globalCapitalAccumulation: {
    financialInstitutions: string;
    industrialRevolution: string;
  };
}

export interface BioarchaeologicalSite {
  siteName: string;
  location: string;
  discoveryYear: number;
  principalInvestigators: string[];
  individualsAnalyzed: number;
  skeletalEvidence: {
    traumaAndLabor: string;
    nutritionalStress: string;
    childhoodMortality: string;
  };
  culturalPersistence: {
    ritualDentalModifications: string;
    burialOrientation: string;
    graveGoodsAndBeads: string;
  };
  politicalLegacy: string;
}

export interface PublicArchaeologyAndMyths {
  consumerGenomicsLandscape: {
    platforms: string[];
    empowermentAndCatharsis: string;
    limitationsAndRisks: string;
  };
  theNativeAmericanMythAnalysis: {
    phenomenon: string;
    historicalPsychologicalFunction: string;
  };
}

export interface ResearchCitation {
  id: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  doiOrUrl?: string;
  keyFinding: string;
  category: 'Genomics' | 'Bioarchaeology' | 'Historiography' | 'Public Archaeology';
}

const molecularLegaciesUrl = resolveLazyAssetUrl(() => new URL('./molecularLegaciesData.json', import.meta.url).href);

export const IBD_GENOMIC_CONCORDANCE: GenomicAncestryRecord[] = [];
export const SEX_BIASED_GENE_FLOW: SexBiasedAdmixtureData[] = [];
export const ANCIENT_DNA_STUDIES: AncientDnaStudy[] = [];
export const SCIENTIFIC_RACISM_CHRONOLOGY: TaxonomicFramework[] = [];
export const STRUCTURAL_UNDERDEVELOPMENT_DATA: StructuralUnderdevelopmentData = {
  africanDemographicDrain: { totalExtracted: '', ageDemographics: '', economicImpact: '' },
  plantationDemographicSink: { commodityCrops: [], mortalityAttrition: '', regimeComparison: '' },
  globalCapitalAccumulation: { financialInstitutions: '', industrialRevolution: '' },
};
export const NY_AFRICAN_BURIAL_GROUND: BioarchaeologicalSite = {
  siteName: '',
  location: '',
  discoveryYear: 0,
  principalInvestigators: [],
  individualsAnalyzed: 0,
  skeletalEvidence: { traumaAndLabor: '', nutritionalStress: '', childhoodMortality: '' },
  culturalPersistence: { ritualDentalModifications: '', burialOrientation: '', graveGoodsAndBeads: '' },
  politicalLegacy: '',
};
export const PUBLIC_ARCHAEOLOGY_AND_MYTHS: PublicArchaeologyAndMyths = {
  consumerGenomicsLandscape: { platforms: [], empowermentAndCatharsis: '', limitationsAndRisks: '' },
  theNativeAmericanMythAnalysis: { phenomenon: '', historicalPsychologicalFunction: '' },
};
export const MOLECULAR_RESEARCH_CITATIONS: ResearchCitation[] = [];

const getMolecularLegaciesSnapshot = () => ({
  ibdConcordance: IBD_GENOMIC_CONCORDANCE,
  sexBiasedGeneFlow: SEX_BIASED_GENE_FLOW,
  ancientDnaStudies: ANCIENT_DNA_STUDIES,
  scientificRacismChronology: SCIENTIFIC_RACISM_CHRONOLOGY,
  structuralUnderdevelopmentData: STRUCTURAL_UNDERDEVELOPMENT_DATA,
  nyAfricanBurialGround: NY_AFRICAN_BURIAL_GROUND,
  publicArchaeologyAndMyths: PUBLIC_ARCHAEOLOGY_AND_MYTHS,
  citations: MOLECULAR_RESEARCH_CITATIONS,
});

const molecularLegaciesStore = createLazyAssetStore(
  [molecularLegaciesUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.ibdConcordance) && IBD_GENOMIC_CONCORDANCE.length === 0) {
        IBD_GENOMIC_CONCORDANCE.push(...payload.ibdConcordance);
      }
      if (Array.isArray(payload.sexBiasedGeneFlow) && SEX_BIASED_GENE_FLOW.length === 0) {
        SEX_BIASED_GENE_FLOW.push(...payload.sexBiasedGeneFlow);
      }
      if (Array.isArray(payload.ancientDnaStudies) && ANCIENT_DNA_STUDIES.length === 0) {
        ANCIENT_DNA_STUDIES.push(...payload.ancientDnaStudies);
      }
      if (Array.isArray(payload.scientificRacismChronology) && SCIENTIFIC_RACISM_CHRONOLOGY.length === 0) {
        SCIENTIFIC_RACISM_CHRONOLOGY.push(...payload.scientificRacismChronology);
      }
      if (payload.structuralUnderdevelopmentData && typeof payload.structuralUnderdevelopmentData === 'object') {
        Object.assign(STRUCTURAL_UNDERDEVELOPMENT_DATA, payload.structuralUnderdevelopmentData);
      }
      if (payload.nyAfricanBurialGround && typeof payload.nyAfricanBurialGround === 'object') {
        Object.assign(NY_AFRICAN_BURIAL_GROUND, payload.nyAfricanBurialGround);
      }
      if (payload.publicArchaeologyAndMyths && typeof payload.publicArchaeologyAndMyths === 'object') {
        Object.assign(PUBLIC_ARCHAEOLOGY_AND_MYTHS, payload.publicArchaeologyAndMyths);
      }
      if (Array.isArray(payload.citations) && MOLECULAR_RESEARCH_CITATIONS.length === 0) {
        MOLECULAR_RESEARCH_CITATIONS.push(...payload.citations);
      }
    }
    return getMolecularLegaciesSnapshot();
  },
  getMolecularLegaciesSnapshot
);

export const ensureMolecularLegaciesLoaded = molecularLegaciesStore.ensureLoaded;
export const isMolecularLegaciesLoaded = molecularLegaciesStore.isLoaded;
export const subscribeMolecularLegacies = molecularLegaciesStore.subscribe;
export const useMolecularLegaciesLoaded = molecularLegaciesStore.useLoaded;
export const useMolecularLegaciesStatus = molecularLegaciesStore.useStatus;
