import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Big, Grain, Label, Mark} from './components/ui';
import {TokenField} from './components/TokenField';
import {Cover} from './components/Cover';
import {strings} from './i18n';
import {childLine, modelName, topicName} from './scenes/scenes';
import {accents, display, fmt, fmtDate, INK, mono, PAPER, palettes, type Palette} from './theme';
import type {WrappedData} from './types';

// Tarjetas estáticas 1080×1350 (4:5) para mandar por grupos o publicar en el feed.

type P = {d: WrappedData};
const col: React.CSSProperties = {display: 'flex', flexDirection: 'column'};

const Card: React.FC<{accent: string; palette: Palette; seed: number; band?: number; children: React.ReactNode; year: number}> = ({accent, palette, seed, band = 420, children, year}) => (
  <AbsoluteFill style={{background: INK, color: PAPER, fontFamily: display, overflow: 'hidden'}}>
    <TokenField
      palette={palette}
      width={1080}
      height={band}
      seed={seed}
      style={{maskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent 100%)'}}
    />
    <AbsoluteFill style={{padding: '0 72px'}}>{children}</AbsoluteFill>
    <div style={{position: 'absolute', left: 72, right: 72, bottom: 56, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
      <Mark color={accent} size={52} />
      <div style={{fontFamily: mono, fontWeight: 700, fontSize: 28, color: accent}}>AI WRAPPED/{year}</div>
    </div>
    <Grain />
  </AbsoluteFill>
);

// 1 · Resumen general
export const CardOverview: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.coral;
  const i = d.insights;
  return (
    <Card accent={a} palette={palettes.prism} seed={61} band={300} year={d.year}>
      <div style={{...col, paddingTop: 210}}>
        <Label size={30} color={a}>
          {t.myYear(d.year)}
        </Label>
        <Big color={PAPER} size={112} glow style={{marginTop: 14}}>
          {i?.persona.title ?? 'AI Wrapped'}
        </Big>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 40, marginTop: 70}}>
          {([
            [t.topProjects, d.projects.map((p) => p.name)],
            [t.topTopics, (i?.topics ?? []).map(topicName)],
          ] as const).map(([k, list]) => (
            <div key={k}>
              <Label size={28}>{k}</Label>
              <div style={{...col, gap: 14, marginTop: 20}}>
                {list.map((x, j) => (
                  <div key={x} style={{display: 'flex', gap: 16, fontWeight: 600, fontSize: 40, color: a, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                    <span style={{width: 24, flexShrink: 0}}>{j + 1}</span>
                    <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{x}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 40, marginTop: 56}}>
          <div>
            <Label size={28}>{t.messagesTitle}</Label>
            <Big color={a} size={84} style={{marginTop: 10}}>
              {fmt(d.totals.prompts)}
            </Big>
          </div>
          <div>
            <Label size={28}>{t.catchphrase}</Label>
            <Big color={a} size={84} style={{marginTop: 10, fontFamily: mono, letterSpacing: '-0.06em'}}>
              {i?.catchphrase.display ?? '—'}
            </Big>
          </div>
        </div>
      </div>
    </Card>
  );
};

// 2 · Proyectos con sub-proyectos
export const CardProjects: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.lilac;
  return (
    <Card accent={a} palette={palettes.lilac} seed={21} band={240} year={d.year}>
      <div style={{...col, paddingTop: 150}}>
        <Big color={a} size={84}>
          {t.projectsTitle}
        </Big>
        <div style={{...col, gap: 22, marginTop: 44}}>
          {d.projects.map((p, i) => {
            const sub = childLine(d, p.children, 4);
            return (
              <div key={p.name} style={{display: 'flex', alignItems: 'center', gap: 28}}>
                <div style={{fontSize: 48, width: 36, fontWeight: 600, color: a}}>{i + 1}</div>
                <Cover name={p.name} src={d.covers?.[p.name]} index={i} size={120}>
                  {p.children.length > 1 && (
                    <div style={{position: 'absolute', right: 6, bottom: 6, background: INK, fontFamily: mono, fontWeight: 700, fontSize: 20, padding: '3px 8px', borderRadius: 5}}>
                      ×{p.children.length}
                    </div>
                  )}
                </Cover>
                <div style={{...col, minWidth: 0, gap: 2}}>
                  <div style={{fontWeight: 800, fontSize: 48, color: a, letterSpacing: '-0.02em'}}>{p.name}</div>
                  <div style={{fontSize: 28, opacity: 0.9}}>
                    {fmt(p.prompts)} {t.messages} · {p.source}
                  </div>
                  {sub && <div style={{fontFamily: mono, fontSize: 21, opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 4}}>{sub}</div>}
                </div>
              </div>
            );
          })}
        </div>
        {!!d.moreProjects?.length && (
          <div style={{marginTop: 28, paddingTop: 18, borderTop: `2px solid ${PAPER}22`}}>
            <Label size={24} color={a}>
              {t.alsoBuilt}
            </Label>
            <div style={{fontWeight: 700, fontSize: 34, marginTop: 8}}>{d.moreProjects.join(' · ')}</div>
          </div>
        )}
      </div>
    </Card>
  );
};

// 3 · En números
export const CardNumbers: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.lime;
  const c = d.claudeCode;
  const tiles: [string, string, string?][] = [
    [t.messagesTitle, fmt(d.totals.prompts)],
    [t.conversations, fmt(d.totals.conversations)],
    [t.activeDays, String(d.totals.activeDays)],
    [t.streak, `${d.streak.days} ${t.days}`],
    [t.peakHour, `${String(d.peakHour).padStart(2, '0')}:00`],
    [t.topDay, d.topDay ? fmtDate(d.topDay.date, t.locale) : '—'],
  ];
  if (c) {
    tiles.push([t.linesWritten, `+${fmt(c.linesAdded)}`], [t.tokens, `${(c.outputTokens / 1e6).toFixed(1)} M`]);
    tiles.push(d.show.cost ? [t.apiValue, `$${fmt(c.costUSD)}`] : [t.model, modelName(c.models[0]?.name)]);
  }
  if (d.marathon) tiles.push([t.longest, `${fmt(d.marathon.steps)} ${t.steps}`]);
  return (
    <Card accent={a} palette={palettes.lime} seed={29} band={240} year={d.year}>
      <div style={{...col, paddingTop: 170}}>
        <Big color={a} size={84}>
          {t.byNumbers}
        </Big>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', marginTop: 50, borderTop: `2px solid ${PAPER}33`}}>
          {tiles.slice(0, 10).map(([k, v], n) => (
            <div key={k} style={{padding: '22px 0', borderBottom: `2px solid ${PAPER}33`, paddingLeft: n % 2 ? 36 : 0, borderLeft: n % 2 ? `2px solid ${PAPER}33` : undefined}}>
              <Label size={24}>{k}</Label>
              <Big color={n < 2 ? a : PAPER} size={64} style={{marginTop: 8}}>
                {v}
              </Big>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// 4 · Personalidad
export const CardPersona: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.aqua;
  const i = d.insights;
  if (!i) return null;
  return (
    <Card accent={a} palette={palettes.aqua} seed={53} band={10} year={d.year}>
      <div style={{...col, paddingTop: 90}}>
        <div style={{width: 936, height: 560, borderRadius: 24, overflow: 'hidden', position: 'relative', background: '#000'}}>
          <TokenField palette={palettes.prism} width={936} height={560} seed={d.totals.prompts} cell={22} fade={0} intensity={1.4} />
          <div style={{position: 'absolute', inset: 0, ...col, justifyContent: 'flex-end', padding: 44, background: 'linear-gradient(transparent 30%, #000d)'}}>
            <Label size={28}>{t.personaKicker}</Label>
            <Big color={PAPER} size={100} style={{marginTop: 8}}>
              {i.persona.title}
            </Big>
          </div>
        </div>
        <div style={{fontSize: 36, lineHeight: 1.3, marginTop: 40}}>{i.persona.line}</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 34, columnGap: 36, marginTop: 44}}>
          {[
            [t.style, i.profile.style],
            [t.place, i.profile.place],
            [t.catchphrase, `${i.catchphrase.display} ×${d.claudeCode?.catchphrase?.count ?? ''}`],
            [t.mode, i.profile.mode],
          ].map(([k, v]) => (
            <div key={k}>
              <Label size={24}>{k}</Label>
              <Big color={a} size={44} style={{marginTop: 8}}>
                {v}
              </Big>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

export const CARDS = [
  {id: 'card-1-overview', C: CardOverview},
  {id: 'card-2-projects', C: CardProjects},
  {id: 'card-3-numbers', C: CardNumbers},
  {id: 'card-4-persona', C: CardPersona},
];
