// 519 · Ir a la orilla y volver: con el teclado y con lo que oye un lector de pantalla, sin 3D (la foto de cada lugar) y con él.
// Y (521) lo que pasa al guardar una compra. `PARTE=foto`, `PARTE=tresd` o `PARTE=compra` corre una sola.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { comprobarToque, pagina, servidor } from './segunda_base.mjs';

const libro = await servidor('milbtc');
const dice = (p) => p.locator('#or-dice').textContent();
const letrero = (p) => p.locator('.or-letrero').getAttribute('aria-label');
const enfocado = (p) => p.evaluate(() => document.activeElement?.className || document.activeElement?.id);
// (520) Por su puerta: el letrero del prado, con el teclado.
const abre = async (p) => {
  await p.locator('#m-parada').press('Enter');
  await p.locator('#d-orilla[open]').waitFor();
  const margen = await p.evaluate(() => {
    if (!document.querySelector('#d-orilla[data-foto]')) return null;
    const foto = document.querySelector('.or-foto').getBoundingClientRect(), saldo = document.querySelector('#s-saldo-v').getBoundingClientRect();
    return Math.max(foto.top - saldo.bottom, foto.left - saldo.right);
  });
  assert.ok(margen === null || margen >= 0, `Al abrir, el saldo ya deja sitio a la foto (${margen} px)`);
};
/** Lo que se ve de la portada mientras se está en la orilla. */
const visibles = (p) => p.evaluate(() => ['.escena .marca', '#minicab', '#barra', '#s-valor', '#s-saldo-v'].filter((s) => { const e = document.querySelector(s); return e && getComputedStyle(e).visibility === 'visible' && e.getBoundingClientRect().height > 0; }));

/** El recorrido entero con el teclado. @param {any} p @param {(p: any) => Promise<any>} quieta espera a que la cámara llegue */
async function conTeclado(p, quieta, admin = true) {
  await abre(p);
  await quieta(p);
  assert.match(await dice(p), /^Próxima parada: .+, [\d,]+ sats\. Faltan [\d,]+ sats\. Lugar \d+ de \d+\.$/, 'al llegar se dice adónde y cuánto falta');
  assert.match(await enfocado(p), /or-letrero/, 'el foco llega al letrero');
  assert.deepEqual(await visibles(p), ['#s-saldo-v'], 'queda el saldo');
  assert.equal(await p.evaluate(() => scrollY), 0);
  const frente = await letrero(p);
  assert.match(frente, /^Letrero: .+ sats\. Ver en dólares, en bitcoin y en tiempo$/);
  await p.keyboard.press('Enter');
  await quieta(p);
  assert.equal(await p.locator('.or-letrero').getAttribute('aria-pressed'), 'true');
  assert.match(await dice(p), /^Aproximadamente \$[\d,.]+\. [\d.]+ BTC\. /, 'el reverso: dólares, bitcoin y tiempo');
  // En 3D, el buzón se puede tocar cuando la cámara ya se acercó.
  await p.locator('.or-buzon').waitFor({ timeout: 60000 });
  assert.match(await p.locator('.or-buzon').getAttribute('aria-label'), admin ? /^Escribir una carta para cuando llegues a / : /^Escribir una carta para cuando el libro llegue a /, 'cada quien escribe la suya (573)');
  await p.keyboard.press('Enter');
  assert.equal(await letrero(p), frente, 'otra vez de frente');
  // Hasta el final por la derecha y hasta el principio por la izquierda: cada lugar se dice, y en el extremo no hay más.
  const dichos = [await dice(p)];
  for (const [tecla, lado] of [['ArrowRight', 1], ['ArrowLeft', -1]]) {
    for (let i = 0; i < 40 && await p.locator(`[data-paso="${lado}"]`).getAttribute('aria-disabled') === 'false'; i++) {
      const otro = (await p.locator(`[data-paso="${lado}"]`).getAttribute('aria-label')).replace(/^.+?: /, '');
      await p.keyboard.press(tecla);
      const oye = await dice(p);
      assert.notEqual(oye, dichos.at(-1));
      assert.ok(/donde va/.test(otro) ? oye.startsWith('Próxima parada') : oye.startsWith(otro), `la flecha decía «${otro}» y se llegó a «${oye}»`);
      dichos.push(oye);
    }
    assert.match(await p.locator(`[data-paso="${lado}"]`).getAttribute('aria-label'), /no hay más lugares$/);
    const antes = await dice(p);
    await p.keyboard.press(tecla);
    assert.equal(await dice(p), antes, 'en el extremo no se mueve');
  }
  await comprobarToque(p, ['[data-paso="-1"]', '.or-volver', '[data-paso="1"]', '.or-letrero']);
  await quieta(p);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.querySelector('#d-orilla').open && !document.documentElement.hasAttribute('data-en-orilla'));
  assert.equal(await p.evaluate(() => document.activeElement.id), 'm-parada', 'el foco vuelve al letrero');
  assert.ok((await visibles(p)).includes('.escena .marca'), 'la portada, como estaba');
  return new Set(dichos).size;
}

