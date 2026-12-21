import React from 'react';
import { BookOpen } from 'lucide-react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export const SlaveTradeMethodologyPanel: React.FC = () => {
  const ed = useLocaleNamespace('editorial');
  return (
    <div
      role="tabpanel"
      id="slavetrade-sch-panel-methodology"
      aria-labelledby="slavetrade-sch-tab-methodology"
      className="density-card p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6"
    >
      <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <BookOpen className="w-6 h-6 text-emerald-500" />
        <div>
          <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-100">
            {ed('sv_meth.title')}
          </h2>
          <p className="text-xs text-zinc-500">
            {ed('sv_meth.subtitle')}
          </p>
        </div>
      </div>

      <div className="density-prose prose prose-zinc dark:prose-invert max-w-none text-xs leading-relaxed space-y-4">
        <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
          {ed('sv_meth.s1_title')}
        </h3>
        <p>
          {ed('sv_meth.s1_intro')}
        </p>
        <ul className="list-disc pl-5 space-y-1 text-zinc-600 dark:text-zinc-300">
          <li><strong>{ed('sv_meth.v1_label')}</strong> {ed('sv_meth.v1_desc')}</li>
          <li><strong>{ed('sv_meth.v2_label')}</strong> {ed('sv_meth.v2_desc')}</li>
          <li><strong>{ed('sv_meth.v3_label')}</strong> {ed('sv_meth.v3_desc')}</li>
          <li><strong>{ed('sv_meth.v4_label')}</strong> {ed('sv_meth.v4_desc')}</li>
          <li><strong>{ed('sv_meth.v5_label')}</strong> {ed('sv_meth.v5_desc')}</li>
          <li><strong>{ed('sv_meth.v6_label')}</strong> {ed('sv_meth.v6_desc')}</li>
          <li><strong>{ed('sv_meth.v7_label')}</strong> {ed('sv_meth.v7_desc')}</li>
        </ul>

        <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 pt-3">
          {ed('sv_meth.s2_title')}
        </h3>
        <p>
          {ed('sv_meth.s2_p_pre')} <code>/voyages</code>, <code>/enslaved</code>, <code>/enslavers</code>, <code>/estimates</code>{ed('sv_meth.s2_p_mid')} <code>/routes</code> {ed('sv_meth.s2_p_post')}
        </p>
      </div>
    </div>
  );
};

export default SlaveTradeMethodologyPanel;
