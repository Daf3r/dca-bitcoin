// La bodega comparte con el Libro el paso del farolero, la luz de la escotilla,
// la poza y los once cristales que se tocan. En vertical se acercan las dos bandas.
import * as T from 'three';
// La bodega ya tiene sus tablas, su vidrio y su metal por pieza. No se añade una pared de roca.
export const PIEL_CUEVA = { cabeza: '', color: '', normal: '', brillo: '' };
import { paso, mezcla } from './util.js';
import { ROBLE, NOGAL, MIEL, LATON, BRONCE, SOL, TURQ, CORAL, SOGA, HIERRO } from './paleta.js';

const TAU=Math.PI*2, lados=[-1,1], claro='#efbb7d', oscuro='#572e2b', tabla=[ROBLE,MIEL];
export const ALZA=.11, bulto=()=>.94, honda=()=>0;
export const pisoDe=(x,z,{enPoza})=>mezcla(-.94,0,paso(.93,1.024,enPoza(x,z)));
const aro=(m,x,y,z,r,t,c,rx=0)=>m.pon(new T.TorusGeometry(r,t,7,30),c,{x,y,z,rx});

function barril(m,x,z,s) {
  m.en({x,z,s},()=>{
    m.torno([[.63,-.025],[.71,.25],[.77,.86],[.729,1.46],[.65,1.75],[0,1.75]],tabla,{n:16});
    for(const y of [.19,1.44,1.69]) m.cil(y>1.5?.708:.761,y>1.5?.708:.761,.103,HIERRO,{y,n:16});
    for(let i=0;i<13;i++) {
      const a=i*TAU/13;
      m.tubo([[.654,-.01],[.776,.85],[.662,1.73]].map(([r,y])=>[r*Math.cos(a),y,r*Math.sin(a)]),.011,oscuro,{n:4,tramos:6});
      m.esfera(.041,LATON,{x:.741*Math.cos(a),z:.741*Math.sin(a),y:1.46,n:6});
    }
    m.cil(.13,.14,.048,oscuro,{x:.29,y:1.766,n:9});
  });
}
function encomienda(m,x,y,z,s) {
  m.en({x,y,z,s,ry:x*.12},()=>{
    m.bloque(1.27,1.2,1.31,[ROBLE,claro],{y:.59,r:.039});
    for (const l of lados) {
      m.caja(.16,1.21,1.38,NOGAL,{x:.47*l,y:.59});
      m.caja(1.34,.13,1.373,MIEL,{y:.59+.503*l});
      for(const a of lados)m.esfera(.042,oscuro,{x:.49*l,y:.59+.49*a,z:.7,n:6});
    }
    m.caja(1.39,.134,.053,ROBLE,{y:.59,z:.695,rz:.72});
    m.caja(.37,.22,.036,'#fff4dc',{x:.168,y:.41,z:.687,rz:-.18});
  });
}
function fondo(m,ancho) {
  // El agua del Libro se ve tras el aro, en el mismo eje de la tapa del barco.
  const r=2.13, h=2.45;
  for(let i=0;i<28;i++) {
    const y=-.05+(i+.5)*.348, x=Math.sqrt(Math.max(0,r*r-(y-h)**2));
    for(const s of lados) {
      const b=ancho-x;
      m.caja(b,.341,.35,i%3?tabla:[NOGAL,claro],{x:s*(x+b/2),y,z:-.42});
      if(i%2===0)m.cil(.052,.054,.042,oscuro,{x:s*(ancho-.32),y,z:-.239,rx:Math.PI/2,n:7});
    }
  }
  aro(m,0,h,-.16,r,.229,oscuro);
  aro(m,0,h,-.03,r,.134,LATON);
  aro(m,0,h,-.134,r+.23,.048,BRONCE);
  for(let i=0;i<16;i++)m.esfera(.06,i%2?ROBLE:SOL,{x:r*Math.cos(i*TAU/16),y:h+r*Math.sin(i*TAU/16),z:.08,n:7});
  for(const l of lados) {
    m.bloque(.326,9.8,.52,ROBLE,{x:l*(ancho-.49),y:4.71,z:-.23,r:.09});
    m.tubo([[l*2.44,5.15,.19],[l*ancho*.65,4.41,.18],[l*(ancho-.29),5.21,.14]],.092,SOGA,{n:6,tramos:12});
    for(let j=0;j<4;j++)m.pon(new T.TorusGeometry(.245,.071,6,16),j%2?CORAL:claro,{x:l*(ancho-.51),y:3.2,z:.12+.05*j});
  }
}
function cuadernas(m,ancho) {
  for(let j=0;j<=24;j++) {
    const y=.151+j*.39;
    for(const l of lados)m.caja(.22,.38,27,j%2?[ROBLE,NOGAL]:tabla,{x:l*ancho,y,z:13});
  }
  for(let j=0;j<18;j++) m.caja((2*ancho)/18-.014,.26,27,j%3?ROBLE:NOGAL,
    {x:ancho*((j+.5)/9-1),y:9.49,z:13});
  for(let i=0;i<8;i++) {
    const z=.47+3.29*i;
    for(const s of lados) {
      const curva=[[.813,-.36],[.925,1.11],[.965,4.2],[.929,6.11],[.71,7.77],[.32,8.81],[0,8.91]];
      m.tubo(curva.map(([k,y])=>[s*k*ancho,y,z]),.25,ROBLE,{tramos:20,n:8});
      for(const [u,h] of [[.965,4.19],[.71,7.78],[.32,8.81]])
        m.esfera(.082,LATON,{x:s*u*ancho,y:h,z:z+.239,n:7});
    }
    m.caja(ancho*1.45,.25,.36,[oscuro,ROBLE],{y:7.91,z});
  }
  // Red trenzada en el testero. La cuerda deja pasar la luz del óculo.
  for(const signo of lados)for(let i=0;i<14;i++){
    const p=[];
    for(let j=0;j<=14;j++){
      const a=(i+j*signo*.49)/13;
      if(a>=0&&a<=1)p.push([(a-.5)*ancho*1.48,7.91-j*.147-.54*Math.sin(a*Math.PI),.58+j*.018]);
    }
    if(p.length>1)m.tubo(p,.026,SOGA,{n:4,tramos:p.length});
  }
  for(let i=-2;i<=2;i++) {
    const x=ancho*i*.288,y=5.63-.44*Math.cos(i*.64);
    m.esfera(.13,i%2?CORAL:TURQ,{x,y,z:.89,sy:1.37,n:8});
  }
}
export function labra(m,{az,angosta,suelo,POZA}) {
  const ancho=9.15*angosta;
  fondo(m,ancho);
  cuadernas(m,ancho);
  // El borde de cada tabla baja de verdad hacia la sentina.
  const n=54;
  for(let i=0;i<n;i++) {
    const x=ancho*((i+.5)*2/n-1), w=2*ancho/n-.012;
    const g=new T.PlaneGeometry(w,25,1,78).rotateX(-Math.PI/2).translate(x,0,12.2);
    const p=g.attributes.position;
    for(let j=0;j<p.count;j++)p.setY(j,suelo(p.getX(j),p.getZ(j)));
    g.computeVertexNormals();
    m.pon(g,[ROBLE,MIEL,NOGAL,'#b67645'][i%4]);
    for(let j=0;j<5;j++) {
      const z=1.3+3.36*j+2*(i%2);
      if (suelo(x,z)<-.01) continue;
      m.caja(w,.018,.037,oscuro,{x,y:.009,z});
      m.cil(.031,.032,.024,BRONCE,{x:x+w*.26,y:.012,z:z+.132,n:6});
      if(j<3) m.tubo([[x-.044,.01,z+.11],[x+.017,.009,z+.64],[x-.034,.008,z+.96+az()]],.008,ROBLE,{n:4,tramos:6});
    }
  }
  const [a,b,c,d]=POZA;
  const en=u=>[a*angosta+(1-angosta)*.9+c*angosta*Math.cos(u),.021,b+d*Math.sin(u)];
  m.tubo(Array.from({length:43},(_,i)=>en(i*TAU/42)),.097,BRONCE,{n:7,tramos:60});
  for(let i=0;i<18;i++){const [x,y,z]=en(i*TAU/18);m.esfera(.055,LATON,{x,y:y+.09,z,n:7});}
  m.caja(19,.19,25,oscuro,{z:12.2,y:-1.036});
  const k=angosta;
  for(const l of lados) {
    barril(m,(ancho-.97)*l,1.11,.96);
    barril(m,(ancho-2.42*k)*l,.89,.79);
    encomienda(m,l*(ancho-.92),0,2.62,.87);
    encomienda(m,l*(ancho-.92),1.04,2.62,.63);
    for(let j=0;j<5;j++)aro(m,l*(ancho-1.01),.083+j*.1,4.84,.57-.063*j,.059,SOGA,Math.PI/2);
  }
}
export function camina(m,{ANDA},va) {
  // Una tira de lona añil marca los pasos hasta el último tablón.
  for(let d=.13;d<va.dura;d+=.114) {
    const [x,z,g]=va.en(d);
    m.caja(1.46,.026,.276,'#215273',{x,y:.024,z,ry:g});
    for(const l of lados)m.caja(.083,.016,.262,'#ebcc90',{x:x+.61*l*Math.cos(g),z:z-.61*l*Math.sin(g),y:.041,ry:g});
  }
  const [x,z]=ANDA.at(-1);
  m.cil(1.05,1.11,.045,TURQ,{x,y:.025,z,n:24});
  aro(m,x,.051,z,.86,.021,LATON,Math.PI/2);
}
export function cimiento(m,[x,y,z,,cuelga],s) {
  const r=.65*s;
  m.cil(r*.84,r,.177,ROBLE,{x,y,z,n:12});
  aro(m,x,y+.063,z,r*.87,.043,LATON,Math.PI/2);
  if(cuelga) {
    const h=9.47-y;
    if(h>.01)m.cil(.037,.052,h,SOGA,{x,z,y:y+h/2,n:8});
  } else if(y>2) {
    m.cil(.153,.219,y,ROBLE,{x,y:y/2,z,n:12});
    for(const lado of lados)m.tubo([[x,y-.75,z],[x+r*.86*lado,y-.05,z]],.062,BRONCE,{n:6,tramos:2});
  } else {
    m.cil(r,r,.49,BRONCE,{x,y:y-.24,z,n:12});
  }
}
