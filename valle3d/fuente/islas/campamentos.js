// La casa de las amarras, el farol de popa y la vela de la cima.
import { TAU, semilla, POPA, MASTIL, suelo } from './forma.js';
import { BANDERAS } from './monte.js';
import { PUESTOS_ALTOS } from './apoyos-del-monte.js';
import { ambos, deX, deZ, tonos } from './astillero.js';
import { M, CREMA, TURQ, CORAL, LILA, SOL, ROSA, ROBLE, NOGAL, PINO, BRONCE, LATON, MAR, SOGA, TRIGO } from './paleta.js';
import { ojo, rollo, escala, soga } from './enseres-barco.js';
import { pesquero } from './desembarcadero.js';
import { bandera } from './telas.js';

function enfermeria(m) {
  // Camilla de lona entre largueros. Queda abierta la cara que da al patio.
  m.caja([.51,.735,.932],[2.89,.16,1.127],CREMA,M.lona,.077);
  m.caja([1.478,.922,.943],[.72,.253,.851],'#e1f5ed',M.lona,.114,[.09,0,.07]);
  for(const l of ambos) {
    m.palo([-1.283,.721,.929+l*.59],[2.29,.721,.929+l*.59],.056,BRONCE,M.laton);
    for(const j of ambos) {
      const p=[.51+j*1.16,.73,.929+l*.589];
      m.palo(p,[p[0]+.08*j,0,p[2]],.061,ROBLE);
    }
  }
  m.caja([-.147,.842,.93],[.904,.083,1.141],TURQ,M.lona,.047);
  m.caja([-.147,.609,1.503],[.906,.51,.076],TURQ,M.lona,.038);
  for(const x of [-.46,.158]) m.caja([x,.614,1.547],[.034,.447,.028],CREMA,M.lona);
  // Un botiquín con asa, frascos y vendas al alcance desde la camilla.
  m.caja([-1.61,1.36,-.754],[1.28,1.007,.719],CORAL,M.pintura,.086);
  m.caja([-1.61,1.368,-.389],[.622,.196,.048],CREMA,M.pintura);
  m.caja([-1.61,1.368,-.382],[.192,.634,.047],CREMA,M.pintura);
  m.curva([[-1.837,1.75,-.75],[-1.78,2,-.75],[-1.44,2,-.75],[-1.38,1.75,-.75]],.048,ROBLE,M.madera,5,7);
  for(const z of [-.49,-1.37]) for(const x of [-.53,-2.04]) m.cilindro([x,.38,z],.079,.76,NOGAL);
  m.caja([-1.247,.806,-.938],[2.11,.172,1.285],PINO,M.tablas,.043);
  for(const l of ambos) {
    const x=-.53+l*.14;
    m.cilindro([x,1.14,-.71],.129,.51,l<0?TURQ:LILA,M.pintura,7);
    m.cilindro([x,1.407,-.71],.093,.085,LATON,M.laton,7);
    m.cilindro([x,1.087,-.71],.135,.126,CREMA,M.papel,7);
  }
}

function tejado(m) {
  // Costillas y cubierta convexa de casco vuelto, con testeros y goterones.
  const lomo=(u,z,r=2.633) => [r*Math.cos(Math.PI*u),2.76+.686*r*Math.sin(Math.PI*u),z,r*Math.PI*u,z];
  m.paño(20,2,(u,v)=>lomo(u,4.489*(v-.5)),CORAL,M.tablas);
  for(const l of ambos) {
    const z=l*2.234;
    m.paño(20,1,(u,v)=>{
      const [x,y]=lomo(u,z);
      return [x,2.749+(y-2.749)*v,z,x,y*v];
    },CREMA,M.pintura);
    m.caja([0,2.74,z],[5.41,.192,.184],NOGAL);
    ojo(m,[0,3.52,z+l*.05],.48,l<0?Math.PI:0);
    m.caja([l*2.59,2.77,0],[.192,.244,4.69],CREMA);
  }
  for(const l of ambos) for (let j=0;j<6;j++) {
    // La teja solapada se lee por el borde metálico curvado, incluso al contraluz.
    const k=.012+j*.084, u=l<0 ? k:1-k;
    m.palo(lomo(u,-2.23,2.653).slice(0,3),lomo(u,2.23,2.653).slice(0,3),.034,'#b74c3f',M.pintura,5);
  }
  for(const j of [-2.24,-1.16,1.16,2.24]) {
    m.curva(Array.from({length:15},(_,k)=>lomo(k/14,j).slice(0,3)),.083,Math.abs(j)>2?CREMA:'#ae5545',M.pintura,5,20);
  }
  m.caja([0,4.572,0],[.196,.17,4.68],NOGAL);
  m.cilindro([1.46,4.194,-.99],[.32,.21],1.47,MAR,M.pintura,9);
  m.cilindro([1.46,4.931,-.99],.29,.155,BRONCE,M.laton,9);
  m.cilindro([1.46,5.049,-.99],[.443,.119],.278,CORAL,M.pintura,9);
}

