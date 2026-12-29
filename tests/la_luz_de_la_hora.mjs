// (872) La luz sigue la hora: los cuatro momentos de siempre quedan igual, ningún paso se nota, el sol y la luna no brincan de sitio, y lo que se lee sobre el cielo se lee tanto como antes.
// Son cuentas, en los tres mapas. Usa Three.js de valle3d: `npm ci --prefix valle3d`.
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

for (const mapa of ['', 'reino', 'remiendo']) {
  process.env.MUNDO = mapa;
  const { outputFiles } = await build({ stdin: { contents: "export * from './luz-del-dia.js'; export { LISTAS } from './horas.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname }, write: false, bundle: true, format: 'esm', logLevel: 'error' });
  const { luzDeLaHora, franjaDe, LISTAS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString('base64')}`), quien = mapa || 'valle';
  const srgb = (c) => c.clone().convertLinearToSRGB().toArray(), sobre = (l) => l.cielo.slice(1, 3).map((c) => lum(c.toArray()));

  // A su hora, los de siempre: ni un número distinto, salvo por dónde va el sol.
  for (const [k, h] of [['amanecer', 6], ['dia', 10], ['tarde', 17.4], ['noche', 21], ['noche', 0.5]]) {
    const { astroEn: _, ...a } = luzDeLaHora(h), { astroEn: __, ...b } = LISTAS[k], plano = (l) => Object.fromEntries(Object.entries(l).filter(([q]) => q !== 'cuarto').map(([q, v]) => [q, [v].flat().flatMap((x) => x.toArray?.() ?? x).map((x) => Math.round(x * 1e6))]));
    assert.deepEqual(plano(a), plano(b), `${quien}: a las ${h}, la luz de siempre (${k})`);
  }

  let color = [0, 0], sombra = [0, 0], astro = [0, 0];
  const peor = Object.fromEntries(['clara', 'oscura'].map((k) => [k, [99, 0]]));
  for (let h = 0; h < 24; h += PASO) {
    const a = luzDeLaHora(h), b = luzDeLaHora((h + PASO) % 24), ca = [...a.cielo, a.niebla].flatMap(srgb), cb = [...b.cielo, b.niebla].flatMap(srgb), c = Math.max(...ca.map((x, i) => Math.abs(x - cb[i]))) * 255, s = a.luzDe.angleTo(b.luzDe) * R, d = a.astroEn.angleTo(b.astroEn) * R;
    if (c > color[0]) color = [c, h];
    if (s > sombra[0]) sombra = [s, h];
    if (d > astro[0]) astro = [d, h];
    const t = g.libroCielo.tinta(h), v = Math.min(...sobre(a).map((x) => contraste(tono[t], x)));
    if (v < peor[t][0]) peor[t] = [v, h];
  }
  assert.ok(color[0] < 1.5, `${quien}: a las ${color[1].toFixed(2)}, un color cambia ${color[0].toFixed(2)} tonos en un paso`);
  assert.ok(sombra[0] < 0.08, `${quien}: a las ${sombra[1].toFixed(2)}, la sombra gira ${sombra[0].toFixed(3)} grados en un paso`);
  assert.ok(astro[0] < 0.05, `${quien}: a las ${astro[1].toFixed(2)}, el sol o la luna se corren ${astro[0].toFixed(3)} grados en un paso`);
  // Donde se cambia el sol por la luna, los dos van por debajo de las lomas.
  for (const h of [4.9, 18.7]) assert.ok(luzDeLaHora(h).astroEn.y < luzDeLaHora(18.3).astroEn.y, `${quien}: a las ${h}, escondidos`);
  // Lo que se lee sobre el cielo, contra lo que ya había en la tarde de siempre (la hora que menos contraste tiene).
  const antes = { clara: Math.min(...sobre(LISTAS.tarde).map((x) => contraste(tono.clara, x))), oscura: Math.min(...sobre(LISTAS.tarde).map((x) => contraste(tono.oscura, x))) };
  for (const k of ['clara', 'oscura']) assert.ok(peor[k][0] > Math.min(antes.clara, antes.oscura) - 0.12, `${quien}: a las ${peor[k][1].toFixed(2)}, la tinta ${k} se lee ${peor[k][0].toFixed(2)}, y en la tarde de siempre ${JSON.stringify(antes)}`);
  assert.deepEqual([4.99, 5, 6.99, 7, 16.49, 16.5, 18.99, 19].map(franjaDe), ['noche', 'amanecer', 'amanecer', 'dia', 'dia', 'tarde', 'tarde', 'noche']);
  console.log(`${quien}: en cinco segundos, a lo sumo ${color[0].toFixed(2)} tonos de color, ${sombra[0].toFixed(3)}° de sombra y ${astro[0].toFixed(3)}° de sol; tinta ${Object.entries(peor).map(([k, [v, h]]) => `${k} ${v.toFixed(2)} (${h.toFixed(2)})`).join(', ')}; antes ${antes.clara.toFixed(2)} y ${antes.oscura.toFixed(2)}`);
}
console.log('La luz de la hora: sin saltos.');
