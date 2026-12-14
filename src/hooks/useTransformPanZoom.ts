import React, { useState, useRef, useEffect, useCallback } from 'react';
import { clampNumber, getTouchDistance, type PanOffset } from './panZoomCore';

export interface UseTransformPanZoomOptions {
  minZoom?: number;
  maxZoom?: number;
  initialZoom?: number;
  wheelStep?: number;
  zoomStep?: number;
  resetKey?: string | number;
  requireZoomToPan?: boolean;
  zoomToCursor?: boolean;
  enabled?: boolean;
  shouldIgnoreWheel?: (e: WheelEvent) => boolean;
  shouldIgnoreTouch?: (e: TouchEvent) => boolean;
  shouldIgnoreMouseDown?: (e: React.MouseEvent) => boolean;
}

/**
 * Shared CSS-transform pan/zoom viewport engine (wheel, 2-finger pinch, 1-finger touch pan, mouse drag).
 * All continuous pointer/touch updates are coalesced via requestAnimationFrame.
 */
export function useTransformPanZoom(
  containerRef: React.RefObject<HTMLElement | null>,
  options: UseTransformPanZoomOptions = {}
) {
  const {
    minZoom = 1,
    maxZoom = 5,
    initialZoom = minZoom,
    wheelStep = 0.25,
    zoomStep = 0.5,
    resetKey,
    requireZoomToPan = true,
    zoomToCursor = false,
    enabled = true,
    shouldIgnoreWheel,
    shouldIgnoreTouch,
    shouldIgnoreMouseDown,
  } = options;

  const [zoomLevel, setZoomLevel] = useState<number>(initialZoom);
  const [panOffset, setPanOffset] = useState<PanOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const zoomLevelRef = useRef<number>(zoomLevel);
  zoomLevelRef.current = zoomLevel;
  const panOffsetRef = useRef<PanOffset>(panOffset);
  panOffsetRef.current = panOffset;
  const shouldIgnoreWheelRef = useRef(shouldIgnoreWheel);
  shouldIgnoreWheelRef.current = shouldIgnoreWheel;
  const shouldIgnoreTouchRef = useRef(shouldIgnoreTouch);
  shouldIgnoreTouchRef.current = shouldIgnoreTouch;
  const shouldIgnoreMouseDownRef = useRef(shouldIgnoreMouseDown);
  shouldIgnoreMouseDownRef.current = shouldIgnoreMouseDown;

  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartZoomRef = useRef<number>(initialZoom);
  const touchStartPointRef = useRef<PanOffset | null>(null);
  const touchStartPanRef = useRef<PanOffset | null>(null);
  const touchIgnoredRef = useRef<boolean>(false);

  const mouseRafRef = useRef<number | null>(null);
  const pendingMousePanRef = useRef<PanOffset | null>(null);

  useEffect(() => {
    if (resetKey === undefined) return;
    setZoomLevel(initialZoom);
    setPanOffset({ x: 0, y: 0 });
  }, [resetKey, initialZoom]);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    let touchRafId: number | null = null;
    let pendingZoom: number | null = null;
    let pendingPan: PanOffset | null = null;

    const flushTouch = () => {
      touchRafId = null;
      if (pendingZoom !== null) {
        setZoomLevel(pendingZoom);
        pendingZoom = null;
      }
      if (pendingPan !== null) {
        setPanOffset(pendingPan);
        pendingPan = null;
      }
    };

    const scheduleTouchFlush = () => {
      if (touchRafId === null) {
        touchRafId = requestAnimationFrame(flushTouch);
      }
    };

    const handleNativeWheel = (e: WheelEvent) => {
      if (shouldIgnoreWheelRef.current?.(e)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      if (zoomToCursor) {
        const curScale = zoomLevelRef.current;
        const curPos = panOffsetRef.current;
        const zoomFactor = e.deltaY < 0 ? 1 + wheelStep : Math.max(0.5, 1 - wheelStep);
        const newScale = Number(Math.min(Math.max(curScale * zoomFactor, minZoom), maxZoom).toFixed(3));
        const appliedFactor = curScale > 0 ? newScale / curScale : 1;

        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const dx = mouseX - rect.width / 2 - curPos.x;
        const dy = mouseY - rect.height / 2 - curPos.y;

        const nextPos = {
          x: curPos.x - dx * (appliedFactor - 1),
          y: curPos.y - dy * (appliedFactor - 1),
        };
        panOffsetRef.current = nextPos;
        zoomLevelRef.current = newScale;
        setPanOffset(nextPos);
        setZoomLevel(newScale);
        return;
      }

      const delta = e.deltaY < 0 ? wheelStep : -wheelStep;
      setZoomLevel((prev) => {
        const next = clampNumber(prev + delta, minZoom, maxZoom);
        if (next <= minZoom && requireZoomToPan) {
          setPanOffset({ x: 0, y: 0 });
        }
        return Number(next.toFixed(2));
      });
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (shouldIgnoreTouchRef.current?.(e)) {
        touchIgnoredRef.current = true;
        return;
      }
      touchIgnoredRef.current = false;
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        touchStartDistRef.current = getTouchDistance(e.touches[0], e.touches[1]);
        touchStartZoomRef.current = zoomLevelRef.current;
      } else if (e.touches.length === 1) {
        touchStartPointRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
        touchStartPanRef.current = { ...panOffsetRef.current };
        if (!requireZoomToPan || zoomLevelRef.current > minZoom) {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (touchIgnoredRef.current || shouldIgnoreTouchRef.current?.(e)) {
        return;
      }
      if (e.touches.length === 2 && touchStartDistRef.current !== null && touchStartDistRef.current > 0) {
        e.preventDefault();
        e.stopPropagation();
        const currentDist = getTouchDistance(e.touches[0], e.touches[1]);
        const scale = currentDist / touchStartDistRef.current;
        const nextZoom = clampNumber(touchStartZoomRef.current * scale, minZoom, maxZoom);
        pendingZoom = Number(nextZoom.toFixed(2));
        scheduleTouchFlush();
      } else if (e.touches.length === 1 && touchStartPointRef.current && touchStartPanRef.current) {
        if (!requireZoomToPan || zoomLevelRef.current > minZoom) {
          e.preventDefault();
          e.stopPropagation();
          const dx = e.touches[0].clientX - touchStartPointRef.current.x;
          const dy = e.touches[0].clientY - touchStartPointRef.current.y;
          pendingPan = {
            x: touchStartPanRef.current.x + dx,
            y: touchStartPanRef.current.y + dy,
          };
          scheduleTouchFlush();
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        touchIgnoredRef.current = false;
      }
      if (e.touches.length < 2) {
        touchStartDistRef.current = null;
      }
      if (e.touches.length === 0) {
        if (touchRafId !== null) {
          cancelAnimationFrame(touchRafId);
          touchRafId = null;
        }
        flushTouch();
        touchStartPointRef.current = null;
        touchStartPanRef.current = null;
        if (requireZoomToPan) {
          setZoomLevel((z) => {
            if (z <= minZoom) {
              setPanOffset({ x: 0, y: 0 });
            }
            return z;
          });
        }
      }
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleNativeTouchMoveFallback(handleTouchMove), { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      if (touchRafId !== null) {
        cancelAnimationFrame(touchRafId);
      }
      container.removeEventListener('wheel', handleNativeWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [containerRef, enabled, minZoom, maxZoom, wheelStep, requireZoomToPan, zoomToCursor]);

  useEffect(() => {
    return () => {
      if (mouseRafRef.current !== null) {
        cancelAnimationFrame(mouseRafRef.current);
        mouseRafRef.current = null;
      }
    };
  }, []);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!enabled || e.button !== 0) return;
      if (shouldIgnoreMouseDownRef.current?.(e)) return;
      if (requireZoomToPan && zoomLevelRef.current <= minZoom) return;
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX - panOffsetRef.current.x,
        y: e.clientY - panOffsetRef.current.y,
      };
    },
    [enabled, minZoom, requireZoomToPan]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      if (requireZoomToPan && zoomLevelRef.current <= minZoom) return;
      pendingMousePanRef.current = {
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y,
      };
      if (mouseRafRef.current === null) {
        mouseRafRef.current = requestAnimationFrame(() => {
          mouseRafRef.current = null;
          if (pendingMousePanRef.current) {
            setPanOffset(pendingMousePanRef.current);
            pendingMousePanRef.current = null;
          }
        });
      }
    },
    [isDragging, minZoom, requireZoomToPan]
  );

  const handleMouseUp = useCallback(() => {
    if (mouseRafRef.current !== null) {
      cancelAnimationFrame(mouseRafRef.current);
      mouseRafRef.current = null;
    }
    if (pendingMousePanRef.current) {
      setPanOffset(pendingMousePanRef.current);
      pendingMousePanRef.current = null;
    }
    setIsDragging(false);
  }, []);

  const zoomIn = useCallback(() => {
    setZoomLevel((z) => Math.min(Number((z + zoomStep).toFixed(2)), maxZoom));
  }, [maxZoom, zoomStep]);

  const zoomOut = useCallback(() => {
    setZoomLevel((z) => {
      const next = Math.max(Number((z - zoomStep).toFixed(2)), minZoom);
      if (requireZoomToPan && next <= minZoom) {
        setPanOffset({ x: 0, y: 0 });
      }
      return next;
    });
  }, [minZoom, requireZoomToPan, zoomStep]);

  const panBy = useCallback((dx: number, dy: number) => {
    setPanOffset((p) => ({ x: p.x + dx, y: p.y + dy }));
  }, []);

  const reset = useCallback(() => {
    setZoomLevel(initialZoom);
    setPanOffset({ x: 0, y: 0 });
  }, [initialZoom]);

  return {
    zoomLevel,
    setZoomLevel,
    panOffset,
    setPanOffset,
    isDragging,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    zoomIn,
    zoomOut,
    panBy,
    reset,
  };
}

function handleNativeTouchMoveFallback(handler: (e: TouchEvent) => void): (e: TouchEvent) => void {
  return handler;
}
