// (652) La subida al reino se cree y se ve: ningún saldo deja a «Tú» detrás de una puerta, su cara y los 76 faroles se ven en todo el camino, desde el monitor y
// desde el teléfono, y ni el globo ni las cabinas rozan la montaña; y sus vecinos se mueven sin tirones. Sin navegador: rayos contra las mallas de verdad. Necesita npm ci --prefix valle3d.
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.MUNDO ??= 'reino';
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
// Lo que solo tiene un mundo se mira si lo trae: cada archivo de su carpeta, con lo que se toma de él.
const FUENTE = fileURLToPath(new URL('../valle3d/fuente', import.meta.url)), SUYO = { 'gente.js': 'deVerdad', 'engalana.js': 'engalana', 'fiestas-reino.js': 'colgaderos, sitiosDePano', 'taller.js': 'ANCLAS', 'decorado.js': 'PUESTA', 'gestos-mundo.js': 'contesta', 'puestos.js': 'PUESTOS' };
const LO_SUYO = process.env.MUNDO ? `${Object.entries(SUYO).filter(([de, que]) => existsSync(join(FUENTE, String(process.env.MUNDO), de)) && readFileSync(join(FUENTE, String(process.env.MUNDO), de), 'utf8').includes(que.split(',')[0])).map(([de, que]) => `export { ${que} } from './${process.env.MUNDO}/${de}'; `).join('')}export { momentos } from './momentos.js'; export { vida } from './vida.js'; export { FIJOS } from './camina.js'; export { HUERTO } from './mundo.js'; ` : '';
const { build } = await import('../valle3d/mundos.mjs'), { outputFiles } = await build({
  stdin: { contents: LO_SUYO + "export { GATO, LETREROS } from './mundo.js'; export * from './terreno.js'; export { OCULTOS } from './monte.js'; export * as CIMA from './otra-orilla.js'; export { refugios, caminoEncendido, rio, caras } from './ladera.js'; export { sitios } from './postes.js'; export * as G from './globo.js'; export { CABINA, enElCable, ESTACION } from './teleferico.js'; export * as T from 'three';", resolveDir: FUENTE },
  write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'subida-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const v = await import(pathToFileURL(archivo).href), { T, G, CABINA, OCULTOS, PARADAS, largos, enLargo, enCamino, altura } = v;
await rm(casa, { recursive: true });
const L = largos.at(-1), tapado = (/** @type {number} */ s) => OCULTOS.some((/** @type {number[]} */ [a, b]) => s > a && s < b), { hypot, abs, max } = Math;

// ── (663) Se anda: el camino nunca baja, y donde no hay escalones ninguna cuesta pasa de 26 grados ──
{
  const { enLargo: en } = v, cuestas = Array.from({ length: Math.floor((L - 1) * 2) }, (_, i) => { const a = en(i / 2).p, b = en(i / 2 + 1).p; return [(Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)) * 180) / Math.PI, i / 2]; }).sort((a, b) => b[0] - a[0]);
  cumple(cuestas.at(-1)[0] > -2.5, `el camino nunca baja (${Math.min(0, cuestas.at(-1)[0]).toFixed(1)}°)`);
  if (process.env.MUNDO === 'remiendo') cumple(cuestas[0][0] < 26, `la cuesta más parada es de ${cuestas[0][0].toFixed(0)}° (en ${cuestas[0][1]} m)`);
}

