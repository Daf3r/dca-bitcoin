// (681) Los tres hermanos saludan a «Tú» justo cuando entra una compra, en los cuatro mapas: en medio centenar de puntos del camino, con el vuelo de verdad y sin pintar un píxel, se miden sus cuerpos enteros,
// con brazos, orejas y pies. Quien está parado cabe completo en la pantalla, con su aire, o no sale; la cifra no le cae en la cara, y «Tú» no se la tapa. Quien va caminando sí puede cruzar el borde o pasar por detrás.
// Y en el primer tercio del camino, también con ellos sentados en su nieve, antes de salir: de lejos se les ve por el borde de arriba.
//   node tests/hermanos_tele.mjs [cuántos]        · DICE=1, para ver cada punto; MUNDO=remiendo, uno solo
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const MUNDOS = process.env.MUNDO === undefined ? ['', 'reino', 'remiendo', 'tortuga', 'islas'] : [process.env.MUNDO], N = Number(process.argv[2] ?? 48), s = await servidor('hoy'), b = await chromium.launch();
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
try {
  for (const mundo of MUNDOS) {
    const n = mundo || 'valle', { p } = await pagina(b, s.url, { width: 390, height: 844, hora: '10', config: { tresd: '3d' } });
    p.setDefaultTimeout(160_000);
    p.on('pageerror', (e) => { mal++; console.error(e.message); });
    await p.addInitScript(sinTarjeta); await p.addInitScript(appSinTarjeta);
    await p.goto(`${s.url}/${mundo ? `?mundo=${mundo}` : ''}`); await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    const puntos = await p.evaluate(async (N) => {
      const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
      const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js')));
      let a = /** @type {any} */ (null), seg = 7.7 * 3600, t = 0;
      const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, fijo: true, foto: false, altitud: 0.5, doce: () => seg, dia: otroDia('2026-11-18', 7.7), alArmar: (/** @type {any} */ x) => { a = x; } });
      v.tele.pon(true); while (!v.tele.lista) await new Promise((ya) => setTimeout(ya, 50)); // (871) sus tomas se bajan al entrar, y sin ellas la app no vuela
      v.cuadro({ t: 1, dt: 0.1, ver: false });
      const anda = (/** @type {number} */ s) => { for (let k = 0; k < s / 0.1; k++, seg += 0.1, t += 0.1) v.cuadro({ t, dt: 0.1, ver: false }); };
      let G = /** @type {any} */ (null); a.e.traverse((/** @type {any} */ o) => { if (o.name === 'hermanos') G = o; });
      const P = a.cam.position.constructor, q = new P(), sale = [];
      /** Lo que ocupa en la pantalla, de -1 a 1: [izquierda, arriba, derecha, abajo]. */
      const caja = (/** @type {any} */ obj, /** @type {(hueso: number) => boolean} */ cuenta = () => true) => {
        const r = [9, -9, -9, 9];
        obj.updateMatrixWorld(true);
        obj.traverseVisible((/** @type {any} */ o) => {
          const g = o.isMesh && !(o.material.transparent && !o.isSkinnedMesh) && o.geometry.attributes.position; if (!g) return;
          const h = o.isSkinnedMesh && o.geometry.attributes.skinIndex, nada = h && o.skeleton.bones.map((/** @type {any} */ b) => b.matrixWorld.getMaxScaleOnAxis() < 0.002); // (691) ni el resplandor de lo que lleva ni lo guardado, encogido a nada, cuentan
          for (let i = 0; i < g.count; i += 7) {
            if (nada && (nada[h.getX(i)] || !cuenta(h.getX(i)))) continue;
            q.fromBufferAttribute(g, i); if (o.isSkinnedMesh) o.applyBoneTransform(i, q);
            q.applyMatrix4(o.matrixWorld).applyMatrix4(a.cam.matrixWorldInverse); if (q.z > -0.5) continue;
            q.applyMatrix4(a.cam.projectionMatrix); r[0] = Math.min(r[0], q.x); r[1] = Math.max(r[1], q.y); r[2] = Math.max(r[2], q.x); r[3] = Math.min(r[3], q.y);
          }
        });
        return r.map((x) => +x.toFixed(3));
      };
      /** «Tú»: con su patita y su vara, y aparte el libro que flota a su lado en el reino (sus tres huesos). */
      const yo = (/** @type {any} */ o) => { const suelto = (/** @type {number} */ k) => w.location.search.includes('reino') && k > 17 && k < 21; return { tu: caja(o, (k) => !suelto(k)), libro: caja(o, suelto) }; };
      const donde = () => /** @type {[string, any][]} */ (Object.entries(v.hermanos?.sitios ?? {}));
      for (let i = 0; i < N + Math.round(N / 3); i++) {
        const n = i % N, h = i < N ? 7.7 : 7.2; // saludando, y en su nieve
        const de = 0.03 + (0.9 * n) / N, hasta = de + 0.02;
        v.ve('portada', 0); seg = h * 3600;
        v.sube(de > 0.5 ? de - 0.3 : de + 0.3); anda(0.1); v.sube(de); // de lejos, como al abrir la app: si solo se corre un poco, los tres siguen donde estaban
        v.ponDia({ ...otroDia(`2026-11-${16 + (n % 10)}`, h), globo: null, deUna: true }); // el globo, en vuelo_tele
        anda(1.5);
        // Lo mismo que hace la tele con una compra (tele-3d.js): cuánto tarda, cuándo sube él y cuándo saluda.
        const dura = Math.max(v.tele.alMenos(de, hasta), Math.min(3.6, Math.max(1.6, v.tele.metros(de, hasta) / 3))), va = Math.max(5, dura + 0.9), d = v.tele.aTu(va, hasta);
        anda(va - dura - 0.9); v.sube(hasta, dura * 1000, 0.7 / dura); anda(Math.max(0, va * 0.76 - (va - dura - 0.9))); v.tele.saluda(); anda(va * 0.24 + 0.6);
        const van = [];
        for (let k = 0; k < 3; k++) {
          const antes = Object.fromEntries(donde().map(([c, x]) => [c, x.p]));
          anda(1.2);
          for (const [quien, x] of donde()) {
            const o = G.children.find((/** @type {any} */ c) => c.visible && !c.isLight && c.position.distanceTo(new P(...x.p)) < 0.01);
            if (o) van.push({ quien, parado: Math.hypot(...x.p.map((/** @type {number} */ y, /** @type {number} */ i) => y - antes[quien][i])) < 0.25, z: caja(o) });
          }
        }
        sale.push({ en: `${hasta.toFixed(3)}${i < N ? '' : ', en su nieve,'}`, lado: d.lado, libre: d.libre, fov: a.cam.fov, ...yo(a.osos.todos.find((/** @type {any} */ x) => x.quien === 'tu').obj), van });
      }
      return sale;
    }, N);
    const parados = puntos.flatMap((q) => q.van.filter((x) => x.parado).map((x) => ({ ...x, q }))), seVe = parados.filter(({ z: [i, a, d, b] }) => d > -1 && i < 1 && a > -1 && b < 1);
    if (process.env.DICE) for (const q of puntos) console.log(q.en, 'lado', q.lado, 'libre', q.libre.toFixed(2), 'abre', q.fov, 'tú', q.tu.join(), '|', q.van.slice(-3).map((x) => `${x.quien}${x.parado ? '' : ' (camina)'} ${x.z}`).join(' · '));
    const di = (/** @type {typeof seVe} */ l) => (l.length ? `: ${[...new Set(l.map((x) => `${x.quien} en ${x.q.en} (${x.z})`))].join(' · ')}` : '');
    // En las islas no bajan al camino: lo saludan desde su islote, y en el vuelo salen solo cuando queda de ese lado.
    cumple(seVe.length > (mundo === 'islas' ? N / 4 : N), `${n}: se les ve parados junto a él ${seVe.length} veces en ${puntos.length} puntos del camino`);
    // Unos 40 px de aire, y nunca menos de 24.
    const partidos = seVe.filter(({ z: [i, a, d, b] }) => i < -0.975 || d > 0.975 || a > 0.955 || b < -0.955);
    cumple(!partidos.length, `${n}: ninguno queda partido por el borde: o cabe entero o no sale${di(partidos)}`);
    /** Dónde queda su cara: a un tercio de arriba, y medio ancho. */
    const cara = (/** @type {number[]} */ [i, a, d, b]) => ({ x: (i + d) / 2, y: a - (a - b) * 0.3, r: (d - i) / 4 });
    const bajo = seVe.filter(({ z, q }) => { const { x, y, r } = cara(z), u = x * q.lado; return u - r < 2 * q.libre - 1 && u + r > -0.95 && y > 0.18 - r && y < 0.86 + r; });
    cumple(!bajo.length, `${n}: la cifra no le cae en la cara a ninguno${di(bajo)}`);
    // Detrás de «Tú», o del todo o nada: que la patita no le tape la cara a nadie, ni asome uno por encima del sombrero como si estuviera parado en él. (De su ancho, la quinta parte es la patita y un poco menos el bastón, que apenas estorba.)
    const tapados = seVe.filter(({ z, q: { tu, libro } }) => {
      const { x, y, r } = cara(z), an = tu[2] - tu[0];
      if (x + r / 2 > libro[0] && x - r / 2 < libro[2] && y + r / 2 > libro[3] && y - r / 2 < libro[1]) return true;
      if (z[0] > tu[0] + an * 0.17 && z[2] < tu[2] + 0.01 && z[1] < tu[1] && z[3] > tu[3]) return false; // no se le ve
      return x > tu[0] + 0.02 && x < tu[2] - an * 0.15 && y > tu[3] && (x > tu[0] + an * 0.2 ? z[3] < tu[1] + 0.02 : y < tu[1] - 0.2 && y > tu[1] - 0.75);
    });
    cumple(!tapados.length, `${n}: «Tú» no le tapa la cara a ninguno, ni parece que lo lleva en el sombrero${di(tapados)}`);
    await p.close();
  }
} finally { await b.close(); s.parar(); }
process.exit(mal ? 1 : 0);
