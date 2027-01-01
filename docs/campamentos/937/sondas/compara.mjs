// Control, reserva de programas, reserva de programas y atributos, retirada. Un archivo por mapa.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const ficheros=process.argv.slice(2);
assert(ficheros.length);
const etapas=['seco','visita','nieve','fiesta','cohetes','salida'];
function suma(filas){
 const cuenta={programas:0,durante:0,bytes:0,formas:0,materiales:0,nuevas:0,llamadas:0,triangulos:0,pico:0};
 for(const f of filas){
   for(const p of Object.values(f.porPaso))for(const k of ['programas','durante','bytes','formas','materiales','nuevas'])cuenta[k]+=p[k];
   for(const p of Object.values(f.envios)){
     cuenta.llamadas+=p.llamadas;
     cuenta.triangulos+=p.triangulos;
   }
   cuenta.pico=Math.max(cuenta.pico,f.pico.bytes);
 }
 return cuenta;
}
for(const archivo of ficheros){
 const datos=readFileSync(archivo,'utf8').trim().split('\n').map(f=>JSON.parse(f)),{mapa}=datos[0];
 assert(datos.every(f=>f.mapa===mapa));
 const fin=datos.filter(f=>f.fase==='fin');
 assert.deepEqual(fin.map(f=>f.caso),['A','B','C','A']);
 assert.equal(datos.length,30);
 const filas=fin.map((f,i)=>{
   assert(f.indice===i&&f.vueltas===1&&!f.error&&!f.perdido&&f.venado&&f.nieve&&f.fiesta&&f.cohetes);
   const lista=datos.filter(x=>x.indice===i&&x.fase!=='fin');
   assert(lista.every(x=>x.caso===f.caso));
   const reserva=lista.filter(x=>x.fase==='reserva');
   assert.equal(reserva.length,Number(f.caso!=='A'));
   const viaje=lista.filter(x=>x.fase!=='reserva');
   assert.deepEqual(viaje.map(x=>x.fase),etapas);
   assert(viaje.every(x=>x.tras.cuadros>x.antes.cuadros&&x.tras.nivel===x.antes.nivel));
   const previa=suma(reserva),activa=suma(viaje);
   assert(!previa.durante&&!previa.llamadas&&!previa.triangulos);
   return {caso:f.caso,previa,activa,viaje};
 });
 const [original,b,c,vuelta]=filas;
 const sello=({fase,pasos,vuelta,actores,envios,antes,tras})=>{
   const estado=({formas,texturas,programas,...s})=>s;
   return {fase,pasos,vuelta,actores,envios,antes:estado(antes),tras:estado(tras)};
 };
 for(const q of filas.slice(1)){
   assert.deepEqual(q.viaje.map(sello),original.viaje.map(sello),'Cambió la escena o los envíos por pasada');
 }
 assert.deepEqual(vuelta.activa,original.activa,'Cambió el total al retirar la reserva');
 for(let i=0;i<etapas.length;i++){
   const f=original.viaje[i],g=vuelta.viaje[i];
   assert.deepEqual(f.porPaso,g.porPaso,'No volvió la carga de '+f.fase);
   assert.deepEqual(f.enlaces,g.enlaces);
 }
 const porTramo=original.viaje.map(({fase,enlaces},i)=>({
   fase,porPaso:enlaces.map(q=>q.paso),cantidades:filas.slice(0,3).map(f=>suma([f.viaje[i]]))
 }));
 const extra=filas.slice(1,3).map(({caso,previa,activa,viaje})=>({
   caso,programas:activa.programas+previa.programas-original.activa.programas,
   bytes:activa.bytes+previa.bytes-original.activa.bytes,
   formasAntes:viaje[1].antes.formas-original.viaje[1].antes.formas,
   texturasAntes:viaje[1].antes.texturas-original.viaje[1].antes.texturas,
   formasAlSalir:viaje.at(-1).tras.formas-original.viaje.at(-1).tras.formas,
   texturasAlSalir:viaje.at(-1).tras.texturas-original.viaje.at(-1).tras.texturas
 }));
 console.log(JSON.stringify({mapa,extra,totales:filas.map(({caso,previa,activa})=>({caso,previa,activa})),porTramo}));
}
