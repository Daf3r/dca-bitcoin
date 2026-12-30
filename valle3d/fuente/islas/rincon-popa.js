import { M, ROBLE, NOGAL, PINO, MIEL, LATON, BRONCE, SOGA, TURQ, CREMA, HIERRO } from './paleta.js';
import { PISOS, radio, fondo, suelo } from './forma.js';
import { ambos } from './astillero.js';
import { tarima, ojo, barril, escala, rollo, soga } from './enseres-barco.js';
import { tender } from './telas.js';

export function hamaca(m,l,d,h,c) {
  const punto = (u,v) => {
    const a = 2*u-1, b = 2*v-1, curva = Math.max(0,(Math.abs(a)-.39)/.61);
    const ancho = (1-a**6)*d*.5;
    return [a*l*.5,h*(curva*curva-1)+.36*b*b*(1-a*a),b*ancho,u*l,v*d];
  };
  for (let i = 0; i < 9; i++) m.paño(24,2,(u,v) => punto(u,(v+i)/9),i%2 ? CREMA : c,M.lona);
  for (const v of [0,1]) {
    m.curva(Array.from({length:19},(_,i) => punto(i/18,v).slice(0,3)),.046,SOGA,M.cuerda,4,18);
  }
}
function mancuerna(m,s) {
  m.palo([-s*1.886,0,0],[s*1.886,0,0],s*.124,HIERRO,M.hierro,7);
  for (const a of ambos) {
    barril(m,[s*.878*a,0,0],s,false,[0,0,-a*Math.PI/2]);
    m.aro([a*.761*s,0,0],.126*s,.038,BRONCE,M.laton,[0,Math.PI/2,0],9,4);
  }
}
function pesas(m) {
  tarima(m,PISOS.pesas);
  let anterior;
  for (const x of [13.154,15.5,17.846]) {
    const q = [x,41.026,-20.384];
    m.palo([x,39.83,-20.384],q,.092,ROBLE);
    m.bola(q,.113,BRONCE,M.laton);
    if (anterior) soga(m,anterior,q,.196,.059);
    anterior = q;
  }
  m.en([15.5,40.377,-19.78],null,() => mancuerna(m,.72));
}
function detras(x,y) {
  let a = -9, b = -30;
  for (let j = 0; j < 16; j++) {
    const z = (a+b)*.5;
    if (radio(x,z) < 1 && fondo(x,z) <= y) a = z;
    else b = z;
  }
  return a;
}
function trasera(t,m) {
  // El timón de cola mide siete metros bajo el balcón.
  m.cilindro([1.25,35.478,-10.27],.262,7.48,ROBLE);
  m.talla([1.237,34.832,-10.27],[[.07,3.434],[-1.39,2.984],[-2.46,1.817],[-2.27,-.374],
    [-1.452,-2.37],[.067,-3.451]],.365,MIEL,M.tablas,null,.072);
  m.curva([[-.131,37.859,-10.27],[-1.207,36.655,-10.27],[-1.006,34.463,-10.27],
    [-.216,32.46,-10.27],[1.283,31.39,-10.27]],.162,ROBLE,M.madera,7,14);
  for (const h of [33.78,35.55,37.22]) {
    m.cilindro([1.25,h,-10.27],.336,.237,BRONCE,M.laton);
    m.caja([.286,h,-10.27],[2.064,.157,.557],BRONCE,M.laton);
    if (h>34) m.palo([1.27,h,-10.27],[6.38,h+.63,-10.27],.194,ROBLE);
  }
  const x = 28.1, y = 35.26, z = detras(x,y)-.57;
  m.caja([x,y,z],[7.7,1.297,.35],ROBLE,M.madera,.113);
  m.caja([x,y,z-.19],[7.347,.98,.084],PINO,M.madera,.038);
  for (const s of ambos) {
    m.palo([x+3.47*s,y,z+.35],[x+3.47*s,y,z+2.34],.093,ROBLE);
    m.bola([x+3.49*s,y,z-.268],.104,LATON,M.laton);
  }
  for (const a of [22.4,28.1,33.8]) {
    const h = 32.52, b = detras(a,h);
    m.palo([a,h,b+.92],[a,h,b-.35],.829,ROBLE,M.tablas,14);
    m.en([a,h,b-.37],[0,Math.PI,0],() => m.en([0,0,0],[.81,0,0],() => ojo(m,[0,0,0],.803)));
  }
  const izq = [24.01,43.72,-21.16], der = [30.42,43.83,-21.16];
  for (const [x,y,z] of [izq,der]) {
    const h = suelo(x,z);
    m.palo([x,h-.491,z],[x,y+.065,z],.091,ROBLE);
    m.bola([x,y+.115,z],.138,LATON,M.laton);
    rollo(m,[x,h+.075,z+.5]);
  }
  tender(t,m,izq,der);
  const a = detras(38,36.35)-.37;
  escala(m,[38,29.51,a-.34],[38,37.19,a],.93);
  for (const s of ambos) m.palo([38+.464*s,37.19,a],[38+.464*s,37.61,a+1.18],.086,NOGAL);
}
export function popa(t) {
  for (const l of ambos) {
    const pesa=t.pieza(l<0?'pesa de babor':'pesa de estribor',m=>mancuerna(m,.431),
      [15.44 + 1.57*l,40.228,-17.82 - .419*l],()=>{});
    pesa.rotation.y=Math.PI/2+(l<0 ? .84 : .38);
  }
  t.pieza('pesas y timón de cola',m => {
    pesas(m);
    trasera(t,m);
    tarima(m,PISOS.hamaca);
    for (const s of ambos) {
      m.palo([14+s*2.46,42.299,-7.65],[14+s*2.46,45.653,-7.65],.163,ROBLE);
      m.cilindro([14+s*2.46,45.4,-7.65],.184,.237,SOGA,M.cuerda);
      m.bola([14+s*2.46,45.704,-7.65],.207,BRONCE,M.laton);
    }
  });
  t.pieza('hamaca',m => hamaca(m,4.92,2.119,1.96,TURQ),[14,45.4,-7.65],
    (obj,reloj,e) => { obj.rotation.x = .136*e.viento*Math.sin(reloj*1.227); });
}
