// The line-up: one creature per app, as tall as the memory it ate. Glasses and a fake moustache mean "browser in disguise".
import { COLORS } from './stick.js';

const INK = '#2B0B18';
const GB = 1024 ** 3;
const MB = 1024 ** 2;
const TINT = {
  web: { body: COLORS.web, dark: '#C93F22', light: '#FF8A66' },
  browser: { body: COLORS.browser, dark: '#1F62B5', light: '#7DB8FF' },
  other: { body: '#D9A92B', dark: '#A97D12', light: '#F4CF6B' },
};
const SHAPES = ['dome', 'ears', 'spikes', 'pear', 'block', 'curls', 'horns', 'antenna'];
const n = (v) => +v.toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Same name, same face, on every computer. */
export function seedOf(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

/** Outline with its feet at 0,0 and the top of its head at -h. */
export function outline(shape, w, h) {
  const a = w / 2;
  const r = Math.min(a, h * 0.8);
  if (shape === 'block' || shape === 'ears') {
    const c = Math.min(shape === 'ears' ? 26 : 18, h * 0.45);
    return `M${n(-a)} 0V${n(-h + c)}Q${n(-a)} ${n(-h)} ${n(-a + c)} ${n(-h)}H${n(a - c)}Q${n(a)} ${n(-h)} ${n(a)} ${n(-h + c)}V0Z`;
  }
  if (shape === 'pear') return `M${n(-a)} 0C${n(-a * 1.12)} ${n(-h * 0.42)} ${n(-a * 0.92)} ${n(-h)} 0 ${n(-h)}C${n(a * 0.92)} ${n(-h)} ${n(a * 1.12)} ${n(-h * 0.42)} ${n(a)} 0Z`;
  if (shape === 'spikes') {
    const k = Math.min(17, h * 0.4);
    const p = [];
    for (let i = 0; i <= 5; i++) p.push(`L${n(-a + (w * i) / 5)} ${n(-h + k)}`, i < 5 ? `L${n(-a + (w * (i + 0.5)) / 5)} ${n(-h)}` : '');
    return `M${n(-a)} 0${p.join('')}L${n(a)} 0Z`;
  }
  if (shape === 'curls') {
    const b = w / 3;
    const k = Math.min(b * 0.62, h * 0.5);
    return `M${n(-a)} 0V${n(-h + k)}${[0, 1, 2].map(() => `a${n(b / 2)} ${n(k)} 0 0 1 ${n(b)} 0`).join('')}V0Z`;
  }
  return `M${n(-a)} 0V${n(-h + r)}A${n(a)} ${n(r)} 0 0 1 ${n(a)} ${n(-h + r)}V0Z`;
}

const extras = {
  ears: (a, h, f, c) => `<path d="M${n(-a + 3)} ${n(-h + 20 * f)}L${n(-a + 7 * f)} ${n(-h - 13 * f)}L${n(-a + 32 * f)} ${n(-h + 2)}ZM${n(a - 3)} ${n(-h + 20 * f)}L${n(a - 7 * f)} ${n(-h - 13 * f)}L${n(a - 32 * f)} ${n(-h + 2)}Z" fill="${c.body}" stroke="${c.body}" stroke-width="4" stroke-linejoin="round"/>`,
  horns: (a, h, f) => `<path d="M${n(-a * 0.62)} ${n(-h + 15 * f)}q${n(-13 * f)} ${n(-9 * f)} ${n(-7 * f)} ${n(-27 * f)}q${n(6 * f)} ${n(13 * f)} ${n(21 * f)} ${n(15 * f)}zM${n(a * 0.62)} ${n(-h + 15 * f)}q${n(13 * f)} ${n(-9 * f)} ${n(7 * f)} ${n(-27 * f)}q${n(-6 * f)} ${n(13 * f)} ${n(-21 * f)} ${n(15 * f)}z" fill="#FFF1D6"/>`,
  antenna: (a, h, f, c) => `<path d="M0 ${n(-h + 2)}q${n(3 * f)} ${n(-9 * f)} ${n(9 * f)} ${n(-14 * f)}" stroke="${c.dark}" stroke-width="${n(4 * f)}" fill="none" stroke-linecap="round"/><circle cx="${n(10 * f)}" cy="${n(-h - 15 * f)}" r="${n(6 * f)}" fill="#FFF1D6"/>`,
};

function pattern(kind, w, h, c, faceEnd) {
  const from = -h + faceEnd;
  if (from > -34) return '';
  if (kind === 0) { // stripes
    const rows = [];
    for (let y = -14; y > from; y -= 30) rows.push(`<rect x="${-w}" y="${n(y - 12)}" width="${w * 2}" height="13" fill="${c.dark}" opacity=".5"/>`);
    return rows.join('');
  }
  if (kind === 1) { // spots
    const dots = [];
    let i = 0;
    for (let y = -16; y > from + 6; y -= 23, i++) for (let x = i % 2 ? -36 : -24; x < 44; x += 24) dots.push(`<circle cx="${x}" cy="${y}" r="6.5"/>`);
    return `<g fill="${c.light}" opacity=".75">${dots.join('')}</g>`;
  }
  if (kind === 2) return `<ellipse cx="0" cy="0" rx="${n(w * 0.33)}" ry="${n(-from - 8)}" fill="${c.light}" opacity=".7"/>`; // belly
  const rows = []; // zigzag
  for (let y = -16; y > from + 8; y -= 34) rows.push(`M${-w} ${y}${Array.from({ length: 12 }, (_, i) => `l${n(w / 6)} ${i % 2 ? 11 : -11}`).join('')}`);
  return `<path d="${rows.join('')}" fill="none" stroke="${c.light}" stroke-width="7" stroke-linejoin="round" opacity=".8"/>`;
}

const eye = (x, y, r, p = 0.48) => `<g class="eye"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="#fff"/><g class="pupil"><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * p)}" fill="${INK}"/><circle cx="${n(x + r * 0.17)}" cy="${n(y - r * 0.2)}" r="${n(r * 0.16)}" fill="#fff"/></g></g>`;

const MOUSTACHES = [
  'M0 0C-6 -7 -20 -7 -25 4C-19 2 -16 9 -8 8C-4 8 -1 6 0 3C1 6 4 8 8 8C16 9 19 2 25 4C20 -7 6 -7 0 0Z',
  'M0 -2C-8 -8 -24 -4 -23 9C-17 14 -5 13 0 8C5 13 17 14 23 9C24 -4 8 -8 0 -2Z',
  'M0 1C-5 -5 -14 -3 -18 1C-23 5 -28 2 -29 -4C-34 5 -27 13 -17 11C-9 10 -4 8 0 5C4 8 9 10 17 11C27 13 34 5 29 -4C28 2 23 5 18 1C14 -3 5 -5 0 1Z',
];
const FRAMES = [
  (x) => `<circle cx="${x}" cy="0" r="14.500"/>`,
  (x) => `<rect x="${x - 14.5}" y="-12.500" width="29" height="25" rx="5"/>`,
  (x) => `<path d="M${x - 15} -11H${x + 15}V-2A15 14 0 0 1 ${x - 15} -2Z"/>`,
];

/** Drawn around 0,0 between the eyes, at full size. */
function face(seed, disguised) {
  const s = (seed >>> 5) % 6;
  if (disguised) {
    const frame = FRAMES[(seed >>> 9) % 3];
    const m = MOUSTACHES[(seed >>> 12) % 3];
    const brow = (seed >>> 15) % 2 ? 'M-27 -19q11 -9 21 -2M27 -19q-11 -9 -21 -2' : 'M-28 -16l22 -5M28 -16l-22 -5';
    return `<g>${eye(-15, 0, 11)}${eye(15, 0, 11)}<g fill="#fff" fill-opacity=".16" stroke="${INK}" stroke-width="4.500">${frame(-15)}${frame(15)}</g><path d="M-30 -2l-9 -3M30 -2l9 -3" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/>
<path d="${brow}" stroke="${INK}" stroke-width="6.500" stroke-linecap="round" fill="none"/><path d="M-6 0C-8 9 -13 12 -11 19C-9 25 9 25 11 19C13 12 8 9 6 0Z" fill="#FFB59E"/><path d="M-6 17q-3 -1 -3 3M6 17q3 -1 3 3" stroke="#D9745A" stroke-width="2" fill="none" stroke-linecap="round"/><path d="${m}" transform="translate(0 25)" fill="${INK}"/></g>`;
  }
  const eyes = s === 0 ? eye(0, -1, 18, 0.45) : s === 1 ? eye(-20, 0, 10) + eye(20, 0, 10) + eye(0, -9, 10) : s === 2 ? eye(-13, 0, 14) + eye(16, 2, 9) : eye(-14, 0, 12) + eye(14, 0, 12);
  const grin = (seed >>> 12) % 2;
  return `<g>${eyes}${grin
    ? `<path d="M-22 20H22C21 38 -21 38 -22 20Z" fill="${INK}"/><path d="M-17 20h9l-4.500 8zM-4 20h9l-4.500 8zM9 20h9l-4.500 8z" fill="#fff"/>`
    : `<path d="M-15 21Q0 34 15 21" stroke="${INK}" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M4 26.500l8 -3.500 -1.500 8z" fill="#fff"/>`}</g>`;
}

/** The loot: a bitten memory stick. */
const LOOT = `<g transform="rotate(-14)"><path d="M-25 -9H12a6 6 0 0 0 5 7a6 6 0 0 0 5 7l-1 6H-25Z" fill="${COLORS.board}"/><path d="M-20 -5h8v8h-8zM-8 -5h8v8h-8z" fill="${COLORS.chip}"/><path d="M-23 7h3v4h-3zM-17 7h3v4h-3zM-11 7h3v4h-3zM-5 7h3v4h-3zM1 7h3v4h-3zM7 7h3v4h-3zM13 7h3v4h-3z" fill="${COLORS.gold}"/></g>`;

/**
 * One creature standing on 0,0.
 * @param {{name: string, kind: 'web'|'browser'|'other'}} app
 * @param {{h: number, uid: string, loot?: boolean, maxW?: number}} options
 */
export function creature(app, { h, uid, loot = false, maxW = 88 }) {
  const seed = seedOf(app.name);
  const c = TINT[app.kind];
  const disguised = app.kind === 'web';
  const w = Math.max(38, Math.min(maxW, h * 1.15));
  const f = Math.max(0.2, Math.min(1, w / 84, h / 76));
  const shape = SHAPES[seed % SHAPES.length];
  const a = w / 2;
  const d = outline(shape, w, h);
  const faceY = -h + (shape === 'spikes' ? 41 : 35) * f;
  const armY = Math.min(-26, faceY + 58);
  const arms = h > 124;
  const pose = loot ? 0 : (seed >>> 18) % 3;
  const limb = (path) => `<path d="${path}" fill="none" stroke="${c.dark}" stroke-width="11" stroke-linecap="round"/>`;
  const left = pose === 2 ? limb(`M${n(-a + 5)} ${n(armY)}q-20 -6 -13 -34`) : limb(`M${n(-a + 5)} ${n(armY)}q-19 12 -9 34`);
  const right = pose === 1 ? limb(`M${n(a - 5)} ${n(armY)}q20 -6 13 -34`) : limb(`M${n(a - 5)} ${n(armY)}q19 12 9 34`);
  return `<g class="creature">
<path d="M${n(-a * 0.72)} -2h${n(a * 0.5)}v${n(9 * f)}h${n(-a * 0.62)}q0 ${n(-6 * f)} ${n(a * 0.12)} ${n(-6 * f)}zM${n(a * 0.72)} -2h${n(-a * 0.5)}v${n(9 * f)}h${n(a * 0.62)}q0 ${n(-6 * f)} ${n(-a * 0.12)} ${n(-6 * f)}z" fill="${INK}"/>
${arms && !loot ? left + right : ''}${extras[shape]?.(a, h, f, c) ?? ''}
<clipPath id="${uid}"><path d="${d}"/></clipPath><path d="${d}" fill="${c.body}"/>
<g clip-path="url(#${uid})">${pattern((seed >>> 21) % 4, w, h, c, 82)}<rect x="${n(a - 13 * f)}" y="${n(-h - 4)}" width="${n(14 * f)}" height="${n(h + 4)}" fill="${INK}" opacity=".13"/>${shape === 'spikes' || shape === 'curls' ? '' : `<ellipse cx="${n(-a * 0.45)}" cy="${n(-h + 13 * f)}" rx="${n(13 * f)}" ry="${n(6 * f)}" fill="#fff" opacity=".28" transform="rotate(-24 ${n(-a * 0.45)} ${n(-h + 13 * f)})"/>`}</g>
<g transform="translate(0 ${n(faceY)}) scale(${n(f)})">${face(seed, disguised)}</g>
${arms && loot ? `${limb(`M${n(-a + 4)} ${n(armY)}q-14 30 16 28`)}${limb(`M${n(a - 4)} ${n(armY)}q14 30 -14 28`)}<g transform="translate(2 ${n(armY + 22)}) scale(1.25)">${LOOT}</g>` : ''}</g>`;
}

const STEPS = [32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768, 65536].map((m) => m * MB);

/** A round amount that leaves three to five lines on the wall. */
export const wallStep = (top) => STEPS.find((s) => top / s <= 4.6) ?? STEPS.at(-1);

/** Two short lines at most, so the plates never touch. */
function plate(name, chars) {
  const lines = [''];
  for (const word of name.split(' ')) {
    if (lines.at(-1) && `${lines.at(-1)} ${word}`.length > chars && lines.length < 2) lines.push(word);
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
  }
  return lines.map((l) => (l.length > chars + 1 ? `${l.slice(0, chars - 1).trim()}…` : l));
}

/**
 * The wall with height marks and up to `count` apps, the biggest on the right.
 * @returns {{svg: string, inner: string, width: number, height: number, lift: number}} lift: free wall above the small ones, as a share of the width
 */
export function lineup(report, { width = 1160, tall = 330, count = 10, uid = 's', fmt, whole, nameOf = (a) => a.name, title = '', marks = 74, colors = {}, animated = true } = {}) {
  const k = { line: '#EFB4C4', mark: '#A05A72', floor: '#E892AB', ink: '#3A0F20', soft: '#5E2039', chalk: '#A05A72', ...colors };
  const apps = report.apps.slice(0, count).reverse();
  const top = Math.max(...apps.map((a) => a.bytes), 1);
  const slot = Math.min(150, (width - marks) / apps.length);
  const maxW = Math.min(88, slot - 16);
  const start = width - marks - slot * apps.length;
  const head = 34;
  const floor = head + tall;
  const height = floor + 84;
  const y = (bytes) => floor - (bytes / top) * tall;
  const step = wallStep(top);
  const lines = [];
  for (let b = step / 2; y(b) > 6; b += step / 2) {
    const major = Math.abs(b / step - Math.round(b / step)) < 0.01;
    lines.push(`<path d="M-3000 ${n(y(b))}H${width + 3000}" stroke="${k.line}" stroke-width="${major ? 2.5 : 1}" class="wall-line"/>`);
    if (major) lines.push(`<text x="${width}" y="${n(y(b) - 7)}" text-anchor="end" font-size="15" font-weight="650" fill="${k.mark}" class="wall-mark">${esc(b >= GB ? whole(b) : fmt(b))}</text>`);
  }
  const chars = Math.floor(slot / 8.1);
  const people = apps.map((app, i) => {
    const h = Math.max(17, (app.bytes / top) * tall);
    const x = start + slot * (i + 0.5);
    const shown = { ...app, name: nameOf(app) };
    const biggest = i === apps.length - 1;
    const names = plate(shown.name, chars);
    const w = Math.max(38, Math.min(maxW, h * 1.15));
    return `<g class="suspect" data-suspect="${esc(nameOf(app) === app.name ? app.id : i)}" data-height="${n(h)}" transform="translate(${n(x)} ${floor})"${animated ? ` style="--i:${i}"` : ''}>
<rect x="${n(-slot / 2)}" y="${n(-Math.max(h + 20, 90))}" width="${n(slot)}" height="${n(Math.max(h + 20, 90) + 84)}" fill="none" pointer-events="all"/>
<path class="chalk" d="${outline(SHAPES[seedOf(shown.name) % SHAPES.length], w, h)}" fill="none" stroke="${k.chalk}" stroke-width="3" stroke-dasharray="8 7" stroke-linejoin="round" opacity="0"/>
${creature(shown, { h, uid: `${uid}${i}`, loot: biggest && h > 180, maxW })}
<g class="plate" text-anchor="middle"><text y="33" font-size="19" font-weight="700" fill="${k.ink}">${esc(fmt(app.bytes))}</text>${names.map((l, j) => `<text y="${52 + j * 17}" font-size="14.5" font-weight="550" fill="${k.soft}">${esc(l)}</text>`).join('')}</g></g>`;
  });
  // How far up the wall the left two thirds stay empty: the headline goes there.
  const under = apps.filter((_, i) => start + slot * i < width * 0.69);
  const tallest = Math.max(0, ...under.map((a) => (a.bytes / top) * tall));
  const inner = `${lines.join('')}<rect x="-3000" y="${floor}" width="${width + 6000}" height="400" fill="${k.floor}" class="wall-floor"/>${people.join('')}`;
  return { width, height, inner, lift: Math.max(0, tall + head - tallest - 44) / width, svg: `<svg class="lineup" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}">${inner}</svg>` };
}