function torno(m) {
  m.en([-1.647,.004,2.936],[0,.31,0],() => {
    m.caja([0,.082,0],[1.91,.162,.951],ROBLE,M.tablas);
    for(const s of ambos) {
      m.caja([s*.699,.663,0],[.21,1.238,.394],NOGAL,M.madera,.034);
      m.cilindro([s*.493,.975,0],.516,.099,BRONCE,M.laton,12,deX);
    }
    m.palo([-1.01,.975,0],[1,.975,0],.211,ROBLE);
    for(let j=0;j<8;j++) m.aro([-.389+j*.111,.975,0],.366,.072,SOGA,M.cuerda,[0,1.571,0],12,4);
    m.palo([1,.975,0],[1,1.297,.239],.059,LATON,M.laton);
    m.palo([1,1.297,.239],[1.366,1.297,.239],.072,ROBLE);
    m.curva([[0,.97,.31],[.13,.284,.38],[.45,.14,.636],[.76,.07,.971]],.059,SOGA,M.cuerda,5,9);
  });
}

function casa(m) {
  m.en([-17.4,22.9,12],[0,.229,0],()=>{
    m.caja([0,-.286,.859],[5.72,.388,6.255],ROBLE,M.tablas);
    m.caja([0,-.091,.859],[5.815,.182,6.3],TRIGO,M.tablas);
    for(const s of ambos) {
      for(const j of [-1.861,1.42,3.65]) {
        m.palo([s*2.511,-.281,j],[s*1.76,-3.6,j*.36],.169,ROBLE);
        m.cilindro([s*2.487,-.19,j],.201,.155,BRONCE,M.laton);
      }
      m.caja([s*2.396,.487,0],[.163,.969,4.024],CREMA,M.pintura);
      m.caja([s*2.396,2.41,0],[.163,.762,4.024],CREMA,M.pintura);
      for(const l of ambos) {
        m.caja([s*2.396,1.5,l*1.451],[.163,1.14,1.117],CREMA,M.pintura);
        m.cilindro([s*2.344,1.407,l*1.936],.119,2.828,NOGAL);
      }
      m.caja([s*2.396,.939,0],[.247,.173,1.95],MAR,M.pintura);
      m.caja([s*2.396,1.48,0],[.104,1.128,.082],MAR,M.pintura);
      m.caja([s*2.341,.13,0],[.246,.239,4.238],TURQ,M.pintura);
    }
    m.caja([0,1.375,-1.938],[4.769,2.744,.18],CREMA,M.pintura);
    m.caja([0,.238,-2.04],[4.79,.41,.112],MAR,M.pintura);
    ojo(m,[.921,1.657,-1.85],.686);
    ojo(m,[.921,1.657,-2.04],.686,Math.PI);
    m.caja([-1.14,1.163,-2.062],[1.185,2.302,.212],TURQ,M.tablas,.086);
    m.caja([-1.14,1.659,-2.184],[.579,.527,.082],CREMA,M.luz);
    m.bola([-.777,1,-2.221],.072,LATON,M.laton);
    // Dos alas de tela dejan ver el interior sin quitar el umbral.
    for(const l of ambos) for(let j=0;j<3;j++) {
      m.paño(4,4,(u,v)=>{
        const x=(1.616+.249*(j+u)+v*.245)*l;
        return [x,2.629-2.043*v,1.981+.091*Math.sin(u*TAU),u,v*2];
      },j===1?CREMA:TURQ,M.lona);
    }
    enfermeria(m);
    tejado(m);
    torno(m);
    rollo(m,[.287,0,2.344],.519);
    rollo(m,[-.08,0,3.367],.299);
  });
  const [x,y,z]=BANDERAS[0];
  m.palo([x,22.214,z],[x,y,z],.111,ROBLE);
  m.bola([x,y,z],.173,LATON,M.laton,8);
}