// ── La regla de las puertas: esos metros se andan, pero no se cuentan ──
for (const campos of [3, 2, 1]) {
  const s = Array.from({ length: 20001 }, (_, i) => enCamino(i / 20000, campos).s), malos = s.filter(tapado), baja = s.findIndex((q, i) => i && q < s[i - 1]);
  cumple(!malos.length && baja < 0, `con ${campos} campamento${campos > 1 ? 's' : ''}, de veinte mil saldos ninguno queda detrás de una puerta (${malos.length}) ni camino abajo (${baja < 0 ? 0 : baja})`);
  const meta = PARADAS.slice(-campos).map((/** @type {number} */ p, /** @type {number} */ i) => abs(enCamino((i + 1) / campos, campos).s - p) + abs(enCamino((i + 1) / campos - 1e-7, campos).s - p));
  cumple(Math.max(...meta.map((/** @type {number} */ d, /** @type {number} */ i) => (i < campos - 1 ? d - 4.5 : d))) < 0.1, `con ${campos}, cada campamento cae en su altitud`);
}
if (OCULTOS.length) {
  const s = Array.from({ length: 1001 }, (_, i) => enCamino(i / 1000).s), saltos = s.slice(1).map((q, i) => [q - s[i], s[i], q]).filter(([d]) => d > 5);
  cumple(OCULTOS.every((/** @type {number[]} */ [a, b]) => saltos.filter(([, de, en]) => de <= a + 0.01 && en >= b - 0.01).length === 1), `cada puerta se cruza de una vez: ${saltos.map(([, a, b]) => `${a.toFixed(0)}→${b.toFixed(0)} m`).join(', ')}`);
  const pasos = Array.from({ length: Math.ceil(L * 4) }, (_, i) => enLargo(i / 4).p), brinco = Math.max(...pasos.slice(1).map((p, i) => p.distanceTo(pasos[i])));
  cumple(brinco < 0.4, `andando, las puertas se pasan sin saltos (${brinco.toFixed(2)} m por cada cuarto)`);
}

// ── Lo que se levanta: el suelo, la peña con sus murallas y sus casas, y lo del camino. El rastrillo no: sube cuando llega «Tú» ──
const cara = new T.MeshBasicMaterial({ side: T.DoubleSide }), mallas = [new T.Mesh(v.mallaTerreno(), cara)];
const solida = (/** @type {any} */ q) => q.isMesh && !q.isInstancedMesh && !q.isSkinnedMesh && ![q.material].flat()[0].transparent;
const mete = (/** @type {any} */ o) => o?.traverse?.((/** @type {any} */ q) => {
  if (!solida(q)) return;
  q.updateWorldMatrix(true, false);
  const g = q.geometry.clone(), { dato } = g.attributes, ix = g.index ? [...g.index.array] : Array.from({ length: g.attributes.position.count }, (_, i) => i), deja = [];
  for (let i = 0; i < ix.length; i += 3) if (dato?.getX(ix[i]) !== 7) deja.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setIndex(deja);
  mallas.push(new T.Mesh(g.applyMatrix4(q.matrixWorld), cara));
});
for (const o of Object.values(v.refugios())) mete(o);
mete(v.caminoEncendido());
/** Los triángulos por casillas de 4 m en planta: un rayo solo mira las que cruza. @type {Map<string, number[][]>} */
const casillas = new Map(), LADO = 4, en = (/** @type {number} */ q) => Math.floor(q / LADO);
const puntos = [];
{
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  mallas.forEach((m, k) => {
    const p = m.geometry.attributes.position, ix = m.geometry.index.array;
    for (let i = 0; i < ix.length; i += 3) {
      a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]);
      const t = [...a.toArray(), ...b.toArray(), ...c.toArray()];
      for (let x = en(Math.min(a.x, b.x, c.x)); x <= en(max(a.x, b.x, c.x)); x++) for (let z = en(Math.min(a.z, b.z, c.z)); z <= en(max(a.z, b.z, c.z)); z++) { const q = `${x},${z}`; (casillas.get(q) ?? casillas.set(q, []).get(q))?.push(t); }
      if (!k) continue;
      const n = Math.min(9, Math.ceil(max(a.distanceTo(b), b.distanceTo(c), a.distanceTo(c)) / 0.8));
      for (let s = 0; s <= n; s++) for (let u = 0; u <= n - s; u++) puntos.push([0, 1, 2].map((e) => (t[e] * s + t[e + 3] * u + t[e + 6] * (n - s - u)) / n));
    }
  });
}
for (let x = -60; x < 100; x += 1.5) for (let z = -40; z < 120; z += 1.5) puntos.push([x, altura(x, z), z]);

