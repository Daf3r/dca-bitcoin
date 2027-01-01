// Comprobar el cierre de la orilla con referencias débiles, en la misma página.
// Cada punto debe ejecutarse en un turno diferente al de acceso a los objetos.
import assert from 'node:assert/strict';

export async function ruta({p,c,l}){
 const secuencia=['portada','orilla','portada','laguna','portada','orilla','portada','orilla','portada'];
 for(const destino of secuencia){
   const q=await p.evaluate(async d=>{
     const v=activo();
     v.ve(d,0,.3);
     for(let i=0;i<12;i++)await __pasa(50);
     const {ms,hora,tv}=lectura();
     if(!v.llego||v.vista!==d||!tv)throw Error('viaje');
     return {ms,hora,tv,llego:v.llego,destino:d};
   },destino);
   await c.send('HeapProfiler.collectGarbage');
   l({fase:'visita',...q});
 }
 await p.evaluate(()=>{
   const v=activo(),{e,r}=v.tele.presta,gl=r.getContext();
   const x={motor:[],formas:[],datos:[]};
   x.motor=[v,e,r,r.domElement,gl,v.orilla.grupo].map(z=>new WeakRef(z));
   const visto=new Set(),datos=new Set();
   v.orilla.grupo.traverse(o=>{
     const g=o.geometry;
     if(!g?.attributes.position||visto.has(g))return;
     visto.add(g);
     x.formas.push({id:g.id,ref:new WeakRef(g),n:g.attributes.position.count});
     for(const atr of [...Object.values(g.attributes),g.index]){
       const b=atr?.array?.buffer;
       if(!b||datos.has(b))continue;
       datos.add(b);
       x.datos.push({bytes:b.byteLength,ref:new WeakRef(b)});
     }
   });
   window.seguir896=x;
 });
}

export async function apaga(entorno){
 const fin=await cierra(entorno,1);
 if(fin.dentro||fin.vivos||fin.motor.some(Boolean))throw Error('Revisar referencias supervivientes');
}

async function cierra({p,c,l},numero){
 const mide=async fase=>{
   await p.evaluate(()=>__aguarda(100));
   for(let j=0;j<3;j++)await c.send('HeapProfiler.collectGarbage');
   const uso=await c.send('Runtime.getHeapUsage');
   const actual=await p.evaluate(()=>{
     const {motor,formas,datos}=seguir896;
     const total=q=>q.reduce((s,a)=>s+a.bytes,0);
     const dentro=formas.filter(g=>g.ref.deref());
     const vivos=datos.filter(a=>a.ref.deref());
     return {motor:motor.map(v=>!!v.deref()),formas:formas.length,dentro:dentro.length,
       grandes:dentro.filter(g=>g.n>40000).map(g=>g.n),
       datos:datos.length,bytes:total(datos),vivos:vivos.length,restan:total(vivos),
       lienzos:document.querySelectorAll('canvas.valle-3d').length,
       tele:'tv' in document.documentElement.dataset,altas:guardias.relevos,perdidas:guardias.perdidas};
   });
   l({fase,...actual,js:uso.usedSize,externa:uso.backingStorageSize});
   return actual;
 };
 const a=await mide('antes-de-apagar');
 assert(a.formas>0&&a.datos>0&&a.bytes>0&&a.tele&&a.altas===numero&&a.lienzos===1);
 assert(a.motor.every(Boolean));
 await p.evaluate(async()=>{
   location.hash='';
   for(let i=0;i<60&&'tv' in document.documentElement.dataset;i++){
     await __aguarda(20);
     await __pasa(100);
   }
   if('tv'in document.documentElement.dataset)throw Error('No salió de la tele');
   const href=document.querySelector('link[href^="/tresd.js"]').href;
   const {fijarTresD}=await import(href);
   fijarTresD(false);
   for(let i=0;i<32;i++){await __pasa(100);await __aguarda(5);}
   if(activo()||document.querySelector('canvas.valle-3d'))throw Error('No se apagó la portada');
 });
 const b=await mide('cierre');
 assert(!b.tele&&b.lienzos===0&&b.altas===numero);
 await p.evaluate(async()=>{for(let i=0;i<30;i++){await __pasa(1000);await __aguarda(6);}});
 const fin=await mide('reposo');
 assert(fin.lienzos===0&&fin.altas===numero&&fin.formas>=a.formas);
 return fin;
}

// Control independiente de apaga. En vez de exigir cero formas se comprueba
// si la misma visita tiene que fabricar otras. Se mide la identidad con ===.
export async function reabre({p,c,l},veces){
 const entorno={p,c,l};
 const base=await cierra(entorno,1);
 assert(base.motor.every(x=>!x),'El primer cierre dejó vivo el motor o la escena');
 assert(base.dentro>0&&base.vivos>0,'No quedan formas cuya identidad comparar');
 await p.evaluate(()=>{window.primera896=seguir896;}); // solo referencias débiles
 for(let i=2;i<=veces;i++){
   await p.evaluate(async()=>{
     const href=document.querySelector('link[href^="/tresd.js"]').href;
     const {fijarTresD}=await import(href);
     fijarTresD(true);
     for(let n=0;n<800&&!(activo()?.info?.geometrias>0&&activo()?.llego);n++){
       await __pasa(50);await __aguarda(20);
     }
     if(!activo()?.llego)throw Error('No se reanudó el dibujo');
     location.hash='tv';
     for(let n=0;n<600&&!(lista()&&activo()?.llego);n++){
       await __pasa(50);await __aguarda(20);
     }
     if(!(lista()&&activo()?.llego))throw Error('No se reanudó la tele');
     window.__aciegas=false;
     await __pasa(50);
     window.__aciegas=true;
   });
   await ruta(entorno);
   const actual=await p.evaluate(()=>{
     const calcula=k=>{
       const antes=primera896[k].filter(o=>o.ref.deref());
       const ahora=new Set(seguir896[k].map(o=>o.ref.deref()).filter(Boolean));
       return {antes:antes.length,recuperados:antes.filter(o=>ahora.has(o.ref.deref())).length};
     };
     return {formas:calcula('formas'),datos:calcula('datos')};
   });
   l({fase:'identidad',i,...actual});
   assert.deepEqual(actual.formas,{antes:base.dentro,recuperados:base.dentro});
   assert.deepEqual(actual.datos,{antes:base.vivos,recuperados:base.vivos});
   const ahora=await cierra(entorno,i);
   assert(ahora.motor.every(x=>!x),'Queda una referencia del motor');
   for(const k of ['dentro','vivos','restan'])assert.equal(ahora[k],base[k],k);
   const misma=await p.evaluate(()=>['formas','datos'].every(k=>{
     const inicial=new Set(primera896[k].map(o=>o.ref.deref()).filter(Boolean));
     const fin=new Set(seguir896[k].map(o=>o.ref.deref()).filter(Boolean));
     return inicial.size===fin.size&&Array.from(fin).every(o=>inicial.has(o));
   }));
   assert(misma,'Quedan otras formas tras cerrar');
   l({fase:'mismos-objetos',i,misma});
 }
}
