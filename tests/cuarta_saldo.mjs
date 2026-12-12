// 135 · Semilla 20261107, secuencia 55 y operación 13, reducida al primer descuadre.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { avisoDeUbicacion } from '../app/static/lib.js';
import { pagina, servidor } from './segunda_base.mjs';

const compra = (id, fecha, sats, tipo='compra', destino='exchange', wallet_id=null) => ({ id, fecha, sats, tipo, destino, wallet_id });
const anteriores = [
  compra(1,'2026-10-05',1440468), compra(2,'2026-11-21',382667,'compra','billetera'),
  compra(3,'2026-11-29',220043), compra(4,'2026-12-01',404156,'venta'),
  compra(5,'2026-12-11',414237,'compra','billetera',1),
];
const retiro = [{id:1,fecha:'2026-12-11',sats:93385,sentido:'a_wallet'}];
const venta = compra(6,'2026-10-24',1172322,'venta');
const w = [{id:1,nombre:'Reserva'}];
assert.deepEqual(avisoDeUbicacion(anteriores,retiro,null,venta,w),
  {fecha:'2026-12-11',nombre:'Mi wallet · Reserva',faltan:9352,negativa:false});
assert.equal(avisoDeUbicacion([...anteriores,venta],retiro,6,venta,w),null);
assert.equal(avisoDeUbicacion([...anteriores,venta],retiro,6,null,w),null);
assert.equal(avisoDeUbicacion(anteriores,retiro,5,null,w),null);
assert.equal(avisoDeUbicacion(anteriores,retiro,1,null,w).fecha,'2026-12-01');
assert.equal(avisoDeUbicacion(anteriores,retiro,null,compra(7,'2026-12-12',10**4,'venta','billetera',1),w),null);
const browser = await chromium.launch(), srv = await servidor('vacio');
try {
  const {p, abrir, cerrar} = await pagina(browser,srv.url,{width:390,efectos:'ninguno',dia:'2026-12-12'});
  await p.goto(srv.url+'/healthz');
  const post = (ruta,data) => p.evaluate(async ({ruta,data})=>{
    const r = await fetch('/api/'+ruta,{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json','X-Libro':'1'}});
    if (!r.ok) throw Error(await r.text());
    return r.json();
  },{ruta,data});
  const billetera = await post('wallets',{nombre:'Viaje'});
  const c = await post('compras',{fecha:'2026-10-15',monto:100,sats:100000});
  await post('traslados',{fecha:'2026-11-14',sentido:'a_wallet',wallet_id:billetera.id,sats:80000});
  await abrir();
  const cambios = [];
  p.on('request',r=>{if (/api\/(compras|traslados)/.test(r.url()) && r.method()!=='GET') cambios.push(r.method());});
  await p.evaluate(async id => (await import(document.querySelector('link[href*="/hoja.js"]').href)).abrirHoja(id),c.id);
  await p.fill('#h-sats','70000');
  await p.waitForSelector('#hc-revision:visible');
  assert.match(await p.innerText('#hc-revision'),/14.*nov.*Viaje.*10,000/);
  assert.ok(await p.isEnabled('#guardar'));
  await p.fill('#h-sats','80000');
  assert.ok(await p.isHidden('#hc-revision'));
  await p.click('#h-borrar');
  assert.match(await p.innerText('#d-texto'),/Viaje.*80,000/);
  await p.click('#d-borrar [value=no]');
  await p.keyboard.press('Escape');
  await p.waitForSelector('#hoja',{state:'hidden'});
  assert.deepEqual(cambios,[]);
  assert.equal((await p.evaluate(async ()=>(await fetch('/api/compras')).json()))[0].sats,100000);
  await cerrar();
  console.log('135 · Diferencias por fecha, edición y cancelación sin escrituras.');
} finally { srv.parar(); await browser.close(); }
