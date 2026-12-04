import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {mono, type Palette} from '../theme';

// "Nube de tokens": un campo fluido (metaballs) dibujado con glifos de texto
// sobre un resplandor difuso. Es la firma visual de Recompilado.

const RAMP = ' ·.:-=+*o#%@';

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
};

const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Props = {
  palette: Palette;
  width: number;
  height: number;
  seed?: number;
  cell?: number;
  speed?: number;
  /** 0–1: cuánto se apaga hacia abajo */
  fade?: number;
  intensity?: number;
  style?: React.CSSProperties;
};

export const TokenField: React.FC<Props> = ({palette, width, height, seed = 1, cell = 26, speed = 1, fade = 1, intensity = 1, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const glow = useRef<HTMLCanvasElement>(null);
  const glyphs = useRef<HTMLCanvasElement>(null);

  const blobs = useMemo(() => {
    const r = mulberry(seed * 7919);
    return Array.from({length: 6}, () => ({
      ax: 0.15 + r() * 0.7,
      ay: 0.15 + r() * 0.6,
      rx: 0.12 + r() * 0.25,
      ry: 0.08 + r() * 0.2,
      wx: 0.25 + r() * 0.5,
      wy: 0.2 + r() * 0.45,
      px: r() * 6.28,
      py: r() * 6.28,
      size: 0.012 + r() * 0.02,
    }));
  }, [seed]);

  const rgb = useMemo(() => palette.map(hexToRgb), [palette]);

  useLayoutEffect(() => {
    const t = (frame / fps) * speed;
    const cols = Math.ceil(width / cell);
    const rows = Math.ceil(height / cell);
    const aspect = height / width;
    const centers = blobs.map((b) => ({
      x: b.ax + Math.sin(t * b.wx + b.px) * b.rx,
      y: b.ay + Math.cos(t * b.wy + b.py) * b.ry,
      s: b.size,
    }));

    const g = glow.current!.getContext('2d')!;
    const c = glyphs.current!.getContext('2d')!;
    g.clearRect(0, 0, cols, rows);
    c.clearRect(0, 0, width, height);
    c.font = `500 ${cell * 0.92}px ${mono}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const img = g.createImageData(cols, rows);

    for (let j = 0; j < rows; j++) {
      const y0 = j / rows;
      const vFade = 1 - Math.pow(y0, 1.6) * fade;
      for (let i = 0; i < cols; i++) {
        const x0 = i / cols;
        // ligera distorsión para que el campo "respire"
        const x = x0 + 0.035 * Math.sin(y0 * 9 + t * 1.3);
        const y = y0 + 0.03 * Math.cos(x0 * 7 - t);
        let v = 0;
        for (const p of centers) {
          const dx = x - p.x;
          const dy = (y - p.y) * aspect * 0.55;
          v += p.s / (dx * dx + dy * dy + 0.002);
        }
        v = (1 - Math.exp(-v * 0.34 * intensity)) * vFade;
        if (v <= 0.02) continue;

        // color: 3 tonos a lo largo de la intensidad
        const k = Math.min(v, 1) * 2;
        const [a, b] = k < 1 ? [rgb[0], rgb[1]] : [rgb[1], rgb[2]];
        const f = k < 1 ? k : k - 1;
        const r = a[0] + (b[0] - a[0]) * f;
        const gg = a[1] + (b[1] - a[1]) * f;
        const bb = a[2] + (b[2] - a[2]) * f;

        const idx = (j * cols + i) * 4;
        img.data[idx] = r;
        img.data[idx + 1] = gg;
        img.data[idx + 2] = bb;
        img.data[idx + 3] = Math.min(255, v * 255);

        const ch = RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
        if (ch === ' ') continue;
        c.fillStyle = `rgba(${r | 0},${gg | 0},${bb | 0},${Math.min(1, 0.55 + v)})`;
        c.fillText(ch, i * cell + cell / 2, j * cell + cell / 2);
      }
    }
    g.putImageData(img, 0, 0);
  }, [frame, fps, speed, width, height, cell, blobs, rgb, fade, intensity]);

  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  return (
    <div style={{position: 'absolute', width, height, overflow: 'hidden', ...style}}>
      <canvas
        ref={glow}
        width={cols}
        height={rows}
        style={{position: 'absolute', inset: 0, width, height, filter: `blur(${cell * 1.8}px) saturate(1.5)`, opacity: 1}}
      />
      <canvas ref={glyphs} width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}} />
    </div>
  );
};
