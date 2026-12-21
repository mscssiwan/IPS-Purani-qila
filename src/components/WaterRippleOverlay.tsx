import React, { useEffect, useRef } from 'react';

interface WaterRippleOverlayProps {
  isLightSurface?: boolean;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  speed: number;
  alpha: number;
  lineWidth: number;
  delay: number;
}

const MAX_RIPPLES = 24;
const MOVE_MIN_DIST_SQ = 28 * 28;
const MOVE_THROTTLE_MS = 65;
const REST_INTERVAL_MS = 1800;

/**
 * Calm water-surface circular ripple overlay.
 * - Spawns 3 concentric rings on touch/click (pointerdown).
 * - Spawns a delicate trailing ring as the cursor moves.
 * - Gently pulses a soft calm ring while the cursor rests on the surface.
 * - Stops requestAnimationFrame completely when idle (0% background CPU).
 */
export const WaterRippleOverlay: React.FC<WaterRippleOverlayProps> = ({
  isLightSurface = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightRef = useRef(isLightSurface);

  useEffect(() => {
    lightRef.current = isLightSurface;
  }, [isLightSurface]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastFrameTime = 0;
    let lastMoveTime = 0;
    let lastMoveX = -999;
    let lastMoveY = -999;
    let restTimer = 0;
    let pointerActive = false;
    let pointerX = -999;
    let pointerY = -999;

    const ripples: Ripple[] = [];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 0.016;
      lastFrameTime = now;

      ctx.clearRect(0, 0, width, height);

      const isLight = lightRef.current;

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];

        if (rp.delay > 0) {
          rp.delay -= dt;
          continue;
        }

        const progress = rp.r / rp.maxR;
        // Water waves decelerate slightly as they expand
        const easeFactor = Math.max(0.32, 1 - progress * 0.68);
        rp.r += rp.speed * easeFactor * dt;

        if (rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }

        const fade = Math.pow(1 - rp.r / rp.maxR, 1.65);
        const alpha = rp.alpha * fade;
        if (alpha <= 0.008) continue;

        // Soft outer refraction ring (cool aqua-emerald tint)
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.lineWidth = rp.lineWidth * (1 + progress * 0.9);
        ctx.strokeStyle = isLight
          ? `rgba(15, 90, 70, ${alpha * 0.55})`
          : `rgba(176, 232, 224, ${alpha * 0.65})`;
        ctx.stroke();

        // Crisp inner specular crest (sunlight edge of water ring)
        if (rp.r > 4) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r - Math.max(1.2, rp.lineWidth * 0.9), 0, Math.PI * 2);
          ctx.lineWidth = Math.max(0.65, rp.lineWidth * 0.45);
          ctx.strokeStyle = isLight
            ? `rgba(212, 175, 55, ${alpha * 0.45})`
            : `rgba(255, 255, 255, ${alpha * 0.72})`;
          ctx.stroke();
        }
      }

      if (ripples.length > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
        lastFrameTime = 0;
      }
    };

    const wakeLoop = () => {
      if (!rafId && !document.hidden) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(draw);
      }
    };

    const pushRipple = (r: Ripple) => {
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push(r);
    };

    const spawnTouchSplash = (x: number, y: number) => {
      // Three concentric rings like a fingertip dipping into still water
      pushRipple({ x, y, r: 2, maxR: 118, speed: 155, alpha: 0.68, lineWidth: 2.0, delay: 0 });
      pushRipple({ x, y, r: 2, maxR: 88, speed: 122, alpha: 0.54, lineWidth: 1.5, delay: 0.1 });
      pushRipple({ x, y, r: 2, maxR: 58, speed: 92, alpha: 0.42, lineWidth: 1.15, delay: 0.21 });
      wakeLoop();
    };

    const spawnHoverRing = (x: number, y: number, soft = false) => {
      pushRipple({
        x,
        y,
        r: 2,
        maxR: soft ? 74 : 58,
        speed: soft ? 62 : 95,
        alpha: soft ? 0.34 : 0.42,
        lineWidth: soft ? 1.15 : 1.35,
        delay: 0,
      });
      wakeLoop();
    };

    const scheduleRestRipple = () => {
      if (restTimer) window.clearTimeout(restTimer);
      if (!pointerActive) return;
      restTimer = window.setTimeout(() => {
        if (pointerActive && !document.hidden && pointerX >= 0 && pointerY >= 0) {
          spawnHoverRing(pointerX, pointerY, true);
          scheduleRestRipple();
        }
      }, REST_INTERVAL_MS);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = e.pointerType === 'mouse';
      spawnTouchSplash(e.clientX, e.clientY);
      if (pointerActive) scheduleRestRipple();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = e.pointerType === 'mouse';

      const now = performance.now();
      const dx = e.clientX - lastMoveX;
      const dy = e.clientY - lastMoveY;
      if (now - lastMoveTime >= MOVE_THROTTLE_MS && dx * dx + dy * dy >= MOVE_MIN_DIST_SQ) {
        lastMoveTime = now;
        lastMoveX = e.clientX;
        lastMoveY = e.clientY;
        spawnHoverRing(e.clientX, e.clientY, false);
      }

      if (pointerActive) scheduleRestRipple();
    };

    const onPointerLeave = () => {
      pointerActive = false;
      if (restTimer) {
        window.clearTimeout(restTimer);
        restTimer = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && ripples.length > 0) {
        wakeLoop();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (restTimer) window.clearTimeout(restTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[80] pointer-events-none select-none"
      aria-hidden="true"
    />
  );
};
