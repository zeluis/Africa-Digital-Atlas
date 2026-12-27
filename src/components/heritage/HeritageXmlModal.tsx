import React from 'react';
import { Upload, X, Check, AlertTriangle } from 'lucide-react';
import { AtlasDialog } from '../common/AtlasDialog';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ensureUnescoHeritageSitesLoaded,
} from '../../data/unescoHeritageRegistry';
import type { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import { removeStorageKey } from '../../utils/storageCache';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface XmlImportStatus {
  type: 'success' | 'error';
  message: string;
}

export interface HeritageXmlModalProps {
  isOpen: boolean;
  onClose: () => void;
  xmlInputText: string;
  onXmlInputChange: (text: string) => void;
  xmlImportStatus: XmlImportStatus | null;
  onXmlImportStatusChange: (status: XmlImportStatus | null) => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onParseSubmit: () => void;
  storageKey: string;
  onResetComplete: (defaultSites: UnescoSiteMetadata[]) => void;
  sitesCount: number;
}

export const HeritageXmlModal: React.FC<HeritageXmlModalProps> = ({
  isOpen,
  onClose,
  xmlInputText,
  onXmlInputChange,
  xmlImportStatus,
  onXmlImportStatusChange,
  onFileUpload,
  onParseSubmit,
  storageKey,
  onResetComplete,
  sitesCount,
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`heritage_xml.${k}`);

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="unesco-xml-modal-title"
      overlayClassName="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-4"
      className="w-full max-w-2xl rounded-3xl bg-parchment dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl p-6 space-y-4 text-left"
    >
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 text-amber-900 dark:text-amber-400">
            <Upload className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="unesco-xml-modal-title"
              className="font-serif font-bold text-base text-stone-900 dark:text-stone-100"
            >
              {tOr('heritage.xml_title', 'Ingest Official UNESCO World Heritage XML')}
            </h2>
            <p className="text-xs font-mono text-stone-500 dark:text-stone-400">
              {tOr('heritage.xml_subtitle', 'Automatically extracts all <row> entries for Africa & Arab States with full metadata and image URLs')}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label={e('close_aria')}
          onClick={onClose}
          className="p-1.5 rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
          <span className="text-xs font-mono text-stone-700 dark:text-stone-300">
            {tOr('heritage.xml_upload_prompt', 'Upload your UNESCO .xml file or paste the XML rows below:')}
          </span>
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-white text-xs font-mono font-bold cursor-pointer shrink-0">
            <Upload className="w-3.5 h-3.5" />
            <span>{tOr('heritage.xml_choose_file', 'Choose XML File')}</span>
            <input
              type="file"
              accept=".xml,text/xml"
              onChange={onFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <textarea
          aria-label={tOr('heritage.xml_upload_prompt', 'Upload your UNESCO .xml file or paste the XML rows below:')}
          value={xmlInputText}
          onChange={(e) => onXmlInputChange(e.target.value)}
          rows={8}
          placeholder={`<query>\n  <row>\n    <id_number>86</id_number>\n    <site>Memphis and its Necropolis...</site>\n    <region>Arab States</region>\n    <image_url>https://whc.unesco.org/uploads/sites/site_86.jpg</image_url>\n  </row>\n</query>`}
          className="w-full p-3 rounded-2xl bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 font-mono text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-600"
        />

        {xmlImportStatus && (
          <div
            className={`p-3 rounded-xl text-xs font-mono flex items-center gap-2 ${
              xmlImportStatus.type === 'success'
                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/30'
            }`}
          >
            {xmlImportStatus.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{xmlImportStatus.message}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-stone-800">
        <button
            type="button"
            onClick={async () => {
              removeStorageKey(storageKey, 'africalia_unesco_xml_sites_v1');
              const defaultSites = await ensureUnescoHeritageSitesLoaded();
              onResetComplete([...defaultSites]);
              onXmlImportStatusChange({
                type: 'success',
                message: tOr('heritage.xml_restored_default', 'Restored default curated Africa & Arab States registry.'),
              });
            }}
            className="text-xs font-mono text-stone-500 hover:text-stone-800 dark:hover:text-stone-300 underline cursor-pointer"
          >
            {tOr('heritage.xml_reset_registry', 'Reset to Default Registry')} ({sitesCount || INITIAL_UNESCO_HERITAGE_SITES.length})
          </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-mono font-bold cursor-pointer"
          >
            {tOr('heritage.xml_cancel', 'Cancel')}
          </button>
          <button
            type="button"
            onClick={onParseSubmit}
            disabled={!xmlInputText.trim()}
            className="px-4 py-2 rounded-xl bg-amber-900 hover:bg-amber-800 disabled:opacity-40 text-white text-xs font-mono font-bold cursor-pointer"
          >
            {tOr('heritage.xml_extract', 'Extract Africa & Arab States Rows')}
          </button>
        </div>
      </div>
    </AtlasDialog>
  );
};

export default HeritageXmlModal;
