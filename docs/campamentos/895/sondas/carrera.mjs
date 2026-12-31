export function carrera895(mapas,hilo,revision) {
  const $=k=>document.getElementById(k);
  const pantalla=k=>{
    for(const j of ['inicio','midiendo','fin']) $(j).hidden=k!==j;
    $(k).querySelector('h1')?.focus({preventScroll:true});
  };
  let enCurso,completo='',nombreArchivo='Mapas-895';
  const serie=$('serie'),nombre={no:'A',tren:'B1',si:'B2'};
  const modos=()=>serie?.value==='todos'?['no','tren','si']:serie?.value==='inversa'?['si','tren','no']:[serie?.value];
  if(serie){
    const actualiza=()=>{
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
    const orden=modos(), pruebas=orden.flatMap(modo=>mapas.map(m=>({m,modo})));
    nombreArchivo=['Mapas-895',...orden.map(m=>nombre[m]),revision].filter(Boolean).join('-');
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
      for(const [i,{m,modo}] of pruebas.entries()) {
        if(senal.aborted)break;
        const canvas=document.createElement('canvas');
        canvas.setAttribute('aria-hidden','true');
        $('motor').replaceChildren(canvas);
        document.documentElement.dataset.mundo=m.id;
        const tanda=nombre[modo]||'';
        $('contador').textContent=(tanda?tanda+' · ':'')+'MAPA '+(i%mapas.length+1)+' DE '+mapas.length;
        $('nombre').textContent=m.nombre;
        const estado=(n,k)=>{
          const texto=k<0?'Arranque':k>=6?'Cerrando las medidas':(k%2?'Lluvia':'Despejado')+' · tanda '+(k+1)+'/6';
          $('etapa').textContent=texto+' · '+Math.min(n,90)+' de 90 s';
          $('avance').value=(i+Math.min(n,90)/90)/pruebas.length;
        };
        estado(0,-1);
        try {
          const biblioteca=nueva895();
          await paso();await paso();
          const salida=await cuadros895({m,biblioteca,canvas,obrero,senal,estado,paso,modo,tanda,revision});
          textos.push(salida);
          if(!salida.corto.includes('INCOMPLETA'))bien++;
        } catch(e) {
          if(senal.aborted) break;
          const mensaje=String(e?.message||'');
          textos.push(m.id+(tanda?' · '+tanda:'')+' · INCOMPLETA · '+(/^(Falta |La primera |Cambió el |Se perdió |El motor |No llegaron )/.test(mensaje)?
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
