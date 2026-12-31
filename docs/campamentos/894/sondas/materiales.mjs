// Solo para un cuadro quieto, después de preparar los efectos. Id por instancia, sin nombres de usuario.
export function censo(r,e,cam) {
  const porMaterial=new Map(), vistos=new Set(), previa=r.renderBufferDirect;
  const tiempo=e.children.find(o=>o.hoy && o.userData?.lejos && typeof o.pon==='function');
  const lago=e.children.find(o=>o.isReflector && o.material?.uniforms?.uAgua);
  const gotas=new Set();
  for (const i of [0,4]) tiempo?.children[i]?.traverse(o=>gotas.add(o));
  const tipo=m=>m.isMeshLambertMaterial?'Lambert':m.isMeshBasicMaterial?'Basic':m.isShaderMaterial?'Shader':
    m.isPointsMaterial?'Points':m.isSpriteMaterial?'Sprite':'otro';
  function ficha(m,o,g) {
    if (!porMaterial.has(m)) porMaterial.set(m,{m,clase:tipo(m),capas:new Set(),ll:0,tri:0,puntos:0,lineas:0});
    const a=porMaterial.get(m),u=m.uniforms||{};
    if (o===lago) a.capas.add('agua');
    if (o.userData?.suelo) a.capas.add('suelo');
    if (m.transparent) a.capas.add('transparentes');
    if (gotas.has(o)) a.capas.add('lluvia');
    if (u.uNube && g.attributes.en && g.attributes.dato) a.capas.add(m.transparent?'velos':'nubes');
    if (m.transparent && o.isInstancedMesh && (
      (m.isMeshLambertMaterial && m.opacity===.86 && o.mueve) ||
      (u.uNube && o.userData?.pon && m.fragmentShader?.includes('vAlto')))) a.capas.add('humo');
    return a;
  }
  r.renderBufferDirect=function(c,s,g,m,o){
    if (c!==cam) return previa.apply(this,arguments);
    const f=r.info.render, {calls,triangles,points,lines}=f;
    const sale=previa.apply(this,arguments);
    if (f.calls!==calls) {
      const a=ficha(m,o,g);
      a.ll+=f.calls-calls; a.tri+=f.triangles-triangles; a.puntos+=f.points-points; a.lineas+=f.lines-lines;
      vistos.add(o);
    }
    return sale;
  };
  const antes=r.shadowMap.needsUpdate,original=lago?.onBeforeRender;
  try {
    if (lago) lago.onBeforeRender=()=>{};
    r.shadowMap.needsUpdate=false;
    r.info.reset();r.render(e,cam);
  } finally {
    r.renderBufferDirect=previa;
    r.shadowMap.needsUpdate=antes;
    if (lago) lago.onBeforeRender=original;
  }
  const materiales=[...porMaterial.values()].sort((x,y)=>y.tri-x.tri || y.ll-x.ll);
  materiales.forEach((m,i)=>{m.id=i+1;});
  return {lago,tiempo,materiales,porMaterial,objetos:vistos.size};
}
