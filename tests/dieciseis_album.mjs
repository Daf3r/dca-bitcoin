// 359 · La lámina completa, sus dos grupos de botones y la salida no se
// pisan durante el paseo. El texto extenso pertenece solo al dibujo activo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');

// El marco automático muestra Álbum, Visitas y Salir. En el álbum se
// añade el mando. Comprobar en ambos casos el área de cada control.
function medirTV({left=0,top=0,right=0,bottom=0,valle=false}={}) {
  const automatico=!document.documentElement.hasAttribute('data-sala');
  const obra=document.querySelector('#tvm-lienzo');
  const lienzo=automatico?'#tvm-lienzo > svg':'#tvm-lienzo';
  const contenido=valle
    ? '.escena .marca, #cotizacion, #t-saldo, #s-saldo-v, #s-valor .sd-v, .tv-tarjeta[data-sitio="1"]:not([hidden])'
    : lienzo+', .tvm-k, #tvm-t, #tvm-desc, .tvm-tiempo, #tv-mando button, #tvm-cuenta, #tv-mando small';
  const cajas=[...document.querySelectorAll(contenido+', .tv-salir')]
    .map(e=>({id:e.id||e.getAttribute('class'),r:e.getBoundingClientRect()})).filter(c=>c.r.width);
  const errores=[];
  if (!valle && obra.dataset.vh!=='postal') {
    const defs=[...obra.querySelectorAll('defs [id]')];
    // La escena es una foto del valle: puesta por su clase o como imagen dentro del dibujo. El atril de la sala lleva solo su papel.
    const lamina=obra.querySelector('svg');
    if (!lamina?.querySelector('image[href*="/foto-"]') && !getComputedStyle(lamina).backgroundImage.includes('/foto-gal-')) errores.push('sin escena');
    for (const d of defs) if (document.getElementById(d.id)!==d) errores.push('definición fuera del marco '+d.id);
  }
  for (const [j,{id,r}] of cajas.entries()) {
    if (r.top<top-.5||r.bottom>innerHeight-bottom+.5||r.left<left-.5||r.right>innerWidth-right+.5) errores.push(id+' fuera de la zona segura');
    for (const {id:otro,r:t} of cajas.slice(j+1)) {
      if (r.left<t.right-.5 && t.left<r.right-.5 && r.top<t.bottom-.5 && t.top<r.bottom-.5) errores.push(id+' y '+otro);
    }
  }
  if(valle)return {errores,estacion:cajas.some(c=>c.id==='tv-red')};
  return {
    tipo:obra.dataset.vh, voz:obra.getAttribute('aria-label'), rotulo:document.querySelector('#tvm-desc').textContent,
    ayuda:cajas.some(c=>c.id==='tvm-ayuda'),errores,
  };
}

async function comprobarAccesos(p,width,height,ids) {
  await p.waitForFunction(w=>innerWidth===w,width);
  await p.mouse.move(width/2,height/2);
  for (const id of ids) {
    const directo=await p.$eval('#'+id,b=>{
      const r=b.getBoundingClientRect();
      const centro=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return centro===b || (b.id==='tv-album' && b.contains(centro));
    });
    assert.ok(directo,width+' · centro de '+id);
  }
}

