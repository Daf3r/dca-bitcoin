// (770) La cubierta, el título y los atajos se comprueban entre páginas reales del libro de prueba.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { tocarAjuste } from './cuenta.mjs';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), anio = await servidor('anio');
async function ensayo(opciones, prueba, ruta, srv = anio) {
  const libro = await pagina(b, srv.url, { efectos: 'ninguno', ...opciones });
  libro.p.setDefaultTimeout(30000);
  try {
    await libro.abrir(ruta);
    await prueba(libro);
  } finally { await libro.cerrar(); }
}
async function cubierta(p) {
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-discreto') && document.getElementById('d-privado').open);
  assert.equal(await p.title(), 'Libro DCA');
  assert.ok(await p.isHidden('#s-sats'));
  assert.equal(new URL(p.url()).hash, '#discreto');
}
async function cambios({ p, foto }) {
  await p.click('#cuenta-btn');
  await p.click('[data-grupo="apariencia"]');
  await p.click('#dc-mapa [data-op="reino"]');
  await p.waitForFunction(() => document.documentElement.dataset.nubes === 'cierra');
  await p.keyboard.press('p');
  await cubierta(p);
  await p.waitForFunction(() => document.documentElement.dataset.mundo === 'reino' && !document.documentElement.dataset.nubes);
  await cubierta(p);
  await foto('reino-cubierto');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await cubierta(p);
  await p.click('#pr-abrir');
  await p.waitForFunction(() => document.title.includes('sats'));
}
async function mapas({ p, foto }) {
  for (const mapa of ['remiendo', 'reino']) {
    let imagen;
    for (const sufijo of ['', '&valle=3d', '&valle=2d', '&motor=svg']) {
      await p.goto(new URL('/?mundo=' + mapa + sufijo, p.url()).href, { waitUntil: 'domcontentloaded' });
      await p.waitForFunction(() => document.querySelector('#m-yo') && document.querySelector('#sk-cards').hidden);
      const vista = await p.evaluate(() => ({
        mapa: document.documentElement.dataset.mapa, fija: document.documentElement.hasAttribute('data-fija'),
        tres: window.libroEfectos.enTresD(), foto: getComputedStyle(document.getElementById('montana')).backgroundImage,
      }));
      const fija = !sufijo || sufijo === '&valle=3d';
      assert.deepEqual([vista.mapa, vista.fija, vista.tres], [mapa, fija, false], mapa + sufijo);
      if (!fija) continue;
      assert.match(vista.foto, /foto-espera/);
      imagen ??= vista.foto;
      assert.equal(vista.foto, imagen, 'La misma foto de ' + mapa);
      if (sufijo) await foto(mapa + '-sin-3d');
    }
  }
}
async function titulos({ p }) {
  const otra = await p.context().newPage();
  try {
    await otra.goto(p.url(), { waitUntil: 'domcontentloaded' });
    const visibles = () => Promise.all([p, otra].map(t => t.waitForFunction(() => document.title.includes('sats'))));
    await visibles();
    await p.click('#cuenta-btn');
    await p.fill('#dc-busca', 'título');
    await p.click('#dc-titulo');
    await Promise.all([p, otra].map(t => t.waitForFunction(() => document.title === 'Libro DCA')));
    await otra.bringToFront();
    assert.equal(await otra.title(), 'Libro DCA');
    await otra.keyboard.press('p');
    await cubierta(otra);
    await p.click('#dc-titulo');
    await p.waitForFunction(() => document.title.includes('sats'));
    await cubierta(otra);
    await otra.click('#pr-abrir');
    await visibles();
    // Si el navegador impide persistir, la elección sigue valiendo en la pestaña.
    await p.evaluate(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Privado', 'SecurityError'); }, configurable: true }));
    await p.click('#dc-titulo');
    assert.equal(await p.title(), 'Libro DCA');
    assert.match(await otra.title(), /sats/);
  } finally { await otra.close(); }
}
async function mando(p, completa = false) {
  await p.waitForFunction(() => document.documentElement.hasAttribute('data-tv') && document.documentElement.dataset.tvDatos && document.getElementById('tv-fija').innerText);
  const pestana = await p.getAttribute('#principal', 'data-pestana');
  for (const tecla of ['a', '/']) {
    await p.keyboard.press(tecla);
    assert.ok(await p.locator('#hoja').evaluate(h => h.hidden), 'No abre una hoja invisible al pulsar ' + tecla);
    assert.equal(await p.getAttribute('#principal', 'data-pestana'), pestana);
  }
  await p.keyboard.press('ArrowRight');
  await p.waitForSelector('html[data-sala="album"]', { state: 'attached' });
  await p.keyboard.press('p');
  await p.waitForSelector('html[data-sala-pausa]', { state: 'attached' });
  await p.keyboard.press('v');
  if (completa) await p.click('#tv-salir');
  else await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv'));
  assert.ok(await p.isHidden('#hoja'));
  assert.ok(await p.evaluate(() => document.activeElement !== document.body && !!document.activeElement.getClientRects().length));
  await p.keyboard.press('p');
  await cubierta(p);
  await p.click('#pr-abrir');
}
async function teleAutor({ p }) {
  await mando(p);
  await p.click('#anotar');
  await p.fill('#h-sats', '15000');
  await p.fill('#h-nota', 'Borrador de prueba');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja', { state: 'hidden' });
  await p.goto(new URL('/?mundo=remiendo#tv', p.url()).href, { waitUntil: 'domcontentloaded' });
  await mando(p);
  await p.click('#anotar');
  await p.waitForSelector('#hoja.abierta');
  assert.equal(await p.inputValue('#h-nota'), 'Borrador de prueba');
}
async function teleLector({ p }) {
  await mando(p);
  await p.click('#cuenta-btn');
  await tocarAjuste(p, '#dc-tv');
  await mando(p, true);
}
const tele = { width: 1440, height: 900 };
try {
  await ensayo({ lector: true, efectos: 'esenciales' }, cambios, '/');
  await ensayo({ lector: true, efectos: 'esenciales' }, mapas);
  await ensayo({ lector: true }, titulos);
  await ensayo(tele, teleAutor, '/?mundo=reino#tv');
  await ensayo({ ...tele, lector: true }, teleLector, '/?mundo=remiendo#tv');
  console.log('OK 770 · Cubierta y mapa, títulos entre pestañas y atajos de la tele.');
} finally { await b.close(); anio.parar(); }
