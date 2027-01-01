// ANTES=../base node docs/campamentos/935/sondas/calle.mjs
// Se comprueban también una mudanza y una segunda visita al mismo pueblo.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {abreCalle} from '../../../../valle3d/fuente/abre-calle.js';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const hasta=(n,parte=null)=>({n,parte,nuevo:'',recien:'',obras:0,lleva:0,arbol:0});
const completo={...hasta(16),obras:6,arbol:12};
const ayer={...hasta(15),obras:5,lleva:5,arbol:11};
const casos=[
  {pueblo:hasta(0)},
  {pueblo:hasta(5,2)},
  {pueblo:{...hasta(3),antes:hasta(2,3)}},
  {pueblo:{...completo,antes:ayer},deUna:true},
  {pueblo:{...completo,antes:ayer}},
  {pueblo:{...completo,antes:ayer},reposo:true}
];
function huella(g){
  const h=createHash('sha256');
  const dato=x=>h.update(JSON.stringify(x));
  g.traverse(o=>{
    dato([o.type,o.children.length,o.visible,o.layers.mask,o.castShadow,o.receiveShadow,o.renderOrder,
      o.position.toArray(),o.quaternion.toArray(),o.scale.toArray(),o.material?.type,o.material?.side]);
    if(!o.geometry)return;
    const m=o.geometry;
    dato([m.drawRange,m.userData.grandes,m.groups]);
    for(const [k,a] of [['index',m.index],...Object.entries(m.attributes)])if(a){
      dato([k,a.array.constructor.name,a.itemSize,a.normalized,a.count]);
      h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
    }
    if(o.isSkinnedMesh)dato(o.skeleton.boneInverses.map(b=>b.toArray()));
  });
  return h.digest('hex');
}
async function cargar(de){
  const fuente=n=>import(pathToFileURL(resolve(de,'valle3d/fuente/'+n+'.js')).href);
  const {barrio}=await fuente('barrio'), {vecindad}=await fuente('vecindad');
  return {barrio,vecindad};
}
const previo=await cargar(process.env.ANTES||raiz),actual=await cargar(raiz);
async function corrida({barrio,vecindad},dia,partes){
  const {pueblo,reposo}=dia,op={deUna:!!(reposo||dia.deUna)};
  const bar=barrio(),vec=vecindad();
  let pausas=0;
  const ahora=partes?await abreCalle(bar,vec,dia,reposo,async()=>{pausas++;},true):
    {casas:bar.pon(pueblo,op),vecinos:vec.pon(pueblo,op)};
  const estado=()=>[huella(bar.grupo),bar.obra,bar.hay,huella(vec.grupo),vec.todos.map(s=>[s.quien,s.estrena])];
  const alAbrir=estado(),repite=[bar.pon(pueblo,op),vec.pon(pueblo,op)];
  const despues=hasta(pueblo.n===0?2:1);
  const cambia=[bar.pon(despues),vec.pon(despues),estado()];
  return {pausas,resultado:{ahora,alAbrir,repite,cambia}};
}
for(const [i,d] of casos.entries()){
  const a=await corrida(previo,d,false);
  const b=await corrida(actual,d,true);
  assert.deepEqual(b.resultado,a.resultado);
  assert.deepEqual(b.resultado.repite,[false,false]);
  if(!globalThis.scheduler?.yield && d.pueblo.n>=5)assert(b.pausas>0);
  console.log('Calle',i+1,'· casas y vecinos idénticos · turnos devueltos en la ruta sin scheduler',b.pausas);
}
