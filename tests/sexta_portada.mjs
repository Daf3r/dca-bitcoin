// 147 · La selección rápida debe coincidir con la que se obtiene construyendo
// las obras completas, incluso con ventas, meses vacíos o precios ausentes.
import assert from 'node:assert/strict';
import {DIBUJOS, dibujosListos, objetoDeHoy, partitura, estratosMes,
  sellosSemana, semanasManta, mantaPrimerAnio} from '../app/static/lib.js';
function referencia(items,hoy) {
  const compras=items.filter(c=>c.tipo!=='venta');
  if(!compras.length)return [];
  const semanas=new Set(compras.map(c=>Math.floor((Date.parse(c.fecha)-Date.UTC(2000,0,3))/604800000)));
  const listos={
    tronco:compras.length>=3 && new Set(compras.map(c=>c.fecha.slice(0,7))).size>=2,
    constelacion:compras.length>=12,
    torre:compras.length>=3,
    manta:semanas.size>=4,
    estratos:estratosMes(items,hoy).length>=3,
    partitura:(partitura(items).at(-1)?.notas.length??0)>=4,
  };
  return DIBUJOS.filter(d=>listos[d.vh]);
}
let semilla=20261212,n=0;
const azar=limite=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return semilla%limite};
const dia=t=>new Date(t).toISOString().slice(0,10);
for(const hoy of ['2024-02-29','2025-01-02','2026-12-12']){
  for(let i=0;i<84;i++){
    const items=Array.from({length:i%21},(_,j)=>({
      id:j+1,sats:100+azar(40000),extra:!azar(4),precio:azar(5)?53000+azar(7000):0,
      tipo:!azar(6)?'venta':'compra',fecha:dia(Date.parse(hoy)-azar([1,7,26,64,160,800][Math.floor(i/3)%6])*86400000)
    }));
    for(const libro of [items,items.slice().reverse(),items.slice().sort((a,b)=>a.fecha.localeCompare(b.fecha))]){
      const esperado=referencia(libro,hoy);
      assert.deepEqual(dibujosListos(libro,hoy),esperado);
      assert.deepEqual(objetoDeHoy(libro,hoy),esperado.length?esperado[Math.round(Date.parse(hoy)/86400000)%esperado.length]:null);
      const m=semanasManta(libro,hoy);
      assert.deepEqual(sellosSemana(libro,hoy,m),sellosSemana(libro,hoy));
      assert.deepEqual(mantaPrimerAnio(libro,hoy,m),mantaPrimerAnio(libro,hoy));
      n++;
    }
  }
}
console.log('OK 147 ·',n,'series, dibujos del día, sellos y manta');
