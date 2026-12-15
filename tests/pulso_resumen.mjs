// 218 · Cabecera, cambio de unidad, modos de precio y los tres caminos del saldo.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {comprobarToque,pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  for (const [width,hora,tema] of [[1280,9,'oscuro'],[390,21,'oscuro'],[320,12,'claro'],[1440,18,'claro'],[430,7,'oscuro']]){
    const grande=width===320;
    const {p,abrir,cerrar}=await pagina(b,s.url,{width,height:873,hora,muestra:true,lector:width===1440,tema,
      dia:'2026-12-13',config:grande?{letra:'muy-grande'}:{}});
    p.setDefaultTimeout(40000);
    try{
      await abrir();
      await p.waitForFunction(()=>document.querySelector('#precio')?.textContent.includes('$'));
      if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+'/resumen-'+width+'.png',
        clip:{x:0,y:0,width:Math.min(width,790),height:width>=1100?455:393},scale:'css'});
      const revisar=async()=>{
        const r=await p.evaluate(()=>{
          const caja=s=>document.querySelector(s).getBoundingClientRect();
          const cot=caja('#cotizacion'), saldo=caja('#s-saldo-v'), izq=caja('.cima-izq');
          const cifra=caja('#s-sats'), unidad=caja('#s-unidad');
          const recorte=[...document.querySelectorAll('#cotizacion > :not([hidden])')].some(el=>{
            const r=el.getBoundingClientRect();
            return r.right>cot.right+1 || r.left<cot.left-1 || el.scrollWidth>el.clientWidth+1;
          });
          return {ancho:document.documentElement.scrollWidth,fin:cot.right,gap:cot.left-izq.right,recorte,
            solapa:cot.bottom>saldo.top && cot.left<unidad.right, fuera:unidad.right>innerWidth,
            linea:cifra.bottom>unidad.top && unidad.bottom>cifra.top};
        });
        assert.ok(r.ancho<=width+1 && r.fin<=width && r.gap>=0 && !r.recorte && !r.solapa && !r.fuera && r.linea,JSON.stringify(r));
        if(width>=1100)assert.ok(r.fin<=width*.57,JSON.stringify(r));
      };
      await revisar();
      const cifra=p.locator('#s-saldo-v');
      for(const u of ['BTC','USD','sats']){
        await cifra.press('Enter');
        assert.equal(await p.innerText('#s-unidad'),u);
        await revisar();
      }
      assert.equal(await p.isVisible('#esc-datos'),width>=1100);
      if(width>=1100){
        const indicadores=p.locator('#esc-datos button');
        assert.equal(await indicadores.count(),3);
        await comprobarToque(p,['costo','racha','compras'].map(k=>'#esc-datos [data-salto="'+k+'"]'));
        assert.ok(await indicadores.evaluateAll(botones=>botones.every(el=>{
          const valor=el.querySelector('.esc-valor');
          const r=valor.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        })),'tocar la cifra también abre el atajo');
        for(const [i,id] of ['c-lienzo','t-constancia','t-compras'].entries()){
          const boton=indicadores.nth(i);
          await boton.focus();
          await p.evaluate(async()=>{
            const m=await import(document.querySelector('link[href^="/saldo.js"]').href);
            m.pintarSaldo();
          });
          assert.ok(await boton.evaluate(e=>e===document.activeElement));
          await boton.press('Enter');
          await p.waitForFunction(id=>document.activeElement.id===id && !!document.activeElement.offsetWidth,id);
          await p.click('#pestanas [data-pestana=resumen]');
          await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        }
      }
      await p.evaluate(axe.source);
      assert.deepEqual(await p.evaluate(async()=>(await axe.run({include:['.cima','.saldo']},{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary])),[]);
      if(grande){
        await p.setViewportSize({width:568,height:320});
        await p.waitForFunction(()=>innerWidth===568 && innerHeight===320);
        for(const unidad of ['sats','BTC','USD']){
          assert.equal(await p.innerText('#s-unidad'),unidad);
          const espacio=await p.evaluate(()=>{
            const rect=sel=>document.querySelector(sel).getBoundingClientRect();
            const cifra=rect('#s-sats'),unidad=rect('#s-unidad');
            const abajo=Math.min(rect('#pestanas').top,rect('#anotar').top);
            return {mismaLinea:cifra.bottom>unidad.top && unidad.bottom>cifra.top,
              margen:abajo-rect('#prox button').bottom,arriba:rect('#prox button').top-rect('.sd-gan').bottom,
              toque:rect('#prox button').height,ancho:document.documentElement.scrollWidth};
          });
          assert.ok(espacio.mismaLinea && espacio.margen>=0 && espacio.arriba>=0 && espacio.toque>=48 && espacio.ancho<=568,JSON.stringify(espacio));
          await cifra.press('Enter');
        }
        await p.setViewportSize({width,height:873});
        await p.waitForFunction(()=>innerWidth===320 && innerHeight===873);
        await revisar();
      }
      if(width===390 || grande){
        await p.evaluate(async()=>{
          const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
          const {R,fijarR}=await modulo('estado'),{pintarSaldo}=await modulo('saldo');
          fijarR({...R,sats:100000000000,valor:98765432.01,etapaPrev:0,etapa:100000000001});
          pintarSaldo();
        });
        for(const u of ['BTC','USD','sats']){
          await cifra.press('Enter');
          assert.equal(await p.innerText('#s-unidad'),u);
          await revisar();
        }
        for(const estado of ['viejo','error','cargando']){
          await p.evaluate(async estado=>{
            const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
            const {S}=await modulo('estado'),{pintarPrecio}=await modulo('saldo');
            Object.assign(S,{precio:estado==='viejo'?123456:null,viejo:estado==='viejo',errorPrecio:estado==='error'});
            pintarPrecio();
          },estado);
          assert.equal(await p.getAttribute('#cotizacion','data-estado'),estado);
          await revisar();
        }
      }
      await p.click('#s-ocultar');
      await p.waitForSelector('#d-privado[open]');
      assert.ok(await cifra.isHidden() && await p.isHidden('#esc-datos'));
      console.log('OK · Resumen',width);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
