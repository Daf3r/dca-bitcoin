/** Compara los atributos con el tren original y prueba la llegada del detalle fuera del calendario normal. */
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

function huella(g) {
  const h=createHash('sha256'), valor=x=>h.update(JSON.stringify(x));
  const datos=a=>{
    if(!a)return valor(null);
    valor([a.array.constructor.name,a.itemSize,a.normalized]);
    h.update(new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  };
  g.traverse(o=>{
    valor([o.type,o.children.length,o.layers.mask,o.visible,o.castShadow,o.receiveShadow,o.userData.tanda]);
    valor([o.position.toArray(),o.quaternion.toArray(),o.scale.toArray()]);
    if(!o.geometry)return;
    const a=o.geometry;
    valor([o.material.type,o.material.side,o.material.transparent,o.material.vertexColors,a.groups,a.drawRange]);
    for(const k of Object.keys(a.attributes).sort()){valor(k);datos(a.attributes[k]);}
    datos(a.index);
  });
  return h.digest('hex');
}

async function motor(base,mapa,clave){
  const v=join(base,'valle3d');
  const {delMundo}=await import(pathToFileURL(join(v,'mundos.mjs')).href);
  const mundo=mapa==='valle'?'':mapa;
  const {outputFiles:[js]}=await build({
    stdin:{contents:"export {tren} from './tren.js';export * as F from './tren-vestido.js';export {Vector3,BufferGeometry} from 'three';",resolveDir:join(v,'fuente')},
    plugins:[delMundo(mundo,{cocido:'crudo'})],bundle:true,write:false,format:'esm',platform:'node',target:'es2022',minify:true,legalComments:'none'
  });
  // «moldesDelTren» recuerda a cada pasajero. Dos módulos, para empezar en frío los dos.
  const modulo='data:text/javascript;base64,'+Buffer.from(js.contents).toString('base64');
  return import(modulo+'#'+clave);
}

function prueba({tren,F,Vector3},corte,marcar,conRetraso){
  const t=tren(conRetraso?null:F);
  if(conRetraso)t.userData.vestir(F);
  const {mira,taller,vagon,sueltaChimenea}=t.userData,{piezas}=taller;
  assert.equal(piezas.length,4);
  const lejos=new Vector3(0,0,20000),ojo=new Vector3(0,0,100);
  const original=huella(t),mallas=[];
  for(const [g] of piezas){
    const van=g.children[3];
    van.traverse(o=>{if(o.isMesh){
      assert.equal(o.userData.tanda,'lejos');
      if(marcar){
        // Mezclar piezas ya unidas con otras todavía sueltas y una con otra capa.
        if(mallas.length%3===0){o.layers.mask=0;o.castShadow=false;}
        else if(mallas.length%3===1)o.layers.mask=8;
      }
      mallas.push([o,o.layers.mask,o.geometry,o.material,o.castShadow]);
    }});
  }
  assert(mallas.length>6);
  const revisa=()=>{
    for(const [o,m,g,t,s] of mallas){
      assert.equal(o.layers.mask,m,'Cambió una capa de la versión lejana');
      assert(o.geometry===g && o.material===t && o.castShadow===s);
      assert.equal(o.userData.tanda,'lejos');
    }
    assert.equal(F.nivel.lejos,false);
  };
  const altas=[];
  for(let i=1;i<=corte;i++){
    mira(lejos,500,true);
    revisa();
    for(const [g] of piezas)assert(!g.children[2].visible);
    const hechas=piezas.filter(([g])=>g.userData.hecha).length;
    if(hechas>altas.length)altas.push(i);
    assert.equal(hechas,altas.length);
  }
  if(corte>=86)assert.deepEqual(altas,[41,56,71,86]);
  if(corte<86){
    vagon.userData.hazla();
    revisa();
    assert.equal(vagon.userData.hecha,1);
    sueltaChimenea();
    revisa();
    sueltaChimenea(false);
    revisa();
  }
  taller.fino();
  taller.rueda(0);
  revisa();
  const cerca=huella(t);
  taller.fino();
  assert.equal(huella(t),cerca);
  for(const [g] of piezas){assert.equal(g.userData.hecha,1);g.visible=true;}
  const serie=[];
  for(const [escala,si] of [[11,false],[16,false],[24,true],[16,true],[10,false],[30,true]]){
    mira(ojo,100*escala,false);
    for(const [g] of piezas){
      const [cuerpo,luces,fino,van]=g.children;
      assert.deepEqual([cuerpo.visible,luces.visible,fino.visible,van.visible],[si,si,si,!si]);
    }
    revisa();
    serie.push(piezas.filter(([g])=>g.children[2].visible).length);
  }
  taller.rueda(6.38);
  revisa();
  const rodando=huella(t);
  assert.notEqual(rodando,cerca);
  return {original,cerca,rodando,serie,altas,mallas:mallas.length};
}

for(const mapa of solo?[solo]:mapas){
  try{
    const a=await motor(antes,mapa,'A'),b=await motor(despues,mapa,'B');
    let normales=0,marcadas=0;
    for(const corte of [0,40,41,56,71,86]){
      const retraso=corte===56;
      const ref=prueba(a,corte,false,retraso);
      assert.deepEqual(prueba(b,corte,false,retraso),ref,mapa+' · corte '+corte);
      normales++;
      prueba(b,corte,true,retraso);
      marcadas++;
    }
    console.log(JSON.stringify({mapa,normales,marcadas}));
  }catch(e){
    console.error(mapa,e.message.slice(0,220),e.stack?.split('\n').filter(x=>x.includes('vagones.mjs')).join('\n'));
    process.exitCode=1;break;
  }
}
