// 227 · El calendario se calcula con el bloque del nodo aunque falle el adorno.
import assert from 'node:assert/strict';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of [390,1440,320,768,1280,1920]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{
      width,height:1250,tema:[1440,320,768].includes(width)?'claro':'oscuro',dia:'2026-12-12',
      hora:width===390?21:8,muestra:true,lector:width===320||width===768,
      efectos:width===320?'ninguno':width===1280?'esenciales':'todos',
      config:width===320?{letra:'muy-grande',contraste:'alto'}:{}
    });
    p.setDefaultTimeout(45000);
    try{
      if(width===768)await p.route(/\/arte-red\.js\?v=/,r=>r.abort());
      await abrir();
      await p.click('#pestanas [data-pestana=graficos]');
      await p.click('#pu-red'); // 503 · la red se abre desde su puerta
      await p.waitForSelector('#red-v:visible');
      if(width!==768)await p.waitForSelector('#red-motor .re-conductor',{state:'attached'});
      const calendario=p.locator('#red-ciclos'),boton=calendario.locator(':scope > summary');
      if(width<720)await boton.press('Enter');
      await p.waitForSelector('#red-lista li:visible');
      await calendario.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await p.evaluate(()=>document.fonts.ready);
      const alto=await calendario.evaluate(e=>e.offsetHeight);
      console.log(width,alto);
      if(process.env.CAPTURAS){
        const nombre=process.env.ANTES?'previo':'actual';
        await calendario.screenshot({path:process.env.CAPTURAS+'/calendario-'+nombre+'-'+width+'.png'});
      }
      if(process.env.ANTES)continue;
      assert.equal(await p.locator('#red-lista li').count(),3);
      assert.ok(await calendario.evaluate(e=>[e,...e.querySelectorAll('li,.red-emi,.red-fw,.red-anillo,.red-pct,.red-emi-v')].every(
        n=>n.scrollWidth<=n.clientWidth+1 && n.getBoundingClientRect().right<=e.getBoundingClientRect().right+1
      )));
      assert.equal(await p.locator('#red-lista .red-de.sr').count(),3);
      assert.ok(await calendario.evaluate(e=>[...e.querySelectorAll('.red-de')].every(d=>d.offsetWidth<=1&&d.offsetHeight<=1)));
      assert.match(await p.innerText('#red-fechas'),/3\.125 → 1\.5625 BTC/);
      assert.equal(await p.locator('#red-fondo .re-observatorio').count(),width===768?0:1);
      // 497 · Los tres objetos, el aro y el arco son fotos. Si el arte no llega (768), queda el trazo de siempre.
      assert.deepEqual(await p.locator('#red-lista .re-senal').evaluateAll(n=>n.map(e=>[e.dataset.objeto,/red-objetos\.webp/.test(getComputedStyle(e).backgroundImage)])),[['ajuste',true],['millon',true],['halving',true]]);
      assert.deepEqual(await p.evaluate(()=>{
        const red=document.getElementById('red'),igual=(copia,de)=>['stroke-dasharray','stroke-dashoffset'].every(k=>red.querySelector('[data-copia='+copia+']')?.getAttribute(k)===red.querySelector(de).getAttribute(k));
        return [red.hasAttribute('data-fotos'),getComputedStyle(red.querySelector('.ra-va')).visibility,igual('va','.rr-va')&&igual('eras','.ra-va')&&igual('era','.ra-era')];
      }),width===768?[false,'visible',false]:[true,'hidden',true]);
      assert.ok(await calendario.evaluate(e=>[...e.querySelectorAll('.red-anillo')].every(n=>{
        const valor=Number.parseFloat(n.querySelector('.ran-va').getAttribute('stroke-dasharray'));
        return Math.abs(parseInt(n.querySelector('.red-pct').textContent,10)-valor)<=1;
      })));
      const cargar=async info=>p.evaluate(async info=>{
        const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
        const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
        S.red={...S.red,...info};S.redRecibida=Date.now();pintarRed();
      },info);
      const vida=()=>p.locator('#red-fondo').evaluate(g=>g.getAnimations({subtree:true}).length);
      if(width===320||width===1280)assert.equal(await vida(),0);
      if(width===390){
        await p.waitForFunction(()=>document.querySelector('#red-fondo').getAnimations({subtree:true}).length===2);
        await p.emulateMedia({reducedMotion:'reduce'});
        assert.equal(await vida(),0);
        await p.emulateMedia({reducedMotion:'no-preference'});
        // El nodo redondea a cuatro decimales. Un tramo de 1 aún puede ser futuro.
        await cargar({millon:{altura:1000000,tramo:1,faltan:1},bloque:{altura:999999,ts:null}});
        const millon=p.locator('#red-lista [data-hito=millon]');
        assert.equal(await millon.locator('.red-pct').innerText(),'99 %');
        assert.match(await millon.innerText(),/falta 1 bloque/);
        assert.ok(parseFloat(await millon.locator('.ran-va').getAttribute('stroke-dasharray'))<100);
        await millon.evaluate(n=>n.dataset.marca='si');
        await cargar({});
        assert.equal(await millon.getAttribute('data-marca'),'si','conservar el contenido si el dato se repite');
      }
      assert.equal(await p.locator('#red-historial tr').count(),0);
      const era=p.locator('#red-eras > summary');
      await era.press('Enter');
      await p.waitForSelector('#red-historial tr:visible');
      assert.equal(await p.locator('#red-historial tr').count(),6);
      assert.match(await p.innerText('#red-historial tr[aria-current=true]'),/840,000\s+3\.125/);
      assert.match(await p.locator('#red-historial tr').last().innerText(),/1,050,000\s+1\.5625/);
      assert.ok(await p.locator('#red-eras').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
      if(process.env.CAPTURAS)await calendario.screenshot({path:process.env.CAPTURAS+'/eras-'+width+'.png'});
      if([320,390,1440].includes(width)){
        await p.evaluate(axe.source);
        assert.deepEqual(await p.evaluate(async()=> (await axe.run('#red-ciclos',{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
      }
      if(width===390){
        const cambiar=(altura,datos)=>cargar({...datos,bloque:{altura,ts:null}});
        await era.focus();
        await cambiar(1000000,{millon:{altura:1000000,tramo:1,faltan:0}});
        assert.match(await p.innerText('#red-lista'),/llegó hoy/);
        assert.equal(await p.innerText('#red-lista [data-hito=millon] .red-pct'),'100 %');
        assert.ok(await era.evaluate(el=>el===document.activeElement));
        await cambiar(1049999,{millon:null,halving:{altura:1050000,faltan:1,tramo:.99999}});
        assert.equal(await p.locator('#red-lista li').count(),2);
        assert.match(await p.innerText('#red-lista'),/en la próxima hora/);
        assert.match(await p.innerText('#red-e-r'),/3\.125 BTC/);
        await cambiar(1050000,{ajuste:null,halving:{altura:1260000,faltan:210000,tramo:0}});
        assert.match(await p.innerText('#red-e-r'),/1\.5625 BTC/);
        assert.equal(await p.locator('#red-historial tr').count(),7);
        assert.match(await p.innerText('#red-historial tr[aria-current=true]'),/1,050,000\s+1\.5625/);
        assert.match(await p.innerText('#red-lista'),/1\.5625 → 0\.78125 BTC/);
        assert.equal(await p.locator('#red-lista li').count(),1);
        assert.equal(await p.innerText('#red-lista .red-pct'),'0 %');
        await cambiar(1050001,{halving:null});
        assert.ok(await p.isHidden('#red-fechas'));
        assert.ok(await p.isVisible('#red-e-n'));
      }
      await era.press('Enter');
      await boton.press('Enter');
      assert.ok(await p.isHidden('#red-emi'));
      assert.equal(await vida(),0);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
