// 229 · Del dibujo de una fecha a la plaza el día del bloque confirmado.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,hora,efectos] of [[390,17,'todos'],[1440,21,'todos'],[320,12,'ninguno'],[768,9,'esenciales']]){
    const dia=width===768?'2026-12-12':'2026-02-20';
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:1060,muestra:true,lector:width===320,tema:width===320?'claro':'oscuro',
      config:width===320?{letra:'muy-grande',contraste:'alto'}:{},hora,dia,efectos});
    try{
      p.setDefaultTimeout(40000);
      const foto=async (e,nombre)=>{
        if(process.env.CAPTURAS)await e.screenshot({path:process.env.CAPTURAS+'/fiesta-'+nombre+'-'+width+'.png'});
      };
      const ts=Date.parse(dia+'T06:00:00Z')/1000;
      const nodo=async datos=>p.evaluate(async datos=>{
        const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
        const {S}=await modulo('estado'),{pintarRed}=await modulo('red');
        S.red={...S.red,...datos};S.redRecibida=Date.now();pintarRed();
      },datos);
      const eventos=()=>p.evaluate(()=>localStorage.getItem('libro.fiestas'));
      await abrir();
      await p.waitForFunction(()=>!document.getElementById('red').hidden);
      const antes=await eventos();
      await p.click('#pestanas [data-pestana=graficos]');
      await p.click('#pu-red'); // 503
      await p.waitForSelector('#red-v:visible');
      if(width<720)await p.locator('#red-ciclos > summary').press('Enter');
      const lista=p.locator('#red-lista');
      assert.equal(await lista.locator('details').count(),3);
      assert.equal(await lista.locator('.re-postal .re-lamina').count(),0);
      assert.equal(await p.locator('#red-plaza').count(),0);
      for(const hito of ['ajuste','halving','millon']){
        const fila=lista.locator('[data-hito='+hito+']');
        const abrir=fila.locator('summary');
        await abrir.press('Enter');
        const obra=fila.locator('.re-postal');
        await obra.locator('.re-lamina').waitFor();
        await obra.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
        assert.equal(await lista.locator('details[open]').count(),1);
        assert.ok(await abrir.evaluate(e=>e===document.activeElement));
        assert.ok(await obra.evaluate(e=>e.scrollWidth<=e.clientWidth+1&&!/undefined|NaN|Luna|Ana|\$|sats/.test(e.innerHTML)));
        // 497 · Cada fecha enseña su foto de la plaza, y ningún dibujo.
        assert.deepEqual(await obra.evaluate(e=>[e.querySelectorAll('svg').length,getComputedStyle(e.querySelector('.re-lamina > i')).backgroundImage.match(/foto-red-([a-z]+)\.webp/)?.[1]]),[0,hito]);
        if(efectos==='todos')await p.waitForFunction(()=>document.querySelector('#red-lista details[open] .re-postal').getAnimations({subtree:true}).length>0);
        else if(efectos==='ninguno')assert.ok(await obra.evaluate(e=>!e.getAnimations({subtree:true}).length));
        // Con «Esenciales» se despliega una vez (260 ms) y se queda quieta: un movimiento de ambiente no terminaría nunca.
        else await p.waitForFunction(()=>!document.querySelector('#red-lista details[open] .re-postal').getAnimations({subtree:true}).length,null,{timeout:2000});
        await foto(fila,hito);
      }
      assert.equal(await eventos(),antes);
      if(width===390){
        await p.evaluate(axe.source);
        assert.deepEqual(await p.evaluate(async()=> (await axe.run('#red-ciclos',{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
      }
      if (width===768) {
        await p.setViewportSize({width:844,height:390});
        for (const nombre of ['ajuste','millon','halving','millon']) {
          const fila=lista.locator('[data-hito='+nombre+']');
          const titulo=fila.locator('summary');
          await titulo.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
          await titulo.click();
          await fila.locator('.re-postal .re-lamina').waitFor();
          await p.waitForFunction(()=> {
            const r=document.querySelector('#red-lista details[open] summary').getBoundingClientRect();
            return r.top>=document.querySelector('#minicab').getBoundingClientRect().bottom-1 &&
              r.bottom<=document.querySelector('#pestanas').getBoundingClientRect().top+1;
          },null,{timeout:5000});
        }
        await p.setViewportSize({width,height:1060});
        await lista.locator('[data-hito=millon] summary').focus();
      }
      const millon={tipo:'millon',ts,altura:1000000};
      const halving={tipo:'halving',ts,altura:1050000};
      const ok={estado:'al-dia',ahora:ts+18,bloque:{altura:1000001,ts},hoy:[millon],millon:{...millon,faltan:0,tramo:1}};
      await nodo({...ok,millon:{...ok.millon,ts:ts+30},hoy:[{...millon,ts:ts+30}]});
      assert.ok(await p.locator('#red-hoy').isHidden(),'una fecha adelantada no se anuncia');
      assert.match(await lista.locator('[data-hito=millon]').innerText(),/Alcanzado/);
      assert.doesNotMatch(await lista.locator('[data-hito=millon]').innerText(),/hoy|ayer|El Salvador/);
      await nodo(ok);
      const ficha=lista.locator('[data-hito=millon] details');
      assert.ok(await ficha.evaluate(e=>e.open&&e.contains(document.activeElement)));
      const acceso=p.locator('#red-plaza');
      assert.equal(await acceso.count(),1);
      assert.match(await ficha.innerText(),/00:00 · El Salvador/);
      await acceso.press('Enter');
      await p.waitForSelector('#d-pueblo[open] .pu-hito[data-red=millon]');
      await p.keyboard.press('Escape');
      await p.waitForSelector('#d-pueblo[open]',{state:'detached'});
      assert.ok(await acceso.evaluate(e=>e===document.activeElement));
      await ficha.locator('summary').focus();
      await nodo({millon:{...millon,ts:ts-1,faltan:0,tramo:1},hoy:[{...millon,ts:ts-1}]});
      assert.match(await ficha.innerText(), /llegó ayer/);
      assert.match(await ficha.innerText(),/23:59 · El Salvador/);
      assert.equal(await acceso.count(),0);
      assert.match(await p.innerText('#red-hoy-t'), /Ayer la red llegó/);
      assert.ok(await ficha.evaluate(e=>e.open&&e.contains(document.activeElement)));
      await nodo({millon:null,hoy:[]});
      assert.equal(await ficha.count(),0);
      assert.ok(await p.evaluate(()=>document.activeElement.matches('#red-ciclos > summary')));
      await p.click('#pestanas [data-pestana=resumen]');
      await p.click('#m-pueblo');
      const plaza=p.locator('#pu-paisaje'),luz=p.locator('#pu-luces');
      await luz.waitFor();
      await luz.focus();
      const abierto=()=>plaza.locator('.pu-hito').count();
      assert.equal(await abierto(),0);
      await nodo({...ok,estado:'sin-conexion'});
      assert.equal(await abierto(),0);
      await nodo({...ok,hoy:[{...millon,ts:ts+30}]});
      assert.equal(await abierto(),0);
      await nodo(ok);
      await plaza.locator('.pu-hito[data-red=millon]').waitFor();
      assert.ok(await luz.evaluate(e=>document.activeElement===e));
      if(width===768){
        await foto(plaza,'pan-millon');
        assert.ok(await plaza.evaluate(e=>{
          // (494) La foto del panadero lleva su sombra a la derecha: él ocupa los tres cuartos de la izquierda.
          const pan=e.querySelector('.pu-entrega').getBoundingClientRect(), cinta=e.querySelector('.pu-cartel').getBoundingClientRect();
          return pan.left+pan.width*.75<cinta.left;
        }),'la condecoración deja ver al panadero');
        await p.evaluate(()=>{
          localStorage.setItem('libro.hora','14');
          window.dispatchEvent(new Event('libro:clima'));
        });
        assert.equal(await plaza.locator('.pu-linea[data-carga=regalos]').count(),1);
        assert.equal(await abierto(),1);
      }
      assert.equal(await plaza.locator('.pu-hito .pu-f-plaza-millon').count(),1);
      await plaza.locator('.pu-hito').evaluate(n=>n.dataset.marca='igual');
      await nodo(ok);
      assert.equal(await plaza.locator('.pu-hito').getAttribute('data-marca'),'igual');
      await foto(plaza,'plaza-millon');
      // Se programa la tarjeta real con la plaza abierta. Mientras se espera
      // que cierre el diálogo, el nodo dejará de confirmar el millón.
      if (width===390) await p.evaluate(async()=>{
        const enlace=document.querySelector('link[href^="/celebracion.js"]');
        (await import(enlace.href)).revisarFiesta();
      });
      await p.click('#pu-fiestas');
      const obra=p.locator('#ca-arte');
      assert.equal(await p.locator('#ca-lista [data-dia=millon]').count(),1);
      await p.locator('#ca-lista [data-dia=millon]').click();
      assert.match(await p.innerText('#ca-titulo'),/1,000,000/);
      assert.equal(await obra.locator('.foto-fiesta-millon').count(),1);
      await foto(obra,'almanaque-millon');
      const fiesta={...ok,bloque:{altura:1050001,ts},millon:null,hoy:[halving,halving]};
      await nodo(fiesta);
      assert.equal(await p.locator('#ca-lista [data-dia=millon]').count(),0);
      assert.equal(await p.locator('#ca-lista [data-dia=halving]').count(),1);
      await p.locator('#ca-lista [data-dia=halving]').click();
      await foto(obra,'almanaque-halving');
      await p.keyboard.press('Escape');
      await p.waitForSelector('#d-almanaque[open]',{state:'detached'});
      await plaza.locator('.pu-hito[data-red=halving]').waitFor();
      await foto(plaza,'plaza-halving');
      assert.ok(await plaza.evaluate(e=>!/undefined|NaN|Luna|Ana|sats/.test(e.innerHTML)));
      if(efectos==='todos')assert.ok(await plaza.locator('.pu-hito').evaluate(e=>e.getAnimations({subtree:true}).length>0));
      else assert.ok(await plaza.locator('.pu-hito').evaluate(e=>e.getAnimations({subtree:true}).length===0));
      await nodo({...fiesta,hoy:[{...halving,ts:ts-1}]});
      assert.equal(await abierto(),0,'el día anterior en El Salvador');
      await p.click('#pu-cerrar');
      if (width===390) {
        await p.waitForTimeout(750); // la comprobación del diálogo se repite cada 600 ms
        assert.ok(await p.locator('#hito-cel').isHidden());
      }
      assert.equal(await eventos(),antes);
      if (width===390 || width===1440 || width===320) {
        const lectora=width===320;
        const respuesta=await p.goto(s.url+'/guia',{waitUntil:'networkidle'});
        assert.equal(respuesta.status(),lectora?404:200);
        if (!lectora) {
          const guiado=p.locator('#red');
          await guiado.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          for (const [luz,titulo] of [['dia','Ajuste de dificultad'],['ocre','Bloque 1,000,000'],['noche','Halving']]) {
            const boton=p.locator('#guia-luz [data-luz="'+luz+'"]');
            await boton.press('Enter');
            assert.equal(await boton.getAttribute('aria-pressed'),'true');
            assert.equal(await guiado.getAttribute('data-luz'),luz);
            assert.equal(await p.innerText('#guia-fecha'),titulo);
            assert.equal(await p.locator('#guia-postal > .re-lamina').count(),1);
            assert.equal(await p.locator('#guia-postal svg').count(),0);
          }
          assert.ok(await guiado.evaluate(e=>e.scrollWidth<=e.clientWidth+1 && e.offsetHeight<1050 &&
            e.querySelector('.re-conductor') && e.querySelector('#red-fondo .re-observatorio')));
          const pidioDatos=await p.evaluate(()=>performance.getEntriesByType('resource')
            .some(r=>new URL(r.name).pathname.startsWith('/api/')));
          assert.equal(pidioDatos,false,'las escenas de la guía se dibujan sin API');
          await p.evaluate(axe.source);
          assert.deepEqual(await p.evaluate(async()=> (await axe.run('section[aria-labelledby="g-nodo"]',{
            runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
          })).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])),[]);
        }
      }
      console.log('OK · Fiestas',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
