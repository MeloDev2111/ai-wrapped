import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Big, CountUp, Label, Mark, Rise, Scene, useIn} from '../components/ui';
import {Cover} from '../components/Cover';
import {TokenField} from '../components/TokenField';
import {strings} from '../i18n';
import {accents, cap, fmt, fmtDate, INK, mono, monthName, PAPER, palettes} from '../theme';
import type {WrappedData} from '../types';

type P = {d: WrappedData};
const col: React.CSSProperties = {display: 'flex', flexDirection: 'column'};
const b = (s: React.ReactNode, c: string) => <b style={{color: c, fontWeight: 800}}>{s}</b>;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const topicName = (tp: string | {name: string}) => (typeof tp === 'string' ? tp : tp.name);
export const modelName = (m?: string) => cap((m ?? '').replace('claude-', '').replace(/-(\d+)-(\d+)$/, ' $1.$2'));

/** Sub-proyectos: "reactive-lab · mongodb-lab · +9 more" */
export const childLine = (d: WrappedData, children: {name: string}[], max = 3) => {
  const t = strings(d.lang);
  if (children.length <= 1) return '';
  const names = children.slice(0, max).map((c) => c.name);
  return names.join(' · ') + (children.length > max ? ` · ${t.more(children.length - max)}` : '');
};

// 1 · Intro ─────────────────────────────────────────────
export const Intro: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const a = accents.lime;
  return (
    <Scene accent={a} palette={palettes.prism} seed={3} fieldHeight={1920} intensity={1.25} year={d.year} footer={false}>
      <AbsoluteFill
        style={{...col, justifyContent: 'center', padding: '0 84px', background: `linear-gradient(to bottom, transparent 0%, ${INK}cc 45%, ${INK}cc 70%, transparent 100%)`}}
      >
        <Rise delay={8}>
          <Label size={36} color={a}>
            {t.introKicker}
          </Label>
        </Rise>
        <Rise delay={16}>
          <Big color={PAPER} size={190} style={{marginTop: 24}}>
            {t.introTitle}
          </Big>
        </Rise>
        <Rise delay={26}>
          <Big color={a} size={420} glow style={{marginTop: -10, letterSpacing: '-0.06em'}}>
            {d.year}
          </Big>
        </Rise>
        <Rise delay={44}>
          <div style={{fontSize: 46, lineHeight: 1.25, marginTop: 40, maxWidth: 820}}>{t.introSub(fmt(d.totals.prompts))}</div>
        </Rise>
        <div style={{position: 'absolute', bottom: 90, left: 84, opacity: interpolate(frame, [50, 70], [0, 1], clamp)}}>
          <Mark color={a} size={80} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

// 2 · Total ─────────────────────────────────────────────
export const Total: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.amber;
  const [p1, c, p2, dd, p3] = t.messagesSub(fmt(d.totals.conversations), String(d.totals.activeDays));
  return (
    <Scene accent={a} palette={palettes.amber} seed={11} fieldHeight={820} year={d.year}>
      <div style={{...col, justifyContent: 'center', alignItems: 'center', height: '100%', textAlign: 'center'}}>
        <Rise delay={6}>
          <Big color={a} size={72} style={{letterSpacing: '-0.02em'}}>
            {t.messagesTitle}
          </Big>
        </Rise>
        <Rise delay={12}>
          <Big color={a} size={300} glow style={{margin: '40px 0', letterSpacing: '-0.05em'}}>
            <CountUp value={d.totals.prompts} delay={12} duration={50} />
          </Big>
        </Rise>
        <Rise delay={40}>
          <div style={{fontSize: 46, lineHeight: 1.35, maxWidth: 860}}>
            {p1}
            {b(c, a)}
            {p2}
            {b(dd, a)}
            {p3}
          </div>
        </Rise>
        <Rise delay={52}>
          <Label style={{marginTop: 48}}>{d.sources.map((s) => `${s.label} ${fmt(s.prompts)}`).join('  ·  ')}</Label>
        </Rise>
      </div>
    </Scene>
  );
};