const ARBOL=[-15.28,22.79,17.38];
function floracion(t,m) {
  const az=semilla(273), [x,y,z]=ARBOL;
  m.palo([x,y-.54,z],[x+.093,y+1.437,z],[.301,.209],ROBLE);
  const tips=[];
  for(let i=0;i<6;i++) {
    const a=TAU*i/6, u=Math.cos(a), v=Math.sin(a);
    const medio=[x+u*.579,y+1.87+.3*az(),z+v*.511];
    m.palo([x+.093,y+1.239,z],medio,[.174,.114],ROBLE);
    for(const j of ambos) {
      const q=[medio[0]+u*.6-v*.25*j,medio[1]+az()*.75+.29,medio[2]+v*.516+u*.33*j];
      m.palo(medio,q,[.116,.029],NOGAL,M.madera,6);
      const p=[q[0]+v*.14*j,q[1]+az()*.57,q[2]-.16*j];
      m.palo(q,p,[.052,.017],NOGAL,M.madera,5);
      tips.push(q,p);
    }
  }
  t.pieza('brotes rosados',g=>{
    for (const p of tips) {
      const r=.304+az()*.197;
      g.efecto=-6-r;
      g.bola(p,r,tonos(az()>.38?ROSA:'#f9b8c5',.76+.31*az()),M.hoja,7);
      const fase=az()*TAU;
      for(let j=0;j<4;j++) {
        // Tres flores de distinto giro y un brote alto por terminación.
        // La distancia al nudo va en el propio vértice. Al abrir, cada pétalo
        // nace en su rama incluso si se vuelve a cerrar antes de tiempo.
        const a=fase+j*TAU/3, b=j===3?1.15:.87*az()-.43;
        const c=Math.cos(a), s=Math.sin(a), l=Math.cos(b), h=Math.sin(b);
        const tam=.127+az()*.073, tono=j%2?'#ffe6e7':'#f48bad';
        g.paño(3,10,(u,v,_k,i)=>{
          const giro=v*TAU+fase, radial=tam*u*(i%2?.56:1);
          const x=radial*Math.sin(giro), y=radial*Math.cos(giro), z=r*.967+.096*u*u;
          const dx=x*c-y*s*h+z*s*l, dy=y*l+z*h, dz=-x*s-y*c*h+z*c*l;
          return [p[0]+dx,p[1]+dy,p[2]+dz,dx,dy,0,-12-dz];
        },k=>k%4===0?'#ffe893':tono,M.hoja);
      }
    }
  },[0,0,0],(g,_t,e)=>{ g.visible=e.flores>.002; });
}

function faro(m) {
  const [x,y,z]=POPA;
  m.en([x+2.21,y,z-1.003],null,()=>{
    m.cilindro([0,.69,0],[.54,.374],1.451,ROBLE,M.tablas,10);
    m.cilindro([0,1.41,0],[.492,.842],.299,BRONCE,M.laton,12);
    for (const h of [1.56,3.516]) {
      m.cilindro([0,h,0],.884,.171,LATON,M.laton,12);
      m.aro([0,h,0],.891,.089,MAR,M.pintura,deZ,14);
    }
    m.efecto=-5;
    m.cilindro([0,2.54,0],.708,1.88,'#addbe0',M.ventana,12);
    m.efecto=0;
    for(let i=0;i<8;i++) {
      const a=TAU*i/8;
      m.cilindro([.763*Math.sin(a),2.54,.763*Math.cos(a)],.06,2,LATON,M.laton,6);
    }
    for(let i=0;i<7;i++) m.aro([0,1.73+.263*i,0],.701,.037,'#f6bb65',M.laton,deZ,12,4);
    m.cilindro([0,3.93,0],[.995,.205],.743,BRONCE,M.laton,12);
    m.cilindro([0,4.253,0],.25,.368,MAR,M.pintura,12);
    m.bola([0,4.49,0],.171,LATON,M.laton,8);
  });
}

