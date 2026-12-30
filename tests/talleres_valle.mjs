// (777) Los mandos y la cámara de los talleres reales. Solo el dispositivo
// WebGL se sustituye. Las mallas, su proyección, el teclado y el audio son reales.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor(process.env.TALLERES_MILBTC ? 'milbtc' : 'anio');
const navegador = await chromium.launch();
const esperados = { valle: ['pan', 'aves', 'molino'], reino: ['velada', 'cielo'], remiendo: ['bordado', 'lluvia'] };
const nombres = { pan: '04', aves: '07', molino: '01', velada: '08', cielo: '02', bordado: '03', lluvia: '09' };

function instala() {
  window.notasTaller = [];
  window.tonosTaller = [];
  document.addEventListener('libro:instrumento', e => window.notasTaller.push(e.detail));
  const ajusta = AudioParam.prototype.setValueAtTime;
  AudioParam.prototype.setValueAtTime = function (v, t) {
    if ([261.63, 293.66, 329.63, 392, 440].includes(v)) window.tonosTaller.push(v);
    return ajusta.call(this, v, t);
  };
}

// Se proyectan los vértices, no las esquinas de la caja que envuelve una
// pieza inclinada. La altura disponible descuenta la tira de los lugares.
function encuadre(n) {
  const { e, cam } = window.datosTaller;
  let grupo;
  e.traverseVisible(o => { if (o.isGroup && o.name.startsWith(n + ' ·')) grupo = o; });
  if (!grupo) return null;
  const V = cam.position.clone();
  let izq = Infinity, der = -Infinity, arriba = Infinity, abajo = -Infinity;
  grupo.traverseVisible(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).project(cam);
      const x = innerWidth * (.5 + .5 * V.x), y = innerHeight * (.5 - .5 * V.y);
      izq = Math.min(izq, x); der = Math.max(der, x);
      arriba = Math.min(arriba, y); abajo = Math.max(abajo, y);
    }
  });
  const a = document.querySelector('.rv-oficio').getBoundingClientRect();
  const b = document.querySelector('.rv-barra').getBoundingClientRect();
  const tapa = [...document.querySelectorAll('.rv-mandos button')].some(o => {
    const r = o.getBoundingClientRect();
    return r.width > 0 && izq < r.right && arriba < r.bottom && der > r.left && abajo > r.top;
  });
  const visible = !tapa && izq > 0 && der < innerWidth && arriba > 0 && abajo < b.top && (izq > a.right || arriba > a.bottom);
  return { visible, ancho: der - izq, alto: abajo - arriba, caja: [izq, arriba, der, abajo].map(Math.round), cartel: [a.right, a.bottom, b.top].map(Math.round) };
}

