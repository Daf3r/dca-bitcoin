// (486) El mismo lugar, el primer día y hoy: las dos postales salen de la misma cámara y dejan el valle como estaba, y su ventana se maneja con el
// dedo, el ratón o el teclado. Aquí no se pinta: se mira qué había en el valle al hacer cada foto.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const sinPintar = () => { const gl = WebGL2RenderingContext.prototype; for (const k of Object.getOwnPropertyNames(gl)) if (/^draw(Elements|Arrays)/.test(k)) gl[k] = () => {}; };
const srv = await servidor('anio'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const espera = (p, f, x) => p.waitForFunction(f, x, { polling: 60 });
const abre = async (op) => {
  const x = await pagina(b, srv.url, { width: 1000, height: 600, dia: '2026-12-12', hora: '10', config: { tresd: '3d', pestana: 'historia' }, ...op });
  x.p.setDefaultTimeout(170_000);
  await x.p.addInitScript(sinPintar);
  await x.abrir();
  return x;
};
const mira = (p) => p.evaluate(() => {
  const d = document.getElementById('d-antes'), q = (s) => d.querySelector(s), t = (s) => q(s).innerText.replace(/\s+/g, ' ').trim(), caja = (s) => q(s).getBoundingClientRect();
  return {
    abierta: d.open, izq: t('.ay-izq'), der: t('.ay-der'), dice: q('.ay-rango').getAttribute('aria-valuetext'), fecha: q('.ay-fecha').value, primero: q('.ay-primero').checkVisibility(), voz: q('.sr').textContent.replace(/\s+/g, ' '),
    raya: Math.round(((caja('.ay-raya i').left + caja('.ay-raya i').right) / 2 / innerWidth) * 100), corte: Math.round((caja('.ay-corte').right / innerWidth) * 100), quieta: Math.round(caja('.ay-antes').left),
    fotos: [...d.querySelectorAll('canvas:not(.valle-3d canvas)')].filter((c) => /ay-/.test(c.className)).map((c) => [c.width, c.height]), valles: document.querySelectorAll('.valle-3d').length,
  };
});
try {
  // ------------------------------------------------------------ las postales
  {
    const { p, cerrar } = await pagina(b, srv.url, { width: 320, height: 200, movil: false });
    p.setDefaultTimeout(170_000);
    await p.addInitScript(sinPintar);
    await p.goto(`${srv.url}/healthz`);
    const r = await p.evaluate(async () => {
      const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas');
      document.body.replaceChildren(lienzo);
      const v = await V.montar(lienzo, { caja: () => [192, 98], hora: 'dia', vista: 'portada', fijo: true, dia: { navidad: true }, campos: 3, marcas: [0.25, 0.5, 0.7, 0.8], altitud: 0.8, parada: 0.95 });
      const como = () => ({ camara: v.donde('portada'), tu: v.donde('tu'), banderas: v.izadas });
      const saca = (op) => { let x; v.postal({ canvas: { width: 384, height: 196 }, drawImage: (c) => { x = { ...como(), talla: [c.width, c.height] }; } }, op); return x; };
      const antes = como(), hoy = saca({ dia: { navidad: true }, alto: 0.8, hoy: true }), primero = saca({ dia: {}, alto: 0 }), medio = saca({ dia: {}, alto: 0.45 });
      v.alHoy({ navidad: true });
      const luego = como(), talla = [lienzo.width, lienzo.height];
      v.destruye();
      return { antes, hoy, primero, medio, luego, talla };
    });
    const red = (x) => JSON.parse(JSON.stringify(x), (_, n) => (typeof n === 'number' ? Number(n.toFixed(2)) : n));
    for (const k of ['hoy', 'primero', 'medio', 'luego']) assert.deepEqual(red(r[k].camara), red(r.antes.camara), `${k}: la cámara no se mueve`);
    assert.deepEqual([r.hoy.banderas, r.primero.banderas, r.medio.banderas], [[1, 1], [0, 0], [1, 0]], 'cada bandera, solo si ya se había llegado');
    assert.ok(r.primero.tu[1] < r.medio.tu[1] - 5 && r.medio.tu[1] < r.hoy.tu[1] - 5, `«Tú» está más arriba cada vez: ${[r.primero, r.medio, r.hoy].map((x) => x.tu[1])}`);
    assert.deepEqual([red(r.hoy.tu), red(r.luego.tu), r.luego.banderas], [red(r.antes.tu), red(r.antes.tu), [1, 1]], 'y al terminar todo vuelve a ser hoy');
    assert.deepEqual([r.hoy.talla, r.talla], [[384, 196], [192, 98]], 'la foto sale de su tamaño y el lienzo recupera el suyo');
    await cerrar();
  }
  // -------------------------------------------------------------- la ventana
  {
    const { p, cerrar } = await abre();
    await espera(p, () => !document.getElementById('dh-lugar').hidden);
    assert.equal(await p.evaluate(() => document.getElementById('dh-peli').nextElementSibling.id), 'dh-lugar', 'su tarjeta va junto a la de la película');
    await p.click('#dh-lugar-ver');
    await espera(p, () => document.querySelector('#d-antes[data-lista]:not([data-llega])') && document.querySelector('#d-antes').style.getPropertyValue('--x') === '50%');
    await espera(p, () => document.querySelector('#d-antes').getAnimations({ subtree: true }).every((a) => a.transitionProperty !== 'transform')); // la raya ya llegó
    const x0 = await mira(p);
    assert.deepEqual([x0.izq, x0.der], ['El primer día, 17 dic 2025 23,293 sats', 'Hoy, 12 dic 2026 1,211,769 sats'], 'cada lado dice su fecha y su saldo');
    assert.deepEqual([x0.fotos, x0.valles, x0.primero, x0.raya, x0.corte, x0.quieta], [[[1000, 600], [1000, 600]], 1, false, 50, 50, 0], 'dos fotos del tamaño de la ventana, un solo valle y la raya a la mitad');
    // Con el teclado: la raya va y la foto no se corre con ella.
    await p.focus('.ay-rango');
    for (let i = 0; i < 10; i++) await p.keyboard.press('ArrowRight');
    const x1 = await mira(p);
    assert.deepEqual([x1.raya, x1.corte, x1.quieta, x1.dice], [60, 60, 0, '60 % del 17 dic 2025 y 40 % de hoy']);
    await p.keyboard.press('Home');
    assert.deepEqual([(await mira(p)).dice, await p.evaluate(() => document.getElementById('d-antes').hasAttribute('data-sin-antes'))], ['Solo hoy', true]);
    // Con el ratón: la raya queda donde está el puntero, de borde a borde.
    for (const x of [250, 996, 4]) { await p.mouse.move(500, 250); await p.mouse.down(); await p.mouse.move(x, 250, { steps: 3 }); await p.mouse.up(); assert.ok(Math.abs((await mira(p)).raya - x / 10) <= 1, `la raya sigue al puntero (${x})`); }
    // Otra fecha del libro; una de fuera se queda en el borde.
    const pon = (f) => p.evaluate((f) => { const c = document.querySelector('.ay-fecha'); c.value = f; c.dispatchEvent(new Event('change', { bubbles: true })); }, f);
    await pon('2026-07-08');
    const x2 = await mira(p);
    assert.deepEqual([x2.izq, x2.voz, x2.primero], ['8 jul 2026 720,495 sats', '8 jul 2026: 720,495 sats.', true]);
    await pon('2020-01-01');
    assert.deepEqual([(await mira(p)).fecha, (await mira(p)).primero], ['2025-12-17', false], 'antes del libro no hay nada: el primer día');
    await pon('2030-01-01');
    assert.equal((await mira(p)).fecha, '2026-12-12', 'ni después de hoy');
    await p.click('.ay-primero');
    assert.deepEqual([(await mira(p)).fecha, await p.evaluate(() => document.activeElement.className)], ['2025-12-17', 'ay-fecha'], 'y se vuelve al primer día sin perder el foco');
    // Si cambia el tamaño, las fotos se repiten.
    await p.setViewportSize({ width: 844, height: 390 });
    await espera(p, () => document.querySelector('.ay-hoy').width === 844 && document.querySelector('.ay-antes').height === 390);
    await p.keyboard.press('Escape');
    await espera(p, () => !document.getElementById('d-antes').open && document.querySelector('.escena > .valle-3d'));
    const x3 = await mira(p);
    assert.deepEqual([x3.fotos, x3.valles, await p.evaluate(() => document.activeElement.id)], [[[1, 1], [1, 1]], 1, 'dh-lugar-ver'], 'al cerrar, el valle vuelve a su sitio y las fotos no se guardan');
    // Si el 3D se apaga con la ventana abierta, se cierra: no hay con qué hacer otra foto.
    await p.click('#dh-lugar-ver');
    await espera(p, () => document.querySelector('#d-antes[data-lista]'));
    await p.evaluate(() => document.querySelector('#d-antes .valle-3d').dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
    await espera(p, () => !document.getElementById('d-antes').open && document.getElementById('dh-lugar').hidden);
    await cerrar();
  }
  // ---------------------------------------------- todos los tamaños, y sin 3D
  {
    const { p, cerrar } = await abre({ lector: true, width: 390, height: 844, config: { tresd: '3d', pestana: 'historia', letra: 'muy-grande' } });
    await espera(p, () => !document.getElementById('dh-lugar').hidden);
    await p.evaluate(() => document.getElementById('dh-lugar-ver').click());
    await espera(p, () => document.querySelector('#d-antes[data-lista]:not([data-llega])'));
    await p.evaluate(() => { const c = document.querySelector('.ay-fecha'); c.value = '2026-07-08'; c.dispatchEvent(new Event('change', { bubbles: true })); });
    for (const [width, height] of [[390, 844], [320, 640], [844, 390], [1920, 1080]]) {
      await p.setViewportSize({ width, height });
      const mal = await p.evaluate(() => {
        const d = document.getElementById('d-antes'), c = (s) => d.querySelector(s).getBoundingClientRect(), pisa = (a, z) => a.left < z.right - 1 && z.left < a.right - 1 && a.top < z.bottom - 1 && z.top < a.bottom - 1, r = [];
        for (const s of ['.ay-cerrar', '.ay-fecha', '.ay-primero']) if (c(s).height < 47.5) r.push(`${s} mide ${c(s).height}`);
        for (const s of ['.ay-cerrar', '.ay-barra', '.ay-izq', '.ay-der', '.ay-izq b', '.ay-der b']) { const q = c(s); if (q.left < 0 || q.right > innerWidth + 0.5 || q.top < 0 || q.bottom > innerHeight) r.push(`${s} se sale`); }
        for (const [x, z] of [['.ay-raya i', '.ay-barra'], ['.ay-raya i', '.ay-izq'], ['.ay-izq', '.ay-der'], ['.ay-der', '.ay-cerrar'], ['.ay-izq', '.ay-barra']]) if (pisa(c(x), c(z))) r.push(`${x} pisa ${z}`);
        for (const s of ['.ay-izq b', '.ay-der b']) { const e = d.querySelector(s); if (e.scrollWidth > e.clientWidth + 1) r.push(`${s} no cabe`); }
        return [...r, ...(/\btu\b/i.test(d.innerText) ? ['tutea a quien solo mira'] : [])];
      });
      assert.deepEqual(mal, [], `${width}×${height}, letra muy grande`);
    }
    await p.evaluate(() => document.querySelector('.ay-cerrar').click());
    await espera(p, () => document.querySelector('.escena > .valle-3d'));
    await cerrar();
    const n = await pagina(b, srv.url, { width: 390, height: 700, dia: '2026-12-12', hora: '10', config: { pestana: 'historia' } });
    await n.abrir();
    await espera(n.p, () => !document.getElementById('dh-peli').hidden);
    assert.equal(await n.p.evaluate(() => document.getElementById('dh-lugar').checkVisibility()), false, 'sin el valle en 3D, la tarjeta no sale');
    await n.cerrar();
  }
} finally { srv.parar(); await b.close(); }
console.log('OK 486 · el mismo lugar, el primer día y hoy');
