// node build.mjs <modelsDir> <node_modules with three+esbuild> <fontsDir>  ->  ../b-3d.html (one file, no network)
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const [models, nm, fonts] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url));
const esbuild = await import(pathToFileURL(path.join(nm, 'esbuild/lib/main.js')).href);
const js = await (esbuild.build || esbuild.default.build)({ entryPoints: [path.join(here, 'main.js')], bundle: true, minify: true, format: 'esm', target: 'es2021', write: false, nodePaths: [nm], legalComments: 'none' });
const names = fs.readdirSync(models).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort(); let off = 0; const man = [], bins = [];
for (const n of names) { const j = JSON.parse(fs.readFileSync(`${models}/${n}.json`)); const b = fs.readFileSync(`${models}/${n}.bin`); j.off = off; off += b.length; bins.push(b); man.push(j); }
const pack = Buffer.concat(bins).toString('base64');
const f = (fam, file, w) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${fonts}/${file}`).toString('base64')}) format("woff2")}`;
const notice = `<!--\nthree.js ${JSON.parse(fs.readFileSync(path.join(nm, 'three/package.json'))).version}\n${fs.readFileSync(path.join(nm, 'three/LICENSE'), 'utf8')}\nFonts: Fraunces and Atkinson Hyperlegible Next, SIL Open Font License 1.1 (openfontlicense.org), Latin subset.\n${fs.readFileSync(`${fonts}/OFL.txt`, 'utf8').replace(/--+/g, '-')}\nModels, pictures, icons and sound are made for this project.\n-->`;
let h = fs.readFileSync(path.join(here, 'page.html'), 'utf8');
h = h.replace('<!--NOTICE-->', () => notice).replace('/*FONTS*/', () => f('Fra', 'fra.woff2', '400 900') + f('Atk', 'atk.woff2', '200 800')).replace('/*PACK*/', () => `window.__MAN=${JSON.stringify(man)};window.__PACK="${pack}";`).replace('/*CODE*/', () => js.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
fs.writeFileSync(path.join(here, '../b-3d.html'), h); console.log('b-3d.html', (h.length / 1e6).toFixed(2), 'MB; models', (off / 1e6).toFixed(2), 'MB raw; tris in pack', man.reduce((a, m) => a + m.tris, 0));
