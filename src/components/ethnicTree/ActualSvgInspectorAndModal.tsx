import React from 'react';
import {
  Crosshair,
  X,
  ExternalLink,
  Anchor,
  Upload,
  FileCode,
} from 'lucide-react';
import { AtlasDialog } from '../common/AtlasDialog';
import { useTOr } from '../../i18n/LanguageContext';
import type { EthnicNode } from '../../data/ethnicTreeData';

export interface InspectedSvgElement {
  id: string;
  tagName: string;
  matchedNode?: EthnicNode;
  attributes: Record<string, string>;
}

export interface ActualSvgInspectorDrawerProps {
  selectedHotspot: EthnicNode | null;
  inspectedElement: InspectedSvgElement | null;
  onClose: () => void;
  onNavigateToSlaveTrade?: () => void;
}

export const ActualSvgInspectorDrawer: React.FC<ActualSvgInspectorDrawerProps> = ({
  selectedHotspot,
  inspectedElement,
  onClose,
  onNavigateToSlaveTrade,
}) => {
  const tOr = useTOr();
  if (!selectedHotspot && !inspectedElement) return null;

  return (
    <div className="absolute top-16 right-4 z-40 w-80 sm:w-96 max-h-[calc(100%-80px)] overflow-y-auto bg-zinc-900/98 border border-zinc-800 rounded-3xl p-5 shadow-2xl space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-500">
            <Crosshair className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider font-mono">
            {selectedHotspot
              ? tOr('svg_overlay.lineage_hotspot', 'Lineage Hotspot')
              : tOr('svg_overlay.inspector_title', 'SVG Element Inspector')}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={tOr('svg_overlay.close_inspector_aria', 'Close inspector drawer')}
          className="p-1 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* If a Lineage Node is Selected */}
      {selectedHotspot && (
        <div className="space-y-3">
          <div>
            <h4 className="text-base font-bold text-zinc-100">{selectedHotspot.name}</h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              {selectedHotspot.country} • {selectedHotspot.region}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-zinc-800/50 border border-zinc-800">
              <span className="text-3xs text-zinc-500 block">{tOr('svg_overlay.demo_share', 'Demographic Share')}</span>
              <span className="font-mono font-bold text-amber-400">{selectedHotspot.percentage}% {tOr('svg_overlay.volume_unit', 'Volume')}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-zinc-800/50 border border-zinc-800">
              <span className="text-3xs text-zinc-500 block">{tOr('svg_overlay.linguistic_family', 'Linguistic Family')}</span>
              <span className="font-medium text-zinc-300 truncate block">{selectedHotspot.linguisticFamily}</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-zinc-800/40 border border-zinc-800/80 text-xs text-zinc-300 leading-relaxed">
            <span className="text-3xs font-mono uppercase text-zinc-500 block mb-1">{tOr('svg_overlay.historical_context', 'Historical Context')}</span>
            {selectedHotspot.tastContext}
          </div>

          <div className="flex items-center gap-2 pt-1">
            {selectedHotspot.wikipediaSlug && (
              <a
                href={`https://en.wikipedia.org/wiki/${selectedHotspot.wikipediaSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Wikipedia</span>
              </a>
            )}
            {onNavigateToSlaveTrade && (
              <button
                type="button"
                onClick={onNavigateToSlaveTrade}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black transition-colors cursor-pointer"
              >
                <Anchor className="w-3.5 h-3.5" />
                <span>{tOr('svg_overlay.voyages_atlas', 'Voyages Atlas')}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* If an SVG Element was directly clicked */}
      {inspectedElement && !selectedHotspot && (
        <div className="space-y-3">
          <div>
            <span className="text-3xs font-mono text-zinc-500 uppercase block">{tOr('svg_overlay.element_tag', 'Element Tag')}</span>
            <code className="text-xs text-amber-400 font-mono font-bold">&lt;{inspectedElement.tagName}&gt; #{inspectedElement.id}</code>
          </div>

          {inspectedElement.matchedNode ? (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
              <span className="text-emerald-400 font-bold block mb-1">{tOr('svg_overlay.matched_lineage', 'Matched Demographic Lineage')}</span>
              <div className="font-bold text-zinc-100">{inspectedElement.matchedNode.name}</div>
              <div className="text-zinc-400 text-2xs">{inspectedElement.matchedNode.tastContext}</div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-zinc-800/50 border border-zinc-800 text-xs text-zinc-400">
              {tOr('svg_overlay.direct_element_note', 'Direct vector element in the actual SVG. Geometry is rendered untouched; interactions are intercepted via the non-destructive overlay layer.')}
            </div>
          )}

          <div className="space-y-1">
            <span className="text-3xs font-mono text-zinc-500 uppercase block">{tOr('svg_overlay.attributes', 'SVG Attributes')}</span>
            <div className="max-h-32 overflow-y-auto space-y-1 font-mono text-3xs text-zinc-400 bg-zinc-950 p-2.5 rounded-xl border border-zinc-800">
              {Object.entries(inspectedElement.attributes).map(([key, val]) => (
                <div key={key} className="truncate">
                  <span className="text-zinc-500">{key}:</span> <span className="text-zinc-200">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export interface ActualSvgUploadModalProps {
  isOpen: boolean;
  pastedSvgText: string;
  uploadError: string | null;
  onPastedSvgTextChange: (text: string) => void;
  onFileUpload: (file: File) => void;
  onResetDefault: () => void;
  onApplyPasted: () => void;
  onClose: () => void;
}

export const ActualSvgUploadModal: React.FC<ActualSvgUploadModalProps> = ({
  isOpen,
  pastedSvgText,
  uploadError,
  onPastedSvgTextChange,
  onFileUpload,
  onResetDefault,
  onApplyPasted,
  onClose,
}) => {
  const tOr = useTOr();
  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label={tOr('svg_overlay.upload_title', 'Load Your Actual SVG')}
      overlayClassName="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
      className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-100">{tOr('svg_overlay.upload_title', 'Load Your Actual SVG')}</h3>
            <p className="text-xs text-zinc-400">{tOr('svg_overlay.upload_sub', 'Display without changing geometry + overlay interactive layer')}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label={tOr('svg_overlay.close_upload_aria', 'Close SVG upload modal')}
          onClick={onClose}
          className="p-1 rounded-xl text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drag & Drop or File Input */}
      <div>
        <label className="text-xs font-semibold text-zinc-300 mb-2 block">
          {tOr('svg_overlay.option_a', 'Option A: Upload .svg File from your device')}
        </label>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.[0]) {
              onFileUpload(e.dataTransfer.files[0]);
            }
          }}
          className="border-2 border-dashed border-zinc-700 hover:border-amber-500/60 rounded-2xl p-6 text-center transition-colors cursor-pointer bg-zinc-950/50"
        >
          <input
            type="file"
            accept=".svg,image/svg+xml"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                onFileUpload(e.target.files[0]);
              }
            }}
            className="hidden"
            id="svg-file-upload-input"
          />
          <label htmlFor="svg-file-upload-input" className="cursor-pointer space-y-2 block">
            <FileCode className="w-8 h-8 text-amber-500 mx-auto" />
            <div className="text-xs font-bold text-zinc-200">
              {tOr('svg_overlay.drop_cta', 'Click to browse or drag & drop your .svg file here')}
            </div>
            <div className="text-3xs text-zinc-500 font-mono">
              {tOr('svg_overlay.viewbox_hint', 'Any vector graphic (.svg) with viewBox support')}
            </div>
          </label>
        </div>
      </div>

      {/* Option B: Paste SVG text */}
      <div>
        <label className="text-xs font-semibold text-zinc-300 mb-1.5 block">
          {tOr('svg_overlay.option_b', 'Option B: Paste Raw SVG Code')}
        </label>
        <textarea
          value={pastedSvgText}
          onChange={(e) => onPastedSvgTextChange(e.target.value)}
          placeholder="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2000 2000'>...</svg>"
          rows={4}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-3 text-xs font-mono text-zinc-300 placeholder-zinc-600 outline-none focus:border-amber-500/60"
        />
      </div>

      {/* Inline Upload Error Banner */}
      {uploadError && (
        <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {uploadError}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
        <button
          type="button"
          onClick={onResetDefault}
          className="px-3 py-2 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
        >
          {tOr('svg_overlay.reset_default', 'Reset to Default SVG')}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 cursor-pointer"
          >
            {tOr('heritage.xml_cancel', 'Cancel')}
          </button>
          <button
            type="button"
            disabled={!/<svg(?=[\s>])/i.test(pastedSvgText.trim())}
            onClick={onApplyPasted}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-600 text-black disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {tOr('svg_overlay.apply_mount', 'Apply & Mount Overlay')}
          </button>
        </div>
      </div>
    </AtlasDialog>
  );
};

export default ActualSvgInspectorDrawer;
