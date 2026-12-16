import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import './fonts.css';
import App from './App.tsx';
import { resolveAssetPath } from './utils/assetPath';
import { isAtlasOrWorkboxCacheName } from './utils/storageCache';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA Service Worker Management
if (typeof window !== 'undefined' && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  const isDevEnvironment = Boolean(import.meta.env.DEV);

  if (isDevEnvironment) {
    // In development mode, actively unregister any existing service worker
    // to prevent it from intercepting dynamically imported Vite modules (.tsx/.ts)
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const reg of registrations) {
        reg.unregister().catch(() => {});
      }
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        for (const k of keys) {
          if (isAtlasOrWorkboxCacheName(k)) {
            caches.delete(k).catch(() => {});
          }
        }
      }).catch(() => {});
    }
  } else {
    // Production Service Worker registration
    window.addEventListener('load', () => {
      let pendingRegistration: ServiceWorkerRegistration | null = null;
      let shouldReloadOnControllerChange = false;

      const notifyUpdateAvailable = (reg: ServiceWorkerRegistration) => {
        pendingRegistration = reg;
        (window as Window & { __afriataSwUpdatePending?: boolean }).__afriataSwUpdatePending = true;
        window.dispatchEvent(
          new CustomEvent('afriata-sw-update-available', { detail: { registration: reg } })
        );
      };

      window.addEventListener('afriata-sw-apply-update', () => {
        if (pendingRegistration?.waiting) {
          shouldReloadOnControllerChange = true;
          pendingRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
          return;
        }
        navigator.serviceWorker
          .getRegistration()
          .then((reg) => {
            if (reg?.waiting) {
              shouldReloadOnControllerChange = true;
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
          })
          .catch(() => {});
      });

      navigator.serviceWorker
        .register(resolveAssetPath('sw.js'))
        .then((reg) => {
          if (reg.waiting && navigator.serviceWorker.controller) {
            notifyUpdateAvailable(reg);
          }

          // Listen for new worker installed
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  notifyUpdateAvailable(reg);
                }
              });
            }
          });

          let lastUpdateCheckAt = Date.now();
          document.addEventListener('visibilitychange', () => {
            if (
              document.visibilityState === 'visible' &&
              navigator.onLine !== false &&
              Date.now() - lastUpdateCheckAt >= 30 * 60 * 1000
            ) {
              lastUpdateCheckAt = Date.now();
              reg.update().catch(() => {});
            }
          });
        })
        .catch((err) => {
          console.warn('[PWA] Service worker registration ignored/failed:', err);
        });

      // When the active worker changes after user approval, refresh to sync new assets
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing && shouldReloadOnControllerChange) {
          refreshing = true;
          window.location.reload();
        }
      });
    });
  }
}

