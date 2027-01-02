// Archivo local. Los únicos valores que llegan a la interfaz son números y nombres fijos.
export async function leeArchivo897(archivo){
  const max=240*1024*1024;
  if(!archivo||archivo.size<2||archivo.size>max)throw Error('tamano');
  const [a,b]=new Uint8Array(await archivo.slice(0,2).arrayBuffer());
  let entrada=archivo.stream();
  if(a===31&&b===139)entrada=entrada.pipeThrough(new DecompressionStream('gzip'));
  const partes=[],lector=entrada.getReader(),decodifica=new TextDecoder();
  let n=0;
  try{
    for(;;){
      const {done,value}=await lector.read();
      if(done)break;
      n+=value.byteLength;
      if(n>max)throw Error('tamano');
      partes.push(decodifica.decode(value,{stream:true}));
    }
  }finally{await lector.cancel().catch(()=>{});}
  partes.push(decodifica.decode());
  return JSON.parse(partes.join('').replace(/^\uFEFF/,''));
}

export function pagina897(){
 const $=id=>document.getElementById(id);
 const div=(padre,tipo,t)=>{const n=document.createElement(tipo);n.textContent=t;padre.appendChild(n);return n;};
 const mensajes=new Map([
   ['formato','El archivo debe ser una traza JSON o JSON comprimida.'],
   ['tamano','Usa una traza de hasta 240 MiB sin comprimir. Prueba a grabar sin capturas y solo durante la cuenta atrás y el recorrido.'],
   ['serie','Falta la llamada paso de medir.js. Graba la prueba de desplazamiento completa en la pestaña de la app, con los nombres de los scripts.'],
   ['duracion','La serie no tiene la duración esperada de una sola cuenta atrás con su recorrido. Repite la grabación desde antes de pulsar Empezar.'],
   ['varias','Hay más de una serie candidata. Graba solo la pestaña donde harás la prueba.'],
   ['bucle','Faltan marcas de animación de la prueba. Comprueba que la traza esté completa.'],
   ['reposo','La ventana de reposo ya contenía desplazamiento. Graba de nuevo sin tocar la página.'],
   ['gesto','Falta el movimiento de ida o de vuelta. El registro debe incluir los siete segundos de la prueba.'],
   ['pocas','Faltan muestras en algún tramo. Repite la prueba con la pestaña visible.'],
   ['corto','Algún tramo quedó demasiado corto para compararlo. Repite la prueba con la pestaña visible.'],
   ['repetido','Hay marcas duplicadas. Vuelve a exportar una sola grabación.']
 ]);
 const columnas=[['reposo','Reposo'],['recorrido','Recorrido'],['ida','Bajada'],['fondo','Fondo'],['vuelta','Vuelta']];
 const filas=[
   ['Intervalos usados',q=>q.n],['Duración en ms',q=>q.ms],['Media por segundo',q=>q.media],['Inversa de la mediana',q=>q.inversaMediana],
   ['P95 en ms',q=>q.p95],['Máximo en ms',q=>q.pico],['Más de 10 ms',q=>q.mas10],['Más de 16 ms',q=>q.mas16],
   ['Avisos de scroll',q=>q.gestos],['DrawFrame por segundo',q=>q.compositor],
   ['Hilo principal',q=>q.principalMs.tarea],['Funciones JS',q=>q.principalMs.js],
   ['Funciones del motor',q=>q.principalMs.mapa],['Estilos',q=>q.principalMs.estilo],
   ['Disposición',q=>q.principalMs.layout],['Antes de pintar',q=>q.principalMs.previo],['Pintura',q=>q.principalMs.pinta],
   ['Capas',q=>q.principalMs.capa],['Commit',q=>q.principalMs.envio],['Ráster',q=>q.rasterMs]
 ];
 const fmt=n=>n==null?'—':new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(n);
 const inicia=()=>{$('resultado').hidden=true;$('cuenta').textContent='';$('texto').value='';$('estado').textContent='';};
 const abrir=async archivo=>{
   if(!archivo||$('archivo').disabled)return;
   inicia();$('estado').textContent='Leyendo la traza en esta pestaña…';$('archivo').disabled=true;
   try{
     const dato=promedios897(await leeArchivo897(archivo));
     const salida=['897 · Entrada en la función del recorrido · Sin direcciones ni contenido de la página',
       'Diferencia de medias por segundo '+fmt(dato.cambio)+' ('+fmt(dato.cambioPorcentaje)+' %)',
       ['Medida',...columnas.map(([,titulo])=>titulo)].join(' | ')];
     for(const [i,[nombre,valor]] of filas.entries()){
       if(i===10){
         const nota='Milisegundos por segundo con actividad · las filas pueden solaparse';
         salida.push(nota);
         div(div($('cuenta'),'tr',''),'th',nota).colSpan=6;
       }
       const tr=div($('cuenta'),'tr','');
       div(tr,'th',nombre).scope='row';
       const valores=columnas.map(([k])=>fmt(valor(dato[k])));
       for(const x of valores)div(tr,'td',x);
       salida.push([nombre,...valores].join(' | '));
     }
     $('reposo').textContent=fmt(dato.reposo.media);
     $('gesto').textContent=fmt(dato.recorrido.media);
     $('cambio').textContent=(dato.cambioPorcentaje>0?'+':'')+fmt(dato.cambioPorcentaje)+' %';
     $('texto').value=salida.join('\n')+'\n';
     $('estado').textContent='Lectura terminada. Comparte únicamente el resumen si quieres que lo revisemos.';
     $('resultado').hidden=false;
     $('titulo').focus();
   }catch(e){
     inicia();
     $('estado').textContent=mensajes.get(e?.message)||'No pude leer la traza. Usa un archivo JSON o JSON.gz exportado desde Rendimiento.';
   }finally{
     $('archivo').value='';$('archivo').disabled=false;
   }
 };
 $('archivo').onchange=e=>abrir(e.target.files[0]);
 for(const k of ['dragover','drop'])document.addEventListener(k,event=>{
   event.preventDefault();
   if(k==='drop'&&event.dataTransfer?.files?.length===1)abrir(event.dataTransfer.files[0]);
 });
 $('limpiar').onclick=()=>{inicia();$('archivo').focus();};
 $('guardar').onclick=()=>{
   const a=document.createElement('a'),f=new Blob([$('texto').value],{type:'text/plain;charset=utf-8'});
   a.download='Resumen-897.txt';a.href=URL.createObjectURL(f);a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),1200);
 };
 $('copiar').onclick=async()=>{
   try{await navigator.clipboard.writeText($('texto').value);$('estado').textContent='Resumen copiado.';}
   catch{$('detalle').open=true;$('texto').focus();$('texto').select();$('estado').textContent='Texto seleccionado. Puedes copiarlo con el teclado o guardar el resumen.';}
 };
}
