// Conserva el mismo pueblo quieto. Las cuatro partes del plano de alturas sí se rasterizan.
export async function repite({mapa,hilo}){
 const canvas=document.querySelector('canvas'),url=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
 document.documentElement.dataset.mundo=mapa;
 let v,fallo,cuadros=0;
 const originales=new Map(),destinos=new WeakMap(),materiales=new Set(),liberados=new Set();
 let actual,lecturas=0,distintos=0,suelta=0;
 try{
  techo.montar(canvas,{fijo:true,caja:()=>[960,475],altitud:.6,hora:'dia',doce:()=>39600,
   dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
   hilo:()=>new Worker(url,{type:'module'}),alPintar:()=>cuadros++
  }).then(x=>{v=x;},e=>{fallo=e;});
  for(let i=0;!v;i++){
    if(fallo)throw fallo;
    if(i>2400)throw Error('No terminó el montaje');
    await __pasa(16);
    if(!(i%8))await __aguarda(5);
  }
  for(let i=0;i<260;i++)await __pasa(250);
  if(!cuadros||!v.llego)throw Error('Sin paisaje');
  v.pausa(true);
  await __pasa(16);
  const antes=cuadros,presta=v.tele.presta,{r,e}=presta,gl=r.getContext();
  const pinta=r.render,lee=r.readRenderTargetPixelsAsync,enlaza=gl.linkProgram;
  const original=e.userData.suelta;
  e.userData.suelta=()=>{suelta++;original?.();};
  const termina=e.userData.suelta;
  const estado=()=>({programas:r.info.programs.length,texturas:r.info.memory.textures,formas:r.info.memory.geometries});
  let paso,plano;
  gl.linkProgram=function(){
    if(plano)plano.enlaces++;
    return enlaza.apply(this,arguments);
  };
  r.render=function(escena){
    const m=escena.overrideMaterial;
    if(!m?.uniforms?.uSuelo)return pinta.apply(this,arguments);
    if(!materiales.has(m)){
      materiales.add(m);
      m.addEventListener('dispose',()=>{
        if(liberados.has(m))throw Error('Retiro duplicado');
        liberados.add(m);
      });
    }
    const rt=r.getRenderTarget(),camino=m.fragmentShader.includes('gl_FrontFacing');
    if(!destinos.has(rt)){
      const nombre=paso+'-'+(camino?'camino':'plaza');
      const q={nombre,enlaces:0,llamadas:0,triangulos:0,partes:0};
      actual.planos.push(q);
      destinos.set(rt,q);
    }
    plano=destinos.get(rt);
    try{
      const q=pinta.apply(this,arguments);
      plano.llamadas+=r.info.render.calls;
      plano.triangulos+=r.info.render.triangles;
      plano.partes++;
      return q;
    }finally{plano=undefined;}
  };
  r.readRenderTargetPixelsAsync=async function(rt,x,y,w,h,datos){
    const q=destinos.get(rt);
    const salida=await lee.apply(this,arguments);
    if(!q)return salida;
    if(q.partes!==4||!q.llamadas||!q.triangulos||w!==576||h!==576||datos.length!==4*w*h)throw Error('Plano incompleto');
    const clave=q.nombre;
    if(actual.indice===0)originales.set(clave,{a:datos.slice(),llamadas:q.llamadas,triangulos:q.triangulos});
    const base=originales.get(clave);
    if(!base||base.llamadas!==q.llamadas||base.triangulos!==q.triangulos)throw Error('Cambió el dibujo');
    q.distintos=0;
    const colores=new Set();
    for(let i=0;i<datos.length;i+=4){
      if(colores.size<64)colores.add(datos[i]);
      if(datos[i]!==base.a[i]||datos[i+1]!==base.a[i+1]||datos[i+2]!==base.a[i+2]||datos[i+3]!==base.a[i+3])q.distintos++;
    }
    if(colores.size<64)throw Error('No hay relieve');
    distintos+=q.distintos;
    lecturas++;
    return salida;
  };
  let pendientes=0;
  for(const [indice,caso] of [...'ABAB'].entries()){
    const cola=[],p=Object.create(presta);
    p.alCuadro=f=>cola.push(f);
    p.guarda937=caso==='B';
    const vista=techo.sondea(p);
    window.__tapa=vista;
    const desde=materiales.size,primerRetiro=liberados.size;
    actual={indice,caso,antes:estado(),planos:[]};
    const avanza=async()=>{
      for(const f of cola.splice(0))f();
      await __pasa(10);
    };
    for(paso=0;paso<5;paso++){
      const n=lecturas+(paso===4?2:1);
      if(paso<2||paso===4)vista.lista('plaza-'+paso);
      if(paso>=2)vista.delCamino();
      for(let i=0;;i++){
        if(i>360)throw Error('No llegó el plano '+paso+' en '+indice+': '+lecturas+'/'+n);
        await avanza();
        if(lecturas===n&&!vista.haciendo&&!cola.length)break;
      }
      await avanza();
      if(!vista.mapa||(paso>=2&&!vista.miraCamino)||e.overrideMaterial||r.getRenderTarget())throw Error('Estado sin restaurar');
    }
    pendientes+=cola.length;
    actual.despues=estado();
    actual.usados=materiales.size-desde;
    actual.retiros=liberados.size-primerRetiro;
    if(caso==='B'&&indice===1){
      // Retirar ambos antes de volver a medir A en el mismo contexto.
      const n=suelta;
      e.userData.suelta();
      if(suelta!==n+1)throw Error('Se perdió el cierre de la escena');
      e.userData.suelta=termina;
    }
    actual.alSalir=estado();
    if(actual.usados!==(caso==='A'?6:2)||actual.retiros!==(caso==='A'?6:0))throw Error('Materiales inesperados');
    if(actual.despues.texturas!==actual.antes.texturas)throw Error('Quedaron texturas');
    await muestra937(actual);
  }
  const error=gl.getError(),perdido=gl.isContextLost();
  if(antes!==cuadros)throw Error('Se movió el pueblo durante la serie');
  v.destruye();v=null;
  return {error,perdido,suelta,lecturas,distintos,usados:materiales.size,retiros:liberados.size,vivos:materiales.size-liberados.size,pendientes};
 }finally{v?.destruye();URL.revokeObjectURL(url);}
}
