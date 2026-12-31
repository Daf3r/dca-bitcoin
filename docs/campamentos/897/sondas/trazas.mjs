// Chromium/CDP. Los archivos opcionales contienen categorías, recuentos y marcas relativas.
// No se escriben direcciones, DOM, textos, capturas ni argumentos del protocolo.
import {gzipSync,gunzipSync} from 'node:zlib';
import {writeFile} from 'node:fs/promises';
import {once} from 'node:events';

export async function toma(cdp,operacion,destino) {
  const config={recordMode:'recordAsMuchAsPossible',includedCategories:[
    'devtools.timeline','disabled-by-default-devtools.timeline','disabled-by-default-devtools.timeline.frame',
    'blink.user_timing','cc','viz','gpu','toplevel'
  ]};
  await cdp.send('Tracing.start',{transferMode:'ReturnAsStream',streamCompression:'gzip',traceConfig:config});
  let resultado,recibido;
  try { resultado=await operacion(); }
  finally {
    const fin=once(cdp,'Tracing.tracingComplete');
    await cdp.send('Tracing.end');
    [recibido]=await fin;
  }
  const trozos=[];
  try {
    for (;;) {
      const q=await cdp.send('IO.read',{handle:recibido.stream,size:1048576});
      trozos.push(Buffer.from(q.data,q.base64Encoded?'base64':'utf8'));
      if (q.eof) break;
    }
  } finally {await cdp.send('IO.close',{handle:recibido.stream});}
  if (recibido.dataLossOccurred) throw Error('Se perdió parte de la traza');
  const {traceEvents}=JSON.parse(gunzipSync(Buffer.concat(trozos)).toString('utf8'));
  const comienzo=traceEvents.find(x=>x.name==='b897-inicio'), fin=traceEvents.find(x=>x.name==='b897-fin');
  if (!comienzo || !fin || comienzo.ts>=fin.ts) throw Error('Faltan marcas del recorrido');
  const contadores={},tipos={},dibujos={},nombres=new Map(),muestra=[];
  let recalculos=0;
  for (const q of traceEvents) {
    if (q.ts<comienzo.ts || q.ts>fin.ts) continue;
    const k=q.name;
    const nodos=k==='UpdateLayoutTree'?Number(q.args?.elementCount||q.args?.data?.elementCount||0):0;
    recalculos+=nodos;
    if (k==='Paint' && q.args?.data?.clip) {
      // El clip puede indicar «sin límites». Su área no equivale a píxeles pintados.
      const etiqueta=q.args?.data?.nodeName?.split(/[ #.]/)[0]||'otro';
      if (/^[A-Za-z-]{1,16}$/.test(etiqueta)) dibujos[etiqueta]=(dibujos[etiqueta]||0)+1;
    }
    if (q.ph==='X' || q.ph==='I' || q.ph==='i' || q.ph==='b' || q.ph==='R') {
      tipos[k]=(tipos[k]||0)+1;
      if (k==='FunctionCall' && /\/[a-z0-9-]+\.js\b/.test(q.args?.data?.url||'')) {
        const archivo=q.args.data.url.split('/').at(-1).split('?')[0];
        if (/^[a-z0-9-]+\.js$/.test(archivo)) tipos['JS '+archivo]=(tipos['JS '+archivo]||0)+1;
      }
      if (!/^(?:b897-(?:inicio|fin)|AnimationFrame|BeginFrame|DrawFrame|DroppedFrame|GPUTask|Layout|Paint|PaintImage|Layerize|PrePaint|RasterTask|UpdateLayoutTree|UpdateLayerTree|ScrollLayer|HitTest|Commit|CompositeLayers|EventDispatch|FireAnimationFrame|FunctionCall|ScheduleStyleRecalculation|InvalidateLayout|UpdateLayer|SubmitCompositorFrame|GPU\.Draw|LayerTreeHostImpl::PrepareToDraw|LayerTreeHostImpl::DrawLayers|TileManager::PrepareTiles|Display::DrawAndSwap|DirectRenderer::DrawFrame|Display::DrawAndSwap::Draw|RendererMainThreadMetrics::RecordTaskMetrics|ThreadControllerImpl::RunTask)$/.test(k)) continue;
      contadores[k]=(contadores[k]||0)+1;
      if (destino) {
        const hilo=q.pid+':'+q.tid;
        if (!nombres.has(hilo)) nombres.set(hilo,nombres.size+1);
        const fila={name:k,cat:'897',pid:1,tid:nombres.get(hilo),ts:q.ts-comienzo.ts,ph:'X',dur:q.dur||1};
        if (k==='UpdateLayoutTree') fila.args={nodos};
        muestra.push(fila);
      }
    }
  }
  if (destino) await writeFile(destino,gzipSync(JSON.stringify({traceEvents:muestra})));
  return {...resultado,contadores,recalculos,dibujos,
    callbacks:Object.fromEntries(Object.entries(tipos).filter(([k])=>k.startsWith('JS ')))};
}
