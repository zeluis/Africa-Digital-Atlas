export const AFRICA_MAP_VIEWBOX_METRICS = {
  width: 5796,
  height: 5867,
  cx: 2898,
  cy: 2933,
} as const;

export interface MapTransform {
  zoom: number;
  x: number;
  y: number;
}

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function computeFitToElementTransform(
  bbox: { x: number; y: number; width: number; height: number },
  options: { padding?: number; maxZoom?: number; minZoom?: number } = {}
): MapTransform | null {
  if (bbox.width === 0 || bbox.height === 0) return null;
  const { padding = 200, maxZoom = 3.5, minZoom = 0.9 } = options;

  const elemCenterX = bbox.x + bbox.width / 2;
  const elemCenterY = bbox.y + bbox.height / 2;

  const scaleX = (AFRICA_MAP_VIEWBOX_METRICS.width - padding * 2) / bbox.width;
  const scaleY = (AFRICA_MAP_VIEWBOX_METRICS.height - padding * 2) / bbox.height;
  const targetZoom = Math.max(minZoom, Math.min(maxZoom, Math.min(scaleX, scaleY) * 0.85));

  return {
    zoom: targetZoom,
    x: (AFRICA_MAP_VIEWBOX_METRICS.cx - elemCenterX) * (targetZoom / 2.5),
    y: (AFRICA_MAP_VIEWBOX_METRICS.cy - elemCenterY) * (targetZoom / 2.5),
  };
}

export function computeCountryZoomTransform(bbox: BoundingBox): MapTransform {
  const boxWidth = Math.max(120, bbox.maxX - bbox.minX);
  const boxHeight = Math.max(120, bbox.maxY - bbox.minY);
  const elemCenterX = (bbox.minX + bbox.maxX) / 2;
  const elemCenterY = (bbox.minY + bbox.maxY) / 2;

  const padding = 220;
  const scaleX = (AFRICA_MAP_VIEWBOX_METRICS.width - padding * 2) / boxWidth;
  const scaleY = (AFRICA_MAP_VIEWBOX_METRICS.height - padding * 2) / boxHeight;
  const targetZoom = Math.max(1.3, Math.min(4.2, Math.min(scaleX, scaleY) * 0.78));

  return {
    zoom: targetZoom,
    x: (AFRICA_MAP_VIEWBOX_METRICS.cx - elemCenterX) * targetZoom,
    y: (AFRICA_MAP_VIEWBOX_METRICS.cy - elemCenterY) * targetZoom,
  };
}

export function computeGeoCoordinatesFromPoint(
  clientX: number,
  clientY: number,
  svgWidth: number,
  svgHeight: number,
  panOffset: { x: number; y: number },
  zoomLevel: number
): { lat: string; lon: string } | null {
  if (svgWidth <= 0 || svgHeight <= 0) return null;

  const scaleX = AFRICA_MAP_VIEWBOX_METRICS.width / svgWidth;
  const scaleY = AFRICA_MAP_VIEWBOX_METRICS.height / svgHeight;
  const svgX = clientX * scaleX;
  const svgY = clientY * scaleY;

  const mapX = (svgX - panOffset.x - AFRICA_MAP_VIEWBOX_METRICS.cx) / zoomLevel + AFRICA_MAP_VIEWBOX_METRICS.cx;
  const mapY = (svgY - panOffset.y - AFRICA_MAP_VIEWBOX_METRICS.cy) / zoomLevel + AFRICA_MAP_VIEWBOX_METRICS.cy;

  const latDeg = (3280 - mapY) / 69.6;
  const lonDeg = (mapX - 1500) / 65.0;

  if (latDeg >= -42 && latDeg <= 42 && lonDeg >= -28 && lonDeg <= 60) {
    return {
      lat: `${Math.abs(latDeg).toFixed(2)}°${latDeg >= 0 ? 'N' : 'S'}`,
      lon: `${Math.abs(lonDeg).toFixed(2)}°${lonDeg >= 0 ? 'E' : 'W'}`,
    };
  }
  return null;
}

export function computeTooltipPlacement(
  pos: { x: number; y: number },
  container: HTMLDivElement | null,
  tooltipWidth = 320,
  tooltipHeight = 220
): { left: number; top: number } {
  if (!container) return { left: pos.x + 14, top: pos.y - 24 };

  const cWidth = container.clientWidth;
  const cHeight = container.clientHeight;

  let left = pos.x + 14;
  if (left + tooltipWidth > cWidth - 12) {
    left = pos.x - tooltipWidth - 14;
  }
  left = Math.max(12, Math.min(left, cWidth - tooltipWidth - 12));

  let top = pos.y - 24;
  if (top + tooltipHeight > cHeight - 12) {
    top = cHeight - tooltipHeight - 12;
  }
  top = Math.max(12, top);

  return { left, top };
}
