// 343 · Precios de apertura, de reserva y en vivo en el mismo dispositivo.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const b=await chromium.launch(),s=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(b,s.url,{width:320,height:700,muestra:true,tema:'oscuro',efectos:'ninguno',config:{unidad:'usd',letra:'muy-grande'}});
  p.setDefaultTimeout(40000);
  await p.route('**/api/precio',q=>q.fulfill({status:503,json:{error:'Sin cotización'}}));
  await abrir();
  const unidad=()=>p.textContent('#s-unidad');
  assert.equal(await unidad(),'sats');
  const aire=await p.evaluate(()=>{
    const caja=selector=>document.querySelector(selector).getBoundingClientRect();
    return [caja('.saldo-k').top-caja('#cuenta-btn').bottom,caja('#cotizacion').left-caja('#s-ocultar').right];
  });
  assert.ok(aire.every(n=>n>=1),'cuenta, ojo y cotización en 320 px con letra máxima '+aire);
  await p.locator('#s-saldo-v').press('Enter');
  assert.equal(await unidad(),'BTC','el primer toque parte de lo que se ve al abrir sin precio');
  assert.match(await p.textContent('#s-saldo-ayuda'),/en sats/);
  assert.match(await p.textContent('#s-valor'),/sats/);
  await p.locator('#s-saldo-v').press('Space');
  assert.equal(await unidad(),'sats');

  const resultado=await p.evaluate(async()=>{
    const modulo=n=>import(document.querySelector('link[href^="/'+n+'.js"]').href);
    const {S,R}=await modulo('estado'),{pintarSaldo,pintarPrecio}=await modulo('saldo');
    const ver=id=>document.getElementById(id);
    const ahora=Date.now(),dia=i=>new Date(ahora-864e5*i).toISOString().slice(0,10);
    const cierres=[4,3,2,1].map(i=>[dia(i),80000]);
    Object.assign(S,{precio:80500,precioTs:ahora-900000,viejo:true,errorPrecio:false,historico:cierres,fuente:'Coinbase'});
    Object.assign(R,{valor:R.sats/1e8*S.precio,gan:-.00002,pct:-.0000004});
    pintarPrecio();
    pintarSaldo();
    ver('s-saldo-v').click();
    ver('s-saldo-v').click();
    const cambio=ver('precio-24'),etiqueta=ver('s-unidad');
    const pulso=()=>[etiqueta.dataset.vivo,ver('s-saldo-ayuda').textContent,cambio.hidden,cambio.textContent];
    const gan=()=>document.querySelector('.sd-gan span');
    const antiguo=pulso(), cero=[gan().dataset.tono,gan().innerText,gan().querySelectorAll('svg').length];
    Object.assign(S,{viejo:false,errorPrecio:true});
    pintarPrecio();
    const corte=pulso();
    Object.assign(S,{precioTs:ahora,errorPrecio:false,historico:cierres.slice(0,-1)});
    Object.assign(R,{gan:-.02,pct:-.002});
    pintarPrecio();
    pintarSaldo();
    const hueco=pulso(), centavos=[gan().dataset.tono,gan().innerText];
    S.historico=cierres;
    pintarPrecio();
    const vivo=pulso(), flecha=cambio.firstElementChild;
    pintarPrecio();
    const misma=flecha===cambio.firstElementChild;
    S.precio=79999;
    pintarPrecio();
    const plano=cambio.innerText;
    S.errorPrecio=true;
    pintarPrecio();
    return {antiguo,corte,cero,hueco,centavos,vivo,misma,plano,sinRed:pulso()};
  });
  for(const [marca,ayuda,oculto,texto] of [resultado.antiguo,resultado.corte,resultado.sinRed]){
    assert.equal(marca,'');
    assert.match(ayuda,/último precio/);
    assert.ok(oculto && !texto);
  }
  assert.equal(resultado.cero[0],'');
  assert.doesNotMatch(resultado.cero[1],/[−+-]/);
  assert.equal(resultado.cero[2],0);
  assert.ok(resultado.hueco[2],'el cierre de anteayer no sirve para comparar con ayer');
  assert.equal(resultado.centavos[0],'baja');
  assert.match(resultado.centavos[1],/−\$0\.02/);
  assert.doesNotMatch(resultado.centavos[1],/−0\.0%/);
  assert.equal(resultado.vivo[0],'1');
  assert.match(resultado.vivo[1],/en vivo/);
  assert.equal(resultado.vivo[2],false);
  assert.match(resultado.vivo[3],/\+0\.6% vs ayer/);
  assert.ok(resultado.misma);
  assert.equal(resultado.plano.trim(),'• 0.0% vs ayer');

  const tapar=p.locator('#s-ocultar');
  await tapar.press('Enter');
  await p.keyboard.press('Escape');
  for(const recarga of [false,true]){
    if(recarga) await p.reload({waitUntil:'domcontentloaded'});
    await p.waitForSelector('#d-privado[open]');
    assert.equal(await p.title(),'Libro DCA');
    assert.ok(await p.locator('#s-saldo-v').isHidden());
    assert.match(p.url(),/#discreto$/);
    assert.doesNotMatch(await p.locator('body').ariaSnapshot(),/sats|1,211,769/);
  }
  await p.click('#pr-abrir');
  assert.ok(await tapar.evaluate(el=>el===document.activeElement));
  assert.ok(await p.locator('#s-saldo-v').isVisible());
  await cerrar();
  console.log('343 · Primer toque, cotización antigua, cierre ausente, centavos, reserva, cubierta y teclado');
}finally{await b.close();s.parar()}
