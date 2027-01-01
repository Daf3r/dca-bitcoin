// Contadores de solicitudes, no tiempos. Las dos escenas usan el mismo WebGL 2,
// cada una con un contexto nuevo. Se conservan los píxeles de la primera, no sus formas.
export async function fotografia({mapa,width,height,modo,hilo,primera,guardar,ligero,entero,soloInicio,tren=false,costa=false,aporte=false,viaje=false,prefijo=''}){
  const canvas=document.createElement('canvas');
  document.documentElement.dataset.mundo=mapa;
  document.querySelector('main').replaceChildren(canvas);
  const obrero=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
  const imagenes={}, serie=[], enlace={}, preguntas={};
  let r,gl,e,v,problema,tiempo,dibujos=0,previos=0,hora=11.0,profundidad=0;
  // La respuesta del ayudante se suelta una por paso, como en tests/cuentas.mjs.
  const entregas=[];
  let faltan=0;
  class Detalles extends Worker {
    oye;
    constructor(){super(obrero,{type:'module'});this.addEventListener('message',q=>{faltan--;entregas.push(()=>this.oye?.(q));});}
    get onmessage(){return this.oye;}
    set onmessage(f){this.oye=f;}
    postMessage(...a){faltan++;super.postMessage(...a);}
    terminate(){faltan=entregas.length=0;super.terminate();}
  }
  const turno=async()=>{
    for(let i=0;faltan && !entregas.length;i++){
      if(i>5000)throw Error('No llegó la forma solicitada');
      await __aguarda(1);
    }
    entregas.shift()?.();
    await __pasa(ligero ? 1000/30:1000/60);
  };
  const foto=nombre=>{
    nombre=prefijo+nombre;
    const ancho=canvas.width,alto=canvas.height;
    const datos=new Uint8Array(ancho*alto*4);
    gl.readPixels(0,0,ancho,alto,gl.RGBA,gl.UNSIGNED_BYTE,datos);
    const claves=window.fotos;
    if(primera)claves.set(nombre,datos);
    const antes=claves.get(nombre);
    if(!antes || antes.length!==datos.length)throw Error('Tamaño distinto');
    let distintos=0,max=0,primero;
    const colores=new Set();
    for(let i=0;i<datos.length;i+=4){
      const d=Math.max(...[0,1,2,3].map(k=>Math.abs(datos[i+k]-antes[i+k])));
      if(d){distintos++;max=Math.max(max,d);primero??=[(i/4)%ancho,alto-1-Math.floor(i/4/ancho)];}
      if(colores.size<64)colores.add(datos[i]*65536+datos[i+1]*256+datos[i+2]);
    }
    const {calls:llamadas,triangles:triangulos}=r.info.render;
    serie.push({nombre,ancho,alto,llamadas,triangulos,colores:colores.size,distintos,max,primero});
    console.info('932 '+modo+' '+nombre+' · '+distintos+' píxeles de diferencia');
    if(guardar)imagenes[nombre]=canvas.toDataURL();
  };
  const cuenta=tabla=>{
    const destino=r.getRenderTarget();
    const donde=!destino?'principal':destino.depthTexture?.isDepthTexture?'sombra':'reflejo';
    const cuando=profundidad?(dibujos===0?'primero':v?'despues':'oculto'):v?'despuesFuera':'antesFuera';
    const clave=cuando+'-'+donde;
    tabla[clave]=(tabla[clave]||0)+1;
  };
  const alArmar=a=>{
    r=a.r;e=a.e;gl=r.getContext();
    if(aporte)window.aporte939.camara(r,a.cam);
    tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
    if(!tiempo)throw Error('Falta el clima');
    const render=r.render;
    r.render=function(){profundidad++;try{return render.apply(this,arguments);}finally{profundidad--;}};
    for(const [k,c] of [['linkProgram',enlace],['getActiveUniform',preguntas]]){
      const f=gl[k];gl[k]=function(){cuenta(c);return f.apply(this,arguments);};
    }
  };
  const estrenos=[];
  let quedan=0,nombre;
  if(tren)window.__vagon932=(parte,piezas)=>{
    if(quedan||!window.__aciegas)throw Error('Se solaparon las preparaciones del tren');
    estrenos.push({parte,cuadro:dibujos+1,visibles:piezas.filter(([g])=>g.visible&&g.children[3].visible).length});
    if(aporte){
      if(parte!==0&&parte!==3)return;
      if(viaje&&(!v.llego||v.vista!=='tren'))throw Error('No llegó el plano de la estación');
      window.aporte939.inicia(parte,piezas);
    }
    nombre='tren-'+parte;
    quedan=2;
    window.__aciegas=false;
  };
  const alPintar=()=>{
    if(!dibujos++) {foto('primero');window.__aciegas=true;}
    if(quedan){
      foto(nombre+(quedan===2?'-al-armar':'-despues'));
      if(aporte)window.aporte939.cierra();
      if(!--quedan)window.__aciegas=true;
    }
  };
  window.__aciegas=false;
  try{
    const costaIds=mapa==='tortuga'?['hamaca','vela','golfina','rayas','faro','molino']:['faro','molino','embarcadero','garzas','vado','ninfas'];
    const lugares=costaIds.map((id,i)=>({
      id,nombre:id,cifra:'1',abajo:'2',region:'lago',ancho:18,x:18*i,hecho:i===0,
    }));
    escena932.montar(canvas,{fijo:true,...(costa?{orilla:{lugares,tu:9,traje:'faro',banderines:[2]}}:{}),prepara:modo==='uniones'?'no':modo,altitud:.6,hora:'dia',doce:()=>hora*3600,entero,
      caja:()=>[width,height],hilo:()=>new Detalles(),
      dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
      alArmar,alPintar}).then(q=>{v=q;},e=>{problema=e;});
    for(let i=0;!v;i++){
      if(problema)throw problema;
      if(i>3600)throw Error('No terminó el montaje');
      await turno();
      if(!(i%8))await __aguarda(5);
    }
    previos=dibujos;
    if(!previos)throw Error('Portada sin dibujo');
    if(!soloInicio){
      // Misma cantidad de dibujos para ambos montajes. Las horas y la cámara no dependen
      // de lo que tarde la máquina en terminar un programa.
      const tope=aporte?100:190;
      if(previos>=tope)throw Error('Revisar la espera del montaje');
      for(let turnoN=0;dibujos<tope;turnoN++){
        if(turnoN>tope*3)throw Error('Dejó de dibujar en el paso '+dibujos);
        if(viaje&&dibujos===10)v.ve('tren',0,.3);
        if(costa&&turnoN===70)v.ve('orilla',0,.3);
        await turno();
      }
      if(costa){
        if(!v.llego||v.vista!=='orilla'||!v.orilla.grupo.visible)throw Error('La cámara no llegó a la orilla');
        // La orilla añade prado antes de la primera parada.
        for(const id of costaIds.slice(0,2)){
          const i=v.orilla.lista.findIndex(q=>q.id===id&&q.nombre===id);
          if(i<0||!v.orilla.cartel(i))throw Error('Falta el letrero de '+id);
        }
      }
      v.pausa(true);
      window.__aciegas=false;
      // La caché puede considerar terminada una sombra de los pasos sin rasterizado.
      // Pedir una copia real antes de leer el día. No se cambia el modo de ahorro.
      v.ahorra(true);
      if(!aporte)for(const [nombre,h,lluvia] of [['dia',11,0],['lluvia',15.5,1],['noche',21,0]]){
        hora=h;
        tiempo.pon({lluvia,gris:lluvia,charcos:lluvia*.5,vapor:0,frente:lluvia,cortina:lluvia},true);
        v.cuadro({t:38,dt:0,horas:[h],aguja:h,pasa:h,sombras:true});
        foto(nombre);
      }
    }
    if(gl.isContextLost())throw Error('Contexto perdido');
    return {cuentas:{serie,dibujos,previos,...(tren?{estrenos}:{}),...(aporte?{aporte:window.aporte939.registro}:{}),enlace,preguntas,ligero:v.ligero,fallo:gl.getError()},fotos:imagenes};
  }finally{if(tren)delete window.__vagon932;v?.destruye();URL.revokeObjectURL(obrero);window.__aciegas=false;}
}
