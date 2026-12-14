import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try{
  const dia='2026-03-10';
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,dia,hora:8.05,
    escala:2,tema:'oscuro',efectos:'ninguno',muestra:true,config:{delDia:dia}});
  const errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  await abrir();
  const vivo='#montana > .v-paseantes',foto='#montana .v-lamina',puerta=p.locator('#m-pueblo');
  const esperar=async(id)=>{
    await p.waitForFunction(([selector,n])=>{
      const g=document.querySelector(selector);
      if(!g?.getAttribute('href')?.endsWith('#pausa-'+n))return false;
      const caja=g.getBoundingClientRect();
      return caja.width>14&&caja.height>10&&caja.y+caja.height<=innerHeight;
    },[foto,id],{timeout:10000});
    assert.equal(await p.locator(vivo).count(),0);
    assert.equal(await p.locator(foto).count(),1);
    assert.equal(await p.locator(foto).evaluate(e=>e.getAnimations({subtree:true}).length),0);
    if(process.env.CAPTURAS){
      const m=await p.locator('#montana').boundingBox();
      await p.screenshot({path:process.env.CAPTURAS+'/324-'+id+'.png',
        clip:{x:m.x,y:m.y+m.height-121,width:295,height:121}});
    }
  };
  await esperar('pesca');
  const antes=await puerta.getAttribute('aria-description');
  assert.match(antes,/pesca|pez|caña/);
  assert.doesNotMatch(antes,/sats|BTC|\$|Luna/);
  assert.equal(await puerta.getAttribute('aria-live'),null);
  assert.ok(!await p.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/calle-viva.js'))),'sin descargar los actores');
  for(const [hora,id,fecha=dia] of [[4,'siesta'],[6,'chocolate'],[10,'pan'],[12,'comal'],[15,'futbol'],
    [15,'paseo','2026-03-14'],[15,'nieve','2026-12-14'],[19,'farol','2026-12-18'],[10,'regalo','2026-12-25']]){
    await p.evaluate(({hora,fecha})=>{
      const c=window.libroCielo;
      c.tiempo=()=>({estado:'despejado'});
      localStorage.setItem('libro.dia',fecha);
      c.fijarHora(hora);
      window.dispatchEvent(new Event('libro:dia'));
    },{hora,fecha});
    await esperar(id);
    assert.ok((await puerta.getAttribute('aria-description')).length>12);
  }
  await p.evaluate(()=>window.libroEfectos.fijar('todos'));
  await p.waitForSelector(vivo+'[data-escena]');
  assert.equal(await p.locator(foto).count(),0);
  assert.match(await puerta.getAttribute('aria-description'),/regalo|Navidad/i);
  async function alDia(fecha,hora){
    await p.evaluate(({fecha,hora})=>{
      localStorage.setItem('libro.dia',fecha);
      window.libroCielo.fijarHora(hora);
      window.dispatchEvent(new Event('libro:dia'));
    },{fecha,hora});
  }
  await alDia('2026-04-03',13);
  await esperar('farol');
  await alDia('2026-11-02',19);
  await esperar('farol');
  await alDia('2026-12-25',10);
  await p.waitForSelector(vivo+'[data-escena]');
  await p.emulateMedia({reducedMotion:'reduce'});
  await esperar('regalo');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.waitForSelector(vivo+'[data-escena]');
  await p.evaluate(()=>window.libroEfectos.fijar('esenciales'));
  await esperar('regalo');
  assert.equal(await p.locator('dialog[open]').count(),0);
  assert.deepEqual(errores,[]);
  await cerrar();
  console.log('324 · Postura del día sin lienzo ni movimiento. Texto discreto y cambio de modo en vivo');
}finally{await b.close();s.parar();}
