// A original, B adelanta las formas, C adelanta también los programas y A sin ayuda.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const archivos=process.argv.slice(2);
assert.equal(archivos.length,4,'Se esperan las cuatro pasadas');
const [a,b,c,v]=archivos.map(r=>JSON.parse(readFileSync(r,'utf8')));
assert.deepEqual(v,a,'No se recuperó la referencia');
const parte=(q,i)=>q.detalles.find(f=>f.i===i);
const tarde=q=>q.detalles.reduce((s,o)=>s+(o.i>q.alAbrir?o.P:0),0);
const resumen=q=>({
 mapa:q.mapa,ancho:q.ancho,alto:q.alto,hz:q.hz,alAbrir:q.alAbrir,
 conteo:q.conteo,total:q.total,programas:q.programas,
 envio:q.detalles.map(({i,dibujos,triangulos,G,M,T,huesos,cargados})=>[i,dibujos,triangulos,G,M,T,huesos,cargados])
});
assert.equal(a.alAbrir,2);
const delta=parte(a,3).vertices-parte(b,3).vertices;
assert(delta>0);
for(const q of [b,c]){
 assert.deepEqual(resumen(q),resumen(a));
 assert.equal(parte(q,3).vertices,parte(a,3).vertices-delta);
 assert.equal(parte(q,1).vertices,parte(a,1).vertices+delta);
}
assert.deepEqual(a.uso,b.uso);
assert.equal(tarde(a),tarde(b));
assert.equal(c.uso.antes-a.uso.antes,tarde(a)-tarde(c));
assert(tarde(c)<tarde(b));
console.log(JSON.stringify({mapa:a.mapa,delta,posiciones:[a,b,c,v].map(q=>parte(q,3).vertices),
 enlaces:[a,b,c,v].map(tarde),programas:a.programas,total:a.total}));
