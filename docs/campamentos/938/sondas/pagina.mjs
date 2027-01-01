// Datos de la aplicación simulados. No se leen cuentas, almacenamiento, URL ni equipo.
export function informe895(datos){
 const original=informeOriginal(datos),r=tramos895(datos,window.dia895);
 if(original.largo.includes('INCOMPLETA'))r.datos.problemas.push('faltan cuadros');
 r.largo=original.largo;
 return r;
}

export function sesion895(mapas,hilo,revision){
 const $=id=>document.getElementById(id);
 let enCurso,guardar='',archivo='';
 const pantalla=k=>{
   for(const j of ['inicio','midiendo','fin'])$(j).hidden=j!==k;
   $(k).querySelector('h1')?.focus({preventScroll:true});
 };
 const seleccion=()=>$('elegir').value?mapas.filter(m=>m.id===$('elegir').value):mapas;
 for(const m of mapas)$('elegir').add(new Option(m.nombre,m.id));
 const actualiza=()=>{
   const {activo,ventana}=opciones895($('tipo').value),n=seleccion().length;
   $('iniciar').textContent=n===1?'Comparar este mapa':'Comparar los '+n+' mapas';
   $('duracion').textContent='Unos '+Math.ceil((ventana/1000+6)*activo*n/60)+' min en total. Mantén la ventana visible y del mismo tamaño. El informe se queda en tu dispositivo.';
 };
 $('tipo').onchange=$('elegir').onchange=actualiza;actualiza();
 const detiene=()=>enCurso?.abort('Prueba detenida.');
 document.addEventListener('visibilitychange',()=>{if(document.hidden)enCurso?.abort('Se ocultó la pestaña.');});
 window.addEventListener('resize',()=>enCurso?.abort('Cambió la ventana.'));
 window.addEventListener('keydown',e=>{if(e.key==='Escape')detiene();});
 $('cancelar').onclick=detiene;
 $('volver').onclick=()=>pantalla('inicio');
 $('guardar').onclick=()=>{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([guardar],{type:'text/plain;charset=utf-8'}));
   a.download=archivo+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 $('copiar').onclick=async()=>{
   const caja=$('texto');caja.focus();caja.select();
   try{await navigator.clipboard.writeText(caja.value);$('copiar').textContent='Copiado';}
   catch{$('copiar').textContent='Pulsa Ctrl+C o ⌘C';}
 };
 $('iniciar').onclick=async()=>{
   if(enCurso||document.hidden)return;
   const tipo=$('tipo').value,lista=seleccion(),info=opciones895(tipo),{activo,ventana}=info;
   const tele=tipo==='pulso',n=lista.length*activo;
   const resultados=[],errores=[];
   enCurso=new AbortController();
   const senal=enCurso.signal;
   const paso=()=>new Promise((ya,no)=>{
     if(senal.aborted)return no(senal.reason);
     const cancela=()=>{cancelAnimationFrame(p);no(senal.reason);};
     const p=requestAnimationFrame(()=>{senal.removeEventListener('abort',cancela);ya();});
     senal.addEventListener('abort',cancela,{once:true});
   });
   const obrero=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
   let i=0,completos=0;
   archivo=['Mapas-895',tipo,revision].join('-');
   $('copiar').textContent='Copiar resultado';
   document.body.classList.toggle('paisaje',tele);
   pantalla('midiendo');
   try{
     $('nombre').textContent='Comprobando el ayudante del detalle';
     if(!await confirma895(obrero,senal)){
       enCurso.abort('El navegador no pudo abrir el ayudante del detalle.');
       return;
     }
     for(const [j,mapa] of lista.entries()){
       const primera=(j%2===0)!==$('inverso').checked?'AB':'BA';
       const orden=activo===2?primera:'E'+primera+primera[1]+primera[0];
       for(const [k,caso] of [...orden].entries()){
         if(senal.aborted)break;
         const canvas=document.createElement('canvas');
         canvas.setAttribute('aria-hidden','true');
         $('motor').replaceChildren(canvas);
         document.documentElement.dataset.mundo=mapa.id;
         const tanda=caso==='E'?'Entrada':caso==='A'?'A · Actual':tele?'B · Opción':'B · Preparación';
         $('contador').textContent=tanda+' · '+(j+1)+' / '+lista.length;
         $('nombre').textContent=mapa.nombre;
         const estado=(s,fase,visto)=>{
           const ms=Math.max(0,Math.min(ventana,visto||0));
           $('etapa').textContent='Recorrido '+(k+1)+'/'+activo+' · '+(visto===undefined?'Cargando':Math.floor(ms/1000)+' de '+ventana/1000+' s');
           $('avance').value=(i+ms/ventana)/n;
         };
         estado(0,-1);
         try{
           const biblioteca=nueva895(),m=preparar895(mapa,tipo,caso);
           await paso();await paso();
           const r=await cuadros895({m,biblioteca,canvas,obrero,senal,estado,paso,modo:undefined,tanda,revision,ventana});
           if(senal.aborted)break;
           resultados.push(r);
           if(!r.datos.problemas.length)completos++;
         }catch(e){
           if(senal.aborted)break;
           const msg=String(e?.message||'');
           errores.push(mapa.id+' · '+caso+' · INCOMPLETA · '+(/^(No llegaron |El motor |Falta |Se perdió |La primera |Cambió el )/.test(msg)?
             msg.slice(0,100):'Comprueba WebGL 2 y vuelve a probar.'));
           enCurso.abort('Se detuvo la medición.');
           break;
         }finally{delete window.dia895;canvas.remove();}
         i++;
       }
       if(senal.aborted)break;
     }
   }finally{
     URL.revokeObjectURL(obrero);
     document.body.classList.remove('paisaje');
     const texto=lista.map(m=>resultados.filter(r=>r.datos.mapa===m.id)).filter(v=>v.length).map(muestra895);
     const aviso=(senal.aborted?senal.reason+' ':'')+completos+' de '+n+' recorridos completos.';
     const bien=completos===n&&!senal.aborted;
     $('resultado').textContent=bien?'Prueba terminada':'Prueba incompleta';
     $('resumen').textContent=aviso+' Guarda el texto para compartir todas las tandas.';
     $('texto').value=[aviso,...errores,...texto].join('\n\n');
     guardar=[$('texto').value,...resultados.map(r=>'TRAMO895 '+JSON.stringify(r.datos)+'\n'+r.largo)].join('\n\n');
     $('copiar').disabled=$('guardar').disabled=!resultados.length&&!errores.length;
     enCurso=null;pantalla('fin');
   }
 };
}
