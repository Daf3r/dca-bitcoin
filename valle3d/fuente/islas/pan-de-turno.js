// Puppy ya lleva la bandeja y ha servido a los cuatro. Entre dos bocados
// le da la vuelta al último pan de la hornada y se lo devuelve al cocinero.
import * as T from 'three';
import { capas, entre } from './tres-lugares.js';
import { tope } from './util.js';
import { TOMA as V } from './gestos.js';
import { angulo, palma, PONE } from './lancha-del-correo.js';

const A = new T.Vector3(), B = new T.Vector3(), { sin, PI } = Math;
function turno(c, tandas, desde) {
  for (const v of tandas) {
    const a = v.come - 55, b = v.come + 63;
    if (a > 0 && a >= desde && b < v.fin && c >= a && c < b) return [a,b];
  }
}
function accion({ s, t, k, w, puppy, toca, objeto, panecillo, gesto: h }) {
  const u = w-55;
  const sirve = entre(-24,-21,-6,-3,u), masa = entre(3,4,11,12,u);
  const menea = .5-.5*sin(u*5.2), sal = entre(12.1,14,21.4,23.4,u);
  const prueba = entre(23,24,29,30,u), rie = entre(29,30,33,34,u);
  const come = prueba*(.87+.13*sin(u*7));
  h.gira += k*(.42*sal-.26*masa-.43*prueba);
  h.baja += .34*masa + .13*come + .1*sirve;
  h.ladea = .13*rie*sin(6*u);
  h.prepara += .64*masa*menea;
  h.manos[0] = capas([h.manos[0], 1-k], [V.abre, sirve], [PONE,k*(1-come)], [V.boca,come]);
  // Guarda la tapa al acabar el reparto, antes de que Puppy vuelva a su asiento.
  s.suelta(1-entre(-6,-3,30,32,u));
  h.manos[1] = capas([h.manos[1],1-k], [PONE, k*(1-masa)], [V.agarra, masa]);
  s.anima(t,h);
  if (u < 2 || u > 29.3) return;
  const pan = objeto('El último pan', () => {
    // La corteza de la panadera se dibuja en medidas de oso. La malla
    // lleva ese grano mientras su grupo conserva la escala de la plaza.
    const g = panecillo('corteza'), m = g.children[0];
    m.geometry.scale(32,32,32);
    m.scale.setScalar(1/32);
    return g;
  });
  // Palma abierta debajo. La otra amasa en el centro de la corteza
  // siguiendo su grosor en cada presión y levantándose entre toques.
  const queda = entre(2,3.3,24,29.3,u);
  if (prueba) {
    // La miga que queda marca la distancia al labio. Al masticar
    // retira la mano un poco y vuelve por el siguiente bocado.
    s.huesos[2].localToWorld(B.set(-2,8.25,32.3+8.15*queda+15*(1-come)));
    B.y -= .188*queda;
    toca(s,0,B,[.94,0,.34],[0,1,0],prueba,4.8);
  } else if (masa) toca(s,0,s.obj.localToWorld(A.set(-2,31.6,33.7)),[.98,0,.2],[0,1,0],masa,4.8);
  else toca(s,0,A.set(-39.72,1.48+.093*sin(2.8*u),106.06),[.94,.09,-.33],[0,1,0],sal,4.8);
  palma(s,0,A);
  A.y += .188*queda - .08*masa*menea;
  if (masa) {
    B.copy(A);
    B.y += .109 + .31*(1-menea);
    toca(s,1,B,[-.35,0,.94],[0,-1,0],masa,4.8);
  }
  if (sal && puppy.obj.visible) {
    // La bandeja ya está puesta. Puppy se gira en su asiento y ataja
    // con la patita libre. El giro se acaba antes del próximo bocado.
    const vuelta = entre(17.2,17.6,18.2,18.6,u);
    puppy.obj.rotation.y = angulo(puppy.obj.rotation.y,-.85,sal);
    puppy.huesos[2].rotation.x -= .23*vuelta;
    toca(puppy,0,B.set(-39.29,1.64+.1*sin(4*u),104.88),[-.8,.1,.57],[0,1,0],sal,4.8);
    palma(puppy,0,B);
    B.y += .181;
    const pase = tope((u-14.5)/1.12) - tope((u-19.6)/1.15);
    A.lerp(B,pase);
    const aire = tope((u-17)/1.78);
    A.y += 3.3*pase*(1-pase) + 4.65*aire*(1-aire);
    A.x -= 1.13*aire*(1-aire);
    A.z += 1.04*pase*(1-pase) + 1.27*aire*(1-aire);
    pan.rotation.z = 2*PI*(aire+pase);
  } else pan.rotation.z = 0;
  pan.position.copy(A);
  const l = 1.41*queda;
  pan.scale.set(l*(1+.22*masa*menea), l*(1-.45*masa*menea), l);
}

export const panDeTurno = {
  quien: 'santi', lugar: 'comen', plaza: 'comen', arco: 28,
  // Visto desde la derecha, el fondo deja espacio para el saldo y
  // se ve al cartero entre los dos comensales de la izquierda.
  plano: [[-28.88,12.5,129.99], [-33.35,4.93,104.1], 29.6],
  ruta: [45.74,44.08,-4.48, -41.75,110.36, -40.73,105.04, .62],
  // El cartero, detrás de la banca del quiosco, fuera del pase. (902) Junto a la mesa, el chiquitín y el de la camisita le tapaban la cara.
  pueblo(g) { g.estan.cartero = [-39.9,96.9,.35,...g.estan.cartero.slice(3)]; },
  turno, accion,
};
