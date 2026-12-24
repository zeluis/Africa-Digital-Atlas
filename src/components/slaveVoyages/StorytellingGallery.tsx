import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Compass, 
  Database, 
  ExternalLink, 
  FileText, 
  Quote, 
  ArrowRight
} from 'lucide-react';
import { CANONICAL_VOYAGES } from '../../data/slaveVoyagesData';
import { CanonicalVoyage } from '../../data/slaveVoyagesTypes';
import { ProgressiveImage } from '../common/ProgressiveImage';
import { resolveLazyAssetUrl } from '../../utils/lazyDataLoader';
import { fetchWithTimeout } from '../../utils/apiClient';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface StorySlide {
  id: string;
  title: string;
  era: string;
  archiveSource: string;
  image: string;
  quote: string;
  summary: string;
  narrative: string[];
  linkedVoyageId: string;
  linkedEssayId: string;
}

const slidesUrl = resolveLazyAssetUrl(
  () => new URL('../../data/storytellingGallerySlides.json', import.meta.url).href
);

interface StorytellingGalleryProps {
  onSelectVoyage: (voyage: CanonicalVoyage) => void;
  onSelectEssay: (essayId: string) => void;
}

export const StorytellingGallery: React.FC<StorytellingGalleryProps> = ({
  onSelectVoyage,
  onSelectEssay
}) => {
  const ed = useLocaleNamespace('editorial');
  const [slides, setSlides] = useState<StorySlide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let active = true;
    void fetchWithTimeout(slidesUrl, { timeoutMs: 8000 })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setSlides(data as StorySlide[]);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const STORY_SLIDES = slides;
  const activeStory = STORY_SLIDES[activeIndex];

  const handlePrev = () => {
    if (STORY_SLIDES.length === 0) return;
    setActiveIndex((prev) => (prev === 0 ? STORY_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (STORY_SLIDES.length === 0) return;
    setActiveIndex((prev) => (prev === STORY_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const handleInspectVoyage = () => {
    if (!activeStory) return;
    const voyage = CANONICAL_VOYAGES.find(v => v.id === activeStory.linkedVoyageId);
    if (voyage) {
      onSelectVoyage(voyage);
    }
  };

  const handleReadMonograph = () => {
    if (!activeStory) return;
    onSelectEssay(activeStory.linkedEssayId);
  };

  if (!activeStory) {
    return (
      <div className="bg-parchment dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-sm min-h-[420px] flex items-center justify-center p-8 text-xs font-mono text-stone-500 dark:text-stone-400">
        {ed('slave_trade.story_loading')}
      </div>
    );
  }

  return (
    <div className="bg-parchment dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-sm overflow-hidden text-left">
      {/* Editorial Header */}
      <div className="p-6 md:p-8 border-b border-stone-200 dark:border-stone-800 bg-parchment-muted/50 dark:bg-stone-900/40">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-stone-500 dark:text-stone-400">
              <Compass className="w-3.5 h-3.5 text-amber-800 dark:text-amber-500" />
              <span>{ed('slave_trade.story_eyebrow_left')}</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-800 dark:text-amber-400 font-mono">{ed('slave_trade.story_eyebrow_right')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight mt-1.5">
              {ed('slave_trade.story_title')}
            </h2>
            <p className="text-xs sm:text-sm font-serif text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
              {ed('slave_trade.story_subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="p-2 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-stone-700 dark:text-stone-300 cursor-pointer"
              aria-label={ed('slave_trade.story_prev_aria')}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-stone-500 font-bold">
              0{activeIndex + 1} / 0{STORY_SLIDES.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="p-2 rounded-full border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-stone-700 dark:text-stone-300 cursor-pointer"
              aria-label={ed('slave_trade.story_next_aria')}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Visual Slider Left & Narratives Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-stone-200 dark:border-stone-800">
        {/* Left Interactive Media Card */}
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between bg-stone-100/50 dark:bg-stone-900/20 relative group border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 min-h-[300px] md:min-h-[420px]">
          {/* Background image container with smooth overlay */}
          <div className="absolute inset-0 z-0">
            <ProgressiveImage
              src={activeStory.image}
              alt={activeStory.title}
              width={960}
              height={640}
              referrerPolicy="no-referrer"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover object-center transition-all duration-700 filter saturate-90 brightness-95"
            />
            {/* Measured Scrim for text overlay - compliant with 4.5:1 contrast ratio */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/30" />
          </div>

          {/* Slide metadata (Top overlay) */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase text-amber-400 bg-black/40 px-3 py-1 rounded-md backdrop-blur-xs">
              {activeStory.era}
            </span>
            <span className="text-3xs font-sans font-medium text-stone-300 bg-black/40 px-2.5 py-1 rounded-md backdrop-blur-xs">
              {ed('slave_trade.story_archive_ref').replace('{id}', activeStory.id.toUpperCase())}
            </span>
          </div>

          {/* Quick slide navigation tags */}
          <div className="relative z-10 flex flex-wrap gap-1.5 overflow-x-auto py-2">
            {STORY_SLIDES.map((slide, idx) => (
              <button
                type="button"
                key={slide.id}
                onClick={() => setActiveIndex(idx)}
                className={`px-3 py-1 text-2xs font-sans transition-all rounded-md cursor-pointer ${
                  idx === activeIndex 
                    ? 'bg-amber-700 hover:bg-amber-800 text-white font-semibold' 
                    : 'bg-black/60 hover:bg-black/80 text-stone-300 font-medium'
                }`}
              >
                {idx + 1}. {slide.title.split(':')[0]}
              </button>
            ))}
          </div>

          {/* Overlay Text & Quick Quote (Bottom overlay) */}
          <div className="relative z-10 space-y-3 pt-6">
            <p className="text-xs font-mono text-stone-300 uppercase tracking-widest">
              {ed('slave_trade.story_source_label')}: {activeStory.archiveSource}
            </p>
            <h3 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight leading-tight">
              {activeStory.title}
            </h3>
            <div className="flex gap-2 text-stone-200 bg-black/30 p-3 rounded-lg border border-white/10 backdrop-blur-xs">
              <Quote className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-serif italic leading-relaxed text-stone-200">
                "{activeStory.quote}"
              </p>
            </div>
          </div>
        </div>

        {/* Right Editorial Narrative Column */}
        <div className="lg:col-span-5 p-6 md:p-8 flex flex-col justify-between space-y-6 bg-white dark:bg-stone-900/20">
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 text-xs font-sans uppercase tracking-widest text-stone-500 dark:text-stone-400">
              <FileText className="w-3.5 h-3.5 text-amber-700 dark:text-amber-500" />
              <span>{ed('slave_trade.story_synthesis_heading')}</span>
            </div>

            <p className="text-sm font-serif font-semibold text-amber-800 dark:text-amber-400 border-l-2 border-amber-600/60 pl-3 italic">
              {activeStory.summary}
            </p>

            <div className="space-y-3 max-h-[280px] lg:max-h-[340px] overflow-y-auto pr-2 scrollbar-thin text-stone-700 dark:text-stone-300 text-xs sm:text-sm font-serif leading-relaxed">
              {activeStory.narrative.map((para, idx) => (
                <p key={idx} className="first-letter:font-serif">
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Inter-linked Platform Connection Controls */}
          <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-3">
            <div className="text-xs font-sans font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1">
              {ed('slave_trade.story_linked_heading')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* TAST Database Link */}
              <button
                type="button"
                onClick={handleInspectVoyage}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs font-sans font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-amber-800 dark:text-amber-400 group-hover:scale-105 transition-transform" />
                  <span>{ed('slave_trade.story_inspect_db')}</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>

              {/* Scholarly Monograph Link */}
              <button
                type="button"
                onClick={handleReadMonograph}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/60 text-stone-800 dark:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 text-xs font-sans font-bold transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-stone-700 dark:text-stone-300 group-hover:scale-105 transition-transform" />
                  <span>{ed('slave_trade.story_read_monograph')}</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
            
            <p className="text-3xs text-stone-400 dark:text-stone-500 text-center font-mono mt-2">
              {ed('slave_trade.story_connected_foot')
                .replace('{voyage}', activeStory.linkedVoyageId.toUpperCase())
                .replace('{chapter}', activeStory.linkedEssayId.replace('essay-', '').toUpperCase())}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
