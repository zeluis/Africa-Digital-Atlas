import { speakAcademicNarration } from './afriataVoiceEngine';
import {
  HISTORICAL_ENTITY_PRONUNCIATIONS,
  ensureHistoricalPronunciationsLoaded,
  isHistoricalPronunciationsLoaded,
  useHistoricalPronunciationsLoaded,
  useHistoricalPronunciationsStatus,
  type HistoricalEntityPronunciation,
} from '../data/historicalEntityPronunciations';

export {
  HISTORICAL_ENTITY_PRONUNCIATIONS,
  ensureHistoricalPronunciationsLoaded,
  isHistoricalPronunciationsLoaded,
  useHistoricalPronunciationsLoaded,
  useHistoricalPronunciationsStatus,
  type HistoricalEntityPronunciation,
};

function narrateHistoricalEntitySync(
  entityKeyOrName: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
) {
  const normKey = entityKeyOrName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const entity = HISTORICAL_ENTITY_PRONUNCIATIONS[normKey] ||
    Object.values(HISTORICAL_ENTITY_PRONUNCIATIONS).find(e =>
      e.name.toLowerCase().includes(entityKeyOrName.toLowerCase()) ||
      entityKeyOrName.toLowerCase().includes(e.name.toLowerCase())
    );

  const textToSpeak = entity
    ? `${entity.name}, ${entity.phonetic}. ${entity.title} of the ${entity.polity}, ${entity.era}. ${entity.contextSummary}`
    : `${entityKeyOrName}. Sovereign historical entity documented in the Afriata Cartographic Observatory.`;

  speakAcademicNarration({
    text: textToSpeak,
    langTag: 'en-NG',
    playChime: true,
    onStart: callbacks?.onStart,
    onEnd: callbacks?.onEnd,
    onError: callbacks?.onError
  });
}

export function speakHistoricalEntity(
  entityKeyOrName: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
) {
  if (isHistoricalPronunciationsLoaded()) {
    narrateHistoricalEntitySync(entityKeyOrName, callbacks);
    return;
  }
  void ensureHistoricalPronunciationsLoaded().then(() => {
    narrateHistoricalEntitySync(entityKeyOrName, callbacks);
  });
}

export function speakToponymConcordance(
  item: {
    antiqueName: string;
    plateSource: string;
    indigenousName?: string;
    modernName: string;
    modernCountry: string;
    note?: string;
  },
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
) {
  const parts: string[] = [];
  parts.push(`${item.antiqueName}.`);
  if (item.indigenousName && item.indigenousName !== item.antiqueName) {
    parts.push(`Indigenous name: ${item.indigenousName}.`);
  }
  parts.push(`Corresponds to modern ${item.modernName} in ${item.modernCountry}.`);
  parts.push(`Observed on ${item.plateSource}.`);
  if (item.note) {
    parts.push(item.note);
  }

  speakAcademicNarration({
    text: parts.join(' '),
    langTag: 'en-NG',
    playChime: true,
    onStart: callbacks?.onStart,
    onEnd: callbacks?.onEnd,
    onError: callbacks?.onError
  });
}
