import React, { useState, useRef, useEffect, useCallback } from 'react';
import { triggerHaptic } from '../utils/mobileHaptics';
import {
  dispatchViewportKeyboardShortcut,
  getTouchDistance,
  isScrollablePanelTarget,
  type ViewportPosition,
} from './panZoomCore';

export interface UseFocalCanvasPanZoomOptions {
  initialZoom?: number;
  initialPos?: ViewportPosition;
  minZoom?: number;
  maxZoom?: number;
  baseFitScale?: number;
  panStep?: number;
  wheelZoomInFactor?: number;
  wheelZoomOutFactor?: number;
  keyboardZoomDelta?: number;
  doubleTapTriggerZoom?: number;
  doubleTapResetZoom?: number;
  doubleTapMaxZoom?: number;
  ignoreDragSelector?: string;
  enableKeyboardShortcuts?: boolean;
  onPinchStart?: () => void;
  onEscape?: () => void;
  onReset?: () => void;
}

/**
 * Unified focal-cursor pan/zoom engine for large vector canvases (AfricaMap SVG transform
 * and AfriataExplorer master SVG). Binds native { passive: false } wheel & touch listeners,
 * caches container geometry via ResizeObserver, and coalesces continuous gestures via rAF.
 */
export function useFocalCanvasPanZoom(
  containerRef: React.RefObject<HTMLElement | null>,
  options: UseFocalCanvasPanZoomOptions = {}
) {
  const {
    initialZoom = 1.0,
    initialPos = { x: 0, y: 0 },
    minZoom = 0.64,
    maxZoom = 6.0,
    baseFitScale = 1.0,
    panStep = 48,
    wheelZoomInFactor = 1.12,
    wheelZoomOutFactor = 0.89,
    keyboardZoomDelta,
    doubleTapTriggerZoom = 2.2,
    doubleTapResetZoom,
    doubleTapMaxZoom = maxZoom,
    ignoreDragSelector = 'button, input, select, a, .no-drag',
    enableKeyboardShortcuts = true,
    onPinchStart,
    onEscape,
    onReset,
  } = options;

  const [zoom, setZoom] = useState<number>(initialZoom);
  const [fitScale, setFitScale] = useState<number>(baseFitScale);
  const [pos, setPos] = useState<ViewportPosition>(initialPos);
  const [isDraggingState, setIsDraggingState] = useState<boolean>(false);
  const [isPinching, setIsPinching] = useState<boolean>(false);

  const zoomRef = useRef<number>(zoom);
  zoomRef.current = zoom;
  const fitScaleRef = useRef<number>(fitScale);
  fitScaleRef.current = fitScale;
  const posRef = useRef<ViewportPosition>(pos);
  posRef.current = pos;

  const isDragging = useRef<boolean>(false);
  const dragStart = useRef<{ x: number; y: number; startX: number; startY: number; moved: boolean }>({
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef<number>(initialZoom);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });
  const velocityTracker = useRef<{ vx: number; vy: number; lastTime: number; lastX: number; lastY: number }>({
    vx: 0,
    vy: 0,
    lastTime: 0,
    lastX: 0,
    lastY: 0,
  });
  const momentumAnimId = useRef<number | null>(null);
  const mouseMoveRafId = useRef<number | null>(null);
  const pendingMousePosRef = useRef<ViewportPosition | null>(null);
  const capturedPointerIdRef = useRef<number | null>(null);

  const cachedRectRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);
  const onPinchStartRef = useRef(onPinchStart);
  onPinchStartRef.current = onPinchStart;
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  const onResetRef = useRef(onReset);
  onResetRef.current = onReset;

  const refreshContainerRect = useCallback(() => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const measured = {
      left: rect.left,
      top: rect.top,
      width: rect.width || el.clientWidth,
      height: rect.height || el.clientHeight,
    };
    cachedRectRef.current = measured;
    return measured;
  }, [containerRef]);

  const getContainerRect = useCallback(() => {
    return cachedRectRef.current || refreshContainerRect();
  }, [refreshContainerRect]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    refreshContainerRect();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        refreshContainerRect();
      });
      observer.observe(el);
    }
    const handleWindowResize = () => refreshContainerRect();
    window.addEventListener('resize', handleWindowResize);
    window.addEventListener('scroll', handleWindowResize, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      window.removeEventListener('scroll', handleWindowResize);
    };
  }, [containerRef, refreshContainerRect]);

  const cancelMomentum = useCallback(() => {
    if (momentumAnimId.current !== null) {
      cancelAnimationFrame(momentumAnimId.current);
      momentumAnimId.current = null;
    }
  }, []);

  const startKineticGlide = useCallback(() => {
    let vx = velocityTracker.current.vx * 14;
    let vy = velocityTracker.current.vy * 14;
    if (Math.hypot(vx, vy) <= 1.2) return;
    const friction = 0.92;
    const stepKinetic = () => {
      vx *= friction;
      vy *= friction;
      if (Math.hypot(vx, vy) < 0.2) {
        momentumAnimId.current = null;
        return;
      }
      setPos((prev) => ({
        x: prev.x + vx,
        y: prev.y + vy,
      }));
      momentumAnimId.current = requestAnimationFrame(stepKinetic);
    };
    momentumAnimId.current = requestAnimationFrame(stepKinetic);
  }, []);

  const handleZoomDelta = useCallback(
    (factor: number) => {
      const el = containerRef.current;
      if (!el) return;
      const w = el.clientWidth || cachedRectRef.current?.width || 0;
      const h = el.clientHeight || cachedRectRef.current?.height || 0;
      const curZoom = zoomRef.current;
      const curPos = posRef.current;
      const curFit = fitScaleRef.current;
      const next = Math.min(Math.max(curZoom * factor, minZoom), maxZoom);
      const currentScale = curFit * curZoom;
      const nextScale = curFit * next;
      const currentCenterX = (w / 2 - curPos.x) / (currentScale || 1);
      const currentCenterY = (h / 2 - curPos.y) / (currentScale || 1);
      setZoom(next);
      setPos({
        x: w / 2 - currentCenterX * nextScale,
        y: h / 2 - currentCenterY * nextScale,
      });
    },
    [containerRef, maxZoom, minZoom]
  );

  const panToCoordinates = useCallback(
    (targetX: number, targetY: number, targetZoom = 1.8, customOffset?: { xOffset?: number; yOffset?: number }) => {
      if (!containerRef.current) return;
      const { clientWidth: w, clientHeight: h } = containerRef.current;
      const boundedZoom = Math.min(Math.max(targetZoom, minZoom), maxZoom);
      const scale = fitScaleRef.current * boundedZoom;
      const targetCenterX = customOffset?.xOffset !== undefined ? (w - customOffset.xOffset) / 2 : w / 2;
      const targetCenterY = customOffset?.yOffset !== undefined ? (h - customOffset.yOffset) / 2 : h / 2;
      setZoom(boundedZoom);
      setPos({
        x: targetCenterX - targetX * scale,
        y: targetCenterY - targetY * scale,
      });
    },
    [containerRef, maxZoom, minZoom]
  );

  const fitToBounds = useCallback(
    (
      bounds: { minX: number; minY: number; maxX: number; maxY: number },
      opts: { padding?: number; maxZoom?: number; minZoom?: number; drawerWidth?: number } = {}
    ) => {
      if (!containerRef.current) return;
      const { clientWidth: w, clientHeight: h } = containerRef.current;
      const {
        padding = 70,
        maxZoom: maxZ = 3.2,
        minZoom: minZ = 0.75,
        drawerWidth = w > 1024 ? 380 : w > 768 ? 320 : 0,
      } = opts;

      const bboxW = Math.max(bounds.maxX - bounds.minX, 40);
      const bboxH = Math.max(bounds.maxY - bounds.minY, 40);
      const centerX = bounds.minX + bboxW / 2;
      const centerY = bounds.minY + bboxH / 2;

      const effectiveWidth = Math.max(w - drawerWidth - padding * 2, 180);
      const effectiveHeight = Math.max(h - padding * 2, 180);

      const targetScale = Math.min(effectiveWidth / bboxW, effectiveHeight / bboxH);
      const curFit = fitScaleRef.current || 1;
      const boundedZoom = Math.min(Math.max(targetScale / curFit, minZ), maxZ);
      const scale = curFit * boundedZoom;

      const viewportCenterX = (w - drawerWidth) / 2;
      const viewportCenterY = h / 2;

      setZoom(boundedZoom);
      setPos({
        x: viewportCenterX - centerX * scale,
        y: viewportCenterY - centerY * scale,
      });
    },
    [containerRef]
  );

  const applyFocalZoom = useCallback(
    (focalX: number, focalY: number, nextZoomRaw: number) => {
      const nextZoom = Math.min(Math.max(nextZoomRaw, minZoom), maxZoom);
      const curZoom = zoomRef.current;
      const curFit = fitScaleRef.current;
      const currentScale = curFit * curZoom;
      const nextScale = curFit * nextZoom;
      const multiplier = currentScale > 0 ? nextScale / currentScale : 1;

      setPos((prev) => ({
        x: focalX - (focalX - prev.x) * multiplier,
        y: focalY - (focalY - prev.y) * multiplier,
      }));
      setZoom(nextZoom);
    },
    [maxZoom, minZoom]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let touchRafId: number | null = null;
    let pendingZoom: number | null = null;
    let pendingPan: ViewportPosition | null = null;
    let touchPinchAnchor: { focalX: number; focalY: number; startPanX: number; startPanY: number; startZoom: number } | null = null;
    let touchMoved = false;

    const flushTouch = () => {
      touchRafId = null;
      if (pendingZoom !== null) {
        setZoom(pendingZoom);
        pendingZoom = null;
      }
      if (pendingPan !== null) {
        setPos(pendingPan);
        pendingPan = null;
      }
    };

    const scheduleTouchFlush = () => {
      if (touchRafId === null) {
        touchRafId = requestAnimationFrame(flushTouch);
      }
    };

    const handleNativeWheel = (e: WheelEvent) => {
      if (isScrollablePanelTarget(e.target)) {
        return;
      }
      e.preventDefault();
      const rect = refreshContainerRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const focalX = e.clientX - rect.left;
      const focalY = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? wheelZoomInFactor : wheelZoomOutFactor;
      applyFocalZoom(focalX, focalY, zoomRef.current * factor);
    };

    const handleNativeTouchStart = (e: TouchEvent) => {
      if (isScrollablePanelTarget(e.target)) return;
      cancelMomentum();

      if (e.touches.length === 2) {
        e.preventDefault();
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const dist = getTouchDistance(t1, t2);
        const rect = refreshContainerRect();
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        pinchStartDist.current = dist;
        pinchStartZoom.current = zoomRef.current;
        touchPinchAnchor = {
          focalX: rect ? midX - rect.left : midX,
          focalY: rect ? midY - rect.top : midY,
          startPanX: posRef.current.x,
          startPanY: posRef.current.y,
          startZoom: zoomRef.current,
        };
        isDragging.current = false;
        setIsDraggingState(false);
        setIsPinching(true);
        onPinchStartRef.current?.();
      } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        touchMoved = false;
        dragStart.current = {
          x: touch.clientX,
          y: touch.clientY,
          startX: posRef.current.x,
          startY: posRef.current.y,
          moved: false,
        };
        velocityTracker.current = {
          vx: 0,
          vy: 0,
          lastTime: performance.now(),
          lastX: touch.clientX,
          lastY: touch.clientY,
        };
        isDragging.current = true;
      }
    };

    const handleNativeTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist.current && touchPinchAnchor) {
        e.preventDefault();
        const curDist = getTouchDistance(e.touches[0], e.touches[1]);
        if (curDist <= 0 || pinchStartDist.current <= 0) return;

        const nextZoom = Math.min(Math.max(touchPinchAnchor.startZoom * (curDist / pinchStartDist.current), minZoom), maxZoom);
        const multiplier = touchPinchAnchor.startZoom > 0 ? nextZoom / touchPinchAnchor.startZoom : 1;
        pendingZoom = nextZoom;
        pendingPan = {
          x: touchPinchAnchor.focalX - (touchPinchAnchor.focalX - touchPinchAnchor.startPanX) * multiplier,
          y: touchPinchAnchor.focalY - (touchPinchAnchor.focalY - touchPinchAnchor.startPanY) * multiplier,
        };
        scheduleTouchFlush();
      } else if (e.touches.length === 1 && isDragging.current) {
        const touch = e.touches[0];
        const dx = touch.clientX - dragStart.current.x;
        const dy = touch.clientY - dragStart.current.y;
        if (Math.hypot(dx, dy) > 8) {
          if (!touchMoved) {
            setIsDraggingState(true);
          }
          touchMoved = true;
          dragStart.current.moved = true;
          e.preventDefault();
        }
        const now = performance.now();
        const dt = Math.max(now - velocityTracker.current.lastTime, 8);
        const instVx = (touch.clientX - velocityTracker.current.lastX) / dt;
        const instVy = (touch.clientY - velocityTracker.current.lastY) / dt;
        velocityTracker.current = {
          vx: velocityTracker.current.vx * 0.3 + instVx * 0.7,
          vy: velocityTracker.current.vy * 0.3 + instVy * 0.7,
          lastTime: now,
          lastX: touch.clientX,
          lastY: touch.clientY,
        };
        pendingPan = {
          x: dragStart.current.startX + dx,
          y: dragStart.current.startY + dy,
        };
        scheduleTouchFlush();
      }
    };

    const handleNativeTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchStartDist.current = null;
        touchPinchAnchor = null;
        setIsPinching(false);
      }

      if (e.touches.length === 0) {
        if (touchRafId !== null) {
          cancelAnimationFrame(touchRafId);
          touchRafId = null;
        }
        flushTouch();
        isDragging.current = false;
        setIsDraggingState(false);

        if (!touchMoved) {
          const now = performance.now();
          const dt = now - lastTapRef.current.time;
          const lastX = velocityTracker.current.lastX;
          const lastY = velocityTracker.current.lastY;
          const distFromLastTap = Math.hypot(lastX - lastTapRef.current.x, lastY - lastTapRef.current.y);
          if (dt < 320 && distFromLastTap < 30) {
            const rect = getContainerRect();
            if (rect) {
              const focalX = lastX - rect.left;
              const focalY = lastY - rect.top;
              const resetZoom = doubleTapResetZoom ?? minZoom * 1.2;
              const curZoom = zoomRef.current;
              const nextZoom = curZoom > doubleTapTriggerZoom ? resetZoom : Math.min(curZoom * 1.6, doubleTapMaxZoom);
              applyFocalZoom(focalX, focalY, nextZoom);
              triggerHaptic('medium');
              lastTapRef.current = { time: 0, x: 0, y: 0 };
              return;
            }
          }
          lastTapRef.current = { time: now, x: lastX, y: lastY };
        }

        startKineticGlide();
      } else if (e.touches.length === 1) {
        const touch = e.touches[0];
        touchMoved = true;
        dragStart.current = {
          x: touch.clientX,
          y: touch.clientY,
          startX: posRef.current.x,
          startY: posRef.current.y,
          moved: true,
        };
        isDragging.current = true;
        setIsDraggingState(true);
      }
    };

    container.addEventListener('wheel', handleNativeWheel, { passive: false });
    container.addEventListener('touchstart', handleNativeTouchStart, { passive: false });
    container.addEventListener('touchmove', handleNativeTouchMove, { passive: false });
    container.addEventListener('touchend', handleNativeTouchEnd, { passive: false });
    container.addEventListener('touchcancel', handleNativeTouchEnd, { passive: false });

    return () => {
      if (touchRafId !== null) {
        cancelAnimationFrame(touchRafId);
      }
      container.removeEventListener('wheel', handleNativeWheel);
      container.removeEventListener('touchstart', handleNativeTouchStart);
      container.removeEventListener('touchmove', handleNativeTouchMove);
      container.removeEventListener('touchend', handleNativeTouchEnd);
      container.removeEventListener('touchcancel', handleNativeTouchEnd);
    };
  }, [
    applyFocalZoom,
    cancelMomentum,
    containerRef,
    doubleTapMaxZoom,
    doubleTapResetZoom,
    doubleTapTriggerZoom,
    getContainerRect,
    maxZoom,
    minZoom,
    refreshContainerRect,
    startKineticGlide,
    wheelZoomInFactor,
    wheelZoomOutFactor,
  ]);

  useEffect(() => {
    return () => {
      cancelMomentum();
      if (mouseMoveRafId.current !== null) {
        cancelAnimationFrame(mouseMoveRafId.current);
        mouseMoveRafId.current = null;
      }
    };
  }, [cancelMomentum]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if ((e.target as HTMLElement).closest(ignoreDragSelector)) return;
      cancelMomentum();
      refreshContainerRect();

      activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.current.size === 1) {
        isDragging.current = true;
        dragStart.current = {
          x: e.clientX,
          y: e.clientY,
          startX: posRef.current.x,
          startY: posRef.current.y,
          moved: false,
        };
        velocityTracker.current = {
          vx: 0,
          vy: 0,
          lastTime: performance.now(),
          lastX: e.clientX,
          lastY: e.clientY,
        };
      }
    },
    [cancelMomentum, ignoreDragSelector, refreshContainerRect]
  );

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'touch' || !isDragging.current) return;
    if (activePointers.current.has(e.pointerId)) {
      activePointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    const now = performance.now();
    const dt = Math.max(now - velocityTracker.current.lastTime, 8);
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    const instVx = (e.clientX - velocityTracker.current.lastX) / dt;
    const instVy = (e.clientY - velocityTracker.current.lastY) / dt;
    velocityTracker.current = {
      vx: velocityTracker.current.vx * 0.3 + instVx * 0.7,
      vy: velocityTracker.current.vy * 0.3 + instVy * 0.7,
      lastTime: now,
      lastX: e.clientX,
      lastY: e.clientY,
    };

    if (Math.hypot(dx, dy) > 8) {
      if (!dragStart.current.moved) {
        setIsDraggingState(true);
        if (capturedPointerIdRef.current === null) {
          try {
            containerRef.current?.setPointerCapture?.(e.pointerId);
            capturedPointerIdRef.current = e.pointerId;
          } catch {
            // ignore unsupported pointer capture
          }
        }
      }
      dragStart.current.moved = true;
    }

    pendingMousePosRef.current = {
      x: dragStart.current.startX + dx,
      y: dragStart.current.startY + dy,
    };
    if (mouseMoveRafId.current === null) {
      mouseMoveRafId.current = requestAnimationFrame(() => {
        mouseMoveRafId.current = null;
        if (pendingMousePosRef.current) {
          setPos(pendingMousePosRef.current);
          pendingMousePosRef.current = null;
        }
      });
    }
  }, [containerRef]);

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      activePointers.current.delete(e.pointerId);
      if (capturedPointerIdRef.current === e.pointerId) {
        try {
          containerRef.current?.releasePointerCapture?.(e.pointerId);
        } catch {
          // ignore
        }
        capturedPointerIdRef.current = null;
      }
      if (mouseMoveRafId.current !== null) {
        cancelAnimationFrame(mouseMoveRafId.current);
        mouseMoveRafId.current = null;
      }
      if (pendingMousePosRef.current) {
        setPos(pendingMousePosRef.current);
        pendingMousePosRef.current = null;
      }

      if (activePointers.current.size === 0) {
        isDragging.current = false;
        setIsDraggingState(false);
        if (dragStart.current.moved) {
          startKineticGlide();
        }
      }
    },
    [containerRef, startKineticGlide]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return;
      cancelMomentum();
      refreshContainerRect();
      isDragging.current = true;
      dragStart.current = {
        x: e.clientX,
        y: e.clientY,
        startX: posRef.current.x,
        startY: posRef.current.y,
        moved: false,
      };
    },
    [cancelMomentum, refreshContainerRect]
  );

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    if (Math.hypot(dx, dy) > 8) {
      if (!dragStart.current.moved) {
        setIsDraggingState(true);
      }
      dragStart.current.moved = true;
    }
    pendingMousePosRef.current = {
      x: dragStart.current.startX + dx,
      y: dragStart.current.startY + dy,
    };
    if (mouseMoveRafId.current === null) {
      mouseMoveRafId.current = requestAnimationFrame(() => {
        mouseMoveRafId.current = null;
        if (pendingMousePosRef.current) {
          setPos(pendingMousePosRef.current);
          pendingMousePosRef.current = null;
        }
      });
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    if (mouseMoveRafId.current !== null) {
      cancelAnimationFrame(mouseMoveRafId.current);
      mouseMoveRafId.current = null;
    }
    if (pendingMousePosRef.current) {
      setPos(pendingMousePosRef.current);
      pendingMousePosRef.current = null;
    }
    isDragging.current = false;
    setIsDraggingState(false);
  }, []);

  useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      dispatchViewportKeyboardShortcut(e, {
        containerRef,
        panStep,
        onPan: (dx, dy) => setPos((prev) => ({ x: prev.x + dx, y: prev.y + dy })),
        onZoomIn: () => {
          if (keyboardZoomDelta !== undefined) {
            setZoom((prev) => Math.min(maxZoom, Number((prev + keyboardZoomDelta).toFixed(2))));
          } else {
            handleZoomDelta(1.15);
          }
        },
        onZoomOut: () => {
          if (keyboardZoomDelta !== undefined) {
            setZoom((prev) => Math.max(minZoom, Number((prev - keyboardZoomDelta).toFixed(2))));
          } else {
            handleZoomDelta(0.85);
          }
        },
        onReset: () => onResetRef.current?.(),
        onEscape: () => onEscapeRef.current?.(),
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [containerRef, enableKeyboardShortcuts, handleZoomDelta, keyboardZoomDelta, maxZoom, minZoom, panStep]);

  return {
    zoom,
    setZoom,
    fitScale,
    setFitScale,
    pos,
    setPos,
    isDragging,
    isDraggingState,
    dragStart,
    isPinching,
    getContainerRect,
    refreshContainerRect,
    handleZoomDelta,
    panToCoordinates,
    fitToBounds,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
}
