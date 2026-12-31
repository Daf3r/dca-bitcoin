// Se cuentan llamadas reales a WebGL 2. relojDeCine omite el rasterizado en esta tanda.
// Un T no equivale a una primera subida. Se identifican los datos por el recurso al que pertenecen.
export async function mide({entrada,letra,plan,hilo,mapa}) {
  const {T,montar}=prueba, canvas=document.querySelector('canvas');
  const obrero=URL.createObjectURL(new Blob([hilo],{type:'text/javascript'}));
  const nombre=o=>o.name || Object.keys(o.userData||{}).slice(0,2).join('+') || o.type;
  const ruta=o=>o===e?'':o?.parent?ruta(o.parent)+'/'+o.parent.children.indexOf(o):'?';
  const alias=o=>{
    const r=[];
    for(let q=o;q && q!==e;q=q.parent)r.unshift(nombre(q));
    return r.join('/');
  };
  const vistos=new WeakSet(),materiales=new WeakSet(),tex=new WeakSet(),atributos=new WeakMap();
  const estrenos=new Set(), tintas=new Set(), filas=[],enlaces=[],piezas=[];
  const indicios=[];
  let r,e,gl,tiempo,lago,v,problema,cam,quien,mat,ahora,osos,etapa='montaje',s=0,n=0;
  const toma=k=>ahora[k]??=( {P:0,T:0,huesos:0,Tn:0,G:0,M:0,datos:0,B:0} );
  const paso=()=>{
    const q=r.getRenderTarget();
    if(!q)return 'principal';
    if(q===lago?.getRenderTarget())return 'reflejo';
    return q.depthTexture?.isDepthTexture?'sombra':'otro';
  };
  const vuelta=()=>etapa==='antes'||etapa==='lluvia'||etapa==='despues'||etapa==='prepara';
  const arma=({r:render,e:escena,cam:c,osos:personajes})=>{
    osos=personajes;
    r=render;e=escena;cam=c;gl=r.getContext();
    tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
    if(!tiempo)throw Error('Falta el clima');
    if(letra==='D')for(const o of tiempo.children)o.cuelga?.(); // Al preparar su programa ya tiene posición.
    const link=gl.linkProgram, envia=r.renderBufferDirect, buf=gl.bufferData;
    const prev=r.compile;
    r.compile=function(lista) {
      const resultado=prev.apply(this,arguments);
      lista.traverse(o=>{
        if(o.cuelga || o.parent===tiempo.userData.lejos[2]){
          const programas=r.properties.get(o.material).programs;
          indicios.push({objeto:ruta(o),al:etapa,paso:paso(),programas:programas?.size??0,
            claves:[...(programas?.values()??[])].map(p=>p.id),atributos:Object.keys(o.geometry.attributes)});
        }
      });
      return resultado;
    };
    gl.linkProgram=function(){
      if(vuelta()) {
        toma(paso()).P++;
        enlaces.push({etapa,s,paso:paso(),material:mat?.type,camino:quien?alias(quien):null,id:ruta(quien)});
      }
      return link.apply(this,arguments);
    };
    gl.bufferData=function(t,d){
      if(vuelta()) {
        const p=toma(paso());
        p.B++;p.datos+=d?.byteLength??d??0;
        const o=atributos.get(d);
        if(o && etapa==='lluvia' && s<2000 && ruta(o).startsWith('/'))estrenos.add(ruta(o));
      }
      return buf.apply(this,arguments);
    };
    for(const k of ['texImage2D','texSubImage2D','texImage3D','texSubImage3D','compressedTexImage2D',
      'compressedTexSubImage2D','compressedTexImage3D','compressedTexSubImage3D']){
      const f=gl[k];
      gl[k]=function(...a){
        const d=a.at(-1);
        if(d!=null){
          const im=a.findLast(x=>x && typeof x==='object');
          if(vuelta()){
            const p=toma(paso());p.T++;
            if(im && quien?.skeleton?.boneTexture?.image.data===im)p.huesos++;
            if(im && !tex.has(im)){
              p.Tn++;
              if(quien && etapa==='lluvia' && s<2000)tintas.add(ruta(quien));
            }
          }
          if(im)tex.add(im);
        }
        return f.apply(this,a);
      };
    }
    r.renderBufferDirect=function(c,sce,g,m,o){
      const a=r.info.render.calls;quien=o;mat=m;
      try {
        const f=envia.apply(this,arguments);
        if(r.info.render.calls>a){
          if(g && !vistos.has(g)) {
            vistos.add(g);
            if(vuelta()) {
              toma(paso()).G++;
              if(etapa==='lluvia'){
                if(s<2000 && ruta(o).startsWith('/'))estrenos.add(ruta(o));
                piezas.push({s,paso:paso(),id:ruta(o),pieza:alias(o),m:m.type});
              }
            }
          }
          if(m && !materiales.has(m)){materiales.add(m);if(vuelta())toma(paso()).M++;}
        }
        return f;
      } finally {quien=mat=null;}
    };
  };
  document.documentElement.dataset.mundo=mapa;
  const inicio=performance.now();
  montar(canvas,{fijo:true,altitud:.6,hora:'dia',doce:()=>39640+(performance.now()-inicio)/1000,
    caja:()=>[960,475],hilo:()=>new Worker(obrero,{type:'module'}),
    dia:{hoy:'2027-06-10',turno:'',tiempo:{lluvia:0},pueblo:{n:16,parte:null,nuevo:'',recien:'',obras:6,lleva:0,arbol:12}},
    alArmar:arma,alPintar:()=>n++}).then(q=>{v=q;},e=>{problema=e;});
  try {
    for (let i=0;!v;i++) {
      if(problema)throw problema;
      if(i>2400)throw Error('Montaje incompleto');
      await __pasa(16);
      if(!(i%8))await __aguarda(5);
    }
    lago=e.children.find(o=>o.isReflector && o.material?.uniforms?.uAgua);
    if(!lago)throw Error('Falta el lago');
    for(let i=0;i<260;i++) await __pasa(250);
    if(!v.llego || !n)throw Error('Falta el primer dibujo');
    e.traverse(o=>{
      if(!o.geometry)return;
      for(const a of [...Object.values(o.geometry.attributes),o.geometry.index,o.instanceMatrix,o.instanceColor])if(a?.array)atributos.set(a.array,o);
    });
    const guarda=()=>filas.push({etapa,s,trabajo:ahora});
    const mide=async(i,estado)=>{
      etapa=estado;s=i*50;ahora={};
      await __pasa(50);
      guarda();
    };
    for(let i=-8;i<0;i++)await mide(i,'antes');
    etapa='prepara';ahora={};s=0;
    if(letra!=='A') {
      // B. Dos láminas ocultas del frente. No se cambia la visibilidad y se repone el destino
      // antes de esperar a que terminen los enlaces. Con el reloj parado se cede al controlador.
      const frente=tiempo.userData.lejos[2],destino=r.getRenderTarget();
      let materiales;
      try {
        r.setRenderTarget(lago.getRenderTarget());
        materiales=r.compile(frente,lago.getReflectionCamera(cam),e);
      } finally {r.setRenderTarget(destino);}
      // Misma condición que compileAsync en r188, esperando con el reloj real sin mover la escena.
      const desde=__ahora(), programas=[...materiales].map(m=>r.properties.get(m).currentProgram);
      gl.flush();
      while(programas.some(p=>!p.isReady())){
        if(__ahora()-desde>120000 || gl.isContextLost())throw Error('No se completó el programa');
        await __aguarda(10);
      }
      for(const p of programas)p.getUniforms();
      indicios.push({pedido:'reflejo',resuelto:true});
    }
    const ausentes=[];
    if(letra==='C'||letra==='D'){
      // Sólo en el ensayo. A da las rutas usadas en los primeros dos segundos, antes de que
      // se sumen visitas por el reloj. El resto se sigue midiendo. Adelantar los atributos e
      // índices con un material neutro deja intactos los programas propios de la lluvia.
      const h=id=>id.split('/').slice(1).reduce((a,i)=>a?.children[i],e);
      for(const o of tiempo.children)o.cuelga?.();
      osos.llueve(true,.05);osos.llueve(false,.05,true);
      const escena=new T.Scene(), material=new T.MeshBasicMaterial();
      for(const id of plan.objetos){
        const o=h(id);
        if(!o?.geometry?.attributes.position){ausentes.push(id);continue;}
        const copia=new T.Mesh(o.geometry,material);
        copia.frustumCulled=false;
        escena.add(copia);
      }
      // La ropa que usa «Tú» al terminar de ponerse el capote se obtiene sin vestir al personaje.
      if(entrada!=='seco')for(const g of prueba.molde930('tu-:').slice(0,2)){
        const copia=new T.Mesh(g,material);
        copia.frustumCulled=false;
        escena.add(copia);
      }
      for(const id of plan.texturas){
        const o=h(id);
        if(!o){ausentes.push(id);continue;}
        if(o.skeleton?.boneTexture)r.initTexture(o.skeleton.boneTexture);
        for(const q of Object.values(o.material))if(q?.isTexture)r.initTexture(q);
      }
      const fondo=r.autoClear, sombra=r.shadowMap.needsUpdate;
      r.autoClear=false;r.shadowMap.needsUpdate=false;
      try { r.render(escena,cam); }
      finally { r.autoClear=fondo;r.shadowMap.needsUpdate=sombra;material.dispose(); }
    }
    guarda();
    etapa='lluvia';ahora={};
    if(entrada!=='seco'){
      tiempo.pon({lluvia:1,gris:1,charcos:.5,vapor:0},entrada==='golpe');
      window.reenciende=entrada==='golpe';
    }
    const total=entrada==='golpe'?24:410;
    for(let i=0;i<total;i++)await mide(i,'lluvia');
    for(let i=total;i<total+8;i++)await mide(i,'despues');
    const error=gl.getError(),perdido=gl.isContextLost();
    const fin={...tiempo.hoy};
    return {total:n,error,perdido,ausentes,indicios,frente:ruta(tiempo.userData.lejos[2]),fin,
      plan:{objetos:[...estrenos],texturas:[...tintas]},enlaces,piezas,filas};
  } finally { v?.destruye();URL.revokeObjectURL(obrero); }
}
