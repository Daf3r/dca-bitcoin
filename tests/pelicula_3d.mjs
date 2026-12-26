// (484) La película del ascenso con el valle en 3D: el reloj, la cámara de principio a fin a lo ancho y de pie y, en la app, el mismo
// diálogo de siempre. El reloj del navegador va a mano: así los 34 segundos se miran cuadro por cuadro sin esperar 34 segundos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { PELICULA_3D_MS, pista } from '../app/static/pelicula-3d-cuentas.js';
import { pagina, servidor } from './segunda_base.mjs';

// ---------------------------------------------------------------- el reloj
for (const [dias, ahora] of [[360, 10], [2, 0.5], [1400, 23.9], [30, 6.4], [360, 17]]) {
  const r = pista(dias, ahora), donde = `${dias} días, a las ${ahora}`;
  assert.equal(r.ms, PELICULA_3D_MS);
  assert.deepEqual([r.diaEn(0), r.diaEn(r.ms), r.plazaEn(0), r.plazaEn(r.ms), r.abreEn(0), r.abreEn(r.ms)], [0, dias, 1, 0, 0, 1], donde);
  assert.deepEqual([r.luzEn(0), Number((r.luzEn(r.ms) % 24).toFixed(6))], [6.4, ahora], 'empieza al amanecer y acaba a la hora de ahora');
  const horas = r.luzEn(r.ms) - r.luzEn(0);
  assert.ok(horas >= 30 && horas < 54.01, `${donde}: pasan ${horas} horas de luz`);
  for (let t = 0, x = 0, h = 0; t <= r.ms; t += 100) {
    const d = r.diaEn(t), l = r.luzEn(t);
    assert.ok(d >= x && l >= h, `${donde}: el día y la luz no vuelven atrás (${t} ms)`);
    // Con calma: en un segundo no pasan más de tres horas y media de luz.
    assert.ok(t === 0 || l - h < 0.35, `${donde}: la luz corre ${l - h} horas en una décima (${t} ms)`);
    [x, h] = [d, l];
  }
  // El deslizador: cada día tiene su momento, y ese momento es de ese día.
  for (let d = 1; d < dias; d += Math.ceil(dias / 40)) assert.ok(Math.abs(r.diaEn(r.msDe(d)) - d) < dias * 1e-6 + 1e-6, `${donde}: el día ${d}`);
  assert.deepEqual([r.msDe(0), r.msDe(dias)], [0, r.ms]);
}

const relojAMano = () => {
  const gl = WebGL2RenderingContext.prototype;
  for (const k of Object.getOwnPropertyNames(gl)) if (/^(draw(Elements|Arrays)|uniform)/.test(k)) gl[k] = () => {}; // aquí no se pinta: solo se mira la cámara
  const pide = window.requestAnimationFrame.bind(window), ya = performance.now.bind(performance), suelta = window.cancelAnimationFrame.bind(window);
  let t = null, cola = [], n = 1e6;
  window.requestAnimationFrame = (f) => { if (t === null) return pide(f); cola.push([++n, f]); return n; };
  window.cancelAnimationFrame = (i) => { cola = cola.filter((x) => x[0] !== i); suelta(i); };
  performance.now = () => t ?? ya();
  window.aMano = (si = true) => { t = si ? ya() : null; if (!si) { for (const [, f] of cola) pide(f); cola = []; } };
  window.avanza = (ms, paso = 50) => { for (let i = 0; i < ms; i += paso) { t += paso; const c = cola; cola = []; for (const [, f] of c) f(t); } };
};

