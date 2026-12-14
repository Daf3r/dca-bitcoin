// Los interiores también se entienden desde el Resumen. No se activa
// ningún botón para ver el repique, la señal de salida ni los dibujos.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for(const width of (process.env.ANCHOS||'320,430,1360').split(',').map(Number)){
    const dia='2026-03-10';
    const {p,abrir,cerrar}=await pagina(b,s.url,{dia,hora:9,width,height:width<=320?635:873,escala:width<=430?3:1,
      muestra:true,tema:'oscuro',efectos:'todos',config:{delDia:dia}});
    const errores=[];
    p.on('pageerror',e=>errores.push(e.message));
    await abrir();
    const sel='#montana > .v-paseantes';
    const el=p.locator(sel);
    await el.waitFor();
    await p.evaluate(()=>{
      window.tocado=false;
      window.salidas=0;
      document.addEventListener('libro:salida-tren',()=>window.salidas++);
      for(const e of ['keydown','pointerdown'])document.addEventListener(e,()=>{window.tocado=true;});
    });
    if(width===320){
      const margen=await p.evaluate(()=>innerHeight-document.getElementById('montana').getBoundingClientRect().bottom-
        Number.parseFloat(getComputedStyle(document.body,'::after').height));
      assert.ok(margen>=-8,'el borde de los botones no oscurece la última fila');
    }
    const casos=[[6,'campana'],[7,'anden'],[8,'cafe'],[10,'escuela'],
      [19,'observatorio','orion'],[20,'observatorio','alacran','2026-05-19'],
      [20,'observatorio','orion','2026-12-14','Gemínidas']];
    for(const [hora,id,cielo,fecha=dia,meteoros] of casos){
      await p.evaluate(({dia,hora})=>{
        const C=window.libroCielo;
        C.tiempo=()=>({estado:'despejado'});
        localStorage.setItem('libro.dia',dia);
        C.fijarHora(hora+2/60);
        window.dispatchEvent(new Event('libro:dia'));
      },{dia:fecha,hora});
      await p.waitForFunction(([s,i,c,m])=>{
        const d=document.querySelector(s)?.dataset;
        return d?.escena==='taller'&&d.taller===i&&(!c||d.carta===c)&&(!m||d.lluviaEstrellas===m);
      },[sel,id,cielo,meteoros],{timeout:6000}).catch(async e=>{
        console.error(width,id,await el.evaluateAll(ls=>ls.map(l=>({...l.dataset}))),errores);
        throw e;
      });
      // Dos muestras del mismo turno en el reloj del navegador. Un cambio
      // de fecha puede mantener el hilo ocupado durante toda la espera de
      // Node sin haberle dado a Chromium un solo cuadro para pintar.
      const movimiento=await el.evaluate(async(e,paso)=>{
        const inicio=e.toDataURL();
        const cuadro=()=>new Promise(r=>requestAnimationFrame(r));
        const desde=await cuadro();
        while(await cuadro()-desde<paso){ /* esperar el tiempo de la escena */ }
        return e.isConnected&&e.dataset.escena==='taller'&&inicio!==e.toDataURL();
      },Number(process.env.PASO||310));
      assert.ok(movimiento,id+' se mueve en la calle');
      if(id==='campana')assert.ok(await p.locator('#montana .v-capa-campana[data-repique]').count());
      else assert.equal(await p.locator('#montana [data-repique]').count(),0);
      if(id==='anden')assert.ok(await p.evaluate(()=>window.salidas>=1));
      if(process.env.CAPTURAS){
        const m=await p.locator('#montana').boundingBox();
        const h=width>700?230:155;
        await p.screenshot({clip:{x:m.x,y:m.y+m.height-h,width:Math.min(m.width,Math.floor(width*.54+84)),height:h},
          path:process.env.CAPTURAS+'/323-'+width+'-'+(meteoros||cielo||id)+'.png'});
      }
    }
    assert.equal(await p.evaluate(()=>window.tocado),false);
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert.deepEqual(errores,[]);
    await cerrar();
    console.log('323 y 325 · Cinco escenas a simple vista',width);
  }
}finally{await b.close();s.parar();}