// ── La cara de «Tú», entera, desde las dos cámaras ──
const ray = new T.Ray(), d = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), O = new T.Vector3();
/** ¿Llega el rayo de `o` a `q` sin tocar nada? */
const libre = (/** @type {any} */ o, /** @type {any} */ q) => {
  const lejos = q.distanceTo(o), vistas = new Set();
  ray.set(o, d.subVectors(q, o).normalize());
  for (let s = 0; s <= lejos; s += 0.9) {
    const k = `${en(o.x + ray.direction.x * s)},${en(o.z + ray.direction.z * s)}`;
    if (vistas.has(k)) continue;
    vistas.add(k);
    for (const t of casillas.get(k) ?? []) if (ray.intersectTriangle(A.fromArray(t), B.fromArray(t, 3), C.fromArray(t, 6), false, O) && O.distanceTo(o) < lejos) return false;
  }
  return true;
};
const CARA = [[0, 4.9], [-1.7, 4.7], [1.7, 4.7], [0, 6.8]], CUERPO = [...CARA, [-2, 3.3], [2, 3.3], [-0.9, 0.8], [0.9, 0.8]];
for (const [desde, o] of /** @type {[string, any][]} */ ([['el monitor', new T.Vector3(0, 23.82, 220)], ['el teléfono', new T.Vector3(-102, 45, 200)]])) {
  const asoma = (/** @type {number} */ s, /** @type {number[][]} */ l) => {
    const { p } = enLargo(s), dir = new T.Vector3().subVectors(o, p).setY(0).normalize(), w = new T.Vector3(dir.z, 0, -dir.x);
    return l.filter(([x, y]) => libre(o, p.clone().addScaledVector(w, x).addScaledVector(dir, 1.4).setY(p.y + y))).length;
  };
  const metros = Array.from({ length: Math.floor(L) + 1 }, (_, i) => i).filter((s) => !tapado(s)), parte = metros.filter((s) => asoma(s, CARA) < CARA.length);
  cumple(!parte.length, `desde ${desde}, la cara de «Tú» se ve entera en los ${metros.length} metros que cuentan${parte.length ? `, menos en ${parte.join(', ')}` : ''}`);
  // Cada farol es una semana del libro: se tiene que ver el suyo.
  const ocultos = v.sitios().map((/** @type {any} */ f, /** @type {number} */ i) => { const p = new T.Vector3(f.x, f.y + 0.98, f.z); return libre(o, p.addScaledVector(o.clone().sub(p).normalize(), 0.35)) ? -1 : i; }).filter((/** @type {number} */ i) => i >= 0);
  cumple(!ocultos.length, `desde ${desde}, se ven los ${v.sitios().length} faroles${ocultos.length ? `, menos ${ocultos.join(', ')}` : ''}`);
  const enteros = PARADAS.slice(1).map((/** @type {number} */ s) => asoma(s, CUERPO));
  // Desde el teléfono, en el mundo remendado la tela le tapa las botas en 100k: ahí basta con la cara, los brazos y el cuerpo.
  const basta = process.env.MUNDO === 'remiendo' && desde === 'el teléfono' ? 6 : CUERPO.length;
  cumple(enteros.every((/** @type {number} */ n) => n >= basta), `desde ${desde}, de cuerpo entero en los tres campamentos (${enteros.join(', ')} de ${CUERPO.length})`);
}

/** A cuánto está lo primero que toca un rayo corto, o `lejos`. */
const toca = (/** @type {number[]} */ o, /** @type {number[]} */ hacia, /** @type {number} */ lejos) => {
  ray.set(new T.Vector3(...o), new T.Vector3(...hacia));
  let m = lejos;
  const vistas = new Set(Array.from({ length: Math.ceil(lejos * 2) + 1 }, (_, i) => `${en(o[0] + (hacia[0] * i) / 2)},${en(o[2] + (hacia[2] * i) / 2)}`));
  for (const k of vistas) for (const t of casillas.get(k) ?? []) if (ray.intersectTriangle(A.fromArray(t), B.fromArray(t, 3), C.fromArray(t, 6), false, O)) m = Math.min(m, O.distanceTo(ray.origin));
  return m;
};

