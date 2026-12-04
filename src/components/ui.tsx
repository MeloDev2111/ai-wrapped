import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {display, fmt, INK, mono, PAPER, type Palette} from '../theme';
import {TokenField} from './TokenField';

/** 0→1 con resorte suave, empezando en `delay` frames. */
export const useIn = (delay = 0, damping = 200) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping, mass: 0.8}});
};

/** Entrada: sube, aparece y se enfoca. */
export const Rise: React.FC<{delay?: number; y?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  delay = 0,
  y = 48,
  children,
  style,
}) => {
  const p = useIn(delay);
  return (
    <div style={{transform: `translateY(${(1 - p) * y}px)`, opacity: p, filter: `blur(${(1 - p) * 10}px)`, ...style}}>{children}</div>
  );
};

/** Número que cuenta hacia arriba. */
export const CountUp: React.FC<{value: number; delay?: number; duration?: number; prefix?: string; suffix?: string}> = ({
  value,
  delay = 0,
  duration = 40,
  prefix = '',
  suffix = '',
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame - delay, [0, duration], [0, value], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <span style={{fontVariantNumeric: 'tabular-nums'}}>
      {prefix}
      {fmt(v)}
      {suffix}
    </span>
  );
};

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: 0.22}}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(frame / 2)} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Marca propia: corchetes con un cursor. */
export const Mark: React.FC<{color: string; size?: number}> = ({color, size = 64}) => {
  const frame = useCurrentFrame();
  const on = Math.floor(frame / 15) % 2 === 0;
  return (
    <div
      style={{
        fontFamily: mono,
        fontWeight: 700,
        fontSize: size * 0.62,
        color,
        display: 'flex',
        alignItems: 'center',
        gap: size * 0.06,
        letterSpacing: '-0.04em',
      }}
    >
      <span>[ai</span>
      <span style={{width: size * 0.32, height: size * 0.08, background: color, opacity: on ? 1 : 0, marginTop: size * 0.38}} />
      <span>]</span>
    </div>
  );
};

type SceneProps = {
  accent: string;
  palette: Palette;
  seed: number;
  fieldHeight?: number;
  fieldTop?: number;
  intensity?: number;
  year: number;
  children: React.ReactNode;
  footer?: boolean;
};

/** Marco común de cada historia: fondo, nube de tokens, grano y pie. */
export const Scene: React.FC<SceneProps> = ({accent, palette, seed, fieldHeight = 980, fieldTop = 0, intensity = 1, year, children, footer = true}) => {
  const fieldIn = useIn(0, 60);
  return (
    <AbsoluteFill style={{background: INK, color: PAPER, fontFamily: display, overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: fieldTop, left: 0, opacity: fieldIn, transform: `scale(${1.08 - fieldIn * 0.08})`}}>
        <TokenField
          palette={palette}
          width={1080}
          height={fieldHeight}
          seed={seed}
          intensity={intensity}
          style={{
            maskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 55%, transparent 100%)',
          }}
        />
      </div>
      <AbsoluteFill style={{padding: '0 84px'}}>{children}</AbsoluteFill>
      {footer && (
        <div style={{position: 'absolute', left: 84, right: 84, bottom: 70, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Mark color={accent} />
          <div style={{fontFamily: mono, fontWeight: 700, fontSize: 34, color: accent, letterSpacing: '0.02em'}}>AI WRAPPED/{year}</div>
        </div>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

export const Label: React.FC<{children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties}> = ({
  children,
  color = PAPER,
  size = 32,
  style,
}) => (
  <div style={{fontFamily: mono, fontWeight: 500, fontSize: size, color, opacity: 0.86, letterSpacing: '0.01em', ...style}}>{children}</div>
);

export const Big: React.FC<{children: React.ReactNode; color: string; size?: number; glow?: boolean; style?: React.CSSProperties}> = ({
  children,
  color,
  size = 140,
  glow = false,
  style,
}) => (
  <div
    style={{
      fontFamily: display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 0.95,
      letterSpacing: '-0.035em',
      color,
      textShadow: glow ? `0 0 40px ${color}88, 0 0 120px ${color}55` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);
