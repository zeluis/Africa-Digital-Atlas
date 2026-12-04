import React from 'react';
import { BookOpen } from 'lucide-react';

export const SlaveTradeMethodologyPanel: React.FC = () => (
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
          Methodological Architecture &amp; SlaveVoyages API Standard
        </h2>
        <p className="text-xs text-zinc-500">
          Epistemic grounding, canonical data model, and live sync protocol
        </p>
      </div>
    </div>

    <div className="density-prose prose prose-zinc dark:prose-invert max-w-none text-xs leading-relaxed space-y-4">
      <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
        1. The Seven Imputed Variables (Eltis &amp; Richardson Standard)
      </h3>
      <p>
        Historical records from the 16th through 19th centuries vary greatly in preservation. The SlaveVoyages consortium uses an advanced regression and modal imputation algorithm for seven major variables:
      </p>
      <ul className="list-disc pl-5 space-y-1 text-zinc-600 dark:text-zinc-300">
        <li><strong>Year of Departure:</strong> Imputed from date of arrival or purchase records where departure date is unrecorded.</li>
        <li><strong>National Carrier / Flag:</strong> Inferred from captain nationality, home port, and vessel rig when flag is absent.</li>
        <li><strong>Vessel Tonnage:</strong> Statistically estimated from rig type and recorded captive capacities.</li>
        <li><strong>Voyage Beginning Port:</strong> Imputed from captain home registry and imperial trading charters.</li>
        <li><strong>Captives Embarked:</strong> Imputed from disembarked numbers using regional mortality curves when embarkation manifests are missing.</li>
        <li><strong>Captives Disembarked:</strong> Imputed from embarkation numbers minus regional shipboard mortality rates.</li>
        <li><strong>Shipboard Mortality Rate:</strong> Modeled from middle passage duration and embarkation/disembarkation discrepancy.</li>
      </ul>

      <h3 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 pt-3">
        2. Open API Architecture (api.slavevoyages.org)
      </h3>
      <p>
        This atlas integrates the canonical data model matching the current Swagger specification for SlaveVoyages, including the <code>/voyages</code>, <code>/enslaved</code>, <code>/enslavers</code>, <code>/estimates</code>, and <code>/routes</code> endpoints.
      </p>
    </div>
  </div>
);

export default SlaveTradeMethodologyPanel;
