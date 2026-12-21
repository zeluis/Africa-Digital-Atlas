import type React from 'react';
import {
  HydrodynamicSeasonId,
  SEASONAL_HYDRO_METRICS,
  evaluateHydrodynamicVector,
  isLandLocation,
} from '../../services/oceanHydrodynamicsService';

// Virtual coordinate space with top headroom and edge-to-edge span
export const VIRTUAL_WIDTH = 1000;
export const VIRTUAL_HEIGHT = 700;
export const VIRTUAL_MIN_Y = -120;

export function getRandomOceanCoord(): [number, number] {
  for (let attempt = 0; attempt < 24; attempt++) {
    const rx = 10 + Math.random() * 980;
    const ry = -80 + Math.random() * 650;
    const lng = -105 + (rx / 1000) * 157;
    const lat = 58 - (ry / 580) * 96;
    if (!isLandLocation(lat, lng)) {
      return [rx, ry];
    }
  }
  return [440, 290]; // Mid-Atlantic safe coordinate fallback
}

export function getRandomWindCoord(): [number, number] {
  const r = Math.random();
  if (r < 0.28) {
    // Upstream Westerlies entry (North Atlantic western corridor)
    return [5 + Math.random() * 80, -100 + Math.random() * 260];
  } else if (r < 0.55) {
    // Upstream Trade Winds entry (Eastern Atlantic / Sahara / Africa)
    return [880 + Math.random() * 110, 160 + Math.random() * 340];
  }
  // Continuous distribution across entire visible canvas including Europe
  return [10 + Math.random() * 980, -110 + Math.random() * 680];
}

export interface OceanParticleSimulationRefs {
  activeSeasonRef: React.MutableRefObject<HydrodynamicSeasonId>;
  prevSeasonRef: React.MutableRefObject<HydrodynamicSeasonId>;
  transitionTimeRef: React.MutableRefObject<number>;
  showCurrentsRef: React.MutableRefObject<boolean>;
  showWindsRef: React.MutableRefObject<boolean>;
  speedMultRef: React.MutableRefObject<number>;
  densityRef: React.MutableRefObject<'low' | 'medium' | 'high'>;
  isPlayingRef: React.MutableRefObject<boolean>;
  themeRef: React.MutableRefObject<'dark' | 'light'>;
  animationStateRef: React.MutableRefObject<{
    isActive: boolean;
    prefersReducedMotion: boolean;
    isIntersecting: boolean;
    isDocumentHidden: boolean;
  }>;
}

export interface OceanParticleSimulationController {
  syncLoop: () => void;
  destroy: () => void;
}

