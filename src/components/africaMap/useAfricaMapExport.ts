import { useState, useRef, useEffect } from 'react';
import { exportAfricaMapPng, exportAfricaMapSvg } from './africaMapExport';
import { useDismissibleLayer } from '../../hooks/useDismissibleLayer';
import type { MapDisplayMode } from './useAfricaMapLayerState';

export interface UseAfricaMapExportParams {
  svgRef: React.RefObject<SVGSVGElement | null>;
  cartographySource: 'authentic_final' | 'schematic';
  mapMode: MapDisplayMode;
}

export function useAfricaMapExport({
  svgRef,
  cartographySource,
  mapMode,
}: UseAfricaMapExportParams) {
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);
  const [isExportingSvg, setIsExportingSvg] = useState<boolean>(false);
  const [exportSvgSuccess, setExportSvgSuccess] = useState<boolean>(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
  const [exportBg] = useState<'white' | 'dark' | 'transparent'>('white');
  const [exportIncludeWatermark] = useState<boolean>(true);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const exportSuccessTimerRef = useRef<number | null>(null);
  const exportSvgSuccessTimerRef = useRef<number | null>(null);

  useDismissibleLayer({
    isOpen: isExportMenuOpen,
    onDismiss: () => setIsExportMenuOpen(false),
    refs: [exportMenuRef],
    pointerEvent: 'mousedown',
  });

  useEffect(() => {
    return () => {
      if (exportSuccessTimerRef.current !== null) window.clearTimeout(exportSuccessTimerRef.current);
      if (exportSvgSuccessTimerRef.current !== null) window.clearTimeout(exportSvgSuccessTimerRef.current);
    };
  }, []);

  const handleDownloadPng = async (customBg?: 'white' | 'dark' | 'transparent') => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    setIsExporting(true);
    try {
      await exportAfricaMapPng(svgEl, {
        bgChoice: customBg || exportBg,
        cartographySource,
        includeWatermark: exportIncludeWatermark,
        mapMode,
      });
      setExportSuccess(true);
      if (exportSuccessTimerRef.current !== null) window.clearTimeout(exportSuccessTimerRef.current);
      exportSuccessTimerRef.current = window.setTimeout(() => {
        exportSuccessTimerRef.current = null;
        setExportSuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Failed to export map PNG', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadSvg = async (customOptions?: {
    bg?: 'white' | 'dark' | 'transparent';
    includeWatermark?: boolean;
  }) => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    setIsExportingSvg(true);
    try {
      exportAfricaMapSvg(svgEl, {
        bgChoice: customOptions?.bg || exportBg,
        withWatermark:
          customOptions?.includeWatermark !== undefined
            ? customOptions.includeWatermark
            : exportIncludeWatermark,
        mapMode,
      });
      setExportSvgSuccess(true);
      if (exportSvgSuccessTimerRef.current !== null) window.clearTimeout(exportSvgSuccessTimerRef.current);
      exportSvgSuccessTimerRef.current = window.setTimeout(() => {
        exportSvgSuccessTimerRef.current = null;
        setExportSvgSuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Failed to export map SVG', err);
    } finally {
      setIsExportingSvg(false);
    }
  };

  return {
    isExporting,
    exportSuccess,
    isExportingSvg,
    exportSvgSuccess,
    isExportMenuOpen,
    setIsExportMenuOpen,
    exportMenuRef,
    handleDownloadPng,
    handleDownloadSvg,
  };
}
