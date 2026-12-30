// Los posaderos se quedan en tierra y las aves comparten la malla
// articulada de la gaviota del reparto. La quietud detiene el mismo reloj.
import * as T from 'three';
import { altura } from './terreno.js';
import { paso } from './forma.js';
import { M, NOGAL, ROBLE, SOGA } from './paleta.js';
import { gaviota } from './vida-marina.js';

// Reloj del Libro en segundos, independiente del brillo de la escena.
// Posadero, escala, rumbo sobre la tabla, salida, regreso, segundos de
// maniobra y recorrido por el prado, la laguna y el borde del mar.
const nidos=[
  [15.1,44.7,.73,1.55,4*3600+43*60,18*3600+19*60,6.8,
    [[30,69],[43,54],[34,39],[38,25],[34,11],[25,7],[21,15]]],
  [17.41,45.87,.61,-1.793,4*3600+51*60,18*3600+32*60,7.5,
    [[22,21],[31,29],[34,49],[23,56],[8,49],[-10,32],[-23,38],[-14,57],[7,69]]],
  [54.43,28.65,.76,2.961,5*3600+4*60,18*3600+25*60,7.2,
    [[24,26],[22,13],[32,6],[41,15],[39,40],[47,60],[69,61],[85,42],[81,32]]],
  [56.97,29.61,.62,1.387,4*3600+57*60,18*3600+48*60,6.4,
    [[57,61],[30,51],[23,37],[37,27],[64,23],[77,10],[66,-2],[54,1]]],
  [28.7,-19.88,.7,2.746,5*3600+16*60,18*3600+40*60,7.8,
    [[-5,-24],[-24,-12],[-35,4],[-27,17],[-16,6],[-11,-23],[7,-37],[31,-42],[51,-46],[61,-37],[56,-27]]],
];

export function posaderos(m) {
  for(const [x,z] of nidos) {
    const y=altura(x,z);
    m.cilindro([x,y+.63,z],[.204,.143],2.24,ROBLE,M.madera,8);
    m.caja([x,y+1.74,z],[1.13,.146,.51],NOGAL,M.madera,.033);
    for(const h of [1.39,1.49]) m.cilindro([x,y+h,z],.19,.086,SOGA,M.cuerda,9);
  }
}

// La curva solo se prepara cuando cambia la excursión. La distancia recorrida
// se mide a lo largo del arco, de modo que el ritmo no depende del encuadre.
function vuelo(p,nido,i) {
  const [x,z,s,a,amanece,ocaso,dura,ruta]=nido;
  const inicio=new T.Vector3(x,altura(x,z)+1.813+.394*s,z);
  // En la costa se cruzan las dos aproximaciones. Las dos aves repiten
  // ciclos de 90 s, con las salidas separadas 30 s y los descansos de 10 a 20.
  const costa=i===2||i===3;
  const vuelta=costa?90:(ocaso-amanece)/Math.round((ocaso-amanece)/(83+7*i));
  const toma=new T.Vector3(), sale=new T.Vector3();
  const alto=16.84+i*2.57;
  const extremo=(d,h)=>new T.Vector3(x+d*Math.cos(a),h,z+d*Math.sin(a));
  let anterior, curva, entrada, antes, largo, aire, pies, batir;

  function recorre(k) {
    anterior=k;
    const puntos=[inicio,extremo(6,inicio.y+5),extremo(17,alto)];
    // Al norte, salir por el lado del mar evita rozar el frutal vecino.
    if(i===4) {
      puntos[1].z-=6.79;
      puntos[2].z-=11.27;
    }
    for(const [j,[u,v]] of ruta.entries()) {
      const giro=k*2.4+j*1.83+i;
      puntos.push(new T.Vector3(u+2.87*Math.sin(giro),alto+.47*Math.cos(giro),v+2.91*Math.cos(giro)));
    }
    puntos.push(extremo(-17,alto),extremo(-6,inicio.y+3.2),inicio);
    curva=new T.CatmullRomCurve3(puntos);
    curva.arcLengthDivisions=(puntos.length-1)*16;
    const d=curva.getLengths();
    largo=d.at(-1);
    entrada=d[32];
    antes=d.at(-33);
  }

  gaviota(p,{
    nombre:'Gaviota del prado '+(i+1),inicio:inicio.toArray(),
    mover(g,t,e) {
      const hoy=((e.segundo??(36000+t))%86400+86400)%86400;
      const desde=hoy-amanece, k=Math.floor(desde/vuelta), u=desde-k*vuelta;
      // El último vuelo acaba a la hora de dormir. Durante el día se toma
      // descansos de distinta duración sobre su propia tabla.
      const respiro=Math.sin(4.31*k+i);
      const pausa=ocaso-hoy<=vuelta-u+.001?0:costa?15+5*respiro:20+8*respiro;
      const resta=vuelta-pausa-u, sube=u<resta;
      const fase=Math.min(1,Math.min(u,resta)/dura);
      g.scale.setScalar(s);
      if(desde<0 || hoy>=ocaso || resta<=0 || e.quieto) {
        aire=batir=0;
        pies=1;
        g.position.copy(inicio);
        g.rotation.set(0,-a,0,'YXZ');
        return;
      }
      if(anterior!==k) recorre(k);
      // Acelera desde el poste y frena hasta velocidad cero. La derivada
      // al unirse con el planeo coincide con la velocidad de crucero.
      const vel=(antes-entrada)/(vuelta-pausa-2*dura);
      const r=paso(.14,1,fase), f=Math.max(0,(fase-.14)/.86);
      const d=fase===1 ? entrada+vel*(u-dura) :
        (sube?0:largo)+(sube?1:-1)*(r*(sube?entrada:largo-antes)+vel*dura*.86*f*f*(f-1));
      curva.getPointAt(d/largo,g.position);
      curva.getPointAt(Math.max(0,(d-.62)/largo),toma);
      curva.getPointAt(Math.min(1,(d+.62)/largo),sale);
      const dx=sale.x-toma.x, dz=sale.z-toma.z;
      const giro=dx*(g.position.z-toma.z)-dz*(g.position.x-toma.x);
      aire=paso(.01,.155,fase);
      pies=1-paso(.18,sube?.46:.69,fase);
      // Al llegar abre las alas por encima del dorso, echa el pecho
      // hacia atrás y saca las patas. El último aleteo es antes del apoyo.
      const freno=(sube?0:paso(1,.37,fase))*paso(.14,.34,fase);
      const bate=paso(-.29,.35,Math.sin(.59*t+i))*(1-freno);
      batir=aire*(.085+.66*freno+Math.sin((8.6-.23*i)*t+i)*.53*Math.max(bate,sube?1-fase:0));
      const mira=paso(.14,.32,fase);
      const rumbo=Math.atan2(-dz,dx), cambio=rumbo+a;
      const ladeo=T.MathUtils.clamp(giro*5.9,-.51,.51)*mira;
      g.rotation.set(ladeo,-a+mira*Math.atan2(Math.sin(cambio),Math.cos(cambio)),
        .39*freno+.28*(sale.y-toma.y)*mira,'YXZ');
    },
    aleteo(g,t,lado) {
      g.rotation.set(-lado*(.21+batir),-lado*(1-aire)*1.14,0,'YXZ');
      g.scale.z=.51+.49*aire;
    },
    patas(g) { g.rotation.z=-1.29*(1-pies); },
  });
}

export function bandada(t) {
  nidos.forEach((nido,i)=>vuelo(t,nido,i));
}
