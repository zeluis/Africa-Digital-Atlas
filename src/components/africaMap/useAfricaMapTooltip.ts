import React, { useState, useRef, useEffect, useCallback } from 'react';
import { triggerHaptic } from '../../utils/mobileHaptics';
import { computeTooltipPlacement } from './africaMapViewport';

export interface UseAfricaMapTooltipOptions {
  containerRef: React.RefObject<HTMLDivElement | null>;
  zoomToCountry: (countryId: string) => void;
}

export function useAfricaMapTooltip({ containerRef, zoomToCountry }: UseAfricaMapTooltipOptions) {
  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
  const [activeTooltipEntityId, setActiveTooltipEntityId] = useState<string | null>(null);
  const [fixedTooltipCoords, setFixedTooltipCoords] = useState<{ x: number; y: number } | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const isInteractingWithTooltipRef = useRef<boolean>(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const resolveEventTooltipCoords = useCallback((e?: React.SyntheticEvent): { x: number; y: number } | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    if (e && 'clientX' in e && typeof (e as React.MouseEvent).clientX === 'number') {
      const me = e as React.MouseEvent;
      if (!Number.isNaN(me.clientX) && !Number.isNaN(me.clientY) && (me.clientX !== 0 || me.clientY !== 0)) {
        return { x: me.clientX - rect.left, y: me.clientY - rect.top };
      }
    }
    const targetEl =
      e?.currentTarget instanceof Element
        ? e.currentTarget
        : e?.target instanceof Element
          ? e.target
          : null;
    if (targetEl) {
      const targetRect = targetEl.getBoundingClientRect();
      if (targetRect.width > 0 || targetRect.height > 0) {
        return {
          x: targetRect.left + targetRect.width / 2 - rect.left,
          y: targetRect.top + targetRect.height / 2 - rect.top,
        };
      }
    }
    return {
      x: Math.round(rect.width / 2),
      y: Math.round(rect.height / 2),
    };
  }, [containerRef]);

  const handleCountryHover = useCallback((countryId: string, e?: React.SyntheticEvent) => {
    if (activeTooltipEntityId || isInteractingWithTooltipRef.current) return;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredEntityId(countryId);
    const coords = resolveEventTooltipCoords(e);
    if (coords) setCursorPos(coords);
  }, [activeTooltipEntityId, resolveEventTooltipCoords]);

  const handleCountryLeave = useCallback(() => {
    if (activeTooltipEntityId || isInteractingWithTooltipRef.current) return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isInteractingWithTooltipRef.current && !activeTooltipEntityId) {
        setHoveredEntityId(null);
      }
    }, 600);
  }, [activeTooltipEntityId]);

  const handleCountryClick = useCallback((countryId: string, e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    triggerHaptic('selection');
    const coords = resolveEventTooltipCoords(e);
    if (coords) setFixedTooltipCoords(coords);
    setActiveTooltipEntityId(countryId);
    setHoveredEntityId(countryId);
    zoomToCountry(countryId);
  }, [resolveEventTooltipCoords, zoomToCountry]);

  const handleTooltipMouseEnter = useCallback(() => {
    isInteractingWithTooltipRef.current = true;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleTooltipMouseLeave = useCallback(() => {
    isInteractingWithTooltipRef.current = false;
    if (activeTooltipEntityId) return;
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isInteractingWithTooltipRef.current && !activeTooltipEntityId) {
        setHoveredEntityId(null);
      }
    }, 400);
  }, [activeTooltipEntityId]);

  const handleDismissTooltip = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    isInteractingWithTooltipRef.current = false;
    setActiveTooltipEntityId(null);
    setFixedTooltipCoords(null);
    setHoveredEntityId(null);
  }, []);

  const getTooltipPosition = useCallback(
    () => computeTooltipPlacement(fixedTooltipCoords || cursorPos, containerRef.current),
    [fixedTooltipCoords, cursorPos, containerRef]
  );

  return {
    hoveredEntityId,
    setHoveredEntityId,
    activeTooltipEntityId,
    setActiveTooltipEntityId,
    fixedTooltipCoords,
    setFixedTooltipCoords,
    cursorPos,
    setCursorPos,
    handleCountryHover,
    handleCountryLeave,
    handleCountryClick,
    handleTooltipMouseEnter,
    handleTooltipMouseLeave,
    handleDismissTooltip,
    getTooltipPosition,
  };
}
