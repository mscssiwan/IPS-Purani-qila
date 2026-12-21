import React, { useEffect, useRef } from 'react';

interface RealisticWavingFlagProps {
  className?: string;
}

/**
 * Real-time HTML5 Canvas cloth-wave Indian National Flag (Tiranga).
 * Transparent background, pinned to a brushed brass flagpole, with traveling
 * sine-wave ripple physics and derivative-based sunlight/shadow fold shading.
 */
export const RealisticWavingFlag: React.FC<RealisticWavingFlagProps> = ({
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const viewW = 320;
    const viewH = 225;
    canvas.width = viewW * dpr;
    canvas.height = viewH * dpr;
    ctx.scale(dpr, dpr);

    // Flag geometry inside canvas (room for wave amplitude & pole)
    const poleX = 20;
    const flagW = 246;
    const flagH = 164; // Exact 3:2 Indian flag proportion
    const flagBaseY = 26;

    // Pre-render crisp high-resolution flat Tiranga onto an offscreen canvas
    const offW = flagW * 2;
    const offH = flagH * 2;
    const off = document.createElement('canvas');
    off.width = offW;
    off.height = offH;
    const octx = off.getContext('2d');
    if (!octx) return;

    const bandH = offH / 3;

    // Saffron (#FF9933), Khadi White (#F7F6F1), India Green (#138808)
    octx.fillStyle = '#F78A1F';
    octx.fillRect(0, 0, offW, bandH);
    octx.fillStyle = '#F7F6F1';
    octx.fillRect(0, bandH, offW, bandH);
    octx.fillStyle = '#128807';
    octx.fillRect(0, bandH * 2, offW, bandH);

    // Subtle woven khadi cotton grain
    for (let y = 0; y < offH; y += 3) {
      octx.fillStyle = y % 6 === 0 ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.03)';
      octx.fillRect(0, y, offW, 1);
    }

    // Hoist cotton sleeve stitching on left edge
    octx.fillStyle = '#EFECE2';
    octx.fillRect(0, 0, 14, offH);
    octx.fillStyle = 'rgba(0,0,0,0.14)';
    octx.fillRect(13, 0, 1.5, offH);
    // Brass grommets
    [34, offH - 34].forEach((gy) => {
      octx.beginPath();
      octx.arc(7, gy, 5, 0, Math.PI * 2);
      octx.fillStyle = '#C8A13B';
      octx.fill();
      octx.beginPath();
      octx.arc(7, gy, 2.3, 0, Math.PI * 2);
      octx.fillStyle = '#07271E';
      octx.fill();
    });

    // Official Ashoka Chakra (exact 24 spokes, navy #000080)
    const cx = offW / 2 + 5;
    const cy = offH / 2;
    const outerR = bandH * 0.415;
    const innerR = outerR * 0.855;

    octx.strokeStyle = '#000080';
    octx.fillStyle = '#000080';
    octx.lineWidth = outerR - innerR;
    octx.beginPath();
    octx.arc(cx, cy, (outerR + innerR) / 2, 0, Math.PI * 2);
    octx.stroke();

    // Inner hub
    octx.beginPath();
    octx.arc(cx, cy, outerR * 0.165, 0, Math.PI * 2);
    octx.fill();

    // 24 spokes + subtle scalloped rim beads
    for (let i = 0; i < 24; i += 1) {
      const a = (i * Math.PI * 2) / 24;
      const aMid = a + Math.PI / 24;

      // Tapered spoke
      const x1 = cx + Math.cos(a) * outerR * 0.16;
      const y1 = cy + Math.sin(a) * outerR * 0.16;
      const xMid = cx + Math.cos(a) * innerR * 0.56;
      const yMid = cy + Math.sin(a) * innerR * 0.56;
      const x2 = cx + Math.cos(a) * innerR;
      const y2 = cy + Math.sin(a) * innerR;
      const px = -Math.sin(a) * (outerR * 0.036);
      const py = Math.cos(a) * (outerR * 0.036);

      octx.beginPath();
      octx.moveTo(x1, y1);
      octx.lineTo(xMid + px, yMid + py);
      octx.lineTo(x2, y2);
      octx.lineTo(xMid - px, yMid - py);
      octx.closePath();
      octx.fill();

      // Tiny inner circle bead between spokes
      octx.beginPath();
      octx.arc(
        cx + Math.cos(aMid) * innerR * 0.96,
        cy + Math.sin(aMid) * innerR * 0.96,
        outerR * 0.042,
        0,
        Math.PI * 2
      );
      octx.fill();
    }

    const slices = 44;
    const sliceW = flagW / slices;
    const offSliceW = offW / slices;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (document.hidden) {
        raf = 0;
        return;
      }
      const t = prefersReduced ? 0.6 : (now - startTime) * 0.0028;

      ctx.clearRect(0, 0, viewW, viewH);

      // Render waving vertical cloth slices
      for (let i = 0; i < slices; i += 1) {
        const u = i / slices; // 0 at pole -> 1 at free tip
        const amp = Math.pow(u, 1.15);

        // Two overlapping traveling waves for organic wind breeze
        const wave1 = Math.sin(u * 6.2 - t * 2.1);
        const wave2 = Math.sin(u * 11.4 - t * 3.0 + 0.9) * 0.32;
        const dy = (wave1 * 9.5 + wave2 * 4.5) * amp;

        // Wave slope for realistic light/shadow folds
        const slope =
          (Math.cos(u * 6.2 - t * 2.1) * 6.2 * 9.5 +
            Math.cos(u * 11.4 - t * 3.0 + 0.9) * 11.4 * 4.5 * 0.32) *
          amp;
        const shade = Math.max(-0.42, Math.min(0.32, slope * 0.0085));

        const dx = poleX + 3 + i * sliceW;
        // Slight height breathing near free edge
        const hScale = 1 - Math.abs(wave1) * 0.025 * amp;
        const drawH = flagH * hScale;
        const drawY = flagBaseY + dy + (flagH - drawH) * 0.5;

        ctx.drawImage(
          off,
          i * offSliceW,
          0,
          offSliceW + 0.6,
          offH,
          dx,
          drawY,
          sliceW + 0.85,
          drawH
        );

        // Apply realistic highlight/shadow fold pass over the strip
        if (shade > 0) {
          ctx.fillStyle = `rgba(255, 250, 232, ${shade * 0.62})`;
        } else {
          ctx.fillStyle = `rgba(6, 22, 17, ${Math.abs(shade) * 0.72})`;
        }
        ctx.fillRect(dx, drawY, sliceW + 0.85, drawH);
      }

      // Brushed antique brass flagpole (drawn crisp over hoist seam)
      const poleGrad = ctx.createLinearGradient(poleX - 3, 0, poleX + 4, 0);
      poleGrad.addColorStop(0, '#6E5211');
      poleGrad.addColorStop(0.38, '#F4DC8B');
      poleGrad.addColorStop(0.68, '#C89B3C');
      poleGrad.addColorStop(1, '#5A410B');
      ctx.fillStyle = poleGrad;
      ctx.fillRect(poleX - 2.5, 16, 6, viewH - 16);

      // Golden finial orb at top of flagpole
      const orbGrad = ctx.createRadialGradient(poleX - 1.5, 10, 1, poleX + 0.5, 12, 7);
      orbGrad.addColorStop(0, '#FFF2BE');
      orbGrad.addColorStop(0.55, '#D4AF37');
      orbGrad.addColorStop(1, '#6B4F0E');
      ctx.beginPath();
      ctx.arc(poleX + 0.5, 12, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();

      if (!prefersReduced) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibility = () => {
      if (!document.hidden && !prefersReduced && !raf) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`w-[170px] sm:w-[235px] lg:w-[295px] h-auto select-none pointer-events-none drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)] ${className}`}
      aria-label="Waving Indian National Flag"
      role="img"
    />
  );
};
