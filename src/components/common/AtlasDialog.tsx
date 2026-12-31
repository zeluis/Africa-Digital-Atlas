import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { m, type HTMLMotionProps } from 'motion/react';
import { getFocusableElements, handleFocusTrapTabKey } from '../../utils/focusTrap';
import { isImeComposingEvent } from '../../hooks/panZoomCore';

// Track active dialog tokens so stacked dialogs keep top-most Esc/focus precedence
const activeDialogStack: symbol[] = [];
const previousInertState = new WeakMap<Element, boolean>();

function syncBackgroundInert(shouldIsolate: boolean) {
  if (typeof document === 'undefined') return;
  const bodyChildren = Array.from(document.body.children);
  bodyChildren.forEach((el) => {
    if (el.hasAttribute('data-dialog-open') || el.querySelector('[role="dialog"]')) return;
    const htmlEl = el as HTMLElement & { inert: boolean };
    if (shouldIsolate) {
      if (!previousInertState.has(el)) {
        previousInertState.set(el, Boolean(htmlEl.inert));
      }
      htmlEl.inert = true;
    } else if (previousInertState.has(el)) {
      const prior = previousInertState.get(el) ?? false;
      htmlEl.inert = prior;
      previousInertState.delete(el);
    }
  });
}

export interface UseDialogIsolationOptions {
  isOpen: boolean;
  onClose: () => void;
  panelRef: React.RefObject<HTMLElement | null>;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  isolateBackground?: boolean;
  trapFocus?: boolean;
  autoFocus?: boolean;
  restoreFocus?: boolean;
}

/**
 * Shared modal/drawer/sheet lifecycle hook enforcing:
 * - top-most dialog stack Escape precedence (with IME guard)
 * - document-body `inert` background isolation when `isolateBackground` is true
 * - Tab focus trapping inside `panelRef`
 * - deterministic initial focus & trigger focus restoration on close
 */
export function useDialogIsolation({
  isOpen,
  onClose,
  panelRef,
  initialFocusRef,
  isolateBackground = true,
  trapFocus = true,
  autoFocus = true,
  restoreFocus = true,
}: UseDialogIsolationOptions): void {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const dialogTokenRef = useRef<symbol | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    const token = Symbol('AtlasDialogIsolation');
    dialogTokenRef.current = token;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    activeDialogStack.push(token);
    if (isolateBackground) {
      syncBackgroundInert(true);
    }

    return () => {
      const idx = activeDialogStack.lastIndexOf(token);
      if (idx !== -1) {
        activeDialogStack.splice(idx, 1);
      }
      if (activeDialogStack.length === 0) {
        syncBackgroundInert(false);
      }

      if (restoreFocus) {
        const prev = previousFocusRef.current;
        if (prev && prev.isConnected) {
          requestAnimationFrame(() => {
            if (activeDialogStack.length === 0 && prev.isConnected) {
              prev.focus({ preventScroll: true });
            }
          });
        }
      }
    };
  }, [isOpen, isolateBackground, restoreFocus]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    let focusRaf: number | null = null;
    if (autoFocus) {
      focusRaf = requestAnimationFrame(() => {
        const panel = panelRef.current;
        if (!panel) return;
        if (initialFocusRef?.current && panel.contains(initialFocusRef.current)) {
          initialFocusRef.current.focus({ preventScroll: true });
          return;
        }
        const focusable = getFocusableElements(panel);
        if (focusable.length > 0) {
          focusable[0].focus({ preventScroll: true });
        } else {
          panel.focus({ preventScroll: true });
        }
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isImeComposingEvent(e)) return;
      if (activeDialogStack[activeDialogStack.length - 1] !== dialogTokenRef.current) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (trapFocus && e.key === 'Tab') {
        handleFocusTrapTabKey(e, panelRef.current);
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      if (focusRaf !== null) {
        cancelAnimationFrame(focusRaf);
      }
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, panelRef, initialFocusRef, trapFocus, autoFocus]);
}

export interface AtlasDialogProps {
  isOpen: boolean;
  onClose: () => void;
  id?: string;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  overlayClassName?: string;
  className?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  closeOnBackdropClick?: boolean;
  motionProps?: Pick<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit' | 'transition'>;
  children: React.ReactNode;
}

export const AtlasDialog: React.FC<AtlasDialogProps> = ({
  isOpen,
  onClose,
  id,
  label,
  labelledBy,
  describedBy,
  overlayClassName = 'fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-stone-950/75 backdrop-blur-md',
  className = '',
  initialFocusRef,
  closeOnBackdropClick = true,
  motionProps,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useDialogIsolation({
    isOpen,
    onClose,
    panelRef,
    initialFocusRef,
  });

  if (!isOpen || typeof document === 'undefined') return null;

  const dialogAttributes = {
    ref: panelRef,
    id,
    role: 'dialog' as const,
    'aria-modal': true as const,
    'aria-label': label,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    tabIndex: -1,
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
    className,
  };

  return createPortal(
    <div
      data-dialog-open="true"
      className={overlayClassName}
      onClick={(e) => {
        if (closeOnBackdropClick && e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {motionProps ? (
        <m.div {...dialogAttributes} {...motionProps}>
          {children}
        </m.div>
      ) : (
        <div {...dialogAttributes}>{children}</div>
      )}
    </div>,
    document.body
  );
};

export default AtlasDialog;
