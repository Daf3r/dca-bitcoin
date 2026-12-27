// 114 · PNG originales del navegador, sin marcos ni cambios al DOM.
// CAPTURAS=/tmp/portafolio node tests/portafolio.mjs
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pagina, servidor } from './segunda_base.mjs';

const destino = process.env.CAPTURAS;
assert.ok(destino, 'Indica la carpeta de salida en CAPTURAS');
const vistas = [
  ['01-dashboard-escritorio', 1440, 940, 2, 12, 'claro', null, '#m-yo'],
  ['02-resumen-movil', 390, 844, 3, 20.5, 'oscuro', null, '#m-yo'],
  ['03-tus-metas', 430, 1540, 3, 8, 'claro', 'd-ruta', '#ru-paisaje .ru-pos'],
  ['04-observatorio', 1400, 1320, 2, 15, 'claro', 'd-observatorio', '#ob-curva svg'],
  ['05-anuario-del-valle', 1280, 1320, 2, 19, 'oscuro', 'd-anuario', '#an-relieve svg'],
];
if (process.argv.includes('--pestanas')) vistas.push(
  ['06-resumen', 390, 844, 3, 18.3, 'oscuro', null, '#t-recibo'],
  ['07-graficos', 390, 844, 3, 12, 'claro', null, '#lienzo .g-linea'],
  ['08-historia', 390, 844, 3, 19, 'oscuro', null, '#dh-memoria .lb'],
  ['09-movimientos', 390, 844, 3, 10, 'claro', null, '#lista .fila'],
  ['10-bosques', 1440, 960, 2, 19, 'oscuro', 'd-bosques', '#db-dibujos svg'],
);

function validarPNG(png, width, height) {
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), width);
  assert.equal(png.readUInt32BE(20), height);
  for (let i = 8; i < png.length; i += 12 + png.readUInt32BE(i)) {
    const tipo = png.toString('ascii', i + 4, i + 8);
    assert.ok(!['eXIf', 'tEXt', 'iTXt', 'zTXt'].includes(tipo), 'Metadatos inesperados ' + tipo);
  }
}
// En una toma de escritorio a mediodía Chromium llegó a entregar un
// fotograma sin el macizo, aunque el sendero y sus osos ya estaban en el
// DOM. Muestreamos la roca central, lejos de la nieve, el lago y el cielo.
// Esta referencia solo sirve para la vista diurna a 1440 × 940 de arriba.
function laderaVisible(png) {
  const { data, width, height } = PNG.sync.read(png);
  let roca = 0, total = 0;
  for (let y = Math.floor(height * .405); y < height * .632; y += 7) {
    for (let x = Math.floor(width * .465); x < width * .613; x += 7) {
      const i = 4 * (y * width + x);
      if ((data[i] + 2 * data[i+1] + data[i+2]) / 4 < 110) roca++;
      total++;
    }
  }
  if (roca / total <= .55) return false;
  // El río y los pinos dan contraste a la falda derecha. Una tesela de
  // fondo sin terminar puede dejar el camino central intacto.
  let suma = 0, cuadrados = 0, n = 0;
  for (let y = Math.floor(height * .638); y < height * .739; y += 7) {
    for (let x = Math.floor(width * .62); x < width * .81; x += 7) {
      const i = 4 * (y * width + x);
      const luz = (data[i] + 2 * data[i+1] + data[i+2]) / 4;
      suma += luz;
      cuadrados += luz * luz;
      n++;
    }
  }
  return Math.sqrt(cuadrados / n - (suma / n) ** 2) > 14;
}

async function capturar(p, numero) {
  for (let i = 0; i < 3; i++) {
    const png = await p.screenshot({ type:'png', scale:'device', timeout:60000 });
    if (numero !== 1 || laderaVisible(png)) return png;
    console.warn('La sierra aún no se ve completa. Se descarta el fotograma.');
    await p.waitForTimeout(1200);
  }
  throw new Error('No se pudo comprobar la ladera en la portada. Inspeccionar la composición antes de publicarla.');
}

