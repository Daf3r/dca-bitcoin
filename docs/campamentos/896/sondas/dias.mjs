// Ensayo independiente de los 720 minutos. Ocho cambios de fecha en la misma página.
// No se conservan pilas, URL ni perfiles en disco. Los bytes del perfil son estimaciones de V8.
import assert from 'node:assert/strict';
import {basename} from 'node:path';

function grupos(raiz){
  const porArchivo=new Map(),porLinea=new Map();
  function anota(n,anterior='sin origen'){
    const f=n.callFrame;
    let sitio=anterior;
    if(f.url?.startsWith('http')){
      const nombre=basename(new URL(f.url).pathname);
      if(/^[a-z0-9-]+\.js$/.test(nombre))sitio=nombre+':'+(f.lineNumber+1);
    }
    if(n.selfSize>0){
      const archivo=sitio.split(':')[0];
      porArchivo.set(archivo,(porArchivo.get(archivo)||0)+n.selfSize);
      porLinea.set(sitio,(porLinea.get(sitio)||0)+n.selfSize);
    }
    for(const hijo of n.children||[])anota(hijo,sitio);
  }
  anota(raiz);
  const mas=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,10);
  return {total:[...porArchivo.values()].reduce((x,y)=>x+y,0),archivos:mas(porArchivo),lineas:mas(porLinea)};
}

export async function medianoches({p,c,inicio,mide,l,noches}){
  assert(Number.isInteger(noches) && noches>=1 && noches<=21);
  // Pausa de casi un día. Las alarmas vencidas se ejecutan una vez al reanudar.
  // Los minutos de cada lado de medianoche transcurren sin saltar alarmas.
  const avanza=(minuto,salto)=>p.evaluate(async({minuto,salto})=>{
    const meta=arranque+minuto*60000;
    if(salto){
      const holgura=meta-Date.now()-60000;
      if(holgura<=0)throw Error('No se puede retroceder');
      __salta(holgura);
    }
    for(let quedan=meta-Date.now();quedan>0;quedan-=2000){
      window.__aciegas=quedan>2000;
      await __pasa(Math.min(2000,quedan));
    }
    window.__aciegas=true;
    if(Date.now()!==meta || !lista())throw Error('Falta tele o el reloj se desvió');
  },{minuto,salto});
  let anterior=inicio;
  await c.send('HeapProfiler.enable');
  let perfil=false;
  try{
    for(let i=1;i<=noches;i++){
      const cero=390+(i-1)*1440;
      await avanza(cero-2,true);
      const antes=await mide(cero-2);
      assert.equal(antes.fecha,anterior.fecha);
      assert.equal(antes.dias,anterior.dias);
      if(!perfil){
        await c.send('HeapProfiler.startSampling',{samplingInterval:8192,
           includeObjectsCollectedByMajorGC:false,includeObjectsCollectedByMinorGC:false});
        perfil=true;
      }
      await avanza(cero+2,false);
      const despues=await mide(cero+2);
      assert.notEqual(despues.fecha,antes.fecha);
      assert.equal(despues.dias-inicio.dias,i);
      assert.equal(despues.perdidas,0);
      assert.equal(despues.relevos,inicio.relevos);
      assert(despues.cuadros3d>antes.cuadros3d && antes.cuadros3d>anterior.cuadros3d);
      const q=await c.send('HeapProfiler.getSamplingProfile');
      l({fase:'perfil',noche:i,...grupos(q.profile.head)});
      anterior=despues;
    }
  }finally{
    if(perfil)await c.send('HeapProfiler.stopSampling');
    await c.send('HeapProfiler.disable');
  }
}
