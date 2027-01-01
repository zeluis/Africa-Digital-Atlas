import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  dispatchViewportKeyboardShortcut,
  type ViewportPosition,
} from './panZoomCore';
import {
  useFocalCanvasNativeGestures,
  type FocalDragStartRef,
  type FocalVelocityTrackerRef,
} from './useFocalCanvasNativeGestures';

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
  const dragStart = useRef<FocalDragStartRef>({
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const activePointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const velocityTracker = useRef<FocalVelocityTrackerRef>({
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

  useFocalCanvasNativeGestures({
    containerRef,
    initialZoom,
    minZoom,
    maxZoom,
    wheelZoomInFactor,
    wheelZoomOutFactor,
    doubleTapTriggerZoom,
    doubleTapResetZoom,
    doubleTapMaxZoom,
    zoomRef,
    posRef,
    isDragging,
    dragStart,
    velocityTracker,
    onPinchStartRef,
    setZoom,
    setPos,
    setIsDraggingState,
    setIsPinching,
    refreshContainerRect,
    getContainerRect,
    applyFocalZoom,
    cancelMomentum,
    startKineticGlide,
  });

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
