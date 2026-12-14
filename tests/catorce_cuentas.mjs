import assert from 'node:assert/strict';
import {resumen} from '../app/static/lib.js';
import {cierre,agenda,referencia,cuadrar,limitesMes} from '../app/static/cuentas.js';

const hoy='2026-12-14';
const compras=[
  {id:1,fecha:'2026-11-27',sats:100000,monto:45},
  {id:2,fecha:'2026-12-01',sats:250000,monto:99.99},
  {id:3,fecha:'2026-12-02',sats:120000,monto:50,extra:true},
  {id:4,fecha:'2026-12-03',sats:50000,monto:22.01,tipo:'venta'},
  {id:5,fecha:'2026-12-03',sats:1500,monto:.64,tipo:'venta'},
  {id:6,fecha:'2026-12-14',sats:50000,monto:23},
];
const traslados=[
  {id:1,sentido:'a_wallet',sats:100000,fecha:'2026-12-02'},
  {id:2,sentido:'entre_wallets',sats:21000,fecha:'2026-12-03',comision:1500,comision_id:5},
  {id:3,sentido:'entre_wallets',sats:11000,fecha:'2026-12-03',comision:50000,comision_id:4,anulada_ts:23},
  {id:4,sentido:'a_exchange',sats:444,fecha:'2026-12-08'},
];
const precio=52000;
const items=resumen(compras,precio,hoy).items;
const historico=[['2026-11-27',45000],['2026-11-30',50000],['2026-12-01',48000],['2026-12-14',11000]];
const datos={items,traslados,precio,hoy,historico,desde:'2026-12-01',hasta:hoy};
assert.deepEqual(limitesMes('2024-02',hoy),{desde:'2024-02-01',hasta:'2024-02-29'});
assert.deepEqual(limitesMes('2026-12',hoy),{desde:datos.desde,hasta:hoy});
assert.equal(limitesMes('2027-01',hoy),null);
assert.equal(limitesMes('2026-13',hoy),null);
const a=cierre(datos);
assert.equal(a.saldo,468500);
assert.equal(a.inicial,100000);
assert.equal(a.compras,3);
assert.equal(a.salidaSats,50000);
assert.equal(a.redSats,1500);
assert.equal(a.principio,5000);
assert.equal(a.final,24362);
assert.equal(a.aportes,17299);
assert.equal(a.extras,5000);
assert.equal(a.salidas,2201);
assert.equal(a.red,64);
assert.equal(a.cambio,19362);
assert.equal(a.mercado,4328);
assert.equal(a.cambio,a.aportes-a.salidas-a.red+a.mercado);
assert.equal(a.diasSinPrecio,12);
assert.equal(a.etapa,250000);
const sin=cierre({...datos,historico:[]});
assert.equal(sin.principio,null);
assert.equal(sin.mercado,null);
assert.equal(sin.cambio,null);
assert.equal(sin.final,a.final);
const sinHoy=cierre({...datos,precio:null});
assert.equal(sinHoy.final,null,'no sustituir un precio ausente con el histórico');
assert.equal(sinHoy.aportes,a.aportes);
const comienzo=cierre({...datos,...limitesMes('2026-11',hoy)});
assert.equal(comienzo.principio,0);
assert.equal(comienzo.mercado,500);
assert.equal(comienzo.etapa,1e5);
const ventaTotal=resumen([{...compras[0]},{id:7,fecha:'2026-12-13',sats:1e5,monto:60,tipo:'venta'}],null,hoy);
assert.equal(cierre({...datos,items:ventaTotal.items,traslados:[],precio:null}).mercado,1000);
assert.equal(cierre({...datos,desde:'2026-12-04',hasta:'2026-12-04'}).final,null);
const dias=agenda(items,traslados,'2026-12');
assert.equal(dias.get('2026-12-01').etapa,250000);
assert.equal(dias.get('2026-12-03').red,1500);
assert.equal(dias.get('2026-12-03').traslados,1);
assert.equal(dias.get('2026-12-02').retiros,100000);
assert.equal(dias.get('2026-12-08').regreso,444);
assert.equal(dias.has('2026-11-27'),false);
assert.equal(agenda(resumen([...compras,{id:7,fecha:'2026-12-14',sats:70000,monto:30}],precio,hoy).items,[],'2026-12').get(hoy).etapa,500000);
const extra={tipo:'compra',fecha:'2026-12-01',sats:199999,monto:100};
assert.deepEqual(referencia(extra,historico,precio,hoy),{estimados:208333,diferencia:-8334,precio:48000,actual:false});
assert.equal(referencia({...extra,fecha:hoy},historico,precio,hoy).estimados,192307);
assert.equal(referencia({...extra,fecha:'2026-12-04'},historico,precio,hoy),null,'no tomar el día anterior por referencia');
assert.equal(referencia({...extra,tipo:'venta'},historico,precio,hoy),null);
assert.equal(referencia({...extra,fecha:hoy},historico,null,hoy),null);
assert.equal(referencia({...extra,monto:.01},[['2026-12-01',.25]],null,hoy).estimados,4000000);
// El monto guardado tiene ocho decimales. Redondear antes del cotejo
// inventaría una diferencia incluso con idéntica cotización.
for(const [sats,monto,cierreDia] of [[77320,48.325,62500],[1,.000625,62500],[1,1e-8,1],[1e8,999999999.99,999999999.99],[1e8,52000.125,52000.125]]){
  const r=referencia({...extra,sats,monto},[[extra.fecha,cierreDia]],null,hoy);
  assert.deepEqual(r,{estimados:sats,diferencia:0,precio:cierreDia,actual:false});
}
const partes=[1,2].map(id=>({id,fecha:datos.desde,monto:.625,sats:1000,extra:true}));
const preciso=cierre({...datos,items:resumen(partes,62500,hoy).items,traslados:[],precio:62500});
assert.deepEqual([preciso.aportes,preciso.extras,preciso.final,preciso.mercado],[125,125,125,0]);
const salidasFinas=partes.map(p=>({...p,id:2+p.id,fecha:hoy,tipo:'venta'}));
const gastado=cierre({...datos,items:resumen([...partes,...salidasFinas],62500,hoy).items,traslados:[],precio:62500});
assert.deepEqual([gastado.aportes,gastado.salidas,gastado.final,gastado.mercado],[125,125,0,0]);
for(const [dato,delta] of [['0',-123400],['123,400',0],['123 400',0],['123401',1]])assert.equal(cuadrar(123400,dato),delta);
for(const texto of ['','123,4','2.99','-21','3x','2e3','  ','2100000000000001','correo@ejemplo.net'])assert.equal(cuadrar(12,texto),null);
assert.equal(cuadrar(-2,'3'),5);
console.log('286, 288–291 · cambios en centavos, cierres ausentes, agenda, referencia, conciliación');
