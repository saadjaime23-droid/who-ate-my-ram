import { stickSvg, COLORS } from './stick.js';
import { STRINGS, headline, size, whole } from './strings.js';

const escapeXml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function wrapWords(text, limit) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if (lines.at(-1) && `${lines.at(-1)} ${word}`.length > limit) lines.push(word);
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
  }
  return lines;
}

/** A 1200 × 630 image: the size links are previewed in on most sites. */
export function cardSvg(report, { lang = 'en', hideNames = false, fontCss = '' } = {}) {
  const t = STRINGS[lang];
  const { webCount, webBytes } = headline(report);
  const names = new Map(report.apps.map((a, i) => [a.id, hideNames ? t.anon(i + 1) : a.name]));
  const { svg, width, height } = stickSvg(report, { label: (r) => (hideNames ? null : r.name), silk: whole(report.memory.installed), title: '' });
  const scale = 1088 / width;
  const lines = wrapWords(t.cardLine(webCount, size(webBytes, lang), whole(report.memory.installed)), 29);
  const top = report.apps.slice(0, 3);
  const listTop = 548;
  const stickTop = listTop - 52 - height * scale;
  const lead = lines.length > 2 ? 48 : 58;
  const first = lines.length > 2 ? 76 : lines.length > 1 ? 108 : 140;
  const inner = svg.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const swatch = (x, y, kind) => `<rect x="${x}" y="${y}" width="22" height="22" rx="4" fill="${COLORS.chip}"/><rect x="${x + 5}" y="${y + 5}" width="12" height="12" rx="1.5" fill="${COLORS[kind]}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<style>${fontCss}
text{font-family:'Instrument Sans',system-ui,sans-serif}
.fat{font-family:'Anybody',system-ui,sans-serif;font-weight:800;font-stretch:130%}
</style>
<rect width="1200" height="630" fill="#F6C6D3"/>
${lines.map((l, i) => `<text class="fat" x="56" y="${first + i * lead}" font-size="${lines.length > 2 ? 40 : 46}" fill="#3A0F20">${escapeXml(l)}</text>`).join('\n')}
<g transform="translate(56 ${stickTop}) scale(${scale})">${inner}</g>
${top
  .map((a, i) => {
    const x = 56 + i * 268;
    return `${swatch(x, listTop - 18, a.kind)}<text x="${x + 32}" y="${listTop}" font-size="22" font-weight="600" fill="#3A0F20">${escapeXml(names.get(a.id).slice(0, 19))}</text><text x="${x + 32}" y="${listTop + 30}" font-size="22" fill="#6B2F44">${size(a.bytes, lang)}</text>`;
  })
  .join('\n')}
<rect x="884" y="${listTop - 31}" width="260" height="62" rx="7" fill="#3A0F20"/><text x="1014" y="${listTop + 8}" text-anchor="middle" font-size="23" font-weight="600" fill="#F6C6D3">who-ate-my-ram</text>
</svg>`;
}
