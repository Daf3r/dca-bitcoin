// (690) Lo muy pequeño se dibuja igual, pero no se dibuja otra vez para la sombra. En los tres mapas y en diez días del año:
// 1. el ahorro sigue ahí: de cada diez triángulos que harían sombra, más de uno no se dibuja;
// 2. nada se queda casi sin sombra: ninguna malla deja fuera más de lo que se nota. Le pasó a las flores de la Cruz y al espliego, hechos de piezas menudas;
// 3. al terminar la sombra la malla vuelve a estar entera, y lo que se enseña a trozos (los letreros de la subida) no se toca.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

/** Lo que puede quedar sin sombra de una malla y de lo que lleva un oso (la caña de pescar: la boya y el carrete). */
const TOPE = [0.24, 0.32], LLENO = { n: 16, parte: null, nuevo: '', recien: '', obras: 6, lleva: 0, arbol: 12 };
const DIAS = [['2026-12-24', 'nb-cena', 'navidad'], ['2026-12-31', 'f31-doce', 'navidad'], ['2027-06-10', '', undefined, LLENO], ['2026-08-05', 'ag-plaza', 'agosto'], ['2026-09-07', 'farolitos'], ['2026-09-15', 'desfile', 'patria'], ['2026-11-01', 'calabiuza', 'difuntos'], ['2026-11-02', 'd-velitas', 'difuntos'], ['2027-03-26', 'ss-silencio'], ['2027-05-03', 'cruz']];
const srv = await servidor('largo'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [mapa, modulo] of [['valle', '/valle-3d.js'], ['reino', '/valle-3d-reino.js'], ['remiendo', '/valle-3d-remiendo.js']]) {
    const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, hora: '10' });
    p.setDefaultTimeout(240_000);
    await abrir('/?motor=svg');
    await p.evaluate(sinTarjeta);
    const { pocas, total, chico, cortadas, trozos } = await p.evaluate(async ({ modulo, DIAS, TOPE }) => {
      const { montar } = await import(modulo), pocas = [], cortadas = [];
      let total = 0, chico = 0, trozos = 0;
      for (const [hoy, turno, gala, pueblo] of DIAS) {
        const lienzo = document.createElement('canvas'), dibuja = /** @type {any} */ (window).sinTarjeta(lienzo);
        let e;
        document.body.append(lienzo);
        const v = await montar(lienzo, { gl: dibuja, caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, altitud: 0.6, alArmar: (/** @type {any} */ x) => { e = x.e; }, dia: { hoy, turno, navidad: gala === 'navidad', gala, pueblo, deUna: true } });
        v.cuadro({ t: 40 });
        const vistas = new Set();
        /** @type {any} */ (e).traverse((/** @type {any} */ o) => {
          const g = o.geometry, x = g?.index?.array, G = g?.userData.grandes;
          if (!x || !o.castShadow || vistas.has(g)) return;
          vistas.add(g);
          if (g.drawRange.count !== Infinity) { trozos++; if (G) cortadas.push(`${turno || hoy}: una malla de ${x.length / 3} triángulos`); }
          total += x.length / 3;
          if (!G) return;
          chico += (x.length - G) / 3;
          const P = g.attributes.position.array, a = [0, 0];
          for (let i = 0; i < x.length; i += 3) {
            const [q, r, s] = [x[i] * 3, x[i + 1] * 3, x[i + 2] * 3], [ux, uy, uz, wx, wy, wz] = [P[r] - P[q], P[r + 1] - P[q + 1], P[r + 2] - P[q + 2], P[s] - P[q], P[s + 1] - P[q + 1], P[s + 2] - P[q + 2]];
            a[i >= G ? 1 : 0] += Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
          }
          const parte = a[1] / (a[0] + a[1]);
          if (parte > TOPE[o.isSkinnedMesh ? 1 : 0]) { const w = o.matrixWorld.elements; pocas.push(`${turno || hoy}: ${Math.round(parte * 100)} % de una malla de ${x.length / 3} triángulos, en ${[12, 13, 14].map((k) => Math.round(w[k])).join(' ')}`); }
        });
        v.destruye();
        lienzo.remove();
      }
      return { pocas, total, chico, cortadas, trozos };
    }, { modulo, DIAS, TOPE });
    assert.deepEqual(pocas, [], `${mapa}: con tan poca sombra se nota. Dale menos en \`chica\` (util.js: Modelo.geometria)`);
    assert.deepEqual(cortadas, [], `${mapa}: una malla se quedó sin lo pequeño al terminar la sombra`);
    assert.ok(chico / total > 0.1, `${mapa}: la sombra se ahorra solo el ${(chico / total * 100).toFixed(1)} %`);
    console.log(`  ${mapa}: ${DIAS.length} días, ${Math.round(chico / total * 100)} % de los triángulos no se repite en la sombra; ${trozos} mallas se enseñan a trozos`);
    await cerrar();
  }
  console.log('OK lo muy pequeño se ve igual y no se dibuja dos veces, y nada se queda sin su sombra');
} finally { await b.close(); srv.parar(); }
