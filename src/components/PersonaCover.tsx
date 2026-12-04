import React from 'react';
import {useCurrentFrame} from 'remotion';
import {accents, display, INK, mono} from '../theme';
import {Mark} from './ui';

/**
 * Portada de la personalidad IA: un "disco" de color plano, para que se distinga del fondo
 * de tokens. Vinilo girando a la derecha, con la marca [ai_] en la etiqueta.
 */
export const PersonaCover: React.FC<{title: string; kicker: string; year: number; width: number; height: number; color?: string}> = ({
  title,
  kicker,
  year,
  width,
  height,
  color = accents.lime,
}) => {
  const frame = useCurrentFrame();
  const disc = Math.min(height * 0.95, width * 0.72);
  const pad = width * 0.065;
  return (
    <div style={{width, height, position: 'relative', borderRadius: 24, overflow: 'hidden', background: color, color: INK, boxShadow: '0 40px 120px #0009'}}>
      {/* vinilo */}
      <div
        style={{
          position: 'absolute',
          width: disc,
          height: disc,
          right: -disc * 0.38,
          top: -disc * 0.28,
          borderRadius: '50%',
          background: `repeating-radial-gradient(circle, ${INK} 0 ${disc * 0.006}px, #2a2826 ${disc * 0.006}px ${disc * 0.012}px)`,
          transform: `rotate(${frame * 1.2}deg)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* brillo del surco */}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'conic-gradient(from 20deg, transparent 0 12%, #ffffff22 16%, transparent 22% 62%, #ffffff18 66%, transparent 72%)'}} />
        <div
          style={{
            width: disc * 0.34,
            height: disc * 0.34,
            borderRadius: '50%',
            background: color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <Mark color={INK} size={disc * 0.12} />
        </div>
      </div>
      {/* textos */}
      <div style={{position: 'absolute', left: pad, top: pad * 0.8, fontFamily: mono, fontWeight: 700, fontSize: height * 0.044}}>{year}</div>
      <div
        style={{
          position: 'absolute',
          left: pad,
          right: pad,
          bottom: pad * 0.8,
          fontFamily: display,
          fontWeight: 800,
          fontSize: height * 0.15,
          lineHeight: 0.9,
          letterSpacing: '-0.045em',
        }}
      >
        <div style={{fontFamily: mono, fontWeight: 700, fontSize: height * 0.044, letterSpacing: 0, marginBottom: height * 0.03}}>{kicker}</div>
        {title}
      </div>
    </div>
  );
};
