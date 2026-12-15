// 362 · El primer saldo y su cubierta funcionan sin el resto de los cálculos.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b=await chromium.launch(), s=await servidor('portafolio');
try {
  for (const caso of ['personal','lectura','discreto','tv']) {
    const lector=caso==='lectura';
    const {p,cerrar}=await pagina(b,s.url,{
      width:caso==='tv'?1366:390, height:caso==='tv'?768:844, dia:'2026-12-15',
      lector,muestra:true,efectos:'ninguno',
    });
    const recursos=[];
    p.on('request',r=>recursos.push(new URL(r.url())));
    const veces=ruta=>recursos.filter(u=>u.pathname==='/'+ruta).length;
    let soltar;
    const espera=new Promise(fin=>{soltar=fin;});
    await p.route('**/lib.js*',async r=>{await espera;await r.continue();});
    try {
      const tardio=p.waitForRequest('**/lib.js*');
      await p.goto(s.url+(caso==='discreto'?'/#discreto':caso==='tv'?'/#tv':'/'),{waitUntil:'domcontentloaded'});
      const peticion=await tardio;
      const clave=new URL(peticion.url()).search;
      assert.match(clave,/^\?v=[a-f0-9]+$/);
      assert.equal(recursos.find(u=>u.pathname==='/calculos-portada.js')?.search,clave);
      assert.equal(await p.locator('#principal').evaluate(e=>e.inert),true);
      assert.equal(await p.locator('#m-yo').count(),0);
      if(caso==='discreto'){
        await p.waitForSelector('#d-privado[open]');
        assert.ok(await p.locator('#s-saldo-v').isHidden());
        assert.doesNotMatch(await p.locator('body').ariaSnapshot(),/sats|1,211,769/);
      }else{
        // Tomar la marca antes de soltar la descarga detecta si la cifra
        // vuelve a depender de lib.js, sin imponer un límite de milisegundos.
        assert.ok(await p.evaluate(()=>performance.getEntriesByName('libro:saldo').length));
        if(caso!=='tv'){
          assert.equal(await p.textContent('#t-saldo'),lector?'Saldo del libro':'Tu saldo');
          assert.equal(await p.textContent('#s-unidad'),'sats');
          await p.tap('#s-saldo-v');
          assert.equal(await p.textContent('#s-unidad'),'BTC');
          await p.tap('#s-ocultar');
          await p.waitForSelector('#d-privado[open]');
          assert.ok(await p.locator('#s-saldo-v').isHidden());
          await p.tap('#pr-abrir');
          assert.equal(await p.textContent('#s-unidad'),'BTC');
        }
      }
      soltar();
      await p.waitForFunction(()=>document.querySelector('#sk-cards').hidden);
      if(caso==='discreto'){
        assert.ok(await p.locator('#s-saldo-v').isHidden());
        await p.click('#pr-abrir');
      }else if(caso==='tv')await p.waitForSelector('html[data-tv] #m-yo');
      else assert.equal(await p.textContent('#s-unidad'),'BTC');
      await p.waitForSelector('#montana #m-yo',{state:'attached'});
      // La URL versionada también se conserva en la reexportación.
      assert.ok(await p.evaluate(async v=>{
        const a=await import('/calculos-portada.js'+v), b=await import('/lib.js'+v);
        return a.resumen===b.resumen && a.hoyISO===b.hoyISO && a.serieValor===b.serieValor;
      },clave));
      for(const ruta of ['calculos-portada.js','lib.js','api/compras','api/yo','api/precio']){
        assert.equal(veces(ruta),1,caso+' · '+ruta);
      }
      console.log('362 · '+caso+' · saldo independiente, versión y consultas únicas');
    }finally{soltar();await cerrar();}
  }
}finally{await b.close();s.parar();}
