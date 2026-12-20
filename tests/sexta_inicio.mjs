// Avisos seguidos y cambio de pantalla sin perder el índice de «Todo junto».
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('anio');
try{
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:430,height:873,dia:'2026-12-12',movil:false});
  p.setDefaultTimeout(35000);
  await abrir();
  const repetido=await p.evaluate(async()=>{
    const {avisar}=await import(document.querySelector('link[href^="/avisar.js"]').href);
    const el=document.querySelector('#aviso');
    const barra=()=>el.getAnimations({subtree:true}).find(a=>a.animationName==='aviso-barra');
    avisar('Primera prueba',null,true,{ms:9000});
    const a=barra();
    if(!a)return false;
    await a.ready;
    avisar('Segunda prueba',null,true,{ms:12000});
    const b=barra();
    const correcta=a!==b&&b?.effect?.getTiming().duration===12000;
    avisar('Aviso de prueba');
    return correcta&&!barra()&&!el.hidden;
  });
  assert.equal(repetido,true);
  const largo=await p.evaluate(async()=>{
    const {avisar}=await import(document.querySelector('link[href^="/avisar.js"]').href);
    const el=document.getElementById('aviso');
    avisar('La montaña se llama «'+'M'.repeat(32)+'».',null,true);
    const dentro=el.scrollWidth<=el.clientWidth+1;
    avisar('Aviso de prueba');
    return dentro;
  });
  assert.ok(largo,'El rótulo largo debe caber también en la confirmación');
  const cambiar=async modo=>p.evaluate(async modo=>{
    const {fijarModoPestanas}=await import(document.querySelector('link[href^="/pestanas.js"]').href);
    fijarModoPestanas(modo);
  },modo);
  const comprobarAviso=()=>p.waitForFunction(()=>{
    const caja=document.querySelector('#aviso').getBoundingClientRect();
    return caja.width>0&&caja.bottom<=innerHeight&&caja.top>0&&['barra','anotar'].every(id=>{
      const r=document.getElementById(id).getBoundingClientRect();
      return !r.width||!r.height||caja.right<=r.left||caja.left>=r.right||caja.bottom<=r.top||caja.top>=r.bottom;
    });
  });
  await p.setViewportSize({width:1600,height:900});
  await comprobarAviso();
  assert.ok(!await p.isVisible('#indice'));
  await p.evaluate(async()=>{
    const {avisar}=await import(document.querySelector('link[href^="/avisar.js"]').href);
    avisar('');
  });
  await cambiar(false);
  const ver=async()=>{
    await p.waitForSelector('#indice a[data-s="grafico"]:visible');
    assert.equal(await p.locator('#indice a:visible').count(),4);
  };
  await ver();
  await p.setViewportSize({width:1280,height:800});
  await p.waitForSelector('#indice',{state:'hidden'});
  await cambiar(true);
  await cambiar(false);
  await p.setViewportSize({width:1600,height:900});
  await ver();
  await p.click('#indice a[data-s="compras"]');
  await p.waitForSelector('#indice [aria-current="true"][data-s="compras"]');
  await cerrar();
  console.log('OK avisos, barra de tiempo, índice, navegación y cambio de anchura');
}finally{await b.close();s.parar()}
