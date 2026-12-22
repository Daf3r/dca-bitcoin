// El recorrido usa el servidor de prueba y recibos ficticios. Una
// respuesta antigua y un error pueden traer la misma cifra que la actual.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {pagina,servidor} from './segunda_base.mjs';

const navegador=await chromium.launch(),srv=await servidor('portafolio');
try {
  const {p,abrir,cerrar}=await pagina(navegador,srv.url,{diaReal:true,width:390,height:844,dia:'2026-12-14',
    hora:9,tema:'oscuro',efectos:'ninguno',muestra:true});
  const errores=[],envios=[];
  p.on('pageerror',e=>errores.push(e.message));
  p.on('request',r=>{
    if(/\/api\/compras(\/\d+)?$/.test(r.url())&&['POST','PUT'].includes(r.method()))envios.push(r.postDataJSON());
  });
  let modo='anterior',precio=60000;
  await p.route('**/api/precio',r=>r.fulfill(modo==='error'?{status:503,json:{error:'Sin conexión'}}:
    {status:200,json:{precio,fuente:'Coinbase',ts:Date.now(),viejo:modo==='anterior'}}));
  await p.route('**/api/historico?*',r=>r.fulfill({json:{precios:[['2026-12-12',49000],['2026-12-13',50000]]}}));
  const cotizar=async(estado,valor=precio)=>{
    modo=estado;
    precio=valor;
    await p.evaluate(async()=>{
      const {consultarPrecio}=await import(document.querySelector('link[href^="/datos.js"]').href);
      await consultarPrecio();
    });
  };
  const texto=sel=>p.innerText(sel);
  const tocar=sel=>p.locator(sel).first().click();
  const hoja=async()=>{await tocar('#anotar');await p.waitForSelector('#hoja.abierta');};
  const enviar=async(metodo)=>{
    const enviado=p.waitForResponse(r=>r.url().includes('/api/compras')&&r.request().method()===metodo);
    await tocar('#guardar');
    const respuesta=await enviado;
    assert.ok(respuesta.ok());
    await p.waitForSelector('#hoja.abierta',{state:'hidden'});
  };
  try {
    await abrir();
    await hoja();
    assert.doesNotMatch(await texto('#hc-uno'),/Hoy \$1|precio de ahora/,'la última lectura no es el precio actual');
    assert.doesNotMatch(await texto('#h-av-t'),/todo opcional/);
    assert.doesNotMatch(await p.textContent('#h-dinero-ay'),/Vacíos/);
    for(const id of ['#h-habitual','#h-repetir']){
      assert.ok(await p.isVisible(id));
      assert.doesNotMatch(await texto(id),/≈|sats/);
    }
    await tocar('#h-repetir');
    assert.equal(await p.inputValue('#h-sats'),'');
    assert.ok(Number(await p.inputValue('#h-usd'))>0);
    assert.ok(await p.isDisabled('#guardar'));
    assert.doesNotMatch(await texto('#hc-uno'),/precio del día/);
    await p.fill('#h-usd','');
    await p.fill('#h-sats','83533');
    assert.ok(await p.isDisabled('#guardar'));
    await tocar('#h-dia [data-dia=ayer]');
    assert.match(await texto('#hc-pie'),/cierre del 13/);
    assert.ok(await p.isEnabled('#guardar'));
    await tocar('#h-dia [data-dia=hoy]');
    assert.ok(await p.isDisabled('#guardar'));
    await cotizar('actual');
    assert.ok(await p.isEnabled('#guardar'));
    assert.equal(await p.inputValue('#h-sats'),'83,533');
    assert.match(await texto('#h-habitual'),/^Compra de siempre: \$17 ≈ 28,333 sats$/);
    assert.match(await texto('#h-repetir'),/^Repetir la última: \$24\.82 ≈ 41,367 sats$/);
    await tocar('#h-repetir');
    assert.match(await texto('#hc-uno'),/Estimación con el precio de hoy/);
    assert.equal(await p.inputValue('#h-usd'),'24.82');
    await tocar('#h-dia [data-dia=ayer]');
    assert.equal(await p.inputValue('#h-sats'),'49,640');
    assert.match(await texto('#hc-pie'),/cierre del 13/);
    await tocar('#h-dia [data-dia=hoy]');
    assert.equal(await p.inputValue('#h-sats'),'41,367');
    await tocar('#guardar');
    assert.equal(await texto('#guardar'),'Sí, guardar así');
    await cotizar('actual',62500);
    assert.equal(await texto('#guardar'),'Guardar','la confirmación anterior no cubre otra cantidad');
    assert.equal(await p.inputValue('#h-sats'),'39,712');
    assert.equal(await p.inputValue('#h-usd'),'24.82','los dólares elegidos no fluctúan con la red');
    await cotizar('error');
    assert.equal(await p.inputValue('#h-sats'),'','sin precio se retira solo la sugerencia');
    assert.equal(await p.inputValue('#h-usd'),'24.82');
    assert.ok(await p.isDisabled('#guardar'));
    assert.doesNotMatch(await texto('#hoja-calc'),/precio de (hoy|ahora)/);
    await p.fill('#h-sats','83533');
    await tocar('#h-habitual');
    assert.equal(await p.inputValue('#h-sats'),'83,533','un atajo sin cotización conserva los sats escritos');
    await p.fill('#h-usd','50.12');
    await p.fill('#h-nota','Vuelta por la plaza');
    await p.focus('#h-nota');
    await p.locator('#h-nota').evaluate(el=>el.setSelectionRange(2,6));
    await cotizar('actual');
    await cotizar('anterior');
    assert.deepEqual(await p.evaluate(()=>{
      const el=document.activeElement;
      return [el.id,el.selectionStart,el.selectionEnd];
    }),['h-nota',2,6]);
    assert.equal(await p.inputValue('#h-usd'),'50.12');
    assert.equal(await p.inputValue('#h-nota'),'Vuelta por la plaza');
    assert.equal(envios.length,0,'los atajos nunca envían una compra');
    await enviar('POST');
    await tocar('#pestanas [data-pestana=movimientos]');
    const fila=p.locator('#lista .fila[data-id]').filter({hasText:'Vuelta por la plaza'}).first();
    await fila.waitFor();
    assert.match(await fila.innerText(),/BTC anterior/);
    assert.match(await p.textContent('#minicab-precio'),/anterior/);
    await fila.click();
    await p.waitForSelector('#d-comp[open]');
    assert.match(await texto('#cp-datos'),/Valor al último precio/);
    assert.doesNotMatch(await texto('#cp-datos'),/Hoy valen/);
    await cotizar('actual',64000);
    assert.match(await texto('#cp-datos'),/Hoy valen[\s\S]*\$53\.46/);
    assert.match(await texto('#cp-ref-t'),/Al precio actual/);
    await cotizar('error');
    assert.doesNotMatch(await texto('#cp-datos'),/Hoy valen/);
    assert.doesNotMatch(await texto('#cp-ref-t'),/actual/);
    // La botonera tiene su propio espacio, incluso con notas largas y en pantallas cortas.
    for (const [width,height] of [[320,568],[390,844],[430,873],[1280,820]]) {
      await p.setViewportSize({width,height});
      const medidas=await p.locator('#cp-rollo').evaluate(el=>{
        el.scrollTop=el.scrollHeight;
        const pie=document.querySelector('#d-comp .d-bot').getBoundingClientRect();
        const papel=el.querySelector('.cp-papel').getBoundingClientRect();
        return [el.getBoundingClientRect().bottom<=pie.top, papel.bottom<=pie.top, pie.bottom<=innerHeight,
          el.scrollWidth<=el.clientWidth+1, el.scrollTop>0];
      });
      assert.deepEqual(medidas.slice(0,4),[true,true,true,true],'papel y botones a '+width+' px');
      if(width===320)assert.ok(medidas[4]);
    }
    await p.setViewportSize({width:390,height:844});
    await tocar('#cp-editar');
    await p.waitForSelector('#hoja.abierta');
    assert.equal(Number(await p.inputValue('#h-usd')),50.12);
    await p.fill('#h-nota','Regreso por el río');
    await enviar('PUT');
    assert.deepEqual(envios.map(({sats,monto,nota})=>[sats,monto,nota]),
      [[83533,50.12,'Vuelta por la plaza'],[83533,50.12,'Regreso por el río']]);
    await p.locator('#lista .fila[data-id]').filter({hasText:'Regreso por el río'}).first().waitFor();
    await p.evaluate(()=>document.getElementById('l-tabla').click());
    await p.waitForSelector('#d-tabla[open]');
    assert.match(await texto('#dt-nota'),/último precio/i);
    const editar=p.locator('#dt .dt-edit').first();
    await editar.focus();
    const variacion=p.locator('#dt tbody tr').first().locator('td').nth(4);
    const antes=await variacion.innerText();
    await cotizar('actual',50000);
    assert.notEqual(await variacion.innerText(),antes);
    assert.equal(await variacion.getAttribute('data-tono'),'baja');
    assert.ok(await editar.evaluate(el=>document.activeElement===el),'el foco sigue en la fecha al cambiar la cifra');
    assert.doesNotMatch(await p.textContent('#minicab-precio'),/anterior/);
    assert.doesNotMatch(await texto('#dt-nota'),/último precio/i);
    await cotizar('anterior');
    assert.match(await texto('#dt-nota'),/último precio/i,'se actualiza la tabla aun cuando la cifra siga igual');
    assert.ok(await editar.evaluate(el=>document.activeElement===el),'el foco sigue en la fecha al pasar a un precio anterior');
    await tocar('#dt-cerrar');
    await p.waitForSelector('#dt tbody tr',{state:'detached'});
    await cotizar('actual',65000);
    await p.evaluate(()=>document.getElementById('l-tabla').click());
    await p.waitForSelector('#d-tabla[open]');
    assert.equal(await variacion.getAttribute('data-tono'),'sube','la tabla guardada refleja el nuevo precio al abrirla');
    assert.doesNotMatch(await texto('#dt-nota'),/último precio/i);
    assert.deepEqual(errores,[]);
    console.log('345 · Compra, recibo, edición y tabla con precio actual, anterior, histórico y sin servicio');
  } finally { await cerrar(); }
} finally {await navegador.close();srv.parar();}
