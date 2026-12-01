import { downloadBlob, downloadFile, svgMarkupToPngBlob } from '../../utils/exportUtils';

export async function exportAfricaMapPng(
  svgEl: SVGSVGElement,
  options: {
    bgChoice: 'white' | 'dark' | 'transparent';
    cartographySource: 'authentic_final' | 'schematic';
    includeWatermark: boolean;
    mapMode: string;
  }
): Promise<void> {
  const { bgChoice, cartographySource, includeWatermark, mapMode } = options;
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgEl);

  const baseWidth = 1000;
  const baseHeight = cartographySource === 'authentic_final' ? Math.round(1000 * (5867 / 5796)) : 1100;
  const pngBlob = await svgMarkupToPngBlob(svgString, {
    width: baseWidth,
    height: baseHeight,
    scale: 2,
    background: bgChoice,
    drawOverlay: includeWatermark
      ? (ctx, canvas) => {
          ctx.fillStyle = bgChoice === 'dark' ? '#10b981' : '#047857';
          ctx.font = 'bold 24px monospace';
          ctx.fillText('AFRICA DATA ATLAS • AUTHENTIC CARTOGRAPHY', 40, canvas.height - 40);

          ctx.fillStyle = bgChoice === 'dark' ? '#a1a1aa' : '#64748b';
          ctx.font = '16px monospace';
          ctx.fillText(`Exported ${new Date().toISOString().split('T')[0]} • 54 Sovereign African Nations & Territories`, 40, canvas.height - 18);
        }
      : undefined,
  });
  downloadBlob(`africa_data_atlas_${mapMode}_${new Date().toISOString().split('T')[0]}.png`, pngBlob);
}

export function exportAfricaMapSvg(
  svgEl: SVGSVGElement,
  options: {
    bgChoice: 'white' | 'dark' | 'transparent';
    withWatermark: boolean;
    mapMode: string;
  }
): void {
  const { bgChoice, withWatermark, mapMode } = options;
  const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;

  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clonedSvg.setAttribute('version', '1.1');
  clonedSvg.setAttribute('data-author', 'ZéLuis F. Correia');
  clonedSvg.setAttribute('data-curator', 'Afriata');
  clonedSvg.setAttribute('data-license', 'CC BY 4.0 (LICENSE-ASSETS)');
  clonedSvg.setAttribute('data-copyright', '© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0.');
  clonedSvg.setAttribute('data-doi', '10.6084/m9.figshare.34065711');

  if (bgChoice !== 'transparent') {
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', '-10000');
    bgRect.setAttribute('y', '-10000');
    bgRect.setAttribute('width', '40000');
    bgRect.setAttribute('height', '40000');
    bgRect.setAttribute('fill', bgChoice === 'dark' ? '#09090b' : '#ffffff');
    clonedSvg.insertBefore(bgRect, clonedSvg.firstChild);
  }

  if (withWatermark) {
    const textGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    textGroup.setAttribute('id', 'atlas-export-metadata');

    const titleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    titleText.setAttribute('x', '160');
    titleText.setAttribute('y', '5680');
    titleText.setAttribute('font-family', 'system-ui, -apple-system, sans-serif');
    titleText.setAttribute('font-size', '72');
    titleText.setAttribute('font-weight', 'bold');
    titleText.setAttribute('fill', bgChoice === 'dark' ? '#10b981' : '#047857');
    titleText.textContent = 'AFRICA DATA ATLAS • AUTHENTIC VECTOR CARTOGRAPHY';

    const subtitleText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    subtitleText.setAttribute('x', '160');
    subtitleText.setAttribute('y', '5760');
    subtitleText.setAttribute('font-family', 'monospace');
    subtitleText.setAttribute('font-size', '44');
    subtitleText.setAttribute('fill', bgChoice === 'dark' ? '#a1a1aa' : '#64748b');
    subtitleText.textContent = `Exported ${new Date().toISOString().split('T')[0]} • Mode: ${mapMode.toUpperCase()} • 54 Sovereign African Nations & Territories`;

    textGroup.appendChild(titleText);
    textGroup.appendChild(subtitleText);
    clonedSvg.appendChild(textGroup);
  }

  const serializer = new XMLSerializer();
  let svgString = serializer.serializeToString(clonedSvg);

  const provenanceHeader = `<!--
  ============================================================================
  AFRIATA CARTOGRAPHIC OBSERVATORY — VECTOR TOPOLOGY ARCHITECTURE
  Author & Cartographer: ZéLuis F. Correia
  License: CC BY 4.0 (LICENSE-ASSETS) • Code: MIT (LICENSE-CODE)
  Coordinate Space: 5796 x 5867 High-Precision Vector Grid
  Derived Admin-1 Subdivisions & Hydrographic Coastline Calibrations
  DOI: 10.6084/m9.figshare.34065711 • Open Science Archive
  ============================================================================
-->\n`;
  if (!svgString.startsWith('<!--')) {
    svgString = provenanceHeader + svgString;
  }

  downloadFile(
    `africa_data_atlas_${mapMode}_${new Date().toISOString().split('T')[0]}.svg`,
    svgString,
    'image/svg+xml;charset=utf-8'
  );
}
