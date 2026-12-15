// Recorre una montaña ya montada. Contamos operaciones, no la velocidad de la máquina de CI.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const b = await chromium.launch(), s = await servidor('portafolio');
try {
  for (const nativo of [true, false]) await recorrer(nativo);
} finally { await b.close(); s.parar(); }

async function recorrer(nativo) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width:430, height:873, escala:3, muestra:true,
    tema:'oscuro', efectos:'todos', dia:'2026-12-12', hora:'19' });
  if (!nativo) await p.addInitScript(() => Object.defineProperty(window, 'ScrollTimeline', { value: undefined }));
  await abrir('/?motor=svg');
  await p.waitForSelector('#m-yo:not(.anda)');
  const recorrido = await p.evaluate(async () => {
    const escena = document.querySelector('.escena'), host = document.querySelector('#montana');
    const alto = escena.offsetHeight;
    const buscar = host.querySelectorAll.bind(host);
    const leer = Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetHeight').get;
    let lecturas = 0, consultas = 0, escrituras = 0;
    const capas = [...buscar('.par'), document.querySelector('.escena-velo')];
    const estilos = new MutationObserver(ms => { escrituras += ms.length; });
    for (const el of capas) estilos.observe(el, { attributeFilter:['style'] });
    host.querySelectorAll = (...args) => { if (args[0] === '.par') consultas++; return buscar(...args); };
    Object.defineProperty(escena, 'offsetHeight', { configurable:true, get() { lecturas++; return leer.call(this); } });
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    // El tren y el lienzo de la calle pueden llegar después de las sierras.
    // Añadir un vecino de las capas no obliga a buscarlas otra vez.
    const calle = document.createElement('canvas');
    calle.hidden = true;
    host.append(calle);
    await frame();
    calle.remove();
    for (const top of [80,160,320,alto,alto+100,alto+300,alto+500,alto+200,300,120]) {
      scrollTo({ top, behavior:'instant' });
      await frame();
      await frame();
    }
    delete host.querySelectorAll;
    delete escena.offsetHeight;
    estilos.disconnect();
    return { lecturas, consultas, escrituras };
  });
  assert.equal(recorrido.lecturas, 0);
  assert.equal(recorrido.consultas, 0);
  if (nativo) assert.equal(recorrido.escrituras, 0, 'la línea de tiempo desplaza las capas sin escrituras JS');
  else assert.ok(recorrido.escrituras > 0);
  async function posicion() {
    await p.waitForFunction(nativa => {
      const alto = document.querySelector('.escena').offsetHeight, y = Math.min(scrollY, alto);
      const velo = document.querySelector('.escena-velo');
      if (Math.abs(Number(getComputedStyle(velo).opacity) - y/alto*.7) > .002) return false;
      if (nativa && document.getAnimations().filter(a => a.timeline instanceof ScrollTimeline &&
        a.effect?.target?.matches('.par,.escena-velo')).length !== 4) return false;
      return ['cielo','lejos','medio'].every((n,i) => {
        const el = document.querySelector('#montana .par-'+n);
        if (!el) return false;
        const tr = nativa ? getComputedStyle(el).transform : el.style.transform;
        return tr && tr !== 'none' && Math.abs(new DOMMatrix(tr).f - y*(3-i)/10) < .06;
      });
    }, nativo);
  }
  await posicion();
  await p.setViewportSize({ width:873, height:430 });
  await p.waitForFunction(() => document.querySelector('.escena').offsetHeight < 600);
  await p.evaluate(() => scrollTo({top:900,behavior:'instant'}));
  await p.waitForSelector('html[data-escena-fuera]',{state:'attached'});
  if (nativo) {
    await p.waitForFunction(() => {
      const pausadas = document.getAnimations().filter(a => a.timeline instanceof ScrollTimeline &&
        a.effect?.target?.matches('.par,.escena-velo'));
      return pausadas.length === 4 && pausadas.every(a => a.playState === 'paused');
    });
  }
  await posicion();
  await p.evaluate(() => scrollTo({top:141,behavior:'instant'}));
  await posicion();
  await p.evaluate(() => scrollTo({top:0,behavior:'instant'}));
  await posicion();
  for (const nivel of ['ninguno','todos']) {
    await p.evaluate(v => { document.documentElement.dataset.efectos = v; window.dispatchEvent(new Event('efectos')); }, nivel);
    if (nivel === 'todos') await posicion();
    else await p.waitForFunction(() => !document.querySelector('.escena-velo').style.opacity &&
      [...document.querySelectorAll('#montana .par')].every(el => !el.style.transform) &&
      !document.getAnimations().some(a => window.ScrollTimeline && a.timeline instanceof ScrollTimeline &&
        a.effect?.target?.matches('.par,.escena-velo')));
  }
  if (nativo) {
    await p.evaluate(() => {
      window.previas = document.getAnimations().filter(a => a.timeline instanceof ScrollTimeline &&
        a.effect?.target?.matches('.par,.escena-velo'));
      document.documentElement.dataset.tv = '1';
    });
    await p.waitForFunction(() => window.previas.length === 4 && window.previas.every(a => a.playState === 'idle'),
      null, { timeout: 5000 });
    await p.evaluate(() => { delete document.documentElement.dataset.tv; });
    await posicion();
  }
  await cerrar();
  console.log('OK · Desplazar, girar, volver y reactivar las tres capas', nativo ? 'con ScrollTimeline' : 'con rAF');
}
