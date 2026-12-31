// Bundles the demos and the libraries into one page: out/animations.html
import {build} from 'esbuild';
import fs from 'fs';
import {fileURLToPath} from 'url';
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const r = await build({entryPoints: [fileURLToPath(new URL('demos.js', import.meta.url))], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, define: {'process.env.NODE_ENV': '"production"'}, legalComments: 'inline'});
const parts = {'/*ANIMATE_CSS*/': read('../node_modules/animate.css/animate.min.css'), '/*SPLITTING_CSS*/': read('../node_modules/splitting/dist/splitting.css'), '/*BUNDLE*/': r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')};
let html = read('index.html');
for (const k of Object.keys(parts)) if (html.split(k).length !== 2) throw new Error(`index.html must contain ${k} exactly once`);
for (const [k, v] of Object.entries(parts)) html = html.replace(k, () => v);
const out = new URL('../out/', import.meta.url); // the project's out folder, wherever the script is started
fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(new URL('animations.html', out), html);
console.log('out/animations.html', (Buffer.byteLength(html) / 1e6).toFixed(2), 'MB');
