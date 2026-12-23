// 219 y 221 · Con el gráfico en frío, el atajo solo dibuja Costo. La vuelta
// recupera el botón inicial aunque el mercado haya actualizado las cifras.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const [width,lector,junto] of [[1440,false,false],[1100,true,false],[2560,false,true]]){
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height:900,hora:lector?21:10,muestra:true,lector,
      tema:lector?'claro':'oscuro',config:junto?{pestanas:'todo'}:{}});
    try{
      p.setDefaultTimeout(35000);
      const grafico=p.locator('#pestanas [data-pestana="graficos"]');
      const salto=k=>p.locator('#esc-datos button[data-salto="'+k+'"]');
      const volver=p.locator('#salto-volver');
      const inicio=k=>k==='compras' && lector ? 83 : 0;
      const ir=async(k,id)=>{
        // El desplazamiento suave de la pestaña anterior puede entregar un
        // último cuadro al enfocar el botón. Fijar un origen real y estable.
        await p.evaluate(async y=>{
          const situar=()=>window.scrollTo({top:y,behavior:'instant'});
          situar();
          await new Promise(done=>requestAnimationFrame(done));
          if(Math.abs(scrollY-y)>1)situar();
        },inicio(k));
        await salto(k).press('Enter');
        await p.waitForFunction(id=>document.activeElement.id===id && !!document.activeElement.offsetWidth,id);
        await p.waitForFunction(()=>!document.querySelector('#principal[data-entra]'));
        await p.waitForFunction(()=>{
          const el=document.getElementById('salto-volver'),r=el.getBoundingClientRect();
          return r.height>=48 && r.top>=0 && r.bottom<=innerHeight &&
            el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        },null,{timeout:5000}); // libre de la barra fija incluso después de la transición
      };
      const regresar=async k=>{
        assert.equal(await volver.count(),1);
        if(lector&&k==='compras')await volver.evaluate(el=>{
          el.addEventListener('click',()=>window.scrollBy({top:204,behavior:'instant'}),{once:true});
        });
        await volver.press('Enter');
        await p.waitForFunction(k=>document.activeElement?.dataset.salto===k,k);
        assert.equal(await volver.isVisible(),false);
        const posicion=await p.evaluate(async()=>{
          await new Promise(done=>requestAnimationFrame(done));
          return {y:scrollY,ancho:document.documentElement.scrollWidth,w:innerWidth,
            foco:document.activeElement.dataset.salto};
        });
        assert.equal(posicion.foco,k);
        assert.ok(Math.abs(posicion.y-inicio(k))<4 && posicion.ancho<=posicion.w+1,
          `${k} desde ${inicio(k)} px a ${width} px · ${JSON.stringify(posicion)}`);
      };
      await abrir();
      await p.waitForFunction(()=>!document.querySelector('#red').hidden);
      await ir('costo','c-lienzo');
      assert.ok(await p.locator('#c-lienzo svg').isVisible());
      if(!junto)assert.equal(await p.locator('#lienzo svg').count(),0,'no dibujar Precio para abrir Costo');
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.grafico.vista')),null);
      await foto('costo-'+width);
      await regresar('costo');
      if(!junto){
        assert.equal(await p.locator('#lienzo svg').count(),0,'no dibujar Precio al salir de Gráficos');
        // Un clic real desde la portada debe enseñar las curvas, aunque el
        // navegador no haya desplazado la página antes de hacer clic.
        const r=await grafico.boundingBox();
        await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
        await p.waitForFunction(()=>{
          const r=document.querySelector('#lienzo').getBoundingClientRect();
          return r.width>0 && r.bottom<=innerHeight+1 && r.top>=0;
        },null,{timeout:7000});
      }
      await p.click('#rangos [data-r="182"]');
      await p.click('#vistas [data-vista="sats"]');
      await p.waitForSelector('#s-lienzo svg:visible');
      await ir('costo','c-lienzo');
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=>(await axe.run('#salto-volver',{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>v.id)),[]);
      await regresar('costo');
      assert.equal(await p.getAttribute('#principal','data-vista'),'sats');
      assert.equal(await p.evaluate(()=>localStorage.getItem('libro.grafico.vista')),'sats');
      await p.click('#vistas [data-vista="precio"]');
      await p.waitForSelector('#lienzo svg:visible');
      assert.equal(await p.getAttribute('#rangos [data-r="182"]','aria-pressed'),'true');
      if(!junto)await p.click('#pestanas [data-pestana="movimientos"]');
      if(await p.isVisible('#l-filtros'))await p.click('#l-filtros');
      await p.click('#l-chips [data-f="extra"]');
      await p.fill('#l-buscar','semana');
      // Reproducir el último desplazamiento de la navegación anterior. En
      // Chromium llegó a sumar 204 px entre el atajo y el cuadro siguiente.
      if(lector)await p.evaluate(()=>{
        document.getElementById('esc-datos').addEventListener('click',()=>{
          window.scrollBy({top:204,behavior:'instant'});
        },{once:true});
      });
      await ir('compras','t-compras');
      assert.equal(await p.inputValue('#l-buscar'),'');
      assert.equal(await p.getAttribute('#l-chips [data-f="compra"]','aria-pressed'),'true');
      await foto('compras-'+width);
      await regresar('compras');
      assert.equal(await p.inputValue('#l-buscar'),'semana');
      assert.equal(await p.getAttribute('#l-chips [data-f="extra"]','aria-pressed'),'true');
      await ir('racha','t-constancia');
      await foto('racha-'+width);
      if(junto)await regresar('racha');
      else{
        await p.locator('#semanas').press('Home');
        await p.locator('#sem-abrir').press('Enter');
        await p.locator('#periodo-volver').press('Enter');
        await p.waitForFunction(()=>document.activeElement.id==='sem-abrir');
        await regresar('racha');
        await ir('costo','c-lienzo');
        await p.setViewportSize({width:390,height:844});
        await volver.press('Enter');
        await p.waitForFunction(()=>document.activeElement.id==='s-saldo-v');
        assert.ok(await p.evaluate(()=>scrollY<4 && document.documentElement.scrollWidth<=innerWidth+1));
        await p.setViewportSize({width,height:900});
        await ir('costo','c-lienzo');
        await p.click('#pestanas [data-pestana="resumen"]');
        await grafico.click();
        assert.equal(await volver.isVisible(),false);
        assert.ok(await p.locator('#lienzo').isVisible());
      }
      // Probar el rebote entre extremos aunque el navegador salte
      // directamente al cuadro final en una máquina con mucha carga.
      if(!junto){
        const rebote=await p.evaluate(async()=>{
          const nav=document.querySelector('#pestanas');
          const entrar=id=>nav.querySelector('[data-pestana="'+id+'"]').click();
          const ancho=()=>document.documentElement.scrollWidth-innerWidth;
          // El farol se coloca en el cuadro siguiente al clic.
          const cuadros=async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)};
          entrar('resumen');
          await cuadros();
          // El farolero parpadea sin parar: eso no se termina.
          for(const a of nav.getAnimations({subtree:true}))if(a.effect.getComputedTiming().endTime!==Infinity)a.finish();
          nav.getBoundingClientRect();
          entrar('movimientos');
          await cuadros();
          const marcas=nav.getAnimations({subtree:true}).filter(a=>a.transitionProperty==='transform');
          if(!marcas.some(a=>a.effect.pseudoElement==='::before'))throw new Error('Sin indicador animado');
          let exceso=0;
          for(const t of [0,.2,.3,.35,.4,.5,.62,.7,.8,.9,1]){
            for(const a of marcas){a.pause();a.currentTime=t*a.effect.getTiming().duration}
            exceso=Math.max(exceso,ancho());
          }
          for(const a of marcas)a.finish();
          entrar('resumen');
          return exceso;
        });
        assert.ok(rebote<=1,'El indicador desplaza la página '+rebote+' px a '+width+' px');
        await p.waitForFunction(()=>!document.querySelector('#principal[data-entra]'));
      }else{
        // En «Todo junto», Anotar pasa del centro al borde al girar.
        // Medir en el propio resize descubre el primer cuadro, antes de que termine la transición.
        for(const [w,h] of [[390,844],[844,390],[320,568]]){
          const giro=await p.evaluateHandle(()=>{
            const medida={};
            window.addEventListener('resize',()=>{
              const {left,right}=document.getElementById('anotar').getBoundingClientRect();
              Object.assign(medida,{left,right,ancho:innerWidth});
            },{once:true});
            return medida;
          });
          try{
            await p.setViewportSize({width:w,height:h});
            await p.waitForFunction(m=>m.ancho,giro);
            const {left,right,ancho}=await giro.jsonValue();
            assert.ok(ancho===w && left>=0 && right<=ancho && right-left>=48,
              `Anotar al girar a ${w} px ocupa de ${left} a ${right}`);
          }finally{await giro.dispose()}
        }
      }
      console.log('OK · Atajos',width);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
