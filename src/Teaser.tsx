import React from 'react';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {linearTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {activeScenes} from './scenes/scenes';
import type {WrappedData} from './types';

// Teaser de ~15 s: los momentos más vistosos del Wrapped, con la primera canción.
// Sirve como vista previa (README, un post o un estado) sin mostrar el video completo.
const PICKS: Record<string, number> = {total: 75, projects: 90, topics: 84, catchphrase: 66, persona: 84, summary: 120};
const T = 10;

const teaserScenes = (d: WrappedData) => activeScenes(d).filter((s) => s.id in PICKS);
export const teaserFrames = (d: WrappedData) => {
  const s = teaserScenes(d);
  return s.reduce((n, x) => n + PICKS[x.id], 0) - T * (s.length - 1);
};

export const Teaser: React.FC<{d: WrappedData}> = ({d}) => {
  const frame = useCurrentFrame();
  const scenes = teaserScenes(d);
  const total = teaserFrames(d);
  const song = d.soundtrack?.[0];
  const volume = interpolate(frame, [0, 8, total - 45, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <TransitionSeries>
        {scenes.flatMap((s, i) => {
          const items = [
            <TransitionSeries.Sequence key={s.id} durationInFrames={PICKS[s.id]}>
              <s.C d={d} />
            </TransitionSeries.Sequence>,
          ];
          if (i < scenes.length - 1) items.push(<TransitionSeries.Transition key={`${s.id}-t`} presentation={fade()} timing={linearTiming({durationInFrames: T})} />);
          return items;
        })}
      </TransitionSeries>
      {song && <Audio src={staticFile(song.file)} trimBefore={Math.round(song.from * 30)} volume={volume} />}
    </AbsoluteFill>
  );
};
