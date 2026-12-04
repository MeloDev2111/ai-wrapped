#!/usr/bin/env node
// Recompilado — extractor local.
// Lee el historial de Antigravity y Claude Code en ESTE equipo y genera:
//   data/wrapped.json   → solo números y nombres de proyecto (lo que se comparte)
//   .private/digest.md  → títulos y primeros mensajes, SOLO para que Claude escriba
//                         los textos personalizados. Nunca se comparte.
// Uso: node extractor/extract.mjs [--year 2026] [--out data/wrapped.json]

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const YEAR = Number(args.year ?? new Date().getFullYear());
const OUT = path.resolve(args.out ?? 'data/wrapped.json');
const PRIVATE_DIR = path.resolve('.private');
const HOME = os.homedir();

const inYear = (d) => d && d.getFullYear() === YEAR;
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const monthKey = (d) => dayKey(d).slice(0, 7);
const inc = (obj, k, n = 1) => (obj[k] = (obj[k] ?? 0) + n);
const top = (obj, n) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
const clip = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s).replace(/\s+/g, ' ').trim();

// Acumuladores compartidos
const hours = Array(24).fill(0);
const weekdays = Array(7).fill(0); // 0 = lunes
const days = {};
const months = {};
const projects = {}; // ruta normalizada → {prompts, sources:Set}
const addProject = (p, source, n) => {
  const key = normPath(p);
  // la clave va en minúsculas para agrupar; "orig" conserva las mayúsculas para mostrarla
  projects[key] ??= {prompts: 0, sources: new Set(), orig: decodeURIComponent(String(p)).split(/[\\/]/).filter(Boolean).join('/')};
  projects[key].prompts += n;
  projects[key].sources.add(source);
};
const normPath = (p) => decodeURIComponent(String(p)).replace(/^file:\/+/, '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
const digest = [];
let firstDate = null;
let lastDate = null;

const touch = (d, source, n = 1) => {
  hours[d.getHours()] += n;
  weekdays[(d.getDay() + 6) % 7] += n;
  inc(days, dayKey(d), n);
  months[monthKey(d)] ??= {antigravity: 0, claudeCode: 0};
  months[monthKey(d)][source] += n;
  if (!firstDate || d < firstDate) firstDate = d;
  if (!lastDate || d > lastDate) lastDate = d;
};

// ───────────────────────── Antigravity ─────────────────────────
// Índice local en ~/.gemini/antigravity/conversation_summaries.db (SQLite).
// Los .pb de conversaciones vienen cifrados; el índice de búsqueda tiene lo necesario.

// Decodificador mínimo de protobuf: solo para leer la fecha de creación (campo 7.1).
function readVarint(buf, i) {
  let result = 0n;
  let shift = 0n;
  for (;;) {
    const b = buf[i++];
    result |= BigInt(b & 0x7f) << shift;
    shift += 7n;
    if (b < 0x80) return [Number(result), i];
  }
}
function protoField(buf, wanted) {
  let i = 0;
  try {
    while (i < buf.length) {
      const [key, j] = readVarint(buf, i);
      i = j;
      const field = key >> 3;
      const type = key & 7;
      if (type === 0) {
        const [v, k] = readVarint(buf, i);
        i = k;
        if (field === wanted[0] && wanted.length === 1) return v;
      } else if (type === 2) {
        const [len, k] = readVarint(buf, i);
        i = k;
        if (field === wanted[0]) return protoField(buf.subarray(i, i + len), wanted.slice(1));
        i += len;
      } else if (type === 1) i += 8;
      else if (type === 5) i += 4;
      else return null;
    }
  } catch {
    return null;
  }
  return null;
}

function readAntigravity() {
  const dbPath = path.join(HOME, '.gemini', 'antigravity', 'conversation_summaries.db');
  if (!fs.existsSync(dbPath)) return null;
  const db = new DatabaseSync(dbPath, {readOnly: true});
  const convs = db
    .prepare('SELECT conversation_id id, title, step_count steps, last_modified_time lm, raw_summary raw, workspace_uris uris FROM conversation_summaries')
    .all();
  const userSteps = {};
  const workspace = {};
  const firstPrompt = {};
  const ftsTitle = {};
  for (const r of db.prepare('SELECT c0 id, c1 chunk, c8 offs, c10 title, c11 ws, c12 proj, c13 body FROM conversations_fts_content').all()) {
    if (r.chunk === -1) {
      // fila de metadatos: título y workspace
      if (r.ws || r.proj) workspace[r.id] = r.ws || r.proj;
      if (r.title) ftsTitle[r.id] = String(r.title);
      continue;
    }
    try {
      inc(userSteps, r.id, JSON.parse(Buffer.from(r.offs).toString() || '[]').length);
    } catch {}
    if (r.chunk === 0 && r.body) firstPrompt[r.id] = String(r.body);
  }
  db.close();

  const out = {conversations: 0, prompts: 0, steps: 0, months: {}, from: null, to: null, marathon: null};
  for (const c of convs) {
    c.title ||= ftsTitle[c.id];
    const createdSec = c.raw ? protoField(Buffer.from(c.raw), [7, 1]) : null;
    const created = createdSec ? new Date(createdSec * 1000) : new Date(c.lm);
    const modified = new Date(c.lm);
    if (!inYear(created)) continue;
    const prompts = userSteps[c.id] ?? 0;
    out.conversations++;
    out.prompts += prompts;
    out.steps += c.steps;
    inc(out.months, monthKey(created));
    touch(created, 'antigravity', Math.max(prompts, 1));
    if (!out.from || created < out.from) out.from = created;
    if (!out.to || modified > out.to) out.to = modified;
    let uri = null;
    try { uri = JSON.parse(c.uris || '[]')[0]; } catch {}
    const ws = workspace[c.id] || (uri ? path.basename(normPath(uri)) : 'sin workspace');
    addProject(uri ?? ws, 'Antigravity', prompts);
    if (!out.marathon || c.steps > out.marathon.steps) {
      out.marathon = {title: c.title || 'Sin título', steps: c.steps, prompts, project: ws, date: dayKey(created), source: 'Antigravity'};
    }
    digest.push(`- [AG ${dayKey(created)} · ${ws}] ${c.title || ''} — ${clip(firstPrompt[c.id] ?? '', 280)}`);
  }
  return out;
}

// ───────────────────────── Claude Code ─────────────────────────
// Transcripciones JSONL en ~/.claude/projects/<proyecto>/<sesión>.jsonl

function promptText(msg) {
  const c = msg?.content;
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) {
    if (c.some((b) => b?.type === 'tool_result')) return null;
    return c.filter((b) => b?.type === 'text').map((b) => b.text).join(' ');
  }
  return null;
}
const isRealPrompt = (t) => t && t.trim() && !/^\s*<(command-|local-command|system-reminder|task-notification|bash-)/.test(t) && !t.startsWith('Caveat:') && !t.startsWith('[Request interrupted');

