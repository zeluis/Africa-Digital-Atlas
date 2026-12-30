/**
 * AtlasModalContainer.tsx
 * Centralized Modal Orchestrator Container for Africa Data Atlas.
 * Subscribes to useAtlasModalStore and lazily imports only requested modal chunks,
 * ensuring zero impact on initial First Contentful Paint.
 */

import React, { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import type { ResearchReport } from '../data/reportsData';
import type { AfriataReport } from '../types/afriataReport';
import {
  useAtlasModalStore,
  AcademicExportPayload,
  CitePublicationPayload,
  DoiVerificationPayload
} from '../stores/useAtlasModalStore';

// Lazy-load modal chunks strictly on demand
const SearchModal = lazyWithRetry(
  () => import('./SearchModal').then((m) => ({ default: m.SearchModal })),
  'SearchModal'
);
const MultiSourceApiHubModal = lazyWithRetry(
  () => import('./MultiSourceApiHubModal').then((m) => ({ default: m.MultiSourceApiHubModal })),
  'MultiSourceApiHubModal'
);
const OnboardingModal = lazyWithRetry(
  () => import('./OnboardingModal').then((m) => ({ default: m.OnboardingModal })),
  'OnboardingModal'
);
const KeyboardShortcutsModal = lazyWithRetry(
  () => import('./KeyboardShortcutsModal').then((m) => ({ default: m.KeyboardShortcutsModal })),
  'KeyboardShortcutsModal'
);
const UniversalMonographModal = lazyWithRetry(
  () => import('./UniversalMonographModal').then((m) => ({ default: m.UniversalMonographModal })),
  'UniversalMonographModal'
);
const CartographicColophonModal = lazyWithRetry(
  () => import('./CartographicColophonModal').then((m) => ({ default: m.CartographicColophonModal })),
  'CartographicColophonModal'
);
const WorkingPapersModal = lazyWithRetry(
  () => import('./WorkingPapersModal').then((m) => ({ default: m.WorkingPapersModal })),
  'WorkingPapersModal'
);
const AcademicExportModal = lazyWithRetry(
  () => import('./AcademicExportModal').then((m) => ({ default: m.AcademicExportModal })),
  'AcademicExportModal'
);
const MethodologyAuditModal = lazyWithRetry(
  () => import('./MethodologyAuditModal').then((m) => ({ default: m.MethodologyAuditModal })),
  'MethodologyAuditModal'
);
const AfcftaSimulatorModal = lazyWithRetry(
  () => import('./afcfta/AfcftaSimulatorModal').then((m) => ({ default: m.AfcftaSimulatorModal })),
  'AfcftaSimulatorModal'
);
const CitePublicationModal = lazyWithRetry(
  () => import('./CitePublicationModal').then((m) => ({ default: m.CitePublicationModal })),
  'CitePublicationModal'
);
const DoiVerificationModal = lazyWithRetry(
  () => import('./DoiVerificationModal').then((m) => ({ default: m.DoiVerificationModal })),
  'DoiVerificationModal'
);

export interface AtlasModalContainerProps {
  onSelectCountry: (entityId: string) => void;
  onSelectIndicator: (indicatorId: string) => void;
  onSelectTab: (tab: string) => void;
  onToggleTheme?: () => void;
}

const CitePublicationModalHost: React.FC<{
  payload: CitePublicationPayload | null;
  onClose: () => void;
}> = ({ payload, onClose }) => {
  const [resolvedReport, setResolvedReport] = useState<ResearchReport | AfriataReport | null>(
    payload?.report ?? null
  );

  useEffect(() => {
    if (payload?.report) {
      setResolvedReport(payload.report);
      return;
    }
    const targetId = payload?.reportId;
    if (!targetId) {
      setResolvedReport(null);
      return;
    }
    let cancelled = false;
    void import('../data/reportsDataLoader').then(async (m) => {
      const immediate = m.getAllReports()[targetId];
      if (immediate) {
        if (!cancelled) setResolvedReport(immediate);
        return;
      }
      await m.ensureReportLoaded(targetId);
      const loaded = m.getAllReports()[targetId] ?? null;
      if (!cancelled) setResolvedReport(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [payload?.report, payload?.reportId]);

  if (!resolvedReport) return null;
  return (
    <CitePublicationModal
      report={resolvedReport}
      isOpen={true}
      onClose={onClose}
    />
  );
};

export const AtlasModalContainer: React.FC<AtlasModalContainerProps> = ({
  onSelectCountry,
  onSelectIndicator,
  onSelectTab,
  onToggleTheme
}) => {
  const {
    activeModal,
    payload,
    closeModal,
    openAcademicExport,
    openMethodologyAudit
  } = useAtlasModalStore();

  if (!activeModal) return null;

  return (
    <Suspense fallback={null}>
      {activeModal === 'search' && (
        <SearchModal
          isOpen={true}
          onClose={() => closeModal('search')}
          onSelectCountry={onSelectCountry}
          onSelectIndicator={onSelectIndicator}
          onSelectTab={onSelectTab}
          onToggleTheme={onToggleTheme}
        />
      )}

      {activeModal === 'apiHub' && (
        <MultiSourceApiHubModal
          isOpen={true}
          onClose={() => closeModal('apiHub')}
          onSelectIndicator={onSelectIndicator}
        />
      )}

      {activeModal === 'onboarding' && (
        <OnboardingModal
          isOpen={true}
          onClose={() => closeModal('onboarding')}
          onNavigate={(targetTab: string) => {
            closeModal('onboarding');
            onSelectTab(targetTab);
          }}
        />
      )}

      {activeModal === 'shortcuts' && (
        <KeyboardShortcutsModal
          isOpen={true}
          onClose={() => closeModal('shortcuts')}
          onNavigateTab={(tab: string) => {
            closeModal('shortcuts');
            onSelectTab(tab);
          }}
          onToggleTheme={onToggleTheme || (() => {})}
        />
      )}

      {activeModal === 'monograph' && (
        <UniversalMonographModal
          isOpen={true}
          onClose={() => closeModal('monograph')}
          onNavigateTab={(tab: string) => {
            closeModal('monograph');
            onSelectTab(tab);
          }}
        />
      )}

      {activeModal === 'colophon' && (
        <CartographicColophonModal
          isOpen={true}
          onClose={() => closeModal('colophon')}
          onOpenCitationModal={() => openAcademicExport()}
          onOpenMethodologyAudit={() => openMethodologyAudit()}
        />
      )}

      {activeModal === 'workingPapers' && (
        <WorkingPapersModal
          isOpen={true}
          onClose={() => closeModal('workingPapers')}
          onOpenCitationModal={() => openAcademicExport()}
          onSelectReport={(reportId: string) => {
            closeModal('workingPapers');
            onSelectTab(reportId);
          }}
        />
      )}

      {activeModal === 'methodologyAudit' && (
        <MethodologyAuditModal
          isOpen={true}
          onClose={() => closeModal('methodologyAudit')}
          onOpenCitationModal={() => openAcademicExport()}
        />
      )}

      {activeModal === 'afcftaSimulator' && (
        <AfcftaSimulatorModal
          isOpen={true}
          onClose={() => closeModal('afcftaSimulator')}
          onSelectCountry={onSelectCountry}
        />
      )}

      {activeModal === 'academicExport' && (() => {
        const exportPayload = (payload as AcademicExportPayload | null);
        return (
          <AcademicExportModal
            isOpen={true}
            onClose={() => closeModal('academicExport')}
            title={exportPayload?.title || 'Africa Data Atlas & Cartographic Observatory'}
            sourceContext={
              exportPayload?.sourceContext ||
              'An interactive atlas of geography, indicators and historical trade flows'
            }
            citationMetadata={exportPayload?.citationMetadata}
            svgContainerId={exportPayload?.svgContainerId}
          />
        );
      })()}

      {activeModal === 'citePublication' && (
        <CitePublicationModalHost
          payload={payload as CitePublicationPayload | null}
          onClose={() => closeModal('citePublication')}
        />
      )}

      {activeModal === 'doiVerification' && (() => {
        const doiPayload = payload as DoiVerificationPayload | null;
        return (
          <DoiVerificationModal
            isOpen={true}
            onClose={() => closeModal('doiVerification')}
            initialReportId={doiPayload?.initialReportId}
          />
        );
      })()}
    </Suspense>
  );
};

export default AtlasModalContainer;