// ── (866) Sentado en la cumbre: se ve a los tres y lo de abajo, y el vuelo hasta allá no se mete en la montaña ──
{
  const { asiento, vuelo } = v.CIMA, c = v.rellanos.osos, tres = [[1.56, 1.73, 6.7], [-3.99, -0.03, 5.4], [2.24, -1.89, 4.5]].map(([x, z, alto]) => new T.Vector3(c.x + x, c.y + alto * 0.72, c.z + z)), malos = [];
  const portada = { p: new T.Vector3(0, 23.82, 220), o: new T.Vector3(0, 30, 0), fov: 30, aire: 0 }, D = new T.Vector3(), W = new T.Vector3(), U = new T.Vector3(0, 1, 0);
  /** Cuánto hay libre por delante: la menor de quince miradas, dentro de lo que se ve. */
  const delante = (/** @type {any} */ q) => { D.subVectors(q.o, q.p).normalize(); W.crossVectors(D, U).normalize(); return Math.min(...[-0.62, -0.3, 0, 0.3, 0.62].flatMap((x) => [-0.3, 0, 0.35].map((y) => toca(q.p.toArray(), D.clone().addScaledVector(W, x).addScaledVector(U, y).normalize().toArray(), 6)))); };
  let cerca = 9;
  for (const as of [0.46, 0.75, 1, 1.6, 1.78, 2.4]) {
    const fin = asiento(as), ve = tres.filter((q) => libre(fin.p, q)).length;
    if (ve < 3) malos.push(`a ${as}: se ven ${ve} de 3`);
    for (let k = 0.5; k <= 1.001; k += 0.01) { const q = vuelo(portada, fin, Math.min(1, k), true), n = delante(q); cerca = Math.min(cerca, n); if (n < 2) malos.push(`a ${as}, en ${k.toFixed(2)} del vuelo hay algo a ${n.toFixed(1)} m`); }
  }
  cumple(!malos.length, `desde la cumbre se ve a los tres, y el vuelo pasa libre (lo más cerca, ${cerca.toFixed(1)} m)${malos.length ? `: ${malos.length} mal; ${malos.slice(0, 5).join('; ')}` : ''}`);
}

// ── Los letreros de las etapas, donde el camino va sobre un muro: cada sitio de la lista ──
if (v.LETREROS.sobre.length) {
  const cams = [new T.Vector3(0, 23.82, 220), new T.Vector3(-102, 45, 200)], W = new T.Vector3();
  // (600) Los escondites del gato que en este mundo quedan en otra parte.
  for (const [id, { en: [x, y, z] }] of Object.entries(v.GATO)) {
    if ((process.env.MUNDO === 'remiendo' ? ['tejado', 'barca', 'carrete'] : process.env.MUNDO === 'islas' ? ['tejado', 'rosada', 'barca'] : []).includes(id)) continue; // en el pueblo, en la laguna y en el telar (686), que aquí no están armados: los mide nada_flota.mjs
    const piso = id === 'estacion' ? y - v.ESTACION.y - 0.06 /* las tablas del andén */ : toca([x, y + 1, z], [0, -1, 0], 3) - 1, ve = cams.map((o) => [0.5, 0.9, 1.3].flatMap((h) => [-0.35, 0, 0.35].map((a) => libre(o, W.set(x + a, y + h, z).clone()))).filter(Boolean).length);
    cumple(abs(piso) < 0.2 && ve[0] > 5, `el gato, en «${id}», pisa firme (${piso.toFixed(2)} m) y se ve (${ve.join(' y ')} de 9)`);
  }
  // (902) En las islas la tripulación va y viene: cuentan sus puestos.
  const caras = (v.PUESTOS?.filter((/** @type {any} */ q) => q.rincon !== 'bodega').map((/** @type {any} */ q) => [q.x, q.y + 0.74 * q.talla, q.z]) ?? v.caras()).map((/** @type {number[]} */ c) => new T.Vector3(...c)), malos = [];
  for (const [s, lado, sube] of v.LETREROS.sobre) {
    const { p, i } = enLargo(s), { w } = v.camino[i], n = hypot(w.x, w.z), x = p.x + (w.x / n) * lado, y = p.y + sube, z = p.z + (w.z / n) * lado;
    if (abs(toca([x, y + 1, z], [0, -1, 0], 3) - 1) > 0.15) malos.push(`${s}: no pisa`);
    if ([2.05, 2.55, 3.1].some((h) => toca([x - 1.5, y + h, z], [1, 0, 0], 3) < 3)) malos.push(`${s}: algo atraviesa la tabla`);
    cams.forEach((o, k) => {
      const ve = [-1.3, -0.65, 0, 0.65, 1.3].flatMap((a) => [2.05, 2.55, 3.05].map((h) => libre(o, W.set(x + a, y + h, z + 0.35).clone()))).filter(Boolean).length;
      if (ve < (k ? 10 : 14)) malos.push(`${s}: solo se ve en ${ve} de 15`);
      for (const c of caras) {
        const f = (z - o.z) / (c.z - o.z);
        if (f > 0.5 && f < 1 && abs(o.x + (c.x - o.x) * f - x) < 2 && abs(o.y + (c.y - o.y) * f - y - 2.55) < 1.2) malos.push(`${s}: le tapa la cara a alguien`);
      }
    });
  }
  cumple(!malos.length, `los ${v.LETREROS.sobre.length} sitios para un letrero sobre el muro pisan firme, se ven y no tapan a nadie${malos.length ? `, menos ${malos.join('; ')}` : ''}`);
  // (663) Y alcanzan: donde el camino va sobre un muro o un puente, siempre hay uno cerca. Si no, el letrero de esa etapa queda bajo tierra, y la cámara va a buscarlo ahí.
  const lejos = Array.from({ length: Math.floor(L) }, (_, s) => s).filter((s) => v.camino[enLargo(s).i].que && !tapado(s) && !v.LETREROS.sobre.some((/** @type {number[]} */ [q]) => abs(q - s) <= 16));
  cumple(!lejos.length, `y ningún metro del camino queda sin sitio cerca${lejos.length ? `, menos ${lejos.join(', ')}` : ''}`);
}

