// Un solo teléfono. Sobrevive a cambios de geometría, de hora sin
// evento de cielo, de pestaña y al regreso desde el paseo ampliado.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  const dia='2026-03-10';
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,escala:3,dia,hora:8.05,
    muestra:true,tema:'oscuro',config:{delDia:dia}});
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  const selector='#montana > .v-paseantes';
  const calle=p.locator(selector);
  await abrir();
  await p.waitForSelector(selector+'[data-escena="familia"][data-actividad="pesca"]');
  const superficie=async()=>calle.evaluate(c=>({ancho:c.clientWidth,anchoReal:c.width,area:c.width*c.height}));
  const primera=await superficie();
  assert.ok(primera.area<372000);
  const previa=await calle.elementHandle();
  await p.evaluate(()=>localStorage.setItem('libro.hora','8.1'));
  await p.setViewportSize({width:398,height:873});
  await p.waitForFunction(el=>!el.isConnected,previa);
  await p.waitForSelector(selector+'[data-escena]');
  assert.equal(await calle.getAttribute('data-escena'),'familia','el lance prosigue al girar');
  assert.equal(await p.locator('.escena[data-pesca]').count(),1);
  await p.evaluate(()=>localStorage.setItem('libro.hora','9.1'));
  await p.waitForFunction(s=>document.querySelector(s)?.dataset.actividad==='mapa',selector,{timeout:12000});
  assert.equal(await calle.getAttribute('data-escena'),'calle');
  assert.equal(await p.locator('.escena[data-pesca]').count(),0);
  const paseo=await superficie();
  assert.ok(paseo.ancho<primera.ancho-50,'al guardar la caña se dejan de repintar los juncos');
  assert.ok(paseo.area<372000);
  assert.equal(paseo.anchoReal,3*paseo.ancho,'mantener el detalle de las caras a tres píxeles por punto');
  const medidas=await p.evaluate(async()=>{
    const recurso=performance.getEntriesByType('resource').find(e=>e.name.includes('/arte-calle-viva.js'));
    const {telar}=await import(recurso.name);
    const ropa=telar({calle:{u:4},programa:{}},3,document.createElement('div'));
    const ctx=document.createElement('canvas').getContext('2d');
    const lienzos=new Set(),anchos=[];
    ctx.drawImage=l=>{lienzos.add(l);anchos.push(l.width);};
    function pintar(k,fase=0,tipo='guia'){
      ropa.pintar(ctx,{tipo,k,fase,rol:1,x:8,y:10,lado:1,luz:1,marcha:true});
    }
    pintar(.5);
    pintar(1);
    pintar(.5);
    const repetido=lienzos.size;
    for(const tipo of ['guia','mameluco','chico','grande','lino','alba','docente','gato','tren','plato','libro','mapa']){
      for(let i=0;i<10;i++)pintar(1,i*Math.PI/5,tipo);
    }
    const vivos=()=>[...lienzos].filter(l=>l.width>1).reduce((n,l)=>n+l.width*l.height,0);
    const area=vivos();
    ropa.liberar();
    return {anchos:anchos.slice(0,3),repetido,area,final:vivos()};
  });
  assert.deepEqual(medidas.anchos,[96,192,96],'el guía cambia de escala entre calle, muelle y mesa');
  assert.equal(medidas.repetido,2);
  assert.ok(medidas.area<=1250000,'los disfraces dejan de ocupar memoria al pasar el turno');
  assert.equal(medidas.final,0);
  assert.equal(await calle.count(),1);
  assert.deepEqual(errores,[]);
  await cerrar();
  console.log('326 · Se conserva el lance al cambiar de ancho, cambia la hora durante el paseo y se acotan las texturas');
}finally{await b.close();s.parar();}
