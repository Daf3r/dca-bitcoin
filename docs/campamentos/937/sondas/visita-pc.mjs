// Dos visitas con cierre, seguidas de una apertura de control.
// La fábrica del mapa vive durante los tres montajes. Si se destruye con
// el primer lienzo, la prueba deja de ver las referencias entre montajes.
export async function vuelta895({id,etapa,orden,montar,biblioteca,obrero,senal,paso,marca,progreso}){
  const debiles=[],filas=[],partes=[];
  const raiz=new WeakRef(montar);
  const sitios=id==='tortuga'?['hamaca','vela','golfina','rayas','faro','molino']:
    ['faro','molino','embarcadero','garzas','vado','ninfas'];
  let alFinal;
  for(let i=0;i<3;i++){
    if(senal.aborted)throw senal.reason;
    const canvas=document.createElement('canvas');
    document.getElementById('motor').replaceChildren(canvas);
    const nombre=etapa+String(i+1);
    const lugares=sitios.map((id,n)=>({id,nombre:id,cifra:'1',abajo:'2',region:'lago',ancho:18,x:n*18,hecho:n===0}));
    let v=null,visita=false,cierre=NaN,viaje=NaN,estadoFinal;
    // No sacar el objeto v ni el renderizador en un informe, evento o consola.
    const m={id,cargar:()=>async(l,op)=>{
      v=await montar(l,{...op,orilla:{lugares,tu:9,traje:'faro',banderines:[2]}});
      return {get info(){return v.info;},pausa:si=>v.pausa(si),destruye(){
        const inicio=performance.now();
        v.destruye();
        cierre=performance.now()-inicio;
      }};
    }};
    const estado=(_n,_k,ms)=>{
      progreso(orden*3+i,i,ms);
      if(i===2||ms<850||visita)return;
      if(!v.hayOrilla)throw Error('Falta la orilla');
      viaje=ms;
      v.ve('orilla',0,.3);
      visita=true;
    };
    progreso(orden*3+i,i,-1);
    try{
      const salida=await cuadros895({m,biblioteca,canvas,obrero,senal,estado,paso,modo:'base',tanda:nombre,revision:marca,
        ventana:6500,alFinal:d=>{
          if(!v.llego||!v.info.geometrias||!v.info.triangles)throw Error('Falta completar la cámara');
          const {e,r}=v.tele.presta;
          if(r.domElement!==canvas||!canvas.isConnected||r.getContext().isContextLost())throw Error('Se perdió el lienzo');
          estadoFinal=[d.an,d.al,d.nivel,d.ligero];
          if(i===2){
            if(v.vista!=='portada'||v.orilla.grupo.visible)throw Error('Falta volver a la portada');
            alFinal=debiles.map(q=>Object.keys(q).filter(k=>q[k].deref()!==undefined));
            return;
          }
          if(!visita||v.vista!=='orilla'||!v.orilla.grupo.visible)throw Error('La cámara no llegó a la orilla');
          for(const lugar of sitios.slice(0,2)){
            const n=v.orilla.lista.findIndex(p=>p.id===lugar&&p.nombre===lugar);
            if(n<0||!v.orilla.cartel(n))throw Error('Falta un letrero de la orilla');
          }
          debiles.push({motor:new WeakRef(v),escena:new WeakRef(e),lienzo:new WeakRef(canvas),
            renderer:new WeakRef(r),contexto:new WeakRef(r.getContext()),testigo:new WeakRef({})});
        }});
      if(salida.largo.includes('INCOMPLETA')||!estadoFinal||!Number.isFinite(cierre))throw Error('Faltan cuadros completos');
      partes.push(salida.largo);
      filas.push({turno:nombre,tamano:estadoFinal,viaje:i===2?null:Math.round(viaje),cierre:+cierre.toFixed(2)});
    }finally{
      v=null;
      canvas.remove();
    }
    await paso();
  }
  if(raiz.deref()!==montar||!alFinal||alFinal.length!==2)throw Error('Falta la fábrica del mapa');
  return {fila:{etapa,orden,filas,vivos:alFinal},partes};
}

