import type React from 'react';
import { getIsDarkTheme, subscribeDarkTheme } from '../../utils/a11y';
import {
  SEASONAL_HYDRO_METRICS,
  evaluateHydrodynamicVector,
  easeInOutCubic,
  HydrodynamicSeasonId,
} from '../../services/oceanHydrodynamicsService';

export interface AtlanticHydrodynamicsRefs {
  canvas: HTMLCanvasElement;
  currentViewBoxRef: React.MutableRefObject<{ x: number; y: number; w: number; h: number }>;
  hydroSeasonRef: React.MutableRefObject<HydrodynamicSeasonId>;
  prevHydroSeasonRef: React.MutableRefObject<HydrodynamicSeasonId>;
  transitionProgressRef: React.MutableRefObject<number>;
  showOceanCurrentsRef: React.MutableRefObject<boolean>;
  showTradeWindsRef: React.MutableRefObject<boolean>;
  animationStateRef: React.MutableRefObject<{
    isActive: boolean;
    prefersReducedMotion: boolean;
    isIntersecting: boolean;
    isDocumentHidden: boolean;
  }>;
  animFrameIdRef: React.MutableRefObject<number | null>;
  wakeFlowLoopRef: React.MutableRefObject<(() => void) | null>;
}

export function mountAtlanticHydrodynamicsEngine(refs: AtlanticHydrodynamicsRefs): () => void {
  const {
    canvas,
    currentViewBoxRef,
    hydroSeasonRef,
    prevHydroSeasonRef,
    transitionProgressRef,
    showOceanCurrentsRef,
    showTradeWindsRef,
    animationStateRef,
    animFrameIdRef,
    wakeFlowLoopRef,
  } = refs;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  const VIRTUAL_WIDTH = 1000;
  const VIRTUAL_HEIGHT = 580;
  const num = 640;
  const particles = new Float32Array(num * 6);

  for (let i = 0; i < num; i++) {
    const idx = i * 6;
    particles[idx] = Math.random() * VIRTUAL_WIDTH;
    particles[idx + 1] = Math.random() * VIRTUAL_HEIGHT;
    const vec = evaluateHydrodynamicVector(particles[idx], particles[idx + 1], hydroSeasonRef.current, true, showTradeWindsRef.current);
    particles[idx + 2] = vec.vx;
    particles[idx + 3] = vec.vy;
    particles[idx + 4] = Math.random() * 80;
    particles[idx + 5] = 75 + Math.random() * 85;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const applyCanvasViewBoxTransform = () => {
    const displayWidth = canvas.parentElement?.clientWidth || 0;
    const displayHeight = canvas.parentElement?.clientHeight || 0;
    if (displayWidth === 0 || displayHeight === 0) return;

    const vb = currentViewBoxRef.current;
    const scale = Math.min(displayWidth / vb.w, displayHeight / vb.h);
    const offsetX = (displayWidth - vb.w * scale) / 2 - vb.x * scale;
    const offsetY = (displayHeight - vb.h * scale) / 2 - vb.y * scale;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(offsetX * dpr, offsetY * dpr);
    ctx.scale(scale * dpr, scale * dpr);
  };

  const handleResize = () => {
    if (!canvas.parentElement) return;
    const displayWidth = canvas.parentElement.clientWidth;
    const displayHeight = canvas.parentElement.clientHeight;
    if (displayWidth === 0 || displayHeight === 0) return;

    canvas.width = displayWidth * dpr;
    canvas.height = displayHeight * dpr;

    applyCanvasViewBoxTransform();
    wakeFlowLoopRef.current?.();
  };

  handleResize();
  window.addEventListener('resize', handleResize);
  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas.parentElement);
  }

  const ALPHA_STEPS = 20;
  const makePaletteTable = (rgb: string, scale: number) =>
    Array.from({ length: ALPHA_STEPS + 1 }, (_, step) => {
      const a = Math.round(((step / ALPHA_STEPS) * scale) * 100) / 100;
      return `rgba(${rgb}, ${a})`;
    });
  const paletteCache = {
    dark: {
      warm: makePaletteTable('251, 191, 36', 0.92),
      cool: makePaletteTable('56, 189, 248', 0.92),
      wind: makePaletteTable('224, 242, 254', 0.8),
      ambient: makePaletteTable('148, 163, 184', 0.22)
    },
    light: {
      warm: makePaletteTable('194, 65, 12', 0.85),
      cool: makePaletteTable('2, 132, 199', 0.85),
      wind: makePaletteTable('71, 85, 105', 0.65),
      ambient: makePaletteTable('168, 162, 158', 0.3)
    }
  };

  let cachedIsDark = getIsDarkTheme();
  const unsubscribeTheme = subscribeDarkTheme(() => {
    cachedIsDark = getIsDarkTheme();
  });

  let lastTime = performance.now();

  const shouldAnimate = () =>
    showOceanCurrentsRef.current && animationStateRef.current.isActive;

  const drawHydroFrame = (dt: number, advanceParticles: boolean) => {
    if (advanceParticles && transitionProgressRef.current < 1.0) {
      transitionProgressRef.current = Math.min(1.0, transitionProgressRef.current + dt * 1.85);
    }
    const t = easeInOutCubic(transitionProgressRef.current);

    const prevM = SEASONAL_HYDRO_METRICS[prevHydroSeasonRef.current];
    const targetM = SEASONAL_HYDRO_METRICS[hydroSeasonRef.current];

    const curSpeed = (prevM.speedFactor * (1 - t) + targetM.speedFactor * t) * 0.95;
    const curWidth = prevM.trailScale * (1 - t) + targetM.trailScale * t;
    const curRatio = prevM.activeRatio * (1 - t) + targetM.activeRatio * t;
    const activeLimit = Math.floor(num * curRatio);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    applyCanvasViewBoxTransform();

    const activePalette = cachedIsDark ? paletteCache.dark : paletteCache.light;

    for (let i = 0; i < num; i++) {
      const idx = i * 6;
      const px = particles[idx];
      const py = particles[idx + 1];
      const age = particles[idx + 4];
      const maxAge = particles[idx + 5];

      const vec0 = evaluateHydrodynamicVector(px, py, prevHydroSeasonRef.current, true, showTradeWindsRef.current);
      const vec1 = evaluateHydrodynamicVector(px, py, hydroSeasonRef.current, true, showTradeWindsRef.current);

      const tvx = vec0.vx * (1 - t) + vec1.vx * t;
      const tvy = vec0.vy * (1 - t) + vec1.vy * t;
      const force = vec0.force * (1 - t) + vec1.force * t;
      const type = t > 0.5 ? vec1.type : vec0.type;
      const isWarm = t > 0.5 ? vec1.isWarm : vec0.isWarm;

      particles[idx + 2] = particles[idx + 2] * 0.88 + tvx * 0.12;
      particles[idx + 3] = particles[idx + 3] * 0.88 + tvy * 0.12;

      const stepScale = advanceParticles ? dt * 60 : 1;
      const nextX = px + particles[idx + 2] * curSpeed * stepScale;
      const nextY = py + particles[idx + 3] * curSpeed * stepScale;

      if (i < activeLimit) {
        const lifeAlpha = Math.sin((age / maxAge) * Math.PI);
        const alpha = Math.max(0, Math.min(1, lifeAlpha * 0.90));
        const alphaBin = Math.min(ALPHA_STEPS, Math.max(0, Math.round(alpha * ALPHA_STEPS)));

        if (type === 1) {
          ctx.strokeStyle = isWarm ? activePalette.warm[alphaBin] : activePalette.cool[alphaBin];
          ctx.lineWidth = Math.max(0.9, curWidth * 0.72 * (0.8 + force * 0.3));
        } else if (type === 2) {
          ctx.strokeStyle = activePalette.wind[alphaBin];
          ctx.lineWidth = Math.max(0.7, curWidth * 0.45 * (0.8 + force * 0.25));
        } else {
          ctx.strokeStyle = activePalette.ambient[alphaBin];
          ctx.lineWidth = 0.7;
        }

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nextX, nextY);
        ctx.stroke();
      }

      if (advanceParticles) {
        particles[idx] = nextX;
        particles[idx + 1] = nextY;
        particles[idx + 4] = age + 1;

        if (age >= maxAge || nextX < -10 || nextX > VIRTUAL_WIDTH + 10 || nextY < -10 || nextY > VIRTUAL_HEIGHT + 10) {
          particles[idx] = Math.random() * VIRTUAL_WIDTH;
          particles[idx + 1] = Math.random() * VIRTUAL_HEIGHT;
          particles[idx + 4] = 0;
          particles[idx + 5] = 70 + Math.random() * 80;
          const newVec = evaluateHydrodynamicVector(particles[idx], particles[idx + 1], hydroSeasonRef.current, true, showTradeWindsRef.current);
          particles[idx + 2] = newVec.vx;
          particles[idx + 3] = newVec.vy;
        }
      }
    }
  };

  const render = (now: number) => {
    animFrameIdRef.current = null;
    if (!shouldAnimate()) {
      if (!showOceanCurrentsRef.current) {
        ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
      }
      return;
    }
    animFrameIdRef.current = requestAnimationFrame(render);

    const dt = Math.min((now - lastTime) / 1000, 0.04);
    lastTime = now;
    drawHydroFrame(dt, true);
  };

  const syncLoop = () => {
    if (shouldAnimate()) {
      if (!animFrameIdRef.current) {
        lastTime = performance.now();
        animFrameIdRef.current = requestAnimationFrame(render);
      }
    } else {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
      if (!showOceanCurrentsRef.current) {
        ctx.clearRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
      } else if (
        animationStateRef.current.prefersReducedMotion &&
        animationStateRef.current.isIntersecting &&
        !animationStateRef.current.isDocumentHidden
      ) {
        drawHydroFrame(1 / 60, false);
      }
    }
  };

  wakeFlowLoopRef.current = syncLoop;
  syncLoop();

  return () => {
    wakeFlowLoopRef.current = null;
    window.removeEventListener('resize', handleResize);
    resizeObserver?.disconnect();
    unsubscribeTheme();
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }
  };
}