function sobrevela(m,tela) {
  const [x,y,z]=MASTIL;
  escala(m,[x+.82,y+.09,z-.295],[x+.79,60.51,z-.15],.74);
  m.palo([x,60.875,z],[x+8.97,60.875,z-.192],.128,ROBLE);
  for (const j of [0,.61,1]) {
    const p=[x+8.97*j,60.875,z-.192*j];
    soga(m,[x,61.4,z],p,.046,.034,SOGA);
    m.bola(p,.157,LATON,M.laton,7);
  }
  for(let j=0;j<=5;j++) {
    const u=j/5;
    m.aro([x+.584+u*8.225,60.833,z-.016-.181*u],.18,.029,SOGA,M.cuerda,[0,Math.PI/2,0],8,4);
  }
  // La sobrevela se recoge sobre su propia verga. Desde la cofa queda detrás de la cabeza.
  for(let i=0;i<5;i++) tela.paño(11,4,(u,f)=>{
    const v=(i+f)/5, h=1.74+u*1.65;
    const onda=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    return [x+.584+u*8.225,60.729-v*h,z-.082-.192*u-.616*onda-.31*v,u,v,.24*onda,-4];
  },i%2?CREMA:'#e6ae48',M.vela);
}

function lluviaDePapel(t) {
  const az=semilla(63);
  t.pieza('pétalos y papel picado',m=>{
    for(let i=0;i<105;i++) {
      const petalo=i<57, [x,y,z]=petalo?ARBOL:POPA;
      const a=az()*TAU, d=.434+1.547*az(), k=az();
      m.paño(1,2,(u,v)=>{
        const w=petalo?.12+.08*(1-Math.abs(v*2-1)):.14;
        return [x+d*Math.cos(a)+(u-.5)*w,y+(petalo?3.31:6.321)+(v-.5)*.27,
          z+d*Math.sin(a)+.064*Math.sin(v*Math.PI),k,v,0,petalo?-8:-9];
      },petalo?i%2?ROSA:'#fabed5':[SOL,LILA,CREMA,CORAL,TURQ][i%5],M.papel);
    }
  },[0,0,0],(g,_t,e)=>{ g.visible=e.petalo>0 || e.papel>0; });
}

// Un taco para probar las cuñas, el rellano de costura junto al comedor
// y, tras la pasarela, el tablado que queda por encima de las flores.
function puestos(m) {
  const [x,y,z,ry]=PUESTOS_ALTOS.calafate;
  m.en([x,y,z],[0,ry,0],()=>{
    m.cilindro([1.08,.01,1.25],[.226,.274],1.18,ROBLE,M.tablas,9);
    m.cilindro([1.08,.56,1.25],.282,.095,BRONCE,M.laton,9);
    m.cilindro([1.08,.616,1.25],.218,.083,PINO,M.madera,9);
  });
  for (const [puesto,w,d] of [['velera',2.312,2.438],['contramaestra',2.04,2.25]]) {
    const [x,y,z]=PUESTOS_ALTOS[puesto];
    m.caja([x,y-.126,z],[w,.252,d],PINO,M.tablas,.034);
    for(const i of ambos) {
      m.caja([x,y-.243,z+i*(d/2-.029)],[w+.056,.173,.103],ROBLE);
      for(const j of ambos) {
        const u=x+j*(w/2-.21),v=z+i*(d/2-.13);
        const h=puesto==='velera'?suelo(u,v):25.9;
        m.palo([u,y-.17,v],[u,h-.312,v],.136,ROBLE);
        m.cilindro([u,y-.279,v],.151,.083,BRONCE,M.laton,7);
      }
    }
  }
}

export function campamentos(t) {
  const obra=t.pieza('refugios y fanal',m=>{
    casa(m);
    pesquero(m);
    puestos(m);
    floracion(t,m);
    faro(m);
    sobrevela(m,t.telas);
  });
  const [x,y,z]=BANDERAS[0];
  bandera(t.telas,[x,y-1.348,z],3.94,2.37,1);
  lluviaDePapel(t);
  return obra;
}
