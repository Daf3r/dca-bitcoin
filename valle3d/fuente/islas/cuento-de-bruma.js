// La última página se dobla. Runa hace una avioneta con el marcapáginas,
// el pequeño le abre una pista y Puppy bate las patas antes de dormirse.
import * as T from 'three';
import { capas, entre } from './tres-lugares.js';
import { quienesNavegan } from './guiones-mundo.js';
import { libroGrande } from './tres-cosas.js';
import { enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { paso, tope } from './util.js';
import { angulo, palma, gesto, PONE } from './lancha-del-correo.js';

const A = new T.Vector3(), B = new T.Vector3(), { PI, sin } = Math;
const abre = c => entre(51,52.3,85,87,c);
const alas = c => entre(57,59,70,72,c);
const ALTA = { ...V.alas, en: [45, 64, 9] };
const aleteo = c => .5 + .5*sin(c*5.4);

function pueblo(g, { hoy, reloj }) {
  // La abuela ve el vuelo, se ríe y hace sitio a su nieto en la banca.
  const banco = g.estan.abuela, antes = banco[3];
  g.estan.abuela = [...banco];
  g.estan.abuela[3] = (t, s) => {
    const h = antes(t,s), demora = quienesNavegan(s.obj)?.pueblo?.demora ?? 0;
    const c = ((reloj(t)%86400)+86400)%86400 - (hoy().ratos?.siesta?.c0 ?? 0) - demora;
    if (!Number.isFinite(c)) return h;
    const k = abre(c);
    h.gira -= .68*k;
    h.ladea += .065*alas(c)*sin(c*4);
    h.baja += .18*k;
    return h;
  };
}
function antes({ c, puppy, peque, hermanos }) {
  const k = abre(c);
  if (!k) return;
  const bate = alas(c)*aleteo(c);
  const deja = [peque, puppy].map((o, i) => gesto(o,k,{
    duerme: 0, baja: .09, gira: -.26, cielo: .25*bate, mece: .22*sin(c*4+i),
    cola: .8, brinca: 0, manos: [0,1].map(() => [V.alas,ALTA,bate]),
  }));
  const quita = gesto(hermanos[2],k,{ gira: -.37, baja: .16, duerme: 0, manos: [V.senala,V.asombra] });
  return () => { for (const f of deja) f?.(); quita?.(); };
}
function accion({ s, c, t, k, peque, puppy, toca, gesto: h, objeto, recuerdos }) {
  const a = abre(c), vuelo = entre(55,56,76,78,c);
  const lee = k*(1-vuelo);
  h.manos[1] = capas([h.manos[1],1-a], [PONE,a]);
  h.gira += k*(.23*a-.36*lee);
  h.baja += .33*lee;
  h.ladea = k*.079*sin(2*t);
  s.anima(t,h);
  // Abre el mismo álbum que leen los hermanos en el islote. El lomo
  // sigue la palma y la otra mano deja la página al soltar el avión.
  const leeYa = entre(39,40.2,113,114.2,c);
  if (!leeYa) return;
  const libro = objeto('El cuento de bruma', () => {
    const { grupo, mueve } = libroGrande();
    grupo.userData.abre = mueve;
    return enCapa(grupo);
  });
  s.suelta(1-leeYa);
  const abierto = entre(40.2,41.8,111,113,c);
  libro.userData.abre(abierto);
  libro.scale.setScalar(.0205*leeYa);
  libro.rotation.set(-.12,s.obj.rotation.y,0,'YXZ');
  toca(s,0,s.obj.localToWorld(A.set(-10,26+15*abierto,35-3*abierto)),[.64,.1,.72],[0,1,0],leeYa,4.8);
  palma(s,0,libro.position);
  libro.position.y += .04;
  libro.localToWorld(B.set(22,-1,2));
  toca(s,1,B,[-.17,.08,1],[0,1,0],abierto*(1-a),4.8);
  if (!a) return;
  const avion = objeto('El marcapáginas', () => recuerdos('avion','tela'));
  peque.obj.rotation.y = angulo(peque.obj.rotation.y,-.82,a);
  puppy.obj.rotation.y = angulo(puppy.obj.rotation.y,-.71,a);
  const da = tope((c-58)/3.3), vuelve = tope((c-70)/4.5), v = da - vuelve;
  const alto = 4*v*(1-v);
  toca(s,1,A.set(-40.07,1.51+.077*sin(c*2),108.65),[.63,.15,.76],[0,1,0],a,4.8);
  toca(peque,0,B.set(-39.62,.95+.055*aleteo(c),108.91),[-.77,0,.64],[0,1,0],a,4.8);
  palma(s,1,A);
  palma(peque,0,B);
  // Primero lo aparta del hocico, después empieza a ganar altura.
  // El pequeño levanta la vista mientras lo vuelve hacia la abuela.
  peque.huesos[2].rotation.x -= .23*v;
  avion.position.lerpVectors(A,B,v);
  avion.position.y += .017 + alto*alto*(1.19+.12*sin(t*2.1));
  avion.position.x -= alto*.18;
  avion.position.z += alto*(c<67 ? 1.03 : 1.61);
  avion.rotation.set(.16*sin(2*PI*v),PI*(1-paso(67,69.5,c)),-.34*sin(PI*2*v));
  avion.scale.setScalar(.85*entre(53,55,77,79,c));
}
export const cuentoDeBruma = {
  quien: 'runa', lugar: 'siesta', plaza: 'siestaTres', arco: 30,
  // El fondo deja cielo tras las cifras y aire entre la banca y Peque.
  plano: [[-26.56,15.37,141.58], [-32.27,4.32,105.63], 25.55],
  ruta: [45.09,44.92,-6.07, -43.78,111.42, -41.23,107.91, .72],
  // Llegan al segundo 45, con seis de margen antes del vuelo.
  horario: [11,155,45], pueblo, antes, accion,
};
