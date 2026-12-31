#!/usr/bin/env node
// Tells the search engines that share IndexNow (Bing, Yandex, Seznam, Naver and others) which pages changed. Google does not take part.
// The key is public on purpose: it is a file of the site, and it only proves that whoever sends the list can publish there.
import { pathToFileURL } from 'node:url';

export const KEY = '4c81e0d2f6a94b7793be15d8027fa6c3';

/** Pages of a sitemap whose date is recent. A date goes up when somebody checks the page again. */
export function recent(xml, days = 3, now = Date.now()) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].filter(([, , date]) => now - Date.parse(date) < days * 864e5).map(([, url]) => url);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { SITE } = await import('./pages.js');
  const map = await fetch(`${SITE}sitemap.xml`, { cache: 'no-store' });
  if (!map.ok) throw new Error(`sitemap.xml answered ${map.status}`);
  const urlList = recent(await map.text());
  if (!urlList.length) {
    console.log('Nothing changed in the last days.');
  } else {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList }),
    });
    // 200 and 202 both mean received. A search engine being busy must not turn the publication red.
    console.log(`${urlList.length} addresses sent, answer ${res.status} ${res.ok ? '' : await res.text()}`);
  }
}
