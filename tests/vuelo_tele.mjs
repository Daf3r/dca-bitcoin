// (681) El vuelo de la compra, medido: en todo el camino de los tres mapas y con cada cosa que «Tú» puede llevar puesta, cabe entero en la pantalla, la cifra no le cae
// encima ni a él ni a la cara de los tres de la cumbre, a ninguno de ellos lo parte el borde, la toma cuida las caras de los tres hermanos cuando andan a su lado (con sus cuerpos de verdad, en `hermanos_tele.mjs`), ningún letrero del camino se queda medio escondido detrás de él, y el del prado queda por encima de lo que recorta una tele.
// (710) Y la portada de la tele: el pueblo entero a la izquierda y, encima de lo más alto de la montaña, un 6 % de cielo, en pantallas de todas las formas.
// Todo con la patita en alto, que es como se le ve mientras se lee la cifra. Sin pintar un píxel.
//   node tests/vuelo_tele.mjs            · MUNDO=reino, para uno solo
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { altitud, escalaMontana } from '../app/static/lib.js';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { build } = await import('../valle3d/mundos.mjs');
const UNO = process.env.MUNDO;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const entrada = `import * as T from 'three';
import { montar } from './montar.js';
import { enCamino, enLargo, largos } from './terreno.js';
import { haciaTu, malVistos } from './vuelo-tele.js';
const ROPA = ['senda', 'faro', 'molino', 'tren', 'cristal', 'nido', 'cabina'];
/** Todos los puntos de un osito, en la pantalla: [izquierda, arriba, derecha, abajo], de -1 a 1. */
const caja = (obj, cam) => {
  const v = new T.Vector3(), r = [9, -9, -9, 9];
  obj.updateMatrixWorld(true);
  obj.traverseVisible((o) => {
    const p = o.isMesh && !(o.material.transparent && !o.isSkinnedMesh) && o.geometry.attributes.position; if (!p) return;
    // (691) Lo que está guardado, encogido a nada, no cuenta; el resplandor de lo que lleva, tampoco.
    const h = o.isSkinnedMesh && o.geometry.attributes.skinIndex, nada = h && o.skeleton.bones.map((b) => b.matrixWorld.getMaxScaleOnAxis() < 0.002);
    for (let i = 0; i < p.count; i += 3) { if (nada && nada[h.getX(i)]) continue; v.fromBufferAttribute(p, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse); if (v.z > -0.5) continue; v.applyMatrix4(cam.projectionMatrix); r[0] = Math.min(r[0], v.x); r[1] = Math.max(r[1], v.y); r[2] = Math.max(r[2], v.x); r[3] = Math.min(r[3], v.y); }
  });
  return r;
};
window.mide = async (an, al, libros) => {
  const c = document.createElement('canvas'); let a, ancho = an, alto2 = al;
  const v = await montar(c, { gl: window.sinTarjeta(c), caja: () => [ancho, alto2], hora: 'dia', vista: 'portada', foto: true, fijo: true, dia: { hoy: '2027-06-10' }, alArmar: (x) => { a = x; } });
  const yo = a.osos.todos.find((s) => s.quien === 'tu'), tres = a.osos.todos.slice(0, 3), L = largos.at(-1), sale = [], w = new T.Vector3(), alto = [];
  v.tele.pon(true); v.tele.letrero.ve('a', true); v.ve('portada', 0); v.cuadro({ t: 40 });
  const letrero = v.tele.caja.map((x, i) => x / (i % 2 ? al : an));
  // (682) La meta: la montaña entera, con su bandera, y a la izquierda el cielo para la cifra (hasta la mitad del ancho y del 12 al 46 % de alto) y para el renglón de debajo (hasta el 40 % y el 52 %).
  const pisa = (/** @type {(q: { distance: number }) => boolean} */ cual, x0, y0, x1, y1, w, h) => {
    let n = 0;
    a.e.updateMatrixWorld(true);
    for (let x = x0; x <= x1; x += w / 60) for (let y = y0; y <= y1; y += w / 60) { rayo.setFromCamera(new T.Vector2((x / w) * 2 - 1, 1 - (y / h) * 2), a.cam); if (rayo.intersectObject(a.e, true).some(cual)) n++; }
    return n;
  };
  const rayo = new T.Raycaster(), cerca = (q) => q.distance < 1000;
  v.ve('meta', 0); v.cuadro({ t: 40 });
  const alza = { pisa: pisa(cerca, 0.07 * an, 0.12 * al, 0.5 * an, 0.46 * al, an, al) + pisa(cerca, 0.07 * an, 0.46 * al, 0.4 * an, 0.52 * al, an, al), cima: v.proyecta('cima').slice(0, 2).map((x, i) => x / (i ? al : an)), tu: caja(yo.obj, a.cam) };
  v.ve('portada', 0); v.cuadro({ t: 40 });
  // La columna del saldo (styles.css: a 5.6vw, de 36vw de ancho), con sus 8 px de aire y los 12 que se corre: rayos que tienen que irse al cielo, que queda a más de un kilómetro.
  const roca = [], pantalla = (w, h) => { ancho = w; alto2 = h; v.mide(); v.cuadro({ t: 40 }); };
  for (const [w, h] of [[an, al], [1366, 768], [1440, 900], [1024, 768], [2560, 1080]]) {
    pantalla(w, h);
    if (pisa(cerca, 0.056 * w - 20, 0.0333 * w - 20, 0.416 * w + 20, 0.1156 * w + 20, w, h)) roca.push(w + '×' + h);
  }
  // (710) El borde de arriba: rayos a lo largo de toda la pantalla, a un 6 % del borde, que tienen que irse al cielo; ahí tampoco llega «Tú» en la cumbre. Y la iglesia, que es lo primero del pueblo, entera.
  const techo = [];
  for (const [w, h] of [[an, al], [1909, 937], [1366, 768], [1440, 900], [2560, 1080]]) {
    v.sube(0.6); pantalla(w, h); a.e.updateMatrixWorld(true);
    for (let x = 0.5; x < 240; x++) { rayo.setFromCamera(new T.Vector2(x / 120 - 1, 0.88), a.cam); const q = rayo.intersectObject(a.e, true).find((o) => cerca(o) && o.object.visible); if (q) techo.push(w + '×' + h + ' a un ' + (x / 2.4).toFixed(0) + ' % del ancho'); }
    const [x] = new T.Vector3(-56, 4, 95).project(a.cam).toArray(); if (x < -1) techo.push(w + '×' + h + ', la iglesia');
    for (const k of [0.97, 1]) { v.sube(k); v.cuadro({ t: 40 }); if (caja(yo.obj, a.cam)[1] > 0.88) techo.push(w + '×' + h + ', «Tú» arriba'); }
  }
  pantalla(an, al);
  for (const traje of ROPA) { v.ponDia({ traje }); v.cuadro({ t: 40 }); const b = new T.Box3().setFromObject(yo.obj); alto.push([traje, +(b.max.y - yo.obj.position.y).toFixed(2)]); }
  for (let m = 1, i = 0; m < L - 1; m += L / 60, i++) {
    let x = 0, y = 1; for (let k = 0; k < 30; k++) { const q = (x + y) / 2; if (enCamino(q).s < m) x = q; else y = q; }
    const traje = ROPA[i % ROPA.length];
    v.ponDia({ traje }); v.sube(x); const d = v.tele.aTu(0, x); v.cuadro({ t: 40 });
    // También mientras saluda.
    const tu = caja(yo.obj, a.cam); v.tele.saluda(); for (const t of [40.1, 40.2, 40.3, 40.4, 40.5, 40.6, 40.7, 41, 41.2, 41.4]) { v.cuadro({ t }); caja(yo.obj, a.cam).forEach((n, k) => { tu[k] = k === 0 || k === 3 ? Math.min(tu[k], n) : Math.max(tu[k], n); }); }
    const caras = tres.filter((s) => s.obj.visible).map((s) => { const p = a.osos.cabeza(s, 0.7).clone(), r = s.alto * 0.24, z = w.copy(p).applyMatrix4(a.cam.matrixWorldInverse).z, q = w.copy(p).project(a.cam); return z > -1 ? null : [q.x, q.y, r / (-z * Math.tan((a.cam.fov * Math.PI) / 360))]; }).filter(Boolean);
    const cuerpos = tres.filter((s) => s.obj.visible).map((s) => [s.quien, ...caja(s.obj, a.cam).map((n) => +n.toFixed(3))]);
    sale.push({ m: Math.round(m), traje, cuerpos, fov: a.cam.fov, lado: d.lado, libre: d.libre, tu: tu.map((n) => +n.toFixed(3)), caras });
  }
  // Con cada etapa recién pasada, que es cuando su letrero le queda al lado: puntos suyos sobre la tabla de uno de atrás.
  const medias = [];
  for (const { s, alt, letreros } of libros) {
    v.sube(alt); v.ponLetreros([]); v.ponLetreros(letreros); v.tele.aTu(0, alt); v.cuadro({ t: 50 }); v.tele.saluda(); v.cuadro({ t: 51 });
    const ojo = a.cam.position, lejos = ojo.distanceTo(yo.obj.position), tablas = v.letreros.map((q, i) => { const p = new T.Vector3(q.x, q.y + 2.55, q.z), d = p.distanceTo(ojo), t = d * Math.tan((a.cam.fov * Math.PI) / 360); p.project(a.cam); return d > lejos && [i, p.x, p.y, 1.3 / t / (an / al), 0.55 / t]; }).filter((q) => q && !v.tele.guarda.includes(q[0]));
    yo.obj.updateMatrixWorld(true);
    yo.obj.traverseVisible((o) => { const p = o.isSkinnedMesh && o.geometry.attributes.position; if (p && tablas.length) for (let i = 0; i < p.count; i += 5) { w.fromBufferAttribute(p, i); o.applyBoneTransform(i, w); w.applyMatrix4(o.matrixWorld).project(a.cam); if (tablas.some(([, x, y, r, h]) => Math.abs(w.x - x) < r && Math.abs(w.y - y) < h)) { medias.push(s); return; } } });
  }
  // Con los tres hermanos a su lado, que es donde lo saludan: el de la camisita a unos seis metros y el guía, con el chiquitín a hombros, a once. Cuánto se pierde de sus caras, de 0 a 3, con la toma que se escoge y con la primera de la lista.
  const ellos = [];
  for (let m = 12; m < L - 16; m += L / 60) for (const lado of [1, -1]) {
    const p = enLargo(m).p, c = enLargo(m + lado * 6).p, g = enLargo(m + lado * 11).p, caras = [[c.x, c.y + 4.1, c.z, 1.8], [g.x, g.y + 5.1, g.z, 2.2], [g.x, g.y + 7.1, g.z, 1.5]];
    const toma = haciaTu(p, m, an / al, [], undefined, caras), fija = haciaTu(p, m, an / al);
    ellos.push([malVistos(p, toma, an / al, caras), malVistos(p, fija, an / al, caras)]);
  }
  // El globo de las mañanas (562), posado en el prado o a media vuelta: que no se ponga entre la cámara y él. A cuántos de cuatro puntos de «Tú» se les ve, con el globo donde de verdad esté a los 4, 8 y 12 segundos.
  const globo = { infla: 23040, sale: 23400, vuelve: 34200, guarda: 34560 }, tras = [];
  for (let s = 0; s < 360; s += 24) for (let i = 0; i < 12; i++) {
    const alt = 0.03 + i * 0.04, pon = (k) => { v.ponDia({ globo: { ...globo, s: (s + k) % 360 } }); v.cuadro({ t: 60 + k }); };
    pon(0); v.sube(alt); v.tele.aTu(0, alt);
    let tapa = 0;
    for (const k of [4, 8, 12]) {
      pon(k);
      const [x, y, z] = v.enGlobo.sitio, o = a.cam.position, tu = yo.obj.position;
      if (v.enGlobo.lleno < 0.9) throw new Error('no hay globo');
      for (const h of [1, 3, 5.5, 7]) { const d = new T.Vector3(tu.x, tu.y + h, tu.z).sub(o), l = d.length(); d.divideScalar(l); if ([[1, 1.9], [5.6, 2.6], [8, 4.2], [11.6, 5.3]].some(([b, r]) => { const q = new T.Vector3(x, y + b, z).sub(o), n = q.dot(d); return n > 0 && n < l && q.lengthSq() - n * n < r * r; })) tapa++; }
    }
    if (tapa > 3) tras.push(s + ' s, altitud ' + alt.toFixed(2));
  }
  v.destruye();
  return { tras, ellos, alza, roca, techo, sale, letrero, alto, medias: [...new Set(medias)] };
};`;
/** Libros que acaban de pasar una etapa, o un poco después. */
const LIBROS = [101e3, 107e3, 115e3, 251e3, 262e3, 28e4, 5e5, 505e3, 52e4, 5756e2, 76e4, 8e5].map((s) => {
  const esc = escalaMontana(s, 3);
  return { s, alt: altitud(s, esc), letreros: [1e5, 25e4, 5e5, 75e4].filter((e) => e <= s).map((e) => ({ a: altitud(e, esc), cifra: '500k', dia: '9 dic 2026', rango: 2 })) };
});
const b = await chromium.launch();
try {
  await Promise.all((UNO ? [UNO === 'valle' ? '' : UNO] : ['', 'reino', 'remiendo', 'tortuga', 'islas']).map(async (mundo) => {
    process.env.MUNDO = mundo; // `build` lo lee al llamarlo
    const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
    const p = await b.newPage(); p.on('pageerror', (e) => { mal++; console.error(e.stack?.slice(0, 600)); }); p.setDefaultTimeout(160_000);
    await p.evaluate(sinTarjeta);
    await p.addScriptTag({ content: outputFiles[0].text });
    const { tras, ellos, alza, roca, techo, sale, letrero, alto, medias } = await p.evaluate((l) => window.mide(1920, 1080, l), LIBROS), n = mundo || 'valle';
    if (process.env.DICE) console.log(n, JSON.stringify(alto), JSON.stringify(letrero.map((x) => +x.toFixed(3))), `\n${sale.map((q) => `${q.m} ${q.traje} lado ${q.lado} ${q.tu} | ${q.caras.map((f) => f.map((x) => x.toFixed(2)))} | ${q.fov} ${q.cuerpos.join(' ')}`).join('\n')}`);
    cumple(!roca.length, `${n}: detrás del saldo, con su aire y corrido adonde se corre, solo hay cielo${roca.length ? `: a ${roca} no` : ''}`);
    cumple(!techo.length, `${n}: en la portada de la tele cabe el pueblo entero, y arriba de lo más alto queda al menos un 6 % de cielo${techo.length ? `: no en ${techo}` : ''}`);
    cumple(!alza.pisa && alza.cima[1] > 0.08 && alza.cima[1] < 0.5 && alza.tu[3] > -0.6, `${n}: al llegar a una meta se ven la cumbre y «Tú», y la cifra tiene solo cielo detrás${process.env.DICE || alza.pisa ? `: ${JSON.stringify(alza)}` : ''}`);
    const pierde = (/** @type {number} */ k) => ellos.reduce((/** @type {number} */ suma, /** @type {number[]} */ q) => suma + q[k], 0) / ellos.length;
    cumple(ellos.length > 90 && pierde(0) < 1.1 && pierde(0) < pierde(1) * 0.6, `${n}: con los tres hermanos a su lado, la toma cuida sus caras: se pierde ${pierde(0).toFixed(2)} de tres (con la primera de la lista, ${pierde(1).toFixed(2)})`);
    const corta = sale.filter((q) => q.tu[1] > 0.985 || q.tu[0] < -0.98 || q.tu[2] > 0.98);
    cumple(!corta.length, `${n}: «Tú» cabe entero en ${sale.length} puntos del camino, lleve lo que lleve${corta.length ? `: se corta en ${corta.map((q) => `${q.m} (${q.traje}, ${q.tu[1]})`)}` : ''}`);
    // La cifra ocupa, del lado contrario, de un 2.5 % de la orilla a donde le dicen que llegue (`libre`), y de 0.86 a 0.18 de alto.
    const pisa = sale.filter((q) => q.caras.some(([x, y, r]) => r > 0.025 && x * q.lado - r * 0.6 < 2 * q.libre - 1 && -x * q.lado < 0.95 + r && y < 0.86 + r && y > 0.18 - r));
    cumple(!pisa.length, `${n}: la cifra no le cae en la cara a ninguno de los tres de la cumbre${pisa.length ? `: sí en ${pisa.map((q) => q.m)}` : ''}`);
    // El cuerpo entero, no solo la cara: cada uno de los tres cabe con su aire (unos 40 px, y nunca menos de 24) o no asoma.
    const partido = sale.flatMap((q) => q.cuerpos.filter(([, i, a, d, b]) => d > -1 && i < 1 && a > -1 && b < 1 && (i < -0.975 || d > 0.975 || a > 0.955 || b < -0.955)).map(([quien, ...z]) => `${quien} en ${q.m} (${z})`));
    cumple(!partido.length, `${n}: el borde de la pantalla no parte a ninguno de los tres de la cumbre: o caben enteros o no salen${partido.length ? `: ${partido}` : ''}`);
    // Y llega como mucho hasta donde empieza él, con la patita en alto; ahí tiene que caber.
    const toca = sale.filter((q) => (1 + (q.lado > 0 ? q.tu[0] : -q.tu[2])) / 2 < q.libre || q.libre < 0.38);
    cumple(!toca.length, `${n}: la cifra tiene sitio y no llega a la patita que saluda${toca.length ? `: sí en ${toca.map((q) => `${q.m} (${q.lado}, ${q.libre.toFixed(3)}, ${q.tu})`)}` : ''}`);
    cumple(!tras.length, `${n}: el globo de las mañanas no tapa a «Tú» en ningún momento de su vuelta${tras.length ? `: sí en ${tras.join(' · ')}` : ''}`);
    cumple(!medias.length, `${n}: ningún letrero del camino queda medio escondido detrás de «Tú» en ${LIBROS.length} libros${medias.length ? `: sí con ${medias}` : ''}`);
    // La tabla de abajo termina a 37 cm del suelo: de ahí para abajo solo quedan los postes y el pasto.
    const pie = letrero[3] - ((letrero[3] - letrero[1]) * 0.37) / 4.75;
    cumple(letrero[0] > 0.05 && letrero[2] < 0.95 && pie < 0.95, `${n}: lo que dice el letrero queda en la parte que ninguna tele recorta (acaba en ${(pie * 100).toFixed(1)} %)`);
    await p.close();
  }));
} finally { await b.close(); }
process.exit(mal ? 1 : 0);
