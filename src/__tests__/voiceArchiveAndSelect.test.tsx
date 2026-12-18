// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import {
  AFRIATA_SPEECH_STOP_EVENT,
  STATIC_AFRICAN_AUDIO_CLIPS,
  resolveStaticAudioClip,
  isNaturalFemaleVoice,
  formatSpeechTextWithNaturalBreaths,
  getBestSystemVoice,
  getOsVoiceInventorySummary,
  stopAfriataSpeech,
} from '../utils/afriataVoiceEngine';
import {
  OFFLINE_ARCHIVE_CACHE_NAME,
  isExtendedArchivePinSupported,
  getExtendedArchivePinStatus,
  pinExtendedOfflineArchive,
  unpinExtendedOfflineArchive,
  getStorageEstimate,
} from '../utils/offlineArchivePin';
import { AtlasSelect } from '../components/common/AtlasSelect';

beforeAll(() => {
  if (typeof Element !== 'undefined' && typeof Element.prototype.scrollIntoView !== 'function') {
    Element.prototype.scrollIntoView = vi.fn();
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Voice Engine, Offline Archive Pinning & AtlasSelect', () => {
  describe('afriataVoiceEngine', () => {
    it('resolves static audio clips by clip ID or normalized phrase case-insensitively', () => {
      const byId = resolveStaticAudioClip({ audioClipId: 'mother-yoruba' });
      expect(byId?.id).toBe('mother-yoruba');
      expect(byId?.langTag).toBe('yo-NG');

      const byPhrase = resolveStaticAudioClip({ text: '   hujambo / habari   yako? ' });
      expect(byPhrase?.id).toBe('mother-swahili');

      expect(resolveStaticAudioClip({ text: 'unmatched dynamic sentence' })).toBeNull();
    });

    it('filters male synthesis voices and prefers natural regional/female voices', () => {
      const zuriVoice = {
        name: 'Microsoft Zuri Online (Natural) - Swahili (Kenya)',
        lang: 'sw-KE',
      } as SpeechSynthesisVoice;
      const davidVoice = {
        name: 'Microsoft David Desktop - English (United States)',
        lang: 'en-US',
      } as SpeechSynthesisVoice;

      expect(isNaturalFemaleVoice(zuriVoice)).toBe(true);
      expect(isNaturalFemaleVoice(davidVoice)).toBe(false);

      const formatted = formatSpeechTextWithNaturalBreaths('Africa — Cradle of Humanity: Part 1...');
      expect(formatted).not.toContain('—');
      expect(formatted).not.toContain(':');
      expect(formatted).not.toContain('...');
      expect(formatted).toContain('Africa');
      expect(formatted).toContain('Part 1.');
    });

    it('ranks African/Lusophone OS voices, reports inventory summary, and broadcasts stop events', () => {
      const mockVoices = [
        { name: 'Microsoft David - English', lang: 'en-US' },
        { name: 'Google US English', lang: 'en-US' },
        { name: 'Microsoft Zuri Online (Natural)', lang: 'sw-KE' },
        { name: 'Joana Enhanced', lang: 'pt-PT' },
      ] as SpeechSynthesisVoice[];

      const cancelMock = vi.fn();
      const origSpeech = window.speechSynthesis;
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        writable: true,
        value: {
          getVoices: () => mockVoices,
          cancel: cancelMock,
          speak: vi.fn(),
          onvoiceschanged: null,
        },
      });

      const eventListener = vi.fn();
      window.addEventListener(AFRIATA_SPEECH_STOP_EVENT, eventListener);

      try {
        const bestSw = getBestSystemVoice('sw-KE');
        expect(bestSw.voice?.name).toBe('Microsoft Zuri Online (Natural)');

        const bestKea = getBestSystemVoice('kea');
        expect(bestKea.voice?.name).toBe('Joana Enhanced');

        const summary = getOsVoiceInventorySummary('sw-KE');
        expect(summary.totalOsVoices).toBe(4);
        expect(summary.africanLocaleOsVoices).toBe(1);
        expect(summary.selectedVoiceName).toBe('Microsoft Zuri Online (Natural)');
        expect(summary.staticClipsCount).toBe(Object.keys(STATIC_AFRICAN_AUDIO_CLIPS).length);

        stopAfriataSpeech();
        expect(cancelMock).toHaveBeenCalledTimes(1);
        expect(eventListener).toHaveBeenCalledTimes(1);
      } finally {
        window.removeEventListener(AFRIATA_SPEECH_STOP_EVENT, eventListener);
        Object.defineProperty(window, 'speechSynthesis', {
          configurable: true,
          writable: true,
          value: origSpeech,
        });
      }
    });
  });

  describe('offlineArchivePin', () => {
    it('tracks pin status, pins/unpins extended archive entries, and computes storage estimates', async () => {
      const cacheStore = new Map<string, Response>();
      const fakeCache = {
        match: vi.fn(async (url: string) => cacheStore.get(url)),
        put: vi.fn(async (url: string, res: Response) => {
          cacheStore.set(url, res);
        }),
      };

      const origCaches = window.caches;
      const origStorage = navigator.storage;

      Object.defineProperty(window, 'caches', {
        configurable: true,
        writable: true,
        value: {
          open: vi.fn(async (name: string) => {
            expect(name).toBe(OFFLINE_ARCHIVE_CACHE_NAME);
            return fakeCache;
          }),
          delete: vi.fn(async (name: string) => {
            cacheStore.clear();
            return name === OFFLINE_ARCHIVE_CACHE_NAME;
          }),
        },
      });

      Object.defineProperty(navigator, 'storage', {
        configurable: true,
        writable: true,
        value: {
          estimate: vi.fn(async () => ({
            usage: 12 * 1024 * 1024 + 300_000,
            quota: 500 * 1024 * 1024,
          })),
        },
      });

      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (url.endsWith('audio/tongues/manifest.json')) {
          return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        if (url.endsWith('afriata-ethnic-tree.svg') || url.endsWith('africa-final.svg')) {
          return new Response('<svg />', { status: 200, headers: { 'Content-Type': 'image/svg+xml' } });
        }
        return new Response(null, { status: 503 });
      });

      try {
        expect(isExtendedArchivePinSupported()).toBe(true);

        const before = await getExtendedArchivePinStatus();
        expect(before.supported).toBe(true);
        expect(before.isPinned).toBe(false);
        expect(before.pinnedCount).toBe(0);
        expect(before.totalCount).toBe(3);

        const pinned = await pinExtendedOfflineArchive();
        expect(pinned.pinnedCount).toBe(3);
        expect(pinned.totalCount).toBe(3);

        const after = await getExtendedArchivePinStatus();
        expect(after.isPinned).toBe(true);
        expect(after.pinnedCount).toBe(3);

        const estimate = await getStorageEstimate();
        expect(estimate).toEqual({ usageMB: 12.3, quotaMB: 500 });

        const deleted = await unpinExtendedOfflineArchive();
        expect(deleted).toBe(true);
        const afterDelete = await getExtendedArchivePinStatus();
        expect(afterDelete.isPinned).toBe(false);
      } finally {
        fetchSpy.mockRestore();
        Object.defineProperty(window, 'caches', {
          configurable: true,
          writable: true,
          value: origCaches,
        });
        Object.defineProperty(navigator, 'storage', {
          configurable: true,
          writable: true,
          value: origStorage,
        });
      }
    });
  });

  describe('AtlasSelect', () => {
    it('supports click and keyboard selection with optgroups and disabled options', () => {
      const handleChange = vi.fn();
      render(
        <AtlasSelect
          name="country"
          value="NGA"
          aria-label="Select African Country"
          onChange={handleChange}
        >
          <optgroup label="West Africa">
            <option value="NGA">Nigeria</option>
            <option value="GHA">Ghana</option>
            <option value="SEN" disabled>Senegal</option>
          </optgroup>
        </AtlasSelect>
      );

      const trigger = screen.getByRole('combobox', { name: 'Select African Country' });
      expect(trigger.textContent).toContain('Nigeria');
      expect(trigger.getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByText('West Africa')).toBeTruthy();

      const disabledOpt = screen.getByRole('option', { name: 'Senegal', hidden: true }) as HTMLButtonElement;
      expect(disabledOpt.disabled).toBe(true);
      fireEvent.click(disabledOpt);
      expect(handleChange).not.toHaveBeenCalled();

      fireEvent.keyDown(trigger, { key: 'ArrowDown' });
      fireEvent.keyDown(trigger, { key: 'Enter' });

      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange.mock.calls[0][0].target.value).toBe('GHA');
      expect(handleChange.mock.calls[0][0].target.name).toBe('country');

      fireEvent.click(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      fireEvent.keyDown(trigger, { key: 'Escape' });
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });
  });

  describe('VoiceWelcomeFab & ProgressiveImage hardening', () => {
    it('dismisses active VoiceWelcomeFab speech popover on Escape and outside pointerdown', async () => {
      const { VoiceWelcomeFab } = await import('../components/VoiceWelcomeFab');

      render(
        <div>
          <VoiceWelcomeFab
            variant="navbar"
            text="Karibu Afriata"
            languageName="Kiswahili"
            ariaLabel="Play Swahili greeting"
          />
          <button type="button">Outside Target</button>
        </div>
      );

      const trigger = screen.getByRole('button', { name: 'Play Swahili greeting' });
      expect(trigger.getAttribute('aria-expanded')).toBe('false');

      fireEvent.click(trigger);
      expect(trigger.getAttribute('aria-expanded')).toBe('true');
      expect(await screen.findByRole('status', { name: 'Active welcome voice greeting' })).toBeTruthy();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
      expect(screen.queryByRole('status', { name: 'Active welcome voice greeting' })).toBeNull();

      fireEvent.click(trigger);
      expect(await screen.findByRole('status', { name: 'Active welcome voice greeting' })).toBeTruthy();

      fireEvent.mouseDown(screen.getByRole('button', { name: 'Outside Target' }));
      expect(trigger.getAttribute('aria-expanded')).toBe('false');
    });

    it('renders ProgressiveImage using static Tailwind aspect classes with zero inline style attributes', async () => {
      const { ProgressiveImage } = await import('../components/common/ProgressiveImage');

      const { container } = render(
        <ProgressiveImage
          src="africa-final.svg"
          alt="Curated Continental Map"
          aspectRatio="4/3"
        />
      );

      const wrapper = container.firstElementChild as HTMLElement;
      expect(wrapper).toBeTruthy();
      expect(wrapper.className).toContain('aspect-4/3');
      expect(wrapper.getAttribute('style')).toBeNull();
      const img = container.querySelector('img');
      expect(img?.getAttribute('style')).toBeNull();
      expect(container.innerHTML).not.toContain('blur-md');
      expect(container.innerHTML).not.toContain('blur-lg');
    });
  });
});
