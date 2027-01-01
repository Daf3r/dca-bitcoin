// (660) La malla apretada: lo que se guarda es, punto por punto, lo que se lee. Con dos piezas, color, contorno y una orilla abierta; y la de cada mapa, tal como está en la app. Y (663) cuánto más que el valle de siempre se baja cada mapa: su código y su malla.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
import { aprieta } from '../valle3d/aprieta.mjs';
import { desaprieta } from '../valle3d/fuente/apretado.js';

/** Una bola con bultos (o media, si `media`), con su color por gajos. */
function bola(n, r, dx, media) {
  const P = [], N = [], C = [], I = [], id = (i, j) => i * (n + 1) + j;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const a = ((media ? 0.5 : 1) * Math.PI * i) / n, b = (2 * Math.PI * j) / n, x = Math.sin(a) * Math.cos(b), y = Math.cos(a), z = Math.sin(a) * Math.sin(b), k = r * (1 + 0.1 * Math.sin(b * 5) * Math.sin(a * 3));
    P.push(x * k + dx, y * k, z * k); N.push(x, y, z); C.push(j % 4 ? 0.8 : 0.1, i / n, 0.3);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) I.push(id(i, j), id(i, j + 1), id(i + 1, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1));
  return { P, N, C, I };
}
const a = bola(24, 3, 0), b = bola(16, 1.4, 5, true), corre = a.P.length / 3, junta = { P: [...a.P, ...b.P], N: [...a.N, ...b.N], C: [...a.C, ...b.C] };
/** Los triángulos de una malla, cada uno con lo de sus tres puntos, sin importar por cuál empieza ni en qué orden van. */
const fichas = (g, I, punto) => { const l = []; for (let i = 0; i < I.length; i += 3) { const v = [0, 1, 2].map((e) => punto(g, I[i + e])), k = v.indexOf([...v].sort()[0]), t = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]]; if (new Set(v.map((q) => q.split('/')[0])).size === 3) l.push(t.join(' ')); } return l.sort(); };
for (const [que, grupos, color] of [['dos piezas, con color y contorno', [a.I, b.I.map((i) => i + corre)], true], ['una, sin color', [[...a.I, ...b.I.map((i) => i + corre)]], false]]) {
  const fino = 48, gira = 63, cifra = (g, i) => `${[0, 1, 2].map((e) => Math.round(g.P[i * 3 + e] * fino))}/${color ? [[g.N, (v) => Math.round(v * gira)], [g.C, (v) => Math.round(Math.sqrt(v) * 255)]].map(([l, f]) => [0, 1, 2].map((e) => f(l[i * 3 + e]))).join() : ''}`;
  const { octetos, puntos, triangulos } = aprieta(color ? junta : { P: junta.P, N: junta.N }, grupos, { fino, gira }), w = desaprieta(new Uint8Array(octetos));
  assert.equal(w.I.length, triangulos * 3); assert.equal(w.P.length, puntos * 3); assert.equal(w.C.length, color ? puntos * 3 : 0);
  assert.deepEqual(fichas(w, w.I, cifra), fichas(junta, grupos.flat(), cifra), `${que}: no volvieron los mismos triángulos`);
  if (color) assert.deepEqual(fichas(w, w.I.slice(0, w.borde), cifra), fichas(junta, grupos[0], cifra), 'lo que lleva contorno no va primero');
  assert.ok(octetos.length < puntos * (color ? 9 : 7), `${que}: ${octetos.length} octetos para ${puntos} puntos`);
  console.log(`ok   ${que}: ${puntos} puntos en ${octetos.length} octetos`);
}
for (const f of fs.readdirSync(new URL('../app/static/', import.meta.url)).filter((n) => n.endsWith('.bin'))) {
  const l = new Uint8Array(fs.readFileSync(new URL(`../app/static/${f}`, import.meta.url))).buffer, [n] = new Uint32Array(l, 0, 1), dice = [];
  for (let k = 0; k < n; k++) {
    const w = desaprieta(new Uint8Array(l, ...new Uint32Array(l, 4 + k * 8, 2))), hay = w.P.length / 3;
    assert.ok(hay && w.I.length && w.I.every((i) => i < hay), `${f}, malla ${k}: un triángulo pide un punto que no está`);
    for (let i = 0; i < hay * 3; i += 3) { const q = Math.hypot(w.N[i], w.N[i + 1], w.N[i + 2]); assert.ok(Number.isFinite(w.P[i]) && q > 0.9 && q < 1.1, `${f}, malla ${k}: el punto ${i / 3} no tiene normal`); }
    dice.push(`${w.I.length / 3} triángulos`);
  }
  console.log(`ok   ${f}: ${dice.join(', ')}`);
}
/** Lo que cada mapa puede pesar de más, en KB. El del mundo remendado, el de la montaña tortuga y el de las islas los puso su encargo; el del reino es lo que pesa hoy, con aire. */
const DE_MAS = { reino: 168, remiendo: 120, tortuga: 120, islas: 120 }, SIN_MALLA = ['tortuga', 'islas'], pesa = (/** @type {string} */ f) => gzipSync(fs.readFileSync(new URL(`../app/static/${f}`, import.meta.url))).length / 1024;
for (const [mundo, tope] of Object.entries(DE_MAS)) {
  const mas = pesa(`valle-3d-${mundo}.js`) - pesa('valle-3d.js') + (SIN_MALLA.includes(mundo) ? 0 : pesa(`${mundo}.bin`)); // estos dos se dibujan enteros al abrir: no traen mallas guardadas
  assert.ok(mas < tope, `${mundo} se baja ${mas.toFixed(1)} KB más que el valle de siempre; el tope son ${tope}`);
  console.log(`ok   ${mundo}: ${mas.toFixed(1)} KB más que el valle de siempre (tope, ${tope})`);
}
// (901) Las islas traen a su tripulación después de pintar. Con ella, sus fiestas y sus obras también caben en el mismo tope.
{
  const todo = pesa('valle-3d-islas.js') - pesa('valle-3d.js') + ['los-diez', 'fiestas', 'obras', 'guardia'].reduce((a, n) => a + pesa(`valle-3d-${n}-islas.js`), 0);
  assert.ok(todo < DE_MAS.islas, `las islas, con todo lo suyo, bajan ${todo.toFixed(1)} KB más que el valle; el tope son ${DE_MAS.islas}`);
  console.log(`ok   islas, con su tripulación, sus fiestas y sus obras: ${todo.toFixed(1)} KB más que el valle`);
}
