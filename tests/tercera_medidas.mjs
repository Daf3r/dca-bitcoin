// 129 · El diálogo enseña las cifras ya calculadas y el motor local.
// El servidor y todas las medidas se descartan al terminar.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';
const browser = await chromium.launch(), srv = await servidor('portafolio');
try {
  for (const [width, height, tema, efectos] of [[430,873,'oscuro','todos'], [320,640,'claro','ninguno'], [1440,940,'claro','todos']]) {
    const {p, cerrar, foto} = await pagina(browser, srv.url, {
      width, height, tema, efectos, muestra:true,
      config:width === 320 ? {letra:'muy-grande', contraste:'alto'} : {},
    });
    p.setDefaultTimeout(45000);
    try {
      await p.addInitScript(bloqueado=>{
        window.copias=[];
        Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{
          if (bloqueado) throw new Error('Sin permiso');
          window.copias.push(t);
        }}});
        document.execCommand=()=>false;
      },width===320);
      await p.goto(srv.url + '/medir?motor=svg&v=ffffffffffff&texto=NO_COPIAR');
      await p.waitForSelector('#me-empezar');
      assert.ok(await p.isHidden('#me-ritmo'));
      assert.equal(await p.locator('#me-ritmo dd').count(), 0);
      const envio = p.waitForRequest(r => r.url().endsWith('/api/medidas') && r.method() === 'POST');
      await p.click('#me-empezar');
      const medida = (await envio).postDataJSON();
      await p.waitForSelector('#me-otra');
      assert.ok(!Object.hasOwn(medida,'motor'));
      assert.ok(!Object.hasOwn(medida,'pausas'));
      assert.match(await p.innerText('#me-fps-n'),/pausas? de más de 50 ms/);
      assert.ok(!Object.hasOwn(medida,'enEscena'));
      if(medida.tirones) {
        const tramos = (await p.innerText('#me-fps-n')).match(/montaña visible hubo (\d+) de (\d+)/);
        assert.equal(Number(tramos[2]),medida.tirones);
        assert.ok(Number(tramos[1]) <= medida.tirones);
      }
      assert.match(await p.innerText('#me-info-t'), /^SVG al empezar/);
      const esperado = [medida.fps_escena,medida.fps,medida.fps_peor].filter(n=>n!=null).map(n=>Math.round(n)+' fps');
      assert.deepEqual(await p.locator('#me-ritmo dd').allTextContents(), esperado);
      assert.equal(await p.innerText('#me-fps'), Math.round(Math.min(medida.fps,medida.fps_escena ?? Infinity))+' fps');
      assert.ok(await p.locator('#d-medir').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
      await foto('medida-'+width);
      await p.click('#me-info-t');
      assert.ok(await p.isVisible('#me-explica'));
      assert.deepEqual(await p.evaluate(()=>window.copias),[]);
      await p.click('#me-copiar');
      await p.waitForSelector('#me-copiado:not(:empty)');
      const informe=await p.inputValue('#me-texto');
      const revision=await p.locator('link[href^="/medir.js"]').evaluate(el=>new URL(el.href).searchParams.get('v'));
      assert.ok(informe.split('\n')[0].endsWith(' · Archivos '+revision));
      assert.doesNotMatch(informe,/ffffffffffff|NO_COPIAR/);
      const desglose = informe.match(/50 ms (\d+) · valle (\d+) · resto (\d+)/);
      assert.equal(+desglose[1],+desglose[2] + +desglose[3]);
      const mapa=(await p.locator('#me-mapa dd').allTextContents()).map(Number);
      assert.equal(mapa.length,4);
      assert.deepEqual([mapa[0]+mapa[1],mapa[2]+mapa[3]],[+desglose[2],+desglose[3]]);
      assert.ok(!Object.hasOwn(medida,'mapa'));
      assert.match(informe,/SVG al empezar · SVG al terminar/);
      for(const k of ['motorFinal','pausasValle','pausasResto','incursion','archivos','version']) assert.ok(!Object.hasOwn(medida,k));
      assert.doesNotMatch(informe,/Luna|Daf3r|sats|BTC|USD|http|Mozilla|@|\$/i);
      assert.match(informe,/Montaña .* · recorrido .* · peor medio segundo/);
      assert.equal(await p.isVisible('#me-texto'),width===320);
      assert.deepEqual(await p.evaluate(()=>window.copias),width===320?[]:[informe]);
      assert.ok(await p.locator('#d-medir').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
      await p.evaluate(axe.source);
      const errores = await p.evaluate(async () => {
        const r = await axe.run(document.querySelector('#d-medir'), {
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations'],
        });
        return r.violations.map(v=>[v.id,v.nodes.slice(0,2).map(n=>[n.target,n.failureSummary])]);
      });
      assert.deepEqual(errores, []);
      console.log(width, '· resultado, motor local y accesibilidad correctos');
    } finally { await cerrar(); }
  }
} finally { await browser.close(); srv.parar(); }
