// 218 · Cabecera, cambio de unidad y modos de precio.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {pagina,servidor} from './segunda_base.mjs';

async function acostado(b,s) {
  for(const [hora,lector] of [[12,false],[12,true]]){
    const {p,cerrar}=await pagina(b,s.url,{width:896,height:414,hora,lector,muestra:true,efectos:'ninguno',movil:true,config:{letra:'muy-grande'}});
    let continuar;
    const espera=new Promise(fin=>{continuar=fin;});
    await p.route('**/styles.css*',async r=>{await espera;await r.continue();},{times:1});
    try{
      await p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
      await p.waitForSelector(lector?'#s-anota:not(:empty)':'#s-valor .sd-v b');
      // WebKit puede aplazar fonts.ready hasta que llegue la hoja retenida.
      await p.waitForFunction(()=>document.fonts.status==='loaded');
      if(hora===12 && !lector){
        await p.setViewportSize({width:568,height:320});
        await p.waitForFunction(()=>innerWidth===568);
        assert.ok(await p.locator('header.cima .marca').evaluate(el=>el.getBoundingClientRect().top>=0),
          'la marca queda completa mientras carga la cuenta');
        await p.setViewportSize({width:896,height:414});
        await p.waitForFunction(()=>innerWidth===896);
      }
      continuar();
      await p.waitForSelector('#montana #m-yo',{state:'attached'});
      await p.waitForSelector('#sk-cards',{state:'hidden'});
      if(lector)await p.locator('#d-novedades[open] #nov-ok').click({timeout:15000});
      await p.setViewportSize({width:667,height:375});
      await p.waitForFunction(()=>innerWidth===667);
      if(hora===12 && !lector){
        await p.setViewportSize({width:568,height:320});
        await p.waitForFunction(()=>innerWidth===568);
        // Primer cuadro de un saludo nuevo, antes de medir si cabe entero.
        assert.ok(await p.evaluate(()=>{
          const s=document.getElementById('saludo');
          s.textContent='Hoy hace un año: 1M sats';
          s.hidden=false;
          const r=s.getBoundingClientRect(),k=document.getElementById('t-saldo').getBoundingClientRect();
          s.hidden=true;
          return r.bottom<=k.top;
        }),'el saludo no baja sobre el saldo mientras se ajusta la cabecera');
        await p.setViewportSize({width:320,height:568});
        await p.waitForFunction(()=>innerWidth===320);
        // El ancho de la cotización puede enviar la cuenta a la segunda fila.
        const conflictos=await p.evaluate(()=>{
          const cuenta=document.getElementById('cuenta-btn'), ojo=document.getElementById('s-ocultar');
          const nombre=cuenta.querySelector('span:not(.avatar,.sr)'), errores=[];
          const toca=(el,r)=>el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
          document.getElementById('precio').textContent='$1,000,000';
          for(const letra of ['muy-grande','grande','normal']){
            if(letra==='normal')delete document.documentElement.dataset.letra;
            else document.documentElement.dataset.letra=letra;
            for(const alias of ['Alba-del-Valle','las-montanas-del-valle-de-la-luz']){
              nombre.textContent=alias;
              const a=cuenta.getBoundingClientRect(),b=ojo.getBoundingClientRect();
              if(a.bottom>b.top || a.width<48 || a.height<48 || !toca(cuenta,a) || !toca(ojo,b)){
                errores.push({letra,largo:alias.length,finCuenta:a.bottom,inicioOjo:b.top});
              }
            }
          }
          return errores;
        });
        assert.deepEqual(conflictos,[],'cuenta y privacidad mantienen zonas de toque separadas');
        await p.setViewportSize({width:360,height:740});
        await p.waitForFunction(()=>innerWidth===360);
        // Simular el primer cuadro al cambiar el precio, antes del observador.
        assert.ok(await p.evaluate(()=>{
          delete document.documentElement.dataset.letra;
          const caja=id=>document.getElementById(id).getBoundingClientRect();
          const cot=document.getElementById('cotizacion');
          cot.style.width='140px';
          cot.style.flexShrink='0';
          document.getElementById('saludo').hidden=false;
          return caja('cuenta-btn').bottom<=caja('s-ocultar').top
            && caja('saludo').bottom<=caja('t-saldo').top;
        }),'cuenta y saludo no invaden el saldo al volver a vertical');
      }
      console.log('433 ·',lector?'Lectura':'Cabecera','acostada a las',hora);
    }finally{continuar();await p.unrouteAll({behavior:'wait'});await cerrar();}
  }
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  await acostado(b,s);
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
          const recorte=[...document.querySelectorAll('#cotizacion > :not([hidden])')].filter(el=>el.getClientRects().length).some(el=>{
            const r=el.getBoundingClientRect();
            return r.right>cot.right+1 || r.left<cot.left-1 || el.scrollWidth>el.clientWidth+1;
          });
          return {ancho:document.documentElement.scrollWidth,fin:cot.right,gap:cot.left-izq.right,recorte,
            solapa:cot.bottom>saldo.top && cot.left<unidad.right, fuera:unidad.right>innerWidth,
            linea:cifra.bottom>unidad.top && unidad.bottom>cifra.top};
        });
        assert.ok(r.ancho<=width+1 && r.fin<=width && r.gap>=0 && !r.recorte && !r.solapa && !r.fuera && r.linea,JSON.stringify(r));
      };
      await revisar();
      const cifra=p.locator('#s-saldo-v');
      for(const u of ['BTC','USD','sats']){
        await cifra.press('Enter');
        assert.equal(await p.innerText('#s-unidad'),u);
        await revisar();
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
            return {mismaLinea:cifra.bottom>unidad.top && unidad.bottom>cifra.top,
              arriba:rect('.sd-gan').top-cifra.bottom,ancho:document.documentElement.scrollWidth};
          });
          assert.ok(espacio.mismaLinea && espacio.arriba>=0 && espacio.ancho<=568,JSON.stringify(espacio));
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
      assert.ok(await cifra.isHidden());
      console.log('OK · Resumen',width);
    }finally{await cerrar()}
  }
}finally{await b.close();s.parar()}
