/**
 * Archival Iconography & Antique Cartographic Plate PDF Builders
 */

import type { SlaveTradeIllustration } from '../data/slaveTradeIllustrations';
import type { HistoricalMapPlate } from '../data/archivalCartographyData';
import { ATLAS_DOI } from '../data/platformMetadata';
import { drawPdfTextLines, loadImageAsDataUrl, loadJsPDF } from './pdfSharedHelpers';

/**
 * Generates a high-resolution academic PDF dossier containing the plate image,
 * bibliographic reference, archival provenance, and research commentary.
 */
export const exportHighDpiPlatePDF = async (
  illustration: SlaveTradeIllustration,
  citationText: string,
  options?: { candidateUrls?: string[] }
): Promise<void> => {
  const { jsPDF } = await loadJsPDF();
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - (margin * 2);

  // Background Wash
  doc.setFillColor(250, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header Banner & Border
  doc.setDrawColor(180, 160, 140);
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 12, pageWidth - margin, margin + 12);

  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(120, 53, 15);
  doc.text(`AFRICA DATA ATLAS • ARCHIVAL ICONOGRAPHY DOSSIER`, margin, margin + 6);

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`PLATE ID: ${illustration.regId}`, pageWidth - margin - 35, margin + 6);

  // Document Title
  doc.setFont('times', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(30, 25, 20);
  const titleLines = doc.splitTextToSize(illustration.title, contentWidth);
  doc.text(titleLines, margin, margin + 20);

  let currentY = margin + 22 + (titleLines.length * 6);

  // Meta Info Bar (Epoch & Source)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 80, 70);
  const metaText = `Epoch: ${illustration.date || 'Historical Epoch'}  |  Provenance: ${illustration.source}`;
  doc.text(metaText, margin, currentY);
  currentY += 6;

  // Render high-DPI image into PDF using multi-candidate loader
  const candidatePool = [
    ...(options?.candidateUrls || []),
    ...(illustration.imageUrls || []),
    ...(illustration.externalAssetLinks?.map(l => l.url) || [])
  ];

  const imgData = await loadImageAsDataUrl(candidatePool, 'JPEG');
  if (imgData) {
    const imgAspect = imgData.aspectRatio || 1.33;
    const maxImgHeight = 88;
    const imgWidth = Math.min(contentWidth, maxImgHeight * imgAspect);
    const imgHeight = imgWidth / imgAspect;
    const imgX = margin + (contentWidth - imgWidth) / 2;

    // Draw subtle border around plate
    doc.setDrawColor(210, 200, 190);
    doc.setLineWidth(0.3);
    doc.rect(imgX - 1, currentY - 1, imgWidth + 2, imgHeight + 2);

    doc.addImage(imgData.dataUrl, imgData.format, imgX, currentY, imgWidth, imgHeight);
    currentY += imgHeight + 8;
  } else {
    // Fallback banner
    doc.setDrawColor(200, 180, 160);
    doc.setFillColor(245, 240, 230);
    doc.roundedRect(margin, currentY, contentWidth, 20, 2, 2, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(120, 100, 80);
    doc.text(`[Archival Plate: ${illustration.title} - High-Res Image preserved at archival repository]`, margin + 4, currentY + 11);
    currentY += 26;
  }

  // Bibliographic Citation Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(210, 195, 180);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, contentWidth, 26, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(140, 70, 20);
  doc.text('STANDARDIZED SCHOLARLY CITATION', margin + 4, currentY + 5);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(40, 40, 40);
  const citationLines = doc.splitTextToSize(citationText || `${illustration.title}. (${illustration.date}). ${illustration.source}.`, contentWidth - 8);
  doc.text(citationLines, margin + 4, currentY + 11);
  currentY += 32;

  // Historical Analysis / Description
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 25, 20);
  doc.text('Archival Context & Significance', margin, currentY);
  currentY += 5;

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 50, 45);
  const descText = illustration.description || 'Archival plate documenting the iconography and material culture of the transatlantic crossing.';
  const descLines = doc.splitTextToSize(descText, contentWidth);
  const drawPlateFooter = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text('Academic Curation: Dr. Kathryn Burns, UNC Chapel Hill • Curatorial Database: Slavery Images Archive', margin, pageHeight - margin + 2);
  };
  const lineH = 4.2;
  const maxContentBottom = pageHeight - margin - 10;

  for (const line of descLines) {
    if (currentY + lineH > maxContentBottom) {
      drawPlateFooter();
      doc.addPage();
      doc.setFillColor(250, 248, 245);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      doc.setFont('times', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(120, 100, 80);
      doc.text(`${illustration.title} — Archival Context (cont.)`, margin, margin + 4);
      doc.setFont('times', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(60, 50, 45);
      currentY = margin + 12;
    }
    currentY = drawPdfTextLines(doc, [line], margin, currentY, lineH, { fontSizePt: 8.5, colorRgb: [60, 50, 45], maxWidthMm: contentWidth });
  }
  currentY += 4;

  // Academic Lead Note
  drawPlateFooter();

  // Save the PDF
  const filename = `Plate_${illustration.regId.replace(/[^a-zA-Z0-9]/g, '_')}_Dossier.pdf`;
  doc.save(filename);
};

/**
 * Generates a high-resolution academic PDF dossier for an antique cartographic plate
 * complete with the plate scan, cartouche framing, citation, toponyms, and georeferenced bounds.
 */
export const exportHistoricalPlatePDF = async (
  plate: HistoricalMapPlate,
  citationText?: string
): Promise<void> => {
  const { jsPDF } = await loadJsPDF();
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - (margin * 2);

  // Background Wash
  doc.setFillColor(250, 248, 245);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Header Banner & Border
  doc.setDrawColor(180, 160, 140);
  doc.setLineWidth(0.4);
  doc.line(margin, margin + 11, pageWidth - margin, margin + 11);

  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(120, 53, 15);
  doc.text('AFRICA DATA ATLAS • ARCHIVAL CARTOGRAPHIC DOSSIER', margin, margin + 6);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`PLATE REF: ${plate.id.toUpperCase()}`, pageWidth - margin - 45, margin + 6);

  // Document Title
  let currentY = margin + 18;
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(30, 25, 20);
  const titleLines = doc.splitTextToSize(plate.title, contentWidth);
  doc.text(titleLines, margin, currentY);
  currentY += (titleLines.length * 5.8) + 2;

  // Metadata Bar
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 80, 70);
  const metaText = `Cartographer: ${plate.cartographer} (${plate.year})   |   Century: ${plate.century}   |   Institution: ${plate.institution}`;
  doc.text(doc.splitTextToSize(metaText, contentWidth), margin, currentY);
  currentY += 8;

  // Render High-DPI Antique Plate Image
  const candidates = [plate.imageUrl, ...(plate.fallbackUrls || []), plate.thumbnailUrl];
  const imgData = await loadImageAsDataUrl(candidates, 'JPEG');
  if (imgData) {
    const imgAspect = imgData.aspectRatio || 1.33;
    const maxH = 94;
    const imgW = Math.min(contentWidth, maxH * imgAspect);
    const imgH = imgW / imgAspect;
    const imgX = margin + (contentWidth - imgW) / 2;

    // Cartouche decorative double border
    doc.setDrawColor(180, 150, 120);
    doc.setLineWidth(0.6);
    doc.rect(imgX - 1.5, currentY - 1.5, imgW + 3, imgH + 3);
    doc.setDrawColor(220, 210, 195);
    doc.setLineWidth(0.2);
    doc.rect(imgX - 2.8, currentY - 2.8, imgW + 5.6, imgH + 5.6);

    doc.addImage(imgData.dataUrl, imgData.format, imgX, currentY, imgW, imgH);
    currentY += imgH + 8;
  } else {
    // Archival placeholder box
    doc.setFillColor(245, 240, 230);
    doc.roundedRect(margin, currentY, contentWidth, 24, 2, 2, 'F');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(120, 100, 80);
    doc.text(`[Archival Plate Scan: ${plate.title} — High-resolution scan preserved at ${plate.institution}]`, margin + 4, currentY + 13);
    currentY += 30;
  }

  // Bibliographic Citation Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(210, 195, 180);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, currentY, contentWidth, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(140, 70, 20);
  doc.text('STANDARDIZED SCHOLARLY CITATION', margin + 4, currentY + 5);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(40, 40, 40);
  const defaultCitation = `${plate.cartographer} (${plate.year}). "${plate.title}." ${plate.source}. Preserved at ${plate.institution}.`;
  const citationLines = doc.splitTextToSize(citationText || defaultCitation, contentWidth - 8);
  doc.text(citationLines, margin + 4, currentY + 10);
  currentY += 28;

  // Historical Analysis & Significance
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 25, 20);
  doc.text('Historical & Epistemological Significance', margin, currentY);
  currentY += 4.5;

  const drawHistFooter = () => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(120, 115, 110);
    doc.text(`Afriata Cartographic Observatory • DOI: ${ATLAS_DOI} • CC BY 4.0 Open Access`, margin, pageHeight - margin + 2);
  };
  const ensureHistPageSpace = (neededMm: number) => {
    if (currentY + neededMm > pageHeight - margin - 10) {
      drawHistFooter();
      doc.addPage();
      doc.setFillColor(250, 248, 245);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      doc.setFont('times', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(120, 100, 80);
      doc.text(`${plate.title} — Archival Dossier (cont.)`, margin, margin + 4);
      currentY = margin + 12;
    }
  };

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(50, 45, 40);
  const descLines = doc.splitTextToSize(plate.description, contentWidth);
  for (const line of descLines) {
    ensureHistPageSpace(4.2);
    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(50, 45, 40);
    currentY = drawPdfTextLines(doc, [line], margin, currentY, 4.0, { fontSizePt: 8.5, colorRgb: [50, 45, 40], maxWidthMm: contentWidth });
  }
  currentY += 4;

  // Key Toponyms Observed
  if (plate.toponymsToObserve && plate.toponymsToObserve.length > 0) {
    ensureHistPageSpace(8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(140, 70, 20);
    doc.text('Documented Historic Toponyms:', margin, currentY);

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(60, 60, 60);
    const toponymLines = doc.splitTextToSize(plate.toponymsToObserve.join('   •   '), contentWidth - 50);
    currentY = drawPdfTextLines(doc, toponymLines, margin + 50, currentY, 3.8, { fontSizePt: 7.5, colorRgb: [60, 60, 60], maxWidthMm: contentWidth - 50 });
    currentY += 2;
  }

  // Georeferenced Coordinates
  if (plate.homographyBounds) {
    ensureHistPageSpace(6);
    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(120, 115, 110);
    const boundsText = `Georeferenced Homography: North ${plate.homographyBounds.north}°  |  South ${plate.homographyBounds.south}°  |  West ${plate.homographyBounds.west}°  |  East ${plate.homographyBounds.east}°`;
    doc.text(boundsText, margin, currentY);
  }

  // Running Footer
  drawHistFooter();

  const cleanFilename = `Plate_${plate.id}_Archival_Dossier.pdf`;
  doc.save(cleanFilename);
};
