// Viajes independientes de la sesión larga. No se cambia la escena ni el reloj de la TV.
import assert from 'node:assert/strict';
export async function ruta({p,c,l,camara}){
 const secuencia=['portada','orilla','portada','laguna','portada','orilla','portada','orilla','portada'].map(f=>f==='orilla'?camara:f);
 await p.evaluate(()=>{
   const v=activo(),{r,e}=v.tele.presta;
   if(!v.hayOrilla||!v.orilla?.grupo)throw Error('Se necesita una orilla con datos del paisaje de prueba');
   const envia=r.renderBufferDirect;
   const conocidos=new WeakSet(),catalogo=new WeakMap();
   let altas=new Map(),etapa=0;
   const grupo=v.orilla.grupo;
   const deOrilla=o=>{for(let p=o;p;p=p.parent)if(p===grupo)return true;return false;};
   r.renderBufferDirect=function(c,s,g,m,o){
     const antes=r.info.render.calls;
     const q=envia.apply(this,arguments);
     if(g?.attributes.position&&r.info.render.calls>antes&&!conocidos.has(g)){
       conocidos.add(g);
       const n=g.attributes.position.count, vista=v.vista, orilla=deOrilla(o);
       const datos=new Set();
       for(const x of [...Object.values(g.attributes),g.index])if(x?.array)datos.add(x.array);
       const bytes=[...datos].reduce((a,b)=>a+b.byteLength,0);
       const clave=(orilla?'orilla':vista)+'-'+n+'-'+bytes;
       if(!altas.has(clave))altas.set(clave,{n,vista,orilla,bytes,cantidad:0});
       altas.get(clave).cantidad++;
       catalogo.set(g,{n,orilla,etapa});
       g.addEventListener('dispose',function alQuitar(ev){
         ev.target.removeEventListener('dispose',alQuitar);
         conocidos.delete(ev.target);
       });
     }
     return q;
   };
   window.vista896=async destino=>{
     if(activo()!==v)throw Error('Cambió el motor');
     etapa++;altas=new Map();
     v.ve(destino,0,.3);
     let viajo=false,pasos=0;
     for(;pasos<300;pasos++){
       await __pasa(50);
       if(v.vista===destino&&v.llego){
         viajo=true;
         break;
       }
     }
     if(!viajo)throw Error('La cámara no llegó a '+destino+', está en '+v.vista);
     for(let i=0;i<6;i++)await __pasa(50);
     if(!v.llego||v.vista!==destino||grupo.visible!==(destino==='orilla'))throw Error('La tele inició otro viaje');
     const observado=lectura();
     const visibles=new Set(),dibujadas=new Set();
     e.traverseVisible(o=>{
       if(!o.geometry)return;
       visibles.add(o.geometry);
       if(catalogo.get(o.geometry)?.orilla)dibujadas.add(o.geometry);
     });
     const {geometrias,texturas,programas,gl,tv,duerme,relevos,hora,perdidas,ms,cuadros3d}=observado;
     return {fase:'visita',etapa,destino,viajo,pasos:pasos+7,ms,hora,tv,duerme,relevos,perdidas,cuadros3d,geometrias,texturas,
       programas,formas:visibles.size,orilla:dibujadas.size,buffer:gl.bytes.Buffer,textura:gl.bytes.Texture,
       grandes:[...altas.values()].filter(q=>q.n>40000).sort((a,b)=>b.n-a.n),
       altas:[...altas.values()].filter(q=>q.orilla).reduce((s,q)=>s+q.cantidad,0)};
   };
 });
 let antes=0;
 for(const destino of secuencia){
   const q=await p.evaluate(d=>vista896(d),destino);
   for(let j=0;j<3;j++)await c.send('HeapProfiler.collectGarbage');
   const memoria=await c.send('Runtime.getHeapUsage');
   l({...q,js:memoria.usedSize,externa:memoria.backingStorageSize});
   assert(q.viajo && q.destino===destino && q.tv && !q.duerme && !q.perdidas && q.relevos===1);
   assert(q.cuadros3d>antes && (q.orilla>0)===(destino==='orilla'));
   antes=q.cuadros3d;
 }
}
