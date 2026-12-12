import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch(), srv = await servidor('vacio',process.env.REFERENCIA);
try {
  const {p, abrir, cerrar} = await pagina(browser,srv.url,{width:430,efectos:'ninguno',dia:'2026-12-12'});
  await abrir();
  await p.evaluate(() => {
    const real = window.fetch.bind(window);
    window.intentos = [];
    window.fetch = async (url,opts) => {
      const r = await real(url,opts);
      if (opts?.method === 'POST' && ['/api/compras','/api/traslados'].includes(url)) {
        window.intentos.push([opts.headers['Idempotency-Key'],r.status,opts.body]);
        if (r.status === 201) {
          if (window.intentos.length===1) throw new TypeError('Se perdió la respuesta');
          if (window.intentos.length===2) return r;
          if (window.intentos.length===3) return new Response('{"id":',{status:201});
          return new Response('{}',{status:201});
        }
      }
      return r;
    };
  });
  for (const [tipo,sats] of [['compra','100000'],['venta','10000'],['traslado','50000']]) {
    await p.evaluate(async t => (await import(document.querySelector('link[href*="/hoja.js"]').href)).abrirHoja(null,t),tipo);
    await p.fill('#h-sats',sats);
    await p.click('#guardar');
    await p.waitForFunction(()=>!document.querySelector('#guardar[aria-busy="true"]') && document.querySelector('#hoja-error').textContent);
    assert.match(await p.innerText('#hoja-error'),/confirmación/);
    if(tipo==='compra') await p.evaluate(async()=>{
      const { S }=await import(document.querySelector('link[href*="/estado.js"]').href);
      S.precio+=25000;
    });
    await p.click('#guardar');
    await p.waitForSelector('#hoja',{state:'hidden'});
    const numeros=await p.evaluate(()=>window.intentos.slice(-2).map(([_,s])=>s));
    assert.deepEqual(numeros,[201,200],tipo+' debe recuperar la misma fila');
    await p.waitForTimeout(300);
    await p.keyboard.press('Escape');
  }
  const [intentos,c,t] = await p.evaluate(async()=>[window.intentos,await (await fetch('/api/compras')).json(),await (await fetch('/api/traslados')).json()]);
  assert.deepEqual(intentos.map(x=>x[1]),[201,200,201,200,201,200]);
  assert.equal(new Set(intentos.map(x=>x[0])).size,3);
  for(const i of [0,2,4]) assert.equal(intentos[i][2],intentos[i+1][2]);
  assert.equal(c.length,2);
  assert.equal(t.length,1);
  await cerrar();
  console.log('116 · Sin duplicados al perderse tres respuestas después del guardado.');
} finally { srv.parar(); await browser.close(); }
