import React, { useMemo } from 'react';

interface QrCodeGraphicProps {
  value: string;
  customUrl?: string;
  size?: number;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const QrCodeGraphic: React.FC<QrCodeGraphicProps> = ({
  value,
  customUrl,
  size = 180,
}) => {
  const grid = useMemo(() => {
    const dim = 21;
    const cells: boolean[][] = Array.from({ length: dim }, () =>
      Array.from({ length: dim }, () => false)
    );

    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          cells[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, dim - 7);
    drawFinder(dim - 7, 0);

    let seed = hashSeed(value || 'ips.siwan@sbi');
    for (let r = 0; r < dim; r += 1) {
      for (let c = 0; c < dim; c += 1) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= dim - 8;
        const inBottomLeft = r >= dim - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        cells[r][c] = (seed & 0xff) > 122;
      }
    }
    return cells;
  }, [value]);

  if (customUrl) {
    return (
      <img
        src={customUrl}
        alt="School UPI Payment QR Code"
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className="rounded-lg border border-slate-200 object-contain bg-white p-2"
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm inline-flex items-center justify-center"
    >
      <svg viewBox="0 0 21 21" className="w-full h-full" shapeRendering="crispEdges">
        <rect width="21" height="21" fill="#FFFFFF" />
        {grid.map((row, r) =>
          row.map((filled, c) =>
            filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#062C22" /> : null
          )
        )}
      </svg>
    </div>
  );
};
