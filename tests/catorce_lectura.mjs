// El mismo libro abierto en el móvil pequeño, en modo de lectura y en
// pantalla ancha. Los botones se prueban con el teclado del usuario.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const s=await servidor('portafolio'),b=await chromium.launch();
try{
  for(const [width,height,lector] of [[390,844,false],[320,664,true],[1440,920,false]]){
    const dia='2026-12-14';
    const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width,height,lector,dia,hora:10,muestra:true,
      tema:lector?'claro':'oscuro',efectos:lector?'ninguno':'todos',config:{delDia:dia,letra:lector?'muy-grande':''}});
    // La fecha del valle solo controla el paisaje. El máximo del 14 de
    // noviembre está justo en el límite de 30 días del aviso financiero.
    await p.clock.setFixedTime(new Date(dia+'T10:00:00-06:00'));
    // Playwright también emite «response» cuando Chromium recupera un
    // 200 del disco. Contamos entregas del servidor, no eventos de caché.
    const insignias=[];
    p.on('response',r=>{
      if(new URL(r.url()).pathname==='/insignias.webp')insignias.push(r);
    });
    p.setDefaultTimeout(30000);
    await abrir();
    const medallas=p.locator('#res-medallas');
    await medallas.waitFor();
    const cuenta=await medallas.evaluate(e=>{
      const nota=e.querySelector('#res-med-n');
      const numero=e.querySelector('.res-med-total');
      return {
        leida:nota.textContent.match(/\d+/)?.[0], dibujada:numero?.textContent,
        oculta:numero?.getAttribute('aria-hidden'),alto:nota.getBoundingClientRect().height,
        cabe:e.scrollWidth<=e.clientWidth+1,
      };
    });
    assert.equal(cuenta.dibujada,cuenta.leida,'una sola cifra visible junto al título');
    assert.ok(cuenta.oculta==='true'&&cuenta.cabe&&cuenta.alto<=1,'el total también se anuncia en palabras una vez');
    const aviso=p.locator('#caida');
    if(lector)assert.ok(!await aviso.isVisible());
    else{
      await aviso.waitFor();
      const txt=await aviso.innerText();
      assert.match(txt,/máximo de 30 días/i);
      assert.match(txt,/ejemplo/i);
      assert.ok(txt.length<=135,'la comparación se entiende de un vistazo');
      assert.ok((await aviso.boundingBox()).height<=123,'el aviso deja sitio a la próxima parada');
    }
    const ids=['dc-cerrar','dr-cerrar','dt-cerrar','dp-cerrar','gb-cerrar','db-cerrar','dg-cerrar','pe-cerrar'];
    if(!lector)ids.push('hoja-cerrar');
    for(const id of ids){
      const btn=p.locator('#'+id);
      assert.equal(await btn.locator('svg[aria-hidden=true]').count(),1,'una sola marca de cierre '+id);
      assert.equal(await btn.textContent(),'Cerrar');
    }
    await p.locator('#cuenta-btn').click();
    const cerrarCuenta=p.locator('#dc-cerrar');
    await cerrarCuenta.waitFor();
    // Durante translateY Chromium llega a devolver 47.999996 px aunque
    // offsetHeight siga en 48. Comprobar también el tamaño al asentarse.
    assert.ok(await cerrarCuenta.evaluate(b=>b.offsetWidth>=48&&b.offsetHeight>=48));
    await p.locator('#d-cuenta').evaluate(d=>Promise.allSettled(d.getAnimations().map(a=>a.finished)));
    const medidas=await cerrarCuenta.boundingBox();
    assert.ok(medidas.width>=48&&medidas.height>=48);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'dc-cerrar');
    await foto('295-'+width+'-cuenta');
    await p.keyboard.press('Enter');
    assert.ok(!await p.locator('#d-cuenta').isVisible());
    assert.equal(await p.evaluate(()=>document.activeElement.id),'cuenta-btn');
    if(!lector){
      await p.locator('.anotar').first().click();
      await p.waitForSelector('#hoja-cerrar');
      await p.locator('#hoja-cerrar').click();
      await p.waitForSelector('#hoja',{state:'hidden'});
    }
    // Los cuatro motivos del valle comparten un único recurso versionado.
    // No deben sustituir el nombre accesible ni empujar el contenido fuera.
    const fondos=[];
    for (const [vista,id] of [['resumen','t-tramo'],['graficos','t-mercado'],['historia','t-historia'],['movimientos','t-compras']]){
      if(vista!=='resumen')await p.locator('#pestanas [data-pestana="'+vista+'"]').click();
      await p.waitForSelector('#'+id);
      const ajenos=await p.evaluate(nombre=>[...document.querySelectorAll('#principal [data-p]')]
        .filter(el=>el.dataset.p!==nombre&&el.getClientRects().length)
        .map(el=>el.id||el.className),vista);
      assert.deepEqual(ajenos,[],'cada vista contiene solo sus propias tarjetas en '+vista);
      const dibujo=await p.locator('#'+id).evaluate(el=>{
        const estilo=getComputedStyle(el,'::before');
        const r=el.getBoundingClientRect();
        return [estilo.backgroundImage,estilo.backgroundPositionX,parseFloat(estilo.width),
          r.right<=innerWidth+1&&r.left>=-1&&el.scrollWidth<=el.clientWidth+1];
      });
      assert.match(dibujo[0],/insignias\.webp\?v=/);
      assert.ok(dibujo[2]>=30&&dibujo[3],vista+' conserva el título');
      fondos.push(dibujo[1]);
    }
    assert.equal(new Set(fondos).size,4);
    assert.equal(new Set(insignias.map(r=>r.url())).size,1,'las cuatro vistas comparten una URL');
    const entregas=new Set();
    for(const r of insignias){
      assert.equal(r.status(),200);
      assert.match(r.headers()['cache-control'],/immutable/);
      const entrega=r.headers()['x-prueba-entrega'];
      assert.match(entrega,/^[1-9]\d*$/);
      entregas.add(entrega);
    }
    assert.equal(entregas.size,1,'una sola descarga de las insignias');
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await cerrar();
    console.log('295–296 · aviso de precio, cierres e insignias',width,lector?'lectura':'administración');
  }
}finally{await b.close();s.parar()}
