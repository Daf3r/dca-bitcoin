// 107 · Estados que añaden los campamentos 93–106 a la auditoría general.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axe from 'axe-core';
import { pagina, servidor } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

const browser=await chromium.launch(),srv=await servidor('mil');
const fallos=[];
let estados=0;
try{
  // Las lecturas iniciales no esperan a la descarga de las fórmulas.
  // No se anticipan cifras y los consumidores comparten cada respuesta.
  const inicio=await pagina(browser,srv.url,{lector:true});
  const rutas=['/api/yo','/api/precio','/api/compras'];
  const pedidas=[];
  let retenida=false,soltar;
  const falta=new Promise(resolve=>{soltar=resolve;});
  await inicio.p.route('**/lib.js?*',async ruta=>{
    retenida=true;
    await falta;
    await ruta.continue();
  });
  inicio.p.on('request',r=>{
    const ruta=new URL(r.url()).pathname;
    if(rutas.includes(ruta))pedidas.push(ruta);
  });
  const respuestas=rutas.map(r=>inicio.p.waitForResponse(srv.url+r));
  await inicio.p.goto(srv.url+'/?motor=svg',{waitUntil:'commit'});
  await Promise.all(respuestas);
  assert.ok(await inicio.p.locator('#principal').evaluate(e=>e.inert));
  assert.doesNotMatch(await inicio.p.textContent('#s-sats'),/\d/);
  assert.ok(retenida);
  soltar();
  await inicio.p.waitForSelector('#m-yo',{state:'attached'});
  await inicio.p.waitForFunction(()=>document.querySelector('#sk-cards').hidden);
  assert.deepEqual(pedidas.sort(),rutas.sort());
  console.log('107 · Las tres lecturas avanzan sin lib.js y se consumen una sola vez');
  assert.equal(await inicio.p.locator('#lista .fila').count(),0);
  assert.equal(await inicio.p.locator('#l-ctl').getAttribute('hidden'),null);
  for(let i=0;i<5 && await inicio.p.locator('dialog[open]').count();i++) await inicio.p.keyboard.press('Escape');
  await inicio.p.keyboard.press('/');
  await inicio.p.waitForSelector('#l-buscar:focus');
  assert.ok(await inicio.p.locator('#lista .fila').count()>0);
  await inicio.p.fill('#l-buscar','sin-coincidencias-107');
  await inicio.p.waitForSelector('#l-sin-filtros');
  await inicio.p.click('#l-sin-filtros');
  await inicio.p.waitForSelector('#lista .fila');
  await inicio.cerrar();
  console.log('107 · Movimientos a pedido, búsqueda y regreso a la lista');

  // Mantener la primera composición en espera para poder girar el teléfono.
  const giro=await pagina(browser,srv.url);
  await giro.p.addInitScript(()=>{
    const ceder=scheduler.yield.bind(scheduler);
    scheduler.yield=()=>{
      if(document.getElementById('m-tintas')&&!window.terminar) return new Promise(ok=>{window.terminar=ok;});
      return ceder();
    };
  });
  await giro.p.goto(srv.url+'/?motor=svg',{waitUntil:'domcontentloaded'});
  await giro.p.waitForFunction(()=>!!window.terminar);
  await giro.p.setViewportSize({width:844,height:390});
  await giro.p.waitForSelector('#montana #m-yo',{state:'attached'});
  await giro.p.evaluate(()=>window.terminar());
  await giro.p.waitForFunction(()=>document.querySelector('#sk-cards').hidden);
  await giro.p.waitForTimeout(500);
  assert.ok(await giro.p.evaluate(()=>{
    const svg=document.querySelector('#montana > svg');
    return svg.viewBox.baseVal.width===document.getElementById('montana').clientWidth&&document.querySelectorAll('#m-yo').length===1;
  }));
  await giro.cerrar();
  console.log('107 · El dibujo antiguo no pisa el giro durante la apertura');
  for (const tema of ['oscuro','claro']){
    const {p,abrir,cerrar}=await pagina(browser,srv.url,{width:tema==='claro'?320:390,tema,hora:'21',dia:'2026-12-23'});
    await p.clock.install({time:new Date('2026-12-12T18:00:00Z')});
    const revisar=async nombre=>{
      await p.waitForTimeout(620);
      const resultado=await p.evaluate(async()=>{
        const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']},resultTypes:['violations']});
        return r.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary.slice(0,245)])]);
      });
      estados++;
      if(resultado.length)fallos.push({tema,nombre,resultado});
      console.log(tema,nombre,JSON.stringify(resultado));
    };
    await abrir();
    await p.evaluate(axe.source);
    await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
    await p.click('#m-fauna');
    await p.click('#fa-paseo summary');
    await p.waitForSelector('.fa-destellos');
    await p.click('#fa-seguir');
    await p.click('#fa-seguir');
    await p.click('#fa-seguir');
    await revisar('Tecolote');
    await p.keyboard.press('Escape');
    await p.click('#pestanas [data-pestana="graficos"]');
    await p.click('#ob-atajo');
    await p.click('#ob-comparar summary');
    await p.waitForSelector('#ob-pares td');
    await p.press('#ob-guia','End');
    await revisar('Comparación');
    await p.click('#ob-cerrar');
    await p.click('#pestanas [data-pestana="historia"]');
    await p.click('#dh-anuario');
    await p.click('#an-tab-familia');
    await revisar('Museo');
    await p.click('#an-tab-listado');
    await p.locator('#an-meses th button').first().click();
    await revisar('Movimientos del mes');
    await p.locator('#an-diario li button').first().click();
    await revisar('Comprobante');
    await p.click('#cp-cerrar');
    await p.click('#an-cerrar');
    await p.click('#dh-sec-medallas summary');
    await p.click('#dh-medallas [data-medalla="c10"]');
    await p.click('#med-girar');
    await p.waitForTimeout(750);
    const arbol=await p.locator('#d-medalla').ariaSnapshot();
    assert.ok(arbol.includes('10 compras')&&arbol.includes('número 10 sumó'));
    await revisar('Medalla');
    await p.keyboard.press('Escape');
    await p.click('#cuenta-btn');
    await tocarAjuste(p, '[data-cuenta="clave"]');
    await p.click('#f-clave [type=submit]');
    await revisar('Corregir contraseña');
    await p.keyboard.press('Escape');
    await p.setViewportSize({width:1280,height:720});
    await p.evaluate(async()=>{
      const tv=await import(document.querySelector('link[href^="/tv.js"]').href);
      await tv.entrarTV({pantallaCompleta:false});
    });
    await p.keyboard.press('ArrowLeft');
    await p.keyboard.press('ArrowLeft');
    await p.waitForSelector('.sl-lago');
    await p.keyboard.press('Enter');
    await revisar('Panorámica en pausa');
    await cerrar();
  }
  console.log('107 · '+estados+' estados. '+fallos.length+' con hallazgos.');
  assert.equal(fallos.length,0);
}finally{srv.parar();await browser.close();}