// ── (654) Lo que se cuelga en las fiestas grandes: ni metido en la piedra ni en el aire. Si la obra cambia de sitio, aquí salen los números nuevos (fiestas-reino.js: `SEPARA` y `PANZAS`) ──
if (v.sitiosDePano) {
  /** Cuánto aire hay detrás de un punto, hacia adentro del muro; negativo, metido. */
  const aire = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ nx, /** @type {number} */ nz) => toca([x + nx * 3, y, z + nz * 3], [-nx, 0, -nz], 12) - 3;
  const metidos = /** @type {string[]} */ ([]), sueltos = /** @type {string[]} */ ([]), roces = /** @type {string[]} */ ([]);
  v.sitiosDePano(true).forEach((/** @type {number[]} */ [x, y, z, ry, w, h], /** @type {number} */ i) => {
    const nx = Math.sin(ry), nz = Math.cos(ry);
    let menos = 9, mas = -9;
    for (let t = 0; t <= 1; t += 0.05) for (const u of [-0.5, -0.25, 0, 0.25, 0.5]) {
      const q = aire(x + nz * u * w, y - 0.1 - t * (h + (1 - abs(u) * 2) * w * 0.42), z - nx * u * w, nx, nz);
      if (q > -0.9) menos = Math.min(menos, q); // lo que está más de 0.9 por delante no es el muro: una antorcha, un pino
      if (t < 0.1) mas = max(mas, q);
    }
    if (menos < 0.05) metidos.push(`${i}: le faltan ${(0.12 - menos).toFixed(2)}`);
    if (mas > 1.5) sueltos.push(`${i}: a ${mas.toFixed(1)} m`);
  });
  cumple(!metidos.length && !sueltos.length, `los ${v.sitiosDePano(true).length} paños cuelgan pegados a su muro sin rozarlo${[...metidos, ...sueltos].length ? `, menos ${[...metidos, ...sueltos].join('; ')}` : ''}`);
  const G2 = v.colgaderos();
  G2.forEach((/** @type {any[]} */ [a, b], /** @type {number} */ i) => {
    let p = 9;
    for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) {
      const k = 4 * t * (1 - t), s = (a.panza ?? 0) * k, n = hypot(a[3] + b[3], a[4] + b[4]) || 1, nx = (a[3] + b[3]) / n, nz = (a[4] + b[4]) / n, m = (/** @type {number} */ e) => a[e] + (b[e] - a[e]) * t;
      const q = aire(m(0) + s * nx, m(1) - 0.42 * k, m(2) + s * nz, nx, nz);
      if (q > -1.4) p = Math.min(p, q / k);
    }
    if (p < 0.12) roces.push(`${i}: ${(0.14 - p).toFixed(2)}`);
  });
  cumple(!roces.length, `las ${G2.length} guirnaldas libran el muro${roces.length ? `, menos ${roces.join('; ')}` : ''}`);
}
// Cada fiesta se arma entera, y al terminar no queda nada suyo. (665) También las del mundo remendado, que no cuelga paños. (902) Las de las islas se cuelgan del barco: necesitan tenerlo puesto.
if (v.engalana) {
  const g = v.engalana(), cuenta = () => { let n = 0; g.grupo.traverse((/** @type {any} */ q) => { if (!q.geometry) return; n += ((q.geometry.index?.count ?? q.geometry.attributes.position.count) / 3) * (q.isInstancedMesh ? q.count : 1); if (q.geometry.attributes.position.array.some(Number.isNaN)) n = Number.NaN; }); return Math.round(n); };
  if (process.env.MUNDO === 'islas') new T.Scene().add(v.refugios().malla, g.grupo);
  v.rio(); // (843) la montaña tortuga: su caparazón se arma aquí, y las luces de la fiesta se le pegan
  // Lo que va en el mismo grupo sin ser de la fiesta (la cría de la montaña tortuga) no cuenta.
  g.pon({}, true);
  const siempre = cuenta();
  const pesan = ['navidad', 'santa', 'calla', 'pascua', 'agosto', 'patria', 'difuntos', ''].map((de) => { g.pon({ de, meta: !de }, true); return [de || 'meta', cuenta() - siempre]; });
  cumple(pesan.every(([, n]) => Number(n) > 1000 && Number(n) < 160_000), `cada fiesta, con lo suyo: ${pesan.map(([de, n]) => `${de}, ${n} triángulos`).join('; ')}`);
  g.pon({}, false);
  for (let i = 0; i < 1000; i++) g.mueve(1 / 60);
  cumple(cuenta() === siempre, 'y al terminar se descuelga y no queda nada');
}

