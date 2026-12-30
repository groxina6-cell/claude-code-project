// Bundles the demos and the libraries into one page: out/animations.html
import {build} from 'esbuild';
import fs from 'fs';
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const r = await build({entryPoints: [new URL('demos.js', import.meta.url).pathname], bundle: true, minify: true, format: 'esm', target: 'es2022', write: false, define: {'process.env.NODE_ENV': '"production"'}, legalComments: 'inline'});
const parts = {'/*ANIMATE_CSS*/': read('../node_modules/animate.css/animate.min.css'), '/*SPLITTING_CSS*/': read('../node_modules/splitting/dist/splitting.css'), '/*BUNDLE*/': r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')};
let html = read('index.html');
for (const [k, v] of Object.entries(parts)) html = html.replace(k, () => v);
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/animations.html', html);
console.log('out/animations.html', (html.length / 1e6).toFixed(2), 'MB');
