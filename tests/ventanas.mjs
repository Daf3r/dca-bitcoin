// (642) Todas las ventanas se abren y se cierran igual: salen de donde se tocó y vuelven ahí, sin saltos, y nunca hacen esperar a quien va con prisa.
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const SUELTAS = 7;
// Los tiempos con nombre dicen lo mismo en la hoja de estilos y en el módulo.
{
  const css = await readFile(new URL('../app/static/styles.css', import.meta.url), 'utf8'), js = await readFile(new URL('../app/static/movimiento.js', import.meta.url), 'utf8');
  const junto = (t) => t.replace(/\s|(?<![\d])0(?=\.)/g, '');
  for (const [nombre, variable] of [['CORTO', 'corto'], ['MEDIO', 'medio'], ['LARGO', 'largo'], ['LLEGA', 'llega'], ['VA', 'va'], ['CAMBIA', 'cambia'], ['ASOMA', 'asoma']]) {
    const enCss = new RegExp(`--m-${variable}:\\s*([^;]+);`).exec(css)?.[1], enJs = new RegExp(`\\b${nombre} = ('[^']+'|\\d+)`).exec(js)?.[1].replaceAll("'", '');
    assert.equal(junto(String(enCss)).replace(/ms$/, ''), junto(String(enJs)), `--m-${variable} y ${nombre} no dicen lo mismo`);
  }
  // (646) Una animación nueva de la interfaz usa esos nombres. A mano quedan las de la escena (`--t-…`), los trenes y dos adornos largos.
  let sueltas = 0;
  for (const f of await readdir(new URL('../app/static/', import.meta.url))) if (f.endsWith('.css')) {
    for (const l of (await readFile(new URL(`../app/static/${f}`, import.meta.url), 'utf8')).split('\n')) if (!/var\(--t-(gesto|accion|ambiente)\)/.test(l)) sueltas += l.replace(/--[\w-]+:\s*cubic-bezier/g, '').split('cubic-bezier(').length - 1;
  }
  assert.ok(sueltas <= SUELTAS, `hay ${sueltas} curvas escritas a mano en los estilos (eran ${SUELTAS}): usa --m-llega, --m-va, --m-cambia o --m-asoma`);
}

/** Cada cuadro: dónde está la ventana y cuánto se ve, mientras `hace` y `ms` más. */
const mira = (p, d, hace, ms) => p.evaluate(async ([d, hace, ms]) => {
  const el = document.querySelector(d), cuadros = [], t0 = performance.now();
  const lee = () => {
    const c = getComputedStyle(el), m = new DOMMatrix(c.transform === 'none' ? undefined : c.transform);
    cuadros.push({ t: Math.round(performance.now() - t0), abierta: el.open, se: c.display !== 'none', o: Number(c.opacity), x: m.e, y: m.f, s: m.a });
  };
  // Lo que va al principio se hace ya: con un temporizador de cero, una máquina ocupada enseña antes un cuadro de como estaba.
  for (const [cuando, que] of hace) { const haz = () => { if (que === 'cierra') el.close(); else document.querySelector(que).click(); }; if (cuando) setTimeout(haz, cuando); else haz(); }
  // Con la máquina ocupada los cuadros llegan tarde: se sigue mirando hasta que acaba de moverse.
  while (performance.now() - t0 < ms || (performance.now() - t0 < 4000 && el.getAnimations().some((a) => a.playState !== 'finished'))) { await new Promise(requestAnimationFrame); lee(); }
  return cuadros;
}, [d, hace, ms]);
/** Entre dos cuadros vistos no cambia más de lo que toca por el tiempo que pasó. */
const sinSaltos = (cuadros, que, tope = 0.02) => {
  const v = cuadros.filter((c) => c.se);
  for (let i = 1; i < v.length; i++) {
    const dt = Math.max(16, v[i].t - v[i - 1].t), va = Math.abs(v[i].o - v[i - 1].o) / dt;
    assert.ok(va < tope, `${que}: salta de ${v[i - 1].o.toFixed(2)} a ${v[i].o.toFixed(2)} en ${dt} ms`);
  }
};

