import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const s=await servidor('portafolio'), b=await chromium.launch();
try {
  for(const [width,height,efectos] of [[390,844,'todos'],[1360,900,'ninguno']]) {
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,efectos,tema:'oscuro',muestra:true,dia:'2026-12-15',hora:8.25});
    await abrir();
    p.setDefaultTimeout(18000);
    // (522) El equipo se abre tocando a «Tú» en la orilla.
    await p.locator('#m-parada').evaluate(b=>b.click());
    await p.locator('.or-tu').click();
    const anterior=await p.getAttribute('#m-yo .oso-tu','data-traje');
    await p.click('#eq-prendas');
    await p.waitForSelector('#d-lente[data-plan=armario]');
    await p.click('#lv-prendas [data-ropa=lluvia]');
    assert.equal(await p.locator('#lv-papel [data-prenda="lluvia"]').count(),1);
    assert.equal(await p.locator('html[data-abrigo]').count(),0,'aún solo se prueba');
    await foto('280-equipo-'+width);
    await p.click('#lv-usar');
    await p.waitForSelector('html[data-abrigo=lluvia]',{state:'attached'});
    assert.equal(await p.getAttribute('#m-yo .oso-tu','data-traje'),anterior);
    await p.click('#lv-prendas [data-ropa=auto]');
    await p.click('#lv-usar');
    assert.equal(await p.locator('html[data-abrigo]').count(),0);
    await p.click('#lv-regreso');
    await p.click('#lv-planes [data-plan=familia]');
    await p.waitForSelector('#lv-papel [data-oso=guia]');
    assert.equal(await p.locator('#lv-papel [data-oso]').count(),4);
    assert.equal(await p.getAttribute('#lv-actividades [aria-pressed=true]','data-juego'),'pesca');
    for(const id of ['guia','grande','chico','mameluco']){
      await p.click(`#lv-papel [data-oso=${id}] .lv-cara`);
      assert.equal(await p.getAttribute('#lv-reparto [aria-pressed=true]','data-actor'),id);
    }
    for(const id of ['futbol','chocolate','siesta','mapa','nieve','comal','paseo']){
      await p.click(`#lv-actividades [data-juego=${id}]`);
      assert.equal(await p.locator('#lv-papel [data-oso]').count(),4);
      if(id==='nieve')await foto('278-nieve-'+width);
    }
    const mov=await p.locator('#lv-papel').evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName));
    assert.equal(mov.includes('lv-desaparece'),efectos==='todos');
    await p.keyboard.press('Escape');
    await p.click('#lv-planes [data-plan=cuento]');
    assert.match(await p.innerText('#lv-paso'),/2 de 7/);
    const paginas=new Set();
    for(let i=0;i<7;i++) {
      await p.click(`#lv-dias [data-cap="${i}"]`);
      paginas.add(await p.innerText('#lv-leyenda'));
    }
    assert.equal(paginas.size,7);
    await foto('279-cuento-'+width);
    await p.click('#lv-cerrar');
    await p.waitForSelector('#d-lente',{state:'detached'});
    assert.equal(await p.evaluate(()=>document.activeElement.id),'eq-prendas');
    await p.click('#eq-cerrar');
    await p.click('.or-volver');
    assert.equal(await p.locator('#m-huellas path').count(),1);
    assert.equal(await p.locator('#m-huellas path').isVisible(),efectos==='todos');
    if(efectos==='todos'){
      const estados=await p.evaluate(async()=>{
        const host=document.getElementById('montana');
        const guia=host.querySelector('#m-yo .oso-tu');
        const baston=()=>guia.querySelector('.oso-palo').getAttribute('d');
        const antes=baston(),nodos=guia.querySelectorAll('*').length;
        const ref=performance.getEntriesByType('resource').find(e=>e.name.includes('/vigias.js')).name;
        const {pasoDelGuia}=await import(ref);
        const inicio=Number(host.querySelector('#m-huellas').dataset.desde);
        pasoDelGuia(host,8,inicio+24000);
        const pausa=guia.dataset.pausa, distinto=baston()!==antes;
        pasoDelGuia(host,8,inicio+71000);
        return [pausa,distinto,antes===baston(),guia.querySelectorAll('*').length===nodos];
      });
      assert.deepEqual(estados,['mapa',true,true,true]);
    }
    await cerrar();
    console.log('275–281 · vestuario, coordinación, oficio y lectura',width,efectos);
  }
} finally {await b.close();s.parar();}
