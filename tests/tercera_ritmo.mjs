// 118 · REFERENCIA apunta a un archivo de Git extraído con app/ y tests/.
// El segundo requestAnimationFrame aproxima la pintura. No mide el compositor.
// Con --calculos se comparan las dos funciones puras sin abrir el navegador.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { pagina, servidor } from './segunda_base.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

if (process.argv.includes('--calculos')) {
  assert.ok(process.env.REFERENCIA, 'Indica la carpeta de la versión anterior en REFERENCIA');
  const anterior = await import(pathToFileURL(resolve(process.env.REFERENCIA, 'app/static/lib.js')));
  const actual = await import('../app/static/lib.js');
  const serie = Array.from({length:2200}, (_, i) => ({
    fecha: new Date(Date.UTC(2020,0,i+1)).toISOString().slice(0,10),
    p: 30000 + i*17 + Math.sin(i/13)*12000,
  }));
  const movimientos = serie.slice(-1000).reverse().map(({fecha}, i) => ({
    fecha, tipo: i%11===0 ? 'venta' : i%29===0 ? 'traslado' : 'compra',
  }));
  const ocho = movimientos[7].fecha.slice(0,7);
  const meses = anterior.agruparPorMes(movimientos);
  assert.deepEqual(actual.tramosCaida(serie), anterior.tramosCaida(serie));
  assert.deepEqual(actual.agruparPorMes(movimientos,8), meses.slice(0,meses.findIndex(g=>g.mes===ocho)+1));
  for (const [nombre, fn] of [
    ['caidas', lib=>lib.tramosCaida(serie)],
    ['primeraPagina', lib=>lib.agruparPorMes(movimientos,8)],
  ]) {
    const tiempos = [[],[]];
    for (let i=0; i<25; i++) {
      for (const j of i%2 ? [0,1] : [1,0]) {
        const lib = j===0 ? anterior : actual;
        const t = performance.now();
        for(let n=0; n<20; n++) fn(lib);
        if(i>=4) tiempos[j].push((performance.now()-t)/20);
      }
    }
    console.log(nombre, 'medianas en ms', tiempos.map(t=>t.sort((a,b)=>a-b)[10].toFixed(3)));
  }
  process.exit(0);
}

const browser = await chromium.launch();
const versiones = [];
try {
  if (process.env.REFERENCIA) versiones.push(['antes', await servidor('mil', process.env.REFERENCIA)]);
  versiones.push(['despues', await servidor('mil')]);
  for (let i = 0; i < Number(process.env.VUELTAS || 3); i++) {
    for (const [version, srv] of i % 2 ? versiones.slice().reverse() : versiones) {
      const { p, abrir, cerrar } = await pagina(browser, srv.url, {width: 390, height: 844});
      await abrir();
      await p.waitForFunction(() => !document.querySelector('#m-yo.anda'));
      await p.waitForTimeout(1100);
      const muestra = await p.evaluate(async () => {
        const datos = {};
        const prueba = async (nombre, selector, visita) => {
          const boton = document.querySelector('#pestanas [data-pestana="' + nombre + '"]');
          const inicio = performance.now();
          boton.click();
          const js = performance.now() - inicio;
          await new Promise(fin => requestAnimationFrame(() => requestAnimationFrame(fin)));
          const t = performance.now() - inicio;
          if (!document.querySelector(selector)?.checkVisibility()) throw Error('Falta ' + selector);
          datos[nombre + visita] = [Math.round(js * 10)/10, Math.round(t)];
          await new Promise(fin => setTimeout(fin, 730));
        };
        for (const visita of [1,2]) {
          await prueba('graficos','#lienzo svg .g-linea', visita);
          await prueba('movimientos','#lista .fila', visita);
        }
        return { ...datos, filas:document.querySelectorAll('#lista .fila').length };
      });
      assert.equal(muestra.filas, 8);
      console.log(JSON.stringify({ version, ...muestra }));
      await cerrar();
    }
  }
} finally {
  for (const [,s] of versiones) s.parar();
  await browser.close();
}
