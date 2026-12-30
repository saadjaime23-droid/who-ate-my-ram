import { STRINGS, headline, size, title, whole } from '../web/strings.js';
import { COLORS, allocate } from '../web/stick.js';
import { ENGINES } from './engine.js';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(';');
const width = (s) => [...s].length;

/** The report as plain text: the same memory stick, drawn with characters. */
export function renderText(report, { lang = 'en', color = true, limit = 12 } = {}) {
  const t = STRINGS[lang];
  const paint = (hex, s) => (color ? `\x1b[38;2;${rgb(hex)}m${s}\x1b[0m` : s);
  const bold = (s) => (color ? `\x1b[1m${s}\x1b[0m` : s);
  const dim = (s) => (color ? `\x1b[2m${s}\x1b[0m` : s);
  const GLYPH = { web: '█', browser: '▓', other: '▒', system: '░', free: '·', reserved: ' ' };

  // 8 chips of 8 × 4 characters. Each character stands for two squares.
  const { runs } = allocate(report);
  const kinds = [];
  for (const run of runs) for (let i = run.start; i < run.end; i++) kinds[i] = run.kind;
  const rows = [];
  for (let y = 0; y < 4; y++) {
    let line = ' ';
    for (let chip = 0; chip < 8; chip++) {
      const cells = Array.from({ length: 8 }, (_, x) => kinds[chip * 64 + x * 8 + y * 2] ?? 'free');
      // Paint neighbours of the same colour in one go.
      for (let from = 0, to; from < 8; from = to) {
        for (to = from + 1; to < 8 && cells[to] === cells[from]; ) to++;
        line += paint(COLORS[cells[from] === 'free' ? 'system' : cells[from]] ?? COLORS.system, GLYPH[cells[from]].repeat(to - from));
      }
      line += ' ';
    }
    rows.push(line);
  }

  const { webCount, share } = headline(report);
  const out = ['', bold(` ${title(report, lang)}`), ` ${t.summary(webCount, share, whole(report.memory.installed))}`, '', ...rows, ''];

  const total = (kind) => report.apps.filter((a) => a.kind === kind).reduce((n, a) => n + a.bytes, 0);
  out.push(
    ` ${['web', 'browser', 'other'].filter((k) => total(k)).map((k) => `${paint(COLORS[k], GLYPH[k])} ${t.kinds[k]} ${size(total(k), lang)}`).join('   ')}`,
    ` ${paint(COLORS.system, GLYPH.system)} ${t.kinds.system} ${size(report.memory.system, lang)}   ${dim(GLYPH.free)} ${t.kinds.free} ${size(Math.max(0, report.memory.total - report.memory.apps - report.memory.system), lang)}`,
    '',
  );

  const shown = report.apps.slice(0, limit);
  const nameWidth = Math.min(34, Math.max(...shown.map((a) => width(a.name)), 4));
  const most = shown[0]?.bytes ?? 1;
  for (const app of shown) {
    const name = width(app.name) > nameWidth ? `${[...app.name].slice(0, nameWidth - 1).join('')}…` : app.name;
    const bar = '━'.repeat(Math.max(1, Math.round((app.bytes / most) * 18)));
    const note = app.engine ? ENGINES[app.engine].label : app.kind === 'browser' ? t.kindNote.browser : '';
    out.push(` ${name}${' '.repeat(nameWidth - width(name))}  ${size(app.bytes, lang).padStart(8)}  ${paint(COLORS[app.kind], bar)}${' '.repeat(19 - bar.length)}${dim(note)}`);
  }
  if (report.apps.length > shown.length) out.push(dim(` + ${report.apps.length - shown.length}`));

  const lighter = shown.filter((a) => a.kind === 'web' && a.options && (a.options.website || a.options.alternatives.length)).slice(0, 4);
  if (lighter.length) {
    out.push('', bold(` ${t.whatElse}`));
    for (const app of lighter) {
      const names = [app.options.website?.replace(/^https:\/\/(www\.)?/, ''), ...app.options.alternatives.map((a) => a.name)].filter(Boolean).slice(0, 4);
      out.push(` ${app.name}: ${names.join(', ')}`);
    }
  }
  out.push('');
  return out.join('\n');
}
