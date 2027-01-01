// Dibujo simulado. Comprueba qué encierra la consulta y qué se retira al pasar a otro mapa.
// Ejecutar con «node docs/campamentos/895/sondas/reloj.mjs».
import assert from 'node:assert/strict';
import {cuadros895} from './cuadros.mjs';
import {informe895} from './pares.mjs';
const g=globalThis;
g.Worker=class extends EventTarget {
  postMessage([id]){this.dispatchEvent(new MessageEvent('message',{data:[id,null]}));}
};
g.window=g;g.crossOriginIsolated=false;g.matchMedia=()=>({matches:false});
g.requestAnimationFrame=()=>1;g.cancelAnimationFrame=id=>assert.equal(id,1);
let instante=0,serie;
performance.now=()=>instante;
g.informe895=d=>{serie=d;return informe895(d);};
const id='ensayo', libres=new Set(),registros=[];
const ext={TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2};
let abierta,cuadro=0,pintar,preparadas=0,cerradas=0;
const gl={
  getExtension:()=>ext,getQuery:()=>null,getParameter:()=>false,
  createQuery(){const q={};libres.add(q);return q;},
  beginQuery(k,q){assert.equal(k,1);assert(!abierta && libres.has(q));abierta=q;q.t=0;},
  endQuery(k){assert.equal(k,1);assert(abierta);registros.push(abierta.t);abierta=null;},
  QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,
  getQueryParameter(q,k){assert(!abierta);return k===3?true:q.t*1e6;},
  deleteQuery(q){assert(libres.delete(q));},isContextLost:()=>false,
  linkProgram(){},texSubImage2D(){}
};
const datos=new Float32Array(64),o={skeleton:{boneTexture:{image:{data:datos}}}};
const r={getContext:()=>gl,info:{render:{calls:0}},setRenderTarget(){},
  renderBufferDirect(){this.info.render.calls++;gl.texSubImage2D(0,0,0,0,0,0,0,0,datos,0);}};
const clima={hoy:{},userData:{lejos:[]},pon(){preparadas++;}};
const m={id,cargar:()=>async(canvas,op)=>{
  op.hilo().postMessage([1]);
  const e={children:[clima]},cam={};
  op.alArmar({r,e,cam});
  // En la app, alArmar se ejecuta antes de crear el lago.
  const rt={},lago={isReflector:true,getRenderTarget:()=>rt,material:{uniforms:{uAgua:{}}}};
  e.children.push(lago);
  pintar=()=>{
    g.__paso895();instante+=2;
    g.__abre895(lago);
    if(cuadro&1){r.setRenderTarget(rt);abierta.t+=3;r.setRenderTarget(null);}
    if(cuadro&2){r.setRenderTarget({depthTexture:{isDepthTexture:true}});abierta.t+=2;r.setRenderTarget(null);}
    gl.linkProgram();r.renderBufferDirect(cam,e,{}, {},o);
    abierta.t+=1;
    g.__cierra895();
    instante+=3;op.alPintar();
    gl.linkProgram(); // Una petición entre cuadros, fuera de la consulta.
    cuadro++;instante+=995;
  };
  pintar();return {info:{nivel:0},pausa(){pintar=()=>{instante+=16;};},destruye(){cerradas++;}};
}};
const canvas=Object.assign(new EventTarget(),{width:640,height:360});
const previo=r.renderBufferDirect;
const {corto,largo}=await cuadros895({m,canvas,senal:new AbortController().signal,estado(){},paso:async()=>pintar()});
assert(!corto.includes('INCOMPLETA'));
assert.match(corto,/^Detalle local · respuestas 1 de 1 · errores 0$/m);
assert.equal(registros.length,91);
assert.equal(cerradas,1);
assert.equal(preparadas,6);
assert.equal(libres.size,0);
assert.equal(r.renderBufferDirect,previo);
for(const k of ['__abre895','__cierra895','__paso895'])assert(!(k in g));
for(let i=0;i<91;i++) {
  assert.equal(serie.gpu[i],[1,4,3,6][i%4]);
  assert.equal(serie.js[i],5);
  assert.equal(serie.espejo[i],i&1);
  assert.equal(serie.sombra[i],(i>>1)&1);
  assert.equal(serie.huesos[i],1);
  assert.equal(serie.inicial[i],Number(i===0));
  assert.equal(serie.prog[i],2);
  assert.equal(serie.fuera[i],1);
}
for(const k of ['principal','sombra','reflejo','ambas'])assert(largo.includes('Estable · '+k));
console.log('895 · 91 cuadros simulados. Reflejo adelantado, sombra, huesos, enlaces entre cuadros y cierre de las 48 consultas verificados.');
