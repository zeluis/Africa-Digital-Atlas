import React, { useEffect, useRef } from 'react';
import { triggerHaptic } from '../utils/mobileHaptics';
import {
  getTouchDistance,
  isScrollablePanelTarget,
  type ViewportPosition,
} from './panZoomCore';

export interface FocalDragStartRef {
  x: number;
  y: number;
  startX: number;
  startY: number;
  moved: boolean;
}

export interface FocalVelocityTrackerRef {
  vx: number;
  vy: number;
  lastTime: number;
  lastX: number;
  lastY: number;
}

export interface UseFocalCanvasNativeGesturesParams {
  containerRef: React.RefObject<HTMLElement | null>;
  initialZoom: number;
  minZoom: number;
  maxZoom: number;
  wheelZoomInFactor: number;
  wheelZoomOutFactor: number;
  doubleTapTriggerZoom: number;
  doubleTapResetZoom?: number;
  doubleTapMaxZoom: number;
  zoomRef: React.RefObject<number>;
  posRef: React.RefObject<ViewportPosition>;
  isDragging: React.RefObject<boolean>;
  dragStart: React.RefObject<FocalDragStartRef>;
  velocityTracker: React.RefObject<FocalVelocityTrackerRef>;
  onPinchStartRef: React.RefObject<(() => void) | undefined>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  setPos: React.Dispatch<React.SetStateAction<ViewportPosition>>;
  setIsDraggingState: React.Dispatch<React.SetStateAction<boolean>>;
  setIsPinching: React.Dispatch<React.SetStateAction<boolean>>;
  refreshContainerRect: () => { left: number; top: number; width: number; height: number } | null;
  getContainerRect: () => { left: number; top: number; width: number; height: number } | null;
  applyFocalZoom: (focalX: number, focalY: number, nextZoomRaw: number) => void;
  cancelMomentum: () => void;
  startKineticGlide: () => void;
}

export function useFocalCanvasNativeGestures({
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
}: UseFocalCanvasNativeGesturesParams): void {
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef<number>(initialZoom);
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });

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
    dragStart,
    getContainerRect,
    isDragging,
    maxZoom,
    minZoom,
    onPinchStartRef,
    posRef,
    refreshContainerRect,
    setIsDraggingState,
    setIsPinching,
    setPos,
    setZoom,
    startKineticGlide,
    velocityTracker,
    wheelZoomInFactor,
    wheelZoomOutFactor,
    zoomRef,
  ]);
}