const seleccion = process.env.VISTA ? vistas.filter(([nombre])=>nombre.startsWith(process.env.VISTA+'-')) : vistas;
assert.ok(seleccion.length, 'Indica el número de la vista con dos dígitos');
await mkdir(destino, {recursive:true});
const browser = await chromium.launch(), srv = await servidor('portafolio');
try {
  for (const [nombre, width, height, escala, hora, tema, modal, espera] of seleccion) {
    const {p, abrir, cerrar} = await pagina(browser, srv.url, {width, height, escala, hora:String(hora), dia:'2026-12-12', tema, muestra:true});
    try {
      // Contexto virgen y orígenes restringidos antes de abrir la primera pantalla.
      await p.route('**/*', r => new URL(r.request().url()).origin === srv.url ? r.continue() : r.abort());
      await p.clock.install({time:new Date('2026-12-12T18:00:00Z')});
      // La referencia de color del panel usa el motor vectorial de la app.
      // Esta opción conserva los efectos y el movimiento del paisaje.
      await abrir(nombre.startsWith('01-') ? '/?motor=svg' : '/');
      await p.waitForFunction(() => !document.querySelector('#m-yo.anda'));
      await p.waitForSelector('#aviso', {state:'hidden'});
      const tab = async nombre => {
        await p.click('#pestanas [data-pestana="' + nombre + '"]');
        await p.waitForTimeout(800);
      };
      const numero = Number(nombre.slice(0, 2));
      if (numero === 3) await p.click('#t-ruta');
      if (numero === 4) {
        await tab('graficos');
        await p.click('#ob-abrir');
        await p.click('#ob-rangos [data-plazo="12"]');
        await p.click('#ob-series [data-curva="valor"]');
      }
      if (numero === 5) { await tab('historia'); await p.click('#dh-anuario'); }
      if (numero === 6) {
        if (await p.isVisible('#caida-ocultar')) await p.click('#caida-ocultar');
        await p.locator('#tramo').evaluate(e => scrollBy({top:e.getBoundingClientRect().top - 65, behavior:'instant'}));
      }
      if (numero >= 7 && numero <= 9) await tab(nombre.slice(3));
      if (numero === 10) {
        await tab('historia');
        await p.click('#dh-bosque summary');
        await p.click('#dh-comparar');
      }
      await p.locator(espera).first().waitFor({state:'visible'});
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(1450);
      if (numero === 1 || numero === 2 || numero === 5) {
        const saldo = await p.locator(numero === 5 ? '#an-cifras dd' : '#s-sats').first().innerText();
        assert.match(saldo, /1,211,769/, 'El saldo no corresponde al libro ficticio de la sesión');
      }
      const control = await p.evaluate(() => {
        const d = document.querySelector('dialog[open]');
        return {
          modal: d?.id ?? null,
          ancho: document.documentElement.scrollWidth,
          dialogo: !d || d.scrollWidth <= d.clientWidth + 1,
          datos: /daf3r|clave-de-prueba|lectora-de-prueba|@|https?:\/\/|\b[a-f0-9]{64}\b/i.test(document.body.innerText),
          sesion: /Luna/.test(document.querySelector('#cuenta-btn').textContent),
          carga: !!document.querySelector('#aviso:not([hidden]):not(:empty)')?.checkVisibility(),
        };
      });
      assert.deepEqual(control, {modal, ancho:width, dialogo:true, datos:false, sesion:true, carga:false}, nombre + ' ' + JSON.stringify(control));
      const hoja = {3:'#ru-contenido', 4:'#ob-hoja', 5:'#an-papel'}[numero];
      if (hoja) {
        assert.ok(await p.locator(hoja).evaluate(e =>
          e.scrollTop <= 1 && e.scrollHeight <= e.clientHeight + 1 && e.scrollWidth <= e.clientWidth + 1),
          nombre + ' debe incluir la hoja completa, desde el inicio hasta el último botón');
        await p.mouse.move(10, 10);
      }
      const png = await capturar(p, numero);
      validarPNG(png, width * escala, height * escala);
      await writeFile(join(destino, nombre + '.png'), png);
      console.log(nombre, width * escala, height * escala);
    } finally { await cerrar(); }
  }
} finally {
  await browser.close();
  srv.parar();
}
