// Invasivo y fuera del cronómetro. Cuenta el color que cambió después de cada envío.
// El atlas de profundidad solo se mide por su superficie reservada, sin fingir que se leyó.
export function pintura(clima,soloPrincipal=false) {
  const {r,e,cam,v,gl,lago,sol,canvas,luz,dibuja,error}=sala;
  if(!soloPrincipal) {
    luz(clima);
    sala.censo=censo(r,e,cam);
  }
  const {porMaterial}=sala.censo;
  const anulables=new Map();
  const normal=r.renderBufferDirect,activos=new Map(), registros=[], camaras=new Set();
  const espejo=lago?.getRenderTarget(),sombra=sol.shadow.map;
  function mira(paso,an,al) {
    const tipo=paso==='principal'?gl.UNSIGNED_BYTE:gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE);
    const formato=paso==='principal'?gl.RGBA:gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT);
    if (formato!==gl.RGBA || ![gl.UNSIGNED_BYTE,gl.FLOAT,gl.HALF_FLOAT].includes(tipo))
      throw Error('Se necesita una lectura RGBA compatible');
    const Datos=tipo===gl.UNSIGNED_BYTE?Uint8Array:tipo===gl.FLOAT?Float32Array:Uint16Array;
    const n=an*al, palabras=Datos.BYTES_PER_ELEMENT;
    const nuevo=()=>{
      const original=new Datos(n*4);
      return {original,enteros:new Uint32Array(original.buffer)};
    };
    const lee=b=>{
      gl.readPixels(0,0,an,al,formato,tipo,b.original);
      error();
    };
    let antes=nuevo(),ahora=nuevo();
    const cuenta=new Uint16Array(n);
    lee(antes);
    const tras=()=>{
      lee(ahora);
      const a=antes.enteros,b=ahora.enteros;
      let cambios=0;
      for (let i=0,j=0;i<n;i++,j+=palabras) {
        for (let k=0;k<palabras;k++) if(a[j+k]!==b[j+k]){
          cuenta[i]++; cambios++; break;
        }
      }
      [antes,ahora]=[ahora,antes];
      return cambios;
    };
    const resumen=()=>{
      const histograma={};
      let suma=0;
      for(const c of cuenta) {histograma[c]=(histograma[c]||0)+1;suma+=c;}
      return {paso,an,al,tipo,unicos:n-(histograma[0]||0),cambios:suma,histograma};
    };
    return {tras,resumen};
  }
  r.renderBufferDirect=function(c,s,g,m,o) {
    const destino=r.getRenderTarget(),f=r.info.render;
    const paso=destino===sombra?'sombra':destino===espejo && espejo?'reflejo':
      !destino && c===cam?'principal':'otro';
    const contar=paso==='principal' || paso==='reflejo';
    if (contar && !activos.has(paso)) activos.set(paso,mira(paso,destino?.width||canvas.width,destino?.height||canvas.height));
    const {calls,triangles,points,lines}=f, sale=normal.apply(this,arguments);
    if (f.calls>calls) {
      camaras.add(c);
      const a=porMaterial.get(m);
      const reg={paso,ll:f.calls-calls,tri:f.triangles-triangles,puntos:f.points-points,lineas:f.lines-lines,
        clase:a?.clase || m.type,id:a?.id || null,capas:[...a?.capas||[]],vuelta:m.side};
      if (contar) reg.cambios=activos.get(paso).tras();
      if (paso==='principal' && o.material===m && m.transparent && !m.depthWrite && !m.stencilWrite) {
        const prev=anulables.get(o) || {cambios:0,ll:0,tri:0,id:a?.id,clase:reg.clase,capas:reg.capas};
        prev.cambios+=reg.cambios;prev.ll+=reg.ll;prev.tri+=reg.tri;
        anulables.set(o,prev);
      }
      registros.push(reg);
    }
    return sale;
  };
  try {dibuja(!soloPrincipal,!soloPrincipal);} finally {r.renderBufferDirect=normal;}
  if (!soloPrincipal) sala.anulables=anulables;
  error();
  const superficie=[...activos.values()].map(q=>q.resumen());
  const totales={};
  for(const q of registros) {
    const f=totales[q.paso]??={ll:0,tri:0,puntos:0,lineas:0};
    for(const k in f) f[k]+=q[k];
  }
  return {fase:'color',clima,superficie,camaras:camaras.size,totales,registros,info:v.info,gl:corteGL(gl)};
}
