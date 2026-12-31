// Draws the memory as a RAM module. 512 squares, 8 chips; each square is 1/512 of the module.
export const COLORS = {
  web: '#EE5A3A',
  browser: '#3987E5',
  other: '#B8952A',
  system: '#6B7775',
  free: '#303D39',
  chip: '#161C1B',
  board: '#0D5B46',
  trace: '#1A705A',
  gold: '#D9AE4A',
};

const CELLS = 512;
const PER_CHIP = 64;
const KIND_ORDER = { web: 0, browser: 1, other: 2 };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Assigns every square to an app, the system, free space or reserved space. */
export function allocate(report) {
  const { memory } = report;
  const unit = memory.installed / CELLS;
  const apps = [...report.apps].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || b.bytes - a.bytes);
  const runs = [];
  let sum = 0;
  let at = 0;
  const usable = CELLS - Math.round(memory.reserved / unit);
  const push = (bytes, info) => {
    sum += bytes;
    const end = Math.min(usable, Math.round(sum / unit));
    if (end > at) runs.push({ ...info, start: at, end });
    at = Math.max(at, end);
  };
  const small = { web: 0, browser: 0, other: 0 };
  for (const kind of ['web', 'browser', 'other']) {
    for (const app of apps.filter((a) => a.kind === kind)) {
      if (app.bytes >= unit) push(app.bytes, { id: app.id, name: app.name, kind, bytes: app.bytes });
      else small[kind] += app.bytes;
    }
    if (small[kind]) push(small[kind], { id: `small:${kind}`, small: true, kind, bytes: small[kind] });
  }
  if (memory.system) push(memory.system, { id: 'system', kind: 'system', bytes: memory.system });
  if (at < usable) runs.push({ id: 'free', kind: 'free', start: at, end: usable, bytes: Math.max(0, memory.total - memory.apps - memory.system) });
  if (usable < CELLS) runs.push({ id: 'reserved', kind: 'reserved', start: usable, end: CELLS, bytes: memory.reserved });
  return { runs, unit };
}

/**
 * @param {object} report
 * @param {{perRow?: 4|8, label?: (run) => string|null, silk?: string, ink?: string, title?: string, uid?: string}} options
 */
