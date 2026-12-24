import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { KingdomDetailedRecord, Artifact3DRecord } from '../../data/preColonialKingdomsDetailed';
import { AtlasDialog } from '../common/AtlasDialog';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { useAnimationActive } from '../../hooks/useAnimationActive';
import { canvasToPngBlob, downloadBlob } from '../../utils/exportUtils';
import { isImeComposingEvent, isFormOrEditableTarget } from '../../hooks/panZoomCore';
import { drawKingdomArtifact3DScene, type LightingPreset } from './kingdomArtifact3DRenderer';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { 
  RotateCw, 
  Sun, 
  Sparkles, 
  X, 
  Layers, 
  Award, 
  Scale, 
  Check, 
  Copy,
  Globe2,
  MapPin,
  Download,
  ShieldCheck,
  BookOpen
} from 'lucide-react';

interface KingdomArtifact3DViewerModalProps {
  kingdom: KingdomDetailedRecord;
  initialArtifactId?: string;
  onClose: () => void;
}

type CameraAnglePreset = 'front' | 'isometric' | 'profile' | 'top';

export const KingdomArtifact3DViewerModal: React.FC<KingdomArtifact3DViewerModalProps> = ({
  kingdom,
  initialArtifactId,
  onClose
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string, f?: string) => _er(`cartography.${k}`, f);
  const artifacts = kingdom.artifacts3D || [];
  const hasArtifacts = artifacts.length > 0;

  const [selectedArtifact, setSelectedArtifact] = useState<Artifact3DRecord | null>(
    artifacts.find(a => a.id === initialArtifactId) || artifacts[0] || null
  );

  const [rotationX, setRotationX] = useState<number>(12);
  const [rotationY, setRotationY] = useState<number>(25);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [lastMousePos, setLastMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [lightingPreset, setLightingPreset] = useState<LightingPreset>('museum_dramatic');
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [showParticleSparkles, setShowParticleSparkles] = useState<boolean>(true);
  const { copied: copiedCitation, copyToClipboard } = useCopyToClipboard({ resetMs: 2400 });
  const [activeTab, setActiveTab] = useState<'overview' | 'materiality' | 'provenance' | 'significance'>('overview');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const { isActive: isAutoRotationActive } = useAnimationActive(canvasRef, {
    enabled: isAutoRotating && !isDragging,
  });

  // Auto-rotation loop respecting reduced-motion preference, viewport intersection, and tab visibility
  useEffect(() => {
    if (!isAutoRotationActive) return;
    const interval = setInterval(() => {
      setRotationY(prev => (prev + 0.6) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotationActive]);

  // Pointer drag controls
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setIsAutoRotating(false);
    setLastMousePos({ x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {
      console.debug('[KingdomArtifact3DViewerModal] setPointerCapture skipped:', err);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMousePos.x;
    const deltaY = e.clientY - lastMousePos.y;
    setRotationY(prev => (prev + deltaX * 0.75) % 360);
    setRotationX(prev => Math.max(-65, Math.min(65, prev - deltaY * 0.75)));
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {
      console.debug('[KingdomArtifact3DViewerModal] releasePointerCapture skipped:', err);
    }
  };

  // Preset camera angle views
  const applyCameraPreset = (preset: CameraAnglePreset) => {
    setIsAutoRotating(false);
    if (preset === 'front') {
      setRotationX(0);
      setRotationY(0);
    } else if (preset === 'isometric') {
      setRotationX(20);
      setRotationY(35);
    } else if (preset === 'profile') {
      setRotationX(0);
      setRotationY(90);
    } else if (preset === 'top') {
      setRotationX(65);
      setRotationY(0);
    }
  };

  // High-Resolution PNG Export
  const handleExportPNG = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const pngBlob = await canvasToPngBlob(canvas);
      downloadBlob(`${selectedArtifact ? selectedArtifact.id : kingdom.id}-3d-artifact.png`, pngBlob);
    } catch {
      // Fallback if blob encoding fails in constrained contexts
    }
  };

  // Copy Chicago Style Citation
  const handleCopyCitation = () => {
    if (!selectedArtifact) return;
    const citation = `"${selectedArtifact.title} (${selectedArtifact.nativeTitle})." ${selectedArtifact.period}, ${selectedArtifact.provenance}. Currently curated at ${selectedArtifact.currentLocation}. Afriata Archival Database.`;
    void copyToClipboard(citation, 'citation', 'Copied artifact citation to clipboard');
  };

  // 3D Rendering Engine with true depth, specular lighting and material shaders
  const render3DScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawKingdomArtifact3DScene(canvas, {
      selectedArtifact,
      kingdom,
      rotationX,
      rotationY,
      zoomScale,
      lightingPreset,
      showWireframe,
      showParticleSparkles,
    });
  }, [
    selectedArtifact,
    rotationX,
    rotationY,
    zoomScale,
    lightingPreset,
    showWireframe,
    showParticleSparkles,
    kingdom
  ]);

  // Render on state/interaction updates rather than spinning an unconditional 60fps loop
  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(() => {
      render3DScene();
    });
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
  }, [render3DScene]);

  // Keyboard shortcut listener (Space toggles auto-rotation outside buttons/inputs; Esc handled by AtlasDialog)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isImeComposingEvent(e)) return;
      if (e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (isFormOrEditableTarget(target) || target?.closest('button, a')) return;
        e.preventDefault();
        setIsAutoRotating(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <AtlasDialog
      isOpen={true}
      onClose={onClose}
      label={`${kingdom.name} 360 degree artifact inspector`}
      overlayClassName="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-hidden text-left"
      className="relative w-full max-w-6xl h-[92vh] max-h-[900px] flex flex-col rounded-3xl bg-zinc-950 border border-zinc-800 shadow-2xl overflow-hidden text-zinc-100"
      motionProps={{
        initial: { scale: 0.95, y: 15 },
        animate: { scale: 1, y: 0 },
        exit: { scale: 0.95, y: 15 },
        transition: { type: 'spring', damping: 25, stiffness: 300 }
      }}
    >
        {/* 1. Header Toolbar */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-zinc-800/90 bg-zinc-900/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0 drop-shadow-sm" aria-hidden="true">
              <circle cx="8" cy="8" r="7" fill={kingdom.color} />
            </svg>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                  <span>{e('art3d_title')}</span>
                  <span className="text-2xs font-mono font-bold text-amber-400">
                    · {kingdom.name}
                  </span>
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                {selectedArtifact ? selectedArtifact.title : e('art3d_subtitle').replace('{capital}', kingdom.capital)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportPNG}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all text-xs font-mono flex items-center gap-1.5 border border-zinc-700 cursor-pointer shadow-xs"
              title={e('art3d_export_title')}
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">{e('art3d_export_png', 'Export PNG')}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-all cursor-pointer"
              title={e('art3d_close_title')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 2. Main Body (Split 3D Canvas & Dossier Panel) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* LEFT: 3D Interactive Viewport (7 cols) */}
          <div className="lg:col-span-7 relative h-full bg-gradient-to-b from-zinc-950 via-zinc-900/60 to-zinc-950 flex flex-col items-center justify-center select-none overflow-hidden">
            {/* 3D Canvas */}
            <canvas
              ref={canvasRef}
              width={720}
              height={560}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-full object-contain cursor-grab active:cursor-grabbing"
            />

            {/* Top Left Viewport HUD: Camera Presets */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-zinc-900/90 backdrop-blur-md border border-zinc-800 shadow-xl z-10">
              <span className="text-3xs font-mono text-zinc-400 font-bold px-2">{e('art3d_view_label', 'VIEW:')}</span>
              {(['front', 'isometric', 'profile', 'top'] as CameraAnglePreset[]).map(preset => (
                <button
                  type="button"
                  key={preset}
                  onClick={() => applyCameraPreset(preset)}
                  className="px-2.5 py-1 rounded-xl text-2xs font-mono font-bold uppercase transition-all bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white cursor-pointer"
                >
                  {e(`art3d_cam_${preset}`, preset)}
                </button>
              ))}
            </div>

            {/* Top Right Viewport HUD: Lighting Presets */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 p-1.5 rounded-2xl bg-zinc-900/90 backdrop-blur-md border border-zinc-800 shadow-xl z-10">
              <Sun className="w-3.5 h-3.5 text-amber-400 ml-1.5" />
              {(['museum_dramatic', 'studio', 'gold_warm', 'midnight'] as LightingPreset[]).map(l => (
                <button
                  type="button"
                  key={l}
                  onClick={() => setLightingPreset(l)}
                  className={`px-2 py-1 rounded-xl text-3xs font-mono font-bold uppercase transition-all cursor-pointer ${
                    lightingPreset === l
                      ? 'bg-amber-500 text-zinc-950 shadow-md'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  {e(`art3d_light_${l}`, l === 'museum_dramatic' ? 'Spotlight' : l === 'gold_warm' ? 'Gold' : l === 'midnight' ? 'Night' : 'Studio')}
                </button>
              ))}
            </div>

            {/* Bottom Viewport Floating Controls Bar */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 p-3 rounded-2xl bg-zinc-900/90 backdrop-blur-md border border-zinc-800 shadow-xl z-10">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAutoRotating(prev => !prev)}
                  className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isAutoRotating
                      ? 'bg-amber-500 text-zinc-950 font-black shadow-md'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  }`}
                  title={e('art3d_rotate_title')}
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isAutoRotating ? 'motion-safe:animate-spin-slow' : ''}`} />
                  <span>{isAutoRotating ? e('art3d_auto', 'Auto 360°') : e('art3d_manual', 'Manual')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowWireframe(prev => !prev)}
                  className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    showWireframe
                      ? 'bg-sky-500 text-zinc-950 shadow-md'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  }`}
                  title={e('art3d_wireframe_title')}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{e('art3d_wireframe', 'Wireframe')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowParticleSparkles(prev => !prev)}
                  className={`p-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    showParticleSparkles
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                  title={e('art3d_particles_title')}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Zoom Scale Controller */}
              <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                <span>{e('art3d_scale', 'Scale:')}</span>
                <input
                  type="range"
                  min="0.6"
                  max="1.8"
                  step="0.05"
                  value={zoomScale}
                  onChange={(e) => setZoomScale(parseFloat(e.target.value))}
                  className="w-24 accent-amber-500 cursor-pointer"
                />
                <span className="w-8 text-right text-zinc-200">{zoomScale.toFixed(2)}x</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Artifact Catalog & Scholarly Dossier (5 cols) */}
          <div className="lg:col-span-5 h-full bg-zinc-900/40 border-t lg:border-t-0 lg:border-l border-zinc-800 flex flex-col overflow-hidden text-left">
            {/* Artifact Filmstrip Selector */}
            {hasArtifacts && (
              <div className="p-3 border-b border-zinc-800 bg-zinc-950/60">
                <span className="text-3xs font-mono uppercase font-bold text-zinc-400 tracking-wider block mb-2">
                  {e('art3d_select_artifact')}
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                  {artifacts.map(art => {
                    const isSelected = selectedArtifact?.id === art.id;
                    return (
                      <button
                        type="button"
                        key={art.id}
                        onClick={() => setSelectedArtifact(art)}
                        className={`shrink-0 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 text-amber-200 shadow-md'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        <p className="text-xs font-bold whitespace-nowrap">{art.nativeTitle || art.title}</p>
                        <p className="text-3xs font-mono text-zinc-500">{art.material.replace('_', ' ')}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dossier Tabs */}
            <div className="flex items-center gap-1 p-2 border-b border-zinc-800 bg-zinc-900/80">
              {([
                { id: 'overview', label: tOr('slave_trade.sec_overview_short', 'Overview'), icon: BookOpen },
                { id: 'materiality', label: e('art3d_tab_materiality', 'Materiality'), icon: Scale },
                { id: 'provenance', label: e('art3d_tab_provenance', 'Provenance'), icon: ShieldCheck },
                { id: 'significance', label: e('art3d_tab_significance', 'Significance'), icon: Award }
              ] as const).map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-zinc-800 text-amber-400 shadow-sm border border-zinc-700'
                        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Scrollable Dossier Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin text-zinc-200">
              {selectedArtifact ? (
                <>
                  {/* TAB 1: OVERVIEW */}
                  {activeTab === 'overview' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <div className="space-y-1">
                        <span className="text-3xs font-mono uppercase font-bold text-amber-500">
                          {selectedArtifact.period}
                        </span>
                        <h3 className="text-lg font-black text-white">
                          {selectedArtifact.title}
                        </h3>
                        <p className="text-xs font-serif italic text-zinc-400">
                          {e('art3d_native_name')} {selectedArtifact.nativeTitle}
                        </p>
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {selectedArtifact.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800">
                          <span className="text-3xs font-mono uppercase text-zinc-500 block">{e('art3d_material_medium')}</span>
                          <strong className="text-amber-400 font-bold capitalize">
                            {selectedArtifact.material.replace('_', ' ')}
                          </strong>
                        </div>
                        <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800">
                          <span className="text-3xs font-mono uppercase text-zinc-500 block">{e('art3d_dimensions')}</span>
                          <strong className="text-zinc-200 font-bold text-2xs">
                            {selectedArtifact.dimensions}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: MATERIALITY */}
                  {activeTab === 'materiality' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <h4 className="text-xs font-mono uppercase font-bold text-amber-500">
                        {e('art3d_metallurgical')}
                      </h4>
                      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {selectedArtifact.materialDetails}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <span className="text-3xs font-mono uppercase text-zinc-500">{e('art3d_shader_param')}</span>
                        <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900 border border-zinc-800 font-mono text-xs">
                          <span className="text-zinc-400">{e('art3d_surface_shader')}</span>
                          <span className="text-amber-400 font-bold uppercase">{selectedArtifact.shaderType}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PROVENANCE */}
                  {activeTab === 'provenance' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold">
                          <MapPin className="w-4 h-4" />
                          <span>{e('art3d_orig_provenance')}</span>
                        </div>
                        <p className="text-xs text-zinc-300">
                          {selectedArtifact.provenance}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-bold">
                          <Globe2 className="w-4 h-4" />
                          <span>{e('art3d_current_custody')}</span>
                        </div>
                        <p className="text-xs text-zinc-300">
                          {selectedArtifact.currentLocation}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: SIGNIFICANCE */}
                  {activeTab === 'significance' && (
                    <div className="space-y-4 animate-in fade-in duration-150">
                      <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-2">
                        <h4 className="text-xs font-mono uppercase font-bold text-amber-500">
                          {e('art3d_cosmological')}
                        </h4>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {selectedArtifact.historicalSignificance}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Scholarly Citation Box */}
                  <div className="pt-3 border-t border-zinc-800">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-3xs font-mono uppercase font-bold text-zinc-400">
                        {e('art3d_chicago_label')}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyCitation}
                        className="flex items-center gap-1 text-2xs font-mono text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        {copiedCitation ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCitation ? tOr('slave_trade.qb_copied', 'Copied') : tOr('slave_trade.qb_copy', 'Copy')}</span>
                      </button>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-950 border border-zinc-800/80 font-serif text-2xs text-zinc-400 leading-relaxed italic">
                      "{selectedArtifact.title} ({selectedArtifact.nativeTitle})." {selectedArtifact.period}, {selectedArtifact.provenance}. {selectedArtifact.currentLocation}.
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3 text-center">
                  <Award className="w-8 h-8 text-amber-400 mx-auto" />
                  <h4 className="text-sm font-bold text-white">{e('art3d_empty_title')}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {e('art3d_empty_body')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
    </AtlasDialog>
  );
};

export default KingdomArtifact3DViewerModal;

