// 136 · Se emulan el ciclo de vida y el modo de presentación. Esto no
// representa la suspensión del proceso ni una instalación en iOS o Android.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina,servidor } from './segunda_base.mjs';
const browser=await chromium.launch();
try {
  for (const instalada of [false,true]) {
    const srv=await servidor('anio');
    try {
      const {p,abrir,cerrar}=await pagina(browser,srv.url,{width:430,height:873,tema:'oscuro',efectos:'todos'});
      await p.addInitScript(instalada=>{
        if (instalada) {
          const real=window.matchMedia.bind(window);
          window.matchMedia=q=>q==='(display-mode: standalone)'?real('all'):real(q);
        }
        const programar=window.setInterval.bind(window),borrar=window.clearInterval.bind(window);
        const relojes = new Map();
        window.setInterval=(f,ms,...args)=>{
          const id=programar(f,ms,...args);
          if (ms>=5000) relojes.set(id,ms);
          return id;
        };
        window.clearInterval=id=>{relojes.delete(id);borrar(id);};
        window.relojes=()=>[...relojes.values()].sort();
      },instalada);
      await abrir();
      const inicial=await p.evaluate(()=>performance.getEntriesByName('libro:saldo')[0].startTime);
      await abrir();
      await p.waitForFunction(()=>!document.querySelector('#m-yo.anda'));
      await p.waitForTimeout(750);
      const caliente=await p.evaluate(()=>performance.getEntriesByName('libro:saldo')[0].startTime);
      await p.click('#s-ocultar');
      await p.waitForSelector('#d-privado[open]');
      const antes=await p.evaluate(async()=>{
        const {R}=await import(document.querySelector('link[href*="/estado.js"]').href);
        return {relojes:window.relojes(),saldo:R.sats,titulo:document.title};
      });
      const tiempos=[];
      for (let i=0;i<3;i++) {
        const r=await p.evaluate(async i=>{
          const estado=await import(document.querySelector('link[href*="/estado.js"]').href);
          const mover=hidden=>{
            Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
            Object.defineProperty(document,'visibilityState',{configurable:true,value:hidden?'hidden':'visible'});
            document.dispatchEvent(new Event('visibilitychange'));
          };
          document.querySelector('#pr-abrir').focus();
          mover(true);
          window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
          const origen=estado.R.sats;
          const alta=await fetch('/api/compras',{method:'POST',headers:{'Content-Type':'application/json','X-Libro':'1'},body:JSON.stringify({fecha:'2026-01-03',monto:4,sats:4000+i})});
          if (!alta.ok) throw Error('Error en el libro sintético');
          const t=performance.now();
          mover(false);
          window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
          document.dispatchEvent(new Event('visibilitychange'));
          delete document.hidden;
          delete document.visibilityState;
          while(estado.R.sats===origen){
            if (performance.now()-t>10000) throw Error('Saldo sin actualizar');
            await new Promise(r=>requestAnimationFrame(r));
          }
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const lecturas=performance.getEntriesByType('resource').filter(x=>x.startTime>=t&&new URL(x.name).pathname==='/api/compras').length;
          return {saldo:estado.R.sats,ms:Math.round(performance.now()-t),relojes:window.relojes(),
            foco:document.activeElement.id,privada:document.querySelector('#d-privado').open,titulo:document.title,lecturas,
            osos:document.querySelectorAll('#m-yo').length,fecha:window.libroCielo.dia()};
        },i);
        assert.equal(r.saldo,antes.saldo+4000*(i+1)+i*(i+1)/2);
        assert.equal(r.lecturas,1);
        assert.equal(r.foco,'pr-abrir');
        assert.equal(r.titulo,antes.titulo);
        assert.ok(r.privada);
        assert.equal(r.fecha,'2026-03-10');
        assert.equal(r.osos,1);
        assert.deepEqual(r.relojes,antes.relojes);
        tiempos.push(r.ms);
      }
      await p.click('#pr-abrir');
      await p.waitForSelector('#s-ocultar:focus');
      console.log(JSON.stringify({instaladaEmulada:instalada,frio:Math.round(inicial),caliente:Math.round(caliente),regresos:tiempos}));
      // El precio puede estar reconectando cuando se vuelve por segunda vez.
      // No debe bloquear la validación del libro ni disparar otra cotización.
      if (!instalada) {
        let liberar, precios=0;
        const espera = new Promise(resolve=>{ liberar=resolve; });
        await p.route('**/api/precio', async ruta=>{ precios++; await espera; await ruta.continue(); });
        const volver = () => p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
        try {
          await Promise.all([p.waitForRequest('**/api/precio'), p.waitForResponse('**/api/compras'),volver()]);
          await p.waitForTimeout(500);
          const [respuesta] = await Promise.all([p.waitForResponse('**/api/compras',{timeout:4500}),volver()]);
          assert.equal(respuesta.status(),304);
          assert.equal(precios,1);
        } finally {
          liberar();
          await p.unrouteAll({behavior:'wait'});
        }
      }
      await cerrar();
    } finally {srv.parar();}
  }
} finally {await browser.close();}
