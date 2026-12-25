// node build.mjs  ->  ../a-walk.html (one file, no network)
import { readFileSync as r, writeFileSync as w, readdirSync } from 'node:fs';
import { dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const d = dirname(fileURLToPath(import.meta.url)) + '/', b64 = f => r(d + 'fonts/' + f).toString('base64');
const js = readdirSync(d).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => r(d + f, 'utf8')).join('\n');
const fonts = [['Fraunces', 'fraunces-latin-700-normal.woff2'], ['Atkinson', 'atkinson-hyperlegible-next-latin-700-normal.woff2']]
  .map(([n, f]) => `@font-face{font-family:"${n}";font-weight:700;src:url(data:font/woff2;base64,${b64(f)}) format("woff2")}`).join('\n');
const lic = ['Fraunces', 'Atkinson'].map(n => `--- ${n} ---\n` + r(d + `fonts/OFL-${n}.txt`, 'utf8')).join('\n').replace(/--/g, '- -');
let h = r(d + 'shell.html', 'utf8');
for (const [k, v] of [['/*FONTS*/', fonts], ['/*JS*/', js], ['/*LICENCE*/', lic]]) h = h.split(k).join(v);
w(d + '../a-walk.html', h); console.log('a-walk.html', (h.length / 1024).toFixed(0) + ' kB');
