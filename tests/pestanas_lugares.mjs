// (563) Las pestañas son lugares. Con el valle en 3D, al ir a una pestaña asoma arriba una franja de la escena y la cámara vuela al sitio de esa
// pestaña; el contenido empieza justo debajo y sale en el acto. Sin 3D, con menos efectos, en «Todo junto» o en una pantalla muy baja, nada cambia.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
/** Dónde quedó todo: la franja que asoma entre la mini-cabecera y el contenido, y de qué pestaña es. */
const mira = (p) => p.evaluate(() => {
  const r = (s) => document.querySelector(s).getBoundingClientRect(), cab = r('#minicab').height;
  return { y: Math.round(scrollY), franja: document.documentElement.dataset.franja ?? '', asoma: Math.round(r('#principal').top - cab), lienzo: Math.round(r('.escena > .valle-3d').bottom - r('#principal').top), pestana: document.querySelector('#principal').dataset.pestana ?? 'resumen' };
});
/** Cambia de pestaña y espera a que la página pare. */
async function ve(p, cual) {
  await p.evaluate((c) => document.querySelector(`#pestanas [data-pestana="${c}"]`).click(), cual);
  // Doce cuadros seguidos sin moverse: con la página ocupada, por tiempo se daba por quieta a medio camino.
  await p.evaluate(() => new Promise((f) => { let y = -1, n = 0; const mira = () => { n = scrollY === y ? n + 1 : 0; y = scrollY; if (n > 12) f(0); else requestAnimationFrame(mira); }; setTimeout(mira, 120); }));
}
async function abre(op) {
  const q = await pagina(b, srv.url, { dia: '2026-12-12', hora: '10', ...op, config: { tresd: '3d', ...op.config } });
  await q.p.addInitScript(sinTarjeta);
  await q.p.addInitScript(appSinTarjeta);
  await q.abrir();
  if (!op.sin3d) await q.p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  return q;
}
try {
  for (const [width, height, alto] of [[390, 844, 143], [1440, 900, 153], [1920, 1080, 184]]) {
    const { p, cerrar } = await abre({ width, height });
    assert.equal((await mira(p)).franja, '', 'Al abrir se ve la portada, no una franja');
    let y = 0;
    for (const cual of ['graficos', 'historia', 'movimientos', 'graficos', 'resumen']) {
      await ve(p, cual);
      const m = await mira(p);
      assert.equal(m.pestana, cual);
      assert.equal(m.franja, cual, `${width}: la cámara va a la franja de ${cual}`);
      assert(Math.abs(m.asoma - alto) <= 2, `${width}: en ${cual} asoman ${m.asoma} px, y no ${alto}`);
      assert(Math.abs(m.lienzo) <= 2, `${width}: entre la escena y el contenido quedan ${m.lienzo} px`);
      // Todas empiezan a la misma altura: al pasar de una a otra la página no se mueve.
      if (y) assert.equal(m.y, y, `${width}: al pasar a ${cual} la página salta`);
      y = m.y;
    }
    // Al leer más abajo la escena sale de la pantalla; al ir a otra pestaña y regresar, se sigue donde se iba.
    if (width < 500) {
      await ve(p, 'movimientos');
      await p.evaluate(() => scrollBy({ top: 700, behavior: 'instant' }));
      const leia = await p.evaluate(() => scrollY);
      await ve(p, 'historia');
      await ve(p, 'movimientos');
      assert(Math.abs((await p.evaluate(() => scrollY)) - leia) <= 3, 'Se perdió por dónde se iba leyendo');
    }
    // Con el teclado se llega a los botones de la portada: la página sube a donde se ven.
    await ve(p, 'graficos');
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForFunction(() => !document.documentElement.dataset.franja);
    // Con la cámara subiendo se vuelve a medir (como al irse la barra del navegador) y se cambia de pestaña: los botones de la portada siguen en su sitio.
    const plaza = () => p.evaluate(() => { const b = /** @type {HTMLElement} */ (document.querySelector('#m-pueblo')); return b.hidden ? 'escondido' : ['left', 'top', 'width', 'height'].map((k) => b.style[k]).join(' '); }), estaba = await plaza();
    await p.evaluate(async () => { const h = /** @type {HTMLElement} */ (document.querySelector('#montana')); h.style.height = `${h.offsetHeight + 1}px`; await new Promise((f) => { setTimeout(f, 160); }); h.style.height = ''; });
    await ve(p, 'historia');
    assert.equal(await plaza(), estaba, `${width}: a medio vuelo se movió el botón de la plaza`);
    assert.equal((await mira(p)).franja, 'historia');
    await p.evaluate(() => document.querySelector('#m-pueblo').focus({ preventScroll: true }));
    await p.waitForFunction(() => scrollY === 0 && !document.documentElement.dataset.franja);
    await cerrar();
  }
  // La cámara, cuadro a cuadro: llega en un segundo, y al cambiar de pestaña a medio camino, o al arrepentirse, ni se para ni da un salto.
  const { p, cerrar } = await abre({ width: 390, height: 844 });
  const vuelos = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), dt = 1 / 60;
    let cam = null, t = 0;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [1440, 900], franja: () => 153, hora: 'dia', vista: 'portada', t: 0, fijo: true, dia: {}, alArmar: (e) => { cam = e.cam; } });
    const da = (s, f) => { for (let k = 0; k < s / dt; k++) { t += dt; v.cuadro({ t, dt, ver: false, vuela: true }); f?.(); } };
    return [['portada', 'graficos'], ['graficos', 'historia'], ['graficos', 'historia', 'movimientos'], ['graficos', 'historia', 'graficos'], ['movimientos', 'resumen', 'historia', 'portada']].map(([de, ...van]) => {
      v.ve(de, 0.01);
      da(0.5);
      let p0 = cam.position.clone(), u0 = p0.clone().set(0, 0, 0), salto = 0, corre = 0;
      const mira = () => { const u = cam.position.clone().sub(p0).divideScalar(dt); salto = Math.max(salto, u.distanceTo(u0)); corre = Math.max(corre, u.length()); u0 = u; p0 = cam.position.clone(); };
      for (const k of van.slice(0, -1)) { v.ve(k); da(0.3, mira); }
      const a = cam.position.clone();
      v.ve(van.at(-1));
      da(1.05, mira);
      const b = cam.position.clone();
      da(1);
      return { van: [de, ...van].join(' > '), falta: b.distanceTo(cam.position) / a.distanceTo(cam.position), salto: salto / corre };
    });
  });
  await cerrar();
  for (const { van, falta, salto } of vuelos) {
    assert(falta < 0.06, `${van}: al segundo aún falta el ${Math.round(falta * 100)} % del camino`);
    assert(salto < 0.2, `${van}: de un cuadro a otro la velocidad cambia un ${Math.round(salto * 100)} % de lo que corre`);
  }
  // En Historia se ve al pueblo: quien está parado sale entero o no sale, y la cámara no anda acomodándose a cada rato.
  const h = await abre({ width: 390, height: 844 });
  const cortes = await h.p.evaluate(async () => {
    const V = await import('/valle-3d.js'), { otroDia } = await import('/dia-3d.js'), malos = [];
    for (const [an, al, alto] of [[390, 844, 143], [1920, 1080, 184]]) for (const [dia, hora, crece] of /** @type {[string, number, any?][]} */ ([['2027-06-20', 20.75], ['2027-06-18', 9.75], ['2027-06-25', 11.75], ['2027-06-10', 18.75], ['2027-06-15', 20.75], ['2027-02-13', 17.25], ['2027-01-15', 10.25], ['2026-12-24', 19.25],
      // (637) Y con el pueblo que crece: los primeros, con quien acaba de llegar presentándose en la plaza, y los once.
      ['2027-01-08', 9.25, { n: 2, nuevo: 'costura' }], ['2027-03-23', 14.25, { n: 4, nuevo: 'heladera' }], ['2027-06-10', 9.25, { n: 16, nuevo: '' }], ['2027-03-20', 17.4, { n: 16, nuevo: '' }]])) {
      const lienzo = document.createElement('canvas');
      let e = null, t = 0, veces = 0, iba = false, fov = 0, giro = 0;
      const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [an, al], franja: () => alto, pie: () => 100, hora: hora > 18 ? 'noche' : 'dia', vista: 'portada', t: 0, fijo: true, doce: () => hora * 3600 + t, dia: { ...otroDia(dia, hora), pueblo: crece && { parte: null, recien: '', obras: 6, lleva: 0, arbol: 9, ...crece } }, alArmar: (x) => { e = x; } });
      const da = (s) => { for (let k = 0; k < s / 0.2; k++) { t += 0.2; v.cuadro({ t, dt: 0.2, ver: false, vuela: true }); if (t < 5) continue; e.cam.updateMatrixWorld(); const m = e.cam.matrixWorld.elements, g = Math.atan2(m[8], m[10]), va = Math.abs(g - giro) + Math.abs(e.cam.fov - fov) / 60 > 0.0015; if (va && !iba && giro) veces++; iba = va; giro = g; fov = e.cam.fov; } };
      const donde = () => [...e.osos.todos, ...e.vec.todos].filter((s) => s.obj.visible && s.obj.parent && s.obj.position.z > 60).map((s) => [s, s.obj.position.x, s.obj.position.z]);
      v.cuadro({ t, dt: 0.1, ver: false });
      v.ve('historia', 0.01);
      da(24);
      const antes = donde();
      da(3);
      for (const [s, x, z] of donde()) {
        const a = antes.find((q) => q[0] === s), q = s.obj.position.clone(), en = (m, dx = 0) => { q.copy(s.obj.position); q.y += s.alto * m; q.x += s.alto * dx; q.project(e.cam); return [((q.x + 1) / 2) * an, ((1 - q.y) / 2) * al]; };
        if (!a || Math.hypot(a[1] - x, a[2] - z) > 0.1) continue; // va de paso
        const [cx, arriba] = en(1), w = Math.abs(en(0.7, 0.3)[0] - en(0.7)[0]), pies = en(0)[1], hoja = al - 17, techo = al - alto;
        if (cx + w < 3 || cx - w > an - 3 || arriba > hoja - 3 || pies < techo + 3) continue; // no sale
        if (cx - w < -3 || cx + w > an + 3 || arriba < techo - 3 || pies - hoja > (pies - arriba) * 0.25) malos.push(`${s.quien}, el ${dia} a las ${hora} en ${an}`);
      }
      if (veces > 1) malos.push(`la cámara se acomoda ${veces} veces el ${dia} a las ${hora} en ${an}`);
      v.destruye();
    }
    return malos;
  });
  await h.cerrar();

  // Al guardar una compra desde cualquier pestaña, la página sube, se pasa por la portada y se va a la orilla: «Tú» camina igual (521). Y con la
  // hoja encima, el valle espera. La página sube tarde, como en un aparato lento: entonces la portada se pide cuando el paseo ya está armado.
  for (const [width, height] of [[1920, 1080], [390, 844]]) {
    const { p, cerrar } = await abre({ width, height, diaReal: true });
    let sats = 1200;
    // Con «otra», mientras sale el recibo se abre otra vez la hoja: no se va a la orilla, y la compra que sigue sí camina.
    for (const cual of ['resumen', 'graficos', 'otra', 'historia', 'movimientos']) {
      if (cual === 'resumen') await ve(p, 'graficos'); // ya se está en ella, arriba: se llega desde otra
      const va = cual === 'otra' ? 'movimientos' : cual;
      await ve(p, va);
      await p.waitForFunction((c) => document.documentElement.dataset.franja === c, va);
      sats += 100;
      await p.click('#anotar');
      await p.fill('#h-sats', String(sats));
      await p.fill('#h-usd', (sats * 0.0007).toFixed(2));
      const espera = await p.evaluate(async () => { const { tapada } = await import(performance.getEntriesByType('resource').find((r) => r.name.includes('/lugares-pestana.js')).name); for (let i = 0; i < 100 && !tapada(); i++) await new Promise((f) => { setTimeout(f, 20); }); return tapada(); });
      assert.ok(espera, `${cual} a ${width}: con la hoja encima, el valle espera`);
      await p.evaluate(() => { const sube = window.scrollTo.bind(window); window.scrollTo = (/** @type {any} */ ...a) => { if (a[0]?.behavior === 'smooth') { window.scrollTo = sube; setTimeout(() => sube(...a), 1100); } else sube(...a); }; });
      if (cual === 'otra') {
        // Igual que en orilla_viva. En un equipo cargado, solo el viaje de ida y vuelta a Playwright puede durar más que el recibo.
        await p.evaluate(() => {
          const hoja = document.getElementById('hoja'), boton = document.getElementById('anotar');
          new MutationObserver((_, o) => {
            if (!hoja.hidden) return;
            o.disconnect();
            const { x, y, width, height } = boton.getBoundingClientRect();
            const libre = boton.contains(document.elementFromPoint(x + width / 2, y + height / 2));
            hoja.dataset.otra = libre && document.querySelector('.re-caja[data-ver]') ? 'durante el recibo' : 'sin botón o sin recibo';
            if (libre) boton.click();
          }).observe(hoja, { attributes: true, attributeFilter: ['hidden'] });
        });
      }
      await p.click('#guardar');
      const confirmar = p.locator('#hoja.abierta #guardar:enabled', { hasText: /^Sí, guardar así$/ });
      if (await confirmar.isVisible()) await confirmar.click();
      if (cual === 'otra') {
        await p.waitForFunction(() => document.getElementById('hoja').dataset.otra);
        assert.equal(await p.locator('#hoja').getAttribute('data-otra'), 'durante el recibo');
        await p.waitForTimeout(3500);
        assert.ok(await p.locator('#hoja.abierta').isVisible(), 'la segunda hoja sigue abierta');
        assert.equal(await p.locator('#d-orilla').evaluate((d) => d.open), false, 'la orilla no se abre encima de la hoja');
        await p.keyboard.press('Escape');
        await p.waitForFunction(() => document.querySelector('#hoja').hidden);
        continue;
      }
      await p.locator('#d-orilla[open]').waitFor({ timeout: 20000 });
      assert.ok(await p.locator('#d-orilla').evaluate((d) => d.hasAttribute('data-anda')), `${cual} a ${width}: al guardar, «Tú» no camina por la orilla`);
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.querySelector('#d-orilla').open && !document.documentElement.hasAttribute('data-en-orilla'));
      // De vuelta, la portada: arriba del todo, sin franja y con sus botones.
      await p.waitForFunction(() => document.querySelector('.v3-rotulos') && !document.querySelector('.v3-rotulos').hidden);
      const m = await mira(p);
      assert.deepEqual([m.y, m.franja, m.pestana], [0, '', 'resumen'], `${cual} a ${width}: al saltarse el paseo se vuelve a la portada`);
    }
    await cerrar();
  }
  assert.deepEqual(cortes, [], 'en Historia, cada quien sale entero o no sale');
  // Quien no quiere el viaje no lo ve, y en una pantalla muy baja hace falta todo el alto para leer.
  for (const [porque, op] of Object.entries({
    'con «Esenciales»': { efectos: 'esenciales', sin3d: true }, 'sin efectos': { efectos: 'ninguno', sin3d: true }, 'sin 3D': { config: { tresd: '2d' }, sin3d: true },
    'en «Todo junto»': { config: { pestanas: 'todo' } }, 'con el teléfono acostado': { width: 844, height: 390, movil: true },
  })) {
    const { p, cerrar } = await abre({ width: 390, height: 844, ...op });
    if (porque !== 'en «Todo junto»') {
      await ve(p, 'graficos');
      const q = await p.evaluate(() => Math.round(document.querySelector('#principal').getBoundingClientRect().top - document.querySelector('#minicab').offsetHeight));
      assert(q <= 40, `${porque}, el contenido empieza bajo la mini-cabecera (${q})`);
    } else await p.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => document.documentElement.dataset.franja ?? ''), '', `${porque} no hay franja`);
    await cerrar();
  }
  console.log('OK 563 · las pestañas son lugares: cada una con el suyo, todas a la misma altura, y sin franja para quien no la quiere');
} finally { srv.parar(); await b.close(); }
