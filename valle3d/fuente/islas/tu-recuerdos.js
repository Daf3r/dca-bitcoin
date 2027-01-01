// Seis piezas en las trabillas y dos relieves en las cuentas de oro. El cordón,
// el número de vueltas y los recuerdos ganados antes del estreno siguen siendo los del Libro.
import * as T from 'three';
import { enCordon, leeRecuerdos, ponRecuerdos as comunes, suelto as uno } from '../tu-recuerdos.js';
export { enCordon, leeRecuerdos };

const miel = '#ffcb58', coral = '#e65d46', lino = '#fff4d9', mar = '#278d95', azul = '#234466', laton = '#ac6124';
const sitio = { descanso: [-17.2,34.6,36.2], oficio: [0,34.6,36.2], viaje: [17.2,34.6,36.2], animales: [-9.7,22.6,39.4], cruce: [0,22.6,39.4], naturaleza: [9.7,22.6,39.4] };
const propios = {
  redmar(m) {
    for(const s of [-1,1]) {
      m.tubo([[-3.5*s,4,0],[-2*s,1,1],[2.6*s,-2.8,-.6],[3.65*s,-.25,-.1],[.9*s,1.2,s],[-2.8*s,-4,.5]], 1.02, s>0?miel:lino, {n:6,tramos:22});
      m.cil(1.05,1.05,1.3,mar,{x:3*s,y:3,rz:.48*s,n:8});
    }
  },
  veleria(m) {
    m.bloque(8.3,7.7,1.36,coral,{r:.48});
    m.sin(() => {
      m.bloque(4,3.6,.42,lino,{x:.35,y:.14,z:.8,rz:.27,r:.3});
      for(let i=0;i<4;i++) for (const s of [-1,1]) m.caja(1.05,.59,.55,miel,{x:s*2.9,y:i*1.84-2.8,z:.72,rz:-.12});
    });
  },
  botadura(m) {
    m.en({rz:-.54},()=>{
      for(let i=0;i<5;i++) m.torno([[0,-.3],[4.5-i*.75,-.25],[4.6-i*.75,.48],[3.69-i*.76,1.4],[0,1.55]],i%2?lino:'#f79963',{y:i*1.38-2.52,sz:.57,n:12});
      m.esfera(2.62,'#b94349',{y:-2.85,z:.63,sy:.54,sz:.61,n:10});
    });
  },
  cofagaviotas(m) {
    m.bloque(7.6,7.5,1.18,lino,{r:.35});
    m.sin(()=>{
      m.caja(6.06,1.16,.38,azul,{y:2.29,z:.64});
      m.caja(2.74,2.38,.38,mar,{x:-1.66,y:-.36,z:.64});
      for (let i=0;i<4;i++) m.caja(i===3?6:2.86,.49,.38,azul,{x:i===3?0:1.56,y:.68-i*1.06,z:.67});
    });
  },
  barriles(m) {
    m.pon(new T.TorusGeometry(3.4,.98,6,14),laton);
    m.sin(()=>{for(let i=0;i<6;i++)m.esfera(.74,miel,{x:3.34*Math.cos(i*Math.PI/3),y:3.34*Math.sin(i*Math.PI/3),z:.78,n:7});});
  },
  pozonubes(m) {
    m.torno([[0,-3.84],[2.72,-3.84],[3.4,-3],[3.4,1.82],[1.95,2.63],[1.95,3.46]],mar,{sz:.55,n:12});
    m.cil(2.23,2,1.5,miel,{y:3.58,n:9});
    m.sin(()=>{for(const x of [-1.56,0,1.56])m.esfera(x?1.24:1.83,lino,{x,y:x?-.95:-.19,z:1.62,sz:.45,n:10});});
  },
};
const oro = (c) => c === 'granproa' || c === 'campanaislas';
function relieve(m,id,i) {
  const [x,y,z] = enCordon(Math.floor(i/9))(((i%9)+.5)/9);
  m.en({x,y,z:z+1.91},()=>m.sin(()=>{
    if(id==='granproa') {
      m.bloque(1.52,3.1,.79,laton,{rz:-.46,r:.25});
      m.caja(1.58,.99,.8,coral,{x:.42,y:.81,z:.02,rz:-.46});
    } else if(id==='campanaislas') {
      m.cil(.56,.4,2.4,laton,{y:.46,n:7}).esfera(1.05,lino,{y:-.61,n:9});
    } else if(id==='puerto') {
      m.pon(new T.TorusGeometry(1.07,.55,5,10),lino);
      m.esfera(.66,coral,{n:8});
    }
  }));
}
export function ponRecuerdos(m,{ cuentas, prendidos }) {
  comunes(m,{cuentas:cuentas.map(c=>oro(c)?'oro':c),prendidos:prendidos.filter(([,id])=>!propios[id])});
  m.en({ry:Math.PI},()=>{
    for (const [clase,id] of prendidos) {
      if (!propios[id] || !sitio[clase]) continue;
      const [x,y,z]=sitio[clase];
      m.en({x,y,z:z+1.2},()=>{
        m.sin(()=>m.caja(1,2.66,.64,'#6b3a1e',{y:4.88,z:-.7}));
        m.en({s:.9},()=>propios[id](m));
      });
    }
    cuentas.slice(-18).forEach((c,i)=>{if(oro(c)||c==='puerto')relieve(m,c,i);});
  });
}
export function suelto(m,clave) {
  const [c,id,n] = clave.split('_');
  if (c === 'cuenta') {
    uno(m,oro(id)?`cuenta_oro_${n}`:clave);
    if (oro(id)||id==='puerto') m.en({ ry:Math.PI },()=>relieve(m,id,Number(n)));
  } else if(propios[id]) ponRecuerdos(m,leeRecuerdos(':'+clave));
  else uno(m,clave);
}
