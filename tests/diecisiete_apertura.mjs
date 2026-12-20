// 382 · Separar la silueta, el saldo y la hoja completa sin depender de la velocidad del equipo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for (const [width,height,unidad,letra=''] of [
    [320,568,'sats'], [412,823,'sats'], [1440,900,'sats'],
    [390,844,'btc'], [320,640,'usd','muy-grande'], [844,390,'usd'],
  ]) {
    const {p,cerrar}=await pagina(b,s.url,{width,height,config:{unidad,letra},muestra:true,dia:'2026-12-12'});
    p.setDefaultTimeout(30000);
    let mostrar,terminar;
    const saldo=new Promise(fin=>{mostrar=fin;}), hoja=new Promise(fin=>{terminar=fin;});
    await p.route('**/saldo.js*',async ruta=>{await saldo;await ruta.continue();});
    await p.route('**/styles.css*',async ruta=>{await hoja;await ruta.continue();});
    const medir=()=>p.evaluate(()=>{
      const caja=id=>document.getElementById(id).getBoundingClientRect();
      const precio=caja('cotizacion'),cifra=caja('s-sats');
      const icono=document.querySelector('.cot-moneda').getBoundingClientRect();
      return {
        y:caja('s-valor').y,x:precio.x,unidad:document.getElementById('s-unidad').textContent,
        dentro:icono.left>=precio.left-1 && caja('precio').right<=precio.right+1 &&
          precio.right<=innerWidth+1 && cifra.right<=innerWidth+1,
      };
    });
    try {
      const cabecera=Promise.all(['yo','compras','precio'].map(nombre=>
        p.waitForResponse(r=>new URL(r.url()).pathname==='/api/'+nombre)));
      await p.goto(s.url+'/?motor=svg',{waitUntil:'commit'});
      await p.waitForSelector('.sk-grande');
      await cabecera;
      await p.evaluate(()=>document.fonts.ready);
      const antes=await medir();
      assert.equal(antes.unidad,'','No adelantar sats si se ha elegido BTC o USD');
      assert.ok(antes.dentro,JSON.stringify({width,antes}));
      await p.locator('#s-saldo-v').evaluate(el=>el.focus());
      assert.equal(await p.locator('#s-saldo-v:focus').count(),0);
      mostrar();
      await p.waitForFunction(()=>performance.getEntriesByName('libro:saldo').length>0);
      const listo=await medir();
      assert.equal(listo.unidad,unidad==='sats'?'sats':unidad.toUpperCase());
      assert.ok(listo.dentro,JSON.stringify({width,listo}));
      if (unidad==='sats') {
        // Esta muestra tiene siete cifras. Usar el mismo alto evita un salto
        // de unos 26 a 38 px entre la silueta y el primer saldo.
        assert.ok(Math.abs(antes.y-listo.y)<2,JSON.stringify({width,antes,listo}));
        if (width>=400) assert.ok(Math.abs(antes.x-listo.x)<3,JSON.stringify({width,antes,listo}));
      }
      await p.locator('#s-saldo-v').focus();
      await p.keyboard.press('Enter');
      const despues=await p.textContent('#s-unidad');
      assert.notEqual(despues,listo.unidad);
      terminar();
      await p.waitForSelector('#m-yo');
      assert.equal(await p.textContent('#s-unidad'),despues);
      console.log(width,height,unidad,Math.round(antes.y),Math.round(listo.y),despues);
    } finally {
      mostrar(); terminar();
      await cerrar();
    }
  }
} finally {s.parar();await b.close();}