export function startOceanParticleSimulation(
  canvas: HTMLCanvasElement,
  refs: OceanParticleSimulationRefs
): OceanParticleSimulationController | null {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  const {
    activeSeasonRef,
    prevSeasonRef,
    transitionTimeRef,
    showCurrentsRef,
    showWindsRef,
    speedMultRef,
    densityRef,
    isPlayingRef,
    themeRef,
    animationStateRef,
  } = refs;

  const maxParticles = 640;
  const particles = new Float32Array(maxParticles * 8);

  for (let i = 0; i < maxParticles; i++) {
    const idx = i * 8;
    const isWind = i >= maxParticles / 2;
    const [initX, initY] = isWind ? getRandomWindCoord() : getRandomOceanCoord();

    particles[idx] = initX;
    particles[idx + 1] = initY;
    const vec = evaluateHydrodynamicVector(
      particles[idx],
      particles[idx + 1],
      activeSeasonRef.current,
      showCurrentsRef.current,
      showWindsRef.current,
      isWind ? 'wind' : 'current'
    );
    particles[idx + 2] = vec.vx;
    particles[idx + 3] = vec.vy;
    particles[idx + 4] = Math.random() * 80;
    particles[idx + 5] = 55 + Math.random() * 65;
    particles[idx + 6] = vec.vx;
    particles[idx + 7] = vec.vy;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let animationFrameId = 0;

  const shouldRun = () => animationStateRef.current.isActive && isPlayingRef.current;

  const drawParticlesFrame = (advanceParticles: boolean) => {
    if (advanceParticles && transitionTimeRef.current < 1.0) {
      transitionTimeRef.current = Math.min(1.0, transitionTimeRef.current + 0.03);
    }

    ctx.clearRect(0, VIRTUAL_MIN_Y, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    const densityCount = densityRef.current === 'low' ? 360 : densityRef.current === 'high' ? 640 : 520;
    const halfCount = Math.floor(densityCount / 2);
    const curSeason = activeSeasonRef.current;
    const prevSeason = prevSeasonRef.current;
    const t = transitionTimeRef.current;
    // Calibrated baseline velocity multiplier: decreased overall speed while preserving quarterly differentials
    const globalSpeedFactor = SEASONAL_HYDRO_METRICS[curSeason].speedFactor * speedMultRef.current * 0.62;
    const isLightTheme = themeRef.current === 'light';

    for (let i = 0; i < densityCount; i++) {
      const idx = i * 8;
      const isWind = i >= halfCount;

      if (isWind && !showWindsRef.current) continue;
      if (!isWind && !showCurrentsRef.current) continue;

      const x = particles[idx];
      const y = particles[idx + 1];
      let vx = particles[idx + 2];
      let vy = particles[idx + 3];
      let age = particles[idx + 4];
      const maxAge = particles[idx + 5];

      const curVec = evaluateHydrodynamicVector(
        x,
        y,
        curSeason,
        showCurrentsRef.current,
        showWindsRef.current,
        isWind ? 'wind' : 'current'
      );

      let targetVx = curVec.vx;
      let targetVy = curVec.vy;
      let force = curVec.force;

      if (t < 1.0) {
        const prevVec = evaluateHydrodynamicVector(
          x,
          y,
          prevSeason,
          showCurrentsRef.current,
          showWindsRef.current,
          isWind ? 'wind' : 'current'
        );
        targetVx = prevVec.vx * (1 - t) + curVec.vx * t;
        targetVy = prevVec.vy * (1 - t) + curVec.vy * t;
        force = prevVec.force * (1 - t) + curVec.force * t;
      }

      vx += (targetVx - vx) * 0.14;
      vy += (targetVy - vy) * 0.14;

      const effectiveVx = vx * globalSpeedFactor;
      const effectiveVy = vy * globalSpeedFactor;

      const nextX = advanceParticles ? x + effectiveVx : x;
      const nextY = advanceParticles ? y + effectiveVy : y;

      if (advanceParticles) {
        age += 1;

        // Clean out-of-bounds respawn across the complete virtual canvas
        if (age >= maxAge || nextX < -15 || nextX > 1015 || nextY < -115 || nextY > 585) {
          const [spawnX, spawnY] = isWind ? getRandomWindCoord() : getRandomOceanCoord();
          particles[idx] = spawnX;
          particles[idx + 1] = spawnY;
          particles[idx + 2] = 0;
          particles[idx + 3] = 0;
          particles[idx + 4] = 0;
          particles[idx + 5] = 55 + Math.random() * 70;
          continue;
        }

        particles[idx] = nextX;
        particles[idx + 1] = nextY;
        particles[idx + 2] = vx;
        particles[idx + 3] = vy;
        particles[idx + 4] = age;
      } else {
        particles[idx + 2] = vx;
        particles[idx + 3] = vy;
      }

      const lifeRatio = age / maxAge;
      const baseAlpha = Math.sin(lifeRatio * Math.PI);
      const particleAlpha = baseAlpha * (0.55 + (i % 5) * 0.1);

      if (isWind) {
        const windAlpha = Math.max(0.22, particleAlpha * 0.95);
        const streakLen = 2.0 + force * 2.8;
        const prevX = nextX - effectiveVx * streakLen;
        const prevY = nextY - effectiveVy * streakLen;

        // Geographic coordinate of wind particle
        const partLat = 58 - (nextY / 580) * 96;
        const partLng = -105 + (nextX / 1000) * 157;
        // Northeast Trade winds entering and crossing the Sahara Desert (15°N to 34°N, -18°W to 35°E)
        const isSahara = partLat >= 15 && partLat <= 34 && partLng >= -18 && partLng <= 35;

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(nextX, nextY);

        if (isSahara) {
          // Very pale translucent desert tint for Saharan trade winds
          ctx.strokeStyle = isLightTheme
            ? `rgba(234, 179, 8, ${windAlpha * 0.35})`
            : `rgba(254, 240, 138, ${windAlpha * 0.30})`;
        } else {
          // PURE WHITE for all Trade Wind streamlines across the Atlantic (Zero blue color)
          ctx.strokeStyle = isLightTheme
            ? `rgba(255, 255, 255, ${windAlpha * 0.95})`
            : `rgba(255, 255, 255, ${windAlpha * 0.92})`;
        }
        ctx.lineWidth = 0.9 + force * 0.4;
        ctx.stroke();

        // Smooth directional white arrowhead drawn only when particles have clear forward velocity
        const speed = Math.hypot(effectiveVx, effectiveVy);
        if (speed > 0.08) {
          const ux = effectiveVx / speed;
          const uy = effectiveVy / speed;
          const perpX = -uy;
          const perpY = ux;

          const aLen = 3.6 + force * 0.8;
          const aWid = 2.2 + force * 0.4;

          const tipX = nextX + ux * 1.5;
          const tipY = nextY + uy * 1.5;
          const leftX = nextX - ux * aLen + perpX * aWid;
          const leftY = nextY - uy * aLen + perpY * aWid;
          const notchX = nextX - ux * (aLen * 0.4);
          const notchY = nextY - uy * (aLen * 0.4);
          const rightX = nextX - ux * aLen - perpX * aWid;
          const rightY = nextY - uy * aLen - perpY * aWid;

          ctx.beginPath();
          ctx.moveTo(tipX, tipY);
          ctx.lineTo(leftX, leftY);
          ctx.lineTo(notchX, notchY);
          ctx.lineTo(rightX, rightY);
          ctx.closePath();
          // Crisp Pure White Arrowhead (Zero Blue)
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1.0, windAlpha * 1.3)})`;
          ctx.fill();

          if (isLightTheme) {
            ctx.strokeStyle = `rgba(20, 20, 20, ${Math.min(0.7, windAlpha * 0.95)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      } else {
        // Cold and warm oceanic current particles (Smooth, continuous fluid streamlines)
        const nextLat = 58 - (nextY / 580) * 96;
        const isEquatorial = nextLat > -5 && nextLat < 12;
        const currentAlpha = Math.max(0.2, particleAlpha * 0.92);
        const streakLen = 2.6 + force * 2.8;

        const speed = Math.hypot(effectiveVx, effectiveVy) || 1;
        const perpX = -effectiveVy / speed;
        const perpY = effectiveVx / speed;

        // Gentle, slow, continuous long undulation (no multi-harmonics, no high-frequency vibration)
        const waveFreq = 0.07;
        const wavePhase = age * waveFreq + i * 0.45;
        const swiggleAmp = isEquatorial ? 0.35 : 0.95;
        const waveOffset = Math.sin(wavePhase) * swiggleAmp;

        const headX = nextX;
        const headY = nextY;
        const tailX = nextX - effectiveVx * streakLen;
        const tailY = nextY - effectiveVy * streakLen;

        // Smooth quadratic midpoint offset for a long, continuous, elegant fluid arc
        const midX = (headX + tailX) * 0.5 + perpX * waveOffset;
        const midY = (headY + tailY) * 0.5 + perpY * waveOffset;

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.quadraticCurveTo(midX, midY, headX, headY);

        if (isLightTheme) {
          // Cold swell currents: Vibrant turquoise cyan-blue swimming streams
          ctx.strokeStyle = isEquatorial
            ? `rgba(217, 119, 6, ${currentAlpha * 0.88})`
            : `rgba(6, 182, 212, ${currentAlpha * 0.95})`;
        } else {
          ctx.strokeStyle = isEquatorial
            ? `rgba(245, 158, 11, ${currentAlpha * 0.85})`
            : `rgba(34, 211, 238, ${currentAlpha * 0.96})`;
        }
        ctx.lineWidth = 1.05 + force * 0.4;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  };

  const render = () => {
    animationFrameId = 0;
    if (!shouldRun()) {
      return;
    }
    animationFrameId = requestAnimationFrame(render);
    drawParticlesFrame(true);
  };

  const syncLoop = () => {
    if (shouldRun()) {
      if (!animationFrameId) {
        animationFrameId = requestAnimationFrame(render);
      }
    } else {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (
        animationStateRef.current.prefersReducedMotion &&
        animationStateRef.current.isIntersecting &&
        !animationStateRef.current.isDocumentHidden &&
        isPlayingRef.current
      ) {
        drawParticlesFrame(false);
      }
    }
  };

  // Edge-to-edge stretch scaling without letterboxing gaps
  const resizeCanvas = () => {
    if (!canvas.parentElement) return;
    const containerW = canvas.parentElement.clientWidth;
    const containerH = canvas.parentElement.clientHeight;
    if (containerW === 0 || containerH === 0) return;

    const scaleX = containerW / VIRTUAL_WIDTH;
    const scaleY = containerH / VIRTUAL_HEIGHT;

    canvas.width = containerW * dpr;
    canvas.height = containerH * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    ctx.translate(0, 120 * scaleY);
    ctx.scale(scaleX, scaleY);
    syncLoop();
  };

  resizeCanvas();
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas.parentElement);
  }

  syncLoop();

  return {
    syncLoop,
    destroy: () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      resizeObserver?.disconnect();
    },
  };
}
