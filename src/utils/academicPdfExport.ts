/**
 * Heavy High-DPI PDF & Canvas Export Builders (Lazy-loaded barrel)
 * Split across cohesive builders for maintainability while keeping a single
 * dynamic-import entry point for academicExport.ts.
 */

export type { LoadedImageData } from './pdfSharedHelpers';
export type { PublicationPdfInput } from './pdfMonographBuilders';

export {
  loadImageAsDataUrl,
  renderCountrySilhouetteToCanvas,
  composeCountryHeaderCanvas,
  captureCountryHeaderImage,
} from './pdfSharedHelpers';

export {
  exportHighDpiPlatePDF,
  exportHistoricalPlatePDF,
} from './pdfPlateBuilders';

export {
  exportMonographPDF,
  exportPublicationPDF,
} from './pdfMonographBuilders';

export {
  exportCountryIntelligenceBriefingPDF,
  exportCustomBriefingDossierPDF,
} from './pdfBriefingBuilders';