function toolLabel(name) {
  if (name.startsWith('mcp__')) {
    const server = name.split('__')[1].replace(/^claude_ai_|^plugin_[^_]+_/, '').replace(/[-_]/g, ' ');
    return `${server[0].toUpperCase()}${server.slice(1)} (MCP)`;
  }
  return name;
}

function readClaudeCode() {
  const root = path.join(HOME, '.claude', 'projects');
  if (!fs.existsSync(root)) return null;
  const out = {sessions: 0, prompts: 0, from: null, to: null, tools: {}, models: {}, outputTokens: 0, costUSD: 0, phrases: {}, openers: {}, linesAdded: 0, linesRemoved: 0, activeMinutes: 0};
  for (const dir of fs.readdirSync(root)) {
    const full = path.join(root, dir);
    if (!fs.statSync(full).isDirectory()) continue;
    for (const file of fs.readdirSync(full).filter((f) => f.endsWith('.jsonl'))) {
      let cwd = null, title = null, first = null, cost = null, prompts = 0;
      const seen = new Set();
      const stamps = [];
      for (const line of fs.readFileSync(path.join(full, file), 'utf8').split('\n')) {
        if (!line) continue;
        let o;
        try { o = JSON.parse(line); } catch { continue; }
        const ts = o.timestamp ? new Date(o.timestamp) : null;
        if (ts && !inYear(ts)) continue;
        if (o.cwd && !cwd) cwd = o.cwd;
        if (o.type === 'custom-title') title = o.customTitle;
        if (o.type === 'cost-state') cost = o;
        if (o.type === 'user' && !o.isSidechain && !o.isMeta) {
          const t = promptText(o.message);
          if (isRealPrompt(t) && ts) {
            prompts++;
            touch(ts, 'claudeCode');
            first ??= t;
            const norm = t.toLowerCase().replace(/[¿?¡!.,;:]+/g, '').trim();
            if (norm && norm.split(/\s+/).length <= 4) { inc(out.phrases, norm); inc(out.openers, norm.split(/\s+/)[0]); }
          }
        }
        if (ts && (o.type === 'user' || o.type === 'assistant')) stamps.push(+ts);
        if (o.type === 'assistant') {
          const m = o.message ?? {};
          for (const b of m.content ?? []) if (b?.type === 'tool_use') inc(out.tools, toolLabel(b.name));
          if (m.id && !seen.has(m.id) && m.model && m.model !== '<synthetic>') {
            seen.add(m.id);
            inc(out.models, m.model);
            out.outputTokens += m.usage?.output_tokens ?? 0;
          }
        }
      }
      if (!prompts) continue;
      out.sessions++;
      out.prompts += prompts;
      stamps.sort((a, b) => a - b);
      for (let i = 1; i < stamps.length; i++) {
        const gap = (stamps[i] - stamps[i - 1]) / 60000;
        if (gap < 30) out.activeMinutes += gap; // pausas de más de 30 min no cuentan
      }
      const s = new Date(stamps[0]);
      const e = new Date(stamps.at(-1));
      if (!out.from || s < out.from) out.from = s;
      if (!out.to || e > out.to) out.to = e;
      if (cost) {
        out.costUSD += cost.totalCostUSD ?? 0;
        out.linesAdded += cost.totalLinesAdded ?? 0;
        out.linesRemoved += cost.totalLinesRemoved ?? 0;
      }
      const project = cwd ? path.basename(cwd) : dir;
      addProject(cwd ?? dir, 'Claude Code', prompts);
      digest.push(`- [CC ${dayKey(s)} · ${project}] ${title ?? ''} — ${clip(first ?? '', 280)}`);
    }
  }
  return out;
}

