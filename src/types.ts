// Forma de data/wrapped.json (lo genera extractor/extract.mjs + la skill).
export type WrappedData = {
  version: number;
  year: number;
  name: string;
  period: {from: string; to: string};
  totals: {prompts: number; conversations: number; activeDays: number; projects: number};
  sources: {id: string; label: string; conversations: number; prompts: number; from: string; to: string}[];
  months: {month: string; antigravity: number; claudeCode: number}[];
  peakMonth: {month: string; prompts: number} | null;
  hours: number[];
  peakHour: number;
  weekdays: number[];
  topDay: {date: string; prompts: number} | null;
  streak: {days: number; from: string | null; to: string | null};
  projects: {name: string; source: string; prompts: number; children: {name: string; prompts: number}[]}[];
  moreProjects?: string[];
  marathon: {title: string; steps: number; prompts: number; project: string; date: string; source: string} | null;
  claudeCode: {
    tools: {name: string; count: number}[];
    toolCalls: number;
    models: {name: string; share: number}[];
    outputTokens: number;
    linesAdded: number;
    linesRemoved: number;
    activeHours: number;
    costUSD: number;
    catchphrase: {text: string; count: number} | null;
  } | null;
  show: {cost: boolean};
  lang?: string;
  // canciones en orden; `from`/`to` en segundos de la canción, `fadeOut` en segundos (la última dura hasta el final)
  // portada de cada proyecto por nombre de grupo, ruta dentro de public/ (si falta, se genera una)
  covers?: Record<string, string>;
  soundtrack?: {file: string; title: string; artist: string; cover?: string; from: number; to?: number; fadeOut?: number}[];
  insights: {
    persona: {title: string; line: string};
    eras: {name: string; tool: string; months: string; line: string}[];
    // un tema puede llevar un detalle corto debajo (p. ej. qué tecnologías agrupa)
    topics: (string | {name: string; detail?: string})[];
    catchphrase: {display: string; line: string};
    profile: {style: string; place: string; mode: string};
  } | null;
};
