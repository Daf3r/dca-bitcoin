// Los cuadros de un vuelo de D, uno a uno y a compás (20 por segundo), sin el texto: lo pone pelicula.py encima, con los mismos tiempos.
//   node pelicula.mjs <js> <carpeta> <mundo|-> <hora> <toma.json> <desde> <hasta> [hora|sufijo|precio|turno…]   (lo último planta el letrero de la B)
// La cámara va de la portada a la toma y vuelve con la misma curva que usa la app (`entrePoses`: cúbica, arranca y frena suave).
import { readFile, writeFile } from 'node:fs/promises';
import { navegador, tele } from './estudio.mjs';
const [js, dir, mundo, hora, lista, desde, hasta, dice] = process.argv.slice(2), m = mundo === '-' ? '' : mundo, toma = JSON.parse(await readFile(lista, 'utf8'));
const b = await navegador(), t = await tele(b, { js, mundo: m, hora: +hora, width: 1280, height: 720 });
await t.p.exposeFunction('guarda', (n, d) => writeFile(`${dir}/${String(n).padStart(4, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')));
const t0 = Date.now();
await t.p.evaluate(async ({ toma, desde, hasta, hora, dice }) => {
  const T = window.__T, v = window.__valle, V = (q) => new T.Vector3(...q), lienzo = document.querySelector('canvas.valle-3d');
  document.getElementById('tv-marco').hidden = false; // con el cuadro de la historia puesto, el valle no se pinta solo
  await new Promise((f) => setTimeout(f, 300));
  if (dice) { const [h, s, p, ...q] = dice.split('|'), l = window.__prado; l.fijo(h, s, p); l.dice(q.map((x) => (x.startsWith('*') ? [x.slice(1), 'n'] : [x])), false); }
  let casa;
  window.__tomaTV = (a) => (casa = a);
  v.ve('tv', 0.001);
  const el = toma.tu && window.__armado.osos.todos.find((o) => o.quien === 'tu').obj.getWorldPosition(new T.Vector3());
  const alla = el ? { p: el.clone().add(V(toma.tu)), o: el.clone().add(V(toma.mira)), fov: toma.fov } : toma.de ? { p: casa.p.clone(), o: casa.o.clone().add(V(toma.o)), fov: casa.fov } : { p: V(toma.p), o: V(toma.o), fov: toma.fov };
  const { sale, vuela, queda } = toma.tiempos, curva = (x) => { const u = Math.min(1, Math.max(0, x)); return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; };
  // Lo de antes de `desde`, sin pintar: así cada parte sigue donde acabó la otra.
  for (let i = Math.max(0, desde - 20); i < hasta; i++) {
    const s = i / 20, k = s < sale + vuela + queda ? curva((s - sale) / vuela) : 1 - curva((s - sale - vuela - queda) / vuela), p = casa.p.clone().lerp(alla.p, k), o = casa.o.clone().lerp(alla.o, k), vx = Math.sin(s * 0.16) * 0.9 * (1 - k);
    v.cuadro({ t: 40 + s, dt: 0.05, p: [p.x + vx, p.y, p.z], o: o.toArray(), fov: casa.fov + (alla.fov - casa.fov) * k, pasa: hora, aguja: hora, ver: i >= desde });
    if (i < desde) continue;
    const d = await new Promise((f) => lienzo.toBlob((q) => { const r = new FileReader(); r.onload = () => f(r.result); r.readAsDataURL(q); }, 'image/jpeg', 0.93));
    await window.guarda(i, d);
  }
}, { toma, desde: +desde, hasta: +hasta, hora: +hora, dice });
console.log('cuadros', desde, hasta, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
await t.cierra(); await b.close();
