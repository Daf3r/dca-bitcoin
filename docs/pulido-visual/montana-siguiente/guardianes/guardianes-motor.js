// Las piezas sueltas de los tres guardianes: los diez aros y lo que le da vueltas al señor del metal. Cada pieza tiene su hueso, colgado de la raíz del oso, y va en su misma malla. También planta los
// pies y echa el cuerpo adelante. Todo sale de `t` y de la postura que se le pide: aquí no se recuerda nada.
import * as T from 'three';
import { mezcla, paso, tope } from './util.js';

const { cos, PI, sin } = Math, NACEN = 41; // los huesos de siempre (18), los de los brazos largos (18) y los de la capa (5)
/** Los cinco aros de un brazo, del codo (0) a la muñeca (4): el de la muñeca sale primero y vuelve el último. `k`: 0, en el brazo; 1, todos afuera. */
const turnoDeAro = (k, i) => tope(k * 1.56 - (4 - i) * 0.14);
/** Dónde pisa cada tobillo, en medidas de oso. */
const HUELLAS = [[-20.5, 3.5], [18.5, -5]];
export function conPiezas(anima, quien, b, art) {
  const suyas = b.slice(NACEN), base = b.map((h) => h.position.clone()), M = new T.Matrix4(), N = new T.Matrix4(), P1 = new T.Vector3(), P2 = new T.Vector3(), P3 = new T.Vector3(), S1 = new T.Vector3(), Q1 = new T.Quaternion(), Q3 = new T.Quaternion(), H = new T.Vector3(), L = new T.Vector3(), Y = new T.Vector3(0, 1, 0), D = new T.Vector3(), A = new T.Vector3(), PALMA = new T.Vector3(), EJE = new T.Vector3(), E = new T.Euler();
  suyas.forEach((h) => { h.matrixAutoUpdate = false; });
  const casa = (art.piezas ?? []).map((m) => ({ m, inv: m.clone().invert() }));
  const pon = (n, m) => { suyas[n].matrix.copy(m).multiply(casa[n].inv); suyas[n].matrixWorldNeedsUpdate = true; };
  /**
   * `k`, cuántos han salido (0 a 1); `prende`, cuántos alumbran, del codo a la muñeca; `hacia` y `lado`, a dónde apuntan las dos filas, y `eje`, hacia dónde mira cada aro; `sale`, `paso` y `abre`, sus distancias; `crece`: [el primero, el
   * último]; `corona`, cuánto se cierran las dos filas en un solo círculo; `pies`, cuánto se le ponen debajo para llevarlo; `placa`, dónde está la plancha que pisa, vista desde él.
   */
  const aros = (t, { k = 0, prende = 0, hacia = [0, 0.6, 0.8], lado: L0 = [1, 0, 0], eje: E0 = hacia, sale = 20, paso: cada1 = 17, abre = 9, crece = [1.35, 2.6], corona = 0, pies = 0, gira = t * 0.35, placa = null } = {}) => {
    H.set(...hacia).normalize(); L.set(...L0).normalize();
    // Las dos filas salen de la palma que va adelante: los de la otra mano la rodean y se le ponen a la par.
    for (const n of [1, 3, 4, 9, 10, 12]) b[n].updateMatrix();
    PALMA.set(0, 6, 3).applyQuaternion(art.brazos[1].giro).applyMatrix4(N.copy(b[1].matrix).multiply(b[4].matrix).multiply(b[10].matrix).multiply(b[12].matrix));
    for (const lado of [0, 1]) {
      const a = art.brazos[lado].c, codo = N.copy(b[1].matrix).multiply(b[3 + lado].matrix).multiply(b[9 + lado].matrix).multiply(M.makeTranslation(-a.x, -a.y, -a.z));
      for (let i = 0; i < 5; i++) {
        const u = turnoDeAro(k, i), v = u * u * (3 - 2 * u), n = lado * 10 + i;
        M.multiplyMatrices(codo, casa[n].m).decompose(P1, Q1, S1);
        if (v > 0) {
          const eje = EJE.set(0, 1, 0).applyQuaternion(Q1), l = lado ? -1 : 1, enFila = (1 - corona) * (1 - pies), enCorona = corona * (1 - pies), g = ((lado * 5 + i) / 10 + gira * 0.12) * 2 * PI;
          // Su lugar afuera: en su fila, en la corona o bajo los pies.
          D.copy(PALMA).addScaledVector(H, sale + cada1 * i).addScaledVector(L, l * abre * (1 + 0.12 * i)).multiplyScalar(enFila);
          if (enCorona) D.addScaledVector(PALMA, enCorona).addScaledVector(H, enCorona * (72 + 50 * cos(g))).addScaledVector(L, enCorona * 50 * sin(g));
          D.x += pies * HUELLAS[lado][0]; D.y -= pies * (8.6 + 5.4 * i); D.z += pies * (HUELLAS[lado][1] + 2);
          A.set(...E0).multiplyScalar(1 - pies); A.y += pies; A.normalize();
          const s = mezcla(crece[0], crece[1], i / 4) * enFila + 1.4 * enCorona + (1.35 - 0.1 * i) * pies;
          // Primero corre por el antebrazo y pasa por encima de la patita; ya afuera, toma su lugar.
          P3.copy(P1).addScaledVector(eje, 26 + 8 * (4 - i));
          if (lado || enFila < 0.5) P1.multiplyScalar((1 - v) ** 2).addScaledVector(P3, 2 * v * (1 - v)).addScaledVector(D, v * v);
          else { P2.set(PALMA.x, 22, PALMA.z + 74); P1.multiplyScalar((1 - v) ** 3).addScaledVector(P3, 3 * v * (1 - v) ** 2).addScaledVector(P2, 3 * v * v * (1 - v)).addScaledVector(D, v ** 3); } // los de la mano de la cintura van primero adelante y luego suben: no le pasan por la cara
          Q3.setFromUnitVectors(eje, P3.copy(eje).lerp(A, paso(0.25, 0.9, v)).normalize()); Q1.premultiply(Q3);
          // Se ladean un poco, cada uno a su tiempo, como lo que da vueltas en el aire.
          Q3.setFromAxisAngle(P3.set(cos(gira * 6.2832 + i * 1.3 + lado), 0, sin(gira * 6.2832 + i * 1.3 + lado)), 0.12 * v * (1 - 0.6 * pies)); Q1.multiply(Q3);
          S1.setScalar(mezcla(1, s, paso(0.12, 1, v)) + 0.45 * paso(0, 0.17, v) * (1 - paso(0.17, 0.5, v)));
        } else S1.setScalar(1);
        // Se prende uno por uno, y da un saltito al prenderse. El que no toca, de metal o de luz, espera adentro del cuerpo, hecho un punto.
        const p = tope(prende * 6 - i), luz = p > 0.5 || v > 0.02;
        S1.multiplyScalar(1 + 0.14 * sin(PI * p));
        for (const [q, si] of [[n, !luz], [n + 5, luz]]) pon(q, si ? M.compose(P1, Q1, S1) : M.makeScale(1e-5, 1e-5, 1e-5).setPosition(0, 30, 0));
      }
    }
    if (casa[20]) pon(20, placa ?? casa[20].m);
  };
  // La vuelta va ladeada: por delante pasan más abajo del engrane que lo lleva y por detrás, a media capa. Así nunca le tapan la cara, las botas ni el gesto.
  const ORBITA = [[0.2, 76, 2, 1.1], [1.15, 70, -5, 1.1], [2.0, 80, 5, 1.1], [2.95, 70, -2, 1.2], [3.85, 78, 4, 1.1], [4.7, 70, -5, 1.3], [5.5, 77, 2, 1.25]];
  /** Lo que le da vueltas al señor del metal: `gira`, por dónde van (en vueltas enteras cada cuarenta segundos: a medianoche no brincan); `halo`, cuánto suben a hacerle corona. El engrane grande (1) va acostado bajo sus botas, a un metro: es lo que lo lleva. */
  const metales = (t, { gira = t * 0.16, halo = 0, calma = 0 } = {}) => ORBITA.forEach(([a0, r, y, s], i) => {
    const m = 1 - calma;
    if (i === 1) { pon(i, M.compose(P1.set(0, -13.5 + 0.8 * m * sin(t * 0.7), -3), Q1.setFromEuler(E.set(0.05 * m * sin(t * 0.5), -gira, 0.05 * m * sin(t * 0.41 + 1), 'ZXY')), S1.set(2.7, 2.5, 2.7))); return; }
    const a = a0 + gira, c = ((i > 1 ? i - 1 : i) / 6) * 2 * PI + gira;
    P1.set(sin(a) * r, 22 - 44 * cos(a - 0.35) + y + 2.4 * m * sin(t * 0.7 + i * 1.9), cos(a) * r * 0.9 - 3);
    if (halo) P1.multiplyScalar(1 - halo).addScaledVector(P2.set(60 * cos(c), 88 + 56 * sin(c), -24), halo); // detrás de la cabeza, de pie
    pon(i, M.compose(P1, Q1.setFromEuler(E.set(0.5 + 0.35 * sin(gira * 2 + i * 1.5), a + 0.5 + 0.3 * i, 0.5 * sin(gira * 3 + i * 2.3), 'YXZ')), S1.setScalar(s)));
  });
  /** Los pies plantados y abiertos: baja la cadera y cada pata va del costado a su huella. `k`, cuánto. */
  const planta = (k) => [[b[5], b[13], 5], [b[6], b[14], 6]].forEach(([p, pie, i], j) => {
    const d = 3.6 * k, [hx, hz] = HUELLAS[j], largo = P1.set((hx - base[i].x) * k, -(13 - d), hz * k).length();
    if (!j) b[1].position.y -= d;
    p.position.y = base[i].y - d;
    p.quaternion.setFromUnitVectors(P2.set(0, -1, 0), P1.divideScalar(largo));
    p.scale.set(1, largo / 13, 1);
    // El pie, plano en el suelo y con la punta un poco afuera: deshace el giro y el estirón de la pata.
    pie.quaternion.copy(p.quaternion).invert().multiply(Q1.setFromAxisAngle(Y, (j ? 0.34 : -0.42) * k));
  });
  return Object.assign((t, p = {}) => {
    anima(t, p);
    if (p.planta) planta(p.planta);
    if (p.inclina) b[1].rotation.x += p.inclina;
    if (quien === 'aros') aros(t, p.aros); else if (quien === 'metal') metales(t, p.metales);
  }, { giroDe: anima.giroDe });
}
