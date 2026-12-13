// Recorre una montaña ya montada. Contamos operaciones, no la velocidad de la máquina de CI.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const b = await chromium.launch(), s = await servidor('portafolio');
try {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width:430, height:873, escala:3, muestra:true,
    tema:'oscuro', efectos:'todos', dia:'2026-12-12', hora:'19' });
  await abrir('/?motor=svg');
  await p.waitForSelector('#m-yo:not(.anda)');
  const recorrido = await p.evaluate(async () => {
    const escena = document.querySelector('.escena'), host = document.querySelector('#montana');
    const alto = escena.offsetHeight;
    const buscar = host.querySelectorAll.bind(host);
    const leer = Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetHeight').get;
    let lecturas = 0, consultas = 0;
    host.querySelectorAll = (...args) => { if (args[0] === '.par') consultas++; return buscar(...args); };
    Object.defineProperty(escena, 'offsetHeight', { configurable:true, get() { lecturas++; return leer.call(this); } });
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    for (const top of [80,160,320,alto,alto+100,alto+300,alto+500,alto+200,300,120]) {
      scrollTo({ top, behavior:'instant' });
      await frame();
      await frame();
    }
    delete host.querySelectorAll;
    delete escena.offsetHeight;
    return { lecturas, consultas };
  });
  assert.deepEqual(recorrido, { lecturas:0, consultas:0 });
  async function posicion() {
    await p.waitForFunction(() => {
      const y = Math.min(scrollY, document.querySelector('.escena').offsetHeight);
      return ['cielo','lejos','medio'].every((n,i) => {
        const el = document.querySelector('#montana .par-'+n);
        return el?.style.transform && Math.abs(new DOMMatrix(el.style.transform).f - y*(3-i)/10) < .06;
      });
    });
  }
  await posicion();
  await p.setViewportSize({ width:873, height:430 });
  await p.waitForFunction(() => document.querySelector('.escena').offsetHeight < 600);
  await p.evaluate(() => scrollTo({top:900,behavior:'instant'}));
  await posicion();
  await p.evaluate(() => scrollTo({top:0,behavior:'instant'}));
  await posicion();
  for (const nivel of ['ninguno','todos']) {
    await p.evaluate(v => { document.documentElement.dataset.efectos = v; window.dispatchEvent(new Event('efectos')); }, nivel);
    if (nivel === 'todos') await posicion();
    else await p.waitForFunction(() => !document.querySelector('.escena-velo').style.opacity &&
      [...document.querySelectorAll('#montana .par')].every(el => !el.style.transform));
  }
  await cerrar();
  console.log('OK · Desplazar, girar, volver y reactivar las tres capas');
} finally { await b.close(); s.parar(); }
