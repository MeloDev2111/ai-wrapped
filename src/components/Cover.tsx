import React from 'react';
import {Img, staticFile} from 'remotion';
import {accents, display, INK} from '../theme';

const COLORS = [accents.coral, accents.lilac, accents.lime, accents.amber, accents.aqua, accents.pink];

/** Iniciales para la portada generada: "Song Workshop" → "SW", "Portfolio" → "Po". */
const initials = (name: string) => {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean);
  return words.length > 1 ? (words[0][0] + words[1][0]).toUpperCase() : (words[0] ?? '?').slice(0, 2).replace(/^./, (c) => c.toUpperCase());
};

/**
 * Portada de un proyecto. Con `src` (ruta dentro de public/, p. ej. covers/x.jpg) muestra la imagen real;
 * sin ella, una portada generada: bloque de color plano con las iniciales y una trama de puntos,
 * distinta del fondo de tokens para que no se confunda con él.
 */
export const Cover: React.FC<{name: string; src?: string; index: number; size: number; radius?: number; children?: React.ReactNode}> = ({
  name,
  src,
  index,
  size,
  radius = 8,
  children,
}) => {
  const color = COLORS[index % COLORS.length];
  return (
    <div style={{width: size, height: size, position: 'relative', borderRadius: radius, overflow: 'hidden', flexShrink: 0, background: color}}>
      {src ? (
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      ) : (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `radial-gradient(${INK}33 ${size * 0.018}px, transparent ${size * 0.02}px)`,
              backgroundSize: `${size / 9}px ${size / 9}px`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: size * 0.09,
              top: size * 0.04,
              fontFamily: display,
              fontWeight: 800,
              fontSize: size * 0.56,
              letterSpacing: '-0.06em',
              lineHeight: 1,
              color: INK,
            }}
          >
            {initials(name)}
          </div>
        </>
      )}
      {children}
    </div>
  );
};
