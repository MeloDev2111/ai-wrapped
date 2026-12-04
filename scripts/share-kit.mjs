// Arma out/share-kit.md: lo publicable del Wrapped en un solo archivo, para usarlo
// en otro flujo (por ejemplo, redactar un post de LinkedIn con Rakim Studio).
// Solo lee data/wrapped.json (lo ya aprobado); nunca toca .private/.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(root, 'data/wrapped.json'), 'utf8'));
const out = path.join(root, 'out');
const fmt = (n) => Number(n ?? 0).toLocaleString('en-US');
const i = d.insights ?? {};
const c = d.claudeCode;
const topic = (t) => (typeof t === 'string' ? t : `${t.name}${t.detail ? ` (${t.detail})` : ''}`);
const list = (dir) => (fs.existsSync(path.join(out, dir)) ? fs.readdirSync(path.join(out, dir)).filter((f) => f.endsWith('.png')) : []);

const lines = [
  `# AI Wrapped ${d.year}: kit para compartir`,
  '',
  `Generado el ${new Date().toISOString().slice(0, 10)} desde \`data/wrapped.json\`. Todo lo de aquí ya fue revisado y se puede publicar.`,
  '',
  '## Archivos',
  '',
  `- Video 9:16, máxima calidad: \`out/ai-wrapped.mp4\``,
  `- Video 9:16, liviano (mismo contenido, < 30 MB): \`out/ai-wrapped-liviano.mp4\``,
  `- Teaser de 15 s: \`out/ai-wrapped-teaser.mp4\``,
  `- Tarjetas 4:5 para feed o grupos: ${list('images/feed-4x5').map((f) => `\`out/images/feed-4x5/${f}\``).join(', ') || '(ejecuta `npm run stills`)'}`,
  `- Historias 9:16 sueltas: \`out/images/stories-9x16/\` (${list('images/stories-9x16').length} imágenes)`,
  '',
  '## Lo esencial',
  '',
  `- **Personalidad:** ${i.persona?.title ?? '—'}. ${i.persona?.line ?? ''}`,
  `- **Prompts enviados:** ${fmt(d.totals.prompts)} en ${fmt(d.totals.conversations)} conversaciones y ${d.totals.activeDays} días activos`,
  `- **Herramientas:** ${d.sources.map((s) => `${s.label} (${fmt(s.prompts)})`).join(', ')}`,
  `- **Top proyectos:** ${d.projects.map((p) => p.name).join(', ')}`,
  d.moreProjects?.length ? `- **También construí:** ${d.moreProjects.join(', ')}` : null,
  `- **Top temas:** ${(i.topics ?? []).map(topic).join('; ')}`,
  `- **Hora pico:** ${String(d.peakHour).padStart(2, '0')}:00`,
  d.streak?.days ? `- **Racha más larga:** ${d.streak.days} días` : null,
  i.catchphrase ? `- **Frase del año:** "${i.catchphrase.display}"${c?.catchphrase?.count ? ` (×${c.catchphrase.count})` : ''}` : null,
  c ? `- **Claude Code:** +${fmt(c.linesAdded)} líneas, ${(c.outputTokens / 1e6).toFixed(1)} M tokens generados` : null,
  c && d.show?.cost ? `- **Valor a precio de API:** $${fmt(c.costUSD)} (estimado; se pagó la suscripción)` : null,
  d.marathon ? `- **Conversación más larga:** ${fmt(d.marathon.steps)} pasos del agente con ${d.marathon.prompts} prompts` : null,
  '',
  (i.eras ?? []).length ? '## Eras del año' : null,
  ...(i.eras ?? []).map((e) => `- **${e.name}** (${e.tool}, ${e.months}): ${e.line}`),
  '',
  d.soundtrack?.length ? '## Música' : null,
  ...(d.soundtrack ?? []).map((s) => `- ${s.title} · ${s.artist}`),
  '',
  '## Texto alternativo del video',
  '',
  `Video vertical de ${d.year} con mi uso de IA en historias: ${fmt(d.totals.prompts)} prompts, top de proyectos (${d.projects
    .slice(0, 3)
    .map((p) => p.name)
    .join(', ')}), temas, hora pico y mi personalidad de IA: ${i.persona?.title ?? ''}.`,
  '',
].filter((x) => x !== null);

fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, 'share-kit.md'), lines.join('\n'));
console.log('✓ out/share-kit.md');
