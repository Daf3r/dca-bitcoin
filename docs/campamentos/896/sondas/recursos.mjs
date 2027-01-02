// Contabilidad local para Chromium con WebGL 2. Inyectar con addInitScript antes que Three.
// Sin identificación del dispositivo ni retención de objetos GL. Los bytes son lógicos.
export function recursos() {
  const contextos = new WeakMap(), GL = WebGL2RenderingContext, p = GL.prototype;
  const clases = ['Buffer','Texture','Renderbuffer','Framebuffer','VertexArray','Program','Shader'];
  function instala(gl) {
    const datos = new WeakMap(), altas = {}, bajas = {}, pendientes = new Map();
    const destino=window.destinoGL896;
    const ligas = new Map(), elementos = new WeakMap(), porUnidad = new Map();
    let unidad = gl.TEXTURE0, vao = gl, serie = 0;
    const toca = (tipo,obj) => {
      if (!obj) return;
      const id = ++serie;
      const q = {id,tipo,bytes:0,ref:new WeakRef(obj)};
      destino?.alta(q,obj);
      datos.set(obj,q);
      pendientes.set(id,q);
      altas[tipo] = (altas[tipo] || 0)+1;
    };
    const quita = obj => {
      const q = datos.get(obj);
      if (q && pendientes.delete(q.id)) {
        bajas[q.tipo] = (bajas[q.tipo] || 0)+1;
        if(q.tipo==='Buffer'){
          window.luces896?.borra(q);
          window.cuerdas896?.borra(q);
        }
      }
    };
    const bpp = new Map();
    for (const [k,n] of Object.entries({
      R8:1,RGBA:4,RGB:3,RGBA8:4,SRGB8_ALPHA8:4,SRGB8:3,RGB8:3,RG8:2,
      RED:1,RG:2,ALPHA:1,R16F:2,RG16F:4,RGB16F:6,RGBA16F:8,R32F:4,RG32F:8,RGB32F:12,RGBA32F:16,
      DEPTH_COMPONENT16:2,DEPTH_COMPONENT24:3,DEPTH_COMPONENT32F:4,DEPTH24_STENCIL8:4,DEPTH32F_STENCIL8:8
    })) if (gl[k]!==undefined) bpp.set(gl[k],n);
    const funciones = {};
    for (const tipo of clases) {
      funciones['create'+tipo] = (a,obj) => toca(tipo,obj);
      funciones['delete'+tipo] = ([obj]) => quita(obj);
    }
    funciones.bindVertexArray = ([v]) => { vao=v || gl; };
    funciones.bindBuffer = ([target,obj]) => {
      const ref = obj && datos.get(obj);
      if (target===gl.ELEMENT_ARRAY_BUFFER) elementos.set(vao,ref);
      else ligas.set(target,ref);
    };
    funciones.bufferData = ([target,src,_,desde=0,largo=0]) => {
      const q = target===gl.ELEMENT_ARRAY_BUFFER ? elementos.get(vao) : ligas.get(target);
      if (!q) return;
      destino?.datos(q,src);
      const paso = src?.BYTES_PER_ELEMENT || 1;
      q.bytes = typeof src==='number' ? src : largo ? largo*paso : (src?.byteLength || 0)-desde*paso;
    };
    funciones.activeTexture = ([u]) => { unidad=u; };
    funciones.bindTexture = ([t,obj]) => {
      if (!porUnidad.has(unidad)) porUnidad.set(unidad,new Map());
      porUnidad.get(unidad).set(t,obj && datos.get(obj));
    };
    function almacenamiento(t,n,f,w,h,d=1) {
      const q=porUnidad.get(unidad)?.get(t);
      if (!q) return;
      q.formato=f;
      q.bytes=0;
      const caras=t===gl.TEXTURE_CUBE_MAP?6:1;
      for (let i=0;i<n;i++) {
        q.bytes += w*h*d*caras*(bpp.get(f)||0);
        w=Math.max(1,w>>1); h=Math.max(1,h>>1);
        if (t===gl.TEXTURE_3D) d=Math.max(1,d>>1);
      }
    }
    funciones.texStorage2D = funciones.texStorage3D = a=>almacenamiento(...a);
    funciones.texImage2D = a=>{
      const [t,i,f,w,h,img]=a;
      if (i) return;
      const dest=t>=gl.TEXTURE_CUBE_MAP_POSITIVE_X && t<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z ? gl.TEXTURE_CUBE_MAP:t;
      if (a.length>=9) almacenamiento(dest,1,f,w,h);
      else if (img) almacenamiento(dest,1,f,img.width,img.height);
    };
    funciones.texImage3D = ([t,i,f,w,h,d])=>{ if (!i) almacenamiento(t,1,f,w,h,d); };
    funciones.bindRenderbuffer = ([t,obj])=>ligas.set(t,obj && datos.get(obj));
    function reserva(t,n,f,w,h) {
      const q=ligas.get(t);
      if (q) { q.formato=f; q.bytes=w*h*Math.max(n,1)*(bpp.get(f)||0); }
    }
    funciones.renderbufferStorage = ([t,f,w,h])=>reserva(t,1,f,w,h);
    funciones.renderbufferStorageMultisample = a=>reserva(...a);
    // Un recurso inaccesible desde JS no demuestra que el controlador ya liberó la memoria.
    function corte() {
      const vivos={}, bytes={}, formatos={}, sinRef={}, salidas=destino?[]:null;
      for (const [k,q] of pendientes) {
        if (!q.ref.deref()) { if(salidas)salidas.push(destino.salida(q)); pendientes.delete(k); sinRef[q.tipo]=(sinRef[q.tipo]||0)+1; continue; }
        vivos[q.tipo]=(vivos[q.tipo]||0)+1;
        bytes[q.tipo]=(bytes[q.tipo]||0)+q.bytes;
        if (q.formato && !bpp.has(q.formato)) formatos[q.formato]=(formatos[q.formato]||0)+1;
      }
      return {vivos,bytes,altas:{...altas},bajas:{...bajas},sinRef,formatos,...(salidas?{salidas}:{})};
    }
    const cuenta={funciones,corte};
    contextos.set(gl,cuenta);
    return cuenta;
  }
  // El contexto se conoce desde la primera reserva, incluso antes del evento de Three.
  for (const nombre of [...clases.flatMap(k=>['create'+k,'delete'+k]),'bindVertexArray','bindBuffer','bufferData',
    'activeTexture','bindTexture','texStorage2D','texStorage3D','texImage2D','texImage3D',
    'bindRenderbuffer','renderbufferStorage','renderbufferStorageMultisample']) {
    const original=p[nombre];
    p[nombre]=function(...args) {
      const valor=original.apply(this,args);
      (contextos.get(this)??instala(this)).funciones[nombre](args,valor);
      return valor;
    };
  }
  window.corteGL = gl => contextos.get(gl)?.corte();
}
