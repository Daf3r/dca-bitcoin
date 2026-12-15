// Las trayectorias se prueban con las proporciones que usa el paisaje.
// Un fotograma de muestra no descubre los cruces fugaces al volver a casa.
import assert from 'node:assert/strict';
import {reparto,cajaVecino} from '../app/static/arte-vecinos.js';
import {sitiosPueblo,lugaresPueblo} from '../app/static/arte-pueblo.js';
import {programaCalle,coreografia,instante} from '../app/static/calle-viva.js';

const encuadres=[
  ['tel',320,606,514,50],['tel',360,670,570,59],['tel',390,764,600,55],['tel',430,776,611,58],
  ['tab',768,826,670,88],['acostado',844,378,283,350],['esc',1360,768,697,412],
  ['esc',1920,940,810,560],['esc',2560,1290,1000,610],
];
const fiestas=Array.from({length:8},(_,i)=>['12-'+(i+16),19]);
const fechas=[['10-12',10],['12-14',16],...fiestas,['12-24',12],['04-05',14,'lluvia'],['01-01',0],['12-24',23.95]];
let plazas=0,pares=0;
for(const [forma,W,H,by,bx] of encuadres)for(const sol of [-1,1])for(const patio of [true,false]){
  const pts=forma==='tel'?[[55,by],[232,by-81],[120,by-191],[242,by-304]]:[];
  const s=sitiosPueblo({W,H,forma,by,bx,pts,techo:156,sol,alza:true,patio});
  const l=lugaresPueblo(s);
  if(!l.kiosko||!l.pino)continue;
  plazas++;
  const u=l.kiosko[2];
  // El partido se lee con las mochilas, las manos y la pelota enteras.
  for(const hilos of [0,3,6]){
    const ronda=reparto(l,'tarde',{hilos});
    const chicos=ronda.filter(v=>v.t.startsWith('osezno')).map(cajaVecino);
    const pelota=cajaVecino(ronda.find(v=>v.t==='pelota'));
    assert.equal(chicos.length,5,'todos los niños juegan en la plaza');
    for(let j=0;j<chicos.length;j++){
      const q=chicos[j];
      if(j)assert.ok(q.x0>=chicos[j-1].x1+.12*u,`${W} px · espacio entre compañeros ${j}`);
      if(pelota.x1>q.x0&&pelota.x0<q.x1)assert.ok(pelota.y0>q.y1,'pelota delante del grupo');
    }
  }
  const calle={W,H,yg:s.yg,u,centro:(l.pino.x0+l.pino.x1)/2,iglesia:l.atrio[3]?.[0],kiosko:l.kiosko,
    puertas:l.umbrales.map(c=>c.puerta[0]),umbrales:l.umbrales,fuente:l.fuente,escuela:l.escuela?.lado,
    portal:l.nacimiento,limites:l.borde};
  for(const [md,h,clima] of fechas){
    const p=programaCalle('2026-'+md,h,clima);
    const obra=coreografia(calle,p);
    const roles=new Set();
    for(let i=0;i<620;i++){
      const t=i/10;
      const osos=instante(obra,t,t).filter(v=>v.luz>.27&&v.tipo!=='gato');
      for(const v of osos){
        roles.add(v.rol);
        for(const otro of osos){
          if(otro.rol<=v.rol)continue;
          // Ojos, orejas y mejillas de pintarFigura en la escala de cada oso.
          const dx=(otro.x-v.x)/u,dy=(otro.y-v.y)/u-6.46*(otro.k-v.k);
          const margen=Math.hypot(dx,dy*1.16)/((v.k+otro.k)/2);
          const abrazo=v.abrazo>0&&otro.abrazo>0;
          if(margen<(abrazo?5.3:5.54)){
            assert.fail(`${W} px · ${p.motivo} ${md} a los ${t} s · ${v.tipo} y ${otro.tipo} · ${margen.toFixed(2)}`);
          }
          pares++;
        }
      }
    }
    assert.ok(roles.size>=(p.motivo==='posada'?4:3),'se conserva todo el reparto de '+p.motivo);
  }
}
assert.ok(plazas>=18&&pares>100000);
console.log(`328–329 · ${plazas} plazas, ${pares} pares de caras en 62 segundos por turno`);
