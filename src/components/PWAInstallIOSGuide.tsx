import React from 'react';
import { Share2, Smartphone, X } from 'lucide-react';
import { AtlasDialog } from './common/AtlasDialog';

export interface PWAInstallIOSGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PWAInstallIOSGuide: React.FC<PWAInstallIOSGuideProps> = ({ isOpen, onClose }) => {
  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label="Install on iPhone or iPad"
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200"
      className="w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 shadow-2xl space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-base text-zinc-900 dark:text-zinc-100">
          <Smartphone className="w-5 h-5 text-emerald-500" />
          <span>Install on iPhone / iPad</span>
        </div>
        <button
          type="button"
          aria-label="Close installation guide"
          onClick={onClose}
          className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed bg-zinc-50 dark:bg-zinc-800/60 p-4 rounded-xl border border-zinc-100 dark:border-zinc-800">
        <p className="flex items-start gap-2">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">1.</span>
          <span>
            Tap the{' '}
            <strong className="text-zinc-900 dark:text-white inline-flex items-center gap-1">
              <Share2 className="w-3.5 h-3.5 text-blue-500 inline" /> Share
            </strong>{' '}
            button in your Safari toolbar.
          </span>
        </p>
        <p className="flex items-start gap-2">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">2.</span>
          <span>
            Scroll down and select <strong className="text-zinc-900 dark:text-white">Add to Home Screen</strong>.
          </span>
        </p>
        <p className="flex items-start gap-2">
          <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">3.</span>
          <span>Launch from your home screen for standalone offline research.</span>
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
      >
        Got it
      </button>
    </AtlasDialog>
  );
};

export default PWAInstallIOSGuide;
