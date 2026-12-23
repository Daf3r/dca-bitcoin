// 210 · El mirador en libros cortos y largos, con teclado, lector y letra ampliada.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import axe from 'axe-core';
import {comprobarToque, pagina, servidor} from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('portafolio');
try {
  for (const width of [390, 320, 1440]) {
    const {p, abrir, foto, cerrar} = await pagina(b, s.url, {
      width, height: 852, muestra:true, dia:'2026-12-12', hora:width === 1440 ? '21' : '16',
      tema:width === 320 ? 'claro' : 'oscuro', lector:width === 320,
      config:width === 320 ? {letra:'muy-grande'} : {}
    });
    p.setDefaultTimeout(35000);
    const tarjeta = p.locator('.rep-const'), semanas = p.locator('#semanas');
    const disparar = async nombre => {
      await tarjeta.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await p.waitForSelector('#const-mirador .cs-cara',{state:'attached'});
      await semanas.evaluate(el=>Promise.allSettled([...el.children].flatMap(h=>h.getAnimations().map(a=>a.finished))));
      await foto(nombre+'-'+width);
      if (process.env.CAPTURAS) await tarjeta.screenshot({path:process.env.CAPTURAS+'/'+nombre+'-ficha-'+width+'.png'});
      assert.ok(await tarjeta.evaluate(el=>{
        const rect = s => el.querySelector(s).getBoundingClientRect();
        return el.scrollWidth <= el.clientWidth+1 && document.documentElement.scrollWidth <= innerWidth+1 &&
          rect('#semanas').bottom <= rect('#sem-det').top && rect('#sem-det').bottom <= rect('#const-hito').top;
      }),nombre+' '+width);
    };
    try {
      if(width === 320) await p.emulateMedia({reducedMotion:'reduce'});
      await abrir();
      // La reserva debe medir lo mismo que las huellas al acercarse,
      // aun con letra ampliada y con una semana que cambia de fila.
      const comprobarReserva = async () => {
        const medidas = await semanas.evaluate(el => {
          if (!CSS.supports('content-visibility','auto') || !CSS.supports('contain-intrinsic-block-size','1px')) return null;
          const alto = valor => {
            el.style.contentVisibility = valor;
            return el.getBoundingClientRect().height;
          };
          const modo = getComputedStyle(el).contentVisibility;
          const reserva = alto('hidden'), visible = alto('visible');
          el.style.removeProperty('content-visibility');
          return { modo, reserva, visible, semanas:el.childElementCount };
        });
        if (medidas) {
          assert.ok(Math.abs(medidas.reserva - medidas.visible) < 1, JSON.stringify(medidas));
          assert.equal(medidas.modo,'auto');
        }
      };
      await comprobarReserva();
      const altura = await tarjeta.evaluate(el=>el.offsetHeight);
      if(width===390) {
        const arranque=await tarjeta.evaluate(el=>({
          lejos:el.getBoundingClientRect().top>innerHeight+320,
          rastro:el.querySelector('#semanas').classList.contains('entra'),
          dibujo:!!el.querySelector('.cs-cara'),
          huellas:el.querySelectorAll('#semanas i').length,
        }));
        assert.deepEqual(arranque,{lejos:true,rastro:false,dibujo:false,huellas:52});
      }
      await disparar('constancia');
      await comprobarToque(p, ['#sem-ant', '#sem-sig']);
      assert.equal(await tarjeta.evaluate(el=>el.offsetHeight),altura);
      assert.ok(await semanas.evaluate(el=>el.classList.contains('entra')));
      assert.equal(await p.locator('#const-mirador .cs-cara').count(),1);
      assert.ok(await p.locator('#const-hito progress').count() === 2);
      assert.equal(await p.locator('#const-mirador svg').count(), 1);
      await p.evaluate(axe.source);
      const errores = await p.evaluate(async()=> (await axe.run('.rep-const',{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}
      })).violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes[0]?.failureSummary]));
      assert.deepEqual(errores, []);
      if(width === 320) assert.equal(await p.locator('#const-mirador .cs-foto').evaluate(el=>el.getAnimations().length),0);
      await semanas.focus();
      for(const id of ['sem-ant','sem-sig','sem-abrir']){
        await p.keyboard.press('Tab');
        assert.equal(await p.evaluate(()=>document.activeElement.id),id);
      }
      await semanas.press('Home');
      assert.equal(await semanas.getAttribute('aria-valuenow'),'1');
      await semanas.press('ArrowRight');
      assert.equal(await semanas.getAttribute('aria-valuenow'),'2');
      await p.click('#sem-ant');
      assert.equal(await semanas.getAttribute('aria-valuenow'),'1');
      await p.click('#sem-sig');
      assert.equal(await semanas.getAttribute('aria-valuenow'),'2');
      await semanas.press('End');
      assert.equal(await semanas.getAttribute('aria-valuenow'),await semanas.getAttribute('aria-valuemax'));
      if(width === 390) {
        const simular = async () => {
          const modulo = nombre => import(document.querySelector('link[href^="/'+nombre+'.js"]').href);
          const [{R,fijarR},{resumen,sumarDias},{pintarReportes}] = await Promise.all(['estado','lib','reportes'].map(modulo));
          const fecha='2026-12-12';
          const compras = Array.from({length:30},(_,i)=>({
            ...R.items[0],tipo:'compra',id:i+1,fecha:sumarDias(fecha,Math.floor(i*42/29)-42),extra:false,
            sats:24000+i*250,monto:17+i*.25
          }));
          fijarR(resumen(compras,77598,fecha));
          pintarReportes();
        };
        await p.evaluate(simular);
        await p.locator('#semanas').evaluate(el=>el.blur());
        await comprobarReserva();
        await disparar('constancia-siete');
        assert.equal(await semanas.locator('i.con').count(),7);
        assert.equal(await p.innerText('#const-racha'),'7');
        assert.equal(await p.locator('#const-hito progress').first().evaluate(el=>el.value),30);
        // Ampliar el libro solo en la pestaña. No hay escrituras en el servidor.
        await p.evaluate(async()=>{
          const modulo = nombre => import(document.querySelector('link[href^="/'+nombre+'.js"]').href);
          const [{R,fijarR},{resumen,sumarDias},{pintarReportes}] = await Promise.all(['estado','lib','reportes'].map(modulo));
          const fecha='2026-12-12';
          const compras = Array.from({length:53},(_,i)=>({
            ...R.items[0],tipo:'compra',id:i+1,fecha:sumarDias(fecha,(i-52)*7),extra:i===52
          })).filter(c=>c.id!==50);
          fijarR(resumen(compras,77598,fecha));
          pintarReportes();
        });
        assert.equal(await semanas.locator('i').count(),52);
        assert.equal(await semanas.locator('i.extra').count(),1);
        await semanas.press('End');
        assert.match(await semanas.getAttribute('aria-valuetext'),/compra extra/);
        await comprobarReserva();
        await disparar('constancia-anual');
        await semanas.locator('i:not(.con,.extra)').first().click();
        assert.match(await p.innerText('#sem-det'),/Sin compras/);
        assert.equal(await p.isVisible('#sem-abrir'),false);
      }
      console.log('OK · Constancia', width);
    } finally { await cerrar(); }
  }
} finally { await b.close(); s.parar(); }
