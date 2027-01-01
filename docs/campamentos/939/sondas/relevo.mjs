// Descartar la forma durante la misma llamada si deja de servir. No se mantienen cachés entre escenas.
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
const base=resolve(process.env.VILLA_939||'.');
const {build}=createRequire(join(base,'valle3d/package.json'))('esbuild');
const {outputFiles:[js]}=await build({
  stdin:{contents:"export {enUna} from './una-pieza.js';export * as T from 'three';",resolveDir:join(base,'valle3d/fuente')},
  bundle:true,write:false,format:'esm',platform:'node',target:'es2022',minify:true,legalComments:'none'
});
const {enUna,T}=await import('data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64'));
const casos=[
  'igual','mueve','otra forma','vértices','material','sombra','capas','distinta tanda','orden',
  'una más','una menos','toda oculta','tamaño','reflejo','cerca','luces','foto','parada','otra primero'
];
function comprueba(caso){
  const e=new T.Scene(),g=new T.Group(),material=new T.MeshLambertMaterial(),ojo=new T.Vector3(0,0,30);
  e.add(g);
  function pieza(mat=material){
    const forma=new T.BoxGeometry();
    forma.clearGroups();
    const p=new T.Mesh(forma,mat);
    p.position.x=g.children.length*2;
    p.userData.tanda=caso==='cerca'?'cerca':'lejos';
    p.castShadow=caso!=='luces';
    p.receiveShadow=true;
    g.add(p);
    return p;
  }
  const a=pieza(),b=pieza(),c=pieza(),origen=[a,b,c];
  const unidas=enUna(e,()=>[g],{deUna:caso==='foto'});
  const formadas=()=>e.children.filter(o=>o.userData.juntas);
  let formas=0,huesos=0,creadas=0;
  const vigiladas=new Set();
  const revisa=()=>{
    for(const p of formadas())if(!vigiladas.has(p)){
      creadas++;
      vigiladas.add(p);
      let retirada=false,termino=false;
      p.geometry.addEventListener('dispose',()=>{
        assert(!retirada,caso+' · geometría liberada dos veces');
        retirada=true;formas++;
      });
      const suelta=p.skeleton.dispose.bind(p.skeleton);
      p.skeleton.dispose=()=>{
        assert(!termino,caso+' · esqueleto liberado dos veces');
        termino=true;huesos++;
        return suelta();
      };
    }
  };
  unidas.mueve(ojo);revisa();
  const [anterior]=formadas();
  assert.equal(formadas().length,1);
  assert.equal(anterior.userData.juntas,3);
  assert(origen.every(o=>o.layers.mask===0));
  a.layers.mask=1;
  switch(caso){
    case 'mueve':g.rotation.y=.252;g.position.z=-4;break;
    case 'otra forma':b.geometry=b.geometry.clone();break;
    case 'vértices':b.geometry.attributes.position.setX(0,2);b.geometry.attributes.position.needsUpdate=true;break;
    case 'material':c.material=material.clone();break;
    case 'sombra':c.receiveShadow=false;break;
    case 'capas':a.layers.mask=4;break;
    case 'distinta tanda':c.userData.tanda='cerca';break;
    case 'orden':g.add(a);break;
    case 'una más':pieza();break;
    case 'una menos':c.removeFromParent();break;
    case 'toda oculta':g.visible=false;break;
    case 'tamaño':b.scale.setScalar(2);break;
    case 'reflejo':b.scale.x=-1;break;
    case 'parada':unidas.para(true);unidas.para(false);break;
    case 'otra primero':{
      const otro=material.clone();
      pieza(otro);pieza(otro);
      for(const p of origen)g.add(p);
      break;
    }
  }
  unidas.mueve(ojo);revisa();
  const conserva=formadas().includes(anterior);
  assert.equal(conserva,caso==='igual'||caso==='mueve',caso);
  assert.equal(formas,conserva?0:1,caso);
  assert.equal(huesos,formas,caso);
  for(let i=0;i<4;i++){unidas.mueve(ojo);revisa();}
  unidas.cierra();
  assert.equal(formadas().length,0,caso);
  assert.equal(formas,creadas,caso);
  assert.equal(huesos,creadas,caso);
  return {caso,creadas,conserva};
}
try{
  const mediciones=casos.map(comprueba);
  console.log(JSON.stringify({recorridos:mediciones.length,mediciones}));
}catch(e){
  console.error(e.message.slice(0,200));
  process.exitCode=1;
}
