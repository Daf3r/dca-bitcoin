// 231 · Coste de animar la montaña tras el pueblo. Solo en Chromium local
// con el motor SVG y el libro de muestra. Los fps se publican como referencia.
// node tests/diagnostico_pueblo.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

async function medir(p, pausa) {
  return p.evaluate(async pausa => {
    const fondo = document.getElementById('montana'), plaza = document.getElementById('pu-paisaje');
    const activas = el => el.getAnimations({subtree:true}).filter(a => a.playState === 'running').length;
    fondo.toggleAttribute('data-en-pueblo', pausa);
    // Separar la recomposición de la primera imagen del coste sostenido.
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
    const capas = document.querySelectorAll('#montana, #m-laguna, #m-fauna');
    const animaciones = { fondo: [...capas].reduce((s, e) => s + activas(e), 0), plaza: activas(plaza) };
    let anterior = await new Promise(requestAnimationFrame);
    const inicio = anterior, intervalos = [];
    while (anterior - inicio < 3200) {
      const actual = await new Promise(requestAnimationFrame);
      intervalos.push(actual - anterior);
      anterior = actual;
    }
    intervalos.sort((a, b) => a - b);
    return {
      ...animaciones, pausa,
      fps: Number((1000 * intervalos.length / (anterior - inicio)).toFixed(1)),
      p90ms: Math.round(intervalos[Math.ceil(.9 * intervalos.length) - 1])
    };
  }, pausa);
}

const b = await chromium.launch(), s = await servidor('portafolio');
try {
  for (const [width, height, escala, hora] of [[430,873,3,21.5], [1440,966,1,17.5], [1440,966,3,21.5]]) {
    const {p, abrir, cerrar} = await pagina(b, s.url, {
      width, height, escala, hora, dia:'2026-12-13', muestra:true, efectos:'todos', tema:'oscuro'
    });
    try {
      p.setDefaultTimeout(45000);
      await abrir('/?motor=svg');
      await p.click('#m-pueblo');
      assert.ok(await p.locator('#montana').evaluate(e => e.hasAttribute('data-en-pueblo')));
      // Terminar las entradas breves antes de comparar los mismos gestos.
      await p.locator('#pu-paisaje').evaluate(e => Promise.allSettled(e.getAnimations({subtree:true})
        .filter(a => a.playState === 'running' && Number.isFinite(a.effect.getTiming().iterations))
        .map(a => a.finished)));
      // La primera y la última muestra usan la pausa de la app.
      for (const pausa of [true, false, false, true]) {
        const r = await medir(p, pausa);
        console.log(`${width}×${height} a ×${escala}`, JSON.stringify(r));
        assert.ok(r.plaza > 0 && (pausa ? r.fondo === 0 : r.fondo > 0));
      }
      await p.keyboard.press('Escape');
      await p.waitForSelector('#montana[data-en-pueblo]', {state:'detached'});
    } finally { await cerrar(); }
  }
} finally { await b.close(); s.parar(); }