// 3 · Dos eras ─────────────────────────────────────────
export const Eras: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const ag = accents.lilac;
  const cc = accents.coral;
  const first = d.months[0]?.month ?? `${d.year}-01`;
  const months: {month: string; antigravity: number; claudeCode: number}[] = [];
  for (let m = Number(first.slice(5)); m <= 12; m++) {
    const key = `${d.year}-${String(m).padStart(2, '0')}`;
    months.push(d.months.find((x) => x.month === key) ?? {month: key, antigravity: 0, claudeCode: 0});
  }
  const max = Math.max(...months.map((m) => m.antigravity + m.claudeCode));
  const eras = d.insights?.eras ?? [];
  return (
    <Scene accent={ag} palette={palettes.lilac} seed={5} fieldHeight={700} year={d.year}>
      <div style={{...col, paddingTop: 300}}>
        <Rise delay={4}>
          <Big color={PAPER} size={100}>
            {t.erasTitle[0]}
            <br />
            <span style={{color: ag}}>{t.erasTitle[1]}</span>
          </Big>
        </Rise>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 14, height: 420, marginTop: 70}}>
          {months.map((m, i) => {
            const grow = interpolate(frame, [14 + i * 3, 40 + i * 3], [0, 1], clamp);
            const hA = (m.antigravity / max) * 380 * grow;
            const hC = (m.claudeCode / max) * 380 * grow;
            return (
              <div key={m.month} style={{flex: 1, ...col, alignItems: 'center', gap: 14}}>
                <div style={{...col, justifyContent: 'flex-end', height: 380, width: '100%'}}>
                  <div style={{height: hC, background: cc, borderRadius: '10px 10px 0 0'}} />
                  <div style={{height: hA, background: ag, borderRadius: hC ? 0 : '10px 10px 0 0'}} />
                </div>
                <div style={{fontFamily: mono, fontSize: 26, opacity: 0.7}}>{cap(monthName(m.month, t.locale).slice(0, 3))}</div>
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 28, marginTop: 70}}>
          {eras.map((e, i) => (
            <Rise key={e.name} delay={50 + i * 10} style={{flex: 1}}>
              <div style={{borderTop: `4px solid ${i === 0 ? ag : cc}`, paddingTop: 24}}>
                <Label size={26} color={i === 0 ? ag : cc}>
                  {e.tool} · {e.months}
                </Label>
                <div style={{fontWeight: 800, fontSize: 50, lineHeight: 1.02, margin: '14px 0', letterSpacing: '-0.02em'}}>{e.name}</div>
                <div style={{fontSize: 32, lineHeight: 1.3, opacity: 0.85}}>{e.line}</div>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </Scene>
  );
};

// 4 · Top proyectos, con sub-proyectos ────────────────────
export const Projects: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.coral;
  return (
    <Scene accent={a} palette={palettes.coral} seed={21} fieldHeight={480} year={d.year}>
      <div style={{...col, paddingTop: 290}}>
        <Rise delay={4}>
          <Big color={a} size={88} style={{textAlign: 'center'}}>
            {t.projectsTitle}
          </Big>
        </Rise>
        <div style={{...col, gap: 40, marginTop: 80}}>
          {d.projects.map((p, i) => {
            const size = 200 - i * 14;
            const sub = childLine(d, p.children);
            return (
              <Rise key={p.name} delay={14 + i * 7} y={70}>
                <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
                  <div style={{fontSize: 60, width: 46, fontWeight: 600, color: a}}>{i + 1}</div>
                  <Cover name={p.name} src={d.covers?.[p.name]} index={i} size={size}>
                    {p.children.length > 1 && (
                      <div
                        style={{position: 'absolute', right: 8, bottom: 8, background: INK, color: PAPER, fontFamily: mono, fontWeight: 700, fontSize: 24, padding: '4px 10px', borderRadius: 6}}
                      >
                        ×{p.children.length}
                      </div>
                    )}
                  </Cover>
                  <div style={{...col, minWidth: 0, gap: 4}}>
                    <div style={{fontWeight: 800, fontSize: 58, color: a, letterSpacing: '-0.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                      {p.name}
                    </div>
                    <div style={{fontSize: 32, opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                      {fmt(p.prompts)} {t.messages} · {p.source}
                    </div>
                    {sub && (
                      <div style={{fontFamily: mono, fontSize: 25, opacity: 0.6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 4}}>
                        {sub}
                      </div>
                    )}
                  </div>
                </div>
              </Rise>
            );
          })}
        </div>
        {!!d.moreProjects?.length && (
          <Rise delay={52}>
            <div style={{marginTop: 56, paddingTop: 28, borderTop: `2px solid ${PAPER}22`}}>
              <Label size={28} color={a}>
                {t.alsoBuilt}
              </Label>
              <div style={{fontWeight: 700, fontSize: 40, marginTop: 10}}>{d.moreProjects.join(' · ')}</div>
            </div>
          </Rise>
        )}
      </div>
    </Scene>
  );
};

// 5 · Top temas ───────────────────────────────────────
export const Topics: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const a = accents.lime;
  const topics = d.insights?.topics ?? [];
  return (
    <Scene accent={a} palette={palettes.lime} seed={8} fieldHeight={560} year={d.year}>
      <div style={{...col, paddingTop: 360, alignItems: 'center'}}>
        <Rise delay={4}>
          <Big color={a} size={88}>
            {t.topicsTitle}
          </Big>
        </Rise>
        <div style={{...col, width: 840, marginTop: 90}}>
          {topics.map((tp, i) => {
            const name = topicName(tp);
            const detail = typeof tp === 'string' ? '' : tp.detail;
            return (
              <div key={name}>
                <div style={{height: 2, background: PAPER, opacity: 0.7, transform: `scaleX(${interpolate(frame, [8 + i * 6, 30 + i * 6], [0, 1], clamp)})`, transformOrigin: 'left'}} />
                <Rise delay={16 + i * 7} y={30}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 44, height: 196}}>
                    <div style={{fontSize: 48, color: a, width: 40}}>{i + 1}</div>
                    <div style={{...col, gap: 12}}>
                      <div style={{fontWeight: 800, fontSize: name.length > 20 ? 64 : 76, color: a, letterSpacing: '-0.03em', lineHeight: 1}}>{name}</div>
                      {detail && <div style={{fontFamily: mono, fontSize: 26, opacity: 0.65}}>{detail}</div>}
                    </div>
                  </div>
                </Rise>
              </div>
            );
          })}
          <div style={{height: 2, background: PAPER, opacity: 0.7, transform: `scaleX(${interpolate(frame, [40, 62], [0, 1], clamp)})`, transformOrigin: 'left'}} />
        </div>
      </div>
    </Scene>
  );
};

// 6 · Hora pico ─────────────────────────────────────────
export const PeakHour: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const a = accents.aqua;
  const max = Math.max(...d.hours);
  return (
    <Scene accent={a} palette={palettes.aqua} seed={14} fieldHeight={760} year={d.year}>
      <div style={{...col, justifyContent: 'center', height: '100%'}}>
        <Rise delay={4}>
          <Label size={36} color={a}>
            {t.peakKicker}
          </Label>
        </Rise>
        <Rise delay={10}>
          <Big color={a} size={330} glow style={{letterSpacing: '-0.06em', margin: '10px 0 30px'}}>
            {String(d.peakHour).padStart(2, '0')}:00
          </Big>
        </Rise>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 240}}>
          {d.hours.map((h, i) => {
            const grow = interpolate(frame, [18 + i, 36 + i], [0, 1], clamp);
            const isPeak = i === d.peakHour;
            return <div key={i} style={{flex: 1, height: Math.max(6, (h / max) * 240 * grow), background: isPeak ? a : PAPER, opacity: isPeak ? 1 : 0.28, borderRadius: 6}} />;
          })}
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: mono, fontSize: 26, opacity: 0.6, marginTop: 16}}>
          {['00', '06', '12', '18', '23'].map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <Rise delay={44}>
          <div style={{fontSize: 48, lineHeight: 1.3, marginTop: 60, maxWidth: 880}}>
            {t.peakLine[0]}
            {b(t.peakLine[1], a)}
            {t.peakLine[2]}
          </div>
        </Rise>
      </div>
    </Scene>
  );
};

