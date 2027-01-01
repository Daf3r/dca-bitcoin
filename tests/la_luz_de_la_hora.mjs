// (872) La luz sigue la hora: los momentos de siempre conservan sus colores, ningún paso se nota, el sol y la luna no brincan de sitio, y lo que se lee sobre el cielo se lee tanto como antes.
// (873) El sol cruza: de mañana alumbra por la izquierda y de tarde por la derecha, y ni él ni la luna pasan por detrás del saldo de la tele.
// Son cuentas, en los cuatro mapas. Usa Three.js de valle3d: `npm ci --prefix valle3d`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

process.env.MUNDO = '';
const { build } = await import('../valle3d/mundos.mjs'), R = 180 / Math.PI, PASO = 5 / 3600;

// La tinta es la de la app, sacada de cielo.js sin navegador.
const nada = () => new Proxy(() => {}, { get: (t, k) => { if (k === Symbol.toPrimitive) return () => ''; if (!(k in t)) t[k] = nada(); return t[k]; }, apply: () => undefined, set: (t, k, v) => { t[k] = v; return true; } });
const g = { localStorage: { getItem: () => null, setItem() {} }, document: { documentElement: nada(), addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }, addEventListener() {}, dispatchEvent() {}, CustomEvent: class {}, setInterval() {}, setTimeout() {}, Intl, Date, Math, console };
Object.assign(g, { window: g, globalThis: g });
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), g);
const TINTA = { clara: '#fff6df', oscura: '#082c35' }, lin = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = ([r, v, a]) => 0.2126 * r + 0.7152 * v + 0.0722 * a;
const tono = Object.fromEntries(Object.entries(TINTA).map(([k, h]) => [k, lum([1, 3, 5].map((i) => lin(parseInt(h.slice(i, i + 2), 16) / 255)))])), contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

