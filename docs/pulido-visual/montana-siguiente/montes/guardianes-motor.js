// ── Las piezas sueltas de los guardianes. Este texto entra en gestos.js, detrás de remendado-motor.js. Cada pieza (un aro, un riel, un engrane) tiene su hueso,
// colgado de la raíz del oso: en el brazo sigue al antebrazo; suelta, va por donde se le diga. Todo sale de `t` y de la postura: no recuerda nada. ──
const DESDE_P = 40;
/** Los cinco aros de un brazo, del codo (0) a la muñeca (4): el de la muñeca sale primero y vuelve el último. `k`: 0, en el brazo; 1, todos afuera. */
const turnoDeAro = (k, i) => tope(k * 1.56 - (4 - i) * 0.14);
export function conPiezas(anima, quien, b, art) {
  if (!art.piezas) return anima;
  const suyas = b.slice(DESDE_P), M = new T.Matrix4(), P1 = new T.Vector3(), P2 = new T.Vector3(), P3 = new T.Vector3(), S1 = new T.Vector3(), Q1 = new T.Quaternion(), Q3 = new T.Quaternion(), H = new T.Vector3(), L = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  suyas.forEach((h) => { h.matrixAutoUpdate = false; });
  const casa = art.piezas.map((m) => ({ m, inv: m.clone().invert() }));
  /**
   * `aros`: { k, prende (0 a 1), hacia: [x, y, z] (a dónde apuntan, en medidas de oso), sale (a qué distancia de la palma queda el primero), paso (entre uno y otro), abre (lo que se separan las dos filas), crece: [el primero, el último], gira (vueltas) }.
   */
  const aros = (t, { k = 0, prende = 0, hacia = [0, 0.6, 0.8], lado: L0, sale = 20, paso: cada1 = 17, abre = 9, crece = [1.35, 2.6], gira = t * 0.35 } = {}) => {
    H.set(...hacia).normalize(); if (L0) L.set(...L0).normalize(); else L.crossVectors(H, Y).normalize();
    // Las dos filas salen de la palma que va adelante: los de la otra mano la rodean y se le ponen a la par.
    b[1].updateMatrix(); b[4].updateMatrix(); b[10].updateMatrix(); b[12].updateMatrix(); const palma1 = new T.Vector3(0, 6, 3).applyQuaternion(art.brazos[1].giro).applyMatrix4(b[1].matrix.clone().multiply(b[4].matrix).multiply(b[10].matrix).multiply(b[12].matrix));
    for (const lado of [0, 1]) {
      b[3 + lado].updateMatrix(); b[9 + lado].updateMatrix();
      const codo = b[1].matrix.clone().multiply(b[3 + lado].matrix).multiply(b[9 + lado].matrix), a = art.brazos[lado].c;
      const deCodo = codo.multiply(M.makeTranslation(-a.x, -a.y, -a.z)).clone();
      for (let i = 0; i < 5; i++) {
        const u = turnoDeAro(k, i), v = u * u * (3 - 2 * u), n = lado * 10 + i, arranque = deCodo.clone().multiply(casa[n].m), fuera = M;
        arranque.decompose(P1, Q1, S1);
        if (v > 0) {
          const eje = P2.set(0, 1, 0).applyQuaternion(Q1).clone(), d = sale + cada1 * i, s = mezclaN(crece[0], crece[1], i / 4);
          // Primero corre por el antebrazo y pasa por encima de la patita; ya afuera, toma su lugar en la fila.
          const fin = palma1.clone().addScaledVector(H, d).addScaledVector(L, (lado ? -1 : 1) * abre * (1 + 0.12 * i)), medio = P1.clone().addScaledVector(eje, 26 + 8 * (4 - i));
          P1.multiplyScalar((1 - v) ** 2).addScaledVector(medio, 2 * v * (1 - v)).addScaledVector(fin, v * v);
          Q3.setFromUnitVectors(eje, P3.copy(eje).lerp(H, paso(0.25, 0.9, v)).normalize()).multiply(Q1); Q1.copy(Q3);
          // Giran sobre su eje y se ladean un poco, cada uno a su tiempo.
          Q3.setFromAxisAngle(P2.set(Math.cos(gira * 6.2832 + i * 1.3 + lado), 0, Math.sin(gira * 6.2832 + i * 1.3 + lado)), 0.12 * v); Q1.multiply(Q3);
          S1.setScalar(mezclaN(1, s, paso(0.12, 1, v)) * (1 + 0.45 * sin(PI * tope(v * 2.4)) * (v < 0.42 ? 1 : 0)));
        } else S1.setScalar(1);
        const luz = prende > 0.5 || v > 0.02;
        for (const [q, si] of [[n, !luz], [n + 5, luz]]) { if (si) fuera.compose(P1, Q1, S1); else fuera.makeScale(1e-5, 1e-5, 1e-5).setPosition(0, 30, 0); // el que no toca espera adentro del cuerpo, hecho un punto
          suyas[q].matrix.copy(fuera).multiply(casa[q].inv); suyas[q].matrixWorldNeedsUpdate = true; }
      }
    }
  };
  /** Lo que le da vueltas al señor del metal: despacio, cada pieza en su altura, sin cruzarse con la capa ni con las manos. */
  // La vuelta va ladeada: por delante pasan más abajo del engrane que lo lleva y por detrás, a media capa. Así nunca le tapan la cara, las botas ni el gesto.
  const ORBITA = [[0.2, 76, 2, 1.1], [1.15, 70, -5, 1.1], [2.0, 80, 5, 1.1], [2.95, 70, -2, 1.2], [3.85, 78, 4, 1.1], [4.7, 70, -5, 1.3], [5.5, 77, 2, 1.25]];
  // El engrane grande (1) va acostado bajo sus botas, a un metro: es lo que lo lleva.
  const metales = (t, { gira = t * 0.16, abre = 1 } = {}) => ORBITA.forEach(([a0, r, y, s], i) => {
    if (i === 1) { M.compose(P1.set(0, -13.5 + 0.8 * sin(t * 0.7), -3), Q1.setFromEuler(new T.Euler(0.05 * sin(t * 0.5), -t * 0.22, 0.05 * sin(t * 0.41 + 1), 'ZXY')), S1.set(2.7, 2.5, 2.7)); suyas[i].matrix.copy(M); suyas[i].matrixWorldNeedsUpdate = true; return; }
    const a = a0 + gira, w = t * 0.5 + i * 2.1;
    M.compose(P1.set(Math.sin(a) * r * abre, 22 - 44 * Math.cos(a - 0.35) + y + 2.4 * sin(t * 0.7 + i * 1.9), Math.cos(a) * r * 0.9 * abre - 3), Q1.setFromEuler(new T.Euler(0.5 + 0.35 * sin(w * 0.7), a + 0.5 + 0.3 * i, 0.5 * sin(w * 0.6 + i), 'YXZ')), S1.setScalar(s));
    suyas[i].matrix.copy(M); suyas[i].matrixWorldNeedsUpdate = true;
  });
  const mueve = { aros: (t, p) => aros(t, p.aros), metal: (t, p) => metales(t, p.metales) }[quien];
  return Object.assign((t, p = {}) => { anima(t, p); mueve?.(t, p); }, { giroDe: anima.giroDe });
}
/** Los pies plantados y abiertos: baja la cadera y cada pata va del costado a su huella. `k`, cuánto; `huellas`, dónde pisa cada tobillo, en medidas de oso. */
const plantaPies = (k, cu, patas, base, baja = 3.6, huellas = [[-20.5, 3.5], [18.5, -5]]) => patas.forEach(([p, pie, i], j) => {
  const d = baja * k, [hx, hz] = huellas[j], D1 = new T.Vector3((hx - base[i].x) * k, -(13 - d), hz * k), largo = D1.length();
  if (!j) cu.position.y -= d;
  p.position.y = base[i].y - d;
  p.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), D1.divideScalar(largo));
  p.scale.set(1, largo / 13, 1);
  // El pie, plano en el suelo y con la punta un poco afuera: deshace el giro y el estirón de la pata.
  pie.quaternion.copy(p.quaternion).invert().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), (j ? 0.34 : -0.42) * k));
});