// 7 · Récords ─────────────────────────────────────────
export const Records: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.amber;
  const items = [
    [t.topDay, d.topDay ? fmtDate(d.topDay.date, t.locale) : '—', d.topDay ? `${fmt(d.topDay.prompts)} ${t.messages}` : ''],
    [t.streak, `${d.streak.days} ${t.days}`, d.streak.from ? `${fmtDate(d.streak.from, t.locale)} → ${fmtDate(d.streak.to!, t.locale)}` : ''],
    [t.peakMonth, d.peakMonth ? cap(monthName(d.peakMonth.month, t.locale)) : '—', d.peakMonth ? `${fmt(d.peakMonth.prompts)} ${t.messages}` : ''],
    [t.projectsTouched, String(d.totals.projects), t.acrossTools],
  ];
  return (
    <Scene accent={a} palette={palettes.amber} seed={31} fieldHeight={900} year={d.year}>
      <div style={{...col, paddingTop: 700}}>
        <Rise delay={2}>
          <Big color={PAPER} size={88} style={{marginBottom: 70}}>
            {t.recordsTitle}
          </Big>
        </Rise>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 70, columnGap: 40}}>
          {items.map(([k, v, s], i) => (
            <Rise key={k} delay={10 + i * 7}>
              <Label size={32} style={{marginBottom: 12}}>
                {k}
              </Label>
              <Big color={a} size={86}>
                {v}
              </Big>
              <div style={{fontSize: 32, opacity: 0.8, marginTop: 10}}>{s}</div>
            </Rise>
          ))}
        </div>
      </div>
    </Scene>
  );
};

