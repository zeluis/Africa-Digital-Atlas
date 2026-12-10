import React, { useState, useRef, useEffect, useCallback } from 'react';
export {
  dispatchViewportKeyboardShortcut,
  isScrollablePanelTarget,
  shouldIgnoreViewportShortcut,
} from './useCanvasViewport';

export interface PanOffset {
  x: number;
  y: number;
}

export interface SvgViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface UseTransformPanZoomOptions {
  minZoom?: number;
  maxZoom?: number;
  initialZoom?: number;
  wheelStep?: number;
  zoomStep?: number;
  resetKey?: string | number;
  requireZoomToPan?: boolean;
  zoomToCursor?: boolean;
  shouldIgnoreWheel?: (e: WheelEvent) => boolean;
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
    shouldIgnoreWheel,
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

  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartZoomRef = useRef<number>(initialZoom);
  const touchStartPointRef = useRef<PanOffset | null>(null);
  const touchStartPanRef = useRef<PanOffset | null>(null);

  const mouseRafRef = useRef<number | null>(null);
  const pendingMousePanRef = useRef<PanOffset | null>(null);

  useEffect(() => {
    if (resetKey === undefined) return;
    setZoomLevel(initialZoom);
    setPanOffset({ x: 0, y: 0 });
  }, [resetKey, initialZoom]);

  useEffect(() => {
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
        const next = Math.max(minZoom, Math.min(maxZoom, prev + delta));
        if (next <= minZoom && requireZoomToPan) {
          setPanOffset({ x: 0, y: 0 });
        }
        return Number(next.toFixed(2));
      });
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        touchStartDistRef.current = dist;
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
      if (e.touches.length === 2 && touchStartDistRef.current !== null && touchStartDistRef.current > 0) {
        e.preventDefault();
        e.stopPropagation();
        const currentDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const scale = currentDist / touchStartDistRef.current;
        const nextZoom = Math.max(minZoom, Math.min(maxZoom, touchStartZoomRef.current * scale));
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
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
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
  }, [containerRef, minZoom, maxZoom, wheelStep, requireZoomToPan, zoomToCursor]);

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
      if (e.button !== 0) return;
      if (requireZoomToPan && zoomLevelRef.current <= minZoom) return;
      setIsDragging(true);
      dragStartRef.current = {
        x: e.clientX - panOffsetRef.current.x,
        y: e.clientY - panOffsetRef.current.y,
      };
    },
    [minZoom, requireZoomToPan]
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

export interface UseSvgViewBoxPanZoomOptions {
  initialViewBox: SvgViewBox;
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  wheelMinWidth?: number;
  wheelMaxWidth?: number;
  wheelMinHeight?: number;
  wheelMaxHeight?: number;
  wheelZoomInFactor?: number;
  wheelZoomOutFactor?: number;
  zoomedInThresholdRatio?: number;
}

/**
 * Shared SVG viewBox pan/zoom viewport engine with animated camera transitions,
 * pointer-centered wheel zoom, pinch-to-zoom, touch drag, and rAF mouse panning.
 */
