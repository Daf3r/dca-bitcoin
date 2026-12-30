// 228 · La cola y la tarifa provienen de datos distintos del nodo. Elegir
// un vagón nunca cambia el tamaño de ejemplo, la tarifa ni los movimientos.
import assert from 'node:assert/strict';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

// 355 · En «Todo junto» los movimientos quedan debajo de la tarjeta del
// nodo. Dejar llegar sus datos y luego el SVG con «Mes» ya bajo el dedo.
async function mantenerMes(b,s,width) {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===320?640:873,muestra:true,lector:width===320,
    config:{pestanas:'todo',...(width===320?{letra:'muy-grande',contraste:'alto'}:{})}});
  p.setDefaultTimeout(45000);
  const datos=Promise.withResolvers(),arte=Promise.withResolvers();
  try{
    await p.route('**/api/red',async r=>{await datos.promise;await r.continue();});
    await p.route(/\/arte-red\.js\?v=/,async r=>{await arte.promise;await r.continue();});
    await abrir();
    await p.waitForSelector('#spd:visible');
    // 503 · Con la puerta de la red abierta antes de que lleguen sus datos.
    await p.evaluate(()=>document.getElementById('pu-red').click());
    const mes=p.locator('#l-mes');
    const medir=()=>mes.evaluate(e=>{
      const r=e.getBoundingClientRect(),d=document.getElementById('red');
      return {
        y:Math.round(r.y),alto:d.offsetHeight,foco:e===document.activeElement,
        toque:e===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
      };
    });
    await mes.evaluate(e=>{
      e.focus({preventScroll:true});
      e.scrollIntoView({block:'center',behavior:'instant'});
    });
    const antes=await medir();
    assert.ok(antes.foco&&antes.toque&&!antes.alto,JSON.stringify(antes));
    datos.resolve();
    await p.waitForSelector('#red-muelle:visible');
    const base=await medir();
    arte.resolve();
    await p.waitForSelector('#red-motor .re-conductor',{state:'attached'});
    const cargado=await medir();
    const cambiar=estado=>p.evaluate(async valor=>{
      const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
      const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
      Object.assign(S.red,{estado:valor,edad:valor==='sin-conexion'?600:1});
      pintarRed();
      // La luna llega aparte. El tren ya debe dejar el control en su sitio en este mismo turno.
      return Math.round(document.getElementById('l-mes').getBoundingClientRect().y);
    },estado);
    const alSalir=await cambiar('sin-conexion');
    const sinRed=await medir();
    const alVolver=await cambiar('al-dia');
    const vuelta=await medir();
    assert.ok([alSalir,alVolver].every(y=>Math.abs(antes.y-y)<=1),JSON.stringify({width,antes,alSalir,alVolver}));
    assert.ok(base.alto>0 && base.alto===cargado.alto && !sinRed.alto && vuelta.alto>0);
    for(const paso of [base,cargado,sinRed,vuelta]){
      assert.ok(paso.toque && paso.foco && Math.abs(antes.y-paso.y)<=1,JSON.stringify({width,antes,paso}));
    }
    // Sin foco también se mantiene la fila que se está leyendo.
    await mes.evaluate(e=>e.blur());
    const fila=p.locator('#lista [data-clave]').nth(2);
    await fila.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    const posicion=()=>fila.evaluate(e=>e.getBoundingClientRect().top);
    const y=await posicion();
    for(const estado of ['sin-conexion','al-dia']){
      await cambiar(estado);
      assert.ok(Math.abs(y-await posicion())<=1,'La misma fila al cambiar la conexión');
    }
    console.log('OK · El mes, el tren y la lista',width);
  }finally{datos.resolve();arte.resolve();await cerrar();}
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for (const width of [390,1440,320,768,1920]) {
    const {p,abrir,cerrar}=await pagina(b,s.url,{
      width,height:1340,tema:[1440,320].includes(width)?'claro':'oscuro',
      dia:'2026-12-12',hora:width===390?18:width===1440?10:22,muestra:true,
      lector:width===320||width===768,efectos:width===320?'ninguno':'todos',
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
      const com=p.locator('#red-com'),tam=p.locator('#red-vb'),total=p.locator('#red-total');
      const vagones=p.locator('#red-cubos input[type=radio]'),totalCola=p.locator('#red-cola-n');
      const foto=async nombre=>{
        // Los vagones son fotos: el lleno, recortado a lo que ocupa cada uno. Van a tope, sobre el mismo riel y detrás de la baranda.
        assert.ok(await com.evaluate(e=>{
          const muelle=e.querySelector('#red-muelle'),via=e.querySelector('#red-carga').getBoundingClientRect(),pilas=[...muelle.querySelectorAll('.red-cubo-p')];
          const baranda=getComputedStyle(muelle,'::after'),cajas=pilas.map(c=>c.getBoundingClientRect());
          return via.top+parseFloat(baranda.top)+parseFloat(baranda.height)-via.bottom<1 && Number(baranda.zIndex)>Number(getComputedStyle(pilas[0]).zIndex) &&
            cajas.every((r,i)=>r.bottom<via.bottom && r.bottom>via.bottom-r.height*.15 && (!i || Math.abs(r.left-cajas[i-1].left-r.width*4.9/6)<1)) &&
            pilas.every(c=>{
              const [tope]=getComputedStyle(c,'::after').clipPath.match(/[\d.]+(?=%)/g).map(Number);
              return Math.abs(66.4-41.8*Number(c.style.getPropertyValue('--lleno'))-tope)<.1;
            });
        }),nombre+' · sobre el riel y nivel de carga');
        assert.ok(await com.evaluate(e=>[...e.querySelectorAll('.red-cubos small')].every(n=>
          n.offsetHeight<parseFloat(getComputedStyle(n).lineHeight)*2 && n.scrollWidth<=n.offsetWidth+1
        )),nombre+' · mediana en una línea');
        assert.ok(await com.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1),nombre);
        if(process.env.CAPTURAS)await com.screenshot({path:process.env.CAPTURAS+'/carga-'+nombre+'-'+width+'.png'});
      };
      const cambiar=estado=>p.evaluate(async info=>{
        const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
        const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
        S.red={...S.red,...info};S.redRecibida=Date.now();pintarRed();
      },estado);
      await com.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await foto('inicio');
      assert.equal(await vagones.count(),3);
      assert.equal(await com.locator('.red-cubo-p').count(),3,'los vagones no esperan al módulo de arte');
      assert.equal(await totalCola.textContent(),'3 bloques en espera');
      assert.ok(await vagones.first().isChecked());
      assert.ok(await p.locator('#red').evaluate(e=>{
        const ids=[...e.querySelectorAll('[id]')].map(n=>n.id);
        return ids.length===new Set(ids).size;
      }));
      assert.match(await vagones.first().getAttribute('aria-label'),/3,120 transacciones.*2\.4 sat\/vB/);
      assert.ok(await vagones.evaluateAll(a=>a.every(v=>v.offsetWidth>=44&&v.offsetHeight>=44)));
      if (width===390 || width===1440) {
        await p.evaluate(axe.source);
        // El primer fotograma duraba demasiado poco para una auditoría
        // después del clic. Congelarlo también en la variante clara.
        const prueba=await p.evaluate(async()=>{
          const muelle=document.querySelector('#red-muelle');
          const radios=muelle.querySelectorAll('input');
          radios[1].click();
          const anim=muelle.getAnimations({subtree:true}).find(a=>a.animationName==='re-engancha');
          if(anim){anim.pause();anim.currentTime=0;}
          const {violations}=await axe.run('#red-muelle',{runOnly:{type:'rule',values:['color-contrast']}});
          const opacidad=getComputedStyle(radios[1].parentElement.querySelector('small')).opacity;
          anim?.finish();
          radios[0].click();
          return {animado:!!anim,opacidad,errores:violations.flatMap(v=>v.nodes.map(n=>n.failureSummary))};
        });
        assert.deepEqual(prueba,{animado:true,opacidad:'1',errores:[]});
      }
      await vagones.first().press('ArrowRight');
      assert.ok(await vagones.nth(1).isChecked());
      await vagones.nth(1).press('ArrowRight');
      assert.ok(await vagones.last().isChecked());
      assert.match(await p.innerText('#red-cola-t'),/41 %/);
      assert.match(await vagones.last().getAttribute('aria-label'),/41 %.*1 sat\/vB/);
      await cambiar({});
      assert.ok(await vagones.last().evaluate(e=>e===document.activeElement));
      if(width<500)await vagones.first().tap();
      else await vagones.first().click();
      assert.ok(await vagones.first().isChecked());
      await p.locator('#red-calculo > summary').press('Enter');
      const ejemplos=com.locator('#red-pesos button');
      await ejemplos.first().waitFor();
      assert.equal(await ejemplos.count(),3);
      assert.ok(await ejemplos.evaluateAll(a=>a.every(v=>v.offsetWidth>=44&&v.offsetHeight>=44)));
      const ejemplo=com.locator('#red-pesos [data-vb="140"]');
      await ejemplo.press('Enter');
      assert.equal(await tam.inputValue(),'140');
      assert.deepEqual(await total.locator('b').allInnerTexts(),['280 sats','140 sats','140 sats']);
      assert.equal(await ejemplo.getAttribute('aria-pressed'),'true');
      await vagones.last().click();
      assert.equal(await tam.inputValue(),'140');
      assert.equal(await total.locator('b').first().innerText(),'280 sats');
      await foto('comparar');
      if(width===390||width===320) {
        if(width===320)await p.evaluate(axe.source);
        assert.deepEqual(await p.evaluate(async()=> (await axe.run('#red-com',{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
      }
      const cola={total:56,bloques:[1,.76,.6,.12].map((lleno,i)=>({lleno,mediana:105.4-i,tx:2356}))};
      await cambiar({cola,comisiones:{pronto:124.1,media:2.1,hora:1.1}});
      assert.ok(await vagones.nth(2).evaluate(e=>e===document.activeElement&&e.checked));
      assert.equal(await vagones.count(),4);
      assert.equal(await totalCola.textContent(),'56 bloques en espera');
      assert.match(await p.innerText('#red-cola-t'),/60 %/);
      await tam.fill('100');
      assert.equal(await ejemplo.getAttribute('aria-pressed'),'false');
      assert.deepEqual(await total.locator('b').allInnerTexts(),['12,410 sats','210 sats','110 sats']);
      assert.ok(Math.abs(await com.locator('#red-c2 + i').evaluate(n=>Number(n.style.getPropertyValue('--f')))-1.1/124.1)<.000001);
      await foto('cuatro');
      if(width===320||width===390){
        const max={lleno:1,mediana:100000,tx:1000000};
        await cambiar({cola:{total:10003,bloques:[max,max,max,max]},comisiones:{pronto:100000,media:1024.1,hora:.1}});
        await tam.fill('1000000');
        assert.equal(await total.locator('b').first().innerText(),'100,000,000,000 sats');
        await foto('tope');
        await cambiar({cola:{total:4,bloques:Array(4).fill({...max,mediana:99999.9})}});
        await foto('exacto');
        await tam.fill('1');
        assert.equal(await total.locator('b').last().innerText(),'1 sat');
        await vagones.last().focus();
        await cambiar({cola:{total:1,bloques:[{lleno:.01,mediana:.1,tx:1}]}});
        assert.ok(await vagones.first().evaluate(e=>e===document.activeElement&&e.checked));
        assert.equal(await totalCola.textContent(),'1 bloque en espera');
        assert.match(await p.innerText('#red-cola-t'),/1 transacción\b/);
        await foto('solo');
        await cambiar({cola:{total:0,bloques:[]}});
        assert.equal(await vagones.count(),0);
        assert.ok(await p.evaluate(()=>document.activeElement.matches('#red-calculo > summary')));
        assert.doesNotMatch(await p.innerText('#red-cola'),/1 transacción/);
        await tam.focus();
        await cambiar({comisiones:null,cola});
        assert.ok(await p.evaluate(()=>document.activeElement.matches('#red-cubos input:checked')));
        await cambiar({cola:null});
        assert.ok(await com.isHidden());
        assert.ok(await p.evaluate(()=>document.activeElement.id==='red'));
      }
      console.log('OK · Carga',width);
    }finally{await cerrar();}
  }
  for (const ancho of [430,320]) await mantenerMes(b,s,ancho);
}finally{await b.close();s.parar();}