// 8 · Frase del año ───────────────────────────────────
export const Catchphrase: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const a = accents.pink;
  const text = d.insights?.catchphrase.display ?? d.claudeCode?.catchphrase?.text ?? '';
  const typed = Math.floor(interpolate(frame, [14, 14 + text.length * 4], [0, text.length], clamp));
  const cursor = Math.floor(frame / 12) % 2 === 0;
  return (
    <Scene accent={a} palette={palettes.pink} seed={17} fieldHeight={700} year={d.year}>
      <div style={{...col, justifyContent: 'center', height: '100%'}}>
        <Rise delay={2}>
          <Label size={36} color={a}>
            {t.catchKicker}
          </Label>
        </Rise>
        <div style={{fontFamily: mono, fontWeight: 700, fontSize: 190, color: a, letterSpacing: '-0.05em', margin: '30px 0', whiteSpace: 'nowrap', textShadow: `0 0 60px ${a}66`}}>
          <span style={{opacity: 0.5}}>&gt;</span>
          {text.slice(0, typed)}
          <span style={{opacity: cursor ? 1 : 0}}>_</span>
        </div>
        <Rise delay={30}>
          <Big color={PAPER} size={130}>
            {d.claudeCode?.catchphrase?.count ?? 0} {t.times}
          </Big>
        </Rise>
        <Rise delay={42}>
          <div style={{fontSize: 48, lineHeight: 1.3, marginTop: 40, maxWidth: 860, opacity: 0.9}}>{d.insights?.catchphrase.line}</div>
        </Rise>
      </div>
    </Scene>
  );
};

// 10 · Lo construido ─────────────────────────────────
export const Built: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.lime;
  const c = d.claudeCode!;
  return (
    <Scene accent={a} palette={palettes.lime} seed={29} fieldHeight={760} year={d.year}>
      <div style={{...col, justifyContent: 'center', height: '100%'}}>
        <Rise delay={2}>
          <Label size={36} color={a}>
            {t.builtKicker}
          </Label>
        </Rise>
        <Rise delay={8}>
          <Big color={a} size={250} glow style={{letterSpacing: '-0.05em', margin: '20px 0 50px'}}>
            <CountUp value={c.linesAdded} delay={8} duration={50} prefix="+" />
          </Big>
        </Rise>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 56, columnGap: 40}}>
          {[
            [t.deleted, `−${fmt(c.linesRemoved)}`],
            [t.activeHours, `${fmt(c.activeHours)} h`],
            [t.tokens, `${(c.outputTokens / 1e6).toFixed(1)} M`],
            [t.model, modelName(c.models[0]?.name)],
          ].map(([k, v], i) => (
            <Rise key={k} delay={30 + i * 6}>
              <Label size={30}>{k}</Label>
              <Big color={PAPER} size={72} style={{marginTop: 10}}>
                {v}
              </Big>
            </Rise>
          ))}
        </div>
      </div>
    </Scene>
  );
};

