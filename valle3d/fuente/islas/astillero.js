// Moldes compartidos y lotes indexados. Solo una articulación móvil necesita otra malla.
import * as T from 'three';
import { M, SOGA } from './paleta.js';
import { TAU } from './forma.js';
const Y = new T.Vector3(0, 1, 0);
const cero = [0, 0, 0], uno = [1, 1, 1];
const giro = r => r?.isQuaternion ? r : new T.Quaternion().setFromEuler(new T.Euler(...(r || cero)));
const matriz = (p, r, s = uno) => new T.Matrix4().compose(new T.Vector3(...p), giro(r), new T.Vector3(...s));
const medio = (a, b) => a.map((v, i) => (v + b[i]) * .5);
const paleta = new Map();
function color(c) {
  if (c?.isColor) return c;
  if (!paleta.has(c)) paleta.set(c,new T.Color(c));
  return paleta.get(c);
}
const brillo = (c, k) => k === 1 ? c : color(c).clone().multiplyScalar(k);
export const tonos = (c, k) => brillo(c, k);
export const ambos = [-1, 1];
export const deZ = [Math.PI / 2, 0, 0];
export const deX = [0, 0, Math.PI / 2];

function bloque(w, h, d, r) {
  const g = new T.BoxGeometry(w, h, d, 3, 3, 3);
  const p = g.attributes.position, a = g.attributes.normal, v = new T.Vector3(), f = new T.Vector3();
  const semi = [w/2,h/2,d/2], b = Math.min(r, Math.min(...semi) * .92);
  const escala = (q, s) => Math.sign(q) * (Math.abs(q) > s*.7 ? s : s-b);
  for (let i = 0; i < p.count; i++) {
    v.set(escala(p.getX(i),semi[0]),escala(p.getY(i),semi[1]),escala(p.getZ(i),semi[2]));
    f.copy(v);
    for (let j = 0; j < 3; j++) f.setComponent(j, T.MathUtils.clamp(v.getComponent(j), b-semi[j], semi[j]-b));
    v.sub(f).normalize();
    a.setXYZ(i,v.x,v.y,v.z);
    f.addScaledVector(v,b);
    p.setXYZ(i,f.x,f.y,f.z);
  }
  return g;
}

// Se escribe ya en el formato de la tarjeta. Solo se conserva el tramo usado al cerrar el lote.
function ampliar(a,n,Tipo) {
  if (!Tipo && n<=a.length) return a;
  const b = new (Tipo || a.constructor)(Math.max(96,n,a.length*2));
  b.set(a);
  return b;
}
const color8 = x => Math.min(255,x*255+.5);
// CylinderGeometry repite el centro de cada tapa una vez por triángulo.
// En los moldes con tinta uniforme los radios pueden compartir ese punto.
// Solo se hace al crear el molde. Los dos cantos mantienen sus UV distintas.
function tapas(g) {
  const {position:p,normal:n}=g.attributes, caras=new Map(), orden=new Uint16Array(p.count);
  const datos=Object.values(g.attributes);
  let fin=0;
  for(let i=0;i<p.count;i++) {
    const y=n.getY(i);
    if(Math.abs(y)===1 && p.getX(i)===0 && p.getZ(i)===0) {
      if(caras.has(y)) { orden[i]=caras.get(y); continue; }
      caras.set(y,fin);
    }
    if(i!==fin) for(const a of datos) a.copyAt(fin,a,i);
    orden[i]=fin++;
  }
  for(let i=0;i<g.index.count;i++) g.index.setX(i,orden[g.index.getX(i)]);
  for(const [nombre,a] of Object.entries(g.attributes))
    g.setAttribute(nombre,new T.BufferAttribute(a.array.subarray(0,fin*a.itemSize),a.itemSize));
  return g;
}

