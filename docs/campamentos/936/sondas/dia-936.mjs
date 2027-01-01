// Experimento aislado. Se instrumenta desde la 936, con la fachada de 506.
export function experimento936(r,e,cam,lago,visible) {
  const prueba=window.diagnostico, metodo=prueba.metodo;
  const muestra=(l,c)=>r.compileAsync({traverse:f=>l.forEach(f),traverseVisible(){}},c,e).catch(()=>{});
  return lista=>{
    if(!visible() || metodo==='base') return muestra(lista,cam);
    prueba.consultas++;
    for(const o of lista) if(o.userData?.antesDeCompilar) {
      o.userData.antesDeCompilar();
      prueba.nuevas.push([o.type,o.geometry?.attributes?.position?.count]);
    }
    if(metodo==='gotas' || !lago || r.getRenderTarget())return muestra(lista,cam);
    const c=lago.getReflectionCamera(cam);
    const marcados=lista.filter(o=>o.material && o.layers.test(c.layers) && (metodo==='todos' || o.userData?.preparaEspejo));
    if(!marcados.length)return muestra(lista,cam);
    const n=r.info.programs.length;
    let reflejados;
    try {
      r.setRenderTarget(lago.getRenderTarget());
      reflejados=muestra(marcados,c);
      prueba.sesiones++;
      if(r.info.programs.length>n)prueba.extras.push({p:r.info.programs.length-n,k:marcados.length,m:marcados.map(o=>o.material?.type)});
    } finally {r.setRenderTarget(null);}
    return Promise.all([reflejados,muestra(lista,cam)]);
  };
}