// 11 · Maratón ───────────────────────────────────────
export const Marathon: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.coral;
  const m = d.marathon!;
  return (
    <Scene accent={a} palette={palettes.coral} seed={37} fieldHeight={820} year={d.year}>
      <div style={{...col, justifyContent: 'center', height: '100%'}}>
        <Rise delay={2}>
          <Label size={36} color={a}>
            {t.marathonKicker}
          </Label>
        </Rise>
        <Rise delay={8}>
          <Big color={a} size={280} glow style={{letterSpacing: '-0.05em', margin: '20px 0 0'}}>
            <CountUp value={m.steps} delay={8} duration={45} />
          </Big>
          <Big color={PAPER} size={96}>
            {t.agentSteps}
          </Big>
        </Rise>
        <Rise delay={36}>
          <div style={{marginTop: 70, padding: '36px 40px', background: '#ffffff0d', border: `2px solid ${a}55`, borderRadius: 28}}>
            <Label size={28}>
              {m.source} · {m.project} · {fmtDate(m.date, t.locale)}
            </Label>
            <div style={{fontWeight: 800, fontSize: 52, lineHeight: 1.08, marginTop: 14, letterSpacing: '-0.02em'}}>“{m.title}”</div>
            <div style={{fontSize: 34, marginTop: 16, opacity: 0.85}}>
              {t.marathonLine[0]}
              {b(m.prompts, a)}
              {t.marathonLine[1]}
            </div>
          </div>
        </Rise>
      </div>
    </Scene>
  );
};

// 12 · Costo ─────────────────────────────────────────
export const Cost: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.amber;
  const c = d.claudeCode!;
  const [l1, l2, l3] = t.costLine(c.models[0]?.share ?? 0);
  return (
    <Scene accent={a} palette={palettes.amber} seed={43} fieldHeight={760} year={d.year}>
      <div style={{...col, justifyContent: 'center', alignItems: 'center', height: '100%', textAlign: 'center'}}>
        <Rise delay={2}>
          <Big color={a} size={64}>
            {t.costTitle}
          </Big>
        </Rise>
        <Rise delay={10}>
          <Big color={a} size={340} glow style={{letterSpacing: '-0.05em', margin: '40px 0'}}>
            <CountUp value={c.costUSD} delay={10} duration={50} prefix="$" />
          </Big>
        </Rise>
        <Rise delay={44}>
          <div style={{fontSize: 46, lineHeight: 1.35, maxWidth: 860}}>
            {l1}
            {b(l2, a)}
            {l3}
          </div>
        </Rise>
        <Rise delay={54}>
          <Label size={26} style={{marginTop: 50, opacity: 0.6}}>
            {t.costNote}
          </Label>
        </Rise>
      </div>
    </Scene>
  );
};

// 13 · Personalidad ──────────────────────────────────
export const Persona: React.FC<P> = ({d}) => {
  const t = strings(d.lang);
  const a = accents.aqua;
  const i = d.insights!;
  const p = useIn(20, 14);
  return (
    <Scene accent={a} palette={palettes.prism} seed={53} fieldHeight={640} intensity={1.2} year={d.year}>
      <div style={{...col, paddingTop: 420}}>
        <Rise delay={2}>
          <Label size={36} color={a}>
            {t.personaKicker}
          </Label>
        </Rise>
        <div style={{transform: `scale(${0.85 + p * 0.15})`, opacity: Math.min(1, p * 1.4), transformOrigin: 'left center'}}>
          <Big color={PAPER} size={160} glow style={{marginTop: 24}}>
            {i.persona.title}
          </Big>
        </div>
        <Rise delay={34}>
          <div style={{fontSize: 46, lineHeight: 1.3, marginTop: 40, maxWidth: 880}}>{i.persona.line}</div>
        </Rise>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 60, columnGap: 40, marginTop: 110}}>
          {[
            [t.style, i.profile.style],
            [t.place, i.profile.place],
            [t.mode, i.profile.mode],
          ].map(([k, v], n) => (
            <Rise key={k} delay={46 + n * 7} style={n === 2 ? {gridColumn: '1 / 3'} : undefined}>
              <Label size={30}>{k}</Label>
              <Big color={a} size={64} style={{marginTop: 12}}>
                {v}
              </Big>
            </Rise>
          ))}
        </div>
      </div>
    </Scene>
  );
};

