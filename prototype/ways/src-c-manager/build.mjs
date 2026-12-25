// node build.mjs  -> ../c-manager.html (one file, no network)
import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';const d=path.dirname(fileURLToPath(import.meta.url));const r=f=>fs.readFileSync(path.join(d,f),'utf8');
const js='(()=>{\n'+['util.js','people.js','sim.js','land.js','props.js','scene.js','audio.js','main.js'].map(r).join('\n')+'\n})();';
const h=r('index.src.html').replace('/*CSS*/',()=>r('style.css')).replace('/*JS*/',()=>js);fs.writeFileSync(path.join(d,'..','c-manager.html'),h);console.log('c-manager.html',(h.length/1024).toFixed(0)+' KB');
