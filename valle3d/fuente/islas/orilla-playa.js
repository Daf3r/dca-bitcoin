// En la playa de atrás se ve el calado del barco entre la pintura vieja y la arena mojada.
import * as T from 'three';
import { casco } from './casas.js';
import { lamina } from './enseres-ano.js';
import { mezcla, semilla } from './util.js';
import { ROBLE, MIEL, LATON, BRONCE, TURQ, SOL, CORAL, SOGA, CREMA, MAR } from './paleta.js';

const tabla=[ROBLE,MIEL], cuerda=[BRONCE,SOGA], lados=[-1,1], {PI,sin,cos}=Math;
const x=-76.63, z=-46.37;
export const ARENAS=['#e2b57c','#be895e','#a37962','#487b77'];
export const RESPLANDORES=[[x+1.83,4.61,z+.72,3.5]];

function varado(m,v,suelo) {
  const y=suelo+1.39, az=semilla(183);
  m.en({x,y,z,ry:.162,rz:.049,rx:.136},()=>{
    m.en({rx:PI},()=>casco(m,4.67,1.92,2.18,TURQ,MAR,1,
      {cubierta:MIEL,banda:CREMA,timon:false,filas:7}));
    for(let i=0;i<12;i++){
      const a=i*.54-3.35;
      m.bloque(.53,.092,2.25,tabla,{x:a,y:.05,r:.024});
      for(const l of lados) m.cil(.026,.026,.019,ROBLE,{x:a+.1*l,y:.102,z:.9*l,n:6});
    }
    // Una parte de la verga descansa sobre el palo astillado. La vela está aferrada, con dos ochos de cabo.
    m.cil(.184,.105,5.42,tabla,{x:-.48,y:2.77,rz:-.07,n:10});
    m.cil(.081,.086,5.29,tabla,{x:.16,y:4.36,z:.15,rz:1.48,n:9});
    for (const l of lados) {
      m.tubo([[-.113,5.32,0],[1.66*l,2.54,.15],[3.52*l,.14,.6]],.04,cuerda,{n:6,tramos:10});
      m.cil(.176,.186,.31,LATON,{x:-.218,y:4.26+1.2*(l-1),n:9});
    }
    const p=(a,b)=>{
      const t=PI*2*b;
      const r=.225+.052*sin(23*a)+.029*sin(7*t+4*a);
      return [-2.28+4.76*a,4.12-.4*a+r*sin(t),.32+r*cos(t)];
    };
    for(let j=0;j<9;j++)lamina(m,4,10,(a,b)=>p((j+a)/9,b),j%2?CORAL:CREMA,.018);
    for (const u of [.17,.79]) {
      const [a,b,c]=p(u,0);
      for (let i=0;i<3;i++)m.pon(new T.TorusGeometry(.313,.031,5,12),SOGA,
        {x:a+i*.067,y:b,z:c-.216,ry:PI/2,rx:.114});
    }
    for(let i=0;i<3;i++){
      const a=-2.67+i*1.48;
      m.pon(new T.TorusGeometry(.216,.047,6,14),LATON,{x:a,y:-.685,z:1.768,rx:.278});
      m.cil(.19,.19,.062,MAR,{x:a,y:-.685,z:1.749,rx:PI/2+.278,n:14});
    }
    m.bloque(1.36,1.02,1.44,tabla,{x:-2.27,y:.63,r:.094});
    m.bloque(1.58,.15,1.62,CREMA,{x:-2.27,y:1.17,r:.067});
    for(let l=-1;l<=1;l++)m.bloque(.298,.39,.11,MAR,{x:-2.27+.387*l,y:.741,z:.715,r:.067});
    m.cil(.087,.087,1.87,tabla,{x:1.93,y:1.03,z:.89,n:8});
    m.cil(.207,.113,.226,BRONCE,{x:1.93,y:2.37,z:.89,n:8});
    m.cil(.178,.198,.136,BRONCE,{x:1.93,y:1.953,z:.89,n:8});
    for (let j=0;j<17;j++) {
      const d=-3.28+az()*5.83;
      m.caja(.16+az()*.36,.019,.02,j%3?CREMA:MIEL,{x:d,y:-.34+az()*.12,z:1.836,rz:(az()-.5)*.36});
    }
  });
  v.esfera(.201,'#ffdb87',{x:x+2.06,y:y+2.088,z:z+.872,sy:1.29,n:7});
}
function varadero(m,arena,orillaEn) {
  const x=-81.32,z=orillaEn(x), zs=z-5.66,h=arena(x,zs)+.34;
  const en=(u,l)=>[x+l,mezcla(h,-.71,u),zs+7.17*u];
  for(const l of lados){
    const a=en(0,l*1.07),b=en(1,l*1.07);
    m.tubo([a,b],.108,ROBLE,{n:7,tramos:3});
    for(const f of [0,.49,.86]) {
      const [x,y,z]=en(f,l*1.33);
      m.cil(.137,.128,1.95,tabla,{x,y:y-.17,z,n:9});
      m.cil(.15,.15,.071,LATON,{x,y:y+.779,z,n:10});
      for(let i=0;i<3;i++)m.cil(.149,.149,.067,SOGA,{x,y:y+.46+i*.073,z,n:9});
    }
    m.tubo([en(0,l*1.33),en(.49,l*1.33),en(.86,l*1.33)].map(([x,y,z])=>[x,y+.55,z]),.04,cuerda,{n:5,tramos:10});
  }
  for(let i=0;i<16;i++) {
    const [x,y,z]=en(i/15,0);
    m.cil(.136,.136,2.39,tabla,{x,y:y+.074,z,rz:PI/2,n:8});
    for(const l of lados)m.cil(.109,.109,.027,i%2?CREMA:SOL,{x:x+l*1.188,y:y+.074,z,rz:PI/2,n:8});
  }
}
export function orilla(m,v,{arena,orillaEn}) {
  varado(m,v,arena(x,z));
  varadero(m,arena,orillaEn);
}
