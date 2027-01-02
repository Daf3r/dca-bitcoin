// Observador opcional para una ejecución aparte. La cuenta ordinaria de memoria
// no lo instala. No conserva en un Set las piezas que está intentando localizar.
export function propiedad896(){
  const escena=activo().tele.presta.e,rastro=window.rastro896;
  let prototipo;
  escena.traverse(o=>{prototipo??=o.geometry;});
  if(!prototipo)throw Error('No se encontró una forma al abrir');
  do prototipo=Object.getPrototypeOf(prototipo);
  while(prototipo&&!Object.hasOwn(prototipo,'addEventListener'));
  if(!prototipo)throw Error('No se reconoció el contrato de Three');
  const escucha=prototipo.addEventListener;
  const vivos=new Map(),id=new WeakMap();
  let n=0;
  const altas={forma:0,textura:0},bajas={...altas},sinObjeto={...altas};
  const clase=t=>t.isBufferGeometry?'forma':t.isTexture?'textura':null;
  const fueraDesde=new Map();
  const minuto=()=>Math.round((Date.now()-arranque)/60000);
  function baja(){
    const k=id.get(this),q=vivos.get(k);
    if(!q)return;
    bajas[q.tipo]++;
    rastro?.retira(k,'dispose');
    vivos.delete(k);fueraDesde.delete(k);id.delete(this);
    this.removeEventListener('dispose',baja);
  }
  prototipo.addEventListener=function(que,f){
    // Igual señal de registro que tele_no_crece, independiente de la rama
    // que construye la escena. Puede haber oyentes distintos de los de WebGL.
    if(que==='dispose'&&!id.has(this)){
      const tipo=clase(this);
      if(tipo){
        const k=++n;
        id.set(this,k);
        altas[tipo]++;
        vivos.set(k,{tipo,ref:new WeakRef(this),minuto:minuto()});
        escucha.call(this,que,baja);
      }
    }
    return escucha.call(this,que,f);
  };
  function revisa(){
    if(activo().tele.presta.e!==escena)throw Error('Hubo un cambio de escena');
    const en=new Map(),materiales=new Set(),huesos=new Set();
    escena.traverse(o=>{
      if(o.geometry){
        en.set(o.geometry,o.isSkinnedMesh?'piel':o.isInstancedMesh?'instancias':o.isPoints?'puntos':'malla');
        if(o.geometry.userData.entera)en.set(o.geometry.userData.entera,'entera');
      }
      if(o.skeleton?.boneTexture)huesos.add(o.skeleton.boneTexture);
      if(o.material)for(const m of [o.material].flat())materiales.add(m);
    });
    for(const m of materiales){
      for(const v of Object.values(m))if(v?.isTexture)en.set(v,'material');
      for(const u of Object.values(m.uniforms||{}))if(u?.value?.isTexture)en.set(u.value,'uniforme');
    }
    for(const h of huesos)en.set(h,'huesos');
    const clases={},enUso={forma:0,textura:0},fuera={...enUso},desdeHora={...enUso},nuevos={};
    const ahora=minuto();
    for(const [k,q] of vivos){
      const o=q.ref.deref();
      if(!o){
        rastro?.retira(k,'sin objeto');
        sinObjeto[q.tipo]++;vivos.delete(k);fueraDesde.delete(k);
        continue;
      }
      const papel=en.get(o)||(o.userData?.entera&&en.has(o.userData.entera)?'detalle':'');
      if(papel){
        rastro?.retira(k,'en escena');
        enUso[q.tipo]++;
        clases[papel]=(clases[papel]||0)+1;
        if(q.minuto>ahora-30)nuevos[papel]=(nuevos[papel]||0)+1;
        fueraDesde.delete(k);
      }else{
        if(!fueraDesde.has(k))fueraDesde.set(k,ahora);
        rastro?.fuera(k,o,q.minuto,id.get(o.userData?.entera));
        fuera[q.tipo]++;
        if(ahora-fueraDesde.get(k)>=60)desdeHora[q.tipo]++;
      }
    }
    for(const tipo of ['forma','textura']){
      if(altas[tipo]-bajas[tipo]-sinObjeto[tipo]!==enUso[tipo]+fuera[tipo])
        throw Error('Inventario incoherente');
    }
    return {altas,bajas,sinObjeto,enUso,clases,nuevos,fuera,desdeHora,
      ...(rastro?{rastro:rastro.lee()}:{})};
  }
  const lee=window.lectura;
  window.lectura=()=>({...lee(),propiedad:revisa()});
}
