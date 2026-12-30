import { COMMAND, STRINGS, headline, pickLanguage, size, title, whole } from './strings.js';
import { COLORS, allocate, stickSvg } from './stick.js';
import { cardSvg } from './card.js';

const REPO = 'https://github.com/saadjaime23-droid/who-ate-my-ram';
const demo = globalThis.WHO_ATE_MY_RAM_DEMO ?? null;
const query = new URLSearchParams(location.search);
const token = query.get('token') ?? '';
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const remember = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};

const state = {
  lang: pickLanguage(query.get('lang') ?? remember.get('lang') ?? navigator.language),
  report: null,
  before: null,
  closed: new Set(),
  open: new Set(),
  all: false,
  first: true,
};
const t = () => STRINGS[state.lang];
const fmt = (n) => size(n, state.lang);
const SHOWN = 10;

async function api(path, options = {}) {
  const res = await fetch(path, { ...options, headers: { 'x-token': token } });
  if (!res.ok) throw new Error(`${res.status}`);
  return res.status === 204 ? null : res.json();
}

async function load(fresh) {
  if (demo) {
    state.report = demo;
    return;
  }
  const data = await api(`/api/report${fresh ? '?fresh' : ''}`);
  state.report = data.report;
  state.before = data.before;
}

/* ---------- drawing ---------- */

const swatch = (kind) => `<span class="swatch ${kind}" style="--c:${COLORS[kind] ?? 'transparent'}"></span>`;

function drawStick() {
  const { report } = state;
  const options = { silk: `${whole(report.memory.installed)}   who-ate-my-ram`, title: title(report, state.lang) };
  return `<div class="wide">${stickSvg(report, { ...options, perRow: 8 }).svg}</div><div class="narrow">${stickSvg(report, { ...options, perRow: 4, label: () => null }).svg}</div>`;
}

function drawLegend() {
  const { memory, apps } = state.report;
  const total = (kind) => apps.filter((a) => a.kind === kind).reduce((n, a) => n + a.bytes, 0);
  const free = Math.max(0, memory.total - memory.apps - memory.system);
  const items = [['web', total('web')], ['browser', total('browser')], ['other', total('other')], ['system', memory.system], ['free', free], ['reserved', memory.reserved]];
  const notes = [t().cell(fmt(allocate(state.report).unit))];
  if (memory.overflow > 200 * 1024 ** 2) notes.push(t().overflow(fmt(memory.overflow)));
  if (memory.swap > 200 * 1024 ** 2) notes.push(t().swap(fmt(memory.swap)));
  return `<ul class="legend">${items
    .filter(([, bytes]) => bytes > 0)
    .map(([kind, bytes]) => `<li>${swatch(kind)}<span>${t().kinds[kind]} <b>${fmt(bytes)}</b></span></li>`)
    .join('')}</ul><p class="notes">${notes.join(' ')}</p>`;
}

function drawOptions(app) {
  const o = app.options;
  const blocks = [];
  if (o?.tip) blocks.push(`<div class="block"><h3>${t().tip}</h3><p>${esc(o.tip[state.lang])}</p></div>`);
  if (o?.website) blocks.push(`<div class="block alt"><h3>${t().website}</h3><p><a class="big" href="${esc(o.website)}" target="_blank" rel="noreferrer">${esc(o.website.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></p><small>${t().websiteNote}</small></div>`);
  if (o?.alternatives?.length) {
    blocks.push(`<div class="block"><h3>${t().alternativesTitle}</h3><ul>${o.alternatives
      .map((a) => `<li class="alt"><a class="big" href="${esc(a.url)}" target="_blank" rel="noreferrer">${esc(a.name)}</a><p>${esc(a.note[state.lang])}</p><small>${esc(t().builtWith(a.builtWith, a.license, a.terminal))} <a href="${esc(a.source)}" target="_blank" rel="noreferrer">${t().source}</a></small></li>`)
      .join('')}</ul></div>`);
  }
  const suggest = `<a href="${REPO}/issues/new?template=suggest.yml&title=${encodeURIComponent(`Lighter option for ${app.name}`)}" target="_blank" rel="noreferrer">${t().suggest}</a>`;
  if (!blocks.length) blocks.push(`<p>${t().noAlternatives} ${suggest}</p>`);
  else if (app.kind === 'web') blocks.push(`<p class="block">${suggest}</p>`);
  return blocks.join('');
}