export function stickSvg(report, { perRow = 8, label = (r) => r.name ?? null, silk = '', ink = '#3A0F20', title = '', uid = 'm' } = {}) {
  const { runs } = allocate(report);
  const rows = 8 / perRow;
  const chip = 129;
  const pitch = 141;
  const side = 40;
  const head = 34;
  const gap = 34;
  const width = side * 2 + pitch * perRow - (pitch - chip);
  const boardTop = head;
  const chipTop = boardTop + 24;
  const rowStep = chip + gap;
  const pinsTop = chipTop + rowStep * rows - gap + 40;
  const boardBottom = pinsTop + 26;
  const height = boardBottom + 7;
  const inner = 7;
  const step = (chip - inner * 2 + 2) / 8;
  const cell = step - 2;

  const place = (i) => {
    const c = Math.floor(i / PER_CHIP);
    const row = Math.floor(c / perRow);
    const k = i % PER_CHIP;
    return {
      row,
      x: side + (c % perRow) * pitch + inner + Math.floor(k / 8) * step,
      y: chipTop + row * rowStep + inner + (k % 8) * step,
    };
  };
  const n = (v) => +v.toFixed(2);

  const mid = (boardTop + boardBottom) / 2;
  const notch = 13;
  const board = `M8 ${boardTop}H${width - 8}a8 8 0 0 1 8 8V${mid - notch}a${notch} ${notch} 0 0 0 0 ${notch * 2}V${boardBottom - 4}a4 4 0 0 1 -4 4H${width * 0.56 + 9}v-14a9 9 0 0 0 -18 0v14H4a4 4 0 0 1 -4 -4V${mid + notch}a${notch} ${notch} 0 0 0 0 -${notch * 2}V${boardTop + 8}a8 8 0 0 1 8 -8Z`;

  const pins = [];
  for (let x = 16; x < width - 20; x += 11) if (Math.abs(x + 4 - width * 0.56) > 16) pins.push(`M${n(x)} ${pinsTop + 5}h7v21h-7z`);

  const chips = [];
  const legs = [];
  const traces = [];
  const parts = []; // the tiny capacitors
  for (let c = 0; c < 8; c++) {
    const x = side + (c % perRow) * pitch;
    const y = chipTop + Math.floor(c / perRow) * rowStep;
    chips.push(`<rect x="${x}" y="${y}" width="${chip}" height="${chip}" rx="5"/>`);
    for (const dx of [20, 58, 96]) parts.push([x + dx, y + chip + 13]);
    for (let i = 0; i < 9; i++) {
      const lx = x + 11 + i * 12.6;
      legs.push(`M${n(lx)} ${y - 5}h5v5h-5zM${n(lx)} ${y + chip}h5v5h-5z`);
      if (Math.floor(c / perRow) === rows - 1 && i % 2 === 0) traces.push(`M${n(lx + 2.5)} ${y + chip + 5}V${pinsTop + 4}`);
    }
  }

  const cells = [];
  const labels = [];
  let free = 0; // where the last name ended
  for (const run of runs) {
    let d = '';
    let hit = ''; // also covers the gaps, so the pointer never falls between two squares
    for (let i = run.start; i < run.end; i++) {
      const { x, y } = place(i);
      hit += `M${n(x - 1)} ${n(y - 1)}h${n(step)}v${n(step)}h-${n(step)}z`;
      d += `<rect x="${n(x)}" y="${n(y)}" width="${n(cell)}" height="${n(cell)}" rx="1.5"/>`;
    }
    const fill = run.kind === 'reserved' ? `url(#hatch-${uid})` : COLORS[run.kind];
    cells.push(`<g class="run run-${run.kind}" style="--r:${runs.indexOf(run)}" data-run="${esc(run.id)}" fill="${fill}">${d}<path d="${hit}" fill="none" pointer-events="all"/></g>`);

    // A name goes above the board only when it fits over the app's own squares.
    const text = ['web', 'browser', 'other'].includes(run.kind) && !run.small ? label(run) : null;
    if (text) {
      const first = place(run.start);
      const last = place(run.end - 1);
      const x1 = Math.max(first.x, free + 4);
      const x2 = first.row === last.row ? last.x + cell : side + pitch * perRow - (pitch - chip) - inner;
      const need = text.length * 9.4 + 6;
      if (first.row === 0 && x2 - x1 >= need) {
        free = x2;
        labels.push(
          `<g class="tag" data-tag="${esc(run.id)}"><path d="M${n(x1)} ${head - 3}v-7H${n(x2)}v7" fill="none" stroke="${ink}" stroke-width="1.5"/><text x="${n(x1)}" y="${head - 16}" fill="${ink}">${esc(text)}</text></g>`,
        );
      }
    }
  }

  return {
    width,
    height,
    svg: `<svg class="stick" viewBox="0 0 ${n(width)} ${n(height)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(title)}">
<defs><pattern id="hatch-${uid}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="${COLORS.chip}"/><rect width="1.6" height="5" fill="#46524F"/></pattern>
<linearGradient id="pcb-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15805F"/><stop offset=".5" stop-color="${COLORS.board}"/><stop offset="1" stop-color="#094332"/></linearGradient><linearGradient id="gold-${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6D77F"/><stop offset=".55" stop-color="${COLORS.gold}"/><stop offset="1" stop-color="#A87A20"/></linearGradient><linearGradient id="gloss-${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".42" stop-color="#fff" stop-opacity=".05"/><stop offset=".43" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<path d="${board}" fill="#062B20" transform="translate(0 5)"/><path d="${board}" fill="url(#pcb-${uid})"/><path d="M8 ${boardTop + 1.2}H${n(width - 8)}" stroke="#5CC9A5" stroke-width="2.400" stroke-linecap="round"/>
<path d="${traces.join('')}" stroke="${COLORS.trace}" stroke-width="2" fill="none"/>
<path d="${legs.join('')}" fill="#AEB8B2"/>
<path d="${pins.join('')}" fill="url(#gold-${uid})"/><path d="${parts.map(([x, y]) => `M${n(x)} ${n(y)}h13v7h-13z`).join('')}" fill="#C9B79A"/><path d="${parts.map(([x, y]) => `M${n(x)} ${n(y)}h3v7h-3zM${n(x + 10)} ${n(y)}h3v7h-3z`).join('')}" fill="#E9EEEA"/>
<g fill="#04100C" opacity=".45" transform="translate(2 4)">${chips.join('')}</g><g fill="${COLORS.chip}">${chips.join('')}</g>
<text class="silk" x="${side}" y="${boardTop + 15}" fill="#CFE6DC" font-size="11">${esc(silk)}</text>
<g class="cells">${cells.join('')}</g><g fill="url(#gloss-${uid})" pointer-events="none">${chips.join('')}</g>
<g class="tags" font-size="15.5" font-weight="600">${labels.join('')}</g>
</svg>`,
  };
}