// El marco automático comparte el lienzo con el álbum, pero sale sin
// intervención. La primera descarga no debe tapar la montaña ni alargar el turno.
async function marcoAutomatico({minuto,obra,lector=false,tardia=false}) {
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:1280,height:720,dia:'2026-12-12',hora:14,muestra:true,lector,efectos:'ninguno',
  });
  const reloj=(m,seg)=>p.clock.setFixedTime(new Date(Date.UTC(2026,11,12,20,m,seg)));
  const pulso=()=>p.evaluate(async()=>{
    const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
    tv.latir();
  });
  await reloj(2,0);
  await abrir('/?motor=svg#tv');
  let soltar,peticiones=0;
  const libre=new Promise(resolve=>{soltar=resolve;});
  const paisaje='**/arte-viajes.js*';
  await p.route(paisaje,async ruta=>{peticiones++;await libre;await ruta.continue();});
  const pedido=p.waitForRequest(paisaje);
  const marco=p.locator('#tv-marco');
  await reloj(minuto,4);
  await pulso();
  const peticion=await pedido;
  try {
    await reloj(minuto,19);
    await pulso();
    assert.ok(await marco.isHidden(),'la montaña sigue visible mientras llega el paisaje');
    assert.equal(await p.locator('#tvm-lienzo > *').count(),0);
    if(tardia)await reloj(minuto,42);
  } finally {soltar();}
  if(tardia) {
    // La respuesta llega después de los 40 s, antes del siguiente pulso.
    // Observar la descarga del navegador. Otro import en paralelo puede
    // volver a pedir el mismo módulo en WebKit.
    const respuesta=await peticion.response();
    assert.ok(respuesta?.ok());
    await respuesta.finished();
    await p.evaluate(()=>new Promise(requestAnimationFrame));
    assert.ok(await marco.isHidden(),'una obra caducada no reaparece');
    await reloj(minuto+60,4);
    await pulso();
  }
  await p.waitForSelector('#tv-marco.vis #tvm-lienzo .rv-'+obra);
  assert.equal(await marco.evaluate(e=>e.style.getPropertyValue('--tvm-ms')),tardia?'36000ms':'21000ms');
  assert.equal(peticiones,1,'los pulsos y el siguiente turno comparten la descarga');
  await reloj(minuto+(tardia?60:0),41);
  await pulso();
  assert.ok(await marco.isHidden());
  assert.equal(await p.locator('#tvm-lienzo > *').count(),0);
  await cerrar();
}
try {
  await marcoAutomatico({minuto:5,obra:'camara'});
  await marcoAutomatico({minuto:45,obra:'rio',lector:true,tardia:true});
  console.log('359 · Cámara y río con descarga lenta en el marco automático');
  const {p,abrir,cerrar}=await pagina(b,s.url,{
    width:1280,height:720,dia:'2026-12-12',hora:14,muestra:true,lector:true,tema:'oscuro',
  });
  await p.clock.setFixedTime(new Date('2026-12-12T20:12:00Z'));
  await abrir('/?motor=svg#tv');
  // La plaza se viste del 1 de diciembre al 6 de enero, y la noche también.
  const temporadas=await p.evaluate(async()=>{
    const {laminaSala}=await import(document.querySelector('link[rel=modulepreload][href^="/sala.js"]').href);
    return ['2026-11-30','2026-12-01','2027-01-06','2027-01-07'].map(dia=>
      [laminaSala({kiosco:true,dia}),laminaSala({franja:'noche',h:21,dia})].map(obra=>/foto-(fondo-[a-z-]+)/.exec(obra)[1]).join(' '));
  });
  const conLuces='fondo-azul-navidad fondo-noche-navidad';
  assert.deepEqual(temporadas,['fondo-azul fondo-noche',conLuces,conLuces,'fondo-azul fondo-noche']);
  // Girar con el valle, el álbum y el marco automático. Las ventanas
  // normales no reservan el espacio de la cámara ni de los gestos del móvil.
  const cdp=b.browserType().name()==='chromium'?await p.context().newCDPSession(p):null;
  const movil=[[430,932,{top:59,bottom:34}],[932,430,{left:59,right:59,bottom:21}]];
  async function pantalla(width,height,margenes={}) {
    await p.setViewportSize({width,height});
    const insets=cdp?margenes:{};
    if(cdp)await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets});
    return insets;
  }
  // La cotización y las tarjetas cambian de sitio para proteger la pantalla.
  // Medir los nueve destinos con el nodo y las fuentes listos.
  for(const [width,height,margenes] of movil) {
    const zona=await pantalla(width,height,margenes);
    await p.waitForFunction(w=>document.querySelector('#montana > svg[role="img"]')?.viewBox.baseVal.width===w
      && document.querySelector('#tvred-v').textContent && !document.querySelector('#m-yo.anda'),width);
    let estacion=false;
    for(let paso=0;paso<9;paso++) {
      await p.evaluate(async k=>{
        const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
        tv.latir(Date.now()+k*600000);
        tv.colocarTarjetas();
        for(const e of document.querySelectorAll('.tv-tarjeta')) {
          for(const a of e.getAnimations())if(a.transitionProperty==='translate')a.finish();
        }
      },paso);
      const foto=await p.evaluate(medirTV,{...zona,valle:true});
      assert.deepEqual(foto.errores,[],width+' · valle en posición '+paso);
      estacion||=foto.estacion;
    }
    assert.ok(estacion,width+' · el bloque sigue teniendo su turno');
  }
  console.log('359 · Cabecera, estación y reloj al girar la pantalla');
  const tecla=k=>p.keyboard.press(k);
  await tecla('ArrowRight');
  await p.waitForSelector('#tvm-pausa');
  await tecla('Enter');
  await p.waitForSelector('[data-sala-pausa]');
  assert.equal(await p.innerText('#tvm-intro'),'Continuar');
  const paginas=Number((await p.innerText('#tvm-cuenta')).split('/')[1]);
  assert.ok(paginas>=9);
  for (const [width,height,margenes] of [[1280,720],[1024,576],[844,390],[568,320],[320,568],...movil]) {
    const zona=await pantalla(width,height,margenes);
    await comprobarAccesos(p,width,height,['tv-visitas','tv-salir']);
    const obras=new Set();
    for (let i=0;i<paginas;i++) {
      // La primera visita al río o a la cámara descarga su ilustración.
      // Comprobar el SVG terminado, también cuando el cambio de lámina
      // coincide con la primera petición del módulo.
      await p.waitForSelector('#tvm-lienzo .rv-reserva',{state:'detached'});
      const foto=await p.evaluate(medirTV,zona);
      assert.deepEqual(foto.errores,[],width+' · '+foto.tipo);
      if (width===1280) assert.ok(foto.ayuda);
      if (foto.tipo==='postal') {
        assert.equal(foto.voz,null);
        if (await p.isVisible('.sl-lago')) assert.equal(await p.textContent('#tvm-arriba'),'Cambiar luz');
      }
      else {
        obras.add(foto.tipo);
        assert.ok(foto.voz && foto.rotulo.length>40 && foto.rotulo.length<=120, foto.rotulo);
        if (i===1) {
          await tecla('ArrowUp');
          await tecla('Enter');
          assert.equal(await p.getAttribute('#tvm-lienzo','aria-label'),null);
          await tecla('Escape');
          assert.equal(await p.getAttribute('#tvm-lienzo','aria-label'),foto.voz);
          assert.equal(await p.innerText('#tvm-desc'),foto.rotulo);
        }
      }
      await tecla('ArrowRight');
    }
    assert.equal(obras.size,6);
    console.log('359 ·',width,'·',paginas,'láminas, controles y texto accesible');
  }
  await tecla('ArrowRight');
  await tecla('Escape');
  assert.equal(await p.getAttribute('#tvm-lienzo','aria-label'),null);
  // Después de cerrar el álbum, recorrer una hora de marcos automáticos.
  // La partitura puede ser más alta que la cámara o el río.
  for(const [width,height,margenes] of [[320,568],[430,873],[568,320],[844,390],...movil]) {
    const zona=await pantalla(width,height,margenes);
    const obras=new Set();
    for(let minuto=5;minuto<60;minuto+=10) {
      await p.clock.setFixedTime(new Date(Date.UTC(2026,11,12,21,minuto,4)));
      await p.evaluate(async()=>{
        const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
        tv.latir();
        // Medir también el extremo del acercamiento lento.
        for(const a of document.querySelector('#tvm-lienzo > svg').getAnimations())if(a.animationName==='tvm-respira')a.finish();
      });
      if(minuto===5)await comprobarAccesos(p,width,height,['tv-visitas','tv-album','tv-salir']);
      const foto=await p.evaluate(medirTV,zona);
      assert.deepEqual(foto.errores,[],width+' · marco de '+foto.tipo);
      obras.add(foto.tipo);
    }
    assert.equal(obras.size,6);
  }
  console.log('359 · Seis obras automáticas con los tres botones a seis tamaños');
  await p.evaluate(async()=>{
    localStorage.setItem('libro.hora','23.5');
    const tv=await import(document.querySelector('link[rel=modulepreload][href^="/tv.js"]').href);
    tv.latir();
  });
  await p.waitForSelector('html[data-tv-duerme] #tvn-caja svg.oso-pose-duermen');
  const manta=await p.locator('#tvn-caja svg.oso-pose-duermen').evaluate(e=>{
    const r=e.getBoundingClientRect();
    return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight && getComputedStyle(e).backgroundImage.includes('oso-duermen.webp') && r.width>90 && e.getAnimations({subtree:true}).length===0;
  });
  assert.ok(manta,'la familia duerme bajo la manta y cabe en pantalla');
  await cerrar();
} finally {await b.close();s.parar();}