// ───────────────────────── Armado ─────────────────────────
const ag = readAntigravity();
const cc = readClaudeCode();
if (!ag && !cc) {
  console.error('No encontré historial de Antigravity ni de Claude Code en este equipo.');
  process.exit(1);
}

const sortedDays = Object.keys(days).sort();
let streak = {days: 0, from: null, to: null};
for (let i = 0, run = 1; i < sortedDays.length; i++) {
  const next = sortedDays[i + 1];
  const contiguous = next && (new Date(next) - new Date(sortedDays[i])) / 86400000 === 1;
  if (contiguous) { run++; continue; }
  if (run > streak.days) streak = {days: run, from: sortedDays[i - run + 1], to: sortedDays[i]};
  run = 1;
}

const totalModelMsgs = Object.values(cc?.models ?? {}).reduce((a, b) => a + b, 0);
const peakHour = hours.indexOf(Math.max(...hours));
const [topDayKey, topDayCount] = top(days, 1)[0] ?? [null, 0];
const peakMonth = top(Object.fromEntries(Object.entries(months).map(([m, v]) => [m, v.antigravity + v.claudeCode])), 1)[0];

const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};

// ── Agrupación de proyectos ──
// Los grupos propios (wrapped.json → "groups") van primero; después, los genéricos.
// "match" son globs sobre la ruta completa: * = un segmento, ** = cualquier cosa.
const DEFAULT_GROUPS = [
  {name: 'Side quests', match: ['**/scratch-*'], hidden: true},
  {name: 'Study Labs', match: ['**/*-lab', '**/study-labs/**', '**/*-lab/**']},
];
const groups = [...(previous.groups ?? []), ...DEFAULT_GROUPS];
const globRe = (g) => {
  // se convierte token por token para no pisar los "*" que generan los reemplazos
  let re = '';
  const s = g.toLowerCase();
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('**/', i)) { re += '(?:.*/)?'; i += 2; }
    else if (s.startsWith('**', i)) { re += '.*'; i += 1; }
    else if (s[i] === '*') re += '[^/]*';
    else re += '.+?^${}()|[]\\'.includes(s[i]) ? '\\' + s[i] : s[i];
  }
  return new RegExp(`^${re}$`);
};
const GENERIC = new Set(['home', 'app', 'web', 'python', 'src', 'api']);
const displayName = (p) => {
  const parts = p.split('/');
  const base = parts.at(-1);
  return GENERIC.has(base) && parts.length > 1 ? `${parts.at(-2)}/${base}` : base;
};
const grouped = {};
for (const [p, v] of Object.entries(projects)) {
  const g = groups.find((g) => g.match.some((m) => globRe(m).test(p)));
  const shown = displayName(v.orig);
  const key = g ? g.name : shown;
  grouped[key] ??= {name: previous.aliases?.[key] ?? key, prompts: 0, sources: new Set(), hidden: !!g?.hidden, named: !!g, children: {}};
  grouped[key].prompts += v.prompts;
  v.sources.forEach((s) => grouped[key].sources.add(s));
  if (g) inc(grouped[key].children, previous.aliases?.[shown] ?? shown, v.prompts);
}
if ('list' in args) {
  // npm run extract -- --list : muestra todos los proyectos y grupos, no solo el top 5
  for (const g of Object.values(grouped).sort((a, b) => b.prompts - a.prompts)) {
    const kids = Object.entries(g.children).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(', ');
    console.log(`${g.hidden ? '(oculto) ' : ''}${g.name} — ${g.prompts}${kids ? `  ⟶  ${kids}` : ''}`);
  }
}
const visible = Object.values(grouped)
  .filter((g) => !g.hidden)
  .sort((a, b) => b.prompts - a.prompts);
