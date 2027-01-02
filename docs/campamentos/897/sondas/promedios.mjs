// Lee las llamadas del recorrido de la portada. Nunca devuelve argumentos, rutas, nombres
// de procesos, contenido de la página ni instantes absolutos del archivo.
export function promedios897(datos){
  const eventos=Array.isArray(datos)?datos:datos?.traceEvents;
  if(!Array.isArray(eventos)||!eventos.length)throw Error('formato');
  const grupos=new Map();
  const esMarca=e=>e?.name==='FunctionCall'&&e.ph==='X'&&e.args?.data?.functionName==='paso'&&
    typeof e.args.data.url==='string'&&/(?:^|\/)medir\.js(?:[?#].*)?$/.test(e.args.data.url);
  for(const e of eventos)if(esMarca(e)&&Number.isFinite(e.ts)&&Number.isInteger(e.tid)&&Number.isInteger(e.pid)){
    const k=e.pid+':'+e.tid;
    if(!grupos.has(k))grupos.set(k,[]);
    grupos.get(k).push(e);
  }
  const candidatas=[...grupos.values()].filter(l=>l.length>=20);
  if(candidatas.length!==1)throw Error(candidatas.length?'varias':'serie');
  const pasos=candidatas[0].sort((a,b)=>a.ts-b.ts);
  const {pid,tid,ts:inicio}=pasos[0];
  const final=pasos.at(-1).ts,largo=(final-inicio)/1000;
  if(largo<9750||largo>11250)throw Error('duracion');
  const red=n=>Math.round(n*100)/100;
  const pistas=eventos.filter(e=>e?.pid===pid&&Number.isFinite(e.ts)&&e.ts>=inicio-1e6&&e.ts<final+1e6);
  const principal=pistas.filter(e=>e.tid===tid&&e.ph==='X'&&Number.isFinite(e.dur)&&e.dur>=0);
  const anima=principal.filter(e=>e.name==='FireAnimationFrame').sort((a,b)=>a.ts-b.ts);
  // Una misma oportunidad de dibujo llama a varios oyentes. Hay que reconocer
  // únicamente el paso de esta prueba y exigir su contenedor de animación.
  let pos=0;
  for(const p of pasos){
    while(pos<anima.length&&anima[pos].ts+anima[pos].dur<p.ts)pos++;
    if(!Number.isFinite(p.dur)||p.dur<0||!anima[pos]||anima[pos].ts>p.ts||p.ts+p.dur>anima[pos].ts+anima[pos].dur+5)throw Error('bucle');
    pos++;
  }
  const desplazamientos=principal.filter(e=>e.name==='EventDispatch'&&e.args?.data?.type==='scroll');
  if(desplazamientos.some(e=>e.ts>=inicio+1.5e6&&e.ts<inicio+2.95e6))throw Error('reposo');
  for(const [de,hasta] of [[3,6.5],[6.5,10.2]])if(!desplazamientos.some(e=>e.ts>=inicio+de*1e6&&e.ts<inicio+hasta*1e6))throw Error('gesto');
  // No confundir tiempos solapados entre una función y sus hijos, entre
  // pintado y estilo ni entre dos hilos de rasterizado.
  const cobertura=(l,a,b)=>{
    let cursor=a,total=0;
    for(const f of l.sort((p,q)=>p.ts-q.ts)){
      const fin=Math.min(b,f.ts+f.dur);
      total+=Math.max(0,fin-Math.max(f.ts,cursor));
      cursor=Math.max(cursor,fin);
    }
    return red(total*1000/(b-a)); // ms por segundo
  };
  const tabla=[
    ['tarea','RunTask'],['js','FunctionCall'],['estilo','UpdateLayoutTree'],['layout','Layout'],
    ['pinta','Paint'],['capa','Layerize'],['previo','PrePaint'],['envio','Commit']
  ];
  const dibuja=pistas.filter(e=>e.name==='DrawFrame'&&(e.ph==='I'||e.ph==='i'));
  const marca=dibuja.length&&new Set(dibuja.map(e=>e.tid)).size===1;
  function tramo(desde,hasta){
    // El tiempo de una llamada es la entrada en el hilo principal. Puede estar
    // desplazado respecto de la fecha que recibió el callback del navegador.
    const v=pasos.map(e=>e.ts).filter(t=>t>=inicio+desde*1e6&&t<=inicio+hasta*1e6);
    if(v.length<21)throw Error('pocas');
    const a=v[0],b=v.at(-1),duracion=b-a;
    if(!(duracion>0)||duracion<(hasta-desde)*700000)throw Error('corto');
    const d=v.slice(1).map((t,i)=>(t-v[i])/1000).sort((s,t)=>s-t);
    if(!(d[0]>0))throw Error('repetido');
    const dentro=e=>e.ts>=a&&e.ts<b;
    const m=d.length>>1,mediana=d.length%2?d[m]:(d[m]+d[m-1])/2;
    const aTasa=l=>red(l.filter(dentro).length*1e6/duracion);
    const principalMs={};
    for(const [k,n] of tabla){
      const q=principal.filter(f=>f.name===n);
      principalMs[k]=q.length?cobertura(q,a,b):null;
    }
    const motor=principal.filter(e=>e.name==='FunctionCall'&&typeof e.args?.data?.url==='string'&&
      /(?:^|\/)valle-3d(?:-[a-z0-9-]+)?\.js(?:[?#].*)?$/.test(e.args.data.url));
    principalMs.mapa=motor.length?cobertura(motor,a,b):null;
    const raster=pistas.filter(e=>e.name==='RasterTask'&&e.ph==='X'&&Number.isFinite(e.dur)&&e.dur>=0);
    const rasterMs=raster.length?cobertura(raster,a,b):null;
    return {
      n:d.length,ms:red(duracion/1000),media:red(d.length*1e6/duracion),inversaMediana:red(1000/mediana),
      p95:red(d[Math.ceil(d.length*.95)-1]),pico:red(d.at(-1)),mas10:d.filter(n=>n>10).length,mas16:d.filter(n=>n>16).length,
      gestos:desplazamientos.filter(dentro).length,
      compositor:marca?aTasa(dibuja):null,principalMs,rasterMs
    };
  }
  const reposo=tramo(1.50,2.95),recorrido=tramo(3.05,9.95);
  const ida=tramo(3.05,5.3),fondo=tramo(5.35,7.65),vuelta=tramo(7.7,9.95);
  return {version:1,reposo,recorrido,ida,fondo,vuelta,
    cambio:red(recorrido.media-reposo.media),cambioPorcentaje:red((recorrido.media/reposo.media-1)*100)};
}
