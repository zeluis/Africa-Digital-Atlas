import React from 'react';

export interface PanOffset {
  x: number;
  y: number;
}

export type ViewportPosition = PanOffset;

export interface SvgViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type ViewBoxRect = SvgViewBox;

export interface ViewportKeyboardShortcutActions {
  containerRef?: React.RefObject<HTMLElement | null>;
  panStep?: number;
  onPan?: (dx: number, dy: number) => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onReset?: () => void;
  onEscape?: () => void;
  onToggleFullscreen?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getTouchDistance(t1: Touch, t2: Touch): number {
  return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
}

export function isScrollablePanelTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return false;
  if (
    target.closest(
      '[data-panel-scroll="true"], [data-scrollable="true"], [data-dialog-open="true"], dialog, [role="dialog"], aside'
    )
  ) {
    return true;
  }
  let current: Element | null = target;
  while (
    current &&
    current !== document.body &&
    current !== document.documentElement &&
    !current.hasAttribute('data-viewport-root')
  ) {
    if (
      current.classList.contains('overflow-y-auto') ||
      current.classList.contains('overflow-auto')
    ) {
      if (current.scrollHeight > current.clientHeight + 1) {
        return true;
      }
    }
    current = current.parentElement;
  }
  return false;
}

export function isImeComposingEvent(e: KeyboardEvent): boolean {
  return e.isComposing || e.keyCode === 229;
}

export function isFormOrEditableTarget(target: EventTarget | null): boolean {
  const el = target instanceof Element ? target : null;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    (el as HTMLElement).isContentEditable ||
    Boolean(el.closest('[contenteditable="true"], [role="textbox"], [role="combobox"], [role="listbox"]'))
  );
}

export function shouldIgnoreViewportShortcut(
  e: KeyboardEvent,
  containerRef?: React.RefObject<HTMLElement | null>
): boolean {
  if (e.defaultPrevented || isImeComposingEvent(e)) return true;
  if (e.metaKey || e.ctrlKey) return true;
  if (isFormOrEditableTarget(e.target)) return true;

  if (typeof document !== 'undefined') {
    const container = containerRef?.current;
    const openModal = document.querySelector('[data-dialog-open="true"], [role="dialog"][aria-modal="true"]');
    if (openModal && container && !openModal.contains(container) && !container.contains(openModal)) {
      return true;
    }
    const active = document.activeElement;
    if (
      container &&
      active &&
      active !== document.body &&
      active !== document.documentElement &&
      !container.contains(active)
    ) {
      return true;
    }
  }

  return false;
}

export function dispatchViewportKeyboardShortcut(
  e: KeyboardEvent,
  actions: ViewportKeyboardShortcutActions
): boolean {
  if (shouldIgnoreViewportShortcut(e, actions.containerRef)) {
    return false;
  }

  const step = actions.panStep ?? 48;

  if (e.key === 'Escape') {
    if (actions.onEscape) {
      actions.onEscape();
      return true;
    }
    return false;
  }

  if (e.altKey) {
    if ((e.key === 'ArrowLeft' || e.key === '[') && actions.onPrev) {
      e.preventDefault();
      e.stopPropagation();
      actions.onPrev();
      return true;
    }
    if ((e.key === 'ArrowRight' || e.key === ']') && actions.onNext) {
      e.preventDefault();
      e.stopPropagation();
      actions.onNext();
      return true;
    }
    return false;
  }

  switch (e.key) {
    case 'ArrowLeft':
      if (actions.onPan) {
        e.preventDefault();
        e.stopPropagation();
        actions.onPan(step, 0);
        return true;
      }
      return false;
    case 'ArrowRight':
      if (actions.onPan) {
        e.preventDefault();
        e.stopPropagation();
        actions.onPan(-step, 0);
        return true;
      }
      return false;
    case 'ArrowUp':
      if (actions.onPan) {
        e.preventDefault();
        e.stopPropagation();
        actions.onPan(0, step);
        return true;
      }
      return false;
    case 'ArrowDown':
      if (actions.onPan) {
        e.preventDefault();
        e.stopPropagation();
        actions.onPan(0, -step);
        return true;
      }
      return false;
    case '+':
    case '=':
      if (actions.onZoomIn) {
        e.preventDefault();
        e.stopPropagation();
        actions.onZoomIn();
        return true;
      }
      return false;
    case '-':
    case '_':
      if (actions.onZoomOut) {
        e.preventDefault();
        e.stopPropagation();
        actions.onZoomOut();
        return true;
      }
      return false;
    case '0':
      if (actions.onReset) {
        e.preventDefault();
        e.stopPropagation();
        actions.onReset();
        return true;
      }
      return false;
    case 'f':
    case 'F':
      if (actions.onToggleFullscreen) {
        e.preventDefault();
        e.stopPropagation();
        actions.onToggleFullscreen();
        return true;
      }
      return false;
    case '[':
      if (actions.onPrev) {
        e.preventDefault();
        e.stopPropagation();
        actions.onPrev();
        return true;
      }
      return false;
    case ']':
      if (actions.onNext) {
        e.preventDefault();
        e.stopPropagation();
        actions.onNext();
        return true;
      }
      return false;
    default:
      return false;
  }
}
