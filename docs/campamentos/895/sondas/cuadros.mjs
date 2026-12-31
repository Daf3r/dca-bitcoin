// Se llama una vez por mapa dentro de la página local, sin instrumentar el libro.
export async function cuadros895({m,canvas,obrero,senal,estado,paso}) {
  const max=65536, fechas=()=>new Float64Array(max), codigos=()=>new Uint8Array(max);
  const d={mapa:m.id,n:0,t:fechas(),js:fechas(),gpu:fechas(),fase:new Int8Array(max),sombra:codigos(),espejo:codigos(),
    prog:new Uint32Array(max),tex:new Uint32Array(max),geo:new Uint32Array(max),mat:new Uint32Array(max),
    antes:[0,0,0,0],pausas:[],largas:[],previos:[],perdidas:0,pendientes:0,disjunta:false,reloj:false,
    resolucion:crossOriginIsolated?'aislado':'normal',entrada:NaN,primerEnvio:NaN};
  const limpia=[],soloArranque=[],libres=[],cola=[],vigilan=[];
  const cambia=(obj,k,valor,lista=limpia)=>{
    const previo=Object.getOwnPropertyDescriptor(obj,k);
    obj[k]=valor;
    lista.push(()=>{if(previo)Object.defineProperty(obj,k,previo);else delete obj[k];});
  };
  const desarma=l=>{while(l.length)l.pop()();};
  let gl,ext,v,render,tiempo,actual=-1,anterior=-1,fase=-1,alEmpezar=-1,abierta=false;
  let detenido=false,problema='',pedido,ultimaMarca=-1,pulso=0;
  const ahora=performance.now.bind(performance);
  const reloj=ahora(), t=()=>ahora()-reloj;
  const vigila=(nombre,salida)=>{
    if (!globalThis.PerformanceObserver?.supportedEntryTypes?.includes(nombre)) return false;
    const agrega=l=>{for(const q of l) if(q.startTime>=reloj) salida.push([q.startTime-reloj,q.startTime-reloj+q.duration]);};
    const ob=new PerformanceObserver(l=>agrega(l.getEntries()));
    ob.observe({type:nombre});
    vigilan.push(()=>{agrega(ob.takeRecords());ob.disconnect();});
    return true;
  };
  d.soportaGC=vigila('gc',d.pausas);
  d.alarma=vigila('longtask',d.largas);
  const marca=(a,previa)=>{
    if (actual>=0) a[actual]++;
    else d.antes[previa]++;
  };
  function envios(gl,r) {
    // Un programa enlazado es una solicitud. El controlador puede terminarlo más tarde.
    const enlaza=gl.linkProgram;
    cambia(gl,'linkProgram',function(){marca(d.prog,0);return enlaza.apply(this,arguments);},soloArranque);
    for(const k of ['texImage2D','texImage3D','texSubImage2D','texSubImage3D','compressedTexImage2D',
      'compressedTexImage3D','compressedTexSubImage2D','compressedTexSubImage3D']) {
      const f=gl[k];
      if(!f)continue;
      cambia(gl,k,function(){
        // texImage* con null solo reserva almacenamiento.
        if(arguments[arguments.length-1]!=null) marca(d.tex,1);
        return f.apply(this,arguments);
      },soloArranque);
    }
    const geos=new WeakSet(),mats=new WeakSet(),f=r.renderBufferDirect;
    cambia(r,'renderBufferDirect',function(c,s,g,m){
      const n=r.info.render.calls,valor=f.apply(this,arguments);
      if (r.info.render.calls>n) {
        if(g && !geos.has(g)) {geos.add(g);marca(d.geo,2);}
        if(m && !mats.has(m)) {mats.add(m);marca(d.mat,3);}
      }
      return valor;
    },soloArranque);
  }
  function recoge() {
    if(!ext || d.disjunta || abierta) return;
    while(cola.length && gl.getQueryParameter(cola[0].q,gl.QUERY_RESULT_AVAILABLE)) {
      const {q,i}=cola.shift(),ns=gl.getQueryParameter(q,gl.QUERY_RESULT);
      if(Number.isFinite(ns) && ns>0) d.gpu[i]=ns/1e6;
      else d.perdidas++;
      libres.push(q);
    }
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)) d.disjunta=true;
  }
  // La entrada va al principio de unCuadro y antes del primer pinta síncrono.
  const empieza=()=>{
    alEmpezar=t();
    if (detenido || alEmpezar<60000) return;
    const k=Math.floor((alEmpezar-60000)/5000);
    if(k===fase) return;
    fase=k;
    if(k<6 && tiempo) tiempo.pon(k%2?{lluvia:1,gris:1,charcos:.5,vapor:0}:
      {lluvia:0,gris:0,charcos:0,vapor:0,frente:0,cortina:0},true);
    return k<6;
  };
  // Entre el envío y el siguiente inicio se contabilizan también las preparaciones por tandas.
  const entrega=()=>{
    const fin=t();
    if (actual<0 || detenido || d.n!==actual+1) return;
    if(!Number.isFinite(d.primerEnvio)) d.primerEnvio=fin;
    d.js[actual]=fin-d.t[actual];
    if(d.n%8===0) recoge();
  };
  const armado=({r,e,cam})=>{
    render=r;
    gl=r.getContext();
    tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
    if(!tiempo) throw Error('Falta el clima común.');
    const lago=e.children.find(o=>o.isReflector && o.material?.uniforms?.uAgua);
    ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if(ext && gl.getQuery(ext.TIME_ELAPSED_EXT,gl.CURRENT_QUERY))ext=null;
    if(ext) {
      gl.getParameter(ext.GPU_DISJOINT_EXT);
      for(let i=0;i<48;i++) {const q=gl.createQuery();if(!q)break;libres.push(q);}
      if(!libres.length)ext=null;
    }
    d.reloj=!!ext;
    envios(gl,r);
    const pinta=r.render,destino=r.setRenderTarget;
    cambia(r,'setRenderTarget',function(q) {
      if (abierta && actual>=0 && q) {
        if (q.depthTexture?.isDepthTexture) d.sombra[actual]=1;
        if (q===lago?.getRenderTarget()) d.espejo[actual]=1;
      }
      return destino.apply(this,arguments);
    });
    cambia(r,'render',function(s,c){
      if(detenido || abierta || s!==e || c!==cam || r.getRenderTarget())return pinta.apply(this,arguments);
      if(alEmpezar<0 || alEmpezar<=anterior || d.n>=max) {
        problema='El motor cambió su secuencia de cuadros.';
        return pinta.apply(this,arguments);
      }
      const i=d.n++;
      anterior=alEmpezar;
      actual=i;
      if(!i)d.entrada=alEmpezar;
      d.t[i]=alEmpezar;d.fase[i]=fase;
      const q=ext && !d.disjunta && libres.pop();
      if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
      else if(ext)d.perdidas++;
      abierta=true;
      try{return pinta.apply(this,arguments);}
      finally{
        abierta=false;
        if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);cola.push({q,i});}
      }
    });
  };
  const previo=()=>{
    if(d.n || detenido)return;
    const x=t();
    if(x-pulso>16)d.previos.push([pulso,x]);
    pulso=x;pedido=requestAnimationFrame(previo);
  };
  const comprueba=()=>{
    if(senal.aborted)throw senal.reason;
    if(problema)throw Error(problema);
    if(t()>112000)throw Error('No llegaron suficientes cuadros antes de 112 s.');
    if(gl?.isContextLost())throw Error('Se perdió el contexto.');
  };
  const perdido=()=>{problema='Se perdió el contexto.';};
  canvas.addEventListener('webglcontextlost',perdido);
  cambia(window,'__paso895',empieza);
  try {
    pedido=requestAnimationFrame(previo);
    const montar=m.cargar();
    d.ligero=matchMedia('(pointer: coarse)').matches && Math.min(screen.width,screen.height)<900;
    v=await montar(canvas,{
      fijo:true,altitud:.6,hora:'dia',doce:()=>39640+t()/1000,
      caja:()=>[canvas.clientWidth,canvas.clientHeight],hilo:()=>new Worker(obrero,{type:'module'}),
      dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
      alArmar:armado,alPintar:entrega
    });
    comprueba();
    if(!d.n || d.entrada>=60000 || !Number.isFinite(d.primerEnvio))throw Error('La primera imagen excedió la ventana de arranque.');
    d.an=canvas.width;d.al=canvas.height;d.nivel=v.info.nivel;
    while(d.t[d.n-1]<90000) {
      await paso();comprueba();
      const n=Math.floor(t()/1000);
      if(n!==ultimaMarca) {
        ultimaMarca=n;
        if(d.an!==canvas.width || d.al!==canvas.height || d.nivel!==v.info.nivel)throw Error('Cambió el tamaño o el detalle.');
        estado(n,fase);
      }
    }
    detenido=true;
    v.pausa(true);
    const fin=t();
    while(cola.length && !d.disjunta && t()-fin<1200){await paso();comprueba();recoge();}
    recoge();d.pendientes=cola.length;
    desarma(vigilan);
    return informe895(d);
  } finally {
    detenido=true;
    cancelAnimationFrame(pedido);
    canvas.removeEventListener('webglcontextlost',perdido);
    desarma(vigilan);desarma(soloArranque);desarma(limpia);
    if(gl && !gl.isContextLost()){
      for(const q of libres)gl.deleteQuery(q);
      for(const {q} of cola)gl.deleteQuery(q);
    }
    if(v)v.destruye();
    else if(render){render.dispose();render.forceContextLoss();}
  }
}