// 14 · Resumen ───────────────────────────────────────
export const Summary: React.FC<P> = ({d}) => {
  const frame = useCurrentFrame();
  const t = strings(d.lang);
  const a = accents.coral;
  const i = d.insights;
  const burst = interpolate(frame, [0, 40], [1.8, 1], {extrapolateRight: 'clamp'});
  return (
    <Scene accent={a} palette={palettes.prism} seed={61} fieldHeight={900} intensity={burst} year={d.year}>
      <div style={{...col, paddingTop: 120}}>
        <Rise delay={0}>
          <div style={{width: 640, height: 640, margin: '0 auto', borderRadius: 24, overflow: 'hidden', position: 'relative', background: '#000', boxShadow: '0 40px 120px #0009'}}>
            <TokenField palette={palettes.prism} width={640} height={640} seed={d.totals.prompts} cell={20} fade={0} intensity={1.4} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 40, background: 'linear-gradient(transparent 40%, #000c)'}}>
              <Label size={28}>{t.personaKicker}</Label>
              <Big color={PAPER} size={78} style={{marginTop: 8}}>
                {i?.persona.title}
              </Big>
            </div>
          </div>
        </Rise>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 40, marginTop: 90}}>
          {([
            [t.topProjects, d.projects.map((p) => p.name)],
            [t.topTopics, (i?.topics ?? []).map(topicName)],
          ] as const).map(([k, list], n) => (
            <Rise key={k} delay={14 + n * 6}>
              <Label size={32}>{k}</Label>
              <div style={{...col, gap: 12, marginTop: 22}}>
                {list.map((x, j) => (
                  <div key={x} style={{display: 'flex', gap: 18, fontWeight: 600, fontSize: 40, color: a, whiteSpace: 'nowrap', overflow: 'hidden'}}>
                    <span style={{width: 26, flexShrink: 0}}>{j + 1}</span>
                    <span style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{x}</span>
                  </div>
                ))}
              </div>
            </Rise>
          ))}
        </div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 40, marginTop: 70}}>
          <Rise delay={28}>
            <Label size={32}>{t.messagesTitle}</Label>
            <Big color={a} size={96} style={{marginTop: 14}}>
              {fmt(d.totals.prompts)}
            </Big>
          </Rise>
          <Rise delay={34}>
            <Label size={32}>{t.catchphrase}</Label>
            <Big color={a} size={96} style={{marginTop: 14, fontFamily: mono, letterSpacing: '-0.06em'}}>
              {i?.catchphrase.display}
            </Big>
          </Rise>
        </div>
      </div>
    </Scene>
  );
};

// ── Duración de cada historia ──
// Cada historia dura lo que toma leerla: entrada de la animación + palabras a ~5.5 por segundo (lectura rápida, como en redes)
// + un respiro por cada elemento visual (barras, filas) + una pausa al final.
const WORDS_PER_SEC = 5.5;
const words = (parts: (string | number | undefined | null)[]) =>
  parts.filter((x) => x !== undefined && x !== null && x !== '').join(' ').split(/\s+/).filter(Boolean).length;

type TextFn = (d: WrappedData) => {parts: (string | number | undefined | null)[]; items?: number; min?: number};