function drawParts(app) {
  const rows = Object.entries(app.parts).filter(([, bytes]) => bytes > 0);
  return `<div><h3>${esc(t().processes(app.processes))}</h3><table class="parts"><tbody>${rows.map(([k, bytes]) => `<tr><td>${t().parts[k]}</td><td>${fmt(bytes)}</td></tr>`).join('')}</tbody></table></div>`;
}

const domId = (app) => `app-${state.report.apps.indexOf(app)}`;

function drawApp(app, most) {
  const share = Math.sqrt(app.bytes / most);
  const id = domId(app);
  const isOpen = state.open.has(app.id);
  const o = app.options;
  const ask = o?.website || o?.alternatives.length ? t().whatElse : o?.tip ? t().tip : t().details;
  const what = app.engine ? t().engineNote[app.engine] : t().kindNote[app.kind];
  return `<li data-app="${esc(app.id)}" class="${state.closed.has(app.id) ? 'closed' : ''}">
<div class="row">
<input type="checkbox" class="pick" aria-label="${esc(t().pick(app.name))}" ${state.closed.has(app.id) ? 'checked' : ''}>
<span class="name" style="font-stretch:${(50 + share * 100).toFixed(0)}%;font-weight:${(420 + share * 480).toFixed(0)}">${esc(app.name)}</span>
<span class="amount">${fmt(app.bytes)}</span>
<div class="about"><span class="what">${swatch(app.kind)}${what}</span>
<button type="button" class="link toggle" aria-expanded="${isOpen}" aria-controls="${id}">${isOpen ? t().hide : ask}</button></div>
</div>
${isOpen ? `<div class="more" id="${id}"><div>${drawOptions(app)}</div>${drawParts(app)}</div>` : ''}</li>`;
}

function drawBefore() {
  if (demo) return '';
  const { before, report } = state;
  if (!before) {
    return `<section class="after"><div><h2>${t().beforeTitle}</h2><p>${t().beforeIntro}</p><button type="button" class="btn quiet" id="save-before">${t().beforeSave}</button></div></section>`;
  }
  const diff = before.memory.apps - report.memory.apps;
  const near = Math.abs(diff) < 100 * 1024 ** 2;
  const verdict = near ? t().beforeSame : diff > 0 ? t().beforeBack(fmt(diff)) : t().beforeMore(fmt(-diff));
  const byId = new Map();
  for (const a of before.apps) byId.set(a.name, { then: a.bytes, now: 0 });
  for (const a of report.apps) byId.set(a.name, { then: byId.get(a.name)?.then ?? 0, now: a.bytes });
  const rows = [...byId].filter(([, v]) => Math.abs(v.then - v.now) > 30 * 1024 ** 2).sort((a, b) => Math.abs(b[1].then - b[1].now) - Math.abs(a[1].then - a[1].now)).slice(0, 8);
  const date = new Date(before.takenAt).toLocaleString(state.lang === 'es' ? 'es-MX' : 'en-US', { dateStyle: 'long', timeStyle: 'short' });
  return `<section class="after"><div><h2>${t().beforeTitle}</h2><p class="verdict">${verdict}</p><p>${t().beforeSaved(date)}</p><div class="actions"><button type="button" class="btn quiet" id="save-before">${t().beforeSave}</button><button type="button" class="link" id="forget-before">${t().beforeForget}</button></div></div>
${rows.length ? `<table class="compare"><thead><tr><th>${t().app}</th><th>${t().then}</th><th>${t().now}</th></tr></thead><tbody>${rows.map(([name, v]) => `<tr><td>${esc(name)}</td><td>${v.then ? fmt(v.then) : '0'}</td><td>${v.now ? fmt(v.now) : '0'}</td></tr>`).join('')}</tbody></table>` : ''}</section>`;
}

