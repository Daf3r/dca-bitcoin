// Mismo eje que enCamino. Bajo el primer escalón del salto asoman las piedras de cristal.
import { camino, enLargo, largos } from './terreno.js';
import { mezcla } from './forma.js';
import { PISA, encima } from './monte.js';
import { sitios } from './postes.js';
import { cristal } from './casco.js';
import { M, ROBLE, NOGAL, PINO, MIEL, LATON, BRONCE, SOGA } from './paleta.js';
import { ambos } from './astillero.js';
import { soga } from './enseres-barco.js';

const tramo = clase => largos[camino.findIndex(p=>p.que===clase)];
const muelle=tramo('muelle'), amarra=tramo('amarra'), uno=tramo('rama'), puente=tramo('puente');
const dos=largos[camino.findIndex((p,i)=>largos[i]>puente && p.que==='rama')];
const salto=tramo('salto'), cubierta=largos[camino.findIndex((p,i)=>largos[i]>salto && p.que==='rama')];
const losas=['#f3e3c3','#e6d0a6','#fbf0d8'];
const madera=[PINO,'#edc49d','#d9a879'];

function via(a,b) {
  // La rama cambia de dirección en los dos embarcaderos. Los cantos a cada lado
  // del empalme se orientan hacia su propio tramo para mantener la anchura.
  const fijos=new Map();
  return (s,l=0,h=0) => {
    let q=fijos.get(s);
    if (!q) {
      const {p}=enLargo(s);
      const v=enLargo(Math.min(s+.42,b)).p.sub(enLargo(Math.max(s-.42,a)).p);
      const k=1/(Math.hypot(v.x,v.z)||1);
      q=[p.x,p.y+PISA(s),p.z,-v.z*k,v.x*k];
      fijos.set(s,q);
    }
    return [q[0]+l*q[3],q[1]+h,q[2]+l*q[4]];
  };
}

// Un tablón por paso, con canto, dos testas y aire real entre tablas. Las dos
// testas vecinas usan el mismo eje para que el hueco acompañe la curva.
function tablones(m,a,b,paso,ancho) {
  const n=Math.ceil((b-a)/paso), en=via(a,b), d=(b-a)/n;
  const f=.187, junta=Math.min(.074,.032/d);
  for(let i=0;i<n;i++) {
    const s=a+i*d;
    const punto=(u,v,h=0)=>{
      const l=(2*u-1)*ancho;
      return [...en(s+v*d,l,h),l,s+v*d];
    };
    const tramo=v=>mezcla(junta,1-junta,v);
    m.efecto=-100-s-d*.5;
    m.paño(2,2,(u,v)=>punto(u,tramo(v)),madera[(i+Math.floor(i/5))%3],M.madera);
    m.efecto=0;
    m.paño(1,1,(u,v)=>punto(u,tramo(v),-f),ROBLE,M.madera);
    for(const j of [0,1]) {
      m.paño(1,1,(u,v)=>punto(j,tramo(u),-f*v),NOGAL,M.madera);
      m.paño(2,1,(u,v)=>punto(u,tramo(j),-f*v),ROBLE,M.madera);
    }
    for(const l of ambos) {
      if(i%2===0) m.cilindro(en(s+.5*d,ancho*.784*l),.046,.036,BRONCE,M.laton,6);
    }
  }
  return en;
}

function tablas(m,a,b,r,ancho,roca=false) {
  const n=Math.ceil((b-a)/r), en=via(a,b), d=(b-a)/n, f=roca?.331:.163;
  const color=roca?losas:madera, material=roca?M.losa:M.madera;
  // En el giro de la rampa la peana pasa oblicua sobre el listón claro.
  const resalte = b===amarra ? .008 : .014;
  // Sobre la junta no hay alturas dobles. El bisel deja ver una veta más clara.
  for(let i=0;i<n;i++) {
    const s=a+i*d;
    const p=(u,v,h=0) => {
      const l=(2*u-1)*ancho;
      return [...en(s+v*d,l,h),l,v*d];
    };
    m.efecto=-100-s-d*.5;
    m.paño(2,2,(u,v)=>p(u,v*.946+.027),color[i%3],material);
    m.efecto=0;
    m.paño(1,1,(u,v)=>p(u,v,-f),ROBLE,M.madera);
    for(const j of [0,1]) {
      m.paño(1,1,(u,v)=>p(j,u,-f*v),roca?'#c0a18d':NOGAL,material);
      m.paño(2,1,(u,v)=>p(u,mezcla(j*.946+.027,j,v),-f*v),roca?'#cfae84':ROBLE,material);
      m.paño(1,1,(u,v)=>p(j+(.5-j)*u*.126,.974*v+.013,resalte),roca?'#fff6e2':PINO,material);
    }
    if (!roca && i%2===0) for (const l of ambos)
      m.cilindro(en(s+.5*d,ancho*.778*l),.043,.041,BRONCE,M.laton,5);
  }
  return en;
}

