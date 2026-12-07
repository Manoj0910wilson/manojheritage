// Submits every URL in the sitemap to IndexNow (Bing, Yandex and others). Run after a deploy: node scripts/indexnow.mjs
import { readFileSync } from 'node:fs';
const key = '94051e4a8b230c4d2046c300d11998d2';
const host = 'senvoraspices.com';
const urls = [...readFileSync('docs/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} URLs, HTTP ${res.status}`);
