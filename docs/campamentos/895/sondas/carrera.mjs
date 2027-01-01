// En cada mapa cada opción ocupa dos lugares simétricos. Cambia cuál sale primero.
export function cotejo895(mapas,tren=false) {
  if(tren)return mapas.flatMap((m,i)=>{
    const par=i%2?['ruedas','base']:['base','ruedas'];
    return ['entrada',...par,...par.slice().reverse()].map(modo=>({m,modo}));
  });
  const opciones=['base','no','si'];
  return mapas.flatMap((m,i)=>{
    const ida=[0,1,2].map(j=>opciones[(i+j)%3]);
    if(Math.floor(i/3)%2)ida.reverse();
    return [...ida,...ida.slice().reverse()].map(modo=>({m,modo}));
  });
}
export function carrera895(mapas,hilo,revision,dosCopias=false,tren=false) {
  const largo=tren?5:6;
  const $=k=>document.getElementById(k);
  const pantalla=k=>{
    for(const j of ['inicio','midiendo','fin']) $(j).hidden=k!==j;
    $(k).querySelector('h1')?.focus({preventScroll:true});
  };
  let enCurso,completo='',nombreArchivo='Mapas-895';
  const serie=$('serie'),nombre=tren?{entrada:'Entrada A',base:'A',ruedas:'B6'}:dosCopias?{base:'A',no:'B3',si:'B4'}:{no:'A',tren:'B1',si:'B2'};
  const modos=()=>serie?.value==='todos'?['no','tren','si']:serie?.value==='inversa'?['si','tren','no']:[serie?.value];
  if(serie){
    const actualiza=()=>{
      if(serie.value==='cotejo'){
        $('duracion').textContent=(tren?'Cinco':'Seis')+' aperturas por mapa, unos '+Math.ceil(mapas.length*(tren?1.25:1.5))+' min en total.';
        $('iniciar').textContent='Comparar los '+mapas.length+' mapas';
        return;
      }
      const n=modos().length, minutos=mapas.length*n*1.5;
      $('duracion').textContent='Unos '+String(minutos).replace('.',',')+' min en total.';
      $('iniciar').textContent=n===1?'Medir los '+mapas.length+' mapas':'Medir las tres pasadas';
    };
    serie.onchange=actualiza;actualiza();
  }
  const termina=()=>enCurso?.abort('Prueba detenida.');
  document.addEventListener('visibilitychange',()=>{if(document.hidden)enCurso?.abort('Se ocultó la pestaña.');});
  window.addEventListener('resize',()=>enCurso?.abort('Cambió la ventana.'));
  window.addEventListener('keydown',e=>{if(e.key==='Escape')termina();});
  $('cancelar').onclick=termina;
  $('volver').onclick=()=>pantalla('inicio');
  $('guardar').onclick=()=>{
    const f=document.createElement('a');
    f.href=URL.createObjectURL(new Blob([completo],{type:'text/plain;charset=utf-8'}));
    f.download=nombreArchivo+'.txt';f.click();setTimeout(()=>URL.revokeObjectURL(f.href),2000);
  };
  $('copiar').onclick=async()=>{
    const caja=$('texto');
    caja.focus();caja.select();
    try {await navigator.clipboard.writeText(caja.value);$('copiar').textContent='Copiado';}
    catch {$('copiar').textContent='Pulsa Ctrl+C o ⌘C';}
  };
  $('iniciar').onclick=async()=>{
    if(enCurso || document.hidden)return;
    enCurso=new AbortController();
    const senal=enCurso.signal, textos=[];
    const ventana=serie?.value==='cotejo'?8000:0;
    const orden=modos(), pruebas=ventana?cotejo895(mapas,tren):orden.flatMap(modo=>mapas.map(m=>({m,modo})));
    nombreArchivo=['Mapas-895',...orden.map(m=>nombre[m]||m),revision].filter(Boolean).join('-');
    const paso=()=>new Promise((bien,mal)=>{
      if(senal.aborted)return mal(senal.reason);
      const cancela=()=>{cancelAnimationFrame(q);mal(senal.reason);};
      const q=requestAnimationFrame(()=>{senal.removeEventListener('abort',cancela);bien();});
      senal.addEventListener('abort',cancela,{once:true});
    });
    const obrero=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
    let bien=0;
    $('copiar').textContent='Copiar resultado';
    pantalla('midiendo');
    try {
      $('nombre').textContent='Comprobando el ayudante del detalle';
      if(!await confirma895(obrero,senal)) {
        enCurso.abort('El navegador no pudo abrir el ayudante del detalle.');
        return;
      }
      for(const [i,{m,modo}] of pruebas.entries()) {
        if(senal.aborted)break;
        const canvas=document.createElement('canvas');
        canvas.setAttribute('aria-hidden','true');
        $('motor').replaceChildren(canvas);
        document.documentElement.dataset.mundo=m.id;
        const tanda=nombre[modo]||'';
        $('contador').textContent=(tanda?tanda+' · ':'')+'MAPA '+(ventana?1+Math.floor(i/largo):i%mapas.length+1)+' DE '+mapas.length;
        $('nombre').textContent=m.nombre;
        const estado=(n,k,visto)=>{
          if(ventana){
            const t=Math.max(0,Math.min(1,(visto||0)/ventana));
            $('etapa').textContent='Apertura '+(i%largo+1)+'/'+largo+' · '+(visto===undefined?'Preparando el mapa':Math.floor(t*8)+' de 8 s visibles');
            $('avance').value=(i+t)/pruebas.length;
            return;
          }
          const texto=k<0?'Arranque':k>=6?'Cerrando las medidas':(k%2?'Lluvia':'Despejado')+' · tanda '+(k+1)+'/6';
          $('etapa').textContent=texto+' · '+Math.min(n,90)+' de 90 s';
          $('avance').value=(i+Math.min(n,90)/90)/pruebas.length;
        };
        estado(0,-1);
        try {
          const biblioteca=nueva895();
          await paso();await paso();
          const salida=await cuadros895({m,biblioteca,canvas,obrero,senal,estado,paso,modo:modo==='entrada'?'base':modo,tanda,revision,ventana,tren});
          textos.push(salida);
          if(!salida.corto.includes('INCOMPLETA'))bien++;
        } catch(e) {
          if(senal.aborted) break;
          const mensaje=String(e?.message||'');
          textos.push(m.id+(tanda?' · '+tanda:'')+' · INCOMPLETA · '+(/^(Falta |El ayudante |La primera |Cambió el |Se perdió |El motor |No llegaron )/.test(mensaje)?
            mensaje.slice(0,100):'No se pudo completar el dibujo. Revisa si funciona WebGL 2.'));
        } finally {canvas.remove();}
      }
    } finally {
      URL.revokeObjectURL(obrero);
      $('resultado').textContent=bien===pruebas.length?'Prueba terminada':'Prueba incompleta';
      $('resumen').textContent=(senal.aborted?senal.reason+' ':'')+bien+' de '+pruebas.length+' recorridos completos. Un solo informe para compartir.';
      $('texto').value=textos.map(q=>q.corto??q).join('\n\n')||'No se obtuvo una medición.';
      completo=textos.map(q=>q.largo??q).join('\n\n');
      $('copiar').disabled=$('guardar').disabled=!textos.length;
      enCurso=null;
      pantalla('fin');
    }
  };
}
