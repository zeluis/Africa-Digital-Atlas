/**
 * Executive Sovereign Intelligence & Multi-Asset Briefing Dossier PDF Builders
 */

import { atlas } from '../data/atlas-store';
import { ATLAS_DOI } from '../data/platformMetadata';
import {
  captureCountryHeaderImage,
  drawPdfTextLines,
  loadAtlasFormatters,
  loadImageAsDataUrl,
  loadJsPDF,
  renderCountrySilhouetteToCanvas,
} from './pdfSharedHelpers';

/**
 * Generates an executive 2-page Country Intelligence Dossier PDF
 * Prints the complete country header as an image (including flag, badges, and SVG silhouette)
 */
export const exportCountryIntelligenceBriefingPDF = async (
  country: {
    id: string;
    name: string;
    officialName?: string;
    capital: string;
    region: string;
    subregion?: string;
    landAreaKm2?: number;
    gdpNominalUsd?: number;
    population?: number;
    hdi?: number;
  },
  options?: {
    headerElementId?: string;
  }
): Promise<void> => {
  const { jsPDF } = await loadJsPDF();
  const { getCountryTradeFlows, getCountryMineralsProfile, ensureCriticalMineralsLoaded } = await import('../data/criticalMineralsData');
  const { ensureUnescoHeritageSitesLoaded } = await import('../data/unescoHeritageRegistry');
  const { formatGDP, formatPopulation, formatCurrency } = await loadAtlasFormatters();
  await ensureCriticalMineralsLoaded();

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - (margin * 2);

  const nominalGdp = atlas.getIndicatorValue(country.id, 'NY.GDP.MKTP.CD') ?? country.gdpNominalUsd ?? null;
  const population = atlas.getIndicatorValue(country.id, 'SP.POP.TOTL') ?? country.population ?? null;
  const hdi = atlas.getIndicatorValue(country.id, 'UNDP.HDI.INDEX') ?? country.hdi ?? null;
  const gdpPerCapita = population && population > 0 && nominalGdp && nominalGdp > 0 ? Math.round((nominalGdp * 1e9) / (population * 1e6)) : null;
  const tradeProfile = getCountryTradeFlows(country.id, country.name);
  const mineralsProfile = getCountryMineralsProfile(country.id, country.name);
  const allHeritageSites = await ensureUnescoHeritageSitesLoaded();
  const heritageSites = allHeritageSites.filter(s => s.entityId === country.id || s.isoCode === country.id);

  // ================= PAGE 1 =================
  doc.setFillColor(252, 250, 247);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Accent Rule
  doc.setFillColor(16, 185, 129); // Emerald accent
  doc.rect(margin, margin - 4, contentWidth, 2, 'F');

  // Header Title
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  doc.text('AFRICA DATA ATLAS • EXECUTIVE SOVEREIGN INTELLIGENCE DOSSIER', margin, margin + 2);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 110);
  doc.text(`ISO-3: ${country.id} • DOI: ${ATLAS_DOI}`, pageWidth - margin - 70, margin + 2);

  let currentY = margin + 5;

  // Print Full Country Header As Image (including flag, badges, and authentic SVG silhouette)
  try {
    const headerImg = await captureCountryHeaderImage(options?.headerElementId || 'country-dossier-header-card', country);
    if (headerImg) {
      const headerW = contentWidth;
      const headerH = Math.min(52, headerW / headerImg.aspectRatio);
      doc.addImage(headerImg.dataUrl, headerImg.format, margin, currentY, headerW, headerH);
      currentY += headerH + 5;
    } else {
      doc.setFont('times', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(24, 24, 27);
      currentY = drawPdfTextLines(doc, [country.name], margin, currentY + 12, 8, {
        fontSizePt: 22,
        colorRgb: [24, 24, 27],
        maxWidthMm: contentWidth,
        bold: true
      }) + 4;
    }
  } catch (err) {
    console.warn('Failed to embed header image in PDF:', err);
    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(24, 24, 27);
    currentY = drawPdfTextLines(doc, [country.name], margin, currentY + 12, 8, {
      fontSizePt: 22,
      colorRgb: [24, 24, 27],
      maxWidthMm: contentWidth,
      bold: true
    }) + 4;
  }

  // Dividing line
  doc.setDrawColor(210, 200, 190);
  doc.setLineWidth(0.3);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 5;

  // Section 1: Macroeconomic Indicator Matrix
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('1. Core Macroeconomic & Demographic Fundamentals', margin, currentY + 2);
  currentY += 5;

  const statBoxes = [
    { label: 'Nominal GDP (2024)', value: formatGDP(nominalGdp) },
    { label: 'Total Population', value: formatPopulation(population) },
    { label: 'GDP per Capita (Nominal)', value: gdpPerCapita !== null && gdpPerCapita > 0 ? formatCurrency(gdpPerCapita) : '—' },
    { label: 'Human Development (HDI)', value: hdi !== null && hdi > 0 ? hdi.toFixed(3) : '—' },
  ];

  let boxX = margin;
  const boxWidth = (contentWidth - 9) / 4;
  const boxY = currentY;

  statBoxes.forEach(stat => {
    doc.setFillColor(245, 240, 235);
    doc.roundedRect(boxX, boxY, boxWidth, 16, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(110, 100, 90);
    doc.text(stat.label, boxX + 3, boxY + 5);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(20, 20, 20);
    doc.text(stat.value, boxX + 3, boxY + 12.5);

    boxX += boxWidth + 3;
  });

  currentY += 21;

  // Section 2: 10-Year Structural Trajectory Table (2015-2024)
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('2. Ten-Year Structural Convergence Trajectory (2015–2024)', margin, currentY + 2);
  currentY += 5;

  const years = [2015, 2017, 2019, 2021, 2023, 2024];
  const tableY = currentY;
  const colWidth = contentWidth / 7;

  // Table Header
  doc.setFillColor(235, 230, 220);
  doc.rect(margin, tableY, contentWidth, 6.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(50, 45, 40);
  doc.text('Indicator Series', margin + 2, tableY + 4.5);

  years.forEach((yr, idx) => {
    doc.text(yr.toString(), margin + colWidth + (idx * colWidth) + 4, tableY + 4.5);
  });

  const rowSeries = [
    { label: 'Real GDP Growth (%)', id: 'NY.GDP.MKTP.KD.ZG', unit: '%' },
    { label: 'Inflation CPI (%)', id: 'FP.CPI.TOTL.ZG', unit: '%' },
    { label: 'Gross Govt Debt (% GDP)', id: 'GC.DOD.TOTL.GD.ZS', unit: '%' },
    { label: 'Life Expectancy (Years)', id: 'SP.DYN.LE00.IN', unit: 'y' },
    { label: 'Electricity Access (% pop)', id: 'EG.ELC.ACCS.ZS', unit: '%' }
  ];

  let currentTableRowY = tableY + 6.5;
  rowSeries.forEach((series, sIdx) => {
    if (sIdx % 2 === 1) {
      doc.setFillColor(248, 245, 240);
      doc.rect(margin, currentTableRowY, contentWidth, 6, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(50, 45, 40);
    doc.text(series.label, margin + 2, currentTableRowY + 4.2);

    years.forEach((yr, idx) => {
      const obs = atlas.getObservations(country.id, series.id).find(o => o.period === yr);
      const val = obs?.value ?? (yr === 2024 ? atlas.getIndicatorValue(country.id, series.id) : null);
      const textVal = val !== undefined && val !== null ? `${val.toFixed(1)}${series.unit}` : '—';
      doc.setFont('courier', 'normal');
      doc.text(textVal, margin + colWidth + (idx * colWidth) + 4, currentTableRowY + 4.2);
    });

    currentTableRowY += 6;
  });

  currentY = currentTableRowY + 6;

  // Section 3: Demographic & Economic Structure Brief
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('3. Macro-Historical Overview & Institutional Context', margin, currentY);
  currentY += 5;

  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(50, 45, 40);

  const narrativeText = `${country.name} represents a sovereign jurisdiction within ${country.region}. With a demographic base of ${formatPopulation(population)} citizens and a total domestic output of ${formatGDP(nominalGdp)}, the nation participates across continental trade corridors. Under the African Continental Free Trade Area (AfCFTA), the country maintains bilateral trade relationships with regional peers and multilateral trading partners.`;
  const splitNarrative = doc.splitTextToSize(narrativeText, contentWidth);
  drawPdfTextLines(doc, splitNarrative, margin, currentY, 4.2, {
    fontSizePt: 8.5,
    colorRgb: [50, 45, 40],
    maxWidthMm: contentWidth
  });

  // ================= PAGE 2 =================
  doc.addPage();
  doc.setFillColor(252, 250, 247);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  // Top Accent Rule
  doc.setFillColor(14, 165, 233); // Cyan accent
  doc.rect(margin, margin - 4, contentWidth, 2, 'F');

  // Header Title
  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 53, 15);
  doc.text('AFRICA DATA ATLAS • TRADE, CRITICAL MINERALS & HERITAGE PROFILE', margin, margin + 2);

  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 110);
  doc.text(`ISO-3: ${country.id}`, pageWidth - margin - 24, margin + 2);

  const startSubPage = () => {
    doc.addPage();
    doc.setFillColor(252, 250, 247);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    doc.setFillColor(14, 165, 233);
    doc.rect(margin, margin - 4, contentWidth, 2, 'F');
    return margin + 10;
  };

  // Section 4: Critical Minerals & Energy Transition
  let page2Y = margin + 14;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('4. Strategic Critical Minerals & Beneficiation Status', margin, page2Y);
  page2Y += 6;

  if (mineralsProfile && mineralsProfile.keyMinerals.length > 0) {
    doc.setFont('times', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(60, 55, 50);
    const summaryLines = doc.splitTextToSize(mineralsProfile.summary, contentWidth);
    page2Y = drawPdfTextLines(doc, summaryLines, margin, page2Y, 4, {
      fontSizePt: 8.5,
      colorRgb: [60, 55, 50],
      maxWidthMm: contentWidth
    }) + 3;

    mineralsProfile.keyMinerals.slice(0, 3).forEach(mineral => {
      if (page2Y + 14 > pageHeight - 25) page2Y = startSubPage();
      doc.setFillColor(242, 238, 232);
      doc.roundedRect(margin, page2Y, contentWidth, 12, 1, 1, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(20, 20, 20);
      drawPdfTextLines(doc, [`${mineral.mineral} (${mineral.chemicalSymbol}) — ${mineral.category}`], margin + 3, page2Y + 5, 4, {
        fontSizePt: 8.5,
        colorRgb: [20, 20, 20],
        maxWidthMm: contentWidth - 6,
        bold: true
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 90, 80);
      const appText = `Application: ${mineral.strategicApplication} • Status: ${mineral.refiningStatus}`;
      drawPdfTextLines(doc, doc.splitTextToSize(appText, contentWidth - 6).slice(0, 1), margin + 3, page2Y + 9.5, 3.5, {
        fontSizePt: 7.5,
        colorRgb: [100, 90, 80],
        maxWidthMm: contentWidth - 6
      });

      page2Y += 14;
    });
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text('National minerals profile under indexing or non-primary mineral exporter.', margin, page2Y);
    page2Y += 8;
  }

  // Section 5: AfCFTA Trade Corridors & Partners
  page2Y += 4;
  if (page2Y > pageHeight - 40) page2Y = startSubPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('5. AfCFTA Continental Trade Profile & Top Partners', margin, page2Y);
  page2Y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 55, 50);
  const corridorLines = doc.splitTextToSize(`Intra-African Trade Share: ${tradeProfile.intraAfricanSharePct}% • Corridor Integration: ${tradeProfile.afcftaCorridorNote}`, contentWidth);
  page2Y = drawPdfTextLines(doc, corridorLines, margin, page2Y, 4, {
    fontSizePt: 8.5,
    colorRgb: [60, 55, 50],
    maxWidthMm: contentWidth
  }) + 3;

  tradeProfile.topPartners.slice(0, 3).forEach(p => {
    if (page2Y > pageHeight - 25) page2Y = startSubPage();
    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(40, 40, 40);
    page2Y = drawPdfTextLines(doc, [`• ${p.name} (${p.role}): ${p.sharePct}% of total trade volume`], margin + 3, page2Y, 4.5, {
      fontSizePt: 8,
      colorRgb: [40, 40, 40],
      maxWidthMm: contentWidth - 6,
      bold: true
    });
  });

  // Section 6: UNESCO Cultural & Natural Heritage
  page2Y += 5;
  if (page2Y > pageHeight - 40) page2Y = startSubPage();
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 25, 20);
  doc.text('6. Designated UNESCO World Heritage Sites', margin, page2Y);
  page2Y += 6;

  if (heritageSites.length > 0) {
    heritageSites.slice(0, 6).forEach(site => {
      if (page2Y + 11 > pageHeight - 36) page2Y = startSubPage();
      doc.setFont('times', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(120, 53, 15);
      drawPdfTextLines(doc, [`• ${site.site} (${site.dateInscribed})`], margin + 2, page2Y, 4, {
        fontSizePt: 8.5,
        colorRgb: [120, 53, 15],
        maxWidthMm: contentWidth - 6,
        bold: true
      });

      doc.setFont('times', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(60, 60, 60);
      const siteDesc = site.shortDescription || site.criteriaTxt || '';
      const descLine = doc.splitTextToSize(siteDesc, contentWidth - 10).slice(0, 1);
      if (descLine.length > 0) {
        drawPdfTextLines(doc, descLine, margin + 6, page2Y + 4, 3.6, {
          fontSizePt: 7.5,
          colorRgb: [60, 60, 60],
          maxWidthMm: contentWidth - 10
        });
      }
      page2Y += 9;
    });
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 100, 100);
    doc.text('No current UNESCO World Heritage Sites inscribed in official catalog.', margin, page2Y);
  }

  // Section 7: Epistemic Provenance & Scholarly Citation
  const provenanceY = pageHeight - margin - 26;
  doc.setDrawColor(210, 200, 190);
  doc.setLineWidth(0.3);
  doc.line(margin, provenanceY, pageWidth - margin, provenanceY);

  doc.setFont('times', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 50, 20);
  doc.text('Methodological Provenance & Citation Standards', margin, provenanceY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(90, 90, 90);
  doc.text(`Compiled from World Bank World Development Indicators (WDI), UNESCO World Heritage Centre, USGS Mineral Commodity Summaries, and the UN Comtrade database. Cryptographically anchored under DOI: ${ATLAS_DOI}.`, margin, provenanceY + 9, { maxWidth: contentWidth });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.text('Dual License: MIT (Code) & Open Data Commons Attribution License (ODC-By v1.0) (Data).', margin, provenanceY + 17);

  // Running Footers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text(`Africa Data Atlas • Sovereign Intelligence Dossier • Page ${p} of ${totalPages}`, margin, pageHeight - margin);
  }

  const cleanFilename = `${country.id}_${country.name.replace(/[^a-zA-Z0-9]/g, '_')}_Intelligence_Dossier.pdf`;
  doc.save(cleanFilename);
};

/**
 * Compiles a bespoke Multi-Asset Academic Research Dossier PDF from saved entities & historical plates,
 * embedding authentic SVG country silhouettes and high-resolution antique map plate scans.
 */
export const exportCustomBriefingDossierPDF = async (
  savedCountryIds: string[],
  savedPlateIds: string[]
): Promise<void> => {
  const { jsPDF } = await loadJsPDF();
  const { HISTORICAL_MAP_PLATES, ensureArchivalCartographyLoaded } = await import('../data/archivalCartographyData');
  await ensureArchivalCartographyLoaded();

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFillColor(30, 27, 24);
  doc.rect(margin, margin, contentWidth, 24, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('AFRIATA: AFRICA DATA ATLAS', margin + 6, margin + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(210, 195, 175);
  doc.text('CUSTOM SCHOLARLY BRIEFING DOSSIER & COMPILATION NOTEBOOK', margin + 6, margin + 17);

  let currentY = margin + 32;

  // Executive Summary of Bookmarked Assets
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(40, 30, 20);
  doc.text('1. Executive Compilation Roster', margin, currentY);
  currentY += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(70, 70, 70);
  doc.text(
    `This briefing synthesizes ${savedCountryIds.length} sovereign territorial profile(s) and ${savedPlateIds.length} archival cartographic plate(s) into an integrated research notebook.`,
    margin,
    currentY,
    { maxWidth: contentWidth }
  );
  currentY += 10;

  // Bookmarked Sovereign Countries Table (with embedded authentic SVG silhouettes)
  if (savedCountryIds.length > 0) {
    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 90, 60);
    doc.text('2. Sovereign Territorial Syntheses', margin, currentY);
    currentY += 6;

    for (let idx = 0; idx < savedCountryIds.length; idx++) {
      const id = savedCountryIds[idx];
      const entity = atlas.getEntity(id);
      if (!entity) continue;

      if (currentY > pageHeight - 35) {
        doc.addPage();
        doc.setFillColor(250, 248, 245);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        currentY = margin + 10;
      }

      const cardH = 24;
      doc.setFillColor(248, 246, 242);
      doc.roundedRect(margin, currentY, contentWidth, cardH, 2, 2, 'F');
      doc.setDrawColor(220, 215, 205);
      doc.setLineWidth(0.2);
      doc.roundedRect(margin, currentY, contentWidth, cardH, 2, 2, 'S');

      // Embed authentic SVG Silhouette on the right side of the card
      try {
        const silData = await renderCountrySilhouetteToCanvas(id, 80, 80);
        if (silData) {
          doc.addImage(silData.dataUrl, 'PNG', margin + contentWidth - 25, currentY + 2, 20, 20);
        }
      } catch {
        // Continue if silhouette fails
      }

      doc.setFont('times', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(20, 20, 20);
      drawPdfTextLines(doc, [`${idx + 1}. ${entity.name} (${entity.id}) — ${entity.region}`], margin + 3, currentY + 6, 4.2, {
        fontSizePt: 9.5,
        colorRgb: [20, 20, 20],
        maxWidthMm: contentWidth - 30,
        bold: true
      });

      const pop = atlas.getIndicatorValue(id, 'SP.POP.TOTL');
      const gdp = atlas.getIndicatorValue(id, 'NY.GDP.MKTP.CD');
      const hdi = atlas.getIndicatorValue(id, 'UNDP.HDI.INDEX');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(80, 80, 80);
      const popTxt = pop ? `${(pop / 1_000_000).toFixed(1)}M` : '—';
      const gdpTxt = gdp ? `$${(gdp / 1_000_000_000).toFixed(1)}B` : '—';
      const hdiTxt = hdi ? hdi.toFixed(3) : '—';
      drawPdfTextLines(doc, [`Capital: ${entity.capital} • Population: ${popTxt} • Nominal GDP: ${gdpTxt} • HDI: ${hdiTxt}`], margin + 3, currentY + 12, 3.8, {
        fontSizePt: 7.5,
        colorRgb: [80, 80, 80],
        maxWidthMm: contentWidth - 30
      });

      const official = entity.officialName ? `Official: ${entity.officialName}` : '';
      const blocs = entity.blocs?.length ? ` • Blocs: ${entity.blocs.join(', ')}` : '';
      const officialLine = doc.splitTextToSize(`${official}${blocs}`, contentWidth - 30).slice(0, 1);
      if (officialLine.length > 0) {
        drawPdfTextLines(doc, officialLine, margin + 3, currentY + 18, 3.8, {
          fontSizePt: 7.5,
          colorRgb: [80, 80, 80],
          maxWidthMm: contentWidth - 30
        });
      }

      currentY += cardH + 4;
    }
    currentY += 4;
  }

  // Bookmarked Cartographic Plates (with embedded antique map scans)
  if (savedPlateIds.length > 0) {
    if (currentY > pageHeight - 45) {
      doc.addPage();
      doc.setFillColor(250, 248, 245);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      currentY = margin + 10;
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(140, 70, 20);
    doc.text('3. Curated Archival Cartographic Plates', margin, currentY);
    currentY += 6;

    for (let pIdx = 0; pIdx < savedPlateIds.length; pIdx++) {
      const pId = savedPlateIds[pIdx];
      const plate = HISTORICAL_MAP_PLATES.find(p => p.id === pId);
      if (!plate) continue;

      const cardH = 34;
      if (currentY + cardH > pageHeight - 20) {
        doc.addPage();
        doc.setFillColor(250, 248, 245);
        doc.rect(0, 0, pageWidth, pageHeight, 'F');
        currentY = margin + 10;
      }

      doc.setFillColor(254, 252, 246);
      doc.roundedRect(margin, currentY, contentWidth, cardH, 2, 2, 'F');
      doc.setDrawColor(230, 215, 195);
      doc.setLineWidth(0.2);
      doc.roundedRect(margin, currentY, contentWidth, cardH, 2, 2, 'S');

      // Embed high-DPI antique plate thumbnail on the left
      let textOffsetLeft = margin + 4;
      try {
        const plateCandidates = [plate.thumbnailUrl, plate.imageUrl, ...(plate.fallbackUrls || [])];
        const plateImg = await loadImageAsDataUrl(plateCandidates, 'JPEG');
        if (plateImg) {
          const thumbW = 38;
          const thumbH = Math.min(28, thumbW / plateImg.aspectRatio);
          const thumbX = margin + 3;
          const thumbY = currentY + (cardH - thumbH) / 2;

          doc.setDrawColor(200, 185, 170);
          doc.setLineWidth(0.3);
          doc.rect(thumbX - 0.5, thumbY - 0.5, thumbW + 1, thumbH + 1);
          doc.addImage(plateImg.dataUrl, plateImg.format, thumbX, thumbY, thumbW, thumbH);
          textOffsetLeft = margin + thumbW + 8;
        }
      } catch {
        // Continue if plate image load fails
      }

      const availableTextWidth = contentWidth - (textOffsetLeft - margin) - 4;

      doc.setFont('times', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 20, 10);
      drawPdfTextLines(doc, doc.splitTextToSize(`Plate ${pIdx + 1}: ${plate.shortTitle || plate.title} (${plate.year})`, availableTextWidth).slice(0, 1), textOffsetLeft, currentY + 6, 4.2, {
        fontSizePt: 9,
        colorRgb: [30, 20, 10],
        maxWidthMm: availableTextWidth,
        bold: true
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(80, 70, 60);
      drawPdfTextLines(doc, doc.splitTextToSize(`Cartographer: ${plate.cartographer} • Century: ${plate.century} • Institution: ${plate.institution}`, availableTextWidth).slice(0, 1), textOffsetLeft, currentY + 12, 3.8, {
        fontSizePt: 7.5,
        colorRgb: [80, 70, 60],
        maxWidthMm: availableTextWidth
      });

      const desc = doc.splitTextToSize(plate.description, availableTextWidth);
      drawPdfTextLines(doc, desc.slice(0, 2), textOffsetLeft, currentY + 18, 3.8, {
        fontSizePt: 7.5,
        colorRgb: [80, 70, 60],
        maxWidthMm: availableTextWidth
      });

      if (plate.toponymsToObserve && plate.toponymsToObserve.length > 0) {
        doc.setFont('courier', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(120, 80, 40);
        drawPdfTextLines(doc, doc.splitTextToSize(`Toponyms: ${plate.toponymsToObserve.slice(0, 4).join(' • ')}`, availableTextWidth).slice(0, 1), textOffsetLeft, currentY + 28, 3.4, {
          fontSizePt: 6.5,
          colorRgb: [120, 80, 40],
          maxWidthMm: availableTextWidth
        });
      }

      currentY += cardH + 4;
    }
  }

  // Footer & Provenance Signoff across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(210, 205, 195);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - margin - 10, pageWidth - margin, pageHeight - margin - 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(120, 115, 110);
    doc.text(`Afriata Cartographic Observatory & Research Repository • DOI: ${ATLAS_DOI} • CC BY 4.0`, margin, pageHeight - margin - 5);
    doc.setFont('courier', 'bold');
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin - 20, pageHeight - margin - 5);
  }

  doc.save('Afriata_Briefing_Dossier_Compilation.pdf');
};
