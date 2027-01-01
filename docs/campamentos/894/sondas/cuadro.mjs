// Código del laboratorio. Se ejecuta en una página de prueba aislada, sin libro ni red.
export async function preparar({an,al,ligero}) {
  const T=window.Biblioteca894, canvas=document.createElement('canvas'), instancias=new Set();
  document.body.style.margin='0';
  document.body.append(canvas);
  document.documentElement.dataset.mundo=window.mundo.id;
  const url=URL.createObjectURL(new Blob([window.hilo],{type:'text/javascript'}));
  const montar=window.mundo.cargar();
  const v=await montar(canvas,{
    caja:()=>[an,al],fijo:true,ligero,altitud:.6,hora:'dia',doce:()=>39640,
    dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
    hilo:()=>new Worker(url,{type:'module'}),
    alArmar({r}) {
      for (const k of ['setRenderTarget','initRenderTarget']) {
        const f=r[k];
        r[k]=function(q) {
          if (q?.depthTexture?.isDepthTexture && q.width===q.height && q.width>=1024) instancias.add(q);
          return f.apply(this,arguments);
        };
      }
    }
  });
  const {r,e,cam}=v.tele.presta,gl=r.getContext();
  const t0=performance.now();
  do {
    if(performance.now()-t0>240000) throw Error('Falta portada');
    await new Promise(requestAnimationFrame);
  } while (!v.llego || !v.enPortada || !v.info.triangles || performance.now()-t0<1600);
  v.pausa(true);
  const sol=e.children.find(q=>q.isDirectionalLight && q.castShadow);
  const tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
  const lago=e.children.find(o=>o.isReflector && o.material?.uniforms?.uAgua);
  const luz=(clima)=>{
    tiempo.pon(clima==='lluvia'?{gris:1,lluvia:1,charcos:.5,vapor:0}:{gris:0,lluvia:0,charcos:0,frente:0,cortina:0,vapor:0},true);
    const h=clima==='noche'?21:11;
    v.cuadro({t:40,dt:0,aguja:h,pasa:h,ligera:true});
  };
  const lienzo=()=>{
    const a=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,a);
    return new Uint32Array(a.buffer);
  };
  const error=()=>{
    const x=gl.getError();
    if (x!==gl.NO_ERROR || gl.isContextLost()) throw Error('Error de WebGL '+x);
  };
  const dibuja=(sombra=true,reflejo=true)=>{
    const antes=lago?.onBeforeRender;
    if (lago && !reflejo) lago.onBeforeRender=()=>{};
    try {
      r.shadowMap.needsUpdate=sombra;
      r.info.reset();
      r.render(e,cam);
      error();
    } finally { if(lago) lago.onBeforeRender=antes; }
  };
  const cierra=()=>{v.destruye();URL.revokeObjectURL(url);canvas.remove();};
  if (!sol || !tiempo) throw Error('Falta luz o clima común');
  luz('seco');
  // La copia de la sombra se habilita después de seis repeticiones sin cambios.
  for(let i=0;i<8 && !v.ahorro.rehechas;i++) dibuja(true,false);
  dibuja(true,true);
  window.sala={T,v,r,e,cam,gl,canvas,instancias,sol,tiempo,lago,luz,lienzo,error,dibuja,cierra};
  return {an:canvas.width,al:canvas.height,version:T.REVISION,muestras:gl.getParameter(gl.SAMPLES),
    sombra:sol.shadow.mapSize.x,copias:instancias.size,reflejo:lago?[lago.getRenderTarget().width,lago.getRenderTarget().height]:null};
}

// La única variable es el formato del adjunto de color de los dos destinos de sombras PCF.
// No se cambia el sampler, la profundidad, el tamaño ni la lista de objetos que proyectan sombra.
export function contrasta({clima,capturas,aisla=false}) {
  const {T,v,r,sol,gl,canvas,instancias,luz,lienzo,error,dibuja}=sala;
  luz(clima);
  const destinos=[sol.shadow.map,...[...instancias].filter(q=>q!==sol.shadow.map && q.width===sol.shadow.map.width)];
  if(r.shadowMap.type!==T.PCFShadowMap || destinos.length!==2 || !v.ahorro.quietas ||
    destinos.some(q=>q.texture.format!==T.RGBAFormat || q.texture.type!==T.UnsignedByteType ||
      q.depthTexture.type!==T.UnsignedIntType || q.samples)) throw Error('Cambió el formato de las sombras');
  const pruebas=[],fotos={},control=[];
  const quietas=()=>{
    const ids=[];
    sala.e.traverseVisible(o=>{if(o.castShadow&&o.geometry&&o.layers.isEnabled(20))ids.push(o.id);});
    if(ids.length!==v.ahorro.quietas)throw Error('Comprobar la capa de sombra guardada');
    return ids;
  };
  if(aisla){
    // Mismas peticiones de renovación, sin cambiar el adjunto. La caché puede
    // admitir una pieza entre la sexta y la séptima pasada aunque todo esté quieto.
    let anteriores=new Set(),anterior;
    for(let i=0;i<4;i++){
      v.ahorra(true);
      for(let j=0;j<2;j++){
        const copias=v.ahorro.rehechas;
        dibuja();
        const ids=quietas(),foto=lienzo();
        const saltan=ids.filter(id=>!anteriores.has(id));
        const salen=[...anteriores].filter(id=>!ids.includes(id));
        let distintos=0;
        if(anterior)for(let k=0;k<foto.length;k++)if(anterior[k]!==foto[k])distintos++;
        control.push({i:2*i+j+1,guardadas:ids.length,renueva:v.ahorro.rehechas-copias,
          entran:anteriores.size?saltan:[],salen,distintos,llamadas:v.info.calls,triangulos:v.info.triangles});
        anteriores=new Set(ids);
        anterior=foto;
      }
    }
  }
  let a;
  for(const [modo,canales] of [['base',[4,4]],['copia',[4,1]],['dos',[1,1]],['vuelta',[4,4]]]) {
    for (const [i,q] of destinos.entries()) {
      const tipo=canales[i]===1?T.RedFormat:T.RGBAFormat;
      if (q.texture.format!==tipo) {
        q.dispose();
        q.texture.format=tipo;
        q.texture.needsUpdate=true;
        r.initRenderTarget(q);
      }
      r.setRenderTarget(q);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Destino incompleto');
      r.setRenderTarget(null);error();
    }
    const n=v.ahorro.rehechas;
    v.ahorra(true);
    dibuja();
    if (v.ahorro.rehechas===n) throw Error('La copia no se renovó');
    dibuja();
    const imagen=lienzo();
    error();
    if (!a) a=imagen;
    let distintos=0;
    for (let i=0;i<a.length;i++) if(a[i]!==imagen[i]) distintos++;
    const {vivos,bytes,formatos}=corteGL(gl);
    pruebas.push({modo,distintos,...(aisla?{ids:quietas()}:{}),bytes:bytes.Texture,texturas:vivos.Texture,formatos,
      llamadas:v.info.calls,triangulos:v.info.triangles,guardadas:v.ahorro.quietas});
    if(capturas) fotos[modo]=canvas.toDataURL('image/png').split(',')[1];
  }
  return {clima,pruebas,fotos,control};
}
