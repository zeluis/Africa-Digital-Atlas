import type { KingdomDetailedRecord, Artifact3DRecord } from '../../data/preColonialKingdomsDetailed';
import { drawExtendedKingdomArtifactShape } from './kingdomArtifactShapes';

export type LightingPreset = 'studio' | 'gold_warm' | 'museum_dramatic' | 'midnight';

export interface KingdomArtifact3DRenderParams {
  selectedArtifact: Artifact3DRecord | null;
  kingdom: KingdomDetailedRecord;
  rotationX: number;
  rotationY: number;
  zoomScale: number;
  lightingPreset: LightingPreset;
  showWireframe: boolean;
  showParticleSparkles: boolean;
}

/**
 * Pure Canvas2D 3D projection and specular shader routine for pre-colonial
 * kingdom artifacts. Extracted verbatim from KingdomArtifact3DViewerModal.
 */
export function drawKingdomArtifact3DScene(
  canvas: HTMLCanvasElement,
  params: KingdomArtifact3DRenderParams
): void {
  const {
    selectedArtifact,
    kingdom,
    rotationX,
    rotationY,
    zoomScale,
    lightingPreset,
    showWireframe,
    showParticleSparkles,
  } = params;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(zoomScale, zoomScale);

    const radY = (rotationY * Math.PI) / 180;
    const radX = (rotationX * Math.PI) / 180;
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);
    const cosX = Math.cos(radX);
    const sinX = Math.sin(radX);

    // 1. Lighting & Ambient Atmosphere
    let lightColor = '#ffffff';

    if (lightingPreset === 'gold_warm') {
      lightColor = '#fbbf24';
    } else if (lightingPreset === 'museum_dramatic') {
      lightColor = '#fef08a';
    } else if (lightingPreset === 'midnight') {
      lightColor = '#38bdf8';
    }

    // Pedestal Shadow with dynamic perspective
    const shadowScale = 1.0 + (rotationX / 180) * 0.4;
    const shadowGrad = ctx.createRadialGradient(0, 160, 10, 0, 160, 200 * shadowScale);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.7)');
    shadowGrad.addColorStop(0.5, 'rgba(0,0,0,0.3)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 160, 190 * shadowScale, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D Circular Pedestal Plinth with bevel
    const plinthY = 145;
    const plinthRadius = 150;
    const plinthDepth = 20;

    // Extruded cylinder plinth
    for (let d = plinthDepth; d >= 0; d--) {
      ctx.fillStyle = d === 0 ? '#27272a' : '#18181b';
      ctx.beginPath();
      ctx.ellipse(0, plinthY + d, plinthRadius, plinthRadius * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#52525b';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Plinth Graticule Ring & Inscription
    ctx.strokeStyle = `${kingdom.color}60`;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(0, plinthY, plinthRadius - 15, (plinthRadius - 15) * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sparkle particles in 3D orbit
    if (showParticleSparkles) {
      const numSparkles = 12;
      const time = Date.now() * 0.002;
      for (let i = 0; i < numSparkles; i++) {
        const sAngle = (i / numSparkles) * Math.PI * 2 + time * 0.5;
        const sRadius = 130 + Math.sin(time + i) * 30;
        const sx = Math.cos(sAngle) * sRadius * cosY;
        const sy = (Math.sin(sAngle) * sRadius * 0.35 * cosX) - 20 + Math.cos(time * 2 + i) * 20;
        const sAlpha = 0.3 + 0.7 * Math.abs(Math.sin(time * 3 + i));

        ctx.fillStyle = `${lightColor}`;
        ctx.globalAlpha = sAlpha;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
    }

    // 2. ARTIFACT PROCEDURAL 3D GEOMETRY RENDERING
    if (!selectedArtifact) {
      // Fallback: Imperial Heritage Pedestal & Monolith
      ctx.save();
      ctx.transform(cosY, sinX * sinY, 0, cosX, 0, 0);

      // Monolithic Obelisk Pillar
      const monoGrad = ctx.createLinearGradient(-40, -140, 40, 140);
      monoGrad.addColorStop(0, '#3f3f46');
      monoGrad.addColorStop(0.5, '#18181b');
      monoGrad.addColorStop(1, '#09090b');
      ctx.fillStyle = monoGrad;
      ctx.strokeStyle = kingdom.color;
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(-45, 120);
      ctx.lineTo(-30, -110);
      ctx.lineTo(0, -140);
      ctx.lineTo(30, -110);
      ctx.lineTo(45, 120);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Imperial Gold Seal Medallion
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, -20, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = 'bold 12px serif';
      ctx.fillStyle = '#78350f';
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, -16);

      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(kingdom.name.toUpperCase(), 0, 40);

      ctx.font = '9px monospace';
      ctx.fillStyle = '#a1a1aa';
      ctx.fillText(`${kingdom.peakCentury} • ${kingdom.capital}`, 0, 60);

      ctx.restore();
      ctx.restore();
      return;
    }

    const artId = selectedArtifact.id.toLowerCase();

    // Multi-layer 3D transformation matrix
    ctx.save();
    ctx.transform(cosY, sinX * sinY, -sinX * sinY * 0.25, cosX, 0, 0);

    // Dynamic 3D depth extrusion multiplier
    const depthLayers = showWireframe ? 1 : 12;
    const depthStep = 2.2;

    // A. BENIN IDIA IVORY MASK
    if (artId.includes('idia')) {
      for (let d = depthLayers; d >= 0; d--) {
        const offset = d * depthStep;
        const ivoryGrad = ctx.createLinearGradient(-70, -110 + offset, 70, 110 + offset);
        if (d === 0) {
          ivoryGrad.addColorStop(0, '#fffdfa');
          ivoryGrad.addColorStop(0.3, '#fef3c7');
          ivoryGrad.addColorStop(0.7, '#fde68a');
          ivoryGrad.addColorStop(1, '#d97706');
        } else {
          ivoryGrad.addColorStop(0, '#b45309');
          ivoryGrad.addColorStop(1, '#78350f');
        }

        ctx.fillStyle = ivoryGrad;
        ctx.strokeStyle = showWireframe ? '#38bdf8' : d === 0 ? '#92400e' : '#451a03';
        ctx.lineWidth = d === 0 ? 2.5 : 1;

        // Face Oval
        ctx.beginPath();
        ctx.moveTo(0, -90 + offset);
        ctx.bezierCurveTo(68, -90 + offset, 62, 40 + offset, 32, 95 + offset);
        ctx.bezierCurveTo(16, 115 + offset, -16, 115 + offset, -32, 95 + offset);
        ctx.bezierCurveTo(-62, 40 + offset, -68, -90 + offset, 0, -90 + offset);
        ctx.closePath();
        if (!showWireframe) ctx.fill();
        ctx.stroke();
      }

      // Tiara of Portuguese Heads & Mudfish openwork
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-60, -90);
      for (let th = -50; th <= 50; th += 16) {
        ctx.lineTo(th - 4, -135);
        ctx.lineTo(th + 4, -135);
        ctx.lineTo(th + 8, -90);
      }
      ctx.closePath();
      if (!showWireframe) ctx.fill();
      ctx.stroke();

      // Eyes with Iron Pupil Inlays
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.ellipse(-24, -20, 12, 6, 0.1, 0, Math.PI * 2);
      ctx.ellipse(24, -20, 12, 6, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Forehead Scarification Marks
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-6, -55); ctx.lineTo(-6, -40);
      ctx.moveTo(6, -55); ctx.lineTo(6, -40);
      ctx.stroke();

      // Sculpted Nose and Lips
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -25); ctx.lineTo(-7, 25); ctx.lineTo(7, 25);
      ctx.stroke();

      ctx.fillStyle = '#ca8a04';
      ctx.beginPath();
      ctx.ellipse(0, 48, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Coral Beaded Collar Lattice
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let cy = 70; cy <= 110; cy += 10) {
        ctx.moveTo(-35, cy);
        ctx.lineTo(35, cy);
      }
      ctx.stroke();
    }

    // B. BENIN BRONZE COURT PLAQUE / EQUESTRIAN
    else if (artId.includes('bronze') || artId.includes('plaque')) {
      for (let d = depthLayers; d >= 0; d--) {
        const offset = d * depthStep;
        const bronzeGrad = ctx.createLinearGradient(-90, -115 + offset, 90, 115 + offset);
        if (d === 0) {
          bronzeGrad.addColorStop(0, '#92400e');
          bronzeGrad.addColorStop(0.3, '#b45309');
          bronzeGrad.addColorStop(0.7, '#78350f');
          bronzeGrad.addColorStop(1, '#451a03');
        } else {
          bronzeGrad.addColorStop(0, '#451a03');
          bronzeGrad.addColorStop(1, '#1c1917');
        }

        ctx.fillStyle = bronzeGrad;
        ctx.strokeStyle = showWireframe ? '#38bdf8' : d === 0 ? '#f59e0b' : '#292524';
        ctx.lineWidth = d === 0 ? 2.5 : 1;

        ctx.beginPath();
        ctx.roundRect(-90, -115 + offset, 180, 230, 10);
        if (!showWireframe) ctx.fill();
        ctx.stroke();
      }

      // Quatrefoil River Leaves in Corners
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      [[-60, -85], [60, -85], [-60, 85], [60, 85]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 12, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Oba Central Figure & High Coral Crown
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#991b1b';
      ctx.beginPath();
      ctx.rect(-24, -90, 48, 32);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(0, -45, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ceremonial Eben Fan Sword
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(15, 10);
      ctx.lineTo(50, -40);
      ctx.lineTo(60, -25);
      ctx.closePath();
      ctx.stroke();

      // High Relief Attendants
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-70, -20, 26, 75);
      ctx.fillRect(44, -20, 26, 75);
    }

    // C. ASHANTI GOLDEN STOOL (Sika Dwa Kofi)
    else if (artId.includes('golden-stool') || artId.includes('stool')) {
      for (let d = depthLayers; d >= 0; d--) {
        const offset = d * depthStep;
        const goldGrad = ctx.createLinearGradient(-90, -90 + offset, 90, 90 + offset);
        if (d === 0) {
          goldGrad.addColorStop(0, '#fef9c3');
          goldGrad.addColorStop(0.3, '#facc15');
          goldGrad.addColorStop(0.7, '#ca8a04');
          goldGrad.addColorStop(1, '#854d0e');
        } else {
          goldGrad.addColorStop(0, '#713f12');
          goldGrad.addColorStop(1, '#451a03');
        }

        ctx.fillStyle = goldGrad;
        ctx.strokeStyle = showWireframe ? '#38bdf8' : d === 0 ? '#854d0e' : '#451a03';
        ctx.lineWidth = d === 0 ? 2.5 : 1;

        // Stepped Base
        ctx.beginPath();
        ctx.roundRect(-80, 65 + offset, 160, 30, 8);
        ctx.roundRect(-65, 50 + offset, 130, 18, 6);
        if (!showWireframe) ctx.fill();
        ctx.stroke();

        // 5 Pillars
        ctx.beginPath();
        ctx.rect(-18, -30 + offset, 36, 85);
        ctx.rect(-55, -20 + offset, 14, 75);
        ctx.rect(41, -20 + offset, 14, 75);
        if (!showWireframe) ctx.fill();
        ctx.stroke();

        // Curved Crescent Seat
        ctx.beginPath();
        ctx.moveTo(-95, -75 + offset);
        ctx.quadraticCurveTo(0, -25 + offset, 95, -75 + offset);
        ctx.quadraticCurveTo(0, -45 + offset, -95, -75 + offset);
        ctx.closePath();
        if (!showWireframe) ctx.fill();
        ctx.stroke();
      }

      // Hanging Golden Bells
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#713f12';
      ctx.beginPath();
      ctx.arc(-40, 20, 12, 0, Math.PI * 2);
      ctx.arc(40, 20, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      drawExtendedKingdomArtifactShape(ctx, artId, depthLayers, depthStep, showWireframe);
    }

    ctx.restore();
    ctx.restore();
}
