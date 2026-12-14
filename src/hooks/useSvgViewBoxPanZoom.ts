import React, { useState, useRef, useEffect, useCallback } from 'react';
import { dispatchViewportKeyboardShortcut, getTouchDistance, type PanOffset, type SvgViewBox } from './panZoomCore';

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
  enableKeyboardShortcuts?: boolean;
  clampX?: [number, number];
  clampY?: [number, number];
  onReset?: () => void;
  onEscape?: () => void;
}

/**
 * Shared SVG viewBox pan/zoom viewport engine with animated camera transitions,
 * pointer-centered wheel zoom, pinch-to-zoom, touch drag, rAF mouse panning,
 * and optional Arrow/+/-/0/Escape keyboard navigation.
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
    enableKeyboardShortcuts = false,
    clampX = [-500, 5500],
    clampY = [0, 4800],
    onReset,
    onEscape,
  } = options;

  const onResetRef = useRef(onReset);
  onResetRef.current = onReset;
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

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
    (dxSign: number, dySign: number, fraction = 0.12, clampXRange: [number, number] = [-500, 5500], clampYRange: [number, number] = [0, 4800]) => {
      const cur = viewBoxRef.current;
      const stepX = dxSign !== 0 ? Math.round(cur.w * fraction) * (dxSign > 0 ? -1 : 1) : 0;
      const stepY = dySign !== 0 ? Math.round(cur.h * fraction) * (dySign > 0 ? -1 : 1) : 0;
      setViewBox({
        ...cur,
        x: Math.max(clampXRange[0], Math.min(clampXRange[1], cur.x + stepX)),
        y: Math.max(clampYRange[0], Math.min(clampYRange[1], cur.y + stepY)),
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
        touchStartDistRef.current = getTouchDistance(e.touches[0], e.touches[1]);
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
        const curDist = getTouchDistance(e.touches[0], e.touches[1]);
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
    if (!enableKeyboardShortcuts) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      dispatchViewportKeyboardShortcut(e, {
        containerRef,
        onPan: (dx, dy) => {
          const dxSign = dx === 0 ? 0 : dx > 0 ? 1 : -1;
          const dySign = dy === 0 ? 0 : dy > 0 ? 1 : -1;
          panByFraction(dxSign, dySign, 0.1, clampX, clampY);
        },
        onZoomIn: () => stepZoom(wheelZoomInFactor),
        onZoomOut: () => stepZoom(wheelZoomOutFactor),
        onReset: () => (onResetRef.current ? onResetRef.current() : resetViewBox()),
        onEscape: () => onEscapeRef.current?.(),
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    clampX,
    clampY,
    containerRef,
    enableKeyboardShortcuts,
    panByFraction,
    resetViewBox,
    stepZoom,
    wheelZoomInFactor,
    wheelZoomOutFactor,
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
