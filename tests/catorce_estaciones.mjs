import assert from 'node:assert/strict';
import {programasDelValle,postalDelDia,fechaDePostal} from '../app/static/estaciones-tv.js';
import {archivoAnimado} from '../app/static/ritmo-postal.js';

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
  const ilustraciones=new Set();
  for(const p of serie) for(const dibujar of p.vistas){
    const estampa=dibujar(ancho);
    assert.ok(estampa.titulo.length>3);
    ilustraciones.add(estampa.svg);
    assert.doesNotMatch(estampa.titulo,/sats|USD|BTC|compras?|[$@]|\d{4}/i);
    assert.match(estampa.svg,new RegExp('viewBox="0 0 '+ancho+' 460"'));
    assert.doesNotMatch(estampa.svg,/<style|<text\b|<script|<image|<foreignObject|onload|undefined|NaN|Infinity|href="(?!#)/i);
    const ids=[...estampa.svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,'duplicados en '+estampa.titulo);
    for(const ref of estampa.svg.matchAll(/(?:href="|url\()#([-\w]+)/g))
      assert.ok(ids.includes(ref[1]),'referencia '+ref[1]+' · '+estampa.titulo);
  }
  assert.equal(ilustraciones.size,59,'cada parada tiene su propia ilustración');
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
  const svg=archivoAnimado(estampa);
  assert.match(svg,/xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg,/@media \(prefers-reduced-motion:no-preference\)/);
  assert.match(svg,/@keyframes/);
  assert.doesNotMatch(svg,/<script|<text\b|<metadata|<image|<foreignObject|onload|undefined|NaN|href="(?!#)|url\((?!#)|@import|sats\b|\bBTC\b|\/api\/|\/visita|cookie/i);
  assert.ok(!svg.includes(dia));
  if(i%9===0)distintos.add(svg);
}
assert.ok(distintos.size>30);
assert.equal(archivoAnimado(postalDelDia('2026-12-24')),archivoAnimado(postalDelDia('2026-12-24')));
console.log('250, 252 y 302 · 60 segundos, cuatro estaciones, 37 días y 366 postales sin libro');