// No ver un objeto es evidencia de liberación. Seguir viéndolo no demuestra
// por sí solo una fuga. No se presiona al navegador para que recoja memoria.
export function leeVisitas895(datos){
  const exige=(ok,m)=>{if(!ok)throw Error(m);};
  const {mapa,marca,orden,series}=datos;
  exige(typeof mapa==='string'&&typeof marca==='string'&&/^[a-z][a-z0-9-]*$/.test(mapa)&&/^[a-f\d]{8,40}$/.test(marca),'Revisar mapa o revisión');
  exige(/^(ABA|BAB)$/.test(orden)&&series.length===3,'Hacen falta las tres series');
  let vista;
  const indicadores=series.map(({etapa,orden:n,filas,vivos},i)=>{
    exige(etapa===orden[i]&&n===i&&filas.length===3&&vivos.length===2,'Series incompletas');
    for(const [j,{turno,tamano,viaje,cierre}] of filas.entries()){
      exige(turno===etapa+String(j+1)&&Number.isFinite(cierre)&&cierre>=0,'Cierre incompleto');
      exige(j===2?viaje===null:Number.isInteger(viaje)&&viaje>=850&&viaje<6500,'Visita incompleta');
      exige(tamano.length===4&&tamano.slice(0,2).every(x=>Number.isSafeInteger(x)&&x>0)
        &&tamano[2]===0&&tamano[3]===false,'Revisar el perfil de PC');
      vista??=JSON.stringify(tamano);
      exige(JSON.stringify(tamano)===vista,'Cambió el lienzo');
    }
    const claves=['escena','lienzo','renderer','contexto'];
    for(const grupo of vivos)exige(Array.isArray(grupo)&&new Set(grupo).size===grupo.length&&
      grupo.every(k=>[...claves,'testigo','motor'].includes(k)),'Referencia desconocida');
    const recuento=claves.map(k=>vivos.filter(g=>g.includes(k)).length);
    return {etapa,recuento,control:vivos.every(g=>!g.includes('testigo')&&!g.includes('motor'))};
  });
  const concluyente=indicadores.every(x=>x.control);
  const senal=concluyente&&indicadores.every(x=>x.recuento.every(n=>n===(x.etapa==='A'?2:0)));
  const estado=!concluyente?'Sin control suficiente de recolección':senal?'Contraste completo en ambos órdenes':'Contraste parcial o sin diferencia';
  const resumen=indicadores.map(x=>x.etapa+' · '+x.recuento.join(' / ')+' · controles '+(x.control?'libres':'pendientes'));
  const cierres=series.map(({etapa,filas})=>etapa+' · '+filas.map(f=>f.cierre.toFixed(2)).join(' / '));
  return {estado,senal,resumen,cierres};
}