class Lote {
  constructor(moldes, detalle) {
    this.moldes = moldes;
    this.detalle = detalle;
    this.marco = new T.Matrix4();
    this.P = new Float32Array();
    this.N = new Int16Array();
    this.C = new Uint8Array();
    this.U = new Float32Array();
    this.F = new Float32Array();
    this.I = new Uint16Array();
    this.vertices = this.indices = 0;
    this.punto = new T.Vector3();
    this.normal = new T.Vector3();
    this.M4 = new T.Matrix4();
    this.M3 = new T.Matrix3();
    this.efecto = 0;
    this.trozos = [[],[],[]];
  }
  molde(k, crear) {
    if (!this.moldes.has(k)) this.moldes.set(k, crear());
    return this.moldes.get(k);
  }
  en(p, r, hacer, s = uno) {
    const antes = this.marco;
    this.marco = antes.clone().multiply(matriz(p,r,s));
    hacer(this);
    this.marco = antes;
  }
  poner(g,p,c,m,r,s = uno, largo, vuelta) {
    const M4 = this.M4.copy(this.marco);
    if (p !== cero || r || s !== uno) M4.multiply(matriz(p,r,s));
    const M3 = this.M3.getNormalMatrix(M4);
    const { position: pos, normal, uv, fibra } = g.attributes;
    const origen = this.vertices, fin = origen+pos.count, nidx = g.index?.count || pos.count;
    if (fin*3>this.P.length) {
      this.P = ampliar(this.P,fin*3);
      this.N = ampliar(this.N,fin*3);
      this.C = ampliar(this.C,fin*3);
      this.U = ampliar(this.U,this.P.length/3*2);
      this.F = ampliar(this.F,fin*3);
    }
    const tipo = fin>=65535 && this.I.BYTES_PER_ELEMENT===2 ? Uint32Array : null;
    this.I = ampliar(this.I,this.indices+nidx,tipo);
    const {P,N,C,U,F,I,punto:v,normal:n} = this;
    const tinta = typeof c === 'function' ? null : color(c);
    let xmin=Infinity,ymin=Infinity,zmin=Infinity,xmax=-Infinity,ymax=-Infinity,zmax=-Infinity;
    const cilindro = g.type==='CylinderGeometry', aro = g.type==='TorusGeometry';
    // La veta y las uniones no vuelven a empezar en el mismo punto de cada caja.
    const { 12:x0, 13:y0, 14:z0 } = M4.elements;
    const tabla = m===M.tablas || m===M.madera;
    const inicio = tabla ? (.87*x0+.37*z0+.53*y0) % 3.36 : 0;
    const canto = tabla ? (.29*x0-.63*y0+.24*z0) % 3.36 : 0;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos,i).applyMatrix4(M4);
      n.fromBufferAttribute(normal,i).applyNormalMatrix(M3);
      const j = (origen+i)*3, k = (origen+i)*2;
      xmin=Math.min(xmin,v.x); xmax=Math.max(xmax,v.x);
      ymin=Math.min(ymin,v.y); ymax=Math.max(ymax,v.y);
      zmin=Math.min(zmin,v.z); zmax=Math.max(zmax,v.z);
      P[j]=v.x; P[j+1]=v.y; P[j+2]=v.z;
      N[j]=n.x*32767; N[j+1]=n.y*32767; N[j+2]=n.z*32767;
      const t = tinta || color(c(i,v,uv));
      C[j]=color8(t.r); C[j+1]=color8(t.g); C[j+2]=color8(t.b);
      const u = uv?.getX(i) || 0, w = uv?.getY(i) || 0;
      if (g === this.cubo) {
        const lado = normal.getX(i)!==0, tapa = normal.getY(i)!==0;
        const a = lado ? s[2] : s[0], b = tapa ? s[2] : s[1];
        const x = (lado ? pos.getZ(i) : pos.getX(i))+.5, y = (tapa ? pos.getZ(i) : pos.getY(i))+.5;
        if (!tapa && s[1]>Math.max(s[0],s[2])) { U[k]=y*b; U[k+1]=x*a; }
        else { U[k]=x*a; U[k+1]=y*b; }
      } else if (cilindro && Math.abs(normal.getY(i))>.999) {
        // Las tapas de las cubas y la plataforma del palo llevan la veta en metros.
        U[k]=pos.getX(i)*s[0]; U[k+1]=pos.getZ(i)*s[2];
      } else if (aro) {
        // En un aro, el primer parámetro camina por la circunferencia mayor.
        U[k]=u*vuelta; U[k+1]=w*largo;
      } else if (largo) { U[k]=w*largo; U[k+1]=u*vuelta; }
      else { U[k]=u; U[k+1]=w; }
      if (tabla) { U[k]+=inicio; U[k+1]+=canto; }
      F[j]=m; F[j+1]=fibra?.getX(i) ?? (this.efecto===4 ? 1 : 0); F[j+2]=fibra?.getY(i) ?? this.efecto;
    }
    // La sombra ligera del Libro. Se conserva la figura entera en el dibujo y el espejo.
    const d2=(xmax-xmin)**2+(ymax-ymin)**2+(zmax-zmin)**2;
    const fino=(g.type==='TorusGeometry' && g.parameters.tube<=.094) ||
      (g.type==='TubeGeometry' && g.parameters.radius<=.094) ||
      (cilindro && s[0]<=.094 && s[2]<=.094);
    const grupo=d2<.4**2 ? 2 : fino || d2<.92**2 ? 1 : 0;
    this.trozos[grupo].push(this.indices,this.indices+nidx);
    const idx = g.index?.array;
    for (let i = 0; i < nidx; i++) I[this.indices++] = origen+(idx ? idx[i] : i);
    this.vertices = fin;
  }
  caja(p, d, c, m = M.madera, r = 0, rot) {
    if (!r) {
      // Los libros, travesaños, bancos y peldaños parten de un único cubo.
      this.cubo ??= this.molde('cubo',() => new T.BoxGeometry());
      return this.poner(this.cubo,p,c,m,rot,d);
    }
    const [w,h,f] = d;
    const g = this.molde('b'+d+':'+r, () => {
      const b = bloque(w,h,f,r), { normal, position, uv } = b.attributes;
      for (let i = 0; i < position.count; i++) {
        const cara = Math.floor(i / (position.count/6));
        const u = cara < 2 ? position.getZ(i) + f/2 : position.getX(i) + w/2;
        const v = cara >= 2 && cara < 4 ? position.getZ(i) + f/2 : position.getY(i) + h/2;
        if (h > Math.max(w,f) && Math.abs(normal.getY(i)) < .8) uv.setXY(i,v,u);
        else uv.setXY(i,u,v);
      }
      return b;
    });
    this.poner(g,p,c,m,rot);
  }
  cilindro(p,r,h,c,m = M.madera,n = 12,rot) {
    const [a,b] = Array.isArray(r) ? r : [r,r], ancho = Math.max(a,b);
    const distinta=typeof c==='function';
    const g = this.molde((distinta?'cv':'c')+[n,a/ancho,b/ancho], () => {
      const molde=new T.CylinderGeometry(b/ancho,a/ancho,1,n);
      return distinta ? molde : tapas(molde);
    });
    this.poner(g,p,c,m,rot,[ancho,h,ancho],h,Math.PI*(a+b));
  }
  palo(a,b,r,c,m = M.madera,n = 7) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a));
    if (v.lengthSq() < .000001) return;
    const h = v.length(), q = new T.Quaternion().setFromUnitVectors(Y,v.normalize());
    this.cilindro(medio(a,b),r,h,c,m,n,q);
  }
  bola(p,s,c,m = M.pintura,n = 8,rot) {
    const d = Array.isArray(s) ? s : [s,s,s];
    const g = this.molde('e'+n, () => new T.SphereGeometry(1,n,Math.max(3,Math.floor(n*.64))));
    this.poner(g,p,c,m,rot,d,Math.PI*d[1],TAU*d[0]);
  }
  aro(p,r,t,c,m = M.laton,rot,n = 18,lados = 5) {
    const g = this.molde('a'+[r,t,n,lados], () => new T.TorusGeometry(r,t,lados,n));
    this.poner(g,p,c,m,rot,uno,TAU*t,TAU*r);
  }
  curva(p,r,c = SOGA,m = M.cuerda,n = 5,pasos = p.length*2) {
    if (p.length === 2) return this.palo(...p,r,c,m,n);
    const camino = new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q)));
    camino.arcLengthDivisions = pasos * 2;
    const g = new T.TubeGeometry(camino,pasos,r,n);
    const uv = g.attributes.uv, largo = camino.getLength();
    for (let i = 0; i < uv.count; i++) uv.setXY(i,uv.getX(i)*largo,uv.getY(i)*TAU*r);
    this.poner(g,cero,c,m);
  }
  // Cada punto devuelve x, y, z, u, v, flexión y tipo de movimiento.
  paño(nx,ny,punto,c,m,plano = false) {
    const total = (nx+1)*(ny+1);
    const g = new T.BufferGeometry(), P = new Float32Array(3*total), U = new Float32Array(2*total);
    const F = new Float32Array(2*total), I = new Uint16Array(nx*ny*6);
    // Las hamacas y los frontones terminan en punta. En el extremo basta un triángulo.
    const junta = (a,b) => P[a*3]===P[b*3] && P[a*3+1]===P[b*3+1] && P[a*3+2]===P[b*3+2];
    let t = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const u = i/nx, v = j/ny, d = j*(nx+1)+i;
      const [x,y,z,a = u,b = v,f = this.efecto === 4 ? 1 : 0,k = this.efecto] = punto(u,v,i,j);
      P[d*3]=x; P[d*3+1]=y; P[d*3+2]=z;
      U[d*2]=a; U[d*2+1]=b; F[d*2]=f; F[d*2+1]=k;
      if (i && j) {
        if (i<nx || !junta(d-nx-1,d)) {
          I[t++]=d-nx-2; I[t++]=d-nx-1; I[t++]=d;
        }
        if (i>1 || !junta(d-nx-2,d-1)) {
          I[t++]=d-nx-2; I[t++]=d; I[t++]=d-1;
        }
      }
    }
    g.setAttribute('position',new T.BufferAttribute(P,3));
    g.setAttribute('uv',new T.BufferAttribute(U,2));
    g.setAttribute('fibra',new T.BufferAttribute(F,2));
    g.setIndex(new T.BufferAttribute(I.subarray(0,t),1));
    const b = plano ? g.toNonIndexed() : g;
    b.computeVertexNormals();
    this.poner(b,cero,c,m);
  }
  // Una sección tallada en profundidad, con el bisel real en las piezas de primer plano.
  talla(p,puntos,f,c,m = M.pintura,rot,r = .035) {
    const perfil = new T.Shape(puntos.map(a => new T.Vector2(...a)));
    perfil.closePath();
    const g = new T.ExtrudeGeometry(perfil, { depth:f, bevelEnabled:!!r, bevelThickness:r, bevelSize:r, bevelSegments:1 });
    g.translate(0,0,-f/2);
    this.poner(g,p,c,m,rot);
  }
  cerrar(material,nombre) {
    const g = new T.BufferGeometry();
    const atributo = (k,a,n,normalizar=false) => g.setAttribute(k,new T.BufferAttribute(a.slice(0,this.vertices*n),n,normalizar));
    atributo('position',this.P,3);
    atributo('normal',this.N,3,true);
    atributo('color',this.C,3,true);
    atributo('uv',this.U,2);
    // En las piezas rígidas suelen bastar tres enteros pequeños. Las
    // telas se reúnen más tarde y las losas aún reciben distancias reales.
    const datos=this.F.subarray(0,this.vertices*3);
    if(nombre!=='telas' && nombre!=='sendero de losas' &&
        datos.every(x=>x>=-128 && x<=127 && Number.isInteger(x)))
      g.setAttribute('fibra',new T.BufferAttribute(new Int8Array(datos),3));
    else atributo('fibra',datos,3);
    const orden = new this.I.constructor(this.indices);
    let v=0;
    for (const [k,trozos] of this.trozos.entries()) {
      for(let i=0;i<trozos.length;i+=2) {
        const a=trozos[i], b=trozos[i+1];
        orden.set(this.I.subarray(a,b),v);
        v+=b-a;
      }
      if(k===0 && v && v<this.indices) g.userData.grandes=v;
      if(k===1 && v>g.userData.grandes) g.userData.cerca=v;
    }
    g.setIndex(new T.BufferAttribute(orden,1));
    g.computeBoundingSphere();
    g.boundingSphere.radius += 1.6;
    const malla = new T.Mesh(g,material);
    malla.name = nombre;
    malla.receiveShadow = true;
    if (g.userData.cerca) sombraDeCerca(malla,g);
    return malla;
  }
}

