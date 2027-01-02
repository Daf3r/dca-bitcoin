// A observa, B llama a dispose del grupo de luces al retirarse su disco, V observa.
import assert from 'node:assert/strict';
import {ventana} from './ventana.mjs';
const archivos=process.argv.slice(2);
assert.equal(archivos.length,3);
const casos=archivos.map(f=>ventana(f,Number(process.env.MINUTOS||180)));
const {mundo,version,paso,minutos}=casos[0];
if(minutos===30)assert(casos.every(c=>c.lucesFijas));
const encuesta=casos.map(({mundo:m,paso:p,version:v,cortes,salidas,sin},i)=>{
  assert.deepEqual([m,p,v],[mundo,paso,version]);
  const modo=i===1?'B':'A';
  for(const c of cortes){
    assert.equal(c.luces.modo,modo);
    assert(Array.isArray(c.gl.salidas));
  }
  const fin=cortes.at(-1);
  const lista=fin.luces.datos.filter(x=>x.fin!==null);
  assert(lista.length>0,'Ningún disco retirado. No prueba la intervención.');
  const huella=[],sinBaja=[];
  let bytes=0;
  for(const x of lista){
    assert(x.inicio<=x.fin&&x.fin<=minutos);
    assert.equal(x.baja,modo==='B'?x.fin:null);
    assert(x.matriz.bytes===64*x.cantidad&&x.color.bytes===12*x.cantidad);
    for(const [k,dato] of [['instanceMatrix',x.matriz],['instanceColor',x.color]]){
      assert.equal(dato.baja,x.baja,'Se requiere la baja de los dos atributos');
      assert(dato.alta<=x.inicio);
      bytes+=dato.bytes;
      if(dato.baja===null)sinBaja.push([dato.alta,k,dato.bytes]);
    }
    huella.push([x.cantidad,x.inicio,x.fin]);
  }
  const reservados=salidas.filter(x=>x.tipo==='Buffer');
  const evidencia=reservados.map(x=>[x.alta,x.atributo,x.bytes]);
  const faltan=[];
  for(const x of sinBaja){
    const j=evidencia.findIndex(y=>y.every((v,i)=>v===x[i]));
    if(j>=0)evidencia.splice(j,1);
    else faltan.push(x);
  }
  if(minutos===30){
    const fines=[...new Set(lista.map(x=>x.fin))].sort((a,b)=>a-b);
    assert.deepEqual(fines,[4,10,16]);
    for(const fin of fines)assert.deepEqual(lista.filter(x=>x.fin===fin).map(x=>x.cantidad),
      lista.filter(x=>x.fin===4).map(x=>x.cantidad));
  }
  return {huella,bytes,bajas:modo==='B'?2*lista.length:0,sin,otros:evidencia,faltan};
});
assert.deepEqual(encuesta[0].huella,encuesta[2].huella,'No se repitieron las mismas retiradas');
assert.deepEqual(encuesta[0].huella,encuesta[1].huella,'La intervención cambió el recorrido');
console.log(JSON.stringify({mundo,version,paso,minutos,encuesta}));
