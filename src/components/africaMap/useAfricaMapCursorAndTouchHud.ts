import type React from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { computeGeoCoordinatesFromPoint } from './africaMapViewport';

export function useAfricaMapTouchHud() {
  const [showTouchHud, setShowTouchHud] = useState<boolean>(false);
  const touchHudTimerRef = useRef<number | null>(null);

  const triggerTouchHud = useCallback((_message = 'Use 2 fingers to zoom & pan') => {
    setShowTouchHud(true);
    if (touchHudTimerRef.current !== null) window.clearTimeout(touchHudTimerRef.current);
    touchHudTimerRef.current = window.setTimeout(() => {
      touchHudTimerRef.current = null;
      setShowTouchHud(false);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (touchHudTimerRef.current !== null) window.clearTimeout(touchHudTimerRef.current);
    };
  }, []);

  return { showTouchHud, triggerTouchHud };
}

interface UseAfricaMapCursorHudOptions {
  getContainerRect: () => { left: number; top: number; width: number; height: number } | null;
  handlePanMouseMove: (e: React.MouseEvent<SVGSVGElement>) => void;
  panOffset: { x: number; y: number };
  zoomLevel: number;
  setCursorPos: (pos: { x: number; y: number }) => void;
  setGeoCoordinatesHud: (coords: { lat: string; lon: string } | null) => void;
}

export function useAfricaMapCursorHud({
  getContainerRect,
  handlePanMouseMove,
  panOffset,
  zoomLevel,
  setCursorPos,
  setGeoCoordinatesHud,
}: UseAfricaMapCursorHudOptions) {
  const cursorHudRafRef = useRef<number | null>(null);
  const pendingHudClientRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (cursorHudRafRef.current !== null) cancelAnimationFrame(cursorHudRafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    handlePanMouseMove(e);
    pendingHudClientRef.current = { x: e.clientX, y: e.clientY };
    if (cursorHudRafRef.current === null) {
      cursorHudRafRef.current = requestAnimationFrame(() => {
        cursorHudRafRef.current = null;
        const client = pendingHudClientRef.current;
        const rect = getContainerRect();
        if (!client || !rect) return;
        const clientX = client.x - rect.left;
        const clientY = client.y - rect.top;
        setCursorPos({ x: clientX, y: clientY });
        setGeoCoordinatesHud(
          computeGeoCoordinatesFromPoint(clientX, clientY, rect.width, rect.height, panOffset, zoomLevel)
        );
      });
    }
  }, [getContainerRect, handlePanMouseMove, panOffset.x, panOffset.y, setCursorPos, setGeoCoordinatesHud, zoomLevel]);

  return { handleMouseMove };
}
