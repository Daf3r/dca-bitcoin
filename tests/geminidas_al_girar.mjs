// (711) La noche de las Gemínidas, con «Cumbre» abierta, se gira el teléfono: los osos se echan en un sitio de pie y en otro acostado, y la cámara tiene que ir al
// nuevo. Se quedaba mirando el de antes, y la manta salía de la pantalla. Con la tarjeta gráfica simulada.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  await Promise.all(['', '-reino', '-remiendo'].map(async (mundo) => {
    const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 390, height: 844, dia: '2026-12-13', hora: '20' });
    await p.addInitScript(sinTarjeta);
    await abrir();
    const r = await p.evaluate(async (mundo) => {
      document.documentElement.dataset.mundo = mundo.slice(1);
      const V = await import(`/valle-3d${mundo}.js`), lienzo = document.createElement('canvas');
      let caja = [390, 844], t = 5, camara = null;
      const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => caja, hora: 'noche', vista: 'portada', t: 0, foto: true, fijo: true, dia: { geminidas: 1 }, alArmar: (x) => { camara = x.cam; } });
      const cuadro = () => { t += 0.1; v.cuadro({ t, dt: 0.1 }); }, gira = (q) => { caja = q; v.mide(); cuadro(); cuadro(); };
      /** Dónde está la cámara y a quiénes se ve en la franja de en medio. */
      const mira = () => { const l = new Set(), [an, al] = caja; for (let x = 0.2; x <= 0.8; x += 0.02) for (let y = 0.3; y < 1; y += 0.03) { const q = v.quien(an * x, al * y); if (q) l.add(q.quien ?? q); } return { p: camara.position.toArray(), l: [...l].filter((q) => ['camisita', 'guia', 'chiquitin'].includes(q)).sort() }; };
      const abre = () => { v.ve('portada', 0); cuadro(); v.ve('cumbre', 0); cuadro(); cuadro(); return mira(); };
      cuadro();
      const DE_PIE = [390, 844], ACOSTADO = [844, 390], deUna = [abre()];
      gira(ACOSTADO); const girado = mira(); deUna.push(abre());
      gira(DE_PIE); const vuelto = mira();
      v.destruye();
      return { deUna, girado, vuelto };
    }, mundo);
    const lejos = (a, b) => Math.hypot(...a.p.map((x, i) => x - b.p[i])), que = mundo || 'el valle';
    assert(lejos(...r.deUna) > 10, `${que}: de pie y acostado se echan en sitios distintos`);
    assert(lejos(r.girado, r.deUna[1]) < 0.05, `${que}: al acostar el teléfono la cámara se queda a ${lejos(r.girado, r.deUna[1]).toFixed(1)} m de donde debe`);
    assert(lejos(r.vuelto, r.deUna[0]) < 0.05, `${que}: y al ponerlo de pie, a ${lejos(r.vuelto, r.deUna[0]).toFixed(1)} m`);
    for (const q of [r.deUna[0], r.deUna[1], r.girado, r.vuelto]) assert.equal(q.l.length, 3, `${que}: se ven los tres (${q.l})`);
    await cerrar();
  }));
  console.log('OK 711 · las Gemínidas: al girar el teléfono, los tres siguen a la vista en los tres mapas');
} finally { srv.parar(); await b.close(); }
