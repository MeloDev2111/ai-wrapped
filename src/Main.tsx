import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {activeScenes} from './scenes/scenes';
import {strings} from './i18n';
import {display, INK, mono, PAPER} from './theme';
import type {WrappedData} from './types';

export const TRANSITION = 16;
const FPS = 30;

export const totalFrames = (d: WrappedData) => {
  const s = activeScenes(d);
  return s.reduce((n, x) => n + x.frames, 0) - TRANSITION * (s.length - 1);
};

/**
 * Canciones en fila: cada una suena de `from` a `to` (segundos de la canción) y la siguiente
 * entra al final de la anterior, encimándose OVERLAP. Así los cortes caen en el final de una
 * frase y no dependen de dónde termina cada historia. La última dura hasta el final del video.
 */
const OVERLAP = 0.3;
const songPlan = (d: WrappedData) => {
  const total = totalFrames(d);
  const songs = d.soundtrack ?? [];
  let at = 0;
  return songs
    .map((song, i) => {
      const last = i === songs.length - 1;
      const start = Math.round(at * FPS);
      const length = last || song.to === undefined ? total - start : Math.round((song.to - song.from) * FPS);
      at += (song.to ?? song.from) - song.from - OVERLAP;
      return {song, start, length: Math.min(length, total - start), fadeIn: i === 0 ? 8 : Math.round(OVERLAP * FPS), fadeOut: last ? 60 : Math.round((song.fadeOut ?? 0.5) * FPS)};
    })
    .filter((x) => x.length > 0);
};

const Track: React.FC<{src: string; trimSec: number; length: number; fadeIn: number; fadeOut: number}> = ({src, trimSec, length, fadeIn, fadeOut}) => {
  const frame = useCurrentFrame();
  const volume = interpolate(frame, [0, fadeIn, length - fadeOut, length], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <Audio src={staticFile(src)} trimBefore={Math.round(trimSec * FPS)} volume={volume} />;
};

/** Etiqueta "sonando ahora" al empezar cada canción. */
const NowPlaying: React.FC<{title: string; artist: string; label: string; cover?: string}> = ({title, artist, label, cover}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [22, 34, 84, 96], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const bars = [0, 1, 2].map((i) => 6 + Math.abs(Math.sin(frame / 4 + i * 1.7)) * 14);
  // pastilla de una sola línea, justo encima del pie, para no tapar contenido
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 84,
          bottom: 196,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          height: 46,
          padding: cover ? '0 22px 0 6px' : '0 22px 0 18px',
          background: PAPER,
          fontFamily: display,
          color: INK,
          borderRadius: 999,
          whiteSpace: 'nowrap',
          opacity: p,
          transform: `translateY(${(1 - p) * 16}px)`,
        }}
      >
        {cover && <Img src={staticFile(cover)} style={{width: 36, height: 36, borderRadius: 999, objectFit: 'cover'}} />}
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 3, height: 20}}>
          {bars.map((h, i) => (
            <div key={i} style={{width: 4, height: h, background: INK, borderRadius: 2}} />
          ))}
        </div>
        <span style={{fontFamily: mono, fontSize: 18, opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.06em'}}>{label}</span>
        <span style={{fontWeight: 800, fontSize: 24}}>
          {title} <span style={{fontWeight: 400, opacity: 0.7}}>· {artist}</span>
        </span>
      </div>
    </AbsoluteFill>
  );
};

export const Main: React.FC<{d: WrappedData}> = ({d}) => {
  const scenes = activeScenes(d);
  const t = strings(d.lang);
  return (
    <AbsoluteFill>
      <TransitionSeries>
        {scenes.flatMap((s, i) => {
          const items = [
            <TransitionSeries.Sequence key={s.id} durationInFrames={s.frames}>
              <s.C d={d} />
            </TransitionSeries.Sequence>,
          ];
          if (i < scenes.length - 1) {
            items.push(
              <TransitionSeries.Transition
                key={`${s.id}-t`}
                presentation={i % 2 === 0 ? slide({direction: 'from-bottom'}) : fade()}
                timing={i % 2 === 0 ? springTiming({config: {damping: 200}, durationInFrames: TRANSITION}) : linearTiming({durationInFrames: TRANSITION})}
              />,
            );
          }
          return items;
        })}
      </TransitionSeries>

      {songPlan(d).map(({song, start, length, fadeIn, fadeOut}) => (
        <React.Fragment key={song.file}>
          <Sequence from={start} durationInFrames={length} layout="none">
            <Track src={song.file} trimSec={song.from} length={length} fadeIn={fadeIn} fadeOut={fadeOut} />
          </Sequence>
          <Sequence from={start + 4} durationInFrames={120}>
            <NowPlaying title={song.title} artist={song.artist} cover={song.cover} label={t.nowPlaying} />
          </Sequence>
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
