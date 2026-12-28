import React from 'react';

/**
 * Shared WAI-ARIA TabList horizontal/vertical keyboard handler.
 * Supports ArrowRight, ArrowDown, ArrowLeft, ArrowUp, Home, End.
 */
export function handleTabListKeyDown<T extends string>(
  e: React.KeyboardEvent<HTMLButtonElement>,
  tabs: readonly T[],
  currentIndex: number,
  onSelect: (tabId: [T][T extends unknown ? 0 : never]) => void,
  orientation: 'horizontal' | 'vertical' | 'both' = 'both'
): void {
  if (tabs.length === 0) return;

  const isNext =
    (orientation !== 'vertical' && e.key === 'ArrowRight') ||
    (orientation !== 'horizontal' && e.key === 'ArrowDown');
  const isPrev =
    (orientation !== 'vertical' && e.key === 'ArrowLeft') ||
    (orientation !== 'horizontal' && e.key === 'ArrowUp');

  let nextIdx = currentIndex;
  if (isNext) {
    nextIdx = (currentIndex + 1) % tabs.length;
  } else if (isPrev) {
    nextIdx = (currentIndex - 1 + tabs.length) % tabs.length;
  } else if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = tabs.length - 1;
  } else {
    return;
  }

  e.preventDefault();
  const nextTab = tabs[nextIdx];
  onSelect(nextTab);

  const tabList = e.currentTarget.closest('[role="tablist"]');
  if (tabList) {
    const tabButtons = tabList.querySelectorAll<HTMLElement>('[role="tab"]');
    tabButtons[nextIdx]?.focus();
  }
}

export function getIsDarkTheme(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

const darkThemeListeners = new Set<() => void>();
let sharedDarkThemeObserver: MutationObserver | null = null;

export function subscribeDarkTheme(listener: () => void): () => void {
  darkThemeListeners.add(listener);
  if (
    typeof document !== 'undefined' &&
    typeof MutationObserver !== 'undefined' &&
    !sharedDarkThemeObserver
  ) {
    const root = document.documentElement;
    sharedDarkThemeObserver = new MutationObserver(() => {
      darkThemeListeners.forEach((fn) => fn());
    });
    sharedDarkThemeObserver.observe(root, { attributes: true, attributeFilter: ['class'] });
  }
  return () => {
    darkThemeListeners.delete(listener);
    if (darkThemeListeners.size === 0 && sharedDarkThemeObserver) {
      sharedDarkThemeObserver.disconnect();
      sharedDarkThemeObserver = null;
    }
  };
}

/**
 * Shared accessible button props for interactive SVG `<g>` hotspots.
 * Adds role="button", tabIndex={0}, aria-label, and Enter/Space activation.
 */
export function svgButtonProps(
  label: string,
  onActivate: (e?: React.MouseEvent<SVGGElement>) => void,
  stopPropagation = false
): React.SVGProps<SVGGElement> {
  return {
    role: 'button',
    tabIndex: 0,
    'aria-label': label,
    onClick: (e) => {
      if (stopPropagation) e.stopPropagation();
      onActivate(e);
    },
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (stopPropagation) e.stopPropagation();
        onActivate();
      }
    },
  };
}
