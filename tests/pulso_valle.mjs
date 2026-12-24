// 216 · La locomotora se prepara al visitar Gráficos. El cálculo nunca escribe ni consulta el libro.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,hora,tema] of [[390,12,'oscuro'],[320,18,'claro'],[1440,21,'oscuro'],[760,7,'claro']]){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:1024,hora,muestra:true,tema,lector:width===320,
      config:width===320?{letra:'muy-grande'}:{}});
    try{
      p.setDefaultTimeout(40000);
      if(width===320)await p.emulateMedia({reducedMotion:'reduce'});
      await abrir();
      assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('arte-red.js'))),false);
      await p.click('#pestanas [data-pestana=graficos]');
      await p.click('#pu-red'); // 503 · la red se abre desde su puerta
      await p.waitForSelector('#red-v:visible');
      assert.equal(await p.locator('#red-calculo').count(),1);
      const tarjeta=p.locator('#red');
      await tarjeta.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForSelector('#red-motor .re-conductor');
      await p.waitForSelector('#red[data-anden]');
      const foto=async nombre=>{
        if(process.env.CAPTURAS)await tarjeta.screenshot({path:process.env.CAPTURAS+'/pulso-'+nombre+'-'+width+'.png'});
      };
      await foto('vista');
      if (width===390) {
        const sol=tarjeta.locator('#red-sierra .re-sol');
        const luna=tarjeta.locator('#red-sierra .re-luna');
        // 464 · El puente, el tren y los que esperan son fotos: con cada luz, la suya.
        const fotos=()=>tarjeta.evaluate(e=>[['.red-tren','::before'],['.red-tren','::after'],['.re-maquina'],['.red-carro.ultimo'],['.red-cubo-p','::after']]
          .map(([s,q])=>getComputedStyle(e.querySelector(s),q).backgroundImage.match(/foto-([a-z-]+)\.webp/)?.[1]));
        assert.ok(await sol.isVisible());
        assert.deepEqual(await fotos(),['via-dia','via-dia-baranda','tren-loco-dia','tren-bronce-dia','tren-llena-dia']);
        const cambiarHora=h=>p.evaluate(h=>window.libroCielo.fijarHora(h),h);
        await cambiarHora(21);
        await p.waitForSelector('#red[data-luz="noche"] #re-fase .astro',{state:'attached',timeout:4000});
        assert.ok(await luna.isVisible() && !await sol.isVisible());
        assert.deepEqual(await fotos(),['via-noche','via-noche-baranda','tren-loco-noche','tren-bronce-noche','tren-llena-noche']);
        const fase=await tarjeta.evaluate(async el=>{
          const {luna}=await import(document.querySelector('link[href^="/montana.js"]').href);
          const g=document.createElementNS('http://www.w3.org/2000/svg','g');
          g.innerHTML=luna(0,0,19,window.libroCielo.faseLunar());
          return g.querySelector('.astro').getAttribute('d')===el.querySelector('#re-fase .astro').getAttribute('d');
        });
        assert.ok(fase,'el andén usa la misma fase que la montaña');
        await foto('noche');
        // Reanudar al día siguiente en la misma media hora no cambia data-media-hora.
        const cambiaDia=await p.evaluate(async()=>{
          const {S}=await import(document.querySelector('link[href^="/estado.js"]').href);
          const fiestas=S.red.hoy;
          S.red.hoy=[];
          const C=window.libroCielo, d=C.dia();
          const fase=()=>document.getElementById('re-fase').dataset.fase;
          const hoy=fase();
          localStorage.setItem('libro.dia','2026-03-11');
          C.fijarHora(21);
          const manana=fase();
          localStorage.setItem('libro.dia',d);
          C.fijarHora(21);
          S.red.hoy=fiestas;
          return hoy!==manana && fase()===hoy;
        });
        assert.ok(cambiaDia,'la luna se actualiza al volver a la misma hora otro día');
        await cambiarHora(16.5);
        await p.waitForSelector('#red[data-luz="ocre"] #red-sierra .re-sol');
        assert.ok(!await luna.isVisible());
        assert.equal((await fotos())[0],'via-tarde');
        await cambiarHora(null);
        await p.waitForSelector('#red[data-luz="dia"] #red-sierra .re-sol');
      }

      const medir=async()=>{
        const r=await tarjeta.evaluate(e=>{
          const rect=s=>e.querySelector(s).getBoundingClientRect();
          return {alto:e.offsetHeight,fuera:e.scrollWidth>e.clientWidth+1 || innerWidth+1<document.documentElement.scrollWidth,
            tapa:rect('#red-v').right>rect('.re-conductor').left && rect('#red-v').bottom>rect('.re-conductor').top};
        });
        assert.ok(!r.fuera && !r.tapa,JSON.stringify(r));
        return r.alto;
      };
      const alto=await medir();
      const astro=tarjeta.locator('#red-sierra :is(.re-sol,.re-luna):visible circle').first();
      await astro.waitFor();
      const disco=await astro.boundingBox();
      assert.ok(Math.abs(disco.width-disco.height)<.6,'El astro conserva su diámetro con cualquier alto de la tarjeta');
      // 464 · El tren: un vagón por bloque de la última hora, con la altura que dio el nodo; el último, en bronce y a la vista. Los que no
      // caben se guardan del lado de la locomotora, nunca del otro. Ningún vagón se sale del puente ni se encima con otro.
      const tren=await p.locator('.red-tren').evaluate(e=>{
        const via=e.getBoundingClientRect(), carros=[...e.querySelectorAll('.red-carro')].filter(c=>c.offsetWidth), cajas=carros.map(c=>c.getBoundingClientRect());
        const placas=carros.map(c=>c.firstChild).map(b=>[b.scrollWidth<=b.clientWidth+1,b.textContent]);
        return {n:carros.length,placas,ultimo:carros.at(-1).classList.contains('ultimo'),bronces:e.querySelectorAll('.ultimo').length,
          dentro:cajas.every(r=>r.right-r.width*.08<=via.right+1 && r.left>=via.left),
          seguidos:cajas.every((r,i)=>!i || Math.abs(r.left-cajas[i-1].left-r.width*4.9/6)<1),
          riel:new Set(cajas.map(r=>Math.round(r.bottom))).size};
      });
      assert.ok(tren.n>=3 && tren.ultimo && tren.bronces===1 && tren.dentro && tren.seguidos && tren.riel===1,JSON.stringify(tren));
      assert.deepEqual(tren.placas,Array.from({length:tren.n},(_,i)=>[true,(978410-tren.n+i).toLocaleString('en-US')]));
      const puentes=p.locator('#red-hora');
      assert.equal(await puentes.locator('.re-puente').count(),1);
      assert.equal(await puentes.locator('use').count(),8);
      assert.equal(await puentes.locator('.rh-ultimo').count(),1);
      assert.ok(await puentes.locator('.re-grupo').count()<8);
      const puente=p.locator('#red-ultima summary');
      await puente.press('Enter');
      const horas=p.locator('#red-times time');
      assert.equal(await horas.count(),8);
      assert.match(await horas.first().innerText(),/^\d\d:\d\d:\d\d$/);
      await puente.press('Enter');
      // El tren entero, con su puente, ocupa algo más que la locomotora de antes: la tarjeta sigue cabiendo en una pantalla de 844.
      if(width===390)assert.ok(alto<830,alto);
      if(width===320)assert.equal(await p.locator('.re-conductor').evaluate(e=>e.getAnimations({subtree:true}).length),0);
      await p.locator('#red-calculo summary').press('Enter');
      const tam=p.locator('#red-vb'),importe=p.locator('#red-total');
      await tam.fill('140');
      assert.match(await importe.innerText(),/280.*140.*140/s);
      await foto('coste');
      await medir();
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=>(await axe.run('#red',{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])),[]);
      if(width===390){
        const cambiar=async estado=>p.evaluate(async estado=>{
          const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
          const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
          S.red={...S.red,...estado};S.redRecibida=Date.now();
          pintarRed();
        },estado);
        for(const valor of ['0','12.3','1000001']){
          await tam.fill(valor);assert.equal(await tam.getAttribute('aria-invalid'),'true');
          assert.doesNotMatch(await importe.innerText(),/280/);
        }
        await tam.fill('100');
        await cambiar({estado:'cargando',comisiones:{pronto:124.1,media:2.1,hora:1.1},
          cola:{total:56,bloques:[1,1,1,.6].map((lleno,i)=>({lleno,mediana:105.4-i,tx:2356}))}});
        assert.equal(await p.innerText('#red-estado'),'poniéndose al día');
        assert.match(await importe.innerText(),/12,410.*210.*110/s);
        assert.equal(await p.evaluate(()=>document.activeElement.id),'red-vb');
        assert.equal(await p.locator('#red-cubos li').count(),4);
        await medir();await foto('cola');
        await cambiar({estado:'al-dia',bloque:{altura:1000000,ts:null},hora:[],cola:{total:0,bloques:[]}});
        assert.equal(await puentes.locator('use').count(),0);
        assert.equal(await horas.count(),0);
        assert.ok(await p.isHidden('#red-cubos'));
        assert.ok(await p.isHidden('#red-t'));
        assert.equal(await p.innerText('#red-v'),'1,000,000');
        assert.ok(await p.locator('#red').evaluate(el=>el.classList.contains('llega')));
        // El tren se va, vuelve y lo trae: sin horas en los datos, un solo vagón con la altura del último.
        await p.waitForFunction(()=>document.querySelectorAll('.red-carro').length===1 &&
          !document.getElementById('red-convoy').getAnimations({subtree:true}).some(a=>!a.animationName),null,{timeout:20000});
        assert.equal(await p.locator('.red-carro.ultimo').textContent(),'1,000,000');
        await medir();
        await cambiar({comisiones:null,cola:{total:1,bloques:[{lleno:.5,mediana:1,tx:19}]}});
        assert.ok(await p.isVisible('#red-cola'));
        assert.ok(await p.isHidden('#red-calculo'));
        await cambiar({estado:'sin-conexion',edad:360});
        assert.ok(await tarjeta.isHidden());
        assert.match(await p.innerText('#red-vacia'),/Sin conexión/);
        await cambiar({configurado:false});
        assert.ok(await p.isHidden('#red-vacia'));
      }
      await p.click('#pestanas [data-pestana=resumen]');
      await p.waitForFunction(()=>!document.querySelector('#red').hasAttribute('data-anden'));
      if(width===1440){
        await p.evaluate(()=>window.libroCielo.fijarHora(12));
        assert.equal(await tarjeta.getAttribute('data-luz'),'noche','no redibujar la estación oculta');
        await p.click('#pestanas [data-pestana=graficos]');
        await p.waitForSelector('#red[data-luz="dia"] #red-sierra .re-sol');
        assert.ok(await p.isHidden('#red-sierra .re-luna'));
      }
      console.log('OK · Pulso',width,alto);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
