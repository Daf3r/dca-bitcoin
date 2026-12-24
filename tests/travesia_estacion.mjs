// 222 · Misma vía entre la sierra y la plaza. Para comprobar la textura
// con WebGL por software además del SVG, ejecutar con PIXI=1.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';
const gl=Boolean(process.env.PIXI);
const b=await chromium.launch(gl?{args:['--enable-unsafe-swiftshader']}:{});
const s=await servidor('portafolio');
try{
  for(const [width,hora,efectos] of (gl?[[640,16,'todos']]:[
    [390,12,'todos'],[1440,17.5,'todos'],[320,15,'ninguno'],[768,14,'esenciales'],[844,18,'todos'],[2560,6.5,'todos']
  ])){
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:width===844?390:990,hora,muestra:true,dia:'2026-12-13',
      tema:width>=768?'claro':'oscuro',efectos});
    p.setDefaultTimeout(gl?65000:40000);
    try{
      if(gl){
        await p.route(/\/sierra\.js\?v=/,async r=>{
          const response=await r.fetch(),js=await response.text();
          const antes='if (tren.visible && vagones.frame.width';
          assert.ok(js.includes(antes));
          await r.fulfill({response,body:js.replace(antes,'window.__via={tren,humo,t};'+antes)});
        });
      }
      const plaza=p.locator('#pu-paisaje');
      const foto=async nombre=>{
        if(process.env.CAPTURAS)await plaza.screenshot({path:process.env.CAPTURAS+'/anden-'+nombre+'-'+width+'.png'});
      };
      const enAnden=async()=>{
        assert.equal(await plaza.locator('.pu-vagon').count(),1);
        assert.ok(await p.locator('#montana .via-convoy').isHidden());
        assert.ok(await p.evaluate(()=>!window.__via||(!window.__via.tren.visible&&!window.__via.humo.some(x=>x.visible))));
      };
      const iniciar=()=>p.locator('#m-pueblo').click();
      const volver=async()=>{
        await p.click('#pu-cerrar');
        await p.waitForFunction(()=>!document.querySelector('#montana[data-tren-plaza]'));
        await p.waitForSelector('#pu-paisaje .pu-calle',{state:'detached'});
      };
      const fin=async()=>plaza.evaluate(e=>{
        for(const a of e.getAnimations({subtree:true}))if(a.effect.getTiming().iterations===1)a.finish();
      });
      await abrir('/?motor='+(gl?'pixi':'svg'));
      if(gl)await p.waitForFunction(()=>window.__via && document.querySelector('#montana[data-motor="pixi"]'));
      if(efectos==='todos' && !gl)await p.evaluate(()=>{
        const a=document.querySelector('.via-convoy').getAnimations().find(a=>a.animationName==='via-tren');
        const {delay,duration}=a.effect.getTiming();
        a.currentTime=delay+duration*1.18;
      });
      await iniciar();
      await enAnden();
      assert.equal(await plaza.locator('.pu-linea').getAttribute('data-carga'),'regalos');
      const llegada=await plaza.locator('.pu-vagon').evaluate(el=>el.getAnimations().map(a=>a.effect.getTiming().delay));
      if(efectos==='todos'){
        assert.equal(llegada.length,1);
        assert.ok(llegada[0]>=0 && llegada[0]<=400,JSON.stringify(llegada));
        if(!gl)assert.ok(llegada[0]>0,'aún estaba cruzando');
      }else{
        assert.deepEqual(llegada,[]);
        assert.deepEqual(await plaza.locator('.pu-linea').evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName)),[]);
      }
      await p.evaluate(()=>document.dispatchEvent(new Event('libro:salida-tren')));
      await enAnden();
      if(width===390||gl){
        // 231 · El paisaje de la portada conserva el cuadro que se ve detrás.
        // La fuente y el tren de la plaza sí deben avanzar.
        const muestra=await p.evaluate(async()=>{
          const capas=document.querySelectorAll('#montana, #m-laguna, #m-fauna');
          const ambiente=[...capas].flatMap(e=>e.getAnimations({subtree:true}))
            .filter(a=>a.effect.getTiming().iterations===Infinity);
          const fuente=document.querySelector('.pu-fuente').getAnimations()[0];
          const antes=fuente.currentTime, reloj=window.__via?.t;
          for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
          return {total:ambiente.length, corren:ambiente.filter(a=>a.playState==='running').length,
            fuente:fuente.currentTime>antes, detenido:window.__via?.t===reloj};
        });
        assert.ok(muestra.total>0 && muestra.fuente,'el movimiento de la plaza continúa');
        assert.equal(muestra.corren,0,'animaciones de fondo mientras se recorre el pueblo');
        if(gl)assert.ok(muestra.detenido,'la sierra no avanza detrás del pueblo');
        await plaza.locator('.pu-vagon').evaluate(el=>el.getAnimations()[0].finished);
      }
      await fin();
      const libres=await plaza.evaluate(el=>{
        // (494) Cada uno es una foto recortada con su sombra: de él importa la cara, en los dos tercios de arriba.
        const v=el.querySelector('.pu-maquinista').getBoundingClientRect(), cara=v.top+v.height*.66, familia=[...el.querySelectorAll('.caminata .pu-saluda')];
        return familia.length===3 && familia.every(oso=>{
          const r=oso.getBoundingClientRect();
          return r.top>cara || r.left>v.right || r.right<v.left;
        });
      });
      assert.ok(libres,'se ve al maquinista al saludar');
      await foto('regalos');
      if(width===390||gl){
        // Una reentrada rápida continúa el mismo viaje, tampoco lo reinicia el reloj.
        const antes=await plaza.locator('.pu-vagon').evaluate(el=>el.getAnimations()[0].currentTime);
        await p.click('#pu-despues');
        await p.click('#pu-antes');
        await enAnden();
        const tiempo=await plaza.locator('.pu-vagon').evaluate(el=>{
          const a=el.getAnimations()[0];
          return a.currentTime-a.effect.getTiming().delay;
        });
        assert.ok(tiempo>=antes-llegada[0]-100,'la llegada no vuelve al origen');
        await p.evaluate(()=>window.libroCielo.fijarHora(16));
        await p.evaluate(()=>window.libroCielo.elegirClima('aguacero'));
        await p.waitForSelector('.pu-estacion');
        await enAnden();
        await plaza.locator('.pu-vagon').evaluate(v=>{window.__vagon=v;window.libroCielo.fijarHora(16.25);});
        await p.waitForFunction(()=>document.querySelector('#pu-paisaje')?.style.getPropertyValue('--pu-minuto')==='90deg');
        assert.ok(await plaza.locator('.pu-vagon').evaluate(v=>window.__vagon===v),'el minutero no rehace el tren');
        await fin();
        await foto('lluvia');
        await p.evaluate(()=>window.libroEfectos.fijar('ninguno'));
        await p.waitForSelector('html[data-efectos="ninguno"]');
        await enAnden();
        assert.equal(await plaza.locator('.pu-linea').evaluate(e=>e.getAnimations({subtree:true}).length),0);
        await p.evaluate(()=>window.libroEfectos.fijar('todos'));
        await p.waitForSelector('html[data-efectos="todos"]');
        await enAnden();
        if(gl)await p.waitForSelector('#montana[data-motor="pixi"]');
        assert.ok(await plaza.locator('.pu-vagon').evaluate(v=>v.getAnimations().every(a=>a.effect.getComputedTiming().progress===1)),'sin repetir la llegada al activar efectos');
      }
      await volver();
      if(width===390||gl){
        await p.waitForFunction(()=>document.querySelector('#montana').getAnimations({subtree:true}).some(a=>
          a.effect.getTiming().iterations===Infinity && a.playState==='running' && a.animationName!=='via-tren'));
        if(gl)await p.waitForFunction(t=>window.__via.t>t,await p.evaluate(()=>window.__via.t));
      }
      if(efectos==='todos'){
        if(gl)await p.waitForFunction(()=>!window.__via.tren.visible);
        else{
          const progreso=await p.locator('#montana .via-convoy').evaluate(el=>{
            const a=el.getAnimations().find(a=>a.animationName==='via-tren');
            return [a.effect.getComputedTiming().progress,a.playState];
          });
          assert.ok(progreso[0]>=.59 && progreso[1]==='running',JSON.stringify(progreso));
        }
        await p.evaluate(()=>document.dispatchEvent(new Event('libro:salida-tren')));
        if(gl)await p.waitForFunction(()=>window.__via.tren.visible);
        else await p.waitForFunction(()=>document.querySelector('.via-convoy').getAnimations()[0]?.effect.getComputedTiming().progress<.2);
      }else assert.ok(await p.locator('#montana .via-convoy').isVisible());
      console.log('OK · Estación',gl?'Pixi':'SVG',width,efectos);
    }finally{await cerrar();}
  }
}finally{await b.close();s.parar();}
