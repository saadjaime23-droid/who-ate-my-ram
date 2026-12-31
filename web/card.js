import { STRINGS, headline, size, whole } from './strings.js';
import { lineup } from './suspects.js';

const escapeXml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function wrapWords(text, limit) {
  const lines = [''];
  for (const word of text.split(' ')) {
    if (lines.at(-1) && `${lines.at(-1)} ${word}`.length > limit) lines.push(word);
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
  }
  return lines;
}

/** The narrowest lines that still fit in the same number of lines, so none ends up with one lonely word. */
function balance(text, limit) {
  const { length } = wrapWords(text, limit);
  while (limit > 10 && wrapWords(text, limit - 1).length === length) limit--;
  return wrapWords(text, limit);
}

/** A 1200 × 630 image: the size links are previewed in on most sites. */
export function cardSvg(report, { lang = 'en', hideNames = false, fontCss = '' } = {}) {
  const t = STRINGS[lang];
  const { webCount, webBytes } = headline(report);
  const order = new Map(report.apps.map((a, i) => [a, t.anon(i + 1)]));
  const wall = lineup(report, { width: 1104, tall: 392, count: 8, uid: 'c', whole, fmt: (b) => size(b, lang), nameOf: (a) => (hideNames ? order.get(a) : a.name), animated: false });
  const top = 630 - wall.height + 6;
  const text = t.cardLine(webCount, size(webBytes, lang), whole(report.memory.installed)).replace(/(\d) (?=[GM]B)/g, '$1\u00a0');
  let lines = balance(text, 23);
  let big = 54;
  if (lines.length > 3) [lines, big] = [balance(text, 27), 46];
  const bottom = 44 + big + lines.length * big * 1.04;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<style>${fontCss}
text{font-family:'Instrument Sans',system-ui,sans-serif}
.fat{font-family:'Anybody',system-ui,sans-serif;font-weight:880;font-stretch:125%;letter-spacing:-.02em}
</style>
<rect width="1200" height="630" fill="#FFF0F4"/>
<g transform="translate(48 ${top})">${wall.inner}</g>
${lines.map((l, i) => `<text class="fat" x="48" y="${44 + big * 0.82 + i * big * 1.04}" font-size="${big}" fill="#3A0F20">${escapeXml(l)}</text>`).join('\n')}
<rect x="48" y="${bottom - 30}" width="232" height="50" rx="7" fill="#3A0F20"/><text x="164" y="${bottom + 3}" text-anchor="middle" font-size="22" font-weight="650" fill="#FFD9E3">who-ate-my-ram</text>
</svg>`;
}
