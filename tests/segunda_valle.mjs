// Pruebas sobre un libro aislado. CAPTURAS es opcional.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
const srv = await servidor();
try {
  const {p,abrir,foto,cerrar}=await pagina(browser,srv.url);
  await abrir();
  await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
  assert.equal(await p.locator('#lienzo svg,#v-lienzo svg,#s-lienzo svg,#c-lienzo svg').count(),0);
  const tab=async t=>p.click('#pestanas button[data-pestana="'+t+'"]');
  await tab('graficos');
  await p.waitForSelector('#lienzo svg');
  await p.click('#g-ampliar');
  await p.waitForSelector('#dg-lienzo svg');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#dg-lienzo svg',{state:'detached'});
  for (const [vista,id] of [['sats','s'],['costo','c'],['valor','v']]) {
    await p.click('#vistas [data-vista="'+vista+'"]');
    await p.waitForSelector('#'+id+'-lienzo svg');
  }
  await tab('resumen');
  await p.waitForTimeout(600);
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await foto('93-resumen');
  console.log('93 · Gráficos bajo demanda, ampliación y regreso');
  await p.click('#m-pueblo');
  await p.waitForSelector('#d-pueblo[open] .caminata');
  await p.waitForTimeout(1820);
  // (494) Los tres son fotos del valle, cada una con su sombra. Respiran a destiempo.
  const familia=await p.locator('.caminata .pu-saluda').evaluateAll(l=>Promise.all(l.map(async e=>{
    const i=new Image(); i.src=getComputedStyle(e).backgroundImage.slice(5,-2); await i.decode();
    return {foto:new URL(i.src).pathname,x:e.getBoundingClientRect().right,entera:i.naturalWidth>100,pausa:getComputedStyle(e).animationDelay.split(',')[0]};
  })));
  // En el HTML van de derecha a izquierda, por las sombras; en la foto, el de la camisita queda a la izquierda.
  familia.sort((a,b)=>a.x-b.x);
  assert.deepEqual(familia.map(o=>o.foto),['camisita','guia','chiquitin'].map(q=>`/foto-pueblo-plaza-${q}.webp`));
  assert.equal(new Set(familia.map(o=>o.pausa)).size,3);
  assert.ok(familia.every(o=>o.entera));
  await foto('94-familia');
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await p.locator('.caminata').evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
  console.log('94 · La familia saluda y reposa');
  await p.keyboard.press('Escape');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>window.libroCielo.fijarHora(5));
  await p.click('#m-pueblo');
  assert.doesNotMatch(await p.innerText('#pu-texto'), /\btarde\b/);
  await p.click('#pu-despues');
  await p.waitForSelector('[data-reparto="horno"]');
  await foto('96-horno');
  await p.evaluate(()=>window.libroCielo.fijarHora(6.5));
  await p.waitForSelector('[data-reparto="reparto"]');
  await p.waitForTimeout(2250);
  await foto('96-pan');
  await p.click('#pu-antes');
  assert.match(await p.innerText('#pu-texto'), /saludan junto a la fuente/);
  const paseo=await p.locator('#pu-paisaje .caminata').elementHandle();
  await p.evaluate(()=>window.libroCielo.fijarHora(7.25));
  assert.ok(await paseo.evaluate(e=>e.isConnected),'El cambio de turno de las siete no reinicia el saludo');
  assert.equal(await p.locator('.pu-entrega').count(),0);
  await p.evaluate(()=>window.libroCielo.fijarHora(7.5));
  assert.equal(await p.locator('.pu-entrega').count(),1,'El pan llega a las 7:30 sin salir de la plaza');
  assert.match(await p.innerText('#pu-texto'), /recibe el pan/);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'pu-antes');
  await p.waitForTimeout(2560);
  await foto('96-entrega');
  assert.match(await p.locator('.pu-entrega').evaluate(e=>getComputedStyle(e).backgroundImage),/foto-pueblo-plaza-entrega\.webp\?v=/);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(250);
  const salida=await p.evaluate(()=>{
    const a=document.querySelector('.via-convoy').getAnimations().find(a=>a.animationName==='via-tren');
    const t=a.effect.getComputedTiming();
    a.currentTime=t.delay+t.duration*.82;
    document.dispatchEvent(new Event('libro:salida-tren'));
    const fuera=a.effect.getComputedTiming().progress;
    a.currentTime=t.delay+t.duration*.23;
    document.dispatchEvent(new Event('libro:salida-tren'));
    return [fuera,a.effect.getComputedTiming().progress];
  });
  assert.ok((salida[0]<.01||salida[0]>.99)&&Math.abs(salida[1]-.23)<.01,JSON.stringify(salida));
  console.log('96 · Horno, reparto, entrega y tren sin saltos');
  await p.evaluate(()=>window.libroCielo.fijarHora(13));
  await p.waitForSelector('#m-fauna[data-visita="bandada"]');
  await p.click('#m-fauna');
  await p.waitForSelector('#fa-animal .foto-fauna-bandada');
  await p.waitForTimeout(1680);
  await foto('97-pericos');
  await p.click('#fa-marca');
  await p.click('#fa-lista [data-especie="colibri"]');
  await p.click('#fa-lista [data-especie="bandada"]');
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('libro.fauna.vistas'))),{bandada:'2026-03-10'});
  assert.equal(await p.locator('#m-laguna').evaluate(e=>e.getAnimations({subtree:true}).some(a=>a.playState==='running')),false);
  await p.keyboard.press('Escape');
  await p.evaluate(()=>window.libroCielo.fijarHora(21));
  await p.waitForSelector('#m-fauna[data-visita="buho"]');
  assert.equal(await p.locator('#m-laguna[data-bandada]').count(),0);
  console.log('97 · Avistamiento único, pausa y relevo de noche');
  await p.evaluate(()=>{
    window.libroCielo.fijarHora(16);
    window.libroCielo.elegirClima('aguacero');
  });
  await p.waitForSelector('html[data-suelo="saltos"]');
  await p.click('#m-pueblo');
  await p.waitForSelector('.pu-estacion');
  await p.waitForTimeout(2850);
  await foto('98-alero');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(600);
  const ritmo=await p.evaluate(()=>['.v-brote','.tu-lluvia','.ribera-reflejo'].map(s=>{
    const e=document.querySelector('#montana '+s);
    return e?[getComputedStyle(e).animationDuration,getComputedStyle(e).animationDelay]:null;
  }));
  assert.equal(ritmo[0][0],'5.6s');
  assert.equal(ritmo[0][0],ritmo[2][0]);
  assert.notEqual(ritmo[0][1],ritmo[2][1]);
  await foto('98-lluvia');
  await p.evaluate(()=>window.libroCielo.fijarHora(18));
  await p.waitForSelector('html[data-suelo="charcos"]');
  await foto('98-escampa');
  await p.evaluate(()=>window.libroCielo.fijarHora(21.5));
  assert.equal(await p.locator('html[data-suelo="charcos"]').count(),0);
  console.log('98 · Ráfaga, refugio de lluvia, bruma y secado',ritmo);
  await cerrar();
}finally{
  srv.parar();
  await browser.close();
}
