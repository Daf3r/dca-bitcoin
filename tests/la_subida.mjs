// (652) La subida al reino se cree y se ve: ningún saldo deja a «Tú» detrás de una puerta, su cara y los 76 faroles se ven en todo el camino, desde el monitor y
// desde el teléfono, y ni el globo ni las cabinas rozan la montaña; y sus vecinos se mueven sin tirones. Sin navegador: rayos contra las mallas de verdad. Necesita npm ci --prefix valle3d.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

process.env.MUNDO ??= 'reino';
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { build } = await import('../valle3d/mundos.mjs'), { outputFiles } = await build({
  stdin: { contents: `${process.env.MUNDO ? `export { caras, deVerdad } from './${process.env.MUNDO}/gente.js'; export { contesta } from './gestos-mundo.js';` : ''} export { GATO, LETREROS } from './mundo.js';` + "export * from './terreno.js'; export { OCULTOS } from './monte.js'; export { refugios, caminoEncendido, rio } from './ladera.js'; export { sitios } from './postes.js'; export * as G from './globo.js'; export { CABINA, enElCable, ESTACION } from './teleferico.js'; export * as T from 'three';", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) },
  write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
});
const casa = await mkdtemp(join(tmpdir(), 'subida-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, outputFiles[0].text);
const v = await import(pathToFileURL(archivo).href), { T, G, CABINA, OCULTOS, PARADAS, largos, enLargo, enCamino, altura } = v;
await rm(casa, { recursive: true });
const L = largos.at(-1), tapado = (/** @type {number} */ s) => OCULTOS.some((/** @type {number[]} */ [a, b]) => s > a && s < b), { hypot, abs, max } = Math;

// ── La regla de las puertas: esos metros se andan, pero no se cuentan ──
for (const campos of [3, 2, 1]) {
  const s = Array.from({ length: 1001 }, (_, i) => enCamino(i / 1000, campos).s), malos = s.filter(tapado), baja = s.findIndex((q, i) => i && q < s[i - 1]);
  cumple(!malos.length && baja < 0, `con ${campos} campamento${campos > 1 ? 's' : ''}, de mil saldos ninguno queda detrás de una puerta (${malos.length}) ni camino abajo (${baja < 0 ? 0 : baja})`);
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
  cumple(enteros.every((/** @type {number} */ n) => n === CUERPO.length), `desde ${desde}, de cuerpo entero en los tres campamentos (${enteros.join(', ')} de ${CUERPO.length})`);
}

// ── Los letreros de las etapas, donde el camino va sobre un muro: cada sitio de la lista ──
if (v.LETREROS.sobre.length) {
  const cams = [new T.Vector3(0, 23.82, 220), new T.Vector3(-102, 45, 200)], W = new T.Vector3();
  /** A cuánto está lo primero que toca un rayo corto, o `lejos`. */
  const toca = (/** @type {number[]} */ o, /** @type {number[]} */ hacia, /** @type {number} */ lejos) => {
    ray.set(new T.Vector3(...o), new T.Vector3(...hacia));
    let m = lejos;
    const vistas = new Set(Array.from({ length: Math.ceil(lejos * 2) + 1 }, (_, i) => `${en(o[0] + (hacia[0] * i) / 2)},${en(o[2] + (hacia[2] * i) / 2)}`));
    for (const k of vistas) for (const t of casillas.get(k) ?? []) if (ray.intersectTriangle(A.fromArray(t), B.fromArray(t, 3), C.fromArray(t, 6), false, O)) m = Math.min(m, O.distanceTo(ray.origin));
    return m;
  };
  // (600) Los escondites del gato que en este mundo quedan en otra parte.
  for (const [id, { en: [x, y, z] }] of Object.entries(v.GATO)) {
    const piso = id === 'estacion' ? y - v.ESTACION.y - 0.06 /* las tablas del andén */ : toca([x, y + 1, z], [0, -1, 0], 3) - 1, ve = cams.map((o) => [0.5, 0.9, 1.3].flatMap((h) => [-0.35, 0, 0.35].map((a) => libre(o, W.set(x + a, y + h, z).clone()))).filter(Boolean).length);
    cumple(abs(piso) < 0.2 && ve[0] > 5, `el gato, en «${id}», pisa firme (${piso.toFixed(2)} m) y se ve (${ve.join(' y ')} de 9)`);
  }
  const caras = v.caras().map((/** @type {number[]} */ c) => new T.Vector3(...c)), malos = [];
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
console.log(mal ? `${mal} mal` : 'OK');
process.exit(mal ? 1 : 0);
