// Desde valle3d, con las dependencias de tests instaladas:
// node fuente/islas/comprobar-encuadre.mjs
import './revision.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { delMundo } from '../../mundos.mjs';

const fuente = dirname(dirname(fileURLToPath(import.meta.url)));
const { chromium } = createRequire(join(fuente, '../../tests/package.json'))('playwright');
const { outputFiles } = await build({
  stdin: {
    resolveDir: fuente,
    contents: `
      import { montar } from './montar.js';
      import { BANDERAS, ALZA, PISA } from './monte.js';
      import { enCamino } from './terreno.js';
      window.modelo = { montar, BANDERAS, ALZA, PISA, enCamino };`,
  },
  plugins: [delMundo('islas')], bundle: true, write: false, target: 'es2022', format: 'iife', minify: true,
});

// Ancho, alto, borde de la línea de ganancia y barra inferior en la cuenta
// de muestra. La interfaz deja otros 34 px por encima y 26 por debajo.
const pantallas = [
  [320, 568, 193.03, 86], [320, 568, 207.52, 86], [320, 568, 252.69, 86],
  [360, 740, 281.48, 86], [375, 812, 236.44, 86],
  [390, 844, 224.38, 86], [390, 844, 239.13, 86], [390, 844, 254.88, 87],
  [430, 932, 231.61, 86], [430, 932, 246.36, 87], [430, 932, 262.11, 89],
  [600, 960, 292.80, 89], [768, 1024, 239.55, 86], [768, 1024, 256.30, 88], [768, 1024, 272.05, 89],
  [844, 390, 150, 0], [1920, 1080, 221, 98],
];
const navegador = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const pag = await navegador.newPage();
  await pag.setContent('<!doctype html><canvas></canvas>');
  await pag.addScriptTag({ content: outputFiles[0].text });
  const { casos, viajes, err } = await pag.evaluate(async (pantallas) => {
    const { montar, BANDERAS, PISA, ALZA, enCamino } = window.modelo;
    let [an, al, saldo, pie] = pantallas[0], cam;
    const altitud = .698, tu = enCamino(altitud);
    const a = await montar(document.querySelector('canvas'), {
      caja: () => [an, al], pie: () => pie, margen: () => [saldo + 34, 26],
      altitud, foto: true, fijo: true, ligero: true, hora: 'dia',
      dia: { hoy: '2027-02-07', turno: '' }, alArmar: d => { cam = d.cam; },
    });
    const yo = a.tele.gente.find(q => q.quien === 'tu');
    const { position: p, rotation, scale } = yo.obj;
    const ojo = a.ojo(), [x, y, z] = BANDERAS[2], punto = ojo.v();
    const en = (u, v) => ojo.en(punto.set(x + u, y + v, z), 1);
    let t = 10, err = 0;
    const cuadro = (vuela = false) => {
      a.cuadro({ t: t += .04, ver: false, dt: .04, vuela });
      cam.updateMatrixWorld();
      // Ni la rotación ni la escala deben desplazar el centro o la base del disco.
      const h = yo.alto, base = tu.p.y + PISA(tu.s) + ALZA(tu.s) + .22 - .074 * 3.5;
      err = Math.max(err, Math.abs(p.y - .074 * h - base),
        Math.abs(p.x + .02 * h * Math.sin(rotation.y) - tu.p.x),
        Math.abs(p.z + .02 * h * Math.cos(rotation.y) - tu.p.z),
        ...scale.toArray().map(s => Math.abs(s * 100 - h)));
      const [, arriba, derecha, abajo] = a.cajaTu();
      return { h, pixeles: abajo - arriba, lado: a.proyecta('tu')[0] - derecha };
    };
    const mide = () => {
      const oso = cuadro(), [u, v] = a.proyecta('bcima'), [cx, cy] = en(2.2, -1.61);
      // El remate de latón llega 3 cm por encima del palo más su radio de 16,7 cm.
      return { an, al, saldo, aire: en(0, .197)[1] - saldo, boton: Math.hypot(u - cx, v - cy), ...oso };
    };
    const casos = pantallas.map(pantalla => {
      [an, al, saldo, pie] = pantalla;
      a.mide();
      return mide();
    });
    // La preferencia cambia sin que el navegador redimensione el lienzo.
    [an, al, saldo, pie] = [430, 932, 229.61, 86];
    a.mide();
    cuadro();
    for (const [letra, borde] of [['grande', 244.74], ['muy-grande', 260.49], ['', 229.61]]) {
      document.documentElement.dataset.letra = letra;
      saldo = borde;
      casos.push(mide());
    }
    delete document.documentElement.dataset.letra;
    [an, al, saldo, pie] = pantallas.at(-1);
    a.mide();
    cuadro();
    const sigue = () => Array.from({ length: 61 }, () => cuadro(true));
    const viajes = [];
    for (const vista of ['tu', 'portada']) {
      a.ve(vista, 1, 2.4);
      viajes.push(sigue());
    }
    a.tele.pon(true);
    casos.push({ an, al, tele: true, ...cuadro() });
    a.tele.aTu(2.4);
    viajes.push(sigue());
    a.destruye();
    return { casos, viajes, err };
  }, pantallas);
  console.table(casos.map(c => ({
    pantalla: c.tele ? 'Tele' : c.an + ' × ' + c.al, saldo: c.saldo ?? '—',
    margen: c.an < c.al ? c.aire.toFixed(2) : '—', talla: c.h, altura: c.pixeles.toFixed(2),
  })));
  for (const c of casos) {
    if (c.an < c.al) assert(c.aire >= 24, `Bandera a ${c.an} × ${c.al}, saldo hasta ${c.saldo} px, margen ${c.aire}`);
    if (!c.tele) assert(c.boton < 22, 'El centro del paño debe poder tocarse');
    assert.equal(c.h, 7.6, 'La portada y la tele conservan la talla del Valle');
    assert(c.lado > 0, 'El rótulo lateral invade la silueta');
  }
  assert(err < .0001, `El apoyo o la escala se desvió ${err}`);
  for (const [i, viaje] of viajes.entries()) {
    const ida = i !== 1;
    assert.equal(viaje[0].h, ida ? 7.6 : 3.5);
    assert.equal(viaje.at(-1).h, ida ? 3.5 : 7.6);
    for (const [j, q] of viaje.slice(1).entries()) {
      const paso = (ida ? -1 : 1) * (q.h - viaje[j].h);
      assert(paso >= -.0001 && paso < .6, `Cambio de talla de ${paso} en el viaje ${i}, cuadro ${j}`);
      assert((ida ? 1 : -1) * (q.pixeles - viaje[j].pixeles) >= -.1, `Retroceso visible en ${i}, cuadro ${j}`);
    }
  }
  console.log('Ida y vuelta, compra en la tele y apoyo de «Tú» comprobados.');
} finally {
  await navegador.close();
}