function draw() {
  const { report } = state;
  document.documentElement.lang = state.lang;
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang));
  const again = $('#again');
  again.textContent = t().again;
  again.hidden = Boolean(demo);
  const { webCount, share } = headline(report);
  const visible = state.all ? report.apps : report.apps.slice(0, SHOWN);
  const rest = report.apps.length - visible.length;

  $('#main').innerHTML = `
${demo ? `<div class="demo"><p>${t().demo}<br><small>${t().needsNode}</small></p><div class="command"><code>${COMMAND}</code><button type="button" id="copy-command">${t().copy}</button></div></div>` : ''}
<h1>${esc(title(report, state.lang))}</h1>
<p class="lead">${esc(t().summary(webCount, share, whole(report.memory.installed)))}</p>
${drawStick()}
${drawLegend()}
<section><div class="list-head"><p>${t().pickHint}</p><button type="button" class="btn" id="open-share">${t().share}</button></div>
<ul class="apps">${visible.map((a) => drawApp(a, report.apps[0].bytes)).join('')}</ul>
${rest > 0 ? `<p><button type="button" class="link" id="show-all">${t().showMore(rest)}</button></p>` : ''}</section>
${drawBefore()}
<footer><span>${t().how}: ${t().method[report.method]}</span>${demo ? '' : `<span>${t().local}</span>`}<span><a href="${REPO}" target="_blank" rel="noreferrer">${t().project}</a></span></footer>`;

  if (state.first) {
    const sticks = [...document.querySelectorAll('.stick')];
    for (const s of sticks) s.classList.add('fill');
    setTimeout(() => sticks.forEach((s) => s.classList.remove('fill')), 1800);
    state.first = false;
  }
  paintClosed();
}

function paintClosed() {
  const { closed, report } = state;
  const freed = report.apps.filter((a) => closed.has(a.id));
  for (const run of document.querySelectorAll('.run')) run.classList.toggle('gone', closed.has(run.dataset.run));
  const bar = $('#bar');
  bar.hidden = freed.length === 0;
  if (freed.length) bar.innerHTML = `<span role="status">${esc(t().without(freed.length, fmt(freed.reduce((n, a) => n + a.bytes, 0))))}</span><button type="button" class="link" id="clear">${t().clear}</button>`;
}

function highlight(id) {
  for (const s of document.querySelectorAll('.stick')) {
    s.classList.toggle('hot', Boolean(id));
    for (const g of s.querySelectorAll('.run, .tag')) g.classList.toggle('on', (g.dataset.run ?? g.dataset.tag) === id);
  }
}

/* ---------- sharing ---------- */

let fontCss = null;
async function cardFonts() {
  if (fontCss !== null) return fontCss;
  const one = async (family, url, extra) => {
    const blob = await (await fetch(url)).blob();
    const data = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(blob); });
    return `@font-face{font-family:'${family}';src:url(${data}) format('woff2');${extra}}`;
  };
  const files = globalThis.WHO_ATE_MY_RAM_FONTS ?? { anybody: 'fonts/anybody.woff2', instrument: 'fonts/instrument-sans.woff2' };
  try {
    fontCss = (await Promise.all([one('Anybody', files.anybody, 'font-weight:100 900;font-stretch:50% 150%'), one('Instrument Sans', files.instrument, 'font-weight:400 700')])).join('');
  } catch {
    fontCss = '';
  }
  return fontCss;
}

async function cardPng(hideNames) {
  const svg = cardSvg(state.report, { lang: state.lang, hideNames, fontCss: await cardFonts() });
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  await new Promise((r) => setTimeout(r, 60)); // Safari needs a moment to apply embedded fonts
  const canvas = Object.assign(document.createElement('canvas'), { width: 1200, height: 630 });
  canvas.getContext('2d').drawImage(img, 0, 0);
  return canvas.toDataURL('image/png');
}

