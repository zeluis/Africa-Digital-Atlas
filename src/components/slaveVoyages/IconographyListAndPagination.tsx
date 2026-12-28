import React from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import type { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { ProgressiveImage } from '../common/ProgressiveImage';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface IconographyListViewProps {
  illustrations: SlaveTradeIllustration[];
  onSelectIllustration: (item: SlaveTradeIllustration) => void;
}

export const IconographyListView: React.FC<IconographyListViewProps> = ({
  illustrations,
  onSelectIllustration,
}) => {
  const _er = useLocaleNamespace('editorial');
  return (
    <div className="border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden bg-white dark:bg-stone-950/20 shadow-xs divide-y divide-stone-200 dark:divide-stone-800">
      {illustrations.map((item, idx) => (
        <div
          key={item.objectId}
          role="button"
          tabIndex={0}
          onClick={() => onSelectIllustration(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectIllustration(item);
            }
          }}
          className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-stone-50/50 dark:hover:bg-stone-900/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 transition-colors cursor-pointer group"
        >
          <div className="flex items-center gap-4 flex-1">
            {/* Tiny Image Thumbnail with Progressive LQIP */}
            <div className="w-16 h-12 bg-stone-100 dark:bg-stone-950 rounded-lg overflow-hidden shrink-0 border border-stone-200/60 dark:border-stone-800 relative">
              {item.imageUrls && item.imageUrls[0] ? (
                <ProgressiveImage
                  src={item.imageUrls[0]}
                  alt={item.title}
                  priority={idx < 9}
                  className="w-full h-full object-cover object-center"
                  containerClassName="w-full h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-stone-400" />
                </div>
              )}
            </div>

            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-3xs font-bold text-stone-500 dark:text-stone-400">
                  {item.regId}
                </span>
                <span className="text-stone-300 dark:text-stone-700">·</span>
                <span className="text-3xs text-amber-800 dark:text-amber-400 font-bold">
                  {item.collectionNames[0]}
                </span>
              </div>
              <h3 className="font-serif font-bold text-xs sm:text-sm text-stone-900 dark:text-stone-100 line-clamp-1">
                {item.title}
              </h3>
              <p className="text-3xs text-stone-600 dark:text-stone-400 line-clamp-1">
                {item.source}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 text-xs font-sans text-stone-600 dark:text-stone-400">
            {item.date && <span className="font-mono">{item.date}</span>}
            <span className="text-amber-800 dark:text-amber-500 font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
              <span>{_er('icon_pg.inspect')}</span>
              <span>→</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export interface IconographyPaginationControlsProps {
  totalFiltered: number;
  paginationMode: 'windowed' | 'stream';
  currentPage: number;
  pageSize: number;
  totalPages: number;
  pageNumbers: (number | string)[];
  jumpInput: string;
  onJumpInputChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onJumpSubmit: (e: React.FormEvent) => void;
  visibleStreamCount: number;
  onLoadMoreStream: () => void;
  onSwitchToWindowed: () => void;
}

export const IconographyPaginationControls: React.FC<IconographyPaginationControlsProps> = ({
  totalFiltered,
  paginationMode,
  currentPage,
  pageSize,
  totalPages,
  pageNumbers,
  jumpInput,
  onJumpInputChange,
  onPageChange,
  onJumpSubmit,
  visibleStreamCount,
  onLoadMoreStream,
  onSwitchToWindowed,
}) => {
  const _er = useLocaleNamespace('editorial');
  const start = ((currentPage - 1) * pageSize) + 1;
  const end = Math.min(currentPage * pageSize, totalFiltered);
  return (
    <>
      {/* High-Performance Pagination & Virtualization Bar */}
      {totalFiltered > 0 && paginationMode === 'windowed' && totalPages > 1 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Summary Label */}
          <div className="text-xs font-mono text-stone-500 dark:text-stone-400">
            {_er('icon_pg.showing_summary')
              .replace('{start}', String(start))
              .replace('{end}', String(end))
              .replace('{total}', String(totalFiltered))
              .replace('{page}', String(currentPage))
              .replace('{pages}', String(totalPages))}
          </div>

          {/* Navigation Controls */}
          <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
            {/* First Page */}
            <button
              type="button"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              title={_er('icon_pg.first_page')}
              aria-label={_er('icon_pg.first_page')}
            >
              <ChevronsLeft className="w-4 h-4 text-stone-600 dark:text-stone-300" />
            </button>

            {/* Previous Page */}
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              title={_er('icon_pg.prev_page')}
              aria-label={_er('icon_pg.prev_page')}
            >
              <ChevronLeft className="w-4 h-4 text-stone-600 dark:text-stone-300" />
            </button>

            {/* Page Number Pills */}
            <div className="flex items-center gap-1">
              {pageNumbers.map((p, idx) => {
                if (p === '...') {
                  return (
                    <span key={`ellipsis-${idx}`} aria-hidden="true" className="px-1.5 text-stone-600 dark:text-stone-400 font-mono text-xs select-none">
                      …
                    </span>
                  );
                }
                const pageNum = p as number;
                const isActive = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => onPageChange(pageNum)}
                    className={`min-w-8 h-8 px-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-amber-800 text-white shadow-xs'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>

            {/* Next Page */}
            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              title={_er('icon_pg.next_page')}
              aria-label={_er('icon_pg.next_page')}
            >
              <ChevronRight className="w-4 h-4 text-stone-600 dark:text-stone-300" />
            </button>

            {/* Last Page */}
            <button
              type="button"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
              title={_er('icon_pg.last_page')}
              aria-label={_er('icon_pg.last_page')}
            >
              <ChevronsRight className="w-4 h-4 text-stone-600 dark:text-stone-300" />
            </button>
          </div>

          {/* Jump To Page Input */}
          <form onSubmit={onJumpSubmit} className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-stone-500 dark:text-stone-400">{_er('icon_pg.go_to')}</span>
            <input
              type="number"
              min="1"
              max={totalPages}
              aria-label={_er('icon_pg.jump_aria')}
              value={jumpInput}
              onChange={(e) => onJumpInputChange(e.target.value)}
              placeholder={String(currentPage)}
              className="w-14 px-2 py-1 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 text-center font-bold text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-bold transition-colors cursor-pointer"
            >
              {_er('icon_pg.go')}
            </button>
          </form>
        </div>
      )}

      {/* Stream Mode Load More Controls */}
      {paginationMode === 'stream' && visibleStreamCount < totalFiltered && (
        <div className="flex flex-col items-center justify-center gap-2 pt-6">
          <button
            type="button"
            onClick={onLoadMoreStream}
            className="px-6 py-3 rounded-xl bg-amber-800 hover:bg-amber-900 dark:bg-amber-700 dark:hover:bg-amber-800 text-white font-sans font-bold text-xs tracking-wide shadow-md transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
          >
            <BookOpen className="w-3.5 h-3.5 motion-safe:animate-pulse" />
            <span>{_er('icon_pg.load_more').replace('{rem}', String(totalFiltered - visibleStreamCount))}</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToWindowed}
            className="text-2xs font-mono text-amber-800 dark:text-amber-400 hover:underline cursor-pointer"
          >
            {_er('icon_pg.switch_windowed')}
          </button>
        </div>
      )}
    </>
  );
};

export default IconographyPaginationControls;
