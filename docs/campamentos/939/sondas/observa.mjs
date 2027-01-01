// Se inyecta en una página desechable que solo dibuja los datos ficticios de la 895.
export async function observa({mapa,hilo,hz,cuadros,modo,posiciones,cola,retraso}){
  const C=window.cuentas;
  const u=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
  const an=posiciones?960:1910,al=posiciones?475:946,formadas=new WeakSet(),usados=new WeakSet(),datos=new WeakSet();
  const detalles=[],total={cargados:0,vertices:0,dibujos:0,triangulos:0,maximo:0,picoTri:0};
  let r,v,fallo,alAbrir,conteo,esqueleto,dentro=0,programa;
  const programas=new Map();
  let cuenta=-100;
  window.motor939=()=>conteo-cuenta<2;
  window.pos939=(p,quien,cerca)=>{
    if(conteo-cuenta>2)return;
    actual.pos.push([quien[0].o.userData.tanda||'otro',quien.length,p.castShadow,p.geometry.attributes.position.count,
      quien.findIndex(q=>q.o===cerca),p.position.toArray().map(Number.parseFloat),p.visible]);
  };
  const resumen=()=>({pos:[],dibujos:0,vertices:0,cargados:0,G:0,M:0,T:0,huesos:0,estreno:0,P:0,programas:0,fuera:0,
    uniones:[],reutilizadas:[],vagones:[],lejos:[],enlaces:[],nuevas:[],primerEnvio:[]});
  let actual=resumen();
  const paso=()=>{
    const destino=r.getRenderTarget();
    return !destino?'principal':destino===window.espejo939()?.getRenderTarget()?'reflejo':destino.depthTexture?'sombra':'otro';
  };
  const describe=(x,m=x?.material)=>[x?.type,x?.userData?.juntas||0,m?.name||m?.type,
    x?.geometry?.attributes?.position?.count||0,C.camino(x)];
  window.union939=(escala,lista,malla,reutilizada=false)=>{
    const q=malla.geometry;
    (reutilizada?actual.reutilizadas:actual.uniones).push({prueba:escala,lejos:lista.every(o=>o.userData.tanda==='lejos'),partes:lista.length,vertices:q.attributes.position.count,
      huesos:malla.skeleton.bones.length,caras:q.index.count/3,primeras:lista.slice(0,2).map(o=>C.camino(o))});
  };
  window.tren939=(i,grupo)=>{
    cuenta=conteo;
    actual.vagones.push(i);
    const estado=[];
    grupo.traverse(o=>{
      if(o.isMesh)estado.push([o,o.layers.mask,o.geometry,o.material,o.castShadow]);
    });
    return ()=>{
      const unidos=estado.filter(([,m])=>!(m&0xfffff));
      const reactivados=unidos.filter(([o])=>o.layers.mask&0xfffff);
      actual.lejos.push({i,piezas:estado.length,unidas:unidos.length,reactivadas:reactivados.length,
        cambiadas:estado.filter(([o,m,g,t,s])=>o.layers.mask!==m||o.geometry!==g||o.material!==t||o.castShadow!==s||o.userData.tanda!=='lejos').length});
    };
  };
  // El contador de la prueba se reinicia al terminar la primera pasada.
  // Esta segunda lectura no se reinicia y distingue cada destino.
  const fabrica=window.sinTarjeta;
  window.sinTarjeta=canvas=>{
    const gl=fabrica(canvas),ganchos=new Map();
    ganchos.set('useProgram',q=>{programa=programas.get(q);return gl.useProgram(q)});
    for(const k of ['linkProgram','bufferData','texImage2D','texSubImage2D','texImage3D','texSubImage3D']){
      ganchos.set(k,function(...args){
        if(k==='linkProgram'){
          actual.programas++;
          programas.set(args[0],{i:conteo+1,dentro:!!dentro,uso:0,destino:''});
        }
        else if(k==='bufferData')actual.cargados+=args[1]?.byteLength??args[1]??0;
        else if(args.at(-1)!=null){
          actual.T++;
          const d=args.findLast(x=>x&&typeof x==='object');
          if(d){
            if(d===esqueleto?.boneTexture?.image?.data)actual.huesos++;
            if(!datos.has(d)){
              datos.add(d);
              actual.estreno++;
            }
          }
        }
        return gl[k](...args);
      });
    }
    return new Proxy(gl,{get:(o,k)=>ganchos.get(k)??o[k]});
  };
  const G=diagnostico939.BufferGeometry.prototype,pon=G.setAttribute;
  G.setAttribute=function(k,a){if(k==='position')actual.vertices+=a.count;return pon.apply(this,arguments)};
  const esqueletos=new WeakSet();
  const alArmar=({r:rr})=>{
    r=rr;
    const envio=r.renderBufferDirect;
    r.renderBufferDirect=function(c,s,g,m,x){
       const antes=r.info.render.calls,programas=actual.programas;
       const anterior=esqueleto;
       esqueleto=x?.skeleton;
       let valor;
       dentro++;
       try{valor=envio.apply(this,arguments)}finally{esqueleto=anterior;dentro--}
       if(actual.programas>programas){
         actual.P+=actual.programas-programas;
         actual.enlaces.push([paso(),actual.programas-programas,...describe(x,m)]);
       }
       if(r.info.render.calls>antes){
          if(!programa)throw Error('Envío sin programa');
          if(!programa.uso){programa.uso=conteo+1;programa.destino=paso();}
          actual.dibujos+=r.info.render.calls-antes;
          if(g&&!formadas.has(g)){
            formadas.add(g);actual.G++;
            if(conteo)actual.primerEnvio.push([paso(),...describe(x,m)]);
          }
          if(m&&!usados.has(m)){usados.add(m);actual.M++;}
          const q=x?.skeleton?.boneTexture?.image?.data;
          if(q&&!esqueletos.has(q)){
            esqueletos.add(q);
            if(conteo)actual.nuevas.push([paso(),...describe(x,m)]);
          }
       }
       return valor;
    };
  };
  const alPintar=()=>{
    if(!r)return;
    actual.fuera=actual.programas-actual.P;
    const tri=r.info.render.triangles;
    total.cargados+=actual.cargados;
    total.vertices+=actual.vertices;
    total.dibujos+=actual.dibujos;
    total.triangulos+=tri;
    pintados.push([actual.dibujos,tri]);
    total.maximo=Math.max(total.maximo,actual.dibujos);
    total.picoTri=Math.max(total.picoTri,tri);
    actual.triangulos=tri;
    if(actual.pos.length||actual.G||actual.M||actual.programas||actual.estreno||actual.uniones.length||actual.reutilizadas.length||actual.vagones.length||
        actual.vertices>=10000||conteo<8){
      detalles.push({i:conteo+1,visible:!!v,ms:Math.round(performance.now()-inicio),...actual});
    }
    conteo++;
    actual=resumen();
  };
  // Las cuentas suministran una respuesta por paso. Con la opción de cola se
  // espera el mensaje real sin adelantar el reloj ni suponer cuándo acabará.
  const entregas=[],pintados=[];
  let pedidos=0,llegaron=0,pendiente,error,aplazada=false;
  class Ayudante extends Worker {
    constructor(){
      super(u,{type:'module'});
      const avisa=()=>{pendiente?.();pendiente=null;};
      this.addEventListener('message',()=>{llegaron++;avisa();});
      for(const k of ['error','messageerror'])this.addEventListener(k,()=>{
        error=Error('Falló la simplificación');avisa();
      });
    }
    postMessage(...p){pedidos++;super.postMessage(...p);}
    set onmessage(f){
      if(!f){super.onmessage=f;return;}
      super.onmessage=e=>{entregas.push([conteo,e.data[0]]);f.call(this,e);};
    }
    get onmessage(){return super.onmessage;}
  }
  const inicio=performance.now(),uno=async()=>{
    await __pasa(1000/hz);
    const antes=entregas.length;
    if(cola&&pedidos>antes){
      if(!error&&llegaron===antes)await new Promise(f=>{pendiente=f;});
      if(error)throw error;
      if(retraso&&conteo===retraso&&!aplazada){aplazada=true;return;}
    }
    await C.ayudante();
    if(cola&&entregas.length!==antes+Number(pedidos>antes))throw Error('Se alteró el orden de los detalles');
  };
  const canvas=document.querySelector('canvas');
  conteo=0;
  try{
    diagnostico939.montar(canvas,{
      fijo:true,nivel:0,altitud:.6,hora:'dia',doce:()=>posiciones?39600:39640+(performance.now()-inicio)/1000,
      caja:()=>[an,al],hilo:()=>new Ayudante(),prepara:modo,
      dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
      alArmar,alPintar
    }).then(q=>v=q,err=>fallo=err);
    for(let i=0;!v;i++){
      if(fallo)throw fallo;
      if(i>2200)throw Error('No se entregó el mapa');
      await uno();
    }
    alAbrir=conteo;
    for(let i=0;i<cuadros;i++)await uno();
    if(!C.primero||conteo<=alAbrir||v.info.nivel!==0)throw Error('No se completó el recorrido');
    const enlaces=[...programas.values()];
    const iniciales=enlaces.filter(k=>k.i===1&&!k.dentro);
    const uso={enlaces:enlaces.length,sinUso:enlaces.filter(k=>!k.uso).length,
      antes:iniciales.length,primero:iniciales.filter(k=>k.uso===1).length,
      detras:iniciales.filter(k=>k.uso>1&&k.uso<=alAbrir).length,
      despues:iniciales.filter(k=>k.uso>alAbrir).length,
      sinEstreno:iniciales.filter(k=>!k.uso).length};
    if(retraso&&!aplazada)throw Error('No se llegó a la entrega que se iba a aplazar');
    return {mapa,hz,modo,total,uso,cola,retraso,entregas,pintados,ancho:canvas.width,alto:canvas.height,alAbrir,conteo,programas:detalles.reduce((n,q)=>n+q.programas,0),enDibujo:detalles.reduce((n,q)=>n+q.P,0),detalles};
  }finally{v?.destruye();URL.revokeObjectURL(u)}
}