// La portada recibe la sombra de las siluetas. Al acercarse aparecen también
// los cabos, los herrajes y las piezas de 40 a 92 cm. Se usa el mismo índice
// que en el dibujo, con dos cortes y la misma selección de detalle del Libro.
function sombraDeCerca(malla,entera) {
  let cerca;
  const alcanza=cam=>cam.position.distanceTo(entera.boundingSphere.center)-
    entera.boundingSphere.radius<(cerca?42:35);
  malla.onBeforeShadow=(_r,_o,cam,_sol,g)=>{
    if (!g.userData.grandes) return;
    cerca=alcanza(cam);
    g.setDrawRange(0,cerca && g.userData.cerca || g.userData.grandes);
  };
  malla.onAfterShadow=(_r,_o,_cam,_sol,g)=>{if(g.userData.grandes)g.setDrawRange(0,Infinity);};
  malla.onBeforeRender=(_r,_escena,cam)=>{
    if (cerca===undefined || !cam.layers.isEnabled(1) || alcanza(cam)===cerca) return;
    // Si la sombra estaba guardada, esta transición invalida su entrada una vez.
    cerca=undefined;
    entera.index.needsUpdate=true;
  };
}

// En el mapa, una sola malla lleva los accesorios móviles del barco. Cada vértice
// sigue al mismo pivote que en el modelo de inspección. Los soportes de los osos
// son hijos del pivote en ambos casos, también las alas de la gaviota.
function articulaciones(lote,material,huesos,desde) {
  const {geometry:g}=lote.cerrar(material,'');
  const indices=new Uint8Array(lote.vertices*4), pesos=new Uint8Array(indices.length);
  for(let i=0;i<huesos.length;i++) {
    const fin=desde[i+1]??lote.vertices;
    for(let j=desde[i];j<fin;j++){indices[j*4]=i;pesos[j*4]=255;}
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(pesos,4,true));
  const pieza=new T.SkinnedMesh(g,material);
  pieza.name='aparejos móviles';
  pieza.receiveShadow=true;
  pieza.bind(new T.Skeleton(huesos,huesos.map(()=>new T.Matrix4())),new T.Matrix4());
  // Las gaviotas recorren también los prados y la costa más allá del casco.
  pieza.boundingSphere=new T.Sphere(new T.Vector3(29,32,12),72);
  // Sus posiciones locales se solapan antes de aplicar cada hueso. El simplificador
  // de figuras estáticas vería las ollas, las alas y el timón en el mismo punto.
  pieza.userData.entera=true;
  return pieza;
}

