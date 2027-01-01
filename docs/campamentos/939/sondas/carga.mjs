// Las posiciones, los huesos y el contenido de las mallas tienen que coincidir con el tren de referencia.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,resolve} from 'node:path';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const {build}=createRequire(join(raiz,'valle3d/package.json'))('esbuild');
const antes=resolve(process.env.ANTES||raiz);
const {MUNDOS}=await import(pathToFileURL(join(antes,'valle3d/mundos.mjs')).href);
const despues=resolve(process.env.DESPUES||raiz);
assert.notEqual(antes,despues,'Se necesitan dos copias independientes');
const solo=process.argv[2],mapas=['valle',...MUNDOS];
if(solo)assert(mapas.includes(solo));

async function motor(base,mapa,clave){
  const v=join(base,'valle3d');
  const {delMundo}=await import(pathToFileURL(join(v,'mundos.mjs')).href);
  const mundo=mapa==='valle'?'':mapa;
  const {outputFiles:[js]}=await build({
    stdin:{contents:"export {tren} from './tren.js';export * as F from './tren-vestido.js';export {Vector3,BufferGeometry,Scene} from 'three';export {enUna} from './una-pieza.js';",resolveDir:join(v,'fuente')},
    plugins:[delMundo(mundo,{cocido:'crudo'})],bundle:true,write:false,format:'esm',platform:'node',target:'es2022',minify:true,legalComments:'none'
  });
  // «moldesDelTren» recuerda a cada pasajero. Dos módulos, para empezar en frío los dos.
  const modulo='data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64');
  return import(modulo+'#'+clave);
}

function prueba({tren,F,Vector3,Scene,enUna},caso='normal'){
  const t=tren(F),e=new Scene(),ojo=new Vector3(0,0,20000);
  e.add(t);
  const {mira,taller,vagon,sueltaChimenea,mueve}=t.userData,{piezas}=taller;
  const uniones=enUna(e,()=>[t],{deUna:caso==='foto'});
  const hash=createHash('sha256'),apuntes=[],altas=new Map();
  const usa=(a)=>hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));
  const pol=()=>e.children.filter(p=>p.userData.juntas);
  const nuevos=[];
  let bajas=0;
  for(let i=1;i<=108;i++){
    const cerca=(caso==='puerta'&&i>=75&&i<78)||(caso==='mixto'&&i>=41&&i<51);
    if(caso==='puerta'&&i===18)vagon.userData.hazla();
    if(caso==='mixto'&&i===56)sueltaChimenea();
    if(caso==='mixto'&&i===65)sueltaChimenea(false);
    if(caso==='pausa'&&(i===40||i===63||i===65||i===75))uniones.para(i===40||i===65);
    mueve(i/60);
    mira(ojo,cerca?800000:500,true);
    uniones.mueve(ojo);
    e.updateMatrixWorld();
    hash.update(JSON.stringify([i,piezas.map(([g])=>[g.visible,g.userData.hecha, g.children[3].visible]),pol().length]));
    for(const p of pol()){
      const g=p.geometry, s=p.skeleton;
      let q=altas.get(g);
      if(!q){
        altas.set(g,q=altas.size+1);
        g.addEventListener('dispose',()=>bajas++);
        const n=g.attributes.position.count;
        nuevos.push([i,n,p.userData.juntas]);
      }
      s.update();
      hash.update(JSON.stringify([p.visible,p.layers.mask,p.castShadow,p.receiveShadow,p.userData.juntas,p.position.toArray(),p.geometry.drawRange]));
      usa(s.boneMatrices);
      if(i===1 || [41,42,56,57,71,72,86,87,108].includes(i)){
        for(const k of Object.keys(g.attributes).sort())usa(g.attributes[k].array);
        usa(g.index.array);
        apuntes.push([i,p.userData.juntas,g.attributes.position.count,...p.position.toArray().map(n=>+n.toFixed(4))]);
      }
    }
  }
  uniones.cierra();
  assert.equal(bajas,altas.size,'Geometrías no liberadas o liberadas más de una vez');
  assert.equal(pol().length,0);
  return {caso,bajas,apuntes,nuevos,dato:hash.digest('hex')};
}
for(const mapa of solo?[solo]:mapas){
  try{
    const a=await motor(antes,mapa,'A'),b=await motor(despues,mapa,'C');
    for(const caso of ['normal','puerta','mixto','pausa','foto']){
      const q=prueba(a,caso),r=prueba(b,caso);
      console.log(JSON.stringify({mapa,caso,antes:q.bajas,ahora:r.bajas,a:q.dato,b:r.dato,uniones:q.nuevos,resto:r.nuevos}));
      assert.deepEqual(q.apuntes,r.apuntes,'Desplazamiento de lote');
      assert.equal(q.dato,r.dato,'Atributos, índices, poses o huesos distintos');
      if(caso==='normal')assert.equal(q.bajas-r.bajas,4,'No se evitaron las cuatro repeticiones');
    }
  }catch(e){console.error(mapa,e.message.slice(0,198),e.stack?.split('\n').filter(x=>x.includes('carga.mjs')).join('\n'));process.exitCode=1;break;}
}