for (const mapa of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
  process.env.MUNDO = mapa;
  const { outputFiles } = await build({ stdin: { contents: "export * from './luz-del-dia.js'; export { LISTAS } from './horas.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname }, write: false, bundle: true, format: 'esm', logLevel: 'error' });
  const { luzDeLaHora, franjaDe, velo, LISTAS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), quien = mapa || 'valle';
  const srgb = (c) => c.clone().convertLinearToSRGB().toArray(), sobre = (l) => l.cielo.slice(1, 3).map((c) => lum(c.toArray()));

  // A su hora, los de siempre: ni un número distinto, salvo por dónde va el sol y de qué lado alumbra. «dia» queda solo para las fotos: en vivo, a las dos de la tarde se ponía verdoso. [873]
  for (const [k, h] of [['amanecer', 6.2], ['tarde', 17.5], ['noche', 21], ['noche', 0.5]]) {
    const { astroEn: _, luzDe: _d, lado: _l, ...a } = luzDeLaHora(h), { astroEn: __, luzDe: __d, lado: __l, ...b } = LISTAS[k], plano = (l) => Object.fromEntries(Object.entries(l).filter(([q]) => q !== 'cuarto').map(([q, v]) => [q, [v].flat().flatMap((x) => x.toArray?.() ?? x).map((x) => Math.round(x * 1e6))]));
    assert.deepEqual(plano(a), plano(b), `${quien}: a las ${h}, la luz de siempre (${k})`);
  }

  // De qué lado alumbra, y dónde se ve el disco en la tele de 1920 × 1080 (de los puntos del lienzo a los suyos): nunca detrás del saldo ni de sus renglones, que llegan a 799 × 355.
  for (const h of [6, 7, 8, 9, 10, 20, 21, 22]) assert.ok(luzDeLaHora(h).luzDe.x < -0.4, `${quien}: a las ${h}, por la izquierda`);
  for (const h of [14.2, 15, 16, 17, 18, 2.6, 3.5]) assert.ok(luzDeLaHora(h).luzDe.x > 0.4, `${quien}: a las ${h}, por la derecha`);
  const TELE = [1.1176, 0.030827, -28.645, -0.0077231, 1.1221, 106.59, -8.5777e-6, 1.577e-5], enTele = ({ astroEn: d }) => { const x = 960 + (d.x / -d.z) * 2015, y = 400 - (d.y / -d.z) * 2015, [a, b, c, e, f, g_, i, j] = TELE, w = i * x + j * y + 1; return [(a * x + b * y + c) / w, (e * x + f * y + g_) / w]; };
  for (let h = 0; h < 24; h += 0.05) {
    const [x, y] = enTele(luzDeLaHora(h));
    assert.ok(Math.hypot(Math.max(x - 799, 0), Math.max(y - 355, 0)) > 78, `${quien}: a las ${h.toFixed(2)}, el disco pasa por detrás del saldo (${x.toFixed(0)}, ${y.toFixed(0)})`);
    // (874) En el reino, tampoco toca la tarima que flota ni su cristal: baja por el hueco que queda entre ella y el castillo.
    if (quien === 'reino') for (const [x0, y0, x1, y1] of [[1640, 110, 1810, 205], [1700, 205, 1750, 242]]) assert.ok(Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)) > 70, `${quien}: a las ${h.toFixed(2)}, el disco toca la tarima (${x.toFixed(0)}, ${y.toFixed(0)})`);
  }

  let color = [0, 0], sombra = [0, 0], astro = [0, 0];
  const peor = Object.fromEntries(['clara', 'oscura'].map((k) => [k, [99, 0]]));
  for (let h = 0; h < 24; h += PASO) {
    const a = luzDeLaHora(h), b = luzDeLaHora((h + PASO) % 24), ca = [...a.cielo, a.niebla].flatMap(srgb), cb = [...b.cielo, b.niebla].flatMap(srgb), c = Math.max(...ca.map((x, i) => Math.abs(x - cb[i]))) * 255, s = a.luzDe.angleTo(b.luzDe) * R * Math.min(1, a.luzF), // sin luz no hay sombra que gire
       d = a.astroEn.angleTo(b.astroEn) * R * Math.min(1, a.haloF * 20); // ni halo que se corra
    if (c > color[0]) color = [c, h];
    if (s > sombra[0]) sombra = [s, h];
    if (d > astro[0]) astro = [d, h];
    const t = g.libroCielo.tinta(h), v = Math.min(...sobre(a).map((x) => contraste(tono[t], x)));
    if (v < peor[t][0]) peor[t] = [v, h];
  }
  assert.ok(color[0] < 0.6, `${quien}: a las ${color[1].toFixed(2)}, un color cambia ${color[0].toFixed(2)} tonos en un paso`);
  assert.ok(sombra[0] < 0.08, `${quien}: a las ${sombra[1].toFixed(2)}, la sombra gira ${sombra[0].toFixed(3)} grados en un paso`);
  assert.ok(astro[0] < 0.05, `${quien}: a las ${astro[1].toFixed(2)}, el sol o la luna se corren ${astro[0].toFixed(3)} grados en un paso`);
  // Donde se cambia el sol por la luna, los dos van por debajo de las lomas.
  for (const h of [4.69, 4.71, 19.04, 19.06]) assert.ok(luzDeLaHora(h).astroEn.y < luzDeLaHora(18.3).astroEn.y, `${quien}: a las ${h}, escondidos`);
  // Lo que se lee sobre el cielo: en el peor momento, más que en la tarde de siempre (1.4), y a las 5:00 y a las 16:30, cuando cambia la tinta, se leen las dos. [872]
  for (const k of ['clara', 'oscura']) assert.ok(peor[k][0] > 2.4, `${quien}: a las ${peor[k][1].toFixed(2)}, la tinta ${k} se lee ${peor[k][0].toFixed(2)}`);
  // Con el sol fuera no hay estrellas, y de mediodía a la tarde lo alto del cielo es azul: nunca más verde que azul.
  for (let h = 6; h < 17.75; h += 0.1) assert.ok(luzDeLaHora(h).estrellas < 0.05, `${quien}: a las ${h.toFixed(1)}, estrellas con el sol fuera`);
  for (let h = 9; h < 16.5; h += 0.1) for (const c of luzDeLaHora(h).cielo.slice(0, 3)) { const [, v, a] = srgb(c); assert.ok(a > v + 0.01, `${quien}: a las ${h.toFixed(1)}, el cielo se pone verdoso`); }
  // El velo de la tele es de ese cielo y sostiene la letra clara, desde el oro hasta la noche.
  for (let h = 16.5; h < 19; h += 0.1) { const v = contraste(tono.clara, lum(velo(luzDeLaHora(h)).split(' ').map((x) => lin(x / 255)))); assert.ok(v > 6.5, `${quien}: a las ${h.toFixed(1)}, el velo solo da ${v.toFixed(1)}`); }
  assert.deepEqual([4.99, 5, 6.99, 7, 16.49, 16.5, 18.99, 19].map(franjaDe), ['noche', 'amanecer', 'amanecer', 'dia', 'dia', 'tarde', 'tarde', 'noche']);
  console.log(`${quien}: en cinco segundos, a lo sumo ${color[0].toFixed(2)} tonos de color, ${sombra[0].toFixed(3)}° de sombra y ${astro[0].toFixed(3)}° de sol; tinta ${Object.entries(peor).map(([k, [v, h]]) => `${k} ${v.toFixed(2)} (${h.toFixed(2)})`).join(', ')}`);
}
console.log('La luz de la hora: sin saltos.');
