// La regla de mareas. Mientras el guía marca la altura en la escuela,
// Ferran y el de la camisita fijan la pieza de latón que indica hasta
// dónde llegó el agua. El más chico se aparta, cuenta y da la señal.
import * as T from 'three';
import { entre, capas, pisoAbajo } from './tres-lugares.js';
import { TOMA as V } from './gestos.js';
import { paso, Modelo, mezcla } from './util.js';
import { palma, angulo, tramo, gesto, pieza, PONE } from './lancha-del-correo.js';

const M = new T.Matrix4(), A = new T.Vector3(), B = new T.Vector3(), INI = 111, FIN = INI + 144;
const LLEVA = { ...PONE, en: [16, 29, 34] };
const RECOGE = { ...V.vaso, en: [14,48,21], polo: [32,36,-3] };
const SUJETA = { ...V.vara, en: [40,34,12] };
const { sin, cos, PI } = Math;
function regla() {
  const m = new Modelo();
  m.bloque(2.46, .155, .50, '#df934b', { y: .078, r: .048, de: 'tabla' });
  m.bloque(2.28, .088, .027, '#226683', { z: .251, y: .093, de: 'pintura' });
  for (let i = -8; i <= 8; i++) {
    m.caja(.034, .014, i % 4 ? .13 : .31, '#fffae3', { x: i*.132, y: .157, z: i%4 ? .14 : .05, de: 'pintura' });
  }
  for (const x of [-1, 1]) m.cil(.092,.1,.046,'#ffce46',{ x, y: .178, n: 13, de: 'laton' });
  return pieza(m);
}

function antes({ c, hermanos, peque }) {
  const u = Math.min(c-INI, FIN-c);
  if (u < 8) return;
  const r = paso(21,24,u), k = paso(8,9,u), w = (c-INI-26) % 27;
  const b = entre(15,16,18,19,w);
  const quita = gesto(hermanos[1], r, { brinca: 0, prepara: 0, gira: .19, mece: .09*sin(w),
    cielo: .19*b, baja: .29*(1-b), manos: [[V.panza,V.chispa,b], PONE] });
  const { anda, zanco } = tramo(u-10, 2.1, 1.98, peque.alto, c > (INI+FIN)/2);
  const deja = gesto(peque, k, { anda, zanco, brinca: 0, prepara: 0, gira: -.18,
    saluda: b, cielo: .16*r, mece: .43*b*sin(w*6) });
  return () => { quita?.(); deja?.(); };
}

function accion({ s, c, t, w, u, k, vuelve, gesto: h, proa, toca, objeto, hermanos, peque }) {
  const chico = hermanos.find(o => o.quien === 'camisita'), o = peque.obj;
  const va = tramo(u-10, 2.1, 1.98, peque.alto, vuelve).k;
  if (va) {
    o.position.set(21.4 + 1.7*va, 0, 81 + 1.02*va);
    o.position.y = pisoAbajo(o.position.x,o.position.z);
    // Las dos huellas comparten una sola malla instanciada.
    if (o.parent) {
      const sombra = o.parent.children.find(n => n.isInstancedMesh && n.count === 2);
      if (sombra) {
        sombra.getMatrixAt(1, M);
        M.setPosition(o.position.x, o.position.y+.04, o.position.z+.04*peque.alto);
        sombra.setMatrixAt(1, M);
      }
    }
  }
  o.rotation.y = angulo(angulo(o.rotation.y, vuelve ? -2.11 : 1.03, paso(9,10,u)), -1.09, paso(12.4,13.4,u));
  chico.obj.rotation.y = angulo(chico.obj.rotation.y, .41, paso(21,24,u));
  const fase = (w-26)%27, alza = entre(14,15.5,20,22,fase);
  // Al despedirse, retira el mazo antes de girar el extremo largo.
  const acerca = paso(25.4,26.34,u)*entre(1,3,13,14.4,fase);
  const golpe = acerca*entre(4,5.6,10.8,12,fase) * (.5-.5*cos((fase-5)*PI*1.6))**3;
  const toma = paso(.66, 1.72, u);
  h.manos = [capas([RECOGE,1-toma],[LLEVA,toma-k],[PONE,k]),
    capas([SUJETA,1-acerca],[V.agarra,acerca])];
  h.baja += k*(.21+.09*golpe);
  h.prepara += .23*golpe;
  h.gira = mezcla(h.gira,-.41-.28*alza,k);
  s.anima(t,h);
  const tabla = objeto('Regla de mareas', regla);
  tabla.scale.setScalar(paso(2.15, 3.24, u));
  // El extremo junto a los lápices siempre descansa en la pata del
  // hermano, también al inclinar la tabla y al comprobar el nivel.
  const nivel = 7.875 + .18*alza + .018*sin(t*1.8);
  toca(s,0,A.set(20.21,nivel,80.64), [-.43,0,.9],[0,1,0], k, 4.8);
  palma(s,0,tabla.position);
  tabla.position.y += .067;
  tabla.rotation.set(0,angulo(s.obj.rotation.y,0,paso(21,23.8,u)) + 1.22*entre(21,23.7,24.5,25.4,u),.084*alza*k);
  tabla.localToWorld(B.set(-1.034,-.045,0));
  toca(chico,1,B,[.63,0,.78],[0,1,0],k,4.8);

  // El mazo del taller se conserva en la otra mano hasta el regreso.
  const mazo = proa?.mazo;
  if (!mazo || !proa.semana) {
    // La semana del plano el mazo queda en el banco. Comprueba la
    // marca con el guante, sin arrancar una herramienta del taller.
    tabla.localToWorld(B.set(1,.24+.16*(1-golpe),0));
    return toca(s,1,B,[-.62,-.23,.74],[0,-1,0],acerca,4.8);
  }
  const giro = angulo(s.obj.rotation.y,-1.02,acerca)*toma;
  const ang = mezcla(-.61, mezcla(.06,-.58*(1-golpe),acerca), toma);
  mazo.rotation.set(ang,giro,0,'YXZ');
  tabla.localToWorld(B.set(1,.454,0));
  B.add(A.set(0,0,-.55).applyQuaternion(mazo.quaternion));
  // En el retroceso el mango se abre hacia afuera. El hierro describe
  // su arco delante de las gafas y vuelve al mismo remache.
  B.z += .28*(1-golpe);
  B.y += .36*(1-golpe)+.09*sin(PI*acerca);
  toca(s,1,B,[-sin(giro)*sin(ang),-cos(ang),-cos(giro)*sin(ang)],[cos(giro),0,-sin(giro)],acerca,4.8);
  palma(s,1,mazo.position);
}

export const reglaDelMuelle = {
  quien: 'ferran', plaza: 'clases', lugar: 'escuela', arco: 16, manos: [RECOGE, SUJETA],
  // Solo al seguir a Ferran. La campana queda bajo la ganancia en
  // horizontal y en el teléfono queda cielo por encima del mástil.
  plano: [[22.3,7.96,99.28], [18.46,11.46,80.14], 36.9],
  ruta: [13.61,11.76,28.24, 26.6,79.52, 21.38,79.46,-.61],
  horario: [INI,FIN], antes, accion,
};
