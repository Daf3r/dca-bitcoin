// (647) De una pestaña a otra: lo de antes se va mientras lo nuevo llega (nunca un cuadro vacío), la barra no se mueve, la luz y el osito van juntos,
// lo que carga tarde no empuja, y quien va con prisa no espera ni deja nada a medias.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

/** Cambia a esas pestañas, una cada `cada` ms, y apunta cada cuadro hasta que todo se queda quieto. */
const cambia = (p, van, cada = 0) => p.evaluate(async ([van, cada]) => {
  const cuerpo = document.getElementById('principal'), nav = document.getElementById('pestanas'), cuadros = [], t0 = performance.now();
  const x = (e, pseudo) => new DOMMatrix(getComputedStyle(e, pseudo).transform).e, alfa = (e) => Number(getComputedStyle(e).opacity);
  const seVe = (e) => { const r = e.getBoundingClientRect(); return e.checkVisibility() && r.height > 0 && r.bottom > 60 && r.top < innerHeight - 90; };
  const lee = () => {
    const T = [...cuerpo.querySelectorAll('[data-p]')].filter((e) => !e.parentElement.closest('[data-p]') && seVe(e)), osos = nav.querySelector('.pe-oso');
    const B = nav.getBoundingClientRect(), da = (x, y) => document.elementFromPoint(x, y);
    cuadros.push({
      // La barra vive dentro de la página: si la página forma su propia capa, el fundido de abajo la tapa entera (pasó, y solo se vio en una tira).
      encima: ((c) => c.zIndex === 'auto' && c.transform === 'none' && c.opacity === '1' && c.filter === 'none')(getComputedStyle(cuerpo)),
      // Lo que toca el dedo: la barra y lo nuevo, nunca algo que se está yendo.
      toca: nav.contains(da(B.x + B.width * 0.1, B.y + B.height / 2)) && [0.3, 0.5, 0.7].every((q) => !da(innerWidth / 2, innerHeight * q)?.closest('[data-sale]')),
      t: Math.round(performance.now() - t0), van: T.filter((e) => 'sale' in e.dataset).map(alfa), llega: T.filter((e) => !('sale' in e.dataset)).map(alfa), barra: nav.getBoundingClientRect().bottom - innerHeight,
      luz: x(nav, '::before'), oso: osos ? x(osos) : null, ancho: osos ? Math.abs(new DOMMatrix(getComputedStyle(osos.querySelector('.pe-oso-g')).transform).a) : 1,
    });
  };
  const alTocar = [];
  for (const [i, t] of van.entries()) {
    if (i) await new Promise((ok) => setTimeout(ok, cada));
    nav.querySelector(`[data-pestana="${t}"]`).click();
    alTocar.push(cuerpo.dataset.pestana === t);
  }
  while (performance.now() - t0 < 900 || (performance.now() - t0 < 6000 && (cuerpo.querySelector('[data-sale]') || 'entra' in cuerpo.dataset))) { await new Promise(requestAnimationFrame); lee(); }
  return { cuadros, alTocar, restos: document.querySelectorAll('[data-sale], [data-queda], [data-deja], #principal [inert]').length, estilo: [...cuerpo.querySelectorAll('[data-p]')].filter((e) => ['left', 'top', 'width', 'height', '--pe-op'].some((k) => e.style.getPropertyValue(k))).length };
}, [van, cada]);

