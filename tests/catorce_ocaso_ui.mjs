import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {servidor,pagina} from './segunda_base.mjs';
import {luzCompartida} from '../app/static/reloj-tv.js';
import { tocarAjuste } from './cuenta.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  for(const [width,segundos,offset] of [[390,86340,-50400000],[1280,86100,36000000],[320,86262,-3600000]]){
    const ctx=await b.newContext({viewport:{width,height:780},timezoneId:offset>0?'America/Los_Angeles':'Asia/Tokyo',
      reducedMotion:width===320?'reduce':'no-preference'});
    const p=await ctx.newPage();
    p.setDefaultTimeout(40000);
    const fallos=[];
    let cerrada=false;
    const pase='A'.repeat(43);
    p.on('request',req=>{
      const u=new URL(req.url());
      if(u.origin!==s.url||u.href.includes(pase))fallos.push('dirección filtrada');
      if(u.pathname.startsWith('/api/')&&u.pathname!=='/api/valle/visita')fallos.push('llamada de cuenta');
    });
    p.on('pageerror',e=>fallos.push(e.message));
    await p.route('**/api/valle/visita',async r=>{
      const cabeceras=await r.request().allHeaders();
      if(cabeceras['x-visita']!==pase||cabeceras.cookie||cabeceras.referer)fallos.push('cabeceras');
      await r.fulfill(cerrada?{status:404,json:{}}:{json:{segundos}});
    });
    await p.clock.setFixedTime(new Date(Date.UTC(2026,11,10,14)+offset));
    await p.goto(s.url+'/visita#'+pase+'.ocaso');
    await p.waitForSelector('#vv-accion');
    assert.equal(p.url(),s.url+'/visita');
    assert.match(await p.textContent('#vv-titulo'),/atardecer/i);
    await p.click('#vv-accion');
    await p.waitForSelector('#vv-escena:not([hidden])');
    const luz=()=>p.evaluate(()=>window.libroCielo.hora());
    const fase=await luz();
    const esperada=width===320?17.85:luzCompartida(segundos*1000);
    assert.ok(Math.abs(fase-esperada)<.09,`Cielo compartido ${width}: ${fase} de ${esperada}`);
    assert.equal(await p.textContent('#am-franja'),'Juntos');
    assert.ok(!await p.evaluate(clave=>[localStorage,sessionStorage,document.documentElement].some(
      x=>(x.outerHTML||JSON.stringify(x)).includes(clave)),pase));
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.textContent('#am-franja'),'Ahora');
    await p.keyboard.press('ArrowLeft');
    assert.equal(await p.textContent('#am-franja'),'Juntos');
    if (width===1280) {
      // Pausar el paisaje nunca extiende la vigencia de la invitación.
      await p.keyboard.press('p');
      assert.equal(await p.getAttribute('#am-pausa','aria-pressed'),'true');
    }
    if (width===320) assert.equal(await p.getAttribute('#am-pausa','aria-disabled'),'true');
    cerrada=true;
    await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await p.waitForSelector('#vv-escena[hidden]',{state:'attached'});
    assert.match(await p.textContent('#vv-titulo'),/terminó/);
    assert.deepEqual(fallos,[]);
    await ctx.close();
    console.log('304 · Ocaso remoto, cambio de luz y revocación',width);
  }
  // La imagen y la copia manual se retiran al vencer, aunque el GET
  // que confirma el cierre tarde en volver.
  const dueno=await pagina(b,s.url,{width:390,height:800,muestra:true});
  try {
    const p=dueno.p;
    let emitida=false,comprobar;
    const espera=new Promise(resolve=>{comprobar=resolve});
    const ahora=Math.floor(Date.now()/1000);
    await p.route('**/api/valle/invitacion',async r=>{
      if(r.request().method()==='POST') {
        emitida=true;
        return r.fulfill({json:{ahora,pase:'A'.repeat(43),activa:{id:'ejemplo',caduca:ahora+5}}});
      }
      if(emitida)await espera;
      return r.fulfill({json:{activa:null,ahora}});
    });
    await dueno.abrir();
    await p.click('#cuenta-btn');
    await tocarAjuste(p, '#dc-invitar-btn');
    await p.click('#pv-crear');
    await p.click('#pv-ocaso');
    await p.click('#pv-qr');
    await p.waitForSelector('#pv-matriz canvas');
    await p.waitForSelector('#dc-invitar[aria-busy=true]');
    try {
      assert.equal(await p.locator('#pv-matriz canvas').count(),0);
      assert.equal(await p.isVisible('#pv-entrega'),false);
    } finally {comprobar();}
    await p.waitForSelector('#pv-crear');
    console.log('303–304 · Retira el código al vencer con la red en espera');
  } finally {await dueno.cerrar();}
} finally {await b.close();s.parar();}
