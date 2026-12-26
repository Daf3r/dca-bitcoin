// Mide el contraste del bloque de A con cada luz del valle: node contraste.mjs <js> <carpeta> <mundo|->
// El valle no cambia de luz hora a hora: tiene cinco (amanecer, día, tarde, noche y la de la lluvia). Se pinta cada una ya asentada y se cruza con la
// tinta que `cielo.js` pone en cada minuto del día. Deja los fondos sin letras (PNG) y un JSON; lo mide contraste.py.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [js, dir, mundo] = process.argv.slice(2), m = mundo === '-' ? '' : mundo;
const [boceto, css] = await Promise.all(['boceto.js', 'boceto.css'].map((n) => readFile(join(aqui, n), 'utf8')));
const b = await navegador(), t = await tele(b, { js, mundo: m, hora: 10, width: 960, height: 540 });
await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
await t.p.evaluate(async (css) => { await (await import('/boceto-tv.js')).pon('a', css); window.muestra('vale', 1); }, css);
const datos = await t.p.evaluate(async () => {
  const C = window.libroCielo, v = window.__valle, lienzo = document.querySelector('canvas.valle-3d'), raiz = document.documentElement, luces = {}, minutos = [], tintas = {};
  const c = (s) => getComputedStyle(document.querySelector(s)).color, q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); };
  for (let i = 0; i < 288; i++) {
    C.fijarHora(i / 12);
    minutos.push([i / 12, raiz.dataset.cielo, raiz.dataset.tinta]);
    if (!tintas[raiz.dataset.tinta]) { await new Promise((f) => setTimeout(f, 1500)); tintas[raiz.dataset.tinta] = { txt: c('.a-hora b'), txt2: c('.a-hora small'), sats: c('.b-saldo em') }; }
  }
  document.getElementById('tv-marco').hidden = false; // con el cuadro de la historia puesto, el valle no se pinta solo
  await new Promise((f) => setTimeout(f, 400));
  let casa;
  window.__tomaTV = (a) => (casa = a);
  v.ve('tv', 0.001);
  for (const k of ['amanecer', 'dia', 'tarde', 'noche', 'lluvia']) {
    v.cuadro({ t: 30, dt: 0.05, horas: [k], p: casa.p.toArray(), o: casa.o.toArray(), fov: casa.fov });
    luces[k] = lienzo.toDataURL('image/png');
  }
  return { luces, minutos, tintas, cajas: { hora: q('.a-hora'), saldo: q('.b-saldo'), turno: q('.a-turno > span') } };
});
for (const [k, d] of Object.entries(datos.luces)) await writeFile(`${dir}/luz-${m || 'valle'}-${k}.png`, Buffer.from(d.split(',')[1], 'base64'));
delete datos.luces;
await writeFile(`${dir}/colores-${m || 'valle'}.json`, JSON.stringify(datos));
console.log('listo', m || 'valle'); await t.cierra(); await b.close();