const s = await servidor('anio'), b = await chromium.launch();
try {
  // En fila: cada una necesita sus cuadros.
  for (const [width, height, capa] of /** @type {[number, number, boolean][]} */ ([[1440, 900, true], [1280, 800, false], [390, 844, true]])) {
    const { p, abrir, cerrar } = await pagina(b, s.url, { width, height }), ctx = p.context(), aqui = `${width} px${capa ? '' : ', sin «overlay» (Safari)'}`;
    if (!capa) await ctx.addInitScript(() => { const { supports } = CSS; CSS.supports = (...a) => a[0] !== 'overlay' && supports.apply(CSS, a); });
    await abrir();
    const boton = await p.evaluate(() => { const r = document.getElementById('cuenta-btn').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });

    // Sale de donde se tocó y vuelve ahí.
    const llega = await mira(p, '#d-cuenta', [[0, '#cuenta-btn']], 700), primero = llega.find((c) => c.se);
    assert.ok(primero && llega.at(-1).o === 1 && llega.at(-1).s === 1 && llega.at(-1).y === 0, `${aqui}: «Tu cuenta» llega a su sitio ${JSON.stringify([primero, llega.at(-1)])}`);
    sinSaltos(llega, `${aqui}, al abrir`, 0.03);
    let va = await mira(p, '#d-cuenta', [[0, 'cierra']], 500);
    // Con la máquina muy ocupada puede no haber ni un cuadro mientras se va: se repite. Si se quitara de golpe, fallaría las tres veces.
    for (let otra = 0; otra < 2 && !va.some((c) => c.se); otra++) {
      await mira(p, '#d-cuenta', [[0, '#cuenta-btn']], 700);
      va = await mira(p, '#d-cuenta', [[0, 'cierra']], 500);
    }
    const yendo = va.filter((c) => c.se);
    assert.ok(yendo.length && yendo.every((c) => !c.abierta), `${aqui}: al cerrar ya no está abierta, pero se ve irse (${yendo.length} cuadros)`);
    assert.ok(!va.at(-1).se, `${aqui}: al final no queda nada a la vista`);
    sinSaltos(va, `${aqui}, al cerrar`, 0.03);
    const caja = await p.evaluate(() => { const d = document.getElementById('d-cuenta'); d.style.display = 'block'; const r = [d.offsetLeft + d.offsetWidth / 2, d.offsetTop + d.offsetHeight / 2]; d.style.display = ''; return r; });
    if (width < 700) assert.ok(Math.max(...llega.map((c) => c.y)) > 100 && Math.max(...yendo.map((c) => c.y)) > 60, `${aqui}: la hoja sube y baja por el borde de abajo`);
    else for (const c of [primero, yendo.at(-1)]) if (Math.abs(c.x) > 2) assert.equal(Math.sign(c.x), Math.sign(boton[0] - caja[0]), `${aqui}: se mueve hacia el botón que la abrió`);

    // Se interrumpe a medio camino: sigue desde donde estaba, sin volver a empezar.
    const vuelta = await mira(p, '#d-cuenta', [[0, '#cuenta-btn'], [420, 'cierra'], [490, '#cuenta-btn']], 1100);
    sinSaltos(vuelta.filter((c) => c.t > 440), `${aqui}, al volver a abrir a medio irse`, 0.03);
    assert.ok(vuelta.at(-1).abierta && vuelta.at(-1).o === 1, `${aqui}: vuelta a abrir, se queda abierta`);
    const corta = await mira(p, '#d-cuenta', [[0, 'cierra'], [400, '#cuenta-btn'], [480, 'cierra']], 900);
    sinSaltos(corta.filter((c) => c.t > 500), `${aqui}, al cerrar a medio llegar`, 0.03);
    assert.ok(!corta.at(-1).se && !await p.locator('[data-se-va], .ventana-sombra').count(), `${aqui}: cerrada a medio llegar, no deja nada`);

    // Con prisa: lo que hay debajo se puede tocar desde el primer instante.
    await p.evaluate(() => document.getElementById('cuenta-btn').click());
    await p.waitForTimeout(420);
    const debajo = await p.evaluate(([x, y]) => { document.getElementById('d-cuenta').close(); return document.elementFromPoint(x, y)?.closest('button')?.id; }, boton);
    assert.equal(debajo, 'cuenta-btn', `${aqui}: recién cerrada, el botón de debajo ya responde`);

    // Con Escape y con su botón, igual.
    for (const [como, hace] of [['Escape', () => p.keyboard.press('Escape')], ['su botón', () => p.locator('#d-precio .cerrar').first().click()]]) {
      await p.waitForTimeout(350);
      await p.evaluate(() => document.getElementById('precio-abrir').click());
      await p.waitForTimeout(450);
      // Se mide lo que tarda en irse, no un cuadro: con la máquina muy ocupada se iba entera entre un cuadro y el siguiente. Y se empieza a medir antes de tocar nada.
      await p.evaluate(() => {
        const d = document.getElementById('d-precio');
        /** @type {any} */ (window).__tardo = new Promise((ok) => {
          let cerro = 0;
          const fin = (/** @type {number} */ ms) => { o.disconnect(); ok(ms); };
          const o = new MutationObserver(() => { if (!d.open) cerro ||= performance.now(); if (cerro && !d.hasAttribute('data-se-va')) fin(performance.now() - cerro); });
          o.observe(d, { attributes: true, attributeFilter: ['open', 'data-se-va'] });
          setTimeout(fin, 8000, -1);
        });
      });
      await hace();
      const tardo = await p.evaluate(() => /** @type {any} */ (window).__tardo);
      assert.ok(tardo >= 100, `${aqui}: con ${como} también se ve irse (${tardo < 0 ? 'no se cerró' : `${Math.round(tardo)} ms`})`);
      await p.waitForFunction(() => getComputedStyle(document.getElementById('d-precio')).display === 'none');
    }

    // Tapar las cifras no espera a nadie: lo que se iba desaparece en ese instante.
    await p.evaluate(() => document.getElementById('precio-abrir').click());
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => { document.documentElement.dataset.discreto = ''; const d = document.getElementById('d-precio'); d.close(); const r = getComputedStyle(d).display; delete document.documentElement.dataset.discreto; return r; }), 'none', `${aqui}: con las cifras tapadas se cierra al instante`);
    await cerrar();
  }
  // Sin efectos, el estado final y ya.
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 390, height: 844, efectos: 'ninguno' });
  await abrir();
  const nada = await mira(p, '#d-cuenta', [[0, '#cuenta-btn'], [250, 'cierra']], 450);
  assert.ok(nada.filter((c) => c.se).every((c) => c.o === 1 && c.y === 0 && c.abierta), 'sin efectos aparece y se va sin moverse');
  await cerrar();
  console.log('Las ventanas: salen de donde se tocó, vuelven ahí, se interrumpen sin saltar y no hacen esperar.');
} finally { await b.close(); s.parar(); }