const TEXT: Record<string, TextFn> = {
  intro: (d) => {
    const t = strings(d.lang);
    return {parts: [t.introKicker, t.introTitle, d.year, t.introSub(fmt(d.totals.prompts))], min: 130};
  },
  total: (d) => {
    const t = strings(d.lang);
    return {parts: [t.messagesTitle, d.totals.prompts, ...t.messagesSub(fmt(d.totals.conversations), String(d.totals.activeDays)), ...d.sources.map((x) => `${x.label} ${x.prompts}`)]};
  },
  eras: (d) => {
    const t = strings(d.lang);
    return {parts: [...t.erasTitle, ...(d.insights?.eras ?? []).flatMap((e) => [e.tool, e.months, e.name, e.line])], items: d.months.length};
  },
  projects: (d) => ({
    parts: [strings(d.lang).projectsTitle, ...d.projects.flatMap((p) => [p.name, p.prompts, 'prompts', p.source, childLine(d, p.children)]), ...(d.moreProjects ?? [])],
    items: d.projects.length,
  }),
  topics: (d) => ({
    parts: [strings(d.lang).topicsTitle, ...(d.insights?.topics ?? []).flatMap((tp) => (typeof tp === 'string' ? [tp] : [tp.name, tp.detail]))],
    items: d.insights?.topics.length,
  }),
  'peak-hour': (d) => {
    const t = strings(d.lang);
    return {parts: [t.peakKicker, `${d.peakHour}:00`, ...t.peakLine], items: 4};
  },
  records: (d) => {
    const t = strings(d.lang);
    return {parts: [t.recordsTitle, t.topDay, d.topDay?.date, d.topDay?.prompts, t.messages, t.streak, d.streak.days, t.days, d.streak.from, d.streak.to, t.peakMonth, d.peakMonth?.month, d.peakMonth?.prompts, t.messages, t.projectsTouched, d.totals.projects, t.acrossTools], items: 4};
  },
  catchphrase: (d) => {
    const t = strings(d.lang);
    return {parts: [t.catchKicker, d.insights?.catchphrase.display, d.claudeCode?.catchphrase?.count, t.times, d.insights?.catchphrase.line]};
  },
  built: (d) => {
    const t = strings(d.lang);
    const c = d.claudeCode;
    return {parts: [t.builtKicker, c?.linesAdded, t.deleted, c?.linesRemoved, t.activeHours, c?.activeHours, t.tokens, c?.outputTokens, t.model, modelName(c?.models[0]?.name)], items: 4};
  },
  marathon: (d) => {
    const t = strings(d.lang);
    const m = d.marathon;
    return {parts: [t.marathonKicker, m?.steps, t.agentSteps, m?.source, m?.project, m?.date, m?.title, ...t.marathonLine, m?.prompts]};
  },
  cost: (d) => {
    const t = strings(d.lang);
    return {parts: [t.costTitle, d.claudeCode?.costUSD, ...t.costLine(0), t.costNote]};
  },
  persona: (d) => {
    const t = strings(d.lang);
    const i = d.insights;
    return {parts: [t.personaKicker, i?.persona.title, i?.persona.line, t.style, i?.profile.style, t.place, i?.profile.place, t.mode, i?.profile.mode]};
  },
  summary: (d) => ({
    parts: [d.insights?.persona.title, ...d.projects.map((p) => p.name), ...(d.insights?.topics ?? []).map(topicName), d.totals.prompts, d.insights?.catchphrase.display],
    items: 4,
    min: 255, // la última se queda un poco más: es la que se captura y comparte
  }),
};

export const sceneFrames = (d: WrappedData, id: string) => {
  const {parts, items = 0, min = 125} = TEXT[id](d);
  const entry = 40; // lo que tarda en terminar de entrar todo
  const read = (words(parts) / WORDS_PER_SEC) * 30;
  const hold = 20;
  return Math.round(Math.min(300, Math.max(min, entry + read + items * 5 + hold)));
};

export const SCENES = [
  {id: 'intro', C: Intro},
  {id: 'total', C: Total},
  {id: 'eras', C: Eras},
  {id: 'projects', C: Projects},
  {id: 'topics', C: Topics},
  {id: 'peak-hour', C: PeakHour},
  {id: 'records', C: Records},
  {id: 'catchphrase', C: Catchphrase},
  {id: 'built', C: Built},
  {id: 'marathon', C: Marathon},
  {id: 'cost', C: Cost},
  {id: 'persona', C: Persona},
  {id: 'summary', C: Summary},
] as const;

export const activeScenes = (d: WrappedData) =>
  SCENES.map((s) => ({...s, frames: sceneFrames(d, s.id)})).filter((s) => {
    if (s.id === 'cost') return d.show.cost && !!d.claudeCode;
    if (s.id === 'built') return !!d.claudeCode;
    if (s.id === 'marathon') return !!d.marathon;
    if (['topics', 'catchphrase', 'persona'].includes(s.id)) return !!d.insights;
    return true;
  });
