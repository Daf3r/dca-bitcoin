// (793) Al retirar de Quantfury, la comisión de red se resta sola de las compras seleccionadas, y retirar todo deja cero.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('nueve');
const n = (t) => Number(t.replaceAll(',', '')), con = (x) => x.toLocaleString('en-US');
try {
  const { p, abrir, cerrar, foto } = await pagina(b, s.url, { width: 1440, height: 900, tema: 'oscuro' });
  p.setDefaultTimeout(30000);
  try {
    await abrir();
    const libro = () => p.evaluate(async () => {
      const [compras, traslados] = await Promise.all(['/api/compras', '/api/traslados'].map(async (r) => (await fetch(r)).json()));
      return { compras, traslados, saldo: compras.filter((c) => !c.anulada_ts).reduce((suma, c) => suma + (c.tipo === 'venta' ? -c.sats : c.sats), 0) };
    });
    const hoja = async () => {
      await p.click('#anotar');
      await p.click('#h-tipo [data-tipo=traslado]');
      await p.click('#h-sentido [data-sentido="a_wallet"]');
      for (const id of ['#h-qf', '#h-avanzado']) if (!await p.evaluate((q) => document.querySelector(q).open, id)) await p.click(id + ' summary');
    };
    const ve = async () => ({ sats: await p.inputValue('#h-sats'), dice: await p.innerText('#hc-uno'), listo: await p.isEnabled('#guardar') });
    await hoja();
    const hay = n((await ve()).dice.match(/En Quantfury hay ([\d,]+)/)[1]);

    if (await p.isVisible('#h-qf-ver')) await p.click('#h-qf-ver');

    // Primero las compras y después la comisión, cifra por cifra: llega la suma menos lo que lleves escrito.
    await p.click('#h-qf-todo');
    assert.equal((await ve()).sats, con(hay));
    await p.click('#h-comision');
    for (const [tecla, comision] of [['1', 1], ['6', 16], ['9', 169]]) {
      await p.keyboard.type(tecla);
      const v = await ve();
      assert.equal(v.sats, con(hay - comision));
      assert.ok(v.listo, 'Con todo seleccionado y la comisión puesta se puede guardar');
      assert.ok(v.dice.includes(`: ${con(hay)} sats. Menos ${comision} de comisión, llegan ${con(hay - comision)}. Quedarán `), v.dice);
      assert.match(v.dice, /y 0 en Quantfury\.$/);
    }
    assert.ok((await p.innerText('#h-recibo')).includes(`${con(hay - 169)} sats · comisión 169 sats`));
    await foto('retirar-todo-1440');
    await p.setViewportSize({ width: 320, height: 568 });
    await p.locator('#hc-uno').scrollIntoViewIfNeeded();
    assert.ok(await p.evaluate(() => { const c = document.querySelector('.hoja-panel'); return c.scrollWidth <= c.clientWidth; }));
    await foto('retirar-todo-320');
    await p.setViewportSize({ width: 1440, height: 900 });

    // Sin comisión vuelve la suma. Al cambiar la selección se resta otra vez, y da igual cuál de las dos va primero.
    await p.fill('#h-comision', '');
    assert.equal((await ve()).sats, con(hay));
    await p.fill('#h-comision', '169');
    const primera = p.locator('#h-qf-lista input').first();
    await primera.uncheck();
    const resto = n((await p.innerText('#h-qf-suma')).split(': ')[1].replace(' sats', ''));
    assert.ok(resto < hay);
    assert.equal((await ve()).sats, con(resto - 169));
    await p.click('#h-qf-todo');
    assert.equal((await ve()).sats, con(hay - 169));

    // Lo escrito a mano se respeta. Si con la comisión no cabe, se dice qué cifra cuadra.
    await p.fill('#h-sats', String(hay));
    let v = await ve();
    assert.ok(!v.listo);
    assert.ok(v.dice.includes(`En los sats escribiste ${con(hay)}.`), v.dice);
    assert.ok(v.dice.endsWith(`Con la comisión de 169 sats superas los ${con(hay)} disponibles en Quantfury. Si retiraste todo, llegaron ${con(hay - 169)}.`), v.dice);
    await p.fill('#h-sats', '5000');
    await p.fill('#h-comision', '200');
    v = await ve();
    assert.equal(v.sats, '5,000');
    assert.ok(v.dice.includes('En los sats escribiste 5,000.'), v.dice);

    // Una comisión mayor que lo seleccionado no deja una cifra negativa.
    await p.click('#h-qf-todo');
    await p.click('#h-qf-todo');
    if (await p.locator('#h-qf-lista input:checked').count() === 0) await p.click('#h-qf-todo');
    await p.fill('#h-comision', String(hay + 1));
    v = await ve();
    assert.deepEqual([v.sats, v.listo], ['', false]);
    assert.ok(v.dice.includes('La comisión es mayor que esa suma.'), v.dice);
    await p.fill('#h-comision', '169');
    assert.equal((await ve()).sats, con(hay - 169));

    const seleccionarDeNuevo = async () => {
      await p.click('#h-qf-todo');
      await p.click('#h-qf-todo');
    };

    // (892) La comisión puede consumir la selección entera o dejar un solo sat.
    await p.fill('#h-comision', String(hay));
    v = await ve();
    assert.deepEqual([v.sats, v.listo], ['', false]);
    assert.match(v.dice, /La comisión se lleva toda la suma\./);
    await p.fill('#h-comision', String(hay - 1));
    assert.match((await ve()).dice, /de comisión, llega 1\./);
    assert.equal((await ve()).sats, '1');

    // Dejar el campo vacío a mano también se respeta cuando la sugerencia estaba vacía.
    await p.fill('#h-comision', String(hay));
    await p.fill('#h-sats', '1');
    await p.fill('#h-sats', '');
    await p.fill('#h-comision', '169');
    assert.equal((await ve()).sats, '', 'No rellenar los sats que se han borrado');
    await seleccionarDeNuevo();

    // «1,000» son mil. Una fracción no vale como comisión ni como sats.
    for (const fraccion of ['1,5', '0,125']) {
      await p.fill('#h-comision', fraccion);
      assert.equal(await p.getAttribute('#h-comision', 'aria-invalid'), 'true');
      assert.ok(!(await ve()).listo);
    }
    await p.fill('#h-comision', '1,000');
    assert.equal((await ve()).sats, con(hay - 1000));
    for (const fraccion of ['5,50', '0,001']) {
      await p.fill('#h-sats', fraccion);
      assert.equal(await p.getAttribute('#h-sats', 'aria-invalid'), 'true');
      assert.ok(!(await ve()).listo);
    }

    // Volver a teclear justo lo que proponía la hoja sigue siendo escribir a mano.
    await p.fill('#h-comision', '169');
    await seleccionarDeNuevo();
    await p.fill('#h-sats', '');
    await p.keyboard.type(String(hay - 169));
    await p.fill('#h-comision', '170');
    v = await ve();
    assert.deepEqual([v.sats, v.listo], [con(hay - 169), false], 'No rebajar a escondidas los sats escritos');
    assert.ok(v.dice.includes('Si retiraste todo, llegaron ' + con(hay - 170)), v.dice);

    // Quitar las marcas tampoco borra una cifra escrita, aunque coincida con la propuesta.
    await seleccionarDeNuevo();
    await p.fill('#h-sats', '1');
    await p.fill('#h-sats', String(hay - 170));
    await p.click('#h-qf-todo');
    assert.equal((await ve()).sats, con(hay - 170), 'Quitar selección conserva lo escrito');
    await p.click('#h-qf-todo');

    // En una línea también se escribe lo recibido. Volver a marcar sustituye la frase y su resumen.
    await p.fill('#h-linea', 'retiro ' + (hay - 170) + ' sats con comisión 170');
    await p.waitForFunction(() => document.querySelector('#h-linea-dice').textContent.includes('Traslado de'));
    await p.fill('#h-comision', '100');
    assert.equal((await ve()).sats, con(hay - 170), 'Se conserva la cantidad de la frase');
    // Una comisión que aún no se entiende sigue bloqueando el envío al cambiar las marcas.
    await p.fill('#h-linea', 'retiro 5,000 sats con comisión 0,125');
    await seleccionarDeNuevo();
    assert.equal(await p.getAttribute('#h-linea', 'aria-invalid'), 'true');
    assert.ok(!(await ve()).listo);
    await p.fill('#h-linea', 'retiro 5,000 sats con comisión 169');
    assert.equal((await ve()).sats, '5,000');
    await seleccionarDeNuevo();
    assert.deepEqual([await p.inputValue('#h-linea'), await p.innerText('#h-linea-dice')], ['', '']);
    assert.equal((await ve()).sats, con(hay - 169));

    // «Seleccionar todo» lleva la cifra neta al borrador, sin las marcas. Otra pestaña puede revisarla.
    const otra = await p.context().newPage(), errores = [];
    otra.on('pageerror', e => errores.push(e.message));
    await otra.goto(p.url(), { waitUntil: 'domcontentloaded' });
    await otra.waitForFunction(() => document.querySelector('#m-yo') && document.querySelector('#sk-cards').hidden);
    await otra.click('#anotar');
    await otra.click('#h-tipo [data-tipo=traslado]');
    assert.equal(await otra.inputValue('#h-sats'), con(hay - 169), 'El borrador conserva los sats que llegaron');
    assert.equal(await otra.inputValue('#h-comision'), '169');
    assert.equal(await otra.locator('#h-qf-lista input:checked').count(), 0);
    await otra.fill('#h-comision', '120');
    assert.equal(await otra.inputValue('#h-sats'), con(hay - 169));
    await otra.click('#h-qf-todo');
    assert.equal(await otra.inputValue('#h-sats'), con(hay - 120));
    assert.equal((await ve()).sats, con(hay - 169));

    // Se guarda: a la wallet llega lo justo, la comisión es un gasto y en Quantfury no queda nada.
    const antes = await libro();
    await p.click('#guardar');
    await p.waitForSelector('#hoja', { state: 'hidden' });
    const despues = await libro();
    const nuevo = despues.traslados.find((t) => !antes.traslados.some((a) => a.id === t.id));
    const gasto = despues.compras.find((c) => !antes.compras.some((a) => a.id === c.id));
    assert.deepEqual([nuevo.sats, gasto.tipo, gasto.sats, antes.saldo - despues.saldo], [hay - 169, 'venta', 169, 169]);
    await p.click('#anotar');
    await p.click('#h-tipo [data-tipo=traslado]');
    assert.match((await ve()).dice, /^En Quantfury hay 0 sats/);

    // Entre wallets, lo mismo: al mover todo, dice cuánto llega.
    await p.click('#h-sentido [data-sentido="entre_wallets"]');
    await p.click('#h-a [data-v=nueva]');
    await p.fill('#h-wallet-nueva', 'Prueba');
    await p.fill('#h-sats', '1');
    await p.fill('#h-com-e-in', '100');
    const enDe = n(await p.innerText('#h-de [aria-checked=true] .h-ficha-s').then((t) => t.replace(' sats', '')));
    await p.fill('#h-sats', String(enDe));
    assert.ok((await ve()).dice.endsWith(`Si moviste todo, llegaron ${con(enDe - 100)}.`), (await ve()).dice);
    await p.fill('#h-sats', String(enDe - 100));
    assert.ok((await ve()).listo);

    // La segunda pestaña no puede volver a retirar el saldo ya gastado. Tampoco deja otra comisión.
    const respuesta = otra.waitForResponse(r => r.url().endsWith('/api/traslados') && r.request().method() === 'POST');
    await otra.click('#guardar');
    const rechazo = await respuesta;
    assert.equal(rechazo.status(), 400);
    assert.ok((await rechazo.json()).revisar_saldos);
    await otra.waitForFunction(() => document.querySelector('#hc-uno').textContent.includes('0 disponibles en Quantfury'));
    assert.ok(await otra.isDisabled('#guardar'));
    assert.equal(await otra.inputValue('#h-sats'), con(hay - 120));
    assert.deepEqual(await libro(), despues);
    await otra.close();
    assert.deepEqual(errores, []);
  } finally { await cerrar(); }
  console.log('OK 793 · Retirar todo: la comisión se resta sola, lo escrito a mano se respeta y en Quantfury queda cero.');
} finally { await b.close(); s.parar(); }
