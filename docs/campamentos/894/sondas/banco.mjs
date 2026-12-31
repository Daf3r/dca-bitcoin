// La página generada crea una sola escena cada vez y desecha también el contexto.
export function banco(mapas,hilo) {
  'use strict';
  const $=id=>document.getElementById(id), modo=$('modo'), elegir=$('mapa');
  for (const {nombre,id} of mapas) elegir.add(new Option(nombre,id));
  modo.add(new Option('Comparar los '+mapas.length+' mapas','todos'));
  modo.add(new Option('Un mapa en detalle','uno'));
  const avisar=()=> {
    const uno=modo.value==='uno';
    $('cual').hidden=!uno;
    $('duracion').textContent=uno?'Unos 53 segundos tras la carga. Incluye cada material.':
      'Unos '+Math.round(mapas.length*11.6)+' segundos más la carga de los mapas. Un mapa a la vez.';
  };
  modo.onchange=avisar;
  avisar();
  let control;
  const parar=()=>control?.abort('Se detuvo la prueba.');
  $('cancelar').onclick=parar;
  window.addEventListener('keydown',ev=>{if(ev.key==='Escape') parar();});
  window.addEventListener('resize',()=>control?.abort('Cambió el tamaño. Repite sin ajustar la ventana.'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden) control?.abort('La pestaña se ocultó. Repite con ella a la vista.');});
  const muestra=(nombre)=>{
    for (const k of ['inicio','midiendo','fin']) $(k).hidden=k!==nombre;
    $(nombre).querySelector('h1')?.focus({preventScroll:true});
  };
  $('volver').onclick=()=>muestra('inicio');
  $('copiar').onclick=async()=>{
    const caja=$('texto');
    caja.focus(); caja.select();
    try { await navigator.clipboard.writeText(caja.value); $('copiar').textContent='Copiado'; }
    catch { $('copiar').textContent='Pulsa Ctrl+C o ⌘C'; }
  };
  $('guardar').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([$('texto').value],{type:'text/plain;charset=utf-8'}));
    a.download='Mapas-894.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  const paso=senal=>new Promise((res,mal)=>{
    if (senal.aborted) {mal(senal.reason);return;}
    const cancela=()=>{cancelAnimationFrame(n);mal(senal.reason);};
    const n=requestAnimationFrame(t=>{senal.removeEventListener('abort',cancela);res(t);});
    senal.addEventListener('abort',cancela,{once:true});
  });
  async function carga(m,senal,detalle,escribe) {
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    $('motor').replaceChildren(canvas);
    document.documentElement.dataset.mundo=m.id;
    const url=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
    const reloj={fijo:false};
    let v,perdida=false;
    const cuadro=()=>paso(senal);
    const comprobar=()=>{
      if (senal.aborted) throw senal.reason;
      if (perdida) throw Error('Se perdió el contexto 3D.');
    };
    const vigila=()=>{perdida=true;};
    canvas.addEventListener('webglcontextlost',vigila);
    try {
      await cuadro();
      const montar=m.cargar(),inicio=performance.now();
      v=await montar(canvas,{
        caja:()=>[canvas.clientWidth,canvas.clientHeight],fijo:true,altitud:.6,hora:'dia',
        doce:()=>39640+(reloj.fijo?0:(performance.now()-inicio)/1000),
        dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
        hilo:()=>new Worker(url,{type:'module'})
      });
      comprobar();
      const empieza=performance.now();
      do {
        await cuadro();comprobar();
        if (performance.now()-empieza>20000) throw Error('La portada no se estabilizó a tiempo.');
      } while (!v.llego || !v.enPortada || !v.info.triangles || performance.now()-empieza<900);
      return await pruebas({v,mapa:m.id,reloj,detalle,escribe,cuadro,comprobar,senal});
    } finally {
      canvas.removeEventListener('webglcontextlost',vigila);
      try { v?.destruye(); }
      finally { URL.revokeObjectURL(url); canvas.remove(); }
    }
  }
  $('iniciar').onclick=async()=>{
    if (control || document.hidden) return;
    const detalle=modo.value==='uno', turno=detalle?mapas.filter(m=>m.id===elegir.value):mapas;
    const informes=[],listos=[];
    control=new AbortController();
    const senal=control.signal;
    $('copiar').textContent='Copiar resultado';
    muestra('midiendo');
    try {
      for (const [i,m] of turno.entries()) {
        const escribe=(q,parte)=>{
          $('etapa').textContent=q;
          $('avance').value=(i+parte)/turno.length;
        };
        $('contador').textContent='MAPA '+(i+1)+' DE '+turno.length;
        $('nombre').textContent=m.nombre;
        escribe('Cargando el paisaje…',0);
        try {
          informes.push(await carga(m,senal,detalle,escribe));
          listos.push(m.id);
          escribe('Liberando el mapa',1);
          await paso(senal);await paso(senal);
        } catch (err) {
          if (senal.aborted) break;
          informes.push(m.id+' · no se pudo medir. '+(err instanceof Error?err.message.slice(0,110):'Comprueba WebGL 2.'));
        }
      }
    } finally {
      const completo=listos.length===turno.length;
      $('resultado').textContent=completo?'Prueba terminada':'Prueba incompleta';
      $('resumen').textContent=(senal.aborted?senal.reason+' ':'')+listos.length+' de '+turno.length+' mapas medidos. Solo se copia el informe.';
      $('texto').value=informes.join('\n\n') || 'No se obtuvo una medición.';
      $('copiar').disabled=$('guardar').disabled=!informes.length;
      control=null;
      muestra('fin');
    }
  };
}