// Los pies, las vigas y los pasamanos siguen la misma altura que los osos.
// El respiro en el lado del taller deja paso a la pasarela de los carpinteros.
function baranda(m,en,a,b,n,l,ancho,altura,doble=false,remate=null) {
  let antes;
  for(let i=0;i<=n;i++) {
    if(i===n && remate) {
      soga(m,antes.q,remate,.135,.067);
      break;
    }
    const s=mezcla(a,b,i/n), p=en(s,l*ancho,-.34), q=en(s,l*ancho,altura);
    m.palo(p,q,[.109,.09],NOGAL);
    m.cilindro(q,.116,.083,i===0 || i===n?LATON:PINO,i===0 || i===n?M.laton:M.madera,7);
    const bajo=en(s,l*ancho,altura*.51);
    if(antes) {
      soga(m,antes.q,q,.135,.067);
      if(doble) soga(m,antes.bajo,bajo,.083,.041);
    }
    antes={q,bajo};
  }
}
function amarras(m) {
  const fin=100.47;
  const en=tablones(m,muelle,fin,.524,1.407);
  const sube=tablones(m,amarra,uno,.511,1.216);
  for(const l of ambos) {
    m.curva(Array.from({length:22},(_,i)=>en(mezcla(muelle,fin,i/21),l*1.02,-.272)),.136,ROBLE,M.madera,6,28);
    for(let i=0;i<=7;i++) {
      const [x,y,z]=en(mezcla(muelle,fin-.66,i/7),l*1.255,-.141);
      m.palo([x,6.46,z],[x,y,z],[.196,.154],ROBLE);
    }
    baranda(m,en,muelle,l>0?95.32:fin,l>0?6:8,l,1.323,1.001,false,l<0?sube(amarra,-1.159,1.19):null);
    m.curva(Array.from({length:12},(_,i)=>sube(mezcla(amarra,uno,i/11),l*.902,-.31)),.153,SOGA,M.cuerda,7,18);
    baranda(m,sube,amarra,uno,9,l,1.159,1.19,true);
  }
  for(let j=1;j<9;j++) {
    const s=mezcla(amarra,uno,j/9);
    m.palo(sube(s,-1.22,-.252),sube(s,1.22,-.252),.12,ROBLE);
  }
}

function puenteDeCuerda(m) {
  const en=tablones(m,puente,dos,.473,1.237);
  for(const l of ambos) {
    m.curva(Array.from({length:9},(_,k)=>en(mezcla(puente,dos,k/8),l*.94,-.24)),.131,SOGA,M.cuerda,6,13);
    let anterior;
    for(let i=0;i<=4;i++) {
      const s=mezcla(puente,dos,i/4), p=en(s,l*1.18,-.272), q=en(s,l*1.18,i===0 || i===4?1.624:1.23);
      m.palo(p,q,[.111,.089],ROBLE);
      m.bola(q,.129,LATON,M.laton,7);
      if(anterior) {
        const cable=soga(m,anterior,q,.185,.059);
        for(const t of [.28,.69]) {
          const k=mezcla(puente,dos,(i+t-1)/4);
          m.palo(cable(t),en(k,l*1.154,-.09),.029,SOGA,M.cuerda,4);
        }
      }
      anterior=q;
    }
  }
}

function alPalo(m) {
  // Los últimos peldaños salvan el torno que sostiene la plataforma redonda.
  const en=tablas(m,250.79,256.12,.39,.941);
  for(const l of ambos) for(let s=251.8;s<255.8;s+=1.06) m.palo(en(s,l*.69,-.117),en(s,l*.69,-.237-PISA(s)),.099,ROBLE);
}
// Una grada de roca y cristal soporta cada tramo. Su cara superior tiene
// la misma pendiente que las losas de paso y termina debajo de ellas.
function estribo(m,en,s,i) {
  const [x,y,z]=en(s), n=9;
  const borde=(u,v)=>{
    const a=u*Math.PI*2, r=.62+.63*v, d=Math.cos(a)*r;
    const [X,Y,Z]=en(s+d,Math.sin(a)*r);
    return [X,mezcla(y-1.89,Y-.324,v),Z,u,v];
  };
  m.paño(n,2,borde,i%2?'#d89b82':'#edb893',M.roca,true);
  m.paño(n,1,(u,v)=>{
    const [X,Y,Z]=borde(u,1);
    return [mezcla(x,X,v),mezcla(y-.324,Y,v),mezcla(z,Z,v)];
  },'#ab7653',M.madera);
  m.cilindro([x,y-1.86,z],.645,.134,CANTOS[i%3],M.roca,n);
  cristal(m,[x,y-1.877,z],.416+.088*Math.sin(i+1),1.48+.59*Math.cos(i*4.31),
    [.1,.11*i,.087*Math.sin(i*3.7)],i%3?'#56c6e2':'#a3b4eb');
}
const CANTOS=['#f2ac8b','#ca9972','#ffd0a1'];

