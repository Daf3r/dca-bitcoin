// Control de las uniones de prendas, piezas y vecinos. No mide milisegundos.
// ANTES=../base node docs/campamentos/934/sondas/uniones.mjs
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const desde=(r,n)=>import(pathToFileURL(resolve(r,'valle3d',n)).href);
const T=await desde(raiz,'node_modules/three/build/three.module.js');
const {mergeGeometries}=await desde(raiz,'node_modules/three/examples/jsm/utils/BufferGeometryUtils.js');
const {sombraLigera,indicesJuntos}=await desde(raiz,'fuente/util.js');
const origen=process.env.ANTES;
const geo=g=>{
  const h=createHash('sha256');
  for(const [k,q] of [['índices',g.index],...Object.entries(g.attributes)]){
    h.update(JSON.stringify([k,q.array.constructor.name,q.itemSize,q.normalized,q.gpuType]));
    h.update(Buffer.from(q.array.buffer,q.array.byteOffset,q.array.byteLength));
  }
  return h.update(JSON.stringify([g.userData.grandes,g.drawRange])).digest('hex');
};

function forma(n,i,grandes,limite=n-1) {
  const g=new T.BufferGeometry();
  const a=new Float32Array(n*3);
  for(let j=0;j<a.length;++j)a[j]=Math.sin(i+j);
  g.setAttribute('position',new T.BufferAttribute(a,3));
  g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));
  g.setAttribute('color',new T.BufferAttribute(new Uint8Array(n*4).fill(11+i),4,true));
  g.setIndex([0,1,2,1,limite,0]);
  if(grandes!==undefined)g.userData.grandes=grandes;
  return g;
}
// Referencia independiente. Three concatena posiciones e índices. Los grandes de
// cada parte van delante del resto, pero el contorno no se reordena.
let pruebas=0;
for(const n of [6,65534,65535,65536,65541]){
  for(const k of [undefined,0,3,6]){
    for(const chico of [false,true]){
      const l=[forma(3,1,k),forma(n-3,2,k===3?6:undefined,chico?2:n-4)];
      const v=mergeGeometries(l);
      const limpia=geo(v);
      if(l.some(g=>g.userData.grandes)){
        const a=[],b=[];
        let i=0;
        for(const g of l){
          const fin=g.userData.grandes??g.index.count;
          for(let j=0;j<g.index.count;j++)(j<fin?a:b).push(v.index.array[i++]);
        }
        v.userData.grandes=a.length;
        v.index.array.set(a.concat(b));
      }
      const junta=sombraLigera(l);
      assert.equal(geo(junta),geo(v),[n,k,chico].join('/'));
      delete junta.userData.grandes;
      indicesJuntos(l,junta);
      assert.equal(geo(junta),limpia);
      pruebas++;
    }
  }
}
console.log('Índice de la pieza y del contorno, incluidos 65534/65535 y contornos dispersos ·',pruebas);
if(!origen){
  console.log('Para cotejar los esqueletos, indicar la carpeta de la revisión anterior en ANTES.');
  process.exit(0);
}
async function ejemplos(carpeta){
  const {enUna}=await desde(carpeta,'fuente/una-pieza.js');
  const {juntos}=await desde(carpeta,'fuente/vecindad-junta.js');
  const {BufferGeometry}=await desde(carpeta,'node_modules/three/build/three.module.js');
  const viejo=BufferGeometry.prototype.setAttribute;
  let activos=false,puestos=0;
  BufferGeometry.prototype.setAttribute=function(k,a){
    if(activos && k==='position')puestos+=a.count;
    return viejo.call(this,k,a);
  };
  const casos=[];
  const mide=p=>[geo(p.geometry),p.castShadow,p.receiveShadow,p.scale.toArray(),p.layers.mask,p.skeleton.boneInverses.map(q=>q.toArray()),Array.from(p.skeleton.boneMatrices)];
  function oso(g,m) {
    const n=g.attributes.position.count;
    const si=new Uint16Array(n*4),sw=new Uint8Array(n*4);
    for(let i=0;i<n;i++){si[i*4]=i%2;sw[i*4]=255;}
    g.setAttribute('skinIndex',new T.BufferAttribute(si,4));
    g.setAttribute('skinWeight',new T.BufferAttribute(sw,4,true));
    const o=new T.SkinnedMesh(g,m),a=new T.Bone(),b=new T.Bone();
    a.add(b);o.add(a);b.position.set(0,1,0);o.updateMatrixWorld(true);
    o.bind(new T.Skeleton([a,b]));
    return o;
  }
  try{
    for(const conHuesos of [false,true]) for(const lado of [T.BackSide,T.FrontSide]){
      const e=new T.Scene(),r=new T.Group(),m=new T.MeshLambertMaterial({side:lado});
      e.add(r);
      const antes=[];
      for(let i=0;i<9;i++){
        let g=new T.BoxGeometry(1,2,3,4,3,2);
        if(i%2===0)g=g.toNonIndexed();
        g.clearGroups();g.userData.grandes=36;
        const o=conHuesos?oso(g,m):new T.Mesh(g,m);
        o.position.set(i,i/4,-i);o.scale.setScalar(.1+i/9);
        if(i%2)o.scale.x*=-1;
        o.castShadow=o.receiveShadow=true;
        r.add(o);
        if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
        antes.push(geo(g));
        if(i%2===0)g.index=null;
      }
      let programas=0;
      const juntas=enUna(e,()=>[r],{compila:async l=>{
        for(const o of l){assert(o.isSkinnedMesh && o.geometry.attributes.position);programas++;}
      }});
      activos=true;
      const ojo=new T.Vector3();
      for(let i=0;i<3;++i){e.updateMatrixWorld(true);juntas.mueve(ojo);await Promise.resolve();}
      assert.equal(juntas.cuenta.piezas,9);
      const p=e.children.find(o=>o.isSkinnedMesh);
      p.skeleton.update();
      casos.push([programas,mide(p)]);
      r.children[1].visible=false;r.children[3].position.x=12;
      e.updateMatrixWorld(true);juntas.mueve(ojo);p.skeleton.update();
      casos.push(mide(p));
      juntas.para(true);juntas.cierra();
      activos=false;
      for(const [i,o] of r.children.entries()){
        const g=o.geometry;
        if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
        assert.equal(geo(g),antes[i]);
      }
    }
    const G=new T.Group(),pueblo=juntos(G,.03),todos=[];
    for(let i=0;i<11;i++){
      const obj=new T.Group(),g=forma(6000,i,3),a=oso(g,new T.MeshBasicMaterial()),l=new T.SkinnedMesh(g.clone(),new T.MeshBasicMaterial());
      l.bind(a.skeleton);l.geometry.setIndex([0,1,2]);
      obj.add(a,l);obj.position.x=i;
      todos.push({obj});
    }
    for(const n of [4,11,11]){
      const l=todos.slice(0,n);
      activos=true;pueblo.arma(l);activos=false;
      pueblo.pon(l,new T.Vector3());
      for(const p of G.children){p.skeleton.update();casos.push(mide(p));}
      assert.equal(G.children.length,2);
    }
    return {casos,puestos};
  }finally{BufferGeometry.prototype.setAttribute=viejo;}
}
const a=await ejemplos(origen),b=await ejemplos(raiz);
assert.deepEqual(b.casos,a.casos);
assert(b.puestos<a.puestos);
console.log('Piezas, prendas y vecinos con huesos ·',b.casos.length,'comparaciones idénticas. Posiciones que pasaron por setAttribute ·',a.puestos,'→',b.puestos);
