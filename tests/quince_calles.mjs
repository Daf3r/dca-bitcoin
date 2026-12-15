// Las trayectorias se prueban con las proporciones que usa el paisaje.
// Un fotograma de muestra no descubre los cruces fugaces al volver a casa.
import assert from 'node:assert/strict';
import {reparto,cajaVecino,COSAS} from '../app/static/arte-vecinos.js';
import {sitiosPueblo,lugaresPueblo,altoAtrio} from '../app/static/arte-pueblo.js';
import {programaCalle,coreografia,instante} from '../app/static/calle-viva.js';

const encuadres=[
  ['tel',320,606,514,50],['tel',360,670,570,59],['tel',390,764,600,55],['tel',430,776,611,58],
  ['tab',768,826,670,88],['acostado',844,378,283,350],['esc',1360,768,697,412],
  ['esc',1920,940,810,560],['esc',2560,1290,1000,610],
];
// Una calle más honda no puede desplazar la iglesia a la parcela del aula.
for(const W of [320,360,375,390,430]){
  const u=Math.min(2.4,W/168),H=490,by=H-altoAtrio(u,true),bx=W*.14;
  const s=sitiosPueblo({W,H,forma:'tel',by,bx,pts:[[bx,by],[.73*W,by-35]],techo:190,
    sol:1,alza:true,patio:true,lago:{cx:.82*W,rx:.16*W}});
  const l=lugaresPueblo(s);
  assert.equal(s.iglesia?.x,4,'campanario a la izquierda a '+W);
  assert.ok(l.umbrales.some(c=>c.aula)&&l.umbrales.some(c=>c.horno),'aula y horno a '+W);
}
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
  // Durante la mejenga el perro se aparta del corral sin perder el partido.
  const perro=reparto(l,'tp-mejenga',{dia:'2027-02-14',hora:15.5,escuela:false}).find(v=>v.t==='perroEchado');
  assert.ok(perro, W+' px · el perro sigue en la plaza');
  const caja=cajaVecino(perro),aves=l.ocupado[1];
  assert.ok(caja.x0>=aves.x1||caja.x1<=aves.x0||caja.y0>=aves.y1||caja.y1<=aves.y0,W+' px · el perro no se echa sobre las aves');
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
  const calle={W,H,yg:s.yg,u,fondo:s.fondoCalle,centro:(l.pino.x0+l.pino.x1)/2,iglesia:l.atrio[3]?.[0],kiosko:l.kiosko,
    puertas:l.umbrales.map(c=>c.puerta[0]),umbrales:l.umbrales,fuente:l.fuente,escuela:l.escuela?.lado,
    portal:l.nacimiento,limites:l.borde};
  if(patio){
    // Delante del mostrador pasa el reparto. El gato usa los adoquines bajos.
    for(const [turno,md,h] of [['tarde','12-15',15],['tp-posada','12-19',19],['mananaLibre','12-15',8],['salida','03-03',12],['fresca','12-19',20],['tp-mejenga','03-08',15.5]]){
      const dia='2026-'+md;
      const todos=reparto(l,turno,{dia,hora:h,disfraz:true});
      const estaticos=todos.filter(v=>!COSAS.has(v.t));
      const obra=coreografia({...calle,presentes:()=>todos},programaCalle(dia,h,'despejado',turno));
      for(let i=0;i<620;i+=2){
        const t=i/10;
        const grupo=instante(obra,t,t).filter(v=>v.luz>.27);
        for(const a of grupo){
          const gato=a.tipo==='gato';
          const frente=a.y+u*.63;
          assert.ok(frente<=s.yg+s.fondoCalle,'patas en el empedrado');
          for(const v of estaticos){
            const k=v.k*(v.s??1);
            const dx=Math.abs(v.x-a.x);
            if(dx>2.14*k+3.1*a.k*u)continue;
            const barbilla=v.y-2.75*k;
            const frenteOso=a.y-(gato?4.2:9.48)*a.k*u;
            if(frenteOso<barbilla)assert.fail(`${W} px · ${turno} · ${t} s · ${a.tipo} cubre a ${v.t}`);
          }
          if(gato)for(const v of grupo)if(v!==a&&Math.abs(v.x-a.x)<5*u){
            assert.ok(a.y-4.2*a.k*u>=v.y,'el gato deja paso a '+v.tipo);
          }
        }
      }
    }
  }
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
console.log(`328–330 · ${plazas} plazas, ${pares} pares de caras en 62 segundos por turno`);

// Viernes de pupusas. La copa del árbol de la primera compra ocupa el
// final de la calle. La fila completa cabe a su izquierda.
const puesto={calle:[[390,709,3.44]],borde:[14,425],ocupado:[
  {x0:382,x1:446,y0:658,y1:697},{x0:240,x1:261,y0:691,y1:703},
]};
const clientes=reparto(puesto,'pupusas',{dia:'2027-02-12',hora:19}).filter(v=>!COSAS.has(v.t));
assert.equal(clientes.length,6,'la fila tiene sitio aunque el árbol tape el final de la calle');
const fila=clientes.map(cajaVecino).sort((a,b)=>a.x0-b.x0);
for(let i=0;i<fila.length;i++){
  const b=fila[i];
  assert.ok(b.x0>261&&b.x1<382,'la fila respeta la copa y los animales');
  if(i)assert.ok(b.x0>fila[i-1].x1,'hay sitio entre clientes');
}

for (const turno of ['nb-cena','f31-cena']) {
  const cena=reparto({...puesto,forma:'esc'},turno);
  const brinda=cena.find(v=>v.actor==='brinda');
  const mesa=cena.find(v=>v.t==='mesa');
  assert.ok(mesa&&brinda,'la familia brinda en '+turno);
  assert.ok(cajaVecino(brinda).x0>cajaVecino(mesa).x1,'el brazo queda al lado de la mesa');
  assert.ok(cajaVecino(brinda).x1<382,'el brindis no se pierde detrás del árbol');
}

// Al salir de misa, el adulto y el pequeño caminan juntos incluso
// cuando la copa del árbol ocupa la esquina de su calle.
const misa=reparto(puesto,'nb-misa',{dia:'2026-12-24',hora:21,disfraz:true});
const chico=misa.find(v=>v.t==='osezno'), mayor=misa.find(v=>v.t==='vecino');
assert.ok(mayor&&chico?.disfraz,'el vecino acompaña al osezno de la misa');
assert.ok(cajaVecino(chico).x1<cajaVecino(mayor).x0&&cajaVecino(mayor).x1<382,'ambos se ven antes del árbol');
