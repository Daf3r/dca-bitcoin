// 373 · Importes tal y como se escriben, saldo por origen y borrador por operación.
// Base efímera. Incluso los casos de alta, edición y anulación usan datos inventados.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { tocarAjuste } from './cuenta.mjs';

const srv = await servidor('vacio'), b = await chromium.launch();
try {
  const {p, abrir, cerrar, foto} = await pagina(b,srv.url,{diaReal:true,width:390,height:820,efectos:'ninguno'});
  p.setDefaultTimeout(15000);
  await p.goto(srv.url+'/healthz');
  async function api(ruta, data, method=data?'POST':'GET', cliente=p) {
    return cliente.evaluate(async ({ruta,data,method})=>{
      const r=await fetch('/api/'+ruta,{method,body:JSON.stringify(data),headers:{'Content-Type':'application/json','X-Libro':'1'}});
      return {status:r.status,body:r.status===204 ? null : await r.json()};
    },{ruta,data,method});
  }
  const fecha='2026-10-02', base={fecha,sats:50000,monto:25};
  const {body:wallet} = await api('wallets',{nombre:'Huerto'});
  const inicial=await api('compras',base);
  assert.equal(inicial.status,201);
  const origen={destino:'billetera',wallet_id:wallet.id};
  const {body:deposito}=await api('compras',{...base,...origen,sats:7500,monto:3.75});
  assert.ok(deposito.id);
  const previas=await api('compras');
  await abrir();
  const escritos=[];
  p.on('request',r=>{if (r.method()!=='GET' && /\/api\/(compras|traslados)/.test(r.url())) escritos.push(r.method());});
  const guardar=p.locator('#guardar');
  const bloqueado=async(campo,patron)=>{
    assert.ok(await guardar.isDisabled(),campo+' debe impedir guardar');
    assert.equal(await p.getAttribute(campo,'aria-invalid'),'true',campo);
    const ids=(await p.getAttribute(campo,'aria-describedby')).split(' ');
    const avisos=await p.evaluate(ids=>ids.map(id=>document.getElementById(id)).filter(e=>e?.getClientRects().length).map(e=>e.innerText).join(' '),ids);
    assert.match(avisos,patron);
  };
  const cerrarHoja=async()=>{
    await p.keyboard.press('Escape');
    await p.waitForSelector('#hoja',{state:'hidden'});
  };
  const ficha=tipo=>p.click('#h-tipo [data-tipo="'+tipo+'"]');
  await p.click('#anotar');
  const entero=/entero positivo/i;
  for (const v of ['-1','1.5','1,5','0','1e3','12 34','1,23,456','١','10000000000000']) {
    await p.fill('#h-sats',v);
    assert.equal(await p.inputValue('#h-sats'),v);
    await bloqueado('#h-sats',entero);
  }
  await p.fill('#h-sats','');
  await p.locator('#h-sats').pressSequentially('1234567');
  assert.equal(await p.inputValue('#h-sats'),'1,234,567');
  await p.keyboard.press('Backspace');
  assert.equal(await p.inputValue('#h-sats'),'123,456');
  // Pegado real sobre una cifra con separadores ya puestos por la hoja.
  await p.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:srv.url});
  async function pegar(campo,v) {
    await p.evaluate(t=>navigator.clipboard.writeText(t),v);
    await p.click(campo);
    await p.locator(campo).selectText();
    await p.keyboard.press('Control+v');
    assert.equal(await p.inputValue(campo),v,campo+' al pegar');
  }
  await pegar('#h-sats','1.5');
  await bloqueado('#h-sats',entero);
  await p.fill('#h-sats','1');
  assert.match(await p.innerText('#h-recibo'),/\$0\.00\d*[1-9]/);
  assert.ok(await guardar.isEnabled());
  await p.fill('#h-sats','12,345');
  await p.locator('#h-usd').pressSequentially('-12.50');
  assert.equal(await p.inputValue('#h-usd'),'-12.50');
  await bloqueado('#h-usd',/positivo|mayor que cero/);
  await pegar('#h-usd','−10,50');
  await bloqueado('#h-usd',/positivo|mayor que cero/);
  await p.fill('#h-usd','5,25');
  assert.ok(await guardar.isEnabled());
  await p.click('#h-dia-otro');
  const manana=await p.$eval('#h-fecha',e=>new Date(Date.parse(e.max)+86400000).toISOString().slice(0,10));
  await p.fill('#h-fecha',manana);
  await bloqueado('#h-fecha',/hoy o anterior/);
  await p.fill('#h-fecha','2009-01-02');
  await bloqueado('#h-fecha',/2009/);
  await p.fill('#h-fecha',fecha);
  assert.ok(await guardar.isEnabled());
  await p.locator('#h-avanzado').evaluate(d=>d.open=true);
  await pegar('#h-precio','-50,000');
  await bloqueado('#h-precio',/precio/i);
  await p.fill('#h-precio','50,000');
  await pegar('#h-usd','-12.50');
  await bloqueado('#h-usd',/positivo|mayor que cero/);
  await p.fill('#h-usd','6');
  const tx='AcB2'.repeat(16);
  for(const t of ['xyz','f'.repeat(65),'g'+tx.slice(1),tx.slice(1)]) {
    await p.fill('#h-txid',t);
    await bloqueado('#h-txid',/64.*hexadecimales/);
    assert.equal(await p.getAttribute('#h-txid','aria-describedby'),'h-txid-error');
    assert.ok(await p.locator('#h-txid-ay').isHidden());
    assert.ok(await p.evaluate(()=>document.getElementById('h-txid-error').getBoundingClientRect().top >=
      document.getElementById('h-txid').getBoundingClientRect().bottom+6));
  }
  await p.fill('#h-txid','https://mempool.space/tx/'+tx+'?view=1');
  assert.ok(await guardar.isEnabled());
  await p.keyboard.press('Tab');
  assert.equal(await p.inputValue('#h-txid'),tx.toLowerCase());
  assert.equal(await p.getAttribute('#h-txid','aria-describedby'),'h-txid-error h-txid-ay');
  assert.ok(await p.locator('#h-txid-ay').isVisible());
  await p.fill('#h-sats','-123');
  await cerrarHoja();
  await p.click('#anotar');
  assert.match(await p.innerText('#h-recuperado'),/compra.*sats.*USD.*TXID/is);
  assert.doesNotMatch(await p.innerText('#h-recuperado'),/123|acb2/i);
  assert.match(await p.innerText('#h-borrador-no'),/Descartar/);
  assert.equal(await p.inputValue('#h-sats'),'-123');
  await bloqueado('#h-sats',entero);
  await foto('373-borrador');
  await ficha('venta');
  await p.click('#h-destino [data-v="'+wallet.id+'"]');
  await p.fill('#h-sats','8200');
  assert.match(await p.innerText('#hc-revision'),/Huerto.*700/);
  assert.ok(await guardar.isDisabled());
  await foto('373-origen');
  await p.fill('#h-sats','7500');
  assert.ok(await guardar.isEnabled());
  await p.click('#h-dia-otro');
  await p.fill('#h-fecha','2026-10-01');
  assert.ok(await guardar.isDisabled(),'la fecha de la venta precede al ingreso');
  await p.fill('#h-fecha',fecha);
  assert.ok(await guardar.isEnabled());
  await p.click('#h-destino [data-v="q"]');
  await p.fill('#h-fecha','2026-09-28');
  assert.ok(await guardar.isDisabled(),'saldo total negativo el día de la venta');
  await p.fill('#h-fecha',fecha);
  await p.fill('#h-sats','51000');
  await guardar.click();
  assert.match(await p.innerText('#hoja-error'),/supera lo disponible en el exchange/);
  await p.fill('#h-sats','7500');
  await ficha('traslado');
  await p.fill('#h-sats','400');
  await p.locator('#h-avanzado').evaluate(d=>d.open=true);
  await p.fill('#h-comision','1.2');
  await bloqueado('#h-comision',/entero/);
  await p.fill('#h-comision','0');
  assert.ok(await guardar.isEnabled());
  await ficha('compra');
  await p.click('#h-borrador-no');
  assert.equal(await p.inputValue('#h-sats'),'');
  assert.equal(await p.inputValue('#h-txid'),'');
  await ficha('venta');
  assert.equal(await p.inputValue('#h-sats'),'7,500');
  assert.deepEqual(escritos,[]);
  assert.deepEqual(await api('compras'),previas);
  await cerrarHoja();
  // Un cliente que omite el formulario tampoco puede registrar estos casos.
  for(const cambio of [{sats:-1},{sats:1.5},{monto:-1.5},{txid:'xyz'},{txid:'x'.repeat(64)},{fecha:manana},
    {tipo:'venta',...origen,sats:7501},{tipo:'venta',...origen,sats:100,monto:1,fecha:'2026-10-01'}]) {
    assert.equal((await api('compras',{...base,...cambio})).status,400,JSON.stringify(cambio));
  }
  assert.equal((await api('traslados',{fecha:manana,sats:1,sentido:'a_wallet'})).status,400);
  assert.equal((await api('compras/'+deposito.id,{...base,fecha:manana},'PUT')).status,400);
  assert.deepEqual(await api('compras'),previas);
  await cerrar();
  // Desde un perfil limpio, usar los controles reales y volver a abrir el libro.
  const pc = await pagina(b,srv.url,{diaReal:true,width:1366,height:850,tema:'oscuro',efectos:'ninguno'});
  const q=pc.p;
  q.setDefaultTimeout(30000);
  const saldo=()=>q.evaluate(async()=>{
    const {R}=await import(document.querySelector('link[href*="/estado.js"]').href);
    return [R.sats,R.nCompras];
  });
  await pc.abrir();
  const [inicio,conteo]=await saldo();
  assert.deepEqual([inicio,conteo],[57500,2]);
  await q.click('#anotar');
  await q.fill('#h-sats','1');
  assert.match(await q.innerText('#h-recibo'),/^1 sat /);
  assert.equal(await q.locator('#hoja .h-sats').evaluate(e=>getComputedStyle(e,'::after').content),'"sat"');
  const valor=Number((await q.innerText('#h-recibo')).match(/\$(0\.00\d+)/)[1]);
  const enviar = async(metodo,boton,status)=>{
    const respuesta=q.waitForResponse(r=>r.request().method()===metodo && r.url().includes('/api/compras'));
    await q.click(boton);
    if(await q.isVisible('#hoja-error.hoja-aviso')) await q.click('#guardar');
    const r=await respuesta;
    assert.equal(r.status(),status);
    await q.waitForSelector('#hoja',{state:'hidden'});
    return status===204?null:r.json();
  };
  const alta=await enviar('POST','#guardar',201);
  assert.equal(alta.monto,valor);
  assert.deepEqual(await saldo(),[inicio+1,conteo+1]);
  await pc.abrir();
  await q.click('#pestanas [data-pestana="movimientos"]');
  const fila=q.locator('#lista .fila[data-id="'+alta.id+'"]');
  assert.ok((await fila.innerText()).includes('$'+valor));
  assert.match(await fila.locator('.f-sats').innerText(),/1 sat$/);
  await fila.click();
  assert.ok((await q.innerText('#d-comp')).includes('$'+valor));
  assert.match(await q.innerText('#cp-sats'),/1 sat$/);
  assert.ok((await q.innerText('#cp-datos .cp-valor')).includes('$'+valor));
  await q.click('#cp-editar');
  assert.equal(Number(await q.inputValue('#h-usd')),valor);
  // El mismo sat, otro importe que también es menor de un centavo.
  const corregido = valor===0.00047309 ? 0.00049 : 0.00047309;
  await q.fill('#h-usd',String(corregido));
  const ajuste = await enviar('PUT','#guardar',200);
  assert.deepEqual([ajuste.id,ajuste.monto,ajuste.sats],[alta.id,corregido,1]);
  assert.deepEqual(await saldo(),[inicio+1,conteo+1]);
  await fila.click();
  assert.ok((await q.innerText('#cp-datos')).includes('$'+corregido));
  await q.click('#cp-editar');
  assert.equal(Number(await q.inputValue('#h-usd')),corregido);
  await q.fill('#h-sats','1500');
  await q.fill('#h-usd','0.93');
  const edicion=await enviar('PUT','#guardar',200);
  assert.deepEqual([edicion.id,edicion.monto,edicion.sats],[alta.id,0.93,1500]);
  assert.deepEqual(await saldo(),[inicio+1500,conteo+1]);
  await fila.click();
  await q.click('#cp-editar');
  await q.click('#h-borrar');
  assert.match(await q.innerText('#d-conserva'),/saldo.*historial/s);
  await enviar('DELETE','#d-borrar [value=si]',204);
  await pc.abrir();
  assert.deepEqual(await saldo(),[inicio,conteo]);
  const acciones=await q.evaluate(async id=>(await (await fetch('/api/auditoria')).json())
    .filter(r=>r.entidad==='compra' && r.entidad_id===id).map(r=>r.accion),alta.id);
  assert.deepEqual(acciones,['anulacion','edicion','edicion','alta']);
  await q.click('#cuenta-btn');
  await tocarAjuste(q, '#dc-historial');
  await q.waitForSelector('#hist-lista li');
  const historial=await q.innerText('#hist-lista');
  assert.ok(historial.includes('1 sat ($'+valor+')'));
  assert.ok(historial.includes('$'+valor+' → $'+corregido));
  assert.ok(historial.includes('$'+corregido+' → $0.93'));
  // Dos sesiones, una sola wallet. Una venta externa llega con la ficha abierta.
  await pc.abrir();
  const otro = await pagina(b,srv.url,{diaReal:true,efectos:'ninguno'});
  await otro.p.goto(srv.url+'/healthz');
  await q.click('#anotar');
  await q.click('#h-tipo [data-tipo=venta]');
  const origenCorto = '#h-destino [data-v="'+wallet.id+'"]';
  await q.click(origenCorto);
  await q.fill('#h-sats','6000');
  await q.fill('#h-usd','3.50');
  const ventas=[];
  q.on('request',r=>{
    if(r.method()==='POST' && r.url().endsWith('/api/compras')) ventas.push(r.postDataJSON().sats);
  });
  async function gastarEnOtroEquipo(sats) {
    assert.ok(await q.isEnabled('#guardar'));
    const puesta=await api('compras',{...origen,fecha,tipo:'venta',sats,monto:sats/2000},'POST',otro.p);
    assert.equal(puesta.status,201);
    const respuesta=q.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/api/compras'));
    await q.click('#guardar');
    const r=await respuesta;
    assert.equal(r.status(),400);
    assert.equal((await r.json()).revisar_saldos,true);
    await q.waitForSelector('#guardar[aria-busy=false]:disabled');
    assert.ok(await q.isHidden('#h-incierto'));
  }
  await gastarEnOtroEquipo(4300);
  await q.waitForSelector('#hc-revision:visible');
  assert.match(await q.innerText('#hc-revision'),/Huerto.*2,800/);
  assert.equal(await q.inputValue('#h-sats'),'6,000');
  assert.equal(await q.inputValue('#h-usd'),'3.50');
  assert.equal(await q.getAttribute(origenCorto,'aria-checked'),'true');
  assert.deepEqual(await saldo(),[inicio-4300,conteo]);
  // Si falla la consulta, el reintento solo vuelve a leer. El importe sigue en la hoja.
  await q.fill('#h-sats','3200');
  await q.route('**/api/traslados',r=>r.fulfill({status:503,json:{error:'Lectura interrumpida'}}),{times:1});
  await gastarEnOtroEquipo(500);
  await q.waitForSelector('#h-reintentar[aria-busy=false]');
  assert.ok(await q.isDisabled('#guardar'));
  await q.click('#h-reintentar');
  await q.waitForSelector('#hc-revision:visible');
  assert.match(await q.innerText('#hc-revision'),/Huerto.*500/);
  assert.equal(await q.inputValue('#h-sats'),'3,200');
  assert.ok(await q.isDisabled('#guardar'));
  await q.fill('#h-sats','2700');
  assert.ok(await q.isEnabled('#guardar'));
  assert.equal(await q.innerText('#hoja-error'),'');
  assert.deepEqual(ventas,[6000,3200]);
  assert.deepEqual(await saldo(),[inicio-4800,conteo]);
  // La persona dejó los tres tipos de borrador en una wallet que luego se archiva.
  const rocas=(await api('wallets',{nombre:'Rocas'},'POST',otro.p)).body;
  await pc.abrir();
  await q.click('#anotar');
  const tipoEnPC=tipo=>q.click('#h-tipo [data-tipo="'+tipo+'"]');
  const elegirEnPC=(grupo,v)=>q.click(grupo+' [data-v="'+v+'"]');
  await tipoEnPC('venta');
  await elegirEnPC('#h-destino',rocas.id);
  await tipoEnPC('traslado');
  await elegirEnPC('#h-a',rocas.id);
  await q.fill('#h-sats','4200');
  await tipoEnPC('compra');
  await elegirEnPC('#h-destino',rocas.id);
  await q.fill('#h-sats','6020');
  await q.fill('#h-usd','4.01');
  assert.ok(await q.isEnabled('#guardar'));
  assert.equal((await api('wallets/'+rocas.id,undefined,'DELETE',otro.p)).status,204);
  const rechazada=q.waitForResponse(r=>r.request().method()==='POST' && r.url().endsWith('/api/compras'));
  await q.click('#guardar');
  assert.equal((await rechazada).status(),400);
  const sinWallet=async(grupo,lado,cantidad)=>{
    await q.waitForSelector(grupo+'[aria-invalid=true]');
    assert.equal(await q.getAttribute(grupo,'aria-describedby'),'hc-revision');
    assert.equal(await q.locator(grupo+' [aria-checked=true]').count(),0);
    assert.match(await q.innerText('#hc-revision'),new RegExp(lado+'.*no está disponible'));
    assert.equal(await q.inputValue('#h-sats'),cantidad);
    assert.ok(await q.isHidden('#h-recibo'));
    assert.ok(await q.isDisabled('#guardar'));
  };
  await sinWallet('#h-destino','destino','6,020');
  assert.equal(await q.innerText('#hoja-error'),'');
  await pc.abrir();
  await q.click('#anotar');
  await tipoEnPC('venta');
  await sinWallet('#h-destino','origen','2,700');
  await elegirEnPC('#h-destino',wallet.id);
  assert.ok(await q.isEnabled('#guardar'));
  await tipoEnPC('traslado');
  await sinWallet('#h-a','destino','4,200');
  await q.click('#h-sentido [data-sentido=a_exchange]');
  await sinWallet('#h-a','origen','4,200');
  await q.click('#h-sentido [data-sentido=a_wallet]');
  await elegirEnPC('#h-a','');
  assert.ok(await q.isEnabled('#guardar'));
  await tipoEnPC('compra');
  await sinWallet('#h-destino','destino','6,020');
  await elegirEnPC('#h-destino','q');
  assert.equal(await q.getAttribute('#h-destino','aria-invalid'),null);
  assert.equal(await q.getAttribute('#h-destino','aria-describedby'),'h-destino-ay');
  assert.ok(await q.isEnabled('#guardar'));
  assert.deepEqual(ventas,[6000,3200,6020]);
  assert.deepEqual(await saldo(),[inicio-4800,conteo]);
  console.log('384 · Wallet archivada desde otro equipo y tres borradores sin sustitución automática de origen ni destino.');
  // Si no se puede anular, la ficha conserva el movimiento y no ofrece enviar un DELETE.
  const nombreLargo='W'.repeat(24);
  assert.equal((await api('wallets/'+wallet.id,{nombre:nombreLargo},'PATCH',otro.p)).status,200);
  await pc.abrir();
  await q.click('#pestanas [data-pestana="movimientos"]');
  const intentos=[];
  q.on('request',r=>{if(r.method()==='DELETE') intentos.push(new URL(r.url()).pathname);});
  async function revisarCompra(id) {
    await q.click('#lista .fila[data-id="'+id+'"]');
    await q.click('#cp-editar');
    await q.click('#h-borrar');
  }
  async function protegida(motivo) {
    assert.match(await q.innerText('#d-titulo'),/No se puede anular/);
    assert.match(await q.innerText('#d-texto'),motivo);
    assert.ok(await q.isHidden('#d-conserva'));
    assert.ok(await q.isHidden('#d-borrar [value=si]'));
    assert.equal(await q.getAttribute('#d-borrar','aria-describedby'),'d-texto');
    assert.equal(await q.locator('#d-borrar button:focus').innerText(),'Volver');
    await q.keyboard.press('Enter');
    await q.waitForSelector('#d-borrar',{state:'hidden'});
    assert.ok(await q.isVisible('#hoja'));
  }
  await q.setViewportSize({width:320,height:620});
  await revisarCompra(deposito.id);
  await q.click('#d-borrar .hc-cierre summary');
  await q.waitForSelector('#d-borrar .hc-cierre dd');
  assert.match(await q.innerText('#d-borrar .hc-cierre'),/Al anular[\s\S]*−4,800 sats[\s\S]*Sin anular[\s\S]*2,700 sats/);
  assert.ok(await q.locator('#d-borrar').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await q.locator('#d-borrar [value=no]').focus();
  await protegida(new RegExp(nombreLargo+'.*4,800 sats'));
  await q.setViewportSize({width:1366,height:850});
  assert.deepEqual(intentos,[]);
  await q.keyboard.press('Escape');
  await q.waitForSelector('#hoja',{state:'hidden'});
  await revisarCompra(inicial.body.id);
  assert.ok(await q.isVisible('#d-conserva'));
  assert.equal(await q.getAttribute('#d-borrar','aria-describedby'),'d-texto d-conserva');
  // La otra sesión gasta mientras está abierta la confirmación. Volver a
  // leer el saldo tras el rechazo, sin repetir la anulación ni perder la edición.
  const gasto=await api('compras',{...base,tipo:'venta',sats:4800,monto:2.4},'POST',otro.p);
  assert.equal(gasto.status,201);
  const conflicto=q.waitForResponse(r=>r.request().method()==='DELETE');
  await q.click('#d-borrar [value=si]');
  assert.equal((await conflicto).status(),409);
  // Con una función async no esperaría: la promesa ya cuenta como cierta. `R` se reasigna, así que se mira en el módulo.
  const estado=await q.evaluateHandle(()=>import(document.querySelector('link[href*="/estado.js"]').href));
  await q.waitForFunction(({estado:m,esperado})=>m.R.sats===esperado,{estado,esperado:inicio-9600});
  assert.match(await q.innerText('#hoja-error'),/saldo/i);
  assert.equal(await q.inputValue('#h-sats'),'50,000');
  await q.click('#h-borrar');
  await protegida(/2,100 sats/);
  assert.deepEqual(intentos,['/api/compras/'+inicial.body.id]);
  assert.deepEqual(await saldo(),[inicio-9600,conteo]);
  console.log('387 · Anulación protegida por wallet y por saldo total, con una venta en otro equipo.');
  await otro.cerrar();
  console.log('383 · Venta en dos equipos, saldo actualizado sin perder la ficha y reintento de solo lectura.');
  await pc.cerrar();
  console.log('373 y 381 · Un sat, dos importes de menos de un centavo, anulación, recarga e historial.');
  console.log('373 · Signos, pegado, comisión, fecha, TXID, borradores y origen de la venta en navegador y API.');
} finally { srv.parar(); await b.close(); }