/** (788) El alero verde del letrero acompaña la foto sin ocultar el sendero ni la cabina.
 * Con letra muy grande se comprueban también el reverso, sus dos botones y el texto de «Volver». */
async function fotoEntera(p) {
  const medidas = await p.evaluate(async () => {
    // En el primer cuadro el ResizeObserver mide hasta dónde llega el saldo al girar.
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    const f = r('.or-foto'), l = r('.or-letrero'), saldo = r('#s-saldo-v'), mandos = r('.or-mandos');
    const vista = [f, l, r('.or-tu'), r('.or-buzon')].filter((q) => q.width);
    const piezas = [...document.querySelectorAll('.or-tablas > *, .or-mandos button, .or-tu, .or-buzon')].filter((e) => e.offsetWidth);
    return {
      pantalla: [innerWidth, innerHeight], foto: [f.width, f.height],
      descubre: Math.max(l.left - f.right, l.top - f.bottom),
      margen: Math.min(...vista.flatMap((q) => [Math.max(q.left - saldo.right, q.top - saldo.bottom), mandos.top - q.bottom])),
      borde: Math.min(...[...vista, ...piezas.map((e) => e.getBoundingClientRect())].flatMap((q) => [q.left, q.top, innerWidth - q.right, innerHeight - q.bottom])),
      fuera: piezas.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent),
    };
  });
  const { foto: [an, al], descubre, margen, borde, fuera } = medidas;
  assert.ok(al >= 80 && Math.abs(an * 0.945 - al) < 1 && descubre >= -0.5 && margen >= -0.5 && borde >= -0.5 && !fuera.length, JSON.stringify(medidas));
}
async function lasFotos() {
  const b = await chromium.launch();
  try {
    for (const op of [{ efectos: 'esenciales' }, { efectos: 'ninguno', lector: true, width: 320, height: 640 }, { width: 1440, height: 900, efectos: 'esenciales', tema: 'oscuro', hora: '20' }, { width: 844, height: 390, movil: true, efectos: 'esenciales' }]) {
      const { p, abrir, foto, cerrar } = await pagina(b, libro.url, op);
      await abrir();
      const lugares = await conTeclado(p, () => p.waitForTimeout(60), !op.lector);
      assert.ok(lugares > 3, `solo ${lugares} lugares`);
      await abre(p);
      // Cada lugar tiene su foto, y nada se sale ni se pisa.
      const cajas = await p.evaluate(async () => {
        const url = getComputedStyle(document.querySelector('.or-foto')).backgroundImage.slice(5, -2), r = (s) => document.querySelector(s).getBoundingClientRect(), letra = r('.or-letrero'), mandos = r('.or-mandos'), tu = r('.or-tu'), saldo = r('#s-saldo-v');
        return { foto: (await fetch(url)).ok, letra: letra.left >= 0 && letra.right <= innerWidth + 0.5, abajo: Math.min(mandos.top - tu.bottom, innerHeight - mandos.bottom), arriba: Math.max(r('.or-foto').top - saldo.bottom, r('.or-foto').left - saldo.right) };
      });
      assert.ok(cajas.foto && cajas.letra && cajas.abajo >= 0 && cajas.arriba >= 0, JSON.stringify([op, cajas]));
      await fotoEntera(p);
      if (op.lector) assert.match(await p.locator('[data-paso="1"]').getAttribute('aria-label'), /^Adelante: (?!donde vas)/);
      await foto(`519-orilla-foto-${op.width ?? 390}`);
      if (op.lector) {
        await p.evaluate(() => window.libroAcc.fijarLetra('muy-grande'));
        for (const [width, height] of [[568, 320], [320, 568], [640, 640], [844, 390], [320, 640]]) {
          await p.setViewportSize({ width, height });
          await fotoEntera(p);
          await p.keyboard.press('Enter');
          assert.equal(await p.locator('.or-letrero').getAttribute('aria-pressed'), 'true');
          await fotoEntera(p);
          await comprobarToque(p, ['[data-paso="-1"]', '.or-volver', '[data-paso="1"]', '.or-letrero', '.or-buzon', '.or-tu']);
          await p.keyboard.press('Enter');
        }
        await p.evaluate(() => window.libroAcc.fijarLetra(''));
      }
      // La cumbre y el equipo se abren encima y, al cerrar, se sigue en la orilla.
      await p.locator('.or-tu').click();
      await p.locator('#d-equipo[open]').waitFor();
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => !document.querySelector('#d-equipo').open);
      assert.equal(await p.locator('#d-orilla').evaluate((d) => d.open), true);
      await p.locator('.or-volver').click();
      await p.waitForFunction(() => !document.querySelector('#d-orilla').open);
      await cerrar();
    }
  } finally { await b.close(); }
}
async function conTresD() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const { p, abrir, foto, cerrar } = await pagina(b, libro.url, { config: { tresd: '3d' } });
    await abrir('/?valle=3d');
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'), null, { timeout: 120000 });
    assert.ok(await conTeclado(p, quieta3d) > 3);
    await abre(p);
    await quieta3d(p);
    // (782) Al girar o agrandar la pantalla se siguen leyendo las dos tablas por encima de las flechas y de «Volver al valle».
    for (const [width, height] of [[844, 390], [768, 1024], [320, 640], [390, 844]]) {
      await p.setViewportSize({ width, height });
      await p.waitForFunction(() => {
        const l = document.querySelector('.or-letrero').getBoundingClientRect(), m = document.querySelector('.or-mandos').getBoundingClientRect();
        return l.width >= 48 && l.left >= 0 && l.right <= innerWidth && l.right > innerWidth / 2 && l.top > 0 && l.bottom > innerHeight * 0.74 && l.bottom < m.top;
      }, null, { timeout: 60000 });
    }
    await foto('519-orilla-3d');
    const cajas = await p.evaluate(() => Object.fromEntries(['.or-letrero', '.or-tu', '.or-cima'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [s, [r.left, r.top, r.right, r.bottom].map(Math.round)]; })));
    const [w, h] = [390, 844], dentro = ([a, c, e, f]) => a >= -20 && e <= w + 20 && c > 0 && f < h;
    assert.ok(Object.values(cajas).every(dentro) && cajas['.or-tu'][2] < cajas['.or-letrero'][2] && cajas['.or-cima'][3] < cajas['.or-letrero'][1], JSON.stringify(cajas));
    // (691) Tocar a «Tú» abre su mochila: va vestido de su mapa y cada percha es un recuerdo. Al tocar uno se da la vuelta y se ve en su sitio; otra vez, y vuelve a mirar.
    await p.locator('.or-tu').click();
    await p.locator('#d-equipo[open]').waitFor();
    const mochila = () => p.evaluate(() => { const r = document.querySelector('#eq-retrato'), q = (n) => document.querySelectorAll(n).length; return { traje: r.querySelector('.eq-guia').dataset.traje, vuelto: r.dataset.vuelto, mira: q('.mo-cosa[data-mira]'), puestos: q('.mo-espalda .mo-cosa'), lugares: q('#eq-perchas button:not(.mo-cuentas)'), tiene: q('#eq-perchas [data-visitado]'), cuelgan: q('.mo-espalda .mo-cosa:not([data-falta])'), pulsados: q('#eq-perchas [aria-pressed="true"]'), dice: document.querySelector('#eq-nombre').textContent, usar: document.querySelector('#eq-usar').hidden }; });
    const antes = await mochila();
    assert.ok(antes.traje === 'mapa' && antes.usar && antes.lugares === 6 && antes.puestos === 6 && antes.tiene === antes.cuelgan && !antes.vuelto && !antes.pulsados, JSON.stringify(antes));
    await p.locator('#eq-perchas button').first().click();
    const vuelto = await mochila();
    assert.ok(vuelto.vuelto === 'si' && vuelto.mira === 1 && vuelto.pulsados === 1 && vuelto.dice !== antes.dice, JSON.stringify(vuelto));
    await foto('691-mochila');
    // En el teléfono cabe sin deslizar y los botones salen enteros, también en el más pequeño.
    for (const [an, al] of [[320, 640], [390, 844]]) {
      await p.setViewportSize({ width: an, height: al });
      const m = await p.waitForFunction((w) => { const t = document.querySelector('#eq-taller'), v = document.querySelector('#d-equipo').getBoundingClientRect(); return innerWidth === w && v.width <= w && { sobra: t.scrollHeight - t.clientHeight, cortados: [...t.querySelectorAll('button, label')].filter((e) => e.offsetParent && e.getBoundingClientRect().bottom > Math.min(v.bottom, innerHeight)).map((e) => e.textContent) }; }, an).then((r) => r.jsonValue());
      assert.ok(m.sobra <= 1 && !m.cortados.length, `«Equipo» a ${an} × ${al}: ${JSON.stringify(m)}`);
    }
    await p.locator('#eq-perchas button').first().click();
    assert.deepEqual(await mochila(), { ...antes, vuelto: 'no' });
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('#d-equipo').open);
    await p.locator('.or-cima').click();
    await p.locator('#d-ruta[open]').waitFor();
    assert.equal(await p.inputValue('#ru-destino'), await p.evaluate(async () => String((await import(document.querySelector('link[href^="/estado.js"]').href)).R.meta)), '(522) la bandera abre las metas en esa cumbre');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.querySelector('#d-ruta').open && document.querySelector('#d-orilla').open);
    // Desde ahí, «Simular aportes» sale de la orilla y se queda en Gráficos.
    await p.locator('.or-cima').click();
    await p.locator('#ru-simular').click();
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-en-orilla') && !document.querySelector('dialog[open]') && document.activeElement?.id === 'aportes');
    assert.equal(await p.evaluate(() => document.querySelector('#principal').dataset.pestana), 'graficos');
    await cerrar();
  } finally { await b.close(); }
}
/** (521) Al guardar, se va solo a la orilla: se puede saltar, y si se pasó una parada se dice ahí, una vez. */
async function laCompra() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await servidor('anio');
  try {
    const { p, abrir, foto, cerrar } = await pagina(b, s.url, { config: { tresd: '3d' }, diaReal: true, hora: '10' });
    await abrir('/?valle=3d');
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd'), null, { timeout: 120000 });
    const anota = async (sats, va = true) => {
      await p.click('#anotar');
      await p.fill('#h-sats', String(sats)); await p.fill('#h-usd', String((sats * 0.0007).toFixed(2)));
      await p.click('#guardar');
      const confirmar = p.locator('#hoja.abierta #guardar:enabled', { hasText: /^Sí, guardar así$/ });
      if (await confirmar.isVisible()) await confirmar.click();
      if (va) await p.locator('#d-orilla[open][data-anda]').waitFor({ timeout: 60000 });
    };
    const avisoEn = () => p.evaluate(() => ({ dentro: Boolean(document.querySelector('#d-orilla #aviso')), se: !document.querySelector('#aviso').hidden, dice: document.querySelector('#aviso-txt').textContent }));
    const enCasa = () => p.waitForFunction(() => !document.querySelector('#d-orilla').open && !document.documentElement.hasAttribute('data-en-orilla'));
    // Desde otra pestaña y saltándosela: se vuelve al valle, con lo anotado a la vista y su «Deshacer».
    await p.click('#pestanas [data-pestana="movimientos"]');
    const saldo = await p.locator('#s-saldo-v').textContent();
    await anota(1200);
    assert.equal(await p.locator('.or-volver').textContent(), 'Saltar'); assert.match(await enfocado(p), /or-volver/, 'el foco, en lo único que se puede hacer');
    assert.equal(await p.locator('[data-paso="1"]').isVisible(), false);
    assert.notEqual(await p.locator('#s-saldo-v').textContent(), saldo, 'el saldo ya es el nuevo');
    assert.equal((await avisoEn()).se, false, 'nada tapa el camino');
    await p.keyboard.press('Escape');
    await enCasa();
    await p.locator('#aviso:not([hidden])').waitFor();
    const a = await avisoEn();
    assert.ok(!a.dentro && /^Anotado: \+1,200 sats/.test(a.dice), JSON.stringify(a)); assert.equal(await p.locator('#aviso-btn').textContent(), 'Deshacer');
    assert.equal(await p.evaluate(() => document.querySelector('#principal').dataset.pestana), 'resumen');
    await p.waitForFunction(() => document.querySelector('#aviso').hidden, null, { timeout: 30000 });
    // Si mientras sale el recibo se empieza a anotar otra, la orilla no se abre encima de la hoja.
    // El segundo toque queda puesto antes de guardar y ocurre al cerrarse la hoja: el recibo dura menos de dos segundos, y mirando desde fuera, en una
    // máquina lenta, se llegaba cuando ya había acabado.
    await p.evaluate(() => {
      const h = document.querySelector('#hoja');
      new MutationObserver((_, o) => { if (h.hidden) { o.disconnect(); document.querySelector('#anotar').click(); h.dataset.otra = ''; } }).observe(h, { attributes: true, attributeFilter: ['hidden'] });
    });
    await anota(1300, false);
    await p.locator('#hoja[data-otra]').waitFor();
    await p.waitForTimeout(6000);
    assert.equal(await p.locator('#d-orilla').evaluate((d) => d.open), false, 'la orilla no tapa la hoja');
    assert.equal(await p.locator('#hoja').isVisible(), true);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => document.querySelector('#hoja').hidden);
    // Una que pasa la parada: al llegar se dice una vez, y «Deshacer» sale ya en el valle.
    const { falta, pasa } = await p.evaluate(async () => { const v = new URL(document.querySelector('script[src*="app.js"]').src).search, E = await import(`/estado.js${v}`), O = await import(`/orilla.js${v}`), q = E.rutaCercana().paradas[0]; return { falta: q.m - E.R.sats, pasa: O.alLugar(O.lugarDeParada(q).nombre) }; });
    await anota(falta + 1500);
    await p.waitForFunction(() => !document.querySelector('#d-orilla').hasAttribute('data-anda'), null, { timeout: 120000, polling: 100 });
    const dicho = await dice(p);
    assert.ok(dicho.startsWith(`Llegaste ${pasa}. Sigue`) && /: faltan [\d,]+$/.test(dicho), dicho);
    assert.equal(await p.locator('.or-volver').textContent(), 'Volver al valle');
    await quieta3d(p);
    assert.match(await letrero(p), /Llegaste hoy\./, 'el letrero de al lado es el del lugar al que se llegó');
    assert.equal((await avisoEn()).se, false);
    await comprobarToque(p, ['[data-paso="-1"]', '.or-volver', '[data-paso="1"]']);
    await foto('521-llegada');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('.or-aviso').isVisible(), false, 'al ir a otro lugar, la tarjeta se quita');
    assert.match(await dice(p), /Faltan [\d,]+ sats/);
    await p.locator('.or-volver').click();
    await enCasa();
    await p.locator('#aviso:not([hidden])').waitFor();
    assert.equal(await p.locator('.hito-parada:not([hidden])').count(), 0, 'lo de la parada ya se dijo');
    await cerrar();
  } finally { s.parar(); await b.close(); }
}
const quieta3d = (p) => p.waitForFunction(() => document.querySelector('#d-orilla').hasAttribute('data-llego'), null, { timeout: 90000, polling: 150 });
try {
  const partes = { foto: lasFotos, tresd: conTresD, compra: laCompra };
  for (const [k, corre] of Object.entries(partes)) if ((process.env.PARTE ?? k) === k) await corre();
  console.log('519 · La orilla: ida y vuelta con el teclado, lo que se oye en cada lugar, con 3D y con su foto; y lo que pasa al guardar una compra');
} finally { libro.parar(); }
