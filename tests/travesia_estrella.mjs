// 223 · La estrella del mirador es un atajo nocturno. El dibujo de la
// tarjeta y las postales se preparan sin pasarles las cifras del libro.
import assert from 'node:assert/strict';
import axe from 'axe-core';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio'),largo=await servidor('lectura600');
try {
  for(const width of [390,1440,320,768,844,2560]){
    const junto=width===768, grande=width===844, lector=width===320||grande;
    const {p,abrir,cerrar}=await pagina(b,grande?largo.url:s.url,{
      width,height:grande?390:880,tema:lector?'claro':'oscuro',muestra:true,lector,
      hora:21,dia:'2026-12-12',efectos:width===320?'ninguno':junto?'esenciales':'todos',
      config:{'historia.vista':'manta',...junto?{pestanas:'todo'}:{},...width===320?{letra:'muy-grande',contraste:'alto'}:{}}
    });
    p.setDefaultTimeout(44000);
    const ficha=p.locator('.rep-const'),estrella=p.locator('#const-estrella'),semanas=p.locator('#semanas');
    const volver=p.locator('#dh-volver-constancia'), galeria=p.locator('#dh-objeto');
    const vista=()=>p.getAttribute('#dh-vistas [aria-pressed="true"]','data-vh');
    const foto=async (zona,nombre)=>{
      if(!process.env.CAPTURAS)return;
      const path=process.env.CAPTURAS+'/estrella-'+nombre+'-'+width+'.png';
      if(zona===galeria)await p.screenshot({path});
      else await zona.screenshot({path});
    };
    const hora=h=>p.evaluate(h=>window.libroCielo.fijarHora(h),h);
    const foco=id=>p.waitForFunction(id=>document.activeElement.id===id,id);
    const leer=async ()=>{
      const v=await semanas.getAttribute('aria-valuetext');
      if(v.includes('Sin compras')){
        await semanas.press('End');
        assert.ok(!/Sin compras/.test(await semanas.getAttribute('aria-valuetext')));
      }
      return semanas.getAttribute('aria-valuetext');
    };
    try{
      if(width===2560)await p.route('**/api/compras',async ruta=>{
        const respuesta=await ruta.fetch(),compras=await respuesta.json();
        // Dos anotaciones en el primer día, ninguna en la segunda semana.
        compras[1]={...compras[0],id:9100,sats:81817,extra:true};
        await ruta.fulfill({json:compras});
      });
      await abrir();
      assert.equal(await estrella.count(),1,'hay un acceso de noche');
      if(width===1440)await p.locator('#esc-datos [data-salto="racha"]').press('Enter');
      await ficha.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForSelector('#const-mirador .cs-cara',{state:'attached'});
      if(grande)await estrella.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      const altura=await ficha.evaluate(e=>e.offsetHeight);
      assert.ok(await estrella.isVisible());
      assert.match(await estrella.getAttribute('aria-label'),/Constelación/);
      assert.equal(await estrella.locator('xpath=ancestor::*[@aria-hidden="true"]').count(),0);
      // La traslación de entrada puede devolver 47.9999847 px durante
      // un fotograma. Comprobar el tamaño de diseño y, al estabilizarse,
      // el rectángulo pintado, el punto de toque y las separaciones.
      assert.ok(await estrella.evaluate(el=>el.offsetWidth>=48 && el.offsetHeight>=48));
      await estrella.click({trial:true});
      assert.ok(await estrella.evaluate(el=>{
        const r=el.getBoundingClientRect();
        const cara=document.querySelector('#const-mirador .cs-cara').getBoundingClientRect();
        const luz=el.firstElementChild.getBoundingClientRect();
        if(luz.bottom>cara.top && luz.left<cara.right)return false;
        return r.height>=48 && r.width>=48 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
          ['const-postal','const-racha','t-constancia','salto-volver'].every(id=>{
            const otro=document.getElementById(id);
            if(!otro)return true;
            const q=otro.getBoundingClientRect();
            return r.top>=q.bottom || r.left>=q.right || r.right<=q.left || r.bottom<=q.top;
          });
      }),'estrella alcanzable sin tapar la cámara, la racha ni el regreso');
      if(lector||junto)assert.equal(await estrella.evaluate(e=>e.getAnimations({subtree:true}).length),grande?1:0);
      await hora(12);
      assert.ok(await estrella.isHidden());
      assert.equal(await ficha.evaluate(e=>e.offsetHeight),altura);
      await hora(21);
      await semanas.press('Home');
      const marcada=await leer();
      if(width===390){
        await p.locator('#s-ocultar').evaluate(b=>b.click());
        assert.ok(await estrella.isHidden());
        await estrella.evaluate(b=>b.click());
        assert.equal(await p.getAttribute('#principal','data-pestana'),'resumen');
        await p.click('#pr-abrir');
        await estrella.evaluate(el=>{
          document.documentElement.setAttribute('data-tv','');
          el.click();
        });
        assert.ok(await estrella.isHidden());
        assert.equal(await p.getAttribute('#principal','data-pestana'),'resumen');
        await p.evaluate(()=>document.documentElement.removeAttribute('data-tv'));
      }
      if(width===390||width===320){
        await p.evaluate(axe.source);
        assert.deepEqual(await p.evaluate(async()=> (await axe.run('.rep-const',{
          runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
        })).violations.map(v=>[v.id,v.nodes[0]?.target])),[]);
      }
      await ficha.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      if(grande)await estrella.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      else await foto(ficha,'mirador');
      // scrollIntoView puede coincidir con la entrada de una tarjeta.
      // Comprobar las dos vueltas con el layout ya pintado, también si
      // la semana elegida entre ellas no tiene compras.
      const posicion=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
        resolve({y:document.getElementById('t-constancia').getBoundingClientRect().top,ancho:document.documentElement.scrollWidth,ventana:innerWidth});
      }))));
      // Lo que cuenta es dónde queda la tarjeta en la pantalla, y se apunta en el instante del toque: Playwright puede desplazar un poco
      // antes de tocar, y lo que hay encima puede cambiar de alto mientras se visita Historia.
      await p.evaluate(()=>document.addEventListener('click',e=>{
        if(e.target.closest('#const-estrella'))window.antesDeIr=document.getElementById('t-constancia').getBoundingClientRect().top;
      },true));
      // Al enfocar otra semana, el navegador puede centrarla antes de
      // la segunda visita. Cada regreso debe respetar su propio origen.
      const visitar=async()=>{
        if(width!==390)await estrella.focus();
        if(width===390)await estrella.tap();
        else await estrella.press('Enter');
        await foco('dh-volver-constancia');
        return p.evaluate(()=>window.antesDeIr);
      };
      const mismaPosicion=async y=>{
        const r=await posicion();
        assert.ok(Math.abs(r.y-y)<6 && r.ancho<=r.ventana+1,
          `misma posición de lectura en ${width}: ${y} → ${r.y}, ancho ${r.ancho}/${r.ventana}`);
      };
      let origen=await visitar();
      assert.ok(await volver.isVisible()&&await galeria.isVisible());
      assert.equal(await vista(),'constelacion');
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.historia.vista')),'manta');
      assert.ok(await p.locator('#dh-ver').isVisible());
      const detalle=await p.textContent('#dh-detalle');
      assert.ok(detalle.includes('sats'));
      assert.ok(detalle.includes(await p.textContent('#dh-unidad')));
      if(grande)assert.ok(await p.evaluate(()=>{
        const r=document.querySelector('#dh-lienzo svg').getBoundingClientRect();
        return r.top<=innerHeight/2 && r.right<=document.querySelector('.dh-tema').getBoundingClientRect().left;
      }),'el mapa y la fecha se ven juntos en horizontal');
      if(width===2560){
        assert.match(marcada,/2 compras/);
        assert.match(detalle,/81,817 sats.*extra/);
      }
      if(grande)assert.match(detalle,/Semana del/);
      else if(marcada.includes('1 compra '))assert.ok(detalle.includes(marcada.match(/\+[\d,]+ sats/)[0]),detalle+' / '+marcada);
      assert.ok(await volver.evaluate(el=>{
        const q=el.getBoundingClientRect();
        return q.top>=0 && q.bottom<=innerHeight && el.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2));
      }),'se ve el regreso completo');
      await foto(galeria,'galeria');
      if(width===1440||junto){
        // El foco pasa a la lista en el mismo toque. Un cuadro después se lo quitaba a quien ya estaba en «Volver», y su tecla se perdía.
        await p.evaluate(()=>document.getElementById('dh-ver').addEventListener('click',()=>{window.focoAlVer=document.activeElement.id},{once:true}));
        await p.locator('#dh-ver').press('Enter');
        await p.waitForSelector('#db-volver');
        assert.equal(await p.evaluate(()=>window.focoAlVer),'t-compras','el foco va a la lista en el mismo toque');
        await p.locator('#db-volver').press('Enter');
        await foco('dh-ver');
        assert.equal(await p.textContent('#dh-detalle'),detalle);
        assert.ok(await volver.isVisible());
      }
      if(width===320)await hora(6.5);
      if(width===2560){
        await volver.press('Enter');
        await foco('const-estrella');
        await mismaPosicion(origen);
        await semanas.press('ArrowRight');
        assert.match(await semanas.getAttribute('aria-valuetext'),/Sin compras/);
        assert.match(await estrella.getAttribute('aria-label'),/última compra/);
        origen=await visitar();
        assert.ok(await p.locator('#dh-recorrer').evaluate(el=>el.value===el.max));
        await p.click('#dh-vistas [data-vh="estratos"]');
      }
      await volver.press('Enter');
      await foco(width===320?'semanas':'const-estrella');
      if(width===2560)assert.match(await semanas.getAttribute('aria-valuetext'),/Sin compras/);
      else assert.equal(await semanas.getAttribute('aria-valuetext'),marcada);
      assert.ok(await volver.isHidden());
      await mismaPosicion(origen);
      if(width===1440){
        await p.locator('#salto-volver').press('Enter');
        await p.waitForFunction(()=>document.activeElement?.dataset.salto==='racha');
      }
      if(!junto)await p.click('#pestanas [data-pestana="historia"]');
      assert.equal(await vista(),width===2560?'estratos':'manta');
      console.log('OK · Estrella guía',width,grande?'por semana':'por compra',junto?'continuo':'pestañas');
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar();largo.parar()}