function alSalto(m) {
  const fin=cubierta-1.07;
  const en=tablas(m,salto,fin,.644,1.197,true);
  for(let i=0;i<9;i++) estribo(m,en,mezcla(salto,fin,(i+.5)/9),i);
  for(const l of ambos) {
    const aqui=k=>en(mezcla(salto,fin,k),.832*l,-.364);
    m.curva(Array.from({length:12},(_,i)=>aqui(i/11)),.126,ROBLE,M.madera,6,22);
    baranda(m,en,salto,l>0?fin:fin-1.25,l>0?9:8,l,1.133,1.038);
  }
  // El giro se pisa a una sola altura. Las dos rampas terminan en la orla y
  // dejan libre el centro del descansillo y el interior de la curva.
  const [x,y,z]=via(fin,cubierta)(cubierta);
  m.cilindro([x,y-.224,z],[1.45,1.61],.436,ROBLE,M.madera,18);
  // Un único labio sobre las dos testas impide que se crucen al mirar desde arriba.
  m.efecto=-100-cubierta;
  m.cilindro([x,y-.054,z],[1.608,1.573],.224,losas[1],M.losa,18);
  m.efecto=0;
  m.cilindro([x,y-1.064,z],[.86,1.45],1.29,'#edb28b',M.roca,9);
  const inicio=cubierta+1.087;
  const salida=tablas(m,inicio,189.66,.659,1.087,true);
  let q=en(fin,1.133,1.038);
  for(const [u,v] of [[1.21,.87],[1.44,-.36],[.34,-1.43]]) {
    const p=[x+u,y+1.038,z+v];
    m.palo([x+u,y-.264,z+v],p,[.107,.088],NOGAL);
    m.bola(p,.112,LATON,M.laton,7);
    soga(m,q,p,.104,.06);
    q=p;
  }
  soga(m,q,salida(188.94,1.027,1.038),.137,.06);
  m.palo(salida(188.94,1.027,-.277),salida(188.94,1.027,1.038),.093,NOGAL);
  const puente=salida(188.94,1.027,1.038);
  m.bola(puente,.112,LATON,M.laton,7);
  // La última luz nace junto a las losas del barco.
  for(const {x,y,z,s} of sitios()) if(s>cubierta && s<190.12) {
    m.cilindro([x,y-.077,z],.206,.142,ROBLE,M.madera,9);
    m.palo(salida(189.66,0,-.131),[x,y-.095,z],.085,ROBLE);
  }
  // Dos tornapuntas vuelven al casco. El descansillo sobresale del prado.
  for(const l of ambos) {
    const ancla=[28.63+l*.96,36.91,6.37];
    m.palo(ancla,[x+l*.68,y-.572,z],.168,ROBLE);
    m.palo(ancla,salida(187.42,l*.74,-.236),.122,NOGAL);
  }
}
function apoyos(m,en,a,b) {
  for (let s=a;s<=b;s+=1.87) for(const l of ambos) {
    const [x,y,z]=en(s,l*.728,-.242);
    const suelo=encima(x,z);
    const base=suelo>0 ? Math.min(y-.73-PISA(s),suelo-.26) : y-.73-PISA(s);
    m.palo([x,y,z],[x,base,z],.119,ROBLE);
  }
}

export function escalas(m) {
  tablas(m,0,muelle,.978,1.316,true);
  amarras(m);
  const a=tablas(m,uno,puente,.79,1.26,true);
  apoyos(m,a,uno,puente);
  puenteDeCuerda(m);
  const b=tablas(m,dos,salto,.732,1.263,true);
  apoyos(m,b,dos,salto);
  alSalto(m);
  // Media grada en la horquilla de popa. La base horizontal apoya aquí al
  // pasar del primer canto de la curva al segundo, situado un peldaño arriba.
  m.efecto=-100-212.64;
  m.cilindro([7.715,40.763,-5.47],.46,.214,losas[1],M.losa,16);
  m.efecto=0;
  alPalo(m);
}

// Losas ya existentes del barco. El metro de cada una se graba una sola vez al armar.
// Así la luz del saldo sigue la horquilla real en vez de pasar a la siguiente por cercanía.
export function marcarRumbo(grupo) {
  const {position:p,fibra:f}=grupo.getObjectByName('sendero de losas').geometry.attributes;
  const d=camino.findIndex((_,i)=>largos[i]>=cubierta);
  for (let j=0;j<p.count;j++) {
    if (f.getX(j)!==M.losa) continue;
    let mejor=2.3,s=0;
    const x=p.getX(j), y=p.getY(j), z=p.getZ(j);
    for (let i=d;i<camino.length;i++) {
      const q=camino[i].p;
      const l=(x-q.x)**2+(z-q.z)**2+4*(y-q.y)**2;
      if (l<mejor) { mejor=l; s=largos[i]; }
    }
    if (s) f.setZ(j,-100-s);
  }
}
