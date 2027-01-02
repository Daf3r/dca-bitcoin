// Solo V8 en la página principal del libro ficticio. Tras dos recolecciones,
// muestrea objetos JS todavía vivos. Nunca se guarda la traza ni las cadenas.
import assert from 'node:assert/strict';

export async function observaReservas(c,url,intervalo=32768){
  const host=new URL(url).origin;
  await c.send('HeapProfiler.startSampling',{samplingInterval:intervalo,
    includeObjectsCollectedByMajorGC:false,includeObjectsCollectedByMinorGC:false});
  return async (ultimo=false)=>{
    const {profile}=await c.send('HeapProfiler.'+(ultimo?'stopSampling':'getSamplingProfile'));
    const lista=[],nodos=new Map(),lineas=new Map();
    function visita(n,ruta){
      const f=n.callFrame;
      if(f.url?.startsWith(host+'/')){
        const nombre=new URL(f.url).pathname.split('/').at(-1);
        if(/^[A-Za-z0-9_-]{1,65}\.m?js$/.test(nombre)){
          ruta=[[nombre,f.lineNumber+1,f.columnNumber+1],...ruta.slice(0,5)];
        }
      }
      nodos.set(n.id,ruta);
      for(const a of n.children||[])visita(a,ruta);
    }
    visita(profile.head,[]);
    const rutas=new Map();
    let bytes=0;
    for(const s of profile.samples){
      const ruta=nodos.get(s.nodeId);
      const k=ruta[0]??['sin archivo',0,0];
      assert(k&&Number.isFinite(s.size)&&s.size>=0);
      const clave=k.join(' ');
      const q=lineas.get(clave)??{sitio:k,bytes:0,muestras:0};
      q.bytes+=s.size;q.muestras++;bytes+=s.size;
      lineas.set(clave,q);
      if(ruta.length>1){
        const id=JSON.stringify(ruta);
        const x=rutas.get(id)??{ruta,bytes:0,muestras:0};
        x.bytes+=s.size;x.muestras++;rutas.set(id,x);
      }
    }
    for(const q of lineas.values())lista.push(q);
    lista.sort((a,b)=>b.bytes-a.bytes);
    const llamadas=[...rutas.values()].sort((a,b)=>b.bytes-a.bytes).slice(0,40);
    return {intervalo,bytes,muestras:profile.samples.length,lista,llamadas};
  };
}
