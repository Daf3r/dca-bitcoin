// A, B y retirada A del mismo mapa. Cada registro viene de relevos.mjs visita.
// Admite una sola toma para estudiar los contadores antes de una intervención.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const mb=n=>Math.round(n/1048576*100)/100;
const nombres=['motor','escena','renderer','lienzo','contexto'];
function sesion(ruta){
 const lineas=readFileSync(ruta,'utf8').trim().split(/\r?\n/).map(l=>JSON.parse(l));
 const {primero:mapa,version,vueltas,movil,dibujo}=lineas[0],base=lineas[1];
 const {tv,destino,puerto=false}=lineas[2];
 assert(Number.isInteger(vueltas)&&vueltas>0&&vueltas<=12);
 assert.equal(lineas.length,4+4*vueltas);
 assert.deepEqual(lineas.slice(0,3).map(k=>k.fase),['inicio','base','condiciones']);
 assert.equal(lineas.at(-1).fase,'fin');
 assert(lineas.every(q=>q.modo==='visita'&&q.dibujo===dibujo));
 assert(['logico','reservas','entero'].includes(dibujo));
 assert(typeof tv==='boolean'&&['orilla','portada'].includes(destino));
 assert(typeof puerto==='boolean'&&(!puerto||mapa==='islas'));
 const entorno={mapa,version,vueltas,movil,dibujo,tv,destino,puerto};
 const lecturas=[];
 function toma(q,n,encendido){
   assert(q.mapa===mapa&&q.documentos===1&&q.fallos===0&&q.fuera===0&&q.restauradas===0);
   // r.forceContextLoss() emite un evento real por cierre. El doble lógico no lo emite.
   assert.equal(q.perdidas,dibujo==='logico'?0:n,'Debe haber una pérdida por cierre real, ninguna espontánea');
   assert(q.vivo===encendido&&q.lienzos===+encendido);
   assert(q.bajas===n&&q.altas===n+Number(encendido));
   assert(Number.isSafeInteger(q.js)&&q.js>0&&Number.isSafeInteger(q.externa)&&q.externa>=0);
   assert.equal(q.anteriores.length,n);
   assert(q.anteriores.every(g=>Array.isArray(g)&&g.length===new Set(g).size&&g.every(s=>nombres.includes(s))));
   const quedan=Object.fromEntries(nombres.map(k=>[k,q.anteriores.filter(h=>h.includes(k)).length]));
   lecturas.push({fase:q.fase,i:q.i,quedan,js:mb(q.js),externa:mb(q.externa),variacion:mb(q.externa-base.externa)});
 }
 toma(base,0,true);
 for(let i=1;i<=vueltas;i++){
   const [vista,apagado,espera,reinicio]=lineas.slice(4*i-1,4*i+3);
   const r=[vista,apagado,espera,reinicio];
   assert(r.every(q=>q.i===i));
   assert.deepEqual(r.map(q=>q.fase),['vista','apagado','espera','reinicio']);
   assert(vista.tele===tv&&!apagado.tele&&!espera.tele&&!reinicio.tele);
   toma(vista,i-1,true);
   toma(apagado,i,false);
   toma(espera,i,false);
   toma(reinicio,i,true);
 }
 return {entorno,lecturas};
}
const serie=process.argv.slice(2).map(sesion);
assert([1,3].includes(serie.length),'Falta la retirada');
for(const z of serie){
 assert.deepEqual(z.entorno,serie[0].entorno);
 console.log(JSON.stringify(z));
}
if(serie.length===3){
 const [a,b,v]=serie;
 const todos=(z,f)=>z.lecturas.filter(q=>q.fase==='reinicio').every(f);
 for(const z of [a,v])assert(todos(z,q=>q.quedan.renderer===q.i&&q.quedan.escena===q.i&&q.quedan.lienzo===q.i),
    'No se reprodujo el crecimiento en el control');
 assert(todos(b,q=>Object.values(q.quedan).every(n=>n===0)),'Sobrevive al menos una referencia del motor tras volver');
}
