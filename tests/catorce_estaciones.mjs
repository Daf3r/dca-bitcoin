import assert from 'node:assert/strict';
import {programasDelValle,postalDelDia,fechaDePostal} from '../app/static/estaciones-tv.js';
import {existsSync} from 'node:fs';
/** (498) La foto de cada escena, y que su archivo exista. */
const lamina=cual=>new URL('../app/static/foto-'+cual+'.webp',import.meta.url);

const serie=programasDelValle('2026-12-14');
assert.deepEqual(serie.map(p=>[p.id,p.vistas.length,p.demora]),[
  ['anio',12,5000],['navidad',43,12000],['reposo',4,45000],
]);
assert.equal(serie[0].demora*serie[0].vistas.length,60000);
assert.equal(serie[1].vistas[serie[1].inicio](572).dia,'2026-12-14');
const primero=programasDelValle('2027-01-01')[1];
assert.equal(primero.vistas[primero.inicio](572).dia,'2027-01-01');
assert.equal(primero.vistas[0](572).dia,'2026-12-01');
assert.equal(primero.vistas.at(-1)(572).dia,'2027-01-06');
assert.equal(programasDelValle('2026-05-31')[1].inicio,0);
assert.equal(new Set(serie[1].vistas.map(f=>f(732).dia)).size,37);
assert.equal(new Set(serie[0].vistas.map(f=>f(732).dia.slice(5,7))).size,12);
for(const ancho of [572,816]){
  const titulos=new Set(),fotos=new Set();
  for(const p of serie) for(const dibujar of p.vistas){
    const estampa=dibujar(ancho);
    assert.ok(estampa.titulo.length>3);
    titulos.add(estampa.titulo);
    fotos.add(estampa.foto);
    assert.doesNotMatch(estampa.titulo,/sats|USD|BTC|compras?|[$@]|\d{4}/i);
    assert.match(estampa.svg,new RegExp('viewBox="0 0 '+ancho+' 460"'));
    // Una sola foto, de la propia app; ni dibujos, ni estilos, ni nada de fuera.
    assert.equal((estampa.svg.match(/<image /g)||[]).length,1);
    assert.match(estampa.svg,/<image href="[^":]*\/foto-[a-z0-9-]+\.webp"/);
    assert.doesNotMatch(estampa.svg,/<style|style=|<text\b|<script|<path|<foreignObject|onload|undefined|NaN|Infinity/i);
    assert.ok(existsSync(lamina(estampa.foto)),estampa.titulo+' → '+estampa.foto);
  }
  assert.equal(titulos.size,59,'cada parada tiene su propio título');
  assert.ok(fotos.size>=50,'casi todas las paradas tienen su propia foto ('+fotos.size+')');
}
for(const invalida of ['2026-02-29','2026-11-31','2026-00-01','2026-13-15','2026-12-32','hoy','2026-12-31<svg/>','2026-12-31\n','',null,undefined,{}]){
  assert.equal(fechaDePostal(invalida),false);
  assert.equal(postalDelDia(invalida),null);
}
assert.ok(fechaDePostal('2024-02-29'));
const distintos=new Set();
for(let i=0;i<366;i++){
  const dia=new Date(Date.UTC(2024,0,i+1)).toISOString().slice(0,10);
  const estampa=postalDelDia(dia);
  assert.ok(existsSync(lamina(estampa.foto)),dia+' → '+estampa.foto);
  assert.ok(!estampa.svg.includes(dia));
  assert.doesNotMatch(estampa.titulo,/sats\b|\bBTC\b|\d{4}/i);
  distintos.add(estampa.foto);
}
assert.ok(distintos.size>40);
assert.deepEqual(postalDelDia('2026-12-24'),postalDelDia('2026-12-24'));
console.log('250, 252 y 302 · 60 segundos, cuatro estaciones, 37 días y 366 postales sin libro, cada una con su foto (498)');