export function astillero(material, detalle, compacto=false) {
  const grupo = new T.Group(), moldes = new Map(), movimientos = [], pivotes = new Map();
  const telas = new Lote(moldes,detalle);
  const zonas = new Map(), huesos = [], desde = [];
  let parte, moviles;
  function zona(nombre) { if (compacto) parte=nombre; }
  function pieza(nombre, armar, centro = cero, mover, sombra = !mover) {
    if (parte && !mover && centro===cero && sombra && nombre!=='matas') {
      if (!zonas.has(parte)) zonas.set(parte,new Lote(moldes,detalle));
      const m=zonas.get(parte);
      m.efecto=0;
      armar(m);
      return;
    }
    let pieza;
    if (compacto && mover && !sombra) {
      moviles??=new Lote(moldes,detalle);
      moviles.efecto=0;
      desde.push(moviles.vertices);
      armar(moviles);
      pieza=new T.Bone();
      pieza.name=nombre;
      huesos.push(pieza);
    } else {
      const m = new Lote(moldes,detalle);
      armar(m);
      pieza = m.cerrar(material,nombre);
    }
    pieza.castShadow = sombra;
    pieza.position.set(...centro);
    grupo.add(pieza);
    if (mover) movimientos.push((t,estado) => mover(pieza,t,estado));
    pivotes.set(nombre,pieza);
    return pieza;
  }
  function terminar() {
    for(const [nombre,m] of zonas) {
      const pieza=m.cerrar(material,nombre);
      pieza.castShadow=true;
      grupo.add(pieza);
    }
    zonas.clear();
    if(moviles) grupo.add(articulaciones(moviles,material,huesos,desde));
    if (telas.vertices) grupo.add(telas.cerrar(material,'telas'));
    moldes.clear();
    return (t,estado) => {
      for (const mover of movimientos) mover(t,estado);
    };
  }
  return { grupo,pieza,telas,pivotes,terminar,detalle,zona };
}