try {
  for (const [mapa, ids] of Object.entries(esperados)) {
    const hoy = '2026-12-12';
    const { p, abrir, cerrar } = await pagina(navegador, srv.url, { hoy, dia: hoy, hora: '10', config: { tresd: '3d' } });
    p.setDefaultTimeout(120_000);
    const apunta = (etapa) => { if (process.env.TALLERES_TRAZA) console.log(mapa, etapa); };
    p.on('pageerror', e => apunta(e.message));
    p.on('console', e => { if (e.type() === 'error') apunta(e.text().slice(0, 220)); });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.addInitScript(instala);
    await p.emulateMedia({ reducedMotion: 'reduce' });
    const sufijo = (mapa === 'valle' ? '' : '-' + mapa) + '.js';
    // El primer cuadro de la orilla puede esperar a que lleguen las mallas.
    // Esperamos la señal del propio recorrido, también en los equipos lentos.
    await p.route('**/valle-3d' + sufijo + '*', async r => {
      const response = await r.fetch(), fuente = await response.text();
      const sale = fuente.match(/([\w$]+) as montar\}/);
      assert.ok(sale);
      const montaje = 'async function montaPrueba(...a) { return window.villaTaller = await ' + sale[1] + '(...a); }';
      await r.fulfill({ response, body: fuente.replace(sale[0], 'montaPrueba as montar}') + '\n' + montaje });
    });
    const nombre = 'valle-3d-oficios-casa' + sufijo;
    const codigo = await readFile(new URL('../app/static/' + nombre, import.meta.url), 'utf8');
    const solicitudes = [];
    await p.route('**/' + nombre + '*', async r => {
      solicitudes.push(r.request().url());
      apunta('Módulo ' + solicitudes.length);
      if (mapa === 'reino' && solicitudes.length === 1) return r.abort('failed');
      const body = codigo.replace('export default', 'const fabrica =') + `
        export default (...a) => {
          const real = fabrica(...a);
          return { ...real, oficiosCasa(datos) {
            window.datosTaller = datos;
            window.mecanismos = real.oficiosCasa(datos);
            return window.mecanismos;
          } };
        };`;
      await r.fulfill({ contentType: 'application/javascript', body });
    });
    try {
      await abrir(`/?mundo=${mapa}&valle=3d&motor=svg`);
      apunta('Libro');
      await p.waitForSelector('html[data-tresd]:not([data-espera3d])', { state: 'attached' });
      apunta('Valle');
      await p.evaluate(() => document.querySelector('#m-pueblo').click());
      const abre = p.locator('[data-talleres]');
      apunta('Pueblo');
      await abre.press('Enter');
      apunta('Juguetes');
      await p.locator('.rv-oficio').waitFor();
      assert.deepEqual(await p.evaluate(() => window.mecanismos.lista.map(q => q.id)), ids, mapa);
      assert.equal(solicitudes.length, mapa === 'reino' ? 2 : 1);
      if (mapa === 'reino') assert.notEqual(solicitudes[0], solicitudes[1]);
      const siguiente = p.locator('.rv-oficio button[aria-label^="Siguiente juguete"]');
      for (const [i, id] of ids.entries()) {
        if (i) await siguiente.press('Enter');
        const accion = p.locator('.rv-oficio .rv-tira button').first();
        assert.equal(await accion.evaluate(b => b === document.activeElement), true);
        await p.waitForFunction(id => window.villaTaller?.llego && window.villaTaller.talleres.actual === id, id);
        await accion.press('Space');
        const linea = await p.locator('.rv-oficio p').textContent();
        assert.ok(linea, id);
        for (const [width, height] of [[390, 844], [824, 394], [1180, 760]]) {
          await p.setViewportSize({ width, height });
          await p.evaluate(async () => {
            await document.fonts.ready;
            for (let j = 0; j < 6; j++) await new Promise(requestAnimationFrame);
          });
          const encaja = await p.evaluate(encuadre, nombres[id]);
          assert.ok(encaja?.visible && encaja.ancho >= 100 && encaja.alto >= 100, `${id} ${width}×${height} ${JSON.stringify(encaja)}`);
          console.log(mapa, id, width, encaja.caja.join(' '), '·', linea);
        }
        if (id === 'molino') {
          const teclas = p.locator('.rv-notas button');
          assert.equal(await teclas.count(), 5);
          await teclas.nth(1).press('Enter');
          assert.equal(await p.locator('.rv-notas button[data-suena]').textContent(), 'Re');
          assert.equal(await p.evaluate(() => window.tonosTaller.length), 0);
          const altavoz = p.locator('.rv-sonido');
          assert.equal(await altavoz.getAttribute('aria-pressed'), 'false');
          await altavoz.press('Enter');
          await p.locator('.rv-sonido[aria-pressed=true]').waitFor();
          await teclas.first().press('Enter');
          assert.equal(await p.evaluate(() => window.tonosTaller.at(-1)), 261.63);
          await altavoz.press('Enter');
          assert.equal(await altavoz.getAttribute('aria-pressed'), 'false');
          // (891) Retener la confirmación de Web Audio hasta después del primer golpe.
          // El contexto es real y el altavoz debe responder incluso mientras se inicia el ambiente.
          await p.evaluate(() => {
            window.tonosTaller = [];
            const reanuda = AudioContext.prototype.resume;
            AudioContext.prototype.resume = function () {
              AudioContext.prototype.resume = reanuda;
              window.primerAudio = this;
              return Promise.all([reanuda.call(this), new Promise(ok => { window.confirmaAudio = ok; })]);
            };
          });
          await altavoz.press('Enter');
          await teclas.last().press('Enter');
          assert.equal(await p.evaluate(() => window.tonosTaller.at(-1)), 440, 'La suena al primer toque');
          await altavoz.press('Enter');
          await p.evaluate(() => window.confirmaAudio());
          await p.waitForFunction(() => window.primerAudio.state === 'closed');
          assert.equal(await altavoz.getAttribute('aria-pressed'), 'false', 'la confirmación tardía no lo enciende');
        }
        if (id === 'cielo' || id === 'bordado') {
          const { caja: [l, t, r, b] } = await p.evaluate(encuadre, nombres[id]);
          await p.mouse.click((l + r) / 2, (t + b) / 2);
          await p.waitForFunction(({ id, linea }) => window.mecanismos.estado(id) !== linea, { id, linea });
        }
      }
      await p.locator('.rv-oficio button[aria-label="Volver a la plaza"]').press('Enter');
      assert.equal(await abre.evaluate(b => b === document.activeElement), true);
      await p.locator('.rv-cerrar').press('Enter');
      await p.locator('#d-recorrido[open]').waitFor({ state: 'hidden' });
    } finally {
      await cerrar();
    }
  }
} finally {
  await navegador.close();
  srv.parar();
}