// ── El aire: el globo y las cabinas del teleférico ──
const { CANASTA, TALLA } = G, q = new T.Vector3(), junto = (/** @type {number[]} */ p) => p.map((n) => n.toFixed(0)).join(', ');
/** @type {(number | number[])[]} */ let tela, /** @type {any} */ canasta;
for (const cual of [0, 1]) {
  tela = [99, 0, []]; canasta = [99, 0, []];
  for (let t = 62; t < 330; t += 2) {
    G.enLaRuta(t, cual, q);
    for (const p of puntos) {
      const r = hypot(p[0] - q.x, p[2] - q.z) / TALLA, h = (p[1] - q.y) / TALLA;
      if (r > 14 || h <= 0 || h >= CANASTA.boca + 10) continue;
      if (h > CANASTA.boca) { const e = (r - G.radioDeLaTela(h - CANASTA.boca)) * TALLA; if (e < Number(tela[0])) tela = [e, t, p]; } else { const e = (r - CANASTA.r) * TALLA; if (e < canasta[0]) canasta = [e, t, p]; }
    }
  }
  cumple(Number(tela[0]) > 0.8 && canasta[0] > 0.8, `globo, vuelta ${cual ? 'corta' : 'larga'}: ${Number(tela[0]).toFixed(1)} m a la tela (segundo ${tela[1]}, junto a ${junto(/** @type {number[]} */ (tela[2]))}) y ${canasta[0].toFixed(1)} a la canasta (segundo ${canasta[1]}, junto a ${junto(canasta[2])})`);
}
{
  let cab = /** @type {any} */ ([99, 0, []]);
  const s0 = v.enElCable(0), s1 = v.enElCable(1), dx = s1.x - s0.x, dz = s1.z - s0.z, D = hypot(dx, dz);
  for (const lado of [-1, 1]) for (let u = 0.08; u < 0.93; u += 0.01) {
    const p0 = v.enElCable(u, lado);
    for (const p of puntos) {
      if (p[1] < p0.y + CABINA.y0 || p[1] > p0.y + 0.4) continue;
      const x = p[0] - p0.x, z = p[2] - p0.z, e = max(abs(x * dx + z * dz) / D - CABINA.D / 2, abs(x * dz - z * dx) / D - CABINA.W / 2);
      if (e < cab[0]) cab = [e, u, p];
    }
  }
  // Lo más justo es la ladera junto a la estación de abajo, igual que en el valle de siempre (0.4 m).
  cumple(cab[0] > 0.25, `teleférico: ${cab[0].toFixed(1)} m a las cabinas (al ${(cab[1] * 100).toFixed(0)} % del recorrido, junto a ${junto(cab[2])})`);
}
// ── Los vecinos, de cerca: un minuto y medio de gestos, a treinta cuadros por segundo. Ni la cabeza ni las patitas dan un tirón (la que saluda se agita a propósito, como en la plaza), y lo que llevan va en la mano ──
if (v.deVerdad) {
  const w = new T.Vector3(), peor = [0, ''], suelta = [0, ''];
  for (const s of v.deVerdad()) {
    const piel = s.obj.children.find((/** @type {any} */ q) => q.isSkinnedMesh), h = piel.skeleton.bones, antes = new Map();
    let agarra = null, saludo = -9;
    for (let i = 0; i < 2700; i++) {
      const t = 40 + i / 30;
      const hace = v.contesta(s.quien, PARADAS[1], t);
      if (hace.saluda) saludo = i;
      s.anima(t, hace);
      s.obj.updateMatrixWorld(true);
      for (const k of [2, 11, 12]) {
        const p = h[k].getWorldPosition(w).clone(), [a, b] = antes.get(k) ?? [], tiron = a && b ? p.clone().sub(a).sub(a.clone().sub(b)).length() * 30 : 0;
        if (tiron > peor[0] && !(k === 11 && i - saludo < 3)) peor.splice(0, 2, tiron, `${s.quien}, hueso ${k}, segundo ${t.toFixed(1)}`);
        antes.set(k, [p, a]);
      }
      if (['guarda', 'herrera', 'jardinera'].includes(s.quien)) { // lo suelto, visto desde la palma: no se mueve
        const q = h[8].getWorldPosition(new T.Vector3()); h[12].worldToLocal(q);
        agarra ??= q.clone();
        const d = q.distanceTo(agarra); if (d > suelta[0]) suelta.splice(0, 2, d, `${s.quien}, segundo ${t.toFixed(1)}`);
      }
    }
  }
  cumple(peor[0] < 0.6, `los ${v.deVerdad().length} vecinos, de cerca, se mueven sin tirones (${peor[0].toFixed(2)} m/s de un cuadro a otro: ${peor[1]})`);
  cumple(suelta[0] < 0.001, `lo que llevan no se despega de la mano (${(suelta[0] * 1000).toFixed(1)} mm)`);
}
// ── (653) El huerto de la abuela, en su prado: ni el camino ni nada de la montaña le pasa por encima ──
if (v.HUERTO) {
  const H = v.HUERTO, co = Math.cos(H.ry), se = Math.sin(H.ry), aire = (/** @type {number} */ x, /** @type {number} */ z) => { const a = x - H.x, b = z - H.z; return hypot(max(abs(a * co - b * se) - H.an / 2, 0), max(abs(a * se + b * co) - H.al / 2, 0)); };
  const [losas, d] = v.camino.map((/** @type {any} */ n) => [n, aire(n.p.x, n.p.z)]).sort((/** @type {any} */ a, /** @type {any} */ b) => a[1] - b[1])[0], obra = [9, ''], q = new T.Vector3();
  const pie = new T.Group(); pie.add(v.refugios().malla, v.caminoEncendido()); pie.updateMatrixWorld(true);
  pie.traverse((/** @type {any} */ o) => { const g = o.geometry?.attributes.position; for (let i = 0; g && i < g.count; i++) { q.fromBufferAttribute(g, i).applyMatrix4(o.matrixWorld); const k = q.y < 6 ? aire(q.x, q.z) : 9; if (k < Number(obra[0])) { obra[0] = k; obra[1] = `${q.x.toFixed(1)}, ${q.z.toFixed(1)}`; } } });
  cumple(d > 2.2 && Number(obra[0]) > 0.4, `el huerto queda a ${d.toFixed(2)} m del medio del camino (en ${losas.p.x.toFixed(1)}, ${losas.p.z.toFixed(1)}) y a ${Number(obra[0]).toFixed(2)} m de lo que hay levantado${obra[1] ? ` (en ${obra[1]})` : ''}`);
}
// ── (654) Lo que el reino saca a la plaza en cada escena: un minuto entero sin que nadie lo toque, y lejos de lo demás ──
if (v.PUESTA) {
  /** Cuánto queda libre entre un punto y un rectángulo de la planta [x0, x1, z0, z1]. */
  const afuera = (/** @type {number} */ x, /** @type {number} */ z, /** @type {number[]} */ [a, b, c, d]) => hypot(max(a - x, 0, x - b), max(c - z, 0, z - d)), escenas = Object.keys(v.PUESTA);
  /** @type {[number, string][]} */
  const oso = [], cosa = [];
  let hay = 0;
  for (const k of escenas) {
    const gente = v.vida(), raiz = new T.Group();
    gente.crecen('2026-12-24');
    const m = v.momentos(gente, false, (/** @type {number} */ t) => 36000 + t, () => ({ hoy: '2026-12-24', hora: 12 })), caja = (/** @type {any} */ o) => { const c = new T.Box3().setFromObject(o); return [c.min.x, c.max.x, c.min.z, c.max.z, c.min.y, c.max.y]; };
    raiz.add(gente.grupo, m.grupo);
    m.pon(k, true, k === 'cine' ? '' : 'x');
    m.mueve(100);
    raiz.updateMatrixWorld(true);
    const son = m.grupo.children.filter((/** @type {any} */ o) => o.visible && o.userData.nombre), mias = son.filter((/** @type {any} */ o) => new RegExp(`^\\w+ ${k} \\d$`).test(o.userData.nombre)), otras = son.filter((/** @type {any} */ o) => !mias.includes(o));
    hay += mias.length;
    for (const o of mias) {
      const r = caja(o), junto = (/** @type {number[]} */ q) => hypot(max(q[0] - r[1], 0, r[0] - q[1]), max(q[2] - r[3], 0, r[2] - q[3]));
      for (const e of v.FIJOS) cosa.push([e.length === 3 ? afuera(e[0], e[1], r) - e[2] : junto(e), `${o.userData.nombre} y lo de siempre en ${e}`]);
      // Lo que cuelga por encima y lo que se tiende en el suelo no estorban; los pedestales son el pie del arco.
      for (const q of otras) { const c = caja(q); if (c[4] < r[5] && c[5] - r[4] > 0.12 && c[4] - r[4] < 1.9 && !(k === 'palmas' && /^arco/.test(q.userData.nombre))) cosa.push([junto(c), `${o.userData.nombre} y ${q.userData.nombre}`]); }
    }
    const cajas = mias.map((/** @type {any} */ o) => [o.userData.nombre, caja(o)]);
    for (let t = 100; t < 160; t += 0.25) {
      m.mueve(t);
      gente.anima(t, [0, 0], false, null);
      for (const s of gente.todos) if (s.obj.visible) for (const [n, r] of cajas) oso.push([afuera(s.obj.position.x, s.obj.position.z, r) - 0.24 * s.alto, `${n} y ${s.quien}, segundo ${t - 100}`]);
    }
  }
  const [a, b] = [oso, cosa].map((l) => l.sort((p, q) => p[0] - q[0])[0]);
  cumple(hay === Object.values(v.PUESTA).flat().length && a[0] > 0.2, `las ${hay} piezas de ${escenas.length} escenas dejan libre a cada oso (lo más cerca, ${a[0].toFixed(2)} m: ${a[1]})`);
  cumple(b[0] > -0.02, `y no se meten en nada de la plaza (${b[0].toFixed(2)} m: ${b[1]})`);
}
console.log(mal ? `${mal} mal` : 'OK');
process.exit(mal ? 1 : 0);