async function openShare() {
  const dialog = $('#share');
  const { webCount, webBytes } = headline(state.report);
  dialog.innerHTML = `<h2>${t().shareTitle}</h2><img alt="" width="1200" height="630"><label><input type="checkbox" class="pick" id="hide-names">${t().hideNames}</label>
<div class="actions"><a class="btn" id="download" download="who-ate-my-ram.png">${t().download}</a><button type="button" class="btn quiet" id="copy-text">${t().copyText}</button><button type="button" class="link" id="close-share">${t().close}</button></div>`;
  const refresh = async () => {
    const png = await cardPng($('#hide-names').checked);
    $('img', dialog).src = png;
    $('img', dialog).alt = t().cardLine(webCount, fmt(webBytes), whole(state.report.memory.installed));
    $('#download').href = png;
  };
  $('#hide-names').onchange = refresh;
  $('#close-share').onclick = () => dialog.close();
  $('#copy-text').onclick = (e) => copy(t().shareText(webCount, fmt(webBytes), whole(state.report.memory.installed)), e.currentTarget);
  dialog.showModal();
  await refresh();
}

async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    (document.querySelector('dialog[open]') ?? document.body).append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  const label = button.textContent;
  button.textContent = t().copied;
  setTimeout(() => (button.textContent = label), 1600);
}

/* ---------- events ---------- */

async function measureAgain() {
  const again = $('#again');
  again.disabled = true;
  again.textContent = t().measuring;
  try {
    await load(true);
    draw();
  } catch {
    showError();
  }
  again.disabled = false;
  again.textContent = t().again;
}

function showError() {
  $('#main').innerHTML = `<div class="error"><h1>${t().failed}</h1><p class="lead">${t().failedHelp}</p></div>`;
}

document.addEventListener('click', async (e) => {
  const lang = e.target.closest('[data-lang]');
  if (lang) {
    state.lang = lang.dataset.lang;
    remember.set('lang', state.lang);
    return draw();
  }
  const toggle = e.target.closest('.toggle');
  if (toggle) {
    const { app } = toggle.closest('li').dataset;
    state.open.has(app) ? state.open.delete(app) : state.open.add(app);
    draw();
    return document.querySelector(`li[data-app="${CSS.escape(app)}"] .toggle`)?.focus({ preventScroll: true });
  }
  switch (e.target.id) {
    case 'again': return measureAgain();
    case 'show-all': state.all = true; return draw();
    case 'clear': state.closed.clear(); return draw();
    case 'open-share': return openShare();
    case 'copy-command': return copy(COMMAND, e.target);
    case 'save-before': state.before = (await api('/api/before', { method: 'POST' })).before; return draw();
    case 'forget-before': await api('/api/before', { method: 'DELETE' }); state.before = null; return draw();
  }
});

document.addEventListener('change', (e) => {
  const li = e.target.matches('.apps .pick') && e.target.closest('li');
  if (!li) return;
  e.target.checked ? state.closed.add(li.dataset.app) : state.closed.delete(li.dataset.app);
  li.classList.toggle('closed', e.target.checked);
  paintClosed();
});

const tip = $('#tip');
document.addEventListener('pointermove', (e) => {
  const run = e.target.closest?.('.run');
  const li = e.target.closest?.('.apps > li');
  highlight(run?.dataset.run ?? li?.dataset.app ?? null);
  if (!run) return void (tip.hidden = true);
  const { run: id } = run.dataset;
  const info = allocate(state.report).runs.find((r) => r.id === id);
  const name = info.small ? `${t().smaller}` : (info.name ?? t().kinds[info.kind]);
  tip.innerHTML = `<b>${esc(name)}</b>${fmt(info.bytes)}${info.name || info.small ? `, ${t().kinds[info.kind].toLowerCase()}` : ''}`;
  tip.hidden = false;
  const box = tip.getBoundingClientRect();
  tip.style.left = `${Math.min(innerWidth - box.width - 8, e.clientX + 14)}px`;
  tip.style.top = `${e.clientY + 18 + box.height > innerHeight ? e.clientY - box.height - 12 : e.clientY + 18}px`;
});
document.addEventListener('focusin', (e) => highlight(e.target.closest?.('.apps > li')?.dataset.app ?? null));

const topWeb = () => state.report.apps.find((a) => a.kind === 'web' && a.options && (a.options.website || a.options.alternatives.length));
load(false).then(() => {
  const start = topWeb();
  if (start) state.open.add(start.id);
  draw();
}, showError);
