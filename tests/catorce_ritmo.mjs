import assert from 'node:assert/strict';
import { costeDelLienzo } from '../app/static/sierra.js';

// Las muestras son los fotogramas de pantalla, no los que dibuja el agua.
// Los tirones al entrar o volver de una pestaña no cambian la resolución.
let t=0;
const medir=costeDelLienzo();
function paso(ms) { t+=ms; return medir(t); }
function serie(hz,ms) {
  for (let i=0;i<Math.ceil(hz*ms/1000);i++) paso(1000/hz);
  return paso(1000/hz);
}
for(const hz of [240,120,59,60,48]) assert.equal(serie(hz,6000),1);
assert.equal(serie(25,840),1);
assert.equal(paso(24000),1);
assert.equal(serie(30,1200),1);
assert.equal(serie(30,5600),.8);
assert.equal(serie(40,7000),.8);
assert.equal(serie(59,500),.8);
assert.equal(serie(59,5600),1);
assert.equal(serie(20,6200),.8);
for(let i=0;i<12;i++){medir(0);assert.equal(serie(60,500),.8);}
assert.equal(serie(119,6500),1);
console.log('306 · 20–240 Hz con recuperación, pausas y umbrales separados');
