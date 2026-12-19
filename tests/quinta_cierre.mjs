// 143 · Primer cierre con déficit. La comisión se anota una sola vez.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {revisionDeUbicacion} from '../app/static/lib.js';
import {pagina, servidor} from './segunda_base.mjs';

const fecha='2026-11-14', wallets=[{id:1,nombre:'Viaje'}];
const compra={id:1,fecha:'2026-10-15',tipo:'compra',sats:100000,destino:'billetera'};
const efectivo={id:2,fecha:compra.fecha,tipo:'compra',sats:5000,destino:'exchange'};
const gasto={id:3,fecha,tipo:'venta',sats:1200,destino:'exchange'};
const hacia={id:1,fecha,sentido:'entre_wallets',wallet_destino_id:1,sats:80000,comision:1200,comision_id:3};
const retiro={id:2,fecha,sentido:'a_wallet',sats:5000,wallet_id:1};
const revisar=(id,cambio,tx=[hacia,retiro])=>revisionDeUbicacion([compra,efectivo,gasto],tx,id,cambio,wallets);
const menos={...compra,sats:80000};
const detalle=revisar(1,menos).desglose();
assert.deepEqual(detalle,{cuenta:'Mi wallet',previo:18800,apertura:80000,lineas:[
  {concepto:'A Viaje',sats:-80000},{concepto:'Comisión de red',sats:-1200}],cierre:-1200});
assert.deepEqual(revisar(2,null).desglose(),{cuenta:'Exchange',previo:0,apertura:0,lineas:[{concepto:'A Viaje',sats:-5000}],cierre:-5000});
assert.equal(revisar(1,menos,[{...hacia,anulada_ts:12}]),null);
assert.equal(revisar(1,{...compra,sats:81200}),null);
assert.equal(revisar(1,menos,[hacia,{...retiro,sentido:'a_exchange',wallet_id:null}]).desglose().cierre,-6200);
const b=await chromium.launch(),s=await servidor('vacio');
try{
  const {p,abrir,cerrar,foto}=await pagina(b,s.url,{width:390,tema:'oscuro',dia:'2026-12-12'});
  await p.goto(s.url+'/healthz');
  const post=(ruta,data)=>p.evaluate(async ({ruta,data})=>{
    const r=await fetch('/api/'+ruta,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json','X-Libro':'1'}});
    if(!r.ok) throw Error(await r.text());
    return r.json();
  },{ruta,data});
  const w=await post('wallets',{nombre:'Viaje'});
  const c=await post('compras',{fecha:compra.fecha,sats:100000,monto:100,destino:'billetera'});
  await post('traslados',{fecha,sentido:hacia.sentido,wallet_destino_id:w.id,sats:80000,comision:1200,comision_monto:1.1});
  const saldos=()=>p.evaluate(()=>Promise.all(['compras','traslados'].map(async r=>(await fetch('/api/'+r)).json())));
  const antes=await saldos();
  await abrir();
  const escrituras=[];
  p.on('request',r=>{if (/api\/(compras|traslados)/.test(r.url()) && r.method()!=='GET') escrituras.push(r.method());});
  await p.evaluate(async id => (await import(document.querySelector('link[href*="/hoja.js"]').href)).abrirHoja(id),c.id);
  await p.fill('#h-sats','80000');
  await p.click('#hoja .hc-cierre summary');
  const cifras=async cont=>p.locator(cont+' .hc-cierre dd').allTextContents();
  await p.waitForSelector('#hoja .hc-cierre dd');
  assert.deepEqual(await cifras('#hoja'),['80,000 sats','−80,000 sats','−1,200 sats','−1,200 sats','18,800 sats']);
  assert.ok(await p.isDisabled('#guardar'),'la comisión dejaría un cierre negativo en la wallet');
  assert.match(await p.innerText('#guardar'),/Revisa los sats/);
  await p.fill('#h-sats','81200');
  assert.ok(await p.isEnabled('#guardar'),'la corrección cubre también la comisión');
  assert.equal(await p.locator('#hoja .hc-cierre').count(),0);
  await p.click('#h-borrar');
  await p.click('#d-borrar .hc-cierre summary');
  await p.waitForSelector('#d-borrar .hc-cierre dd');
  assert.deepEqual(await cifras('#d-borrar'),['0 sats','−80,000 sats','−1,200 sats','−81,200 sats','18,800 sats']);
  await foto('cierre');
  await p.click('#d-borrar [value=no]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja',{state:'hidden'});
  assert.deepEqual(escrituras,[]);
  assert.deepEqual(await saldos(),antes);
  await cerrar();
  console.log('OK 143 · Billetera, exchange, comisión ligada, corrección y cancelación');
}finally{await b.close();s.parar()}
