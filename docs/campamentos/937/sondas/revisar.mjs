// node revisar.mjs serie-de-vistas.jsonl planos-de-altura.jsonl
// Una pareja por mapa. Se contrastan los JSONL publicados por las dos sondas.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const rutas=process.argv.slice(2), mapas=new Set();
assert(rutas.length && rutas.length%2===0);
const lee=f=>readFileSync(f,'utf8').trim().split('\n').map(q=>JSON.parse(q));
const serie=['seco','visita','nieve','fiesta','cohetes','salida'];
const planos=['0-plaza','1-plaza','2-camino','3-camino','4-plaza','4-camino'];
for(let i=0;i<rutas.length;i+=2){
 const fotos=lee(rutas[i]), datos=lee(rutas[i+1]);
 const mapa=fotos[0].mapa;
 assert(mapa&&!mapas.has(mapa)&&[...fotos,...datos].every(q=>q.mapa===mapa));
 mapas.add(mapa);
 const fin=fotos.filter(q=>q.fase==='fin');
 const orden=mapa==='islas'?['AA','CA','CC','AA']:['AA','CA','AA'];
 assert.deepEqual(fin.map(q=>q.caso+q.local),orden);
 assert.equal(fotos.length,fin.length*7+fin.length-2);
 let referencia,pixeles=0,pares=0;
 for(const [j,s] of fin.entries()){
   assert(s.indice===j&&s.vueltas===1&&s.nieve&&s.cohetes&&s.venado&&s.fiesta&&!s.error&&!s.perdido);
   const secuencia=fotos.filter(q=>q.indice===j).map(q=>q.fase);
   assert.deepEqual(secuencia,['seco',...(s.caso==='A'?[]:['reserva']),...serie.slice(1),'fin']);
   assert.deepEqual(s.serie.map(p=>p.nombre),serie);
   const actual=s.serie.map(({nombre,ancho,alto,llamadas,triangulos,colores,distintos,maximo})=>{
     assert(ancho===960&&alto===475&&colores>=64&&llamadas>0&&triangulos>3000);
     assert.equal(distintos,0,nombre);
     assert.equal(maximo,0,nombre);
     if(j){pares++;pixeles+=ancho*alto;}
     return {nombre,llamadas,triangulos};
   });
   referencia??=actual;
   assert.deepEqual(actual,referencia);
 }
 assert.equal(datos.length,5);
 const retiro=datos.pop();
 assert(retiro.error===0&&!retiro.perdido&&retiro.pendientes===0&&retiro.vivos===0);
 assert(retiro.usados===16&&retiro.retiros===16&&retiro.lecturas===24&&retiro.distintos===0&&retiro.suelta===2);
 assert.deepEqual(datos.map(q=>q.caso),[...'ABAB']);
 const enlaces=[];
 let control;
 for(const [j,q] of datos.entries()){
   assert(q.indice===j&&q.planos.length===6);
   assert.deepEqual(q.planos.map(p=>p.nombre),planos);
   const valores=q.planos.map(p=>{
     assert(p.partes===4&&p.llamadas>0&&p.triangulos>0&&p.distintos===0);
     return [p.llamadas,p.triangulos];
   });
   control??=valores;
   assert.deepEqual(valores,control);
   enlaces.push(q.planos.reduce((s,p)=>s+p.enlaces,0));
   assert.equal(q.despues.texturas,q.antes.texturas);
   assert.equal(q.despues.programas-q.antes.programas,j%2?6:0);
   if(j!==3)assert.equal(q.alSalir.programas,q.antes.programas);
 }
 assert.deepEqual(enlaces,[18,6,18,6]);
 console.log(JSON.stringify({mapa,pares,pixeles,enlaces,lecturas:retiro.lecturas,triangulos:control.map(v=>v[1])}));
}