const s = await servidor('anio'), b = await chromium.launch();
try {
  for (const [width, height] of [[1920, 1080], [390, 844]]) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width, height });
    // La red, lenta: lo que llega tarde encuentra su sitio guardado.
    for (const que of ['**/api/historico*', '**/recuerdos.js*', '**/libro-abierto.js*']) await p.route(que, async (r) => { await new Promise((ok) => setTimeout(ok, 500)); await r.continue().catch(() => {}); });
    await abrir();
    // Aquí no hay tarjeta gráfica: sin pintar la escena, la interfaz va a sesenta cuadros.
    await p.evaluate(() => {
      document.getElementById('montana').style.visibility = 'hidden';
      window.empuja = [];
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.empuja.push([Number(e.value.toFixed(4)), ...e.sources.slice(0, 3).map((q) => q.node?.id || q.node?.className || q.node?.nodeName || 'un adorno')]); }).observe({ type: 'layout-shift' });
    });
    for (const [t, listo] of [['graficos', '#lienzo svg'], ['historia', '#dh-memoria:not([aria-busy="true"]) .lb']]) {
      await p.click(`#pestanas [data-pestana="${t}"]`);
      await p.waitForSelector(listo);
      await p.waitForTimeout(300);
    }
    const empuja = await p.evaluate(() => window.empuja);
    assert.ok(empuja.every(([v]) => v < 0.01), `${width}: la primera vez, algo llega tarde y empuja: ${JSON.stringify(empuja.filter(([v]) => v >= 0.01))}`);

    // De una a otra, ya vistas todas.
    await p.click('#pestanas [data-pestana="movimientos"]');
    await p.waitForTimeout(700);
    for (const t of ['graficos', 'resumen', 'historia', 'movimientos']) {
      const r = await cambia(p, [t]), C = r.cuadros;
      assert.ok(r.alTocar.every(Boolean), `${width} · ${t}: no cambió en el mismo toque`);
      assert.ok(C.every((c) => c.encima), `${width} · ${t}: la barra de abajo queda tapada`);
      assert.ok(C.every((c) => c.toca), `${width} · ${t}: lo que se va todavía recibe los toques`);
      // Lo que se va y lo que llega, juntos, nunca dejan la pantalla vacía.
      const vacio = C.filter((c) => Math.max(0, ...c.van) + Math.max(0, ...c.llega) < 0.35);
      assert.ok(!vacio.length, `${width} · ${t}: ${vacio.length} cuadros casi vacíos: ${JSON.stringify(vacio.slice(0, 3))}`);
      assert.ok(C.some((c) => c.van.length), `${width} · ${t}: lo de antes se cortó de golpe`);
      const alto = C.map((c) => c.barra);
      assert.ok(Math.max(...alto) - Math.min(...alto) < 1, `${width} · ${t}: la barra de abajo se movió ${(Math.max(...alto) - Math.min(...alto)).toFixed(1)} px`);
      for (const c of C) assert.ok(Math.abs(c.luz - c.oso) < 2, `${width} · ${t}: a los ${c.t} ms la luz va por ${c.luz} y el osito por ${c.oso}`);
      assert.ok(C.every((c) => c.ancho === 1), `${width} · ${t}: el osito se aplasta al darse la vuelta`);
      assert.equal(r.restos + r.estilo, 0, `${width} · ${t}: quedó algo a medias`);
    }
    // Con prisa: ida, vuelta y a otra sin esperar.
    for (const cada of [0, 40, 110]) {
      const r = await cambia(p, ['graficos', 'movimientos', 'graficos', 'historia', 'resumen'], cada);
      assert.ok(r.alTocar.every(Boolean), `${width}: con prisa (${cada} ms) alguna no cambió en el toque`);
      assert.equal(r.restos + r.estilo, 0, `${width}: con prisa (${cada} ms) quedó algo a medias`);
      assert.ok(Math.min(...r.cuadros.at(-1).llega) > 0.99, `${width}: con prisa (${cada} ms) la última no terminó de llegar`);
    }
    // Con «Ninguno», el estado final en el acto.
    await p.evaluate(() => window.libroEfectos.fijar('ninguno'));
    const r = await cambia(p, ['graficos']);
    assert.ok(r.cuadros.every((c) => !c.van.length && c.llega.every((o) => o === 1)), `${width}: con «Ninguno» algo se mueve`);
    console.log(`${width}: de una pestaña a otra, sin huecos ni brincos`);
    await cerrar();
  }
} finally { await b.close(); s.parar(); }
