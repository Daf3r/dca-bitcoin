// Pruebas en la misma cámara inmóvil, después de pintura(). No se cambia el tiempo ni se sustituyen texturas.
export function contrastes(clima) {
  const {r,e,cam,anulables,T,error,dibuja,lienzo}=sala;
  const resultados=[];
  const compara=(a,b)=>{
    let n=0;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;
    return n;
  };
  const fija=()=>{dibuja(false,false);const pixels=lienzo();error();return pixels;};
  const series=()=>r.renderLists.get(e,0).opaque;
  const cambios=()=>{
    let cambios=0,prev;
    for(const q of series()) {
      if(prev!==q.material)cambios++;
      prev=q.material;
    }
    return cambios;
  };
  const detalle=()=>({ll:r.info.render.calls,tri:r.info.render.triangles,cambiosMaterial:cambios()});
  const base=fija(),a=detalle();
  const mide=(nombre,opciones={})=>{
    const b=fija();
    resultados.push({nombre,...detalle(),distintos:compara(base,b),...opciones});
  };
  // Aislar motivos de empate de profundidad. Solo bloques de Lambert opacos consecutivos y del mismo orden.
  const lista=series().slice(),orden=new Map();
  const apta=q=>q.material.isMeshLambertMaterial && q.material.depthWrite && q.material.depthTest &&
    q.material.colorWrite && !q.material.polygonOffset && !q.material.stencilWrite;
  let movidas=0;
  for(let i=0;i<lista.length;) {
    const q=lista[i];
    let j=i+1;
    if(apta(q))while(j<lista.length && apta(lista[j]) && lista[j].groupOrder===q.groupOrder &&
      lista[j].renderOrder===q.renderOrder)j++;
    const trozo=lista.slice(i,j).sort((x,y)=>x.z-y.z);
    for(const [k,f] of trozo.entries()) {
      orden.set(f,i+k);
      if(f!==lista[i+k])movidas++;
    }
    i=j;
  }
  const sumas=q=>q.registros.filter(s=>s.paso==='principal' && s.clase==='Lambert').reduce((n,x)=>n+x.cambios,0);
  if(movidas) {
    try {
      r.setOpaqueSort((x,y)=>{
        if(!orden.has(x) || !orden.has(y))throw Error('Cambió la lista de objetos opacos');
        return orden.get(x)-orden.get(y);
      });
      const p=pintura(clima,true);
      mide('mate de cerca a lejos',{movidas,cambiosMate:sumas(p)});
    } finally {r.setOpaqueSort(null);}
  }
  for(const minimo of [4096,128]) {
    try {
      const q=window.huecos894={minimo,evaluados:0,fuera:0,omitidos:0,cortes:0};
      mide('bloque interior fuera de pantalla',{recuento:q});
    } finally {delete window.huecos894;}
  }
  // Cota de una imagen. Nunca generalizar la máscara a la siguiente ni a otra vista.
  const transparentes=[...anulables],cero=transparentes.filter(([,a])=>!a.cambios);
  const sinColor=new Set(cero.map(([o])=>o)), real=r.renderBufferDirect;
  try {
    r.renderBufferDirect=function(c,s,g,m,o) {
      if(c===cam && !r.getRenderTarget() && sinColor.has(o))return;
      return real.apply(this,arguments);
    };
    mide('transparencias sin cambio de color',{omitidas:cero.map(([,q])=>q)});
  } finally {r.renderBufferDirect=real;}
  const dobles=new Set(transparentes.map(([o])=>o.material).filter(m=>m.side===T.DoubleSide && !m.forceSinglePass));
  if(dobles.size){
    try{
      for(const m of dobles)m.forceSinglePass=true;
      mide('transparencias a dos caras en una pasada',{materiales:dobles.size});
    } finally {for(const m of dobles)m.forceSinglePass=false;}
  }
  const vuelta=fija();
  return {fase:'contrastes',clima,a,resultados,control:compara(base,vuelta),vuelta:detalle(),
    dobles:dobles.size,transparentes:transparentes.length};
}
