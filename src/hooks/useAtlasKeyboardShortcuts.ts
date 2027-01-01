import { useEffect, useRef } from 'react';
import type { CanonicalNavTab } from '../components/NavigationDrawer';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { isFormOrEditableTarget, isImeComposingEvent } from './keyboardTargetGuards';

export interface UseAtlasKeyboardShortcutsParams {
  onSelectTab: (tab: CanonicalNavTab | string) => void;
  onGoBack: () => void;
  onToggleTheme: () => void;
  onToggleMenu: () => void;
}

const REGION_DIGIT_TABS: Record<string, CanonicalNavTab> = {
  '1': 'region-northern',
  '2': 'region-western',
  '3': 'region-central',
  '4': 'region-eastern',
  '5': 'region-southern',
  '0': 'overview',
};

const SHIFT_SHORTCUT_TABS: Record<string, CanonicalNavTab> = {
  O: 'overview',
  M: 'map',
  C: 'compare',
  A: 'analytics',
  V: 'iconography',
};

/**
 * Registers global atlas keyboard shortcuts once and keeps handlers fresh via ref.
 */
export function useAtlasKeyboardShortcuts({
  onSelectTab,
  onGoBack,
  onToggleTheme,
  onToggleMenu,
}: UseAtlasKeyboardShortcutsParams): void {
  const keyActionsRef = useRef<UseAtlasKeyboardShortcutsParams>({
    onSelectTab,
    onGoBack,
    onToggleTheme,
    onToggleMenu,
  });

  keyActionsRef.current = {
    onSelectTab,
    onGoBack,
    onToggleTheme,
    onToggleMenu,
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || isImeComposingEvent(e)) return;
      const isInput = isFormOrEditableTarget(e.target);
      const hasOpenDialog = Boolean(document.querySelector('[data-dialog-open="true"]'));

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        atlasModalStore.openSearch();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        keyActionsRef.current.onToggleMenu();
        return;
      }
      if (hasOpenDialog) return;

      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        keyActionsRef.current.onGoBack();
        return;
      }

      if (isInput) return;

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        atlasModalStore.openShortcuts();
        return;
      }

      if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        const regionTab = REGION_DIGIT_TABS[e.key];
        if (regionTab) {
          e.preventDefault();
          keyActionsRef.current.onSelectTab(regionTab);
          return;
        }
        if (e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          keyActionsRef.current.onToggleTheme();
        }
        return;
      }

      if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const shiftTab = SHIFT_SHORTCUT_TABS[e.key.toUpperCase()];
        if (shiftTab) {
          e.preventDefault();
          keyActionsRef.current.onSelectTab(shiftTab);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
