import React from 'react';
import {Composition, Folder} from 'remotion';
import data from '../data/wrapped.json';
import {Main, TRANSITION, totalFrames} from './Main';
import {activeScenes} from './scenes/scenes';
import {CARDS} from './cards';
import {Teaser, teaserFrames} from './Teaser';
import type {WrappedData} from './types';

const d = data as unknown as WrappedData;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="AIWrapped"
      component={Main}
      durationInFrames={totalFrames(d)}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{d}}
      calculateMetadata={({props}) => ({durationInFrames: totalFrames(props.d)})}
    />
    <Composition id="Teaser" component={Teaser} durationInFrames={teaserFrames(d)} fps={30} width={1080} height={1920} defaultProps={{d}} />
    {/* Cada historia por separado: sirve para exportar imágenes (stills) */}
    <Folder name="Historias">
      {activeScenes(d).map((s, i) => (
        <Composition
          key={s.id}
          id={`${String(i + 1).padStart(2, '0')}-${s.id}`}
          component={s.C}
          durationInFrames={s.frames + TRANSITION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{d}}
        />
      ))}
    </Folder>
    {/* Tarjetas 4:5 para compartir */}
    <Folder name="Tarjetas">
      {CARDS.map((c) => (
        <Composition key={c.id} id={c.id} component={c.C} durationInFrames={90} fps={30} width={1080} height={1350} defaultProps={{d}} />
      ))}
    </Folder>
  </>
);
