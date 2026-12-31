import { M, ROBLE, NOGAL, MIEL, BRONCE, TURQ, CREMA, LILA, SOL, ROSA, MAR } from './paleta.js';
import { TAU, PISOS, semilla } from './forma.js';
import { deZ, tonos } from './astillero.js';
import { tarima, escala } from './enseres-barco.js';

function medioBarril(m,x,y,z) {
  m.cilindro([x,y+.345,z],[.528,.65],.69,NOGAL,M.tablas,14);
  m.cilindro([x,y+.712,z],.62,.062,'#55372a',M.losa,14);
  m.aro([x,y+.681,z],.641,.051,BRONCE,M.laton,deZ,14,4);
  m.aro([x,y+.156,z],.558,.053,BRONCE,M.laton,deZ,14,4);
}
// Hojas dobladas por el nervio central, más claras en la punta.
function hoja(m,[x,y,z],a,l,c) {
  const u = Math.sin(a), v = Math.cos(a);
  m.paño(2,3,(q,t) => {
    const d = (q-.5)*(.033+.63*Math.sin(t*Math.PI));
    const h = t*.53+.153*Math.sin(t*3.71)-.393*Math.abs(d);
    return [x+l*(u*t+v*d),y+l*h,z+l*(v*t-u*d),q,t];
  },(i,p,uv) => tonos(c,.76+uv.getY(i)*.45),M.hoja);
}
function mandarina(m,x,y,z,s,az) {
  medioBarril(m,x,y,z);
  m.palo([x,y+.697,z],[x,y+2.41*s,z],[.145,.083],ROBLE);
  for (let i = 0; i < 3; i++) {
    const a = i*TAU/3;
    m.palo([x,y+1.46*s,z],[x+.47*Math.cos(a),y+2.31*s,z+.47*Math.sin(a)],.068,NOGAL);
  }
  m.efecto = 4;
  const copa = [[0,2.81,0,.839],[-.49,2.41,.103,.584],[.453,2.383,.1,.62],[0,2.517,-.372,.68]];
  for (const [u,v,w,r] of copa) {
    m.bola([x+s*u,y+s*v,z+s*w],s*r,tonos('#61af65',.84+.29*az()),M.hoja,8);
  }
  for (let i = 0; i < 11; i++) {
    const a = TAU*i/11, cx = Math.cos(a), cz = Math.sin(a);
    let d = .817+.163*az();
    const alto = 2.135+az()*.74;
    // Se deja la fruta por fuera de la última rama que cruza su dirección radial.
    for (const [u,v,w,r] of copa) {
      const l = r*r-(w*cx-u*cz)**2-(alto-v)**2;
      if (l>0) d = Math.max(d,u*cx+w*cz+Math.sqrt(l)+.064);
    }
    const q = x+cx*d*s, h = y+alto*s, w = z+cz*d*s;
    m.bola([q,h,w],[.152,.142,.152],i%3 ? '#f7a64a' : SOL,M.hoja,7);
    const rama = [q,h+.126,w];
    m.palo([x+.433*Math.cos(a),y+2.56*s,z+.433*Math.sin(a)],rama,.033,ROBLE,M.madera,4);
    hoja(m,rama,Math.PI*.83-a,.342,'#317e47');
    hoja(m,rama,-a-.52,.296,'#8ac755');
    if (i%2) hoja(m,rama,.74-a,.279,'#5c9f45');
  }
  m.efecto = 0;
}
function jardinera(m,x,y,z) {
  m.caja([x,y+.257,z],[1.97,.514,.65],MIEL,M.tablas);
  m.caja([x,y+.487,z],[2.064,.139,.724],ROBLE);
  for (let i = 0; i < 8; i++) {
    const a = x-.82+.234*i, b = z+.105*(i%2), h = y+.85+.18*Math.sin(i*2.45);
    m.palo([a,y+.48,b],[a+.082,h,b],.033,'#438753',M.hoja,4);
    hoja(m,[a+.03,y+.571,b],1.38+i,.226,'#579343');
    hoja(m,[a+.057,y+.631,b],4.26+i,.204,'#77b948');
    for (let j = 0; j < 5; j++) {
      const k = TAU*j/5;
      m.bola([a+.069+Math.cos(k)*.094,h+.082*Math.sin(k),b],.081,[ROSA,LILA,CREMA][i%3],M.hoja,4);
    }
    m.bola([a+.082,h,b+.04],.062,SOL,M.hoja,5);
  }
}
function canal(m) {
  // El agua se desvía antes de la caída, donde aún tiene cota para regar por gravedad.
  const a = [40.354,41.36,.91], b = [39.33,40.848,2.04], c = [37.71,40.8,2.21];
  for (const [p,q] of [[a,b],[b,c]]) {
    const w = Math.atan2(q[0]-p[0],q[2]-p[2]), u = Math.cos(w), v = -Math.sin(w);
    m.palo([p[0],p[1]-.165,p[2]],[q[0],q[1]-.165,q[2]],.162,ROBLE,M.madera,6);
    for (const s of [-.163,.163]) m.palo([p[0]+u*s,p[1],p[2]+v*s],[q[0]+u*s,q[1],q[2]+v*s],.065,MIEL);
    m.paño(1,3,(j,t) => [p[0]+(q[0]-p[0])*t+(j-.5)*.327*u,p[1]+(q[1]-p[1])*t-.013,
      p[2]+(q[2]-p[2])*t+(j-.5)*.327*v,j,t*1.52],TURQ,M.agua);
  }
  m.palo(c,[37.71,40.612,2.671],.078,TURQ,M.agua);
}
export function huerto(t) {
  const az = semilla(1761);
  t.pieza('huerto de mandarinas',m => {
    tarima(m,PISOS.huerto);
    for (let i = 0; i < 5; i++) {
      mandarina(m,32.68+1.554*i,40.1,3.079+.362*(i%2),.926+.167*az(),az);
    }
    jardinera(m,33.16,40.1,5.92);
    jardinera(m,38.52,40.1,5.92);
    escala(m,[38.85,40.1,5.18],[38.72,42.65,3.789],.82,false);
    m.cilindro([37.05,40.472,5.628],.333,.686,MAR,M.laton,12);
    m.aro([37.05,40.836,5.628],.279,.055,TURQ,M.laton);
    m.palo([37.27,40.394,5.612],[37.82,40.915,5.539],[.115,.07],TURQ,M.laton);
    m.bola([37.851,40.934,5.539],[.103,.142,.15],BRONCE,M.laton);
    canal(m);
  });
}
