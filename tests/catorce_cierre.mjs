import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(), dia='2026-12-14';
const s=await servidor('portafolio');
try {
  for (const width of [390,1280,320]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,muestra:true,dia,hora:15,tema:width===390?'oscuro':'claro'});
    await p.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
    if(width===1280)await p.route('**/api/traslados',ruta=>ruta.fulfill({json:[
      {id:351,fecha:'2026-12-11',sentido:'a_wallet',wallet_id:null,sats:1},
    ]}));
    await abrir();
    const cierre=p.locator('#balance-mes');
    await p.evaluate(()=>document.getElementById('tramo').scrollIntoView());
    await cierre.waitFor();
    await cierre.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'})); // 502 · va dentro de «Esta semana», más abajo
    await p.waitForFunction(()=>document.querySelector('#bm-valor')?.textContent.includes('$'));
    assert.match(await cierre.innerText(),/Diciembre 2026/);
    // La cifra del mes llega al acercar la tarjeta. El Diario no debe
    // cambiar de sitio cuando aparece el importe o falta el precio.
    const medidas = await cierre.evaluate(el => {
      const valor = el.querySelector('#bm-valor'), inicial = valor.textContent;
      const raiz = document.documentElement, letra = raiz.dataset.letra;
      const medir = () => ['', '…', 'Sin precio', '+$17.33', '−$19,999,987.32', inicial].map(cifra => {
        valor.textContent = cifra;
        return el.getBoundingClientRect().height;
      });
      const normal = medir();
      raiz.dataset.letra = 'muy-grande';
      const grande = medir();
      if (letra == null) delete raiz.dataset.letra;
      else raiz.dataset.letra = letra;
      return [normal, grande];
    });
    for (const altos of medidas) {
      assert.ok(Math.max(...altos) - Math.min(...altos) < 1, `${width} px · alturas del cierre ${altos}`);
    }
    const portada=p.locator('#bm-abrir');
    assert.ok((await cierre.boundingBox()).height<=125,'el cierre ocupa un renglón de la página antes de entrar');
    assert.ok(await p.locator('#bm-calendario').isVisible(),'se puede entrar directo al calendario');
    assert.ok(await p.locator('#bm-cuentas').isHidden());
    assert.ok(await p.locator('#bm-sello svg').isVisible());
    assert.equal(await p.locator('#bm-cuentas :is(svg,.pz,.re-objeto)').count(),0,'el mes plegado no fabrica el desglose');
    await portada.press('Enter');
    assert.equal(await portada.getAttribute('aria-expanded'),'true');
    assert.ok(await p.locator('#bm-cuentas').isVisible());
    const reparto = await cierre.evaluate(el => {
      const centavos = texto => Math.round(100 * Number(texto.replace('−','-').replaceAll(',','').replace('$','')));
      const valores = Array.from(el.querySelectorAll('#bm-cuentas dd'), dd => {
        const rect = dd.querySelector('.bm-eje rect');
        return [centavos(dd.textContent), Number(rect.getAttribute('x')), Number(rect.getAttribute('width'))];
      });
      return {total:centavos(el.querySelector('#bm-valor').textContent), valores};
    });
    assert.equal(reparto.valores.length,4);
    assert.equal(reparto.valores.reduce((s,[n])=>s+n,0),reparto.total,'las cuatro partes conservan los centavos');
    const mayor = Math.max(1,...reparto.valores.map(([n])=>Math.abs(n)));
    for (const [valor,x,largo] of reparto.valores) {
      assert.ok(Math.abs(largo - 50 * Math.abs(valor) / mayor)<1e-6);
      assert.ok(Math.abs(x + (valor<0 ? largo : 0) - 50)<1e-6,'las barras parten del mismo cero');
    }
    assert.equal(await p.getAttribute('#bm-despues','aria-disabled'),'true');
    await p.click('#bm-antes');
    await p.waitForFunction(()=>document.getElementById('bm-titulo').textContent==='Noviembre 2026');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-antes');
    assert.match(await cierre.innerText(),/Precio/);
    assert.match(await cierre.innerText(),/Aportes/);
    assert.match(await cierre.innerText(),/Salidas/);
    await p.evaluate(()=>window.scrollBy({top:document.getElementById('balance-mes').getBoundingClientRect().top-(innerWidth>980?138:62),behavior:'instant'}));
    assert.ok(await cierre.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await foto('288-'+width);
    await p.click('#bm-despues');
    await portada.press('Space');
    assert.equal(await portada.getAttribute('aria-expanded'),'false');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-abrir');
    assert.ok(await p.locator('#bm-cuentas').isHidden());
    if(width===390){
      await p.click('#t-recibo');
      await p.waitForSelector('#cp-ref-est:not(:empty)');
      assert.match(await p.innerText('#cp-referencia'),/sats/);
      assert.match(await p.textContent('#cp-referencia'),/comisión/i);
      await foto('289-'+width);
      await p.click('#cp-cerrar');
      await p.click('#bm-calendario');
      assert.equal(await p.inputValue('#ob-inicio'),'2026-12-01');
      assert.equal(await p.inputValue('#ob-fin'),dia);
      assert.ok(await p.locator('#ob-actividad').isVisible());
      await p.click('#ob-dias [data-fecha="2026-12-01"]');
      assert.match(await p.innerText('#ob-dia'),/Adviento|Navidad|Encendido/i);
      await p.keyboard.press('ArrowRight');
      assert.equal(await p.getAttribute('#ob-dias button:focus','data-fecha'),'2026-12-02');
      await p.click('#ob-menu [data-ob="informe"]');
      assert.match(await p.innerText('#ob-balance'),/Precio/);
      await p.click('#ob-cerrar');
      assert.equal(await p.evaluate(()=>document.activeElement.id),'bm-calendario');
    }
    if(width===1280){
      assert.equal(await p.innerText('#ub-pct'),'<1%');
      assert.equal(await p.innerText('#ub-w'),'1 sat · <1%');
      assert.match(await p.getAttribute('#ub-dona','aria-label'),/menos del 1% .* más del 99%/);
      await p.click('#pestanas [data-pestana="graficos"]');
      await p.click('#ob-abrir');
      assert.equal(await p.locator('#ob-reparto strong').first().innerText(),'1 sat');
      const partes=await p.locator('#ob-reparto progress').evaluateAll(barras=>
        barras.map(b=>[b.getAttribute('aria-valuetext'),b.parentElement.innerText.trim()]));
      assert.deepEqual(partes,[['menos del 1%','<1%'],['más del 99%','>99%']]);
      assert.ok(await p.evaluate(()=>{
        const [curva,movs,cambio,custodia]=['ob-tendencia','ob-totales','ob-cuentas','ob-reparto']
          .map(id=>document.getElementById(id).getBoundingClientRect());
        return curva.right<=movs.left && cambio.right<=custodia.left
          && Math.max(curva.bottom,movs.bottom)<=Math.min(cambio.top,custodia.top);
      }),'351 · dos columnas y ningún cruce entre las cuatro secciones');
      await p.click('#ob-cerrar');
    }
    await cerrar();
    console.log('286, 288, 289 y 291 · cierre y observatorio',width);
  }
  const sinPrecio=await pagina(b,s.url,{width:390,muestra:true,dia,hora:15,tema:'oscuro'});
  const q=sinPrecio.p;
  try {
    await q.clock.setFixedTime(new Date(dia+'T18:00:00Z'));
    await q.route('**/api/historico?*',r=>r.fulfill({json:{precios:[],desactualizado:true}}));
    await sinPrecio.abrir();
    await q.locator('#bm-abrir').press('Enter');
    await q.waitForFunction(()=>document.getElementById('bm-valor').textContent==='Sin precio');
    assert.match(await q.innerText('#bm-cuentas .bm-huecos'),/Falta precio/);
    assert.match(await q.innerText('#bm-cuentas dl > div:last-child dd'),/Sin precio/);
    assert.equal(await q.locator('#bm-cuentas dl > div:last-child .bm-eje').count(),0);
    assert.equal(await q.locator('#bm-cuentas .bm-eje').count(),3);
    console.log('424 · Una cotización ausente no vale cero ni queda cargando');
  } finally { await sinPrecio.cerrar(); }
}finally{s.parar();await b.close();}
