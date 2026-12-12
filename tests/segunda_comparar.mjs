import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { resumen } from '../app/static/lib.js';
import { informePeriodo, csvComparacion } from '../app/static/analisis.js';
import { pagina, servidor } from './segunda_base.mjs';

const movimientos=[
  {id:1,fecha:'2026-01-30',sats:200000,monto:100,precio:50000,nota:'Reservada'},
  {id:2,fecha:'2026-02-01',sats:100000,monto:85,precio:85000},
  {id:3,fecha:'2026-02-02',sats:500,monto:0,precio:85000,tipo:'venta'},
];
const base={items:resumen(movimientos,95000,'2026-02-04').items,precio:null,hoy:'2026-02-04',wallets:[],
  historico:[['2026-01-31',82000],['2026-02-01',85000],['2026-02-03',85900]],
  traslados:[{id:23,sentido:'entre_wallets',fecha:'2026-02-02',sats:10000,comision:500,comision_id:3,wallet_destino_id:7}]};
const a=informePeriodo({...base,desde:'2026-02-01',hasta:'2026-02-03'});
const b=informePeriodo({...base,desde:'2026-01-28',hasta:'2026-01-29'});
assert.deepEqual([a.aportado,a.entradas,a.salidas,a.comisiones,a.saldo,a.cambioBTC],[85,100000,500,500,299500,3900]);
assert.deepEqual(a.dias.map(d=>d.cambioBTC),[3000,null,null]);
assert.deepEqual([b.aportado,b.entradas,b.saldo,b.precio,b.cambioBTC],[0,0,0,null,null]);
const csv=csvComparacion(a,b);
assert.ok(!csv.includes('Reservada'));
assert.equal(csv.trimEnd().split('\r\n').length,6);
assert.ok(csv.includes('A,2026-02-02,0.00,0,500,500,299500,,\r\n'));
const browser=await chromium.launch(), srv=await servidor('mil');
try{
  const {p,abrir,foto,cerrar}=await pagina(browser,srv.url,{width:390,height:850,tema:'oscuro',lector:true});
  await p.clock.install({time:new Date('2026-12-12T18:00:00Z')});
  await abrir();
  // Las etiquetas deben usar la voz del libro antes de dibujar las curvas.
  for(const id of ['c-lienzo','s-lienzo']){
    assert.match(await p.getAttribute('#'+id,'aria-label'),/del libro/);
    assert.equal(await p.locator('#'+id+' svg').count(),0);
  }
  await p.click('#pestanas [data-pestana="graficos"]');
  await p.click('#ob-atajo');
  await p.click('#ob-rangos [data-plazo="30"]');
  await p.click('#ob-comparar summary');
  await p.waitForSelector('#ob-pares td');
  const alinear=()=>p.locator('#ob-comparar').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'start'}));
  await alinear();
  await foto('105-comparar');
  const numeros=()=>p.locator('#ob-pares tbody tr').evaluateAll(filas=>filas.map(f=>f.cells[1].innerText.replace(/[^0-9.-]/g,'')));
  const esperado=await numeros();
  assert.equal(await p.getAttribute('#ob-guia','max'),'30');
  await p.press('#ob-guia','ArrowRight');
  assert.match(await p.getAttribute('#ob-guia','aria-valuetext'),/Día 1 de 30/);
  const [descarga]=await Promise.all([p.waitForEvent('download'),p.click('#ob-csv-pares')]);
  const lineas=(await readFile(await descarga.path(),'utf8')).trimEnd().split('\r\n').slice(1);
  assert.equal(lineas.length,60);
  const serie=lineas.filter(f=>f.startsWith('A,')).map(f=>f.split(','));
  assert.deepEqual((await numeros()).slice(0,5).map(Number),serie[0].slice(2,7).map(Number));
  for (const j of [1,2,3]) assert.equal(Number(esperado[j]),serie.reduce((n,d)=>n+Number(d[j+2]),0));
  await p.setViewportSize({width:320,height:680});
  await p.evaluate(()=>{document.documentElement.style.fontSize='120%';});
  const elegir=async(id,valor)=>{await p.fill(id,valor);await p.dispatchEvent(id,'change');};
  await elegir('#ob-desde-b','2026-12-31');
  assert.ok(await p.isVisible('#ob-revisar-b')&&await p.isHidden('#ob-pares'));
  await elegir('#ob-desde-b','2025-10-10');
  await elegir('#ob-hasta-b','2025-10-11');
  await p.press('#ob-guia','End');
  assert.match(await p.innerText('#ob-pares'),/Fuera del periodo/);
  await alinear();
  await foto('105-dia');
  assert.ok(await p.locator('#ob-hoja').evaluate(e=>e.scrollWidth-e.clientWidth<2));
  await p.press('#ob-guia','Home');
  assert.equal(await p.innerText('#ob-franja'),'Periodos completos');
  await p.click('#ob-menu [data-ob=dca]');
  assert.ok(await p.isHidden('#ob-comparar'));
  await p.click('#ob-cerrar');
  await p.waitForSelector('#ob-pares td',{state:'detached'});
  await cerrar();
  console.log('105 · Cortes, huecos, comisión, intervalos distintos, teclado y CSV diario');
}finally{srv.parar();await browser.close();}