export function useSvgViewBoxPanZoom(
  containerRef: React.RefObject<HTMLElement | null>,
  options: UseSvgViewBoxPanZoomOptions
) {
  const {
    initialViewBox,
    minWidth = 600,
    maxWidth = 6500,
    minHeight = 500,
    maxHeight = 6600,
    wheelMinWidth = 500,
    wheelMaxWidth = 5200,
    wheelMinHeight = 400,
    wheelMaxHeight = 4200,
    wheelZoomInFactor = 0.85,
    wheelZoomOutFactor = 1.18,
    zoomedInThresholdRatio = 0.85,
  } = options;

  const [viewBox, setViewBox] = useState<SvgViewBox>(initialViewBox);
  const [isZoomedIn, setIsZoomedIn] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const viewBoxRef = useRef<SvgViewBox>(viewBox);
  viewBoxRef.current = viewBox;

  const animFrameRef = useRef<number | null>(null);
  const targetViewBoxRef = useRef<SvgViewBox>(initialViewBox);

  const dragStartRef = useRef<{ clientX: number; clientY: number; startViewBox: SvgViewBox }>({
    clientX: 0,
    clientY: 0,
    startViewBox: initialViewBox,
  });

  const touchStartDistRef = useRef<number | null>(null);
  const touchStartBoxRef = useRef<SvgViewBox>(initialViewBox);
  const touchStartPointRef = useRef<PanOffset | null>(null);

  const mousePanRafRef = useRef<number | null>(null);
  const pendingMouseBoxRef = useRef<SvgViewBox | null>(null);

  const animateViewBoxTo = useCallback((target: SvgViewBox, durationMs = 450) => {
    targetViewBoxRef.current = target;
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }

    const start = { ...viewBoxRef.current };
    const startTime = performance.now();

    const step = () => {
      const elapsed = Math.max(0, performance.now() - startTime);
      const t = Math.max(0, Math.min(1, elapsed / durationMs));
      const ease = 1 - Math.pow(1 - t, 3);

      const next: SvgViewBox = {
        x: Math.round(start.x + (target.x - start.x) * ease),
        y: Math.round(start.y + (target.y - start.y) * ease),
        w: Math.round(start.w + (target.w - start.w) * ease),
        h: Math.round(start.h + (target.h - start.h) * ease),
      };

      setViewBox(next);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, []);

  const resetViewBox = useCallback(
    (durationMs = 500) => {
      setIsZoomedIn(false);
      animateViewBoxTo(initialViewBox, durationMs);
    },
    [animateViewBoxTo, initialViewBox]
  );

  const stepZoom = useCallback(
    (deltaFactor: number) => {
      const cur = viewBoxRef.current;
      const newW = Math.max(minWidth, Math.min(maxWidth, Math.round(cur.w * deltaFactor)));
      const newH = Math.max(minHeight, Math.min(maxHeight, Math.round(cur.h * deltaFactor)));
      const centerX = cur.x + cur.w / 2;
      const centerY = cur.y + cur.h / 2;

      const target: SvgViewBox = {
        x: Math.round(centerX - newW / 2),
        y: Math.round(centerY - newH / 2),
        w: newW,
        h: newH,
      };

      setIsZoomedIn(newW < initialViewBox.w * zoomedInThresholdRatio);
      animateViewBoxTo(target, 300);
    },
    [animateViewBoxTo, initialViewBox.w, maxHeight, maxWidth, minHeight, minWidth, zoomedInThresholdRatio]
  );

  const panByFraction = useCallback(
    (dxSign: number, dySign: number, fraction = 0.12, clampX: [number, number] = [-500, 5500], clampY: [number, number] = [0, 4800]) => {
      const cur = viewBoxRef.current;
      const stepX = dxSign !== 0 ? Math.round(cur.w * fraction) * (dxSign > 0 ? -1 : 1) : 0;
      const stepY = dySign !== 0 ? Math.round(cur.h * fraction) * (dySign > 0 ? -1 : 1) : 0;
      setViewBox({
        ...cur,
        x: Math.max(clampX[0], Math.min(clampX[1], cur.x + stepX)),
        y: Math.max(clampY[0], Math.min(clampY[1], cur.y + stepY)),
      });
    },
    []
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let touchRafId: number | null = null;
    let pendingTouchBox: SvgViewBox | null = null;

    const flushTouchBox = () => {
      touchRafId = null;
      if (pendingTouchBox) {
        setViewBox(pendingTouchBox);
        setIsZoomedIn(pendingTouchBox.w < initialViewBox.w * zoomedInThresholdRatio);
        pendingTouchBox = null;
      }
    };

    const queueTouchBox = (box: SvgViewBox) => {
      pendingTouchBox = box;
      if (touchRafId === null) {
        touchRafId = requestAnimationFrame(flushTouchBox);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;

      const cur = viewBoxRef.current;
      const svgPointX = cur.x + (pointerX / rect.width) * cur.w;
      const svgPointY = cur.y + (pointerY / rect.height) * cur.h;

      const zoomFactor = e.deltaY < 0 ? wheelZoomInFactor : wheelZoomOutFactor;
      const newW = Math.max(wheelMinWidth, Math.min(wheelMaxWidth, Math.round(cur.w * zoomFactor)));
      const newH = Math.max(wheelMinHeight, Math.min(wheelMaxHeight, Math.round(cur.h * zoomFactor)));

      const newX = Math.round(svgPointX - (pointerX / rect.width) * newW);
      const newY = Math.round(svgPointY - (pointerY / rect.height) * newH);

      setIsZoomedIn(newW < initialViewBox.w * zoomedInThresholdRatio);
      setViewBox({ x: newX, y: newY, w: newW, h: newH });
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        touchStartDistRef.current = dist;
        touchStartBoxRef.current = { ...viewBoxRef.current };
      } else if (e.touches.length === 1) {
        touchStartPointRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        touchStartBoxRef.current = { ...viewBoxRef.current };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const containerRect = container.getBoundingClientRect();
      if (containerRect.width === 0 || containerRect.height === 0) return;

      if (e.touches.length === 2 && touchStartDistRef.current !== null) {
        e.preventDefault();
        e.stopPropagation();
        const curDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (curDist === 0) return;
        const scale = touchStartDistRef.current / curDist;
        const startBox = touchStartBoxRef.current;
        const newW = Math.max(wheelMinWidth, Math.min(wheelMaxWidth, Math.round(startBox.w * scale)));
        const newH = Math.max(wheelMinHeight, Math.min(wheelMaxHeight, Math.round(startBox.h * scale)));
        const centerX = startBox.x + startBox.w / 2;
        const centerY = startBox.y + startBox.h / 2;

        queueTouchBox({
          x: Math.round(centerX - newW / 2),
          y: Math.round(centerY - newH / 2),
          w: newW,
          h: newH,
        });
      } else if (e.touches.length === 1 && touchStartPointRef.current) {
        e.preventDefault();
        e.stopPropagation();
        const dx = e.touches[0].clientX - touchStartPointRef.current.x;
        const dy = e.touches[0].clientY - touchStartPointRef.current.y;
        const startBox = touchStartBoxRef.current;
        const svgDx = -dx * (startBox.w / containerRect.width);
        const svgDy = -dy * (startBox.h / containerRect.height);

        queueTouchBox({
          ...startBox,
          x: Math.round(startBox.x + svgDx),
          y: Math.round(startBox.y + svgDy),
        });
      }
    };

    const handleTouchEnd = () => {
      if (touchRafId !== null) {
        cancelAnimationFrame(touchRafId);
        touchRafId = null;
      }
      if (pendingTouchBox) {
        setViewBox(pendingTouchBox);
        setIsZoomedIn(pendingTouchBox.w < initialViewBox.w * zoomedInThresholdRatio);
        pendingTouchBox = null;
      }
      touchStartDistRef.current = null;
      touchStartPointRef.current = null;
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    container.addEventListener('touchstart', handleTouchStart, { passive: false });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleTouchEnd, { passive: false });

    return () => {
      if (touchRafId !== null) {
        cancelAnimationFrame(touchRafId);
        touchRafId = null;
      }
      container.removeEventListener('wheel', handleWheel);
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
      container.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [
    containerRef,
    initialViewBox.w,
    wheelMaxHeight,
    wheelMaxWidth,
    wheelMinHeight,
    wheelMinWidth,
    wheelZoomInFactor,
    wheelZoomOutFactor,
    zoomedInThresholdRatio,
  ]);

  useEffect(() => {
    return () => {
      if (mousePanRafRef.current !== null) {
        cancelAnimationFrame(mousePanRafRef.current);
        mousePanRafRef.current = null;
      }
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startViewBox: { ...viewBoxRef.current },
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      if (containerRect.width === 0 || containerRect.height === 0) return;
      const dx = e.clientX - dragStartRef.current.clientX;
      const dy = e.clientY - dragStartRef.current.clientY;

      const { startViewBox } = dragStartRef.current;
      const svgDx = -dx * (startViewBox.w / containerRect.width);
      const svgDy = -dy * (startViewBox.h / containerRect.height);

      pendingMouseBoxRef.current = {
        ...startViewBox,
        x: Math.round(startViewBox.x + svgDx),
        y: Math.round(startViewBox.y + svgDy),
      };
      if (mousePanRafRef.current === null) {
        mousePanRafRef.current = requestAnimationFrame(() => {
          mousePanRafRef.current = null;
          if (pendingMouseBoxRef.current) {
            setViewBox(pendingMouseBoxRef.current);
            pendingMouseBoxRef.current = null;
          }
        });
      }
    },
    [containerRef, isDragging]
  );

  const handleMouseUp = useCallback(() => {
    if (mousePanRafRef.current !== null) {
      cancelAnimationFrame(mousePanRafRef.current);
      mousePanRafRef.current = null;
    }
    if (pendingMouseBoxRef.current) {
      setViewBox(pendingMouseBoxRef.current);
      pendingMouseBoxRef.current = null;
    }
    setIsDragging(false);
  }, []);

  return {
    viewBox,
    viewBoxRef,
    setViewBox,
    isZoomedIn,
    setIsZoomedIn,
    isDragging,
    animateViewBoxTo,
    resetViewBox,
    stepZoom,
    panByFraction,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
}