const srv = await servidor('anio'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  // -------------------------------------------------------------- la cámara
  if (process.env.PARTE !== 'app') {
    const { p, cerrar } = await pagina(b, srv.url, { width: 320, height: 200, movil: false });
    p.setDefaultTimeout(170_000);
    await p.addInitScript(relojAMano);
    await p.goto(`${srv.url}/healthz`);
    for (const [nombre, an, al, techo] of [['escritorio', 192, 98, 0], ['teléfono', 78, 146, 34]]) {
      const r = await p.evaluate(async ([an, al, techo]) => {
        const V = await import('/valle-3d.js'), { pista } = await import('/pelicula-3d-cuentas.js'), lienzo = document.createElement('canvas');
        document.body.replaceChildren(lienzo);
        const v = await V.montar(lienzo, { caja: () => [an, al], margen: () => [techo, 4], hora: 'dia', vista: 'portada', fijo: true, dia: { navidad: true }, campos: 3, marcas: [0.25, 0.5, 0.7, 0.8], parada: 0.95 });
        window.aMano();
        await new Promise((s) => setTimeout(s, 300)); // el cuadro que ya estaba pedido
        const reloj = pista(360, 10), alturas = [[2600, 0], [6000, 0.12], [9000, 0.31], [12000, 0.36], [17000, 0.62], [20000, 0.69], [24000, 0.74], [28000, 0.92]], mal = [], izadas = [];
        const alto = (ms) => (ms < 2600 ? 0 : alturas.findLast(([t]) => ms >= t)?.[1] || 0.05);
        const resta = (a, b) => a.map((x, i) => x - b[i]), punto = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0), une = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        let antes = null, cuando = 0, peor = 0, tirones = 0, mueve = 0;
        for (let ms = 0; ms <= reloj.ms; ms += 100) {
          v.rueda({ alto: alto(ms), luz: ms === reloj.ms ? null : reloj.luzEn(ms), plaza: reloj.plazaEn(ms), abre: reloj.abreEn(ms) }, ms === 0);
          window.avanza(100, 100);
          const { p, o, fov } = v.donde('portada'), tu = v.donde('tu'), f = une(resta(o, p)), d = cruz(f, [0, 1, 0]), der = une(d), arr = cruz(der, f), tan = Math.tan((fov * Math.PI) / 360);
          // Los pies y la gorra de «Tú», dentro de la foto mientras la cámara va con él.
          const donde = [0, 7.6].map((y) => { const q = resta([tu[0], tu[1] + y, tu[2]], p), z = punto(q, f); return [punto(q, der) / z / tan / (an / al), punto(q, arr) / z / tan]; });
          if (reloj.abreEn(ms) < 0.02 && donde.some(([x, y]) => Math.abs(x) > 0.93 || Math.abs(y) > 0.93)) mal.push(`${ms} ms: ${donde.map((q) => q.map((x) => x.toFixed(2)))}`);
          // La cámara no da tirones: lo que gira en un cuadro cambia poco del anterior.
          if (antes) { const g = Math.acos(Math.min(1, punto(f, antes.f))), m = Math.hypot(...resta(p, antes.p)); if (g > peor) [peor, cuando] = [g, ms]; if (antes.g !== undefined) tirones = Math.max(tirones, Math.abs(g - antes.g)); mueve = Math.max(mueve, m); antes = { f, p, g }; } else antes = { f, p };
          if (ms % 1000 === 0) izadas.push(v.izadas.map((x) => Number(x.toFixed(1))));
        }
        const fin = v.donde('portada');
        v.rueda(null);
        window.avanza(500, 100);
        const casa = v.donde('portada'), lejos = Math.hypot(...resta(fin.p, casa.p));
        v.destruye();
        window.aMano(false);
        return { mal, izadas, cuando, peor, tirones, mueve, lejos };
      }, [an, al, techo]);
      if (process.env.DICE) console.log(nombre, JSON.stringify(r));
      assert.deepEqual(r.mal.slice(0, 5), [], `${nombre}: «Tú» se sale de la foto en ${r.mal.length} cuadros`);
      assert.ok(r.peor < 0.07 && r.tirones < 0.02, `${nombre}: la cámara gira ${r.peor} y cambia ${r.tirones} de un cuadro a otro`);
      // A los 19 s, porque en otros mapas el primer campamento queda más lejos y se llega un poco después.
      assert.deepEqual([r.izadas[2], r.izadas[19], r.izadas.at(-1)], [[0, 0], [1, 0], [1, 1]], `${nombre}: cada bandera sube al llegar a su campamento`);
      assert.ok(r.lejos < 1.5, `${nombre}: acaba en la portada de la app (queda a ${r.lejos} m)`);
    }
    await cerrar();
  }

  // -------------------------------------------------------------- la app
  if (process.env.PARTE !== 'camara') {
    const abre = async (op) => {
      const x = await pagina(b, srv.url, { width: 700, height: 560, dia: '2026-12-12', hora: '10', config: { tresd: '3d', pestana: 'historia' }, ...op });
      x.p.setDefaultTimeout(170_000);
      await x.p.addInitScript(relojAMano);
      await x.abrir();
      await x.p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
      await x.p.waitForFunction(() => !document.getElementById('dh-peli').hidden);
      return x;
    };
    const mira = (p) => p.evaluate(() => {
      const d = document.getElementById('d-pelicula'), $ = (i) => document.getElementById(i);
      return { abierta: d.open, tres: d.dataset.tres === '', valle: d.querySelectorAll('.valle-3d').length, enCasa: document.querySelectorAll('.escena > .valle-3d').length, dibujos: d.querySelectorAll('#pe-montana svg').length, dia: Number($('pe-rango').value), hasta: Number($('pe-rango').max), fecha: $('pe-fecha').textContent, sats: $('pe-sats').textContent, ev: $('pe-ev').textContent, boton: $('pe-play').hidden ? '' : $('pe-play').dataset.estado, voz: $('pe-sr').textContent };
    });
    const espera = (p, f, x) => p.waitForFunction(f, x, { polling: 60 });
    {
      const { p, cerrar } = await abre();
      await p.waitForSelector('#m-huellas .huellas-oso', { state: 'attached' }); // al abrir, «Tú» sube sin rótulos ni huellas: se cuenta cuando ya llegó
      const antes = await p.evaluate(() => ({ nodos: document.querySelectorAll('#montana svg *').length, hoy: document.querySelector('#s-sats .sr').textContent.trim() }));
      await p.evaluate(() => { window.aMano(); document.getElementById('dh-peli-ver').click(); });
      await espera(p, () => document.getElementById('pe-play').dataset.estado === 'pausa' && document.querySelector('#d-pelicula .valle-3d'));
      const x0 = await mira(p);
      assert.deepEqual([x0.abierta, x0.tres, x0.valle, x0.enCasa, x0.dibujos, x0.dia, x0.ev], [true, true, 1, 0, 0, 0, 'Tu primera compra'], 'el valle se muda a la película, que empieza por la primera compra');
      await p.evaluate(() => window.avanza(3000, 100));
      assert.equal((await mira(p)).dia, 0, 'los primeros segundos son de la plaza');
      await p.evaluate(() => window.avanza(12_000, 100));
      const x1 = await mira(p);
      assert.ok(x1.dia > 60 && x1.dia < x1.hasta && x1.sats !== x0.sats && x1.boton === 'pausa', `a mitad de camino pasan los días: ${JSON.stringify(x1)}`);
      // En pausa se queda en su día; al seguir, continúa desde ahí.
      await p.evaluate(() => { document.getElementById('pe-play').click(); window.avanza(2000, 100); });
      const x2 = await mira(p);
      assert.ok(x2.boton === 'ver' && Math.abs(x2.dia - x1.dia) <= 1, 'la pausa detiene los días');
      await p.evaluate(() => { document.getElementById('pe-play').click(); window.avanza(22_000, 100); });
      const x3 = await mira(p);
      assert.deepEqual([x3.dia, x3.boton, x3.sats, x3.fecha], [x3.hasta, 'otra', antes.hoy.replace(/ sats$/, ''), 'Tu saldo hoy'], 'acaba en hoy, con el saldo de hoy');
      assert.match(x3.voz, /hoy/i, 'y se lo dice a quien usa lector de pantalla');
      // El deslizador, con el teclado: el primer día y tres días después.
      await p.evaluate(() => { const r = document.getElementById('pe-rango'); r.value = 40; r.dispatchEvent(new Event('input', { bubbles: true })); window.avanza(3000, 100); });
      const x4 = await mira(p);
      assert.deepEqual([x4.dia, x4.boton], [40, 'ver'], 'el deslizador lleva a cualquier día y ahí se queda');
      // Todo cabe y se toca: el botón, el deslizador y «Cerrar».
      const cajas = await p.evaluate(() => ['pe-cerrar', 'pe-play', 'pe-rango', 'pe-cap', 'pe-ctl'].map((i) => { const q = document.getElementById(i).getBoundingClientRect(); return [i, q.height >= 47.5, q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight]; }));
      assert.ok(cajas.every(([, alto, cabe]) => alto && cabe), JSON.stringify(cajas));
      await p.evaluate(() => { document.getElementById('pe-cerrar').click(); });
      await espera(p, () => !document.getElementById('d-pelicula').open && document.querySelector('.escena > .valle-3d'));
      const x5 = await p.evaluate(() => ({ nodos: document.querySelectorAll('#montana svg *').length, foco: document.activeElement?.id, tresd: document.documentElement.hasAttribute('data-tresd'), marca: document.getElementById('d-pelicula').hasAttribute('data-tres') }));
      assert.deepEqual(x5, { nodos: antes.nodos, foco: 'dh-peli-ver', tresd: true, marca: false }, 'al cerrar, la escena de la página y el valle vuelven a su sitio');

      // «Ver ese día» se abre detenida; si el 3D se apaga, sigue el dibujo, en el mismo día.
      await p.evaluate(() => { window.aMano(false); document.querySelector('#dh-linea .h-ev.h-hito .h-ver').click(); });
      await espera(p, () => document.querySelector('#d-pelicula .valle-3d'));
      const y0 = await mira(p);
      assert.ok(y0.boton === 'ver' && y0.dia > 0 && y0.dia < y0.hasta && /campamento/.test(y0.ev), `se abre en su fecha y quieta: ${JSON.stringify(y0)}`);
      await p.evaluate(() => document.querySelector('#d-pelicula .valle-3d').dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
      await espera(p, () => document.querySelector('#pe-montana svg'));
      const y1 = await mira(p);
      assert.deepEqual([y1.abierta, y1.tres, y1.valle, y1.dia, y1.sats, y1.boton], [true, false, 0, y0.dia, y0.sats, 'ver'], 'sin el 3D, la película sigue con el dibujo');
      await p.evaluate(() => document.getElementById('pe-cerrar').click());
      await espera(p, () => document.querySelectorAll('#montana svg').length && !document.querySelector('#pe-montana svg'));
      await cerrar();
    }
    {
      // Quien solo mira el libro: la misma película, sin tuteo. Y si pidió menos movimiento, no hay 3D ni reproducción.
      const { p, cerrar } = await abre({ lector: true, width: 390, height: 700 });
      await p.evaluate(() => { document.getElementById('dh-peli-ver').click(); });
      await espera(p, () => document.querySelector('#d-pelicula .valle-3d'));
      const z = await mira(p);
      assert.ok(/^Saldo del libro/.test(z.fecha) && !/\btu\b/i.test(z.fecha + z.ev), JSON.stringify(z));
      await p.evaluate(() => document.getElementById('pe-cerrar').click());
      await cerrar();
      const n = await pagina(b, srv.url, { width: 390, height: 700, dia: '2026-12-12', hora: '10', efectos: 'ninguno', config: { tresd: '3d', pestana: 'historia' } });
      await n.abrir();
      await n.p.click('#dh-peli-ver');
      await espera(n.p, () => document.querySelector('#pe-montana svg'));
      const w = await mira(n.p);
      assert.deepEqual([w.tres, w.valle, w.boton], [false, 0, ''], 'con efectos «ninguno», el dibujo y solo el deslizador');
      await n.cerrar();
    }
  }
} finally { srv.parar(); await b.close(); }
console.log('OK 484 · la película del ascenso con el valle en 3D');
