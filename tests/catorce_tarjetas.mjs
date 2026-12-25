// El resumen se ajusta en el propio pie, sin duplicar el contenido del libro.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try {
  for(const [width,height,lector] of [[390,844,false],[320,664,true],[1360,900,false]]) {
    const dia='2026-12-14';
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,lector,dia,hora:11,muestra:true,
      tema:lector?'claro':'oscuro',efectos:lector?'ninguno':'todos',config:{delDia:dia,letra:lector?'muy-grande':''}});
    p.setDefaultTimeout(25000);
    // Libro sintético con una compra en billetera y una salida. Así hay
    // contenido en Billeteras y en Resultado también para quien lee.
    await p.route('**/api/compras', async r=>{
      const respuesta=await r.fetch(), datos=await respuesta.json();
      const primera=datos.find(c=>c.tipo==='compra');
      datos.push({...primera,id:90123,creado:1800000000,tipo:'venta',sats:1000,fecha:'2026-12-12'});
      primera.destino='billetera';
      await r.fulfill({response:respuesta,json:datos});
    });
    await abrir();
    const boton=p.locator('#rt-abrir'), panel=p.locator('#rt-panel'), diario=p.locator('#diario');
    const ver=id=>p.locator(id).isVisible();
    const marca=id=>panel.locator('input[value="'+id+'"]');
    const clave=()=>p.evaluate(()=>localStorage.getItem('libro.tarjetas'));
    const alto=()=>p.evaluate(()=>document.documentElement.scrollHeight);
    const entero=await alto();
    const foco=sel=>p.locator(sel).evaluate(e=>e===document.activeElement);
    assert.ok(await boton.isVisible(),'configurar las tarjetas desde Resumen');
    assert.equal(await clave(),null);
    assert.ok(await diario.isVisible());
    await boton.focus();
    await p.keyboard.press('Enter');
    assert.ok(await panel.isVisible()&&await foco('#rt-abrir'));
    assert.equal(await boton.getAttribute('aria-expanded'),'true');
    assert.ok(await boton.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    }),'la cabecera deja visible el control con el foco');
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    assert.ok(await panel.evaluate(e=>[...e.querySelectorAll('button,label')].every(n=>n.getBoundingClientRect().height>=47.5)));
    assert.equal(await panel.locator('input:checked').count(),4);
    await p.locator('#rt-compacto').focus();
    await p.keyboard.press('Space');
    assert.equal(await p.locator('#rt-compacto').getAttribute('aria-pressed'),'true');
    assert.ok(await foco('#rt-compacto'));
    assert.ok(!await diario.isVisible());
    assert.ok(await ver('#tramo')&&await ver('.rep-const')&&await ver('#balance-mes'));
    assert.ok((await alto())-await panel.evaluate(e=>e.offsetHeight)<entero-170,'menos recorrido');
    assert.equal(await clave(),'diario,ubicacion,capsulas');
    await foto('299-'+width);
    await marca('diario').focus();
    await p.keyboard.press('Space');
    assert.ok(await diario.isVisible());
    assert.equal(await p.locator('#rt-compacto').getAttribute('aria-pressed'),'false');
    assert.equal(await clave(),'ubicacion,capsulas');
    await p.keyboard.press('Escape');
    await panel.waitFor({state:'hidden'});
    assert.ok(await foco('#rt-abrir'));
    await abrir();
    assert.ok(await diario.isVisible());
    // (502) Las billeteras viven en Movimientos y lo escondido sigue escondido allí.
    await p.locator('#pestanas [data-pestana="movimientos"]').click();
    assert.ok(await ver('#compras')&&!await ver('#ubicacion'));
    // El ajuste nunca se impone a una advertencia ni a una carta recién abierta.
    await p.evaluate(()=>{
      const aviso=document.querySelector('#ub-revision');
      aviso.hidden=false;
      // El libro de muestra ya recibió una carta sin leer.
    });
    assert.ok(await ver('#ub-revision'));
    await p.locator('#pestanas [data-pestana="resumen"]').click();
    assert.ok(await ver('.cap-nueva'));
    await p.locator('.cap-nueva').evaluate(e=>e.remove());
    assert.ok(!await ver('#capsulas'));
    await p.locator('#pestanas [data-pestana="historia"]').click();
    assert.ok(!await boton.isVisible()&&!await panel.isVisible());
    await p.locator('#pestanas [data-pestana="resumen"]').click();
    await boton.click();
    await p.locator('#rt-todas').click();
    assert.equal(await clave(),null);
    assert.equal(await panel.locator('input:checked').count(),4);
    assert.ok(await diario.isVisible()&&await p.locator('#ubicacion:not([data-omitida])').count()===1);
    await p.locator('#rt-volver').click();
    await panel.waitFor({state:'hidden'});
    await p.waitForFunction(()=>document.activeElement===document.getElementById('t-tramo')&&document.activeElement.getBoundingClientRect().top>=0);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(lector){
      await p.addInitScript(()=>{
        localStorage.setItem('libro.tarjetas','tramo,principal,desconocida');
        const set=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
          if(k==='libro.tarjetas')throw new Error('modo privado');
          return set.call(this,k,v);
        };
      });
      await abrir();
      assert.ok(await ver('#tramo')&&await ver('#diario'));
      await boton.click();
      await marca('diario').uncheck();
      assert.ok(!await diario.isVisible());
      assert.match(await p.locator('#rt-aviso').textContent(),/visita/);
    }
    await cerrar();
    console.log('299 · Ajustar y recuperar el resumen, sin perder avisos ni foco',width);
  }
}finally{s.parar();await b.close();}
