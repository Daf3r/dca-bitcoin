// Prueba aislada del cierre de letras-cielo. No carga la televisión ni necesita una cuenta.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const raiz=fileURLToPath(new URL('../../../../',import.meta.url));
const arbol=resolve(process.env.VILLA_937||raiz);
const {build}=createRequire(join(raiz,'valle3d/package.json'))('esbuild');
const {chromium}=createRequire(join(raiz,'tests/package.json'))('playwright');
const {delMundo,MUNDOS}=await import(pathToFileURL(join(arbol,'valle3d/mundos.mjs')));
const mundo=process.argv[2]||'remiendo',perfil=process.argv[3]||'pc';
const vueltas=Number(process.env.VUELTAS_937||8);
assert(['valle',...MUNDOS].includes(mundo)&&['pc','telefono'].includes(perfil));
assert(Number.isInteger(vueltas)&&vueltas>=3&&vueltas<=40);
const [ancho,alto]=perfil==='pc'?[960,475]:[390,844];
const entrada=await build({
  stdin:{contents:`import * as T from 'three';
    import {letras} from './letras-cielo.js';
    import {LETRAS} from './aire-viva.js';
    export {T,letras,LETRAS}`,resolveDir:join(arbol,'valle3d','fuente')},
  bundle:true,write:false,globalName:'prueba937',format:'iife',plugins:[delMundo(mundo==='valle'?'':mundo)]
});

function monta([ancho,alto]){
  const {T,letras,LETRAS}=prueba937;
  const lienzo=document.createElement('canvas');
  const gl=lienzo.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
  if(!gl)throw Error('Falta WebGL 2');
  const reservas={};
  for(const tipo of ['Buffer','VertexArray','Texture','Program']){
    const vivos=new WeakSet(),cuenta=reservas[tipo]={altas:0,bajas:0};
    const crea=gl['create'+tipo].bind(gl),quita=gl['delete'+tipo].bind(gl);
    gl['create'+tipo]=(...args)=>{
      const q=crea(...args);
      if(q){vivos.add(q);cuenta.altas++;}
      return q;
    };
    gl['delete'+tipo]=q=>{
      const val=quita(q);
      if(q&&vivos.delete(q))cuenta.bajas++;
      return val;
    };
  }
  const r=new T.WebGLRenderer({canvas:lienzo,context:gl,preserveDrawingBuffer:true});
  r.setSize(ancho,alto,false);
  const escena=new T.Scene(),cam=new T.PerspectiveCamera(42,ancho/alto,.1,400);
  cam.layers.enable(1);
  cam.position.set(0,0,5);
  r.setClearColor(0x101624);
  const f={p:cam.position,o:new T.Vector3(),fov:cam.fov};
  const toma=()=>({formas:r.info.memory.geometries,texturas:r.info.memory.textures,
    programas:r.info.programs.length,...Object.fromEntries(Object.entries(reservas).map(([k,v])=>[k,v.altas-v.bajas]))});
  const foto=()=>{
    const a=new Uint8Array(ancho*alto*4);
    gl.readPixels(0,0,ancho,alto,gl.RGBA,gl.UNSIGNED_BYTE,a);
    if(a.toBase64)return a.toBase64();
    let s='';
    for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));
    return btoa(s);
  };
  r.render(escena,cam);
  window.paso937=i=>{
    const g=letras('Una vuelta por el prado','Día de prueba',{value:alto});
    const hilos=[];
    g.traverse(q=>{if(q.isMesh&&q.renderOrder===79)hilos.push(q);});
    const tela=!!LETRAS.tela;
    if(tela?(hilos.length!==2||hilos[0].geometry!==hilos[1].geometry||
      hilos[0].material!==hilos[1].material):hilos.length!==0)throw Error('Cambió el contrato de la tela');
    const bajas={forma:0,material:0};
    if(tela){
      hilos[0].geometry.addEventListener('dispose',()=>bajas.forma++);
      hilos[0].material.addEventListener('dispose',()=>bajas.material++);
    }
    escena.add(g);
    g.coloca(f,cam.aspect,[0,-.08],cam.aspect>1?.4:.9,120,[new T.Vector3()]);
    g.pon(1,0,7);
    r.render(escena,cam);
    const imagen=foto(),llamadas=r.info.render.calls,triangulos=r.info.render.triangles;
    let sin=null;
    if(tela&&i===0){
      for(const o of hilos)o.visible=false;
      r.render(escena,cam);
      sin=foto();
      for(const o of hilos)o.visible=true;
      r.render(escena,cam);
      if(foto()!==imagen)throw Error('No se recuperó el dibujo del control');
    }
    g.destruye();
    if(g.parent||escena.children.length)throw Error('El cartel sigue en la escena');
    r.render(escena,cam);
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Error en WebGL');
    return {imagen,sin,llamadas,triangulos,tela,bajas,tras:toma()};
  };
  window.fin937=()=>r.dispose();
  return toma();
}

const b=await chromium.launch({args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
try{
  const p=await b.newPage(),errores=[];
  p.on('pageerror',e=>errores.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errores.push(m.text().slice(0,180));});
  p.on('request',()=>errores.push('Solicitud inesperada'));
  await p.context().setOffline(true);
  const c=await p.context().newCDPSession(p);
  await p.addScriptTag({content:entrada.outputFiles[0].text});
  const inicio=await p.evaluate(monta,[ancho,alto]);
  const datos=[];
  let visibles=0;
  for(let i=0;i<vueltas;i++){
    const {imagen,sin,...n}=await p.evaluate(i=>paso937(i),i);
    const rgba=Buffer.from(imagen,'base64');
    assert.equal(rgba.length,4*ancho*alto);
    const huella=createHash('sha256').update(rgba).digest('hex');
    if(i)assert.equal(huella,datos[0].huella);
    if(sin){
      const otra=Buffer.from(sin,'base64');
      assert.equal(otra.length,rgba.length);
      for(let u=0;u<otra.length;u+=4)if(otra.readUInt32LE(u)!==rgba.readUInt32LE(u))visibles++;
      assert(visibles>0,'No se verían las cuerdas');
    }
    datos.push({...n,huella});
    assert(n.llamadas>0&&n.triangulos>0);
    await c.send('HeapProfiler.collectGarbage');
    await c.send('HeapProfiler.collectGarbage');
  }
  await p.evaluate(()=>fin937());
  assert.deepEqual(errores,[]);
  if(mundo==='remiendo')assert(datos.every(t=>t.tela));
  console.log(JSON.stringify({mundo,perfil,ancho,alto,vueltas,version:b.version(),inicio,visibles,datos}));
  if(process.env.EXIGE_CIERRE_937==='1'){
    for(const d of datos){
      assert.equal(d.tras.formas,inicio.formas,'Queda una geometría al retirar el título');
      assert.deepEqual(d.bajas,{forma:+d.tela,material:+d.tela});
      assert.deepEqual(d.tras,inicio,'Quedan reservas del cartel');
    }
  }
}finally{await b.close();}
