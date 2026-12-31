import * as T from 'three';
import { TAU, borde, radio, suelo, distanciaALaSenda, fondo, libre, semilla, mezcla, paso } from './forma.js';
import { M, ROBLE, MUSGO } from './paleta.js';
import { tonos } from './astillero.js';

export function cristal(m, p, r, h, inclinar = [0,0,0], c = '#56c6e2') {
  m.en(p,inclinar,() => {
    for (let i = 0; i < 6; i++) {
      const a = i*TAU/6, b = (i+1)*TAU/6;
      const tinte = tonos(c,[1,.88,1.2,.74,1.13,.94][i]);
      m.paño(2,2,(u,v) => {
        const k = r*(v === 0 ? .78 : v === .5 ? 1 : .012);
        return [mezcla(Math.cos(a),Math.cos(b),u)*k,-h*(v === .5 ? .66 : v),
          mezcla(Math.sin(a),Math.sin(b),u)*k,u,v];
      }, (j,v,uv) => tonos(tinte, .68+.51*uv.getY(j)+.15*Math.abs(uv.getX(j)-.5)), M.cristal);
    }
  });
}
function racimo(m,x,z,n,r,h,az) {
  const y = fondo(x,z)+1.68;
  cristal(m,[x,y,z],r,h,[.06,.1,.03]);
  for (let i = 1; i < n; i++) {
    const a = TAU*(i-1)/(n-1)+az()*.31, s = Math.sin(a), c = Math.cos(a);
    const u = x+c*r*1.12, v = z+s*r*1.09, k = .36+az()*.36;
    cristal(m,[u,Math.max(fondo(u,v)+.85,y+.33*r),v],r*(.46+az()*.3),h*(.55+az()*.28),
      [-s*k,a*.07,c*k],['#71d5e1','#8b9bf2','#bc92e5'][i%3]);
  }
}
function raices(m,az) {
  for (let i = 0; i < 12; i++) {
    const a = (i+.23)*TAU/12;
    const [x,z] = borde(a,.95), y = suelo(...borde(a,1))-.35, h = 1.584 + az()*2.69;
    const [u,v] = borde(a,1.019), lado = Math.cos(a), frente = Math.sin(a);
    const p = [u+.22*lado,y-1.52,v+.25*frente], q = [u-.27*frente,y-2.29,v+.36*lado];
    m.curva([[x,y-.24,z],[u,y-.586,v],p,q],.155,ROBLE,M.madera,6,9);
    for (let j = 0; j < 3; j++) {
      const d = az()-.5, l = h*(.52+.5*az());
      const raiz = j ? p : q;
      const mitad = [u+frente*d*.63+lado*.13,y-1.961-l*.29,v+lado*d*.51+frente*.25];
      const punta = [mitad[0]+d*.42,y-2.15-l,mitad[2]+d*.36];
      m.palo(raiz,mitad,[.093,.066],ROBLE,M.madera,5);
      m.palo(mitad,punta,[.066,.018],ROBLE,M.madera,5);
      m.palo(mitad,[punta[0]-d*1.29,punta[1]+l*.3,punta[2]+.162],[.044,.009],ROBLE,M.madera,4);
    }
  }
}
// Una ceja discontinua de musgo y lajas ancla las raíces al borde de tierra.
function cornisa(m,az) {
  const roca = ['#ffeada','#d8a98c','#eed1b5','#eac299'];
  for (let i = 0; i < 134; i++) {
    const a = i*TAU/134+.014*az(), [x,z] = borde(a,.987+az()*.012);
    const y = suelo(x,z), b = fondo(x,z), f = [Math.sin(a),Math.cos(a)];
    if (z>4 && (Math.abs(x-40.5)<1.52 || Math.abs(x-29.4)<3.2)) continue;
    if (az()<.58) {
      const alto = .32+.47*az(), ancho = .82+az()*1.83;
      const c = roca[Math.floor(az()*roca.length)];
      m.bola([x,b+.318,z],[ancho,alto,.41+az()*.38],c,M.roca,6,[az()*.144,Math.PI*.5-a,.237*(az()-.5)]);
    }
    if (Math.sin(a*8)+.69*Math.sin(a*17)+az() < .366) continue;
    for (let k = 0; k < 3; k++) {
      const w = .36+.435*az();
      m.bola([x+(k-1)*f[0]*.528,y-.214-az()*.48,z-(k-1)*f[1]*.41],
        [w,.29+az()*.329,w*.82],tonos(MUSGO,.716+.675*az()),M.hoja,6);
    }
    const alto = .58+az()*1.46;
    m.paño(3,3,(u,v) => {
      const d = (u-.5)*.691*(1-.881*v), q = .425*Math.min(1,v*3);
      return [x+d*f[0]+q*f[1],y-.37-v*alto,z-d*f[1]+q*f[0],u,v,.19*v,3];
    },'#669851',M.hoja);
  }
}
function arboleda(m,az) {
  for (const [x,z,s,c] of [[5,-10,.79,'#71c99f'],[7,-16,.86,'#b08bdc'],[19,-6,.75,'#5cb79c'],
    [16.05,-12.2,.64,'#6cc0a4'],[26,-19,.61,'#f09cbc'],[33,-21,.89,'#7cc79a'],
    [44,-17,.88,'#b08bdc'],[50,-16,.72,'#5cb79c'],[52,-14,.72,'#f09cbc']]) {
    if (radio(x,z)>.94 || !libre(x,z,.702)) continue;
    const y = suelo(x,z);
    m.palo([x,y-.38,z],[x,y+2*s,z],[.23*s,.11*s],ROBLE);
    for (const [a,b,d,r] of [[0,2.4,0,1.12],[.75,1.92,.15,.74],[-.64,2.13,.35,.79],[.18,2,-.59,.82]]) {
      m.bola([x+a*s,y+b*s,z+d*s],[r*s,r*1.08*s,r*s],tonos(c,.8+.3*az()),M.hoja,8);
    }
  }
}
// Las flores se agrupan junto a la tierra pisada. Cada grupo queda a un lado del paso.
function orillas(m,az) {
  const tintes = ['#d6b5f2','#ffdf8e','#ffc6d8','#a5e0b4'];
  for (let i = 0; i < (m.detalle ? 410 : 221); i++) {
    const [x,z] = borde(az()*TAU,.31+.648*az()), d = distanciaALaSenda(x,z);
    if (d>3.48 || !libre(x,z,.408,d)) continue;
    const y = suelo(x,z), r = .127+.189*az();
    if (i%4===1 || d<2.15) {
      m.bola([x,y-.052,z],[r,.751*r,r*1.372],i%2 ? '#d3c397' : '#97a18a',M.losa,6,[az()*.7,az()*TAU,0]);
      m.bola([x+r,y-.081,z-r],[r*.76,r*.51,r*.87],'#c79270',M.losa,5);
      continue;
    }
    const color = tintes[Math.floor(az()*4)];
    for (let j = 0; j < 3; j++) {
      const u = x+Math.cos(j*TAU/3)*.221, v = z+Math.sin(j*TAU/3)*.211;
      const h = y+.243+.247*az(), b = .112+az()*.09;
      m.palo([u,Math.min(y-.251,suelo(u,v)-.149),v],[u+.037,h,v],[.035,.022],MUSGO,M.hoja,4);
      m.paño(15,1,(a,q) => {
        const k = a*TAU, s = b*(.15+.84*q)*(.916+.364*Math.cos(5*k)), z1 = Math.sin(k)*s;
        return [u+.037+s*Math.cos(k),h+.049*q-.486*z1,v+.889*z1,a,q];
      },color,M.hoja);
      m.bola([u+.037,h+.013,v+.013],b*.44,'#f7c65b',M.hoja,5);
    }
  }
}
function matas(t,az) {
  const matrices = [];
  for (let i = 0; i < (t.detalle ? 1130 : 630); i++) {
    const [x,z] = borde(az()*TAU,.34+.64*az());
    const d = distanciaALaSenda(x,z);
    if (!libre(x,z,.082,d) || (radio(x,z)<.79 && d>2.646)) continue;
    const s = [.71,1.064,1.429][i%3];
    const rotacion = new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),az()*TAU);
    matrices.push(new T.Matrix4().compose(new T.Vector3(x,suelo(x,z)-.13,z),rotacion,new T.Vector3(s,s,s)));
  }
  const base = t.pieza('matas', m => {
    for (let i = 0; i < 7; i++) {
      const a = i*TAU/7, h = .3+.19*az();
      m.paño(1,2,(u,v) => {
        const d = (u-.5)*(.014+.12*(1-v)), w = .06+.22*v*v;
        return [Math.cos(a)*w-Math.sin(a)*d,h*v,Math.sin(a)*w+Math.cos(a)*d,u,v,.15*v,3];
      }, (j,v,uv) => tonos('#9fcf64',.42+.75*uv.getY(j)), M.hoja);
    }
  });
  const lote = new T.InstancedMesh(base.geometry,base.material,matrices.length);
  matrices.forEach((m,i) => lote.setMatrixAt(i,m));
  lote.name = base.name;
  t.grupo.remove(base);
  t.grupo.add(lote);
}
export function monte(t) {
  const az = semilla(83), n = t.detalle ? 100 : 82, k = t.detalle ? 30 : 26;
  t.pieza('cubierta de grama',m => {
    const hierba = new T.Color('#8dbb59'), tierra = new T.Color('#d9a883');
    const colores = [];
    const pintar = (v,sombra) => colores.push(tierra.clone().lerp(hierba,v).multiplyScalar(sombra));
    m.paño(n,k,(u,v) => {
      const r = .002+.998*v, [x,z] = borde(TAU*u,r);
      return [x,suelo(x,z,r,pintar),z,x,z];
    }, i => colores[i], M.grama);
    m.bola([31,46.78,-9],[.34,.25,.34],'#96c75f',M.grama);
  });
  t.pieza('estratos de la quilla',m => {
    m.paño(n,3,(u,v) => {
      const [x,z] = borde(TAU*u), [a,b] = borde(TAU*u,1+.008*Math.sin(Math.PI*v));
      return [a,mezcla(suelo(x,z),fondo(x,z),v),b,u*138,v*1.65];
    },'#ffffff',M.roca);
    // Las aristas de la quilla varían por estrato y cada vértice se talla una sola vez.
    m.paño(n,t.detalle ? 24 : 20,(u,v) => {
      const [x,z] = borde(TAU*u,1-.999*v);
      const k = paso(0,.109,v)*paso(1,.821,v);
      const y = fondo(x,z,.999*v);
      const erosion = .353*Math.sin(x*1.216-z*.824)+.221*Math.cos(z*1.717);
      const junta = Math.sin((y+x*.07)*3.246);
      const x1 = x+k*.202*Math.sin(z*1.17+y*.31);
      const z1 = z+k*.177*Math.cos(x*.945-y*.623);
      return [x1,y+k*(erosion+.224*junta+.305*Math.sin(x*.67+z*.314)),z1,x,z];
    },'#ffffff',M.roca);
    m.bola([31,fondo(31,-9),-9],.15,'#ffffff',M.roca);
    raices(m,az);
    cornisa(m,semilla(149));
    for (const a of [[27.6,-9.6,9,1.35,5.024],[47,-7.4,6,.95,5.2],[18.4,-10.6,6,.9,4.4]]) racimo(m,...a,az);
  });
  t.pieza('árboles de cubierta',m => {
    arboleda(m,az);
    orillas(m,semilla(254));
  });
  matas(t,az);
}
