// 474 · Medir entre dos días sobre el gráfico de precio: ratón, dedo y teclado, y que los gestos de antes siguen igual.
import assert from 'node:assert/strict';
import axe from 'axe-core';
import { chromium } from 'playwright';
import { comprobarToque, DIA_DATOS, pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('anio');
// Un precio distinto cada día y dos días sin cierre: así se sabe qué tiene que salir.
const dia = (n) => new Date(Date.parse(DIA_DATOS) - n * 864e5).toISOString().slice(0, 10);
const precios = Array.from({ length: 400 }, (_, i) => [dia(400 - i), 50000 + i * 100]).filter(([f]) => f !== dia(100) && f !== dia(101));
const precioDe = new Map(precios);

async function graficos(opciones) {
  const v = await pagina(b, s.url, { efectos: 'ninguno', ...opciones }), { p } = v;
  p.setDefaultTimeout(30000);
  await p.route('**/api/historico?*', (r) => r.fulfill({ json: { precios } }));
  await v.abrir();
  await p.click('#pestanas [data-pestana="graficos"]');
  await p.waitForSelector('#lienzo .g-linea');
  await p.click('#rangos [data-r="182"]');
  await p.waitForSelector('#rangos [data-r="182"][aria-pressed="true"]');
  const compras = await (await p.request.get(`${s.url}/api/compras`)).json();
  /** Lo que se está midiendo: las dos fechas (de su control) y lo que se lee. */
  const leer = () => p.evaluate(async () => {
    const { S } = await import(document.querySelector('script[type=module][src*="app.js"]').src.replace('app.js', 'estado.js'));
    const [i, j] = [...document.querySelectorAll('#g-medidor input')].map((e) => e.valueAsNumber), max = Number(document.querySelector('#gm-fin input').max);
    const serie = S.historico.map(([f]) => f).slice(-max); // la serie visible: los últimos cierres y la cotización de hoy
    const fecha = (k) => serie[k] ?? 'hoy';
    return { a: fecha(i), b: fecha(j), i, j, max, texto: document.querySelector('#g-medida .g-resumen').innerText.replace(/\s+/g, ' '), frase: document.querySelector('#g-medida .sr').textContent };
  });
  /** Lo que tiene que decir, contado aparte. */
  const revisar = async (que) => {
    const t = await leer();
    const suyas = compras.filter((c) => c.tipo !== 'venta' && !c.anulada_ts && c.fecha >= t.a && (t.b === 'hoy' || c.fecha <= t.b));
    const sats = suyas.reduce((n, c) => n + c.sats, 0).toLocaleString('en-US');
    assert.ok(t.texto.includes(`Compras ${suyas.length} `) && t.texto.endsWith(` ${sats}`), `${que}: ${suyas.length} compras y ${sats} sats de ${t.a} a ${t.b} («${t.texto}»)`);
    if (t.b !== 'hoy' && t.a !== t.b) {
      const p0 = precioDe.get(t.a), p1 = precioDe.get(t.b);
      assert.ok(t.texto.includes(`BTC +$${(p1 - p0).toLocaleString('en-US')} +${((p1 / p0 - 1) * 100).toFixed(1)}%`), `${que}: el cambio del precio en dólares y en % («${t.texto}», de ${p0} a ${p1})`);
    }
    return t;
  };
  const centro = async (id) => { const c = await p.locator(`#${id} b`).boundingBox(); return { x: c.x + c.width / 2, y: c.y + c.height / 2 }; };
  const alVer = () => p.evaluate(() => document.getElementById('lienzo').scrollIntoView({ block: 'center', behavior: 'instant' }));
  return { ...v, leer, revisar, centro, alVer };
}
const sinFallos = async (p) => {
  await p.evaluate(axe.source);
  assert.deepEqual(await p.evaluate(async () => (await axe.run('#mercado', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map((v) => [v.id, v.nodes[0]?.target])), []);
};

try {
  // ---------------------------------------------------------------- con ratón y con teclado, en el monitor
  {
    const { p, revisar, centro, alVer, cerrar, foto } = await graficos({ width: 1920, height: 1080 });
    assert.equal(await p.locator('#g-medidor').count(), 0, 'el módulo no se pide hasta que alguien mide');
    const altoAntes = await p.locator('#lienzo').evaluate((e) => e.getBoundingClientRect().top + scrollY);
    await p.click('#g-medir');
    await p.waitForSelector('#g-medidor:visible');
    assert.equal(await p.locator('#g-lectura').isVisible(), false, 'la lectura del tramo ocupa el sitio de la de siempre');
    const altoAhora = await p.locator('#lienzo').evaluate((e) => e.getBoundingClientRect().top + scrollY);
    assert.ok(Math.abs(altoAhora - altoAntes) < 0.5, `en el monitor el dibujo no se mueve al empezar (de ${altoAntes} a ${altoAhora})`); // las dos lecturas difieren en décimas de píxel por la letra
    assert.equal(await p.innerText('#g-medir'), 'Dejar de medir');
    await alVer();
    const t0 = await revisar('al empezar');
    // La subida va en tinta, como el resto; en verde solo para quien eligió los colores de ganancia
    const tinta = (ganancia) => p.evaluate((g) => {
      const raiz = document.documentElement, antes = raiz.dataset.ganancia;
      if (g) raiz.dataset.ganancia = g; else delete raiz.dataset.ganancia;
      const [precio, compras] = [2, 3].map((n) => getComputedStyle(document.querySelector(`#g-medida .g-resumen > span:nth-child(${n}) b`)).color);
      if (antes) raiz.dataset.ganancia = antes; else delete raiz.dataset.ganancia;
      return precio === compras;
    }, ganancia);
    assert.deepEqual([await tinta(''), await tinta('color')], [true, false], 'el cambio del precio, neutro salvo con los colores de ganancia');
    // Al repintarse el gráfico (cada vez que llega un precio) las marcas no se mueven
    for (const visto of ['false', 'true']) {
      await p.evaluate(() => { document.getElementById('ley-det').open = true; }); // (503) la leyenda va plegada
      await p.click('#mercado .leyenda [data-serie="compras"]');
      await p.waitForSelector(`#mercado .leyenda [data-serie="compras"][aria-pressed="${visto}"]`);
    }
    assert.deepEqual(await revisar('tras repintar'), t0);
    await alVer();
    const asa = await centro('gm-fin');
    await p.mouse.move(asa.x, asa.y);
    await p.mouse.down();
    await p.mouse.move(asa.x + 120, asa.y, { steps: 5 });
    await p.mouse.up();
    assert.equal(await p.evaluate(() => getSelection().toString()), '', 'arrastrar no selecciona texto');
    const t1 = await revisar('al arrastrar la segunda marca');
    assert.ok(t1.i === t0.i && t1.j > t0.j, 'solo se mueve la marca que se arrastra');
    // Desde lejos salta la más cercana, y al pasar por encima de la otra el tramo sigue ordenado
    const caja = await p.locator('#g-medidor').boundingBox(), y = caja.y + caja.height / 2;
    await p.mouse.move(caja.x + 60, y);
    await p.mouse.down();
    const t2 = await revisar('al pulsar lejos');
    assert.ok(t2.i < t0.i && t2.j === t1.j, 'pulsar lejos trae la marca más cercana');
    await p.mouse.move(caja.x + caja.width - 2, y, { steps: 8 });
    await p.mouse.up();
    const t3 = await revisar('al cruzarlas');
    assert.ok(t3.i === t1.j && t3.b === 'hoy' && / – hoy /.test(t3.texto), `cruzadas, el tramo va de la más antigua a hoy («${t3.texto}»)`);
    await foto('474-cruzadas');
    // Tras soltar, las flechas afinan esa misma marca
    await p.keyboard.press('ArrowLeft');
    const t4 = await revisar('con la flecha tras soltar');
    assert.equal(t4.j, t3.j - 1, 'las flechas afinan día a día la marca recién soltada');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#g-medidor', { state: 'hidden' });
    assert.equal(await p.locator('#g-lectura').isVisible(), true, 'al salir vuelve la lectura de siempre');
    assert.equal(await p.evaluate(() => document.activeElement.id), 'g-medir', 'y el foco, al botón');
    // Con el teclado: Intro entra en la primera marca, Tab va a la segunda y ninguna pasa de la otra
    await p.keyboard.press('Enter');
    await p.waitForSelector('#g-medidor:visible');
    const foco = () => p.evaluate(() => document.activeElement.getAttribute('aria-label'));
    assert.equal(await foco(), 'Inicio del tramo');
    const k0 = await revisar('al volver a medir');
    assert.deepEqual([k0.i, k0.j], [t4.i, t4.j], 'las marcas siguen donde estaban');
    await p.keyboard.press('Home');
    assert.equal((await revisar('con Inicio')).i, 0);
    await p.keyboard.press('ArrowRight');
    assert.equal((await revisar('con la flecha')).i, 1);
    assert.match(await p.getAttribute('#gm-inicio input', 'aria-valuetext'), /^\d+ \S+ 2026, BTC \$[\d,]+$/, 'el control dice su día y su precio');
    assert.notEqual(await p.locator('#gm-inicio b').evaluate((e) => getComputedStyle(e).outlineStyle), 'none', 'el foco se ve en la fecha');
    await foto('474-teclado');
    await p.keyboard.press('Tab');
    assert.equal(await foco(), 'Fin del tramo');
    await p.keyboard.press('Home');
    const k1 = await revisar('las dos en el mismo día');
    assert.ok(k1.j === 1 && /Un solo día/.test(k1.texto) && /BTC ese día \$[\d,]+/.test(k1.texto), `un solo día, con su precio («${k1.texto}»)`);
    await foto('474-juntas');
    const juntas = await p.evaluate(() => [...document.querySelectorAll('#g-medidor b')].map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]));
    assert.ok(juntas[0][1] <= juntas[1][0], 'aun juntas, una fecha no pisa a la otra');
    await p.keyboard.press('PageUp');
    await revisar('con Re Pág');
    await p.waitForFunction(() => document.getElementById('g-sr').textContent.startsWith('Del ')); // el tramo se anuncia al parar
    await sinFallos(p);
    // Los días sin cierre se saltan: no hay marca sin precio
    assert.equal((await revisar('con huecos')).max, 180, 'los dos días sin cierre no son un paso');
    // Otro rango: la medida se queda en su día si cabe
    await p.click('#rangos [data-r="365"]');
    await p.waitForFunction(() => Number(document.querySelector('#gm-fin input').max) > 300);
    const k2 = await revisar('en un año'), k3 = await p.evaluate(() => document.querySelector('#gm-inicio input').getAttribute('aria-valuetext'));
    assert.ok(k2.i > 100 && /BTC/.test(k3), 'al alejar, las marcas siguen en su día');
    // Fuera de la medida, el gráfico se lee como siempre
    await p.click('#g-medir');
    await p.waitForSelector('#g-medidor', { state: 'hidden' });
    await alVer();
    const l = await p.locator('#lienzo').boundingBox();
    await p.mouse.move(l.x + l.width / 2, l.y + l.height / 2);
    await p.waitForSelector('#g-tarjeta[data-modo="lectura"]:visible');
    await p.click('#g-ampliar');
    await p.waitForSelector('#dg-lienzo .g-linea');
    await p.click('#dg-cerrar');
    await cerrar();
    console.log('474 · Con ratón y con teclado: dos marcas, un tramo y las cifras de sus días');
  }

  // ---------------------------------------------------------------- con el dedo
  {
    const { p, revisar, centro, alVer, cerrar, foto } = await graficos({ width: 390, height: 844, tema: 'oscuro' });
    await p.tap('#g-medir');
    await p.waitForSelector('#g-medidor:visible');
    assert.equal(await p.innerText('#g-medir .gm-corto'), 'Listo');
    await comprobarToque(p, ['#g-medir', '#g-ampliar', '#gm-inicio input', '#gm-fin input']);
    await alVer();
    const cliente = await p.context().newCDPSession(p);
    const toque = (type, ...puntos) => cliente.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map(([x, y], i) => ({ x, y, id: i + 1 })) });
    const t0 = await revisar('al empezar');
    // De lado: la marca va con el dedo y la página no se mueve
    const antes = await p.evaluate(() => scrollY), asa = await centro('gm-inicio');
    await toque('touchStart', [asa.x, asa.y]);
    for (const d of [8, 20, 32, 44]) await toque('touchMove', [asa.x + d, asa.y + 2]);
    await p.waitForFunction((i) => document.querySelector('#gm-inicio input').valueAsNumber > i, t0.i);
    await toque('touchEnd');
    const t1 = await revisar('con el dedo');
    assert.ok(t1.i > t0.i && t1.j === t0.j && await p.evaluate(() => scrollY) === antes, 'arrastrar de lado mueve la marca y no la página');
    assert.equal(await p.evaluate(() => document.getElementById('principal').dataset.pestana), 'graficos', 'ni cambia de pestaña');
    await foto('474-dedo');
    // De arriba abajo sobre el dibujo: la página se desliza y las marcas no se mueven
    const caja = await p.locator('#g-medidor').boundingBox(), medio = [caja.x + caja.width / 2, caja.y + caja.height * 0.6];
    await toque('touchStart', medio);
    for (let k = 1; k <= 12; k++) {
      await toque('touchMove', [medio[0], medio[1] - 12 * k]);
      await p.evaluate(() => new Promise(requestAnimationFrame));
    }
    await toque('touchEnd');
    await p.waitForFunction((y) => scrollY > y + 60, antes);
    const t2 = await revisar('tras deslizar la página');
    assert.deepEqual([t2.i, t2.j], [t1.i, t1.j], 'deslizar la página sobre el dibujo no mueve las marcas');
    // Un toque trae la más cercana
    await alVer();
    const c2 = await p.locator('#g-medidor').boundingBox();
    await p.touchscreen.tap(c2.x + c2.width - 20, c2.y + c2.height / 2);
    const t3 = await revisar('con un toque');
    assert.ok(t3.i === t1.i && t3.j > t1.j, 'un toque trae la marca más cercana');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nada se sale de la pantalla');
    // Al acercar a 1M, la que no cabe se queda en el borde
    await p.tap('#rangos [data-r="30"]');
    await p.waitForFunction(() => Number(document.querySelector('#gm-fin input').max) < 40);
    assert.equal((await revisar('en un mes')).i, 0);
    await p.tap('#g-medir');
    await p.waitForSelector('#g-medidor', { state: 'hidden' });
    await cerrar();
    console.log('474 · Con el dedo: de lado se mide y de arriba abajo se desliza la página');
  }

  // ---------------------------------------------------------------- los botones de la cabecera, del teléfono más estrecho al monitor
  {
    const { p, cerrar } = await graficos({ width: 320, height: 720 });
    for (const [ancho, letra] of [[320], [340], [360], [390], [768], [1280], [320, 'grande'], [390, 'grande'], [390, 'muy-grande'], [430, 'muy-grande'], [768, 'muy-grande']]) {
      await p.setViewportSize({ width: ancho, height: 800 });
      const r = await p.evaluate(async (l) => {
        if (l) document.documentElement.dataset.letra = l; else delete document.documentElement.dataset.letra;
        await new Promise(requestAnimationFrame);
        const c = (e) => e.getBoundingClientRect();
        const cajas = [...document.querySelectorAll('#rangos button, #g-ampliar, #g-medir')].map(c), dibujo = c(document.getElementById('lienzo'));
        const pisan = cajas.some((a, i) => cajas.some((b, j) => j > i && a.right > b.left + 0.5 && b.right > a.left + 0.5 && a.bottom > b.top + 0.5 && b.bottom > a.top + 0.5));
        return { pisan, dentro: cajas.every((a) => a.left >= 0 && a.right <= innerWidth && a.bottom <= dibujo.top + 0.5), chico: cajas.some((a) => a.width < 47.5 || a.height < 47.5), sobra: Math.round(dibujo.top - c(document.getElementById('rangos')).bottom) };
      }, letra);
      assert.ok(!r.pisan && r.dentro && !r.chico, `${ancho} ${letra ?? ''}: el rango, «Ampliar» y «Medir» no se pisan ni se salen (${JSON.stringify(r)})`);
      if (!letra && ancho < 700) assert.ok(r.sobra <= 40, `${ancho}: entre el rango y el dibujo no va nada (${r.sobra} px)`);
    }
    await cerrar();
    console.log('474 · Los botones caben en once tamaños, sin meterse entre el rango y el dibujo');
  }

  // ---------------------------------------------------------------- quien solo mira, con letra muy grande y alto contraste
  {
    const { p, revisar, cerrar, foto } = await graficos({ width: 320, height: 720, lector: true, tema: 'claro', config: { letra: 'muy-grande', contraste: 'alto' } });
    await p.click('#g-medir');
    await p.waitForSelector('#g-medidor:visible');
    const t = await revisar('quien solo mira');
    assert.match(t.frase, /^Del \d+ de \S+ de 2026 al \d+ de \S+ de 2026, \d+ días\. BTC subió \$[\d,]+ \(\+[\d.]+%\), de \$[\d,]+ a \$[\d,]+\. Se juntaron [\d,]+ sats en \d+ compras\.$/);
    assert.doesNotMatch(await p.innerText('#mercado'), /\b(tu|tus|juntaste)\b/i, 'sin tutear a quien solo mira');
    await comprobarToque(p, ['#g-medir', '#g-ampliar']);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#g-medida .g-resumen span, #g-medida b')].every((e) => e.getBoundingClientRect().right <= innerWidth)), 'cabe a 320 px con letra muy grande');
    await sinFallos(p);
    await foto('474-lector-320');
    await cerrar();
    console.log('474 · Quien solo mira, a 320 px con letra muy grande y alto contraste');
  }
} finally { await b.close(); s.parar(); }
