// 218 · Cabecera, cambio de unidad, modos de precio y los tres caminos del saldo.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {PNG} from 'pngjs';
import {comprobarToque,pagina,servidor} from './segunda_base.mjs';

// 433 · El color de fondo procede del paisaje, fuera del alcance de axe.
// Muestrear el renglón sin los glifos, tanto en la portada como en el valle.
async function contrasteMeta(p, ancho, lector) {
  const meta=p.locator(lector?'#prox':'#prox button');
  const {color,lineas,toque,visible}=await meta.evaluate(el=>{
    const texto=document.createRange();
    texto.selectNodeContents(el);
    const lineas=[...texto.getClientRects()].map(r=>[r.left,r.top,r.width,r.height]);
    const caja=el.getBoundingClientRect();
    return {
      color:getComputedStyle(el).color, lineas, toque:caja.height,
      visible:el.contains(document.elementFromPoint(caja.left+caja.width/2,caja.top+caja.height/2)),
    };
  });
  assert.ok(lineas.length,'hay texto sobre el paisaje');
  if(lector){
    assert.match(await meta.textContent(),/^Lo anota /);
    assert.equal(await meta.locator('button').count(),0,'la leyenda de lectura no es un control');
  }else assert.ok(visible && toque>=48,'la meta se puede tocar');
  if(ancho>=844)assert.equal(lineas.length,1,'la meta cabe en un renglón');
  const luz=rgb=>[...rgb].reduce((s,n,i)=>{
    const c=n/255;
    return s+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  },0);
  const tinta=luz(color.match(/\d+/g).slice(0,3));
  await meta.evaluate(el=>{el.style.webkitTextFillColor='transparent';});
  const imagen=PNG.sync.read(await p.screenshot());
  await meta.evaluate(el=>el.style.removeProperty('-webkit-text-fill-color'));
  for(const [x,y,w,h] of lineas)for(const parte of [.1,.5,.9]){
    const i=4*(imagen.width*Math.floor(y+h/2)+Math.floor(x+w*parte));
    const fondo=luz(imagen.data.subarray(i,i+3));
    const contraste=(Math.max(tinta,fondo)+.05)/(Math.min(tinta,fondo)+.05);
    assert.ok(contraste>=4.5,`Contraste de la meta a ${ancho} px: ${contraste.toFixed(2)}`);
  }
}

async function metaApaisada(b,s) {
  for(const [hora,lector] of [[12,false],[19,false],[12,true]]){
    const {p,cerrar}=await pagina(b,s.url,{width:896,height:414,hora,lector,muestra:true,efectos:'ninguno',movil:true,config:{letra:'muy-grande'}});
    let continuar;
    const espera=new Promise(fin=>{continuar=fin;});
    await p.route('**/styles.css*',async r=>{await espera;await r.continue();},{times:1});
    try{
      await p.goto(s.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
      await p.waitForSelector(lector?'#prox:not(:empty)':'#prox button');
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
      await contrasteMeta(p,896,lector);
      continuar();
      await p.waitForSelector('#montana #m-yo',{state:'attached'});
      await p.waitForSelector('#sk-cards',{state:'hidden'});
      if(lector)await p.locator('#d-novedades[open] #nov-ok').click({timeout:15000});
      await contrasteMeta(p,896,lector);
      await p.setViewportSize({width:667,height:375});
      await p.waitForFunction(()=>innerWidth===667);
      await contrasteMeta(p,667,lector);
      if(hora===12 && !lector){
        await p.setViewportSize({width:568,height:320});
        await p.waitForFunction(()=>innerWidth===568);
        // Primer cuadro de un saludo nuevo, antes de medir si cabe entero.
        assert.ok(await p.evaluate(()=>{
          const s=document.getElementById('saludo'),oculto=s.hidden;
          s.hidden=false;
          const r=s.getBoundingClientRect(),k=document.getElementById('t-saldo').getBoundingClientRect();
          s.hidden=oculto;
          return !!s.textContent && r.bottom<=k.top;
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
      console.log('433 ·',lector?'Lectura':'Meta','sobre el bosque a las',hora);
    }finally{continuar();await p.unrouteAll({behavior:'wait'});await cerrar();}
  }
}

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  await metaApaisada(b,s);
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