export function sesionVisita895(motores,hilo,marca){
  const $=k=>document.getElementById(k);
  let actual;
  const muestra=k=>{
    for(const id of ['inicio','midiendo','fin'])$(id).hidden=id!==k;
    document.body.classList.toggle('paisaje',k==='midiendo');
    $(k).querySelector('h1').focus();
  };
  const parar=mensaje=>actual?.abort(new Error(mensaje));
  $('cancelar').onclick=()=>parar('Se detuvo la prueba.');
  document.addEventListener('visibilitychange',()=>{if(document.hidden)parar('Se ocultó la pestaña.');});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')$('cancelar').click();});
  for(const t of ['error','unhandledrejection'])window.addEventListener(t,()=>parar('Se interrumpió el dibujo.'));
  for(const {id,nombre} of motores.A)$('mapa').add(new Option(nombre,id,false,id==='tortuga'));
  $('volver').onclick=()=>muestra('inicio');
  $('copiar').onclick=async()=>{
    try{await navigator.clipboard.writeText($('texto').value);$('copiar').textContent='Copiado';}
    catch{$('texto').focus();$('texto').select();$('copiar').textContent='Usa Ctrl+C o ⌘C';}
  };
  $('guardar').onclick=()=>{
    const enlace=document.createElement('a');
    enlace.href=URL.createObjectURL(new Blob([$('texto').value],{type:'text/plain;charset=utf-8'}));
    enlace.download='895-orilla-'+$('mapa').value+'.txt';
    enlace.click();
    setTimeout(()=>URL.revokeObjectURL(enlace.href),1500);
  };
  $('iniciar').onclick=async()=>{
    if(actual)return;
    actual=new AbortController();
    const {signal:senal}=actual;
    const mapa=$('mapa').value,orden=$('modo').value;
    const datos={mapa,marca,orden,series:[]},medidas=[];
    const paso=()=>new Promise((bien,mal)=>{
      if(senal.aborted)return mal(senal.reason);
      const cancela=()=>{cancelAnimationFrame(q);mal(senal.reason);};
      const q=requestAnimationFrame(()=>{senal.removeEventListener('abort',cancela);bien();});
      senal.addEventListener('abort',cancela,{once:true});
    });
    $('nombre').textContent=$('mapa').selectedOptions[0].textContent;
    $('contador').textContent='895 · Verificando ayudante';
    $('avance').value=0;
    $('etapa').textContent='Antes de abrir el mapa';
    $('texto').value='';
    $('copiar').textContent='Copiar resultado';
    $('guardar').hidden=$('copiar').hidden=$('texto').hidden=true;
    muestra('midiendo');
    const progreso=(n,i,ms)=>{
      $('contador').textContent='895 · Apertura '+(n+1)+' de 9';
      $('etapa').textContent=(i===2?'Comprobar portada':'Visita '+(i+1))+' · '+(ms<0?'Abriendo':Math.min(7,Math.floor(ms/1000)+1)+' de 7 s');
      $('avance').value=(n+Math.min(1,Math.max(0,ms/6500)))/9;
    };
    const url=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
    try{
      if(typeof WeakRef!=='function')throw Error('El navegador carece de referencias débiles.');
      if(document.hidden)throw Error('La ventana debe estar visible.');
      if(matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<900)
        throw Error('Esta comparación requiere un escritorio.');
      if(!await confirma895(url,senal))throw Error('No se pudo iniciar el ayudante del detalle.');
      for(let n=0;n<orden.length;n++){
        if(senal.aborted)throw senal.reason;
        const etapa=orden[n],m=motores[etapa].find(q=>q.id===mapa);
        const biblioteca=nueva895(),montar=m.cargar(biblioteca);
        const {fila,partes}=await vuelta895({id:mapa,etapa,orden:n,montar,biblioteca,obrero:url,senal,paso,marca,progreso});
        datos.series.push(fila);
        medidas.push(...partes);
      }
      const {estado,resumen,cierres}=leeVisitas895(datos);
      $('resultado').textContent='Nueve aperturas completas';
      $('resumen').textContent=estado+'. Cada fila cuenta escenas, lienzos, renderizadores y contextos anteriores aún presentes al volver.';
      $('texto').value=['895 · orilla · '+mapa+' · '+marca+' · '+orden,estado,
        'Vivos de dos visitas · escenas / lienzos / renderizadores / contextos',...resumen,
        'A actual · B con cierre. Presencia de objetos, sin estimar MiB.',
        'Duración de destruye() en ms · visita 1 / visita 2 / control',...cierres,
        'Incluye perder el contexto. La recolección puede llegar después.',
        'Visitas895 '+JSON.stringify(datos),'',...medidas].join('\n');
      $('guardar').hidden=$('copiar').hidden=$('texto').hidden=false;
    }catch(e){
      $('resultado').textContent='Prueba incompleta';
      const aviso=senal.reason?.message||e.message;
      $('resumen').textContent=/^(Se |Falta|La |El |No |Cambió |Esta |Los |Revisar |Visita |Cierre |Hacen )/.test(aviso)?aviso:'No se pudo completar el recorrido.';
    }finally{
      URL.revokeObjectURL(url);
      actual=null;
      muestra('fin');
    }
  };
}