// después del top 5: los proyectos con nombre propio (definidos en "groups") que también se quieren mostrar
const moreProjects = visible.slice(5).filter((g) => g.named).map((g) => g.name);
const topProjects = visible
  .slice(0, 5)
  .map((g) => ({
    name: g.name,
    source: [...g.sources].sort().join(' + '),
    prompts: g.prompts,
    children: top(g.children, 20).map(([name, prompts]) => ({name, prompts})),
  }));

const wrapped = {
  version: 1,
  year: YEAR,
  generatedAt: new Date().toISOString(),
  name: previous.name ?? '',
  period: {from: firstDate && dayKey(firstDate), to: lastDate && dayKey(lastDate)},
  totals: {
    prompts: (ag?.prompts ?? 0) + (cc?.prompts ?? 0),
    conversations: (ag?.conversations ?? 0) + (cc?.sessions ?? 0),
    activeDays: sortedDays.length,
    projects: Object.keys(projects).filter((p) => !/scratch-/.test(p)).length,
  },
  sources: [
    ag && {id: 'antigravity', label: 'Antigravity', conversations: ag.conversations, prompts: ag.prompts, agentSteps: ag.steps, from: dayKey(ag.from), to: dayKey(ag.to)},
    cc && {id: 'claude-code', label: 'Claude Code', conversations: cc.sessions, prompts: cc.prompts, from: dayKey(cc.from), to: dayKey(cc.to)},
  ].filter(Boolean),
  months: Object.entries(months).sort().map(([month, v]) => ({month, ...v})),
  peakMonth: peakMonth && {month: peakMonth[0], prompts: peakMonth[1], conversations: ag?.months[peakMonth[0]] ?? 0},
  hours,
  peakHour,
  weekdays,
  topDay: topDayKey && {date: topDayKey, prompts: topDayCount},
  streak,
  projects: topProjects,
  moreProjects,
  groups: previous.groups ?? [],
  aliases: previous.aliases ?? {},
  marathon: ag?.marathon ?? null,
  claudeCode: cc && {
    tools: top(cc.tools, 5).map(([name, count]) => ({name, count})),
    toolCalls: Object.values(cc.tools).reduce((a, b) => a + b, 0),
    models: top(cc.models, 3).map(([name, n]) => ({name, share: Math.round((n / totalModelMsgs) * 100)})),
    outputTokens: cc.outputTokens,
    linesAdded: cc.linesAdded,
    linesRemoved: cc.linesRemoved,
    activeHours: Math.round(cc.activeMinutes / 60),
    costUSD: Math.round(cc.costUSD),
    // la palabra con la que más arrancas mensajes cortos (p. ej. "status", "status actual")
    catchphrase: (([text, count]) => text && {text, count})(top(cc.openers, 1)[0] ?? []),
    shortPrompts: top(cc.phrases, 5).map(([text, count]) => ({text, count})),
  },
  show: {cost: true, ...(previous.show ?? {})},
  lang: previous.lang ?? 'en',
  // Canciones opcionales en public/, en orden: [{file, title, artist, cover?, from, to?, fadeOut?}] (segundos de la canción)
  // covers: {"Nombre del grupo": "covers/x.jpg"} portadas reales de los proyectos (opcional)
  soundtrack: previous.soundtrack ?? [],
  covers: previous.covers ?? {},
  // Lo escribe Claude a partir de .private/digest.md (paso 2 de la skill).
  insights: previous.insights ?? null,
};

fs.mkdirSync(path.dirname(OUT), {recursive: true});
fs.writeFileSync(OUT, JSON.stringify(wrapped, null, 2));
fs.mkdirSync(PRIVATE_DIR, {recursive: true});
fs.writeFileSync(path.join(PRIVATE_DIR, 'digest.md'), `# Digest privado ${YEAR} — no compartir\n\n${digest.sort().join('\n')}\n`);

console.log(`✓ ${OUT}`);
console.log(`  ${wrapped.totals.prompts} mensajes · ${wrapped.totals.conversations} conversaciones · ${wrapped.totals.activeDays} días activos`);
console.log(`✓ ${path.join(PRIVATE_DIR, 'digest.md')} (${digest.length} entradas, privado)`);
