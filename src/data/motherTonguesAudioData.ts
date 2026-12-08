/**
 * Mother Tongues Audio Pronunciation and Greeting Engine
 * Provides greetings, IPA phonetics, language family classifications,
 * real PCM RMS waveform envelopes, and static African neural audio / OS Web Speech playback.
 */

import { speakAcademicNarration } from '../utils/afriataVoiceEngine';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface MotherTongueSyllable {
  text: string;
  phonetic: string;
  startFraction: number; // 0.0 - 1.0
  endFraction: number;   // 0.0 - 1.0
  tone?: 'High' | 'Mid' | 'Low' | 'Rising' | 'Falling' | 'Neutral';
}

export interface MotherTongueEntry {
  id: string;
  language: string;
  autonym: string; // Native name
  family: string;
  country: string;
  isoCode: string;
  greetingText: string;
  greetingPhonetic: string;
  greetingMeaning: string;
  proverbText: string;
  proverbTranslation: string;
  proverbAudioClipId?: string; // Extended tier runtime-cached MP3 clip ID
  bcp47Tag: string; // For SpeechSynthesisUtterance where supported
  audioClipId: string; // Static pre-rendered African neural audio clip ID
  provenanceBadge: string;
  isProxy: boolean;
  proxyNote?: string;
  tonalHarmonics: number[]; // Frequencies for subtle indigenous musical motif
  durationSeconds: number;
  waveformProfile: number[];
  syllables: MotherTongueSyllable[];
}

const motherTonguesUrl = resolveLazyAssetUrl(() => new URL('./motherTonguesAudioData.json', import.meta.url).href);

export const AFRICAN_MOTHER_TONGUES: Record<string, MotherTongueEntry> = {};

const motherTonguesStore = createLazyAssetStore<Record<string, MotherTongueEntry>>(
  [motherTonguesUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      Object.assign(AFRICAN_MOTHER_TONGUES, payload);
    }
    return AFRICAN_MOTHER_TONGUES;
  },
  () => AFRICAN_MOTHER_TONGUES
);

export const ensureMotherTonguesAudioLoaded = motherTonguesStore.ensureLoaded;
export const isMotherTonguesAudioLoaded = motherTonguesStore.isLoaded;
export const subscribeMotherTonguesAudio = motherTonguesStore.subscribe;
export const useMotherTonguesAudioLoaded = motherTonguesStore.useLoaded;
export const useMotherTonguesAudioStatus = motherTonguesStore.useStatus;

let sharedMotherTongueAudioCtx: AudioContext | null = null;

/**
 * Play an indigenous musical greeting soundscape using static African neural audio + harmonic Web Audio (with OS Web Speech fallback)
 */
export function playMotherTongueAudio(
  entry: MotherTongueEntry,
  options?: {
    skipSpeech?: boolean;
    rate?: number;
    startFraction?: number;
    onProgress?: (fraction: number, currentTime: number, duration: number) => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  if (typeof window === 'undefined') return;

  // 1. Play Static African Neural Audio Pack (or OS native Speech Synthesis) synchronously
  if (!options?.skipSpeech) {
    speakAcademicNarration({
      text: entry.greetingText,
      audioClipId: entry.audioClipId,
      langTag: entry.bcp47Tag,
      playChime: false,
      rate: options?.rate ?? 0.95,
      pitch: 1.05,
      startFraction: options?.startFraction,
      onProgress: options?.onProgress,
      onEnd: options?.onEnd,
      onError: options?.onError,
    });
  }

  // 2. Play complementary tonal harmonic resonance chord (Marimba / Kalimba style chime)
  try {
    const AudioContextClass =
      window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    if (!sharedMotherTongueAudioCtx || sharedMotherTongueAudioCtx.state === 'closed') {
      sharedMotherTongueAudioCtx = new AudioContextClass();
    }
    const ctx = sharedMotherTongueAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    entry.tonalHarmonics.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0.001, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 1.3);
    });
  } catch (err) {
    console.debug('Web Audio not allowed without user gesture:', err);
  }
}
