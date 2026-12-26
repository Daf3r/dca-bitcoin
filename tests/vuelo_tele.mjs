// (681) El vuelo de la compra, medido: en todo el camino de los tres mapas y con cada cosa que «Tú» puede llevar puesta, cabe entero en la pantalla, la cifra no le cae
// encima ni a él ni a la cara de los tres de la cumbre, y el letrero del prado queda por encima de lo que recorta una tele. Sin pintar un píxel.
//   node tests/vuelo_tele.mjs            · MUNDO=reino, para uno solo
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { build } = await import('../valle3d/mundos.mjs');
const UNO = process.env.MUNDO;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
import { enCamino, largos } from './terreno.js';
const ROPA = ['senda', 'faro', 'molino', 'tren', 'cristal', 'nido', 'cabina'];
/** Todos los puntos de un osito, en la pantalla: [izquierda, arriba, derecha, abajo], de -1 a 1. */
const caja = (obj, cam) => {
  const v = new T.Vector3(), r = [9, -9, -9, 9];
  obj.updateMatrixWorld(true);
  obj.traverseVisible((o) => {
    const p = o.isMesh && o.geometry.attributes.position; if (!p) return;
    for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).project(cam); r[0] = Math.min(r[0], v.x); r[1] = Math.max(r[1], v.y); r[2] = Math.max(r[2], v.x); r[3] = Math.min(r[3], v.y); }
  });
  return r;
};
window.mide = async (an, al) => {
  const c = document.createElement('canvas'); let a;
  const v = await montar(c, { gl: window.sinTarjeta(c), caja: () => [an, al], hora: 'dia', vista: 'portada', foto: true, fijo: true, dia: { hoy: '2027-06-10' }, alArmar: (x) => { a = x; } });
  const yo = a.osos.todos.find((s) => s.quien === 'tu'), tres = a.osos.todos.slice(0, 3), L = largos.at(-1), sale = [], w = new T.Vector3(), alto = [];
  v.tele.pon(true); v.tele.letrero.ve('a', true); v.ve('portada', 0); v.cuadro({ t: 40 });
  const letrero = v.tele.caja.map((x, i) => x / (i % 2 ? al : an));
  for (const traje of ROPA) { v.ponDia({ traje }); v.cuadro({ t: 40 }); const b = new T.Box3().setFromObject(yo.obj); alto.push([traje, +(b.max.y - yo.obj.position.y).toFixed(2)]); }
  for (let m = 1, i = 0; m < L - 1; m += L / 60, i++) {
    let x = 0, y = 1; for (let k = 0; k < 30; k++) { const q = (x + y) / 2; if (enCamino(q).s < m) x = q; else y = q; }
    const traje = ROPA[i % ROPA.length];
    v.ponDia({ traje }); v.sube(x); const d = v.tele.aTu(0, x); v.cuadro({ t: 40 });
    // También mientras saluda.
    const tu = caja(yo.obj, a.cam); v.tele.saluda(); for (const t of [40.15, 40.3, 40.6, 41.2]) { v.cuadro({ t }); caja(yo.obj, a.cam).forEach((n, k) => { tu[k] = k === 0 || k === 3 ? Math.min(tu[k], n) : Math.max(tu[k], n); }); }
    const caras = tres.filter((s) => s.obj.visible).map((s) => { const p = a.osos.cabeza(s, 0.7).clone(), r = s.alto * 0.24, z = w.copy(p).applyMatrix4(a.cam.matrixWorldInverse).z, q = w.copy(p).project(a.cam); return z > -1 ? null : [q.x, q.y, r / (-z * Math.tan((a.cam.fov * Math.PI) / 360))]; }).filter(Boolean);
    sale.push({ m: Math.round(m), traje, lado: d.lado, tu: tu.map((n) => +n.toFixed(3)), caras });
  }
  v.destruye();
  return { sale, letrero, alto };
};`;
const b = await chromium.launch();
try {
  await Promise.all((UNO ? [UNO === 'valle' ? '' : UNO] : ['', 'reino', 'remiendo']).map(async (mundo) => {
    process.env.MUNDO = mundo; // `build` lo lee al llamarlo
    const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
    const p = await b.newPage(); p.on('pageerror', (e) => { mal++; console.error(e.stack?.slice(0, 600)); }); p.setDefaultTimeout(160_000);
    await p.evaluate(sinTarjeta);
    await p.addScriptTag({ content: outputFiles[0].text });
    const { sale, letrero, alto } = await p.evaluate(() => window.mide(1920, 1080)), n = mundo || 'valle';
    if (process.env.DICE) console.log(n, JSON.stringify(alto), JSON.stringify(letrero.map((x) => +x.toFixed(3))), `\n${sale.map((q) => `${q.m} ${q.traje} lado ${q.lado} ${q.tu} | ${q.caras.map((f) => f.map((x) => x.toFixed(2)))}`).join('\n')}`);
    const corta = sale.filter((q) => q.tu[1] > 0.985 || q.tu[0] < -0.98 || q.tu[2] > 0.98);
    cumple(!corta.length, `${n}: «Tú» cabe entero en ${sale.length} puntos del camino, lleve lo que lleve${corta.length ? `: se corta en ${corta.map((q) => `${q.m} (${q.traje}, ${q.tu[1]})`)}` : ''}`);
    // La cifra ocupa, del lado contrario, de un 2.5 % de la orilla al centro, y de 0.86 a 0.18 de alto.
    const pisa = sale.filter((q) => q.caras.some(([x, y, r]) => r > 0.025 && -x * q.lado > -0.02 - r * 0.6 && -x * q.lado < 0.95 + r && y < 0.86 + r && y > 0.18 - r));
    cumple(!pisa.length, `${n}: la cifra no le cae en la cara a ninguno de los tres de la cumbre${pisa.length ? `: sí en ${pisa.map((q) => q.m)}` : ''}`);
    // La tabla de abajo termina a 37 cm del suelo: de ahí para abajo solo quedan los postes y el pasto.
    const pie = letrero[3] - ((letrero[3] - letrero[1]) * 0.37) / 4.75;
    cumple(letrero[0] > 0.05 && letrero[2] < 0.95 && pie < 0.95, `${n}: lo que dice el letrero queda en la parte que ninguna tele recorta (acaba en ${(pie * 100).toFixed(1)} %)`);
    await p.close();
  }));
} finally { await b.close(); }
process.exit(mal ? 1 : 0);
