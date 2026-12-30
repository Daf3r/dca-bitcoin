// (831) Lo que hacen con las manos los diez de la tortuga: dos gestos cada uno, en una vuelta de 15 segundos. El primero empieza en el segundo 1 y el segundo en el 8.4; entre uno y otro, descansan.
// Lo que llevan va cosido a la mano. Aquí se dice dónde va el objeto y cómo se inclina, y de ahí sale la muñeca: así la mano nunca se despega de lo que agarra.
import * as T from 'three';
import { NIDO, TUBA, VAINA } from './gente-arrecife.js';
import { mezcla, tope } from './util.js';

const { PI, abs, cos, max, sin } = Math;
/** Posturas nuevas para los guiones: la tabla sobre la cabeza, la hoja grande con las dos manos y el saludo con la palma abajo («véngase»). */
export const TOMA_GENTE = {
  techo: { en: [31, 72, 8], dedos: [0.1, 0.95, 0.2], palma: [-0.2, -0.1, 1], polo: [48, 50, 0] },
  veni: { en: [38, 56, 18], dedos: [0.4, 0.4, 0.8], palma: [0, -1, 0.2], polo: [46, 34, 0] },
};
/** De qué mano cuelga a plomo lo suelto: 0, la izquierda; 1, la derecha. */
export const PLOMO_GENTE = { cuidadora: 0 };
/** Qué manos llevan algo: [izquierda, derecha]. Esas no se mecen al caminar, y para saludar solo alzan lo que llevan. */
export const LLENA_GENTE = { cuidadora: [1, 1], nidera: [1, 1], coralero: [1, 1], buza: [1, 1], caracolero: [1, 1], lanchero: [0, 1], redera: [1, 1], coquera: [0, 1], vidriero: [1, 0], surfito: [0, 0] };
const VUELTA = 15, G1 = 1, G2 = 8.4;

/** Recibe con qué se mueve una patita (gestos.js) y devuelve lo que hace `quien`, como OFICIO. */
export function oficiosGente({ quien, brazos, zurdo, diestro, art, base, su, cada, suave, palma, lleva, mueve, b }) {
  if (!(quien in GESTOS_GENTE)) return {};
  b[0].userData.arte = art;
  const [, cu, , , , pi, pd, , , , , , , fi, fd] = b, mecida = b[0].userData.mecida = { x: 0, z: 0, fin: null };
  const AG = new T.Vector3(0, 4.6, 4.8), v3 = (p) => new T.Vector3(...p), W = new T.Vector3();
  const giro0 = [0, 1].map((i) => art.brazos[i].giro.clone()), inv0 = giro0.map((q) => q.clone().invert()), punto0 = [0, 1].map((i) => AG.clone().applyQuaternion(giro0[i]).add(art.brazos[i].f));
  /** Cómo está puesto un objeto: sus tres giros, en el orden de `Modelo.en`. */
  const en = (rx = 0, ry = 0, rz = 0) => new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'));
  /** Un objeto agarrado por la mano `i`, que en reposo está girado `r0`. `va(k, punto, giro)` lo lleva, con todo y mano. */
  const objeto = (i, r0 = [0, 0, 0]) => {
    const vuelve = en(...r0).invert(), a = brazos[i];
    return { p0: punto0[i].toArray(), q0: en(...r0), va(k, p, q, o = {}) { const R = q.clone().multiply(vuelve); W.copy(AG).applyQuaternion(R.clone().multiply(giro0[i])); lleva(a, k, p[0] - W.x, p[1] - W.y, p[2] - W.z, R, { arco: 0, polo: o.polo ?? [a.l * 40, 26, 2] }); } };
  };
  /** La mano `i` al punto `p`, con los dedos hacia `y` y la palma hacia `z`. */
  const posa = (i, k, p, y, z, polo, arco = 6) => { const Q = palma(y, z); W.copy(AG).applyQuaternion(Q); lleva(brazos[i], k, p[0] - W.x, p[1] - W.y, p[2] - W.z, Q.multiply(inv0[i]), { arco, polo: polo ?? [brazos[i].l * 40, 26, 2] }); };
  /** Una mano que rodea un palo: por el punto `p`, con el palo en `eje`. */
  const rodea = (i, k, p, eje, y, z, polo) => { const e = eje.clone().normalize(), Y = v3(y); Y.addScaledVector(e, -Y.dot(e)).normalize(); const Z = new T.Vector3().crossVectors(e, Y); if (Z.dot(v3(z)) < 0) Z.negate(); posa(i, k, p, Y.toArray(), Z.toArray(), polo, 4); };
  /** Un recorrido por varias posturas: [[segundo, punto, giro], …]. Va de una a otra arrancando y frenando parejo. */
  const pista = (u, l) => { let i = 0; while (i < l.length - 2 && u > l[i + 1][0]) i++; const [a, b] = [l[i], l[i + 1]], s = suave((u - a[0]) / (b[0] - a[0])); return [a[1].map((x, j) => mezcla(x, b[1][j], s)), a[2].clone().slerp(b[2], s)]; };
  /** Dónde está un hueso, contado desde los pies del oso. */
  const deRaiz = (h, M = new T.Matrix4()) => { M.identity(); for (let x = h; x && x !== b[0]; x = x.parent) { x.updateMatrix(); M.premultiply(x.matrix); } return M; };
  const MA = new T.Matrix4(), MB = new T.Matrix4(), VS = new T.Vector3();
  /** Lo suelto, puesto en un sitio contado desde los pies: aunque cuelgue de una mano, ahí queda. */
  const ponSuelto = (p, q, s) => { MA.copy(deRaiz(su.parent, MB)).invert().multiply(MB.compose(p, q, VS.setScalar(max(1e-4, s)))).decompose(su.position, su.quaternion, su.scale); };
  const quietoSuelto = () => { su.position.copy(base[8]); su.quaternion.identity(); };
  const uno = (t, dura, entra = 0.7) => cada(t, VUELTA, G1, dura, entra), dos = (t, dura, entra = 0.7) => cada(t, VUELTA, G2, dura, entra), haz = {};
  /** Cuánto está en su puesto, con lo suyo al lado (el carretón, la tabla) o sentada con la red; de camino, nada. */
  const puesto = () => b[0].userData.puesto ?? 0, cosa = () => b[0].userData.cosa?.userData;
  const entre = (u, a, b, c, d) => suave((u - a) / (b - a)) * (1 - suave((u - c) / (d - c)));

  if (quien === 'cuidadora') {
    const C = objeto(1, [0.1, 0, -0.4]);
    const IN = new T.Matrix4(), HP = new T.Vector3(), HQ = new T.Quaternion(), UM = 100 / 3.5 / 1.02, UY = 100 / 3.5 / 0.98;
    // (844) Cepilla de verdad: las cerdas van por el lomo de la lancha, siguiendo su curva, y el mango sale de ahí. El punto se busca en el suelo de la plaza y se pasa a su cuerpo, así el vaivén no despega el cepillo.
    const friega = ({ k: f, d, x, toca, lomo, lejos }, k) => {
      const y = lomo(d), a = Math.atan2(lomo(d - 0.03) - lomo(d + 0.03), 0.06), n = 12.4 + 7 * (1 - toca), c = cos(a), s = sin(a);
      cu.rotation.x += 0.09 * f * k; cu.rotation.y -= 0.05 * f * k; cu.position.z += 1.2 * f * k; cu.updateMatrix(); IN.copy(cu.matrix).invert();
      HP.set(33 + x, y * UY + n * c - 27 * s, (lejos - d) * UM - n * s - 27 * c).applyMatrix4(IN).add(base[1]); HQ.copy(cu.quaternion).invert().multiply(en(PI / 2 - a, 0, 0));
      C.va(f * k, HP.toArray(), HQ, { polo: [50, 26, -2] });
      return [(0.03 * toca - 0.03) * f * k, (0.2 * toca - 0.25 * (1 - toca)) * f * k, 0.05 * sin(d * 4) * f * k];
    };
    haz.cuidadora = (t, k) => { // le cepilla las placas, a brazo entero de arriba abajo; después se agacha y le rasca la aleta, con pasadas cortas y rápidas
      const F = b[0].userData.friega; if (F?.k > 0.001) { const r = friega(F, k); if (F.k > 0.999) return r; }
      const [g, u] = uno(t, 5.6), [h, w] = dos(t, 5.6, 0.9), s = sin((u - 0.7) * 4.2), c = cos((u - 0.7) * 4.2), pasa = entre(w, 0.9, 1.3, 4.2, 4.8), r = sin(w * 10.5) * pasa, va = sin(w * 2.1) * pasa;
      C.va(g * k, [38.5 + 1.5 * c, 45 + 12.5 * s, 29 + 3 * c], en(0.5 - 0.16 * s, 0, -0.34 - 0.1 * s), { polo: [50, 30, -4] });
      C.va(h * k, [31 + 6 * va, 35 + 1.2 * abs(r), 27 + 5 * r], en(1.98, 0.16 + 0.16 * va, 0), { polo: [46, 34, -6] });
      cu.rotation.y -= 0.16 * g * k; cu.rotation.x += (0.06 * g - 0.05 * g * s + 0.17 * h) * k; cu.rotation.z -= (0.07 * s * g + 0.05 * va * h) * k; cu.position.y -= (3.4 * h + 0.8 * abs(r) * h) * k;
      mueve(zurdo, -5 * h * k, 5 * h * k, -3 * h * k); mecida.z = (0.08 * s * g + 0.1 * r * h) * k; mecida.x = 0.05 * r * h * k;
      return [(-0.05 * s * g - 0.04 * h) * k, (0.22 * g + 0.2 * h) * k, (0.05 * g + 0.09 * h * sin(w * 2.1)) * k];
    };
  } else if (quien === 'nidera') {
    const E = objeto(0), L = objeto(1, [0.06, 0, -0.245]), PB = new T.Vector3(), QB = new T.Quaternion(), SB = new T.Vector3(), PS = new T.Vector3(), QS = new T.Quaternion(), llano = new T.Quaternion(); let mio = false;
    haz.nidera = (t, k) => { // alza el farol rojo y lo pasea sobre la arena; después baja la canasta y las tortuguitas caminan solas hasta el agua
      const [g, u] = uno(t, 5.4, 0.9), [h, w] = dos(t, 5.8, 1), a = sin((u - 0.6) * 1.7), alza = max(g, 0);
      L.va(alza * k, [44 + 3.5 * a, 58 + 1.6 * sin(u * 2.1), 20 + 4 * a], en(0.06, 0, -0.3 - 0.12 * a), { polo: [50, 36, -4] }); L.va(h * k, [41, 48, 24], en(0.3, 0, -0.3), { polo: [48, 32, -2] });
      E.va(h * k, [E.p0[0] + 3, E.p0[1] - 14.5, E.p0[2] + 5], en(0.52 * entre(w, 1, 1.6, 2.7, 3.6), 0, 0), { polo: [-44, 22, 0] });
      cu.rotation.x += 0.27 * h * k; cu.position.y -= 5.4 * h * k; cu.position.z -= 3 * h * k; cu.rotation.y += 0.07 * a * g * k;
      mecida.fin = () => {
        if (k < 0.02) { if (mio) { mio = false; su.scale.setScalar(1); } quietoSuelto(); return; }
        if (!mio && su.scale.x < 0.01) return; // guardadas desde fuera
        mio = true; deRaiz(su.parent, MB).multiply(MA.makeTranslation(base[8].x, base[8].y, base[8].z)).decompose(PB, QB, SB);
        const sale = w > 6.2 ? 0 : suave((w - 1.5) / 1.1), anda = tope((w - 2.3) / 3), brota = suave((w - 6.2) / 0.75), s = w < 6.2 ? 1 - suave((w - 4.9) / 0.5) : brota;
        PS.set(mezcla(PB.x, NIDO[0] + 3 + 2 * sin(w * 2) * anda, sale), mezcla(PB.y, 0.4 + 0.5 * abs(sin(w * 9)) * sale, sale) + (w > 6.2 ? -5 * (1 - brota) : 0), mezcla(PB.z, 57 + 42 * anda, sale));
        QS.copy(QB).slerp(llano.setFromEuler(new T.Euler(0, 0.1 * sin(w * 9) * sale, 0)), sale); ponSuelto(PS, QS, s);
      };
      return [(0.06 * g + 0.26 * h) * k, (0.24 * g + 0.2 * a * g - 0.18 * h) * k, (0.05 * g - 0.04 * h) * k];
    };
  } else if (quien === 'coralero') {
    const Z = objeto(1, [0.06, 0, -0.24]), arriba = new T.Vector3(0, 1, 0), hacia = (d) => new T.Quaternion().setFromUnitVectors(arriba, v3(d).normalize()), QP = hacia([-0.88, -0.47, 0]), QL = hacia([-0.94, -0.3, 0.04]), QM = hacia([0.05, 1, 0.05]), R = [Z.p0, Z.q0];
    haz.coralero = (t, k) => { // mete la pinza en el agua, toma un brote, lo pasa a su piedrita y lo aprieta; después mide el coral con la pinza rayada, por fuera de la pecera
      const v = (((t - G1) % VUELTA) + VUELTA) % VUELTA, w = v - (G2 - G1), junta = Math.max(entre(v, 0, 0.9, 4.6, 5.4), entre(w, 0, 0.8, 4.2, 5));
      mueve(zurdo, 7.6 * junta * k, -10 * junta * k, 3 * junta * k);
      const m = suave((w - 1.5) / 0.8), m2 = suave((w - 2.9) / 0.7), ap = sin(tope((v - 3.1) / 1.2) * PI * 2) ** 2;
      const [p, q] = v < 6 ? pista(v, [[0, ...R], [1, [21, 42.4, 35], QP], [1.4, [20, 39.8, 35], QP], [2, [20.4, 41, 35], QL], [2.7, [17, 40.6, 34], QL], [3.1, [16.6, 39, 34], QP], [4.4, [16.6, 39, 34], QP], [5.4, ...R]]) : pista(w, [[0, ...R], [1, [14, 24, 40], QM], [4.1, [14, 24, 40], QM], [5.1, ...R]]);
      if (v < 6) p[1] -= 1.6 * ap; else p[1] += (7 * m - 7 * m2);
      Z.va(k * (v < 5.4 || (w > 0 && w < 5.1) ? 1 : 0), p, q, { polo: [44, 28, 2] });
      su.scale.setScalar(max(1e-4, k * entre(v, 1.3, 1.45, 3.1, 3.3)));
      return [(0.24 * junta) * k, (-0.3 * junta) * k, (0.05 * junta + 0.1 * m * junta * sin(w * 2)) * k];
    };
  } else if (quien === 'buza') {
    const A = objeto(0, [0.1, 0, 0.46]);
    haz.buza = (t, k) => { // enseña la caracola vacía que encontró, por un lado y por el otro; después sacude las aletas para que escurran
      const [g, u] = uno(t, 5.2, 0.8), [h, w] = dos(t, 5, 0.8), vira = 0.5 * sin((u - 0.6) * 2.3);
      posa(1, g * k, [43, 60 + 2.4 * sin(u * 2.3), 23], [0.3 + 0.5 * vira, 0.8, 0.5], [0.7 * vira, 0.35, 0.9], [50, 36, 0], 9);
      const fuerza = entre(w, 0.9, 1.2, 1.6, 2.2) + entre(w, 2.5, 2.8, 3.2, 3.9), s = sin(w * 15) * fuerza;
      A.va(h * k, [-34 - 1.4 * s, 34 + 1.6 * abs(s), 24], en(0.3, 0, 0.5 + 0.13 * s), { polo: [-44, 26, 0] });
      return [(-0.07 * g + 0.08 * h) * k, (0.24 * g - 0.26 * h) * k, (0.06 * sin(u * 2.3) * g - 0.05 * h - 0.02 * s) * k];
    };
  } else if (quien === 'caracolero') {
    const C = objeto(1, TUBA.r), eje = v3([1, 0, 0]), PUNTA = v3(TUBA.c).addScaledVector(eje.clone().applyQuaternion(en(...TUBA.r)), -TUBA.L / 2 - 1.5), brazo0 = v3(C.p0).sub(PUNTA), QS = en(0, -0.36, -0.56).multiply(new T.Quaternion().setFromAxisAngle(eje, 0.8)), RS = QS.clone().multiply(en(...TUBA.r).invert()), S = objeto(0), EZ = v3([0, 0, 1]);
    haz.caracolero = (t0, k) => { // se lleva a la boca el caracol grande, toma aire y sopla largo; después alza la tablita y la flecha da la vuelta: la marea sube
      // (848) En una fiesta que lo espera, el guion dice cada cuadro en qué segundo de la vuelta va (`suena`); al callarse, vuelve a su reloj.
      const U0 = b[0].userData; if (U0.suena !== undefined) { U0.corre = U0.suena - t0; U0.dicho = t0; U0.suena = undefined; }
      const t = abs(t0 - (U0.dicho ?? -99)) < 1.2 ? t0 + U0.corre : t0;
      const [g, u] = uno(t, 5.8, 1), [h, w] = dos(t, 5, 0.7), va = g * k > 0.6 && u > 1.9 && u < 5;
      // (850) Cuántas veces ha soplado, para quien lo oye (sonidos-valle.js): se cuenta cuando agarra la nota.
      U0.soplos ??= 0; if (va && !U0.sopla) U0.soplos++; U0.sopla = va;
      const aire = entre(u, 0.8, 1.5, 1.7, 2.2), sopla = entre(u, 1.7, 2.2, 4.4, 5), P = brazo0.clone().applyQuaternion(RS).add(W.set(2.6, 55.6 + 1.2 * sopla + 0.25 * sin(u * 31) * sopla, 38.6));
      C.va(g * k, P.toArray(), QS, { polo: [46, 26, -4] });
      cu.scale.x *= 1 + (0.055 * aire - 0.014 * sopla) * k; cu.scale.z *= 1 + (0.06 * aire - 0.018 * sopla) * k; cu.rotation.x -= (0.05 * aire + 0.07 * sopla) * k;
      const s = sin(w * 7) * entre(w, 0.8, 1.1, 3.6, 4.2); S.va(h * k, [-43 - s, 59 + 2 * abs(s), 21], en(0, 0, 0.07 * s), { polo: [-50, 36, -2] });
      const q = suave((w - 1.3) / 1) - suave((w - 13) / 1.3); su.quaternion.setFromAxisAngle(EZ, k > 0.02 ? PI * (1 - q) + 0.3 * sin(w * 9) * entre(w, 2.1, 2.4, 2.5, 3.8) : 0);
      return [(-0.02 * g - 0.03 * sopla - 0.02 * h) * k, (0.02 * g - 0.3 * h) * k, (-0.02 * g + 0.05 * h * sin(w * 3)) * k];
    };
  } else if (quien === 'lanchero') {
    const R = objeto(1), palo = new T.Vector3(0.72, 0.62, -0.31).normalize(), QE = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), palo);
    haz.lanchero = (t, k) => { // cruza el remo, lo agarra con las dos manos y empuja la lancha tres veces; después llama a la gente con la mano
      const [g, u] = uno(t, 5.8, 1), [h, w] = dos(t, 5, 0.7), e = entre(u, 1, 1.2, 4.5, 4.8) * (0.5 - 0.5 * cos((u - 1.1) * 5.4)), P = v3([17, 41, 29.5]).addScaledVector(palo, -4.6 * e);
      R.va(g * k, P.toArray(), QE, { polo: [42, 26, 0] });
      const L = P.clone().addScaledVector(palo, -17), kz = entre(u, 0.55, 1.05, 4.7, 5.2); rodea(0, kz * k, L.toArray(), palo, [0.6, 0.1, 0.8], [0, -0.4, -1], [-40, 22, 6]);
      cu.rotation.x += (0.05 * g + 0.09 * e) * k; cu.rotation.y -= (0.1 * g + 0.05 * e) * k;
      const q = 0.5 - 0.5 * cos((w - 0.5) * 4.4); posa(0, h * k, [-47 + 5 * q, 63 - 13 * q, 20 + 8 * q], [-0.42 + 0.3 * q, 0.75 - 1.05 * q, 0.6], [0.1, -0.8 - 0.1 * q, 0.75 - 1.1 * q], [-48, 38, 0], 9);
      return [(0.08 * e - 0.05 * h) * k, (-0.12 * g - 0.26 * h) * k, (0.05 * h * sin(w * 2.2)) * k];
    };
  } else if (quien === 'redera') {
    const N = objeto(1, [0, -0.11, 0.455]), Qe = en(0.1, -0.2, 0.25), Qt = en(-0.1, -0.1, 0.95);
    haz.redera = (t, k) => { // teje: mete la aguja, da la vuelta y jala el nudo, tres veces; después agarra la red por la orilla y la sacude
      const P = puesto(), [g1, u] = uno(t, 5.7, 0.4), [h1, w] = dos(t, 5, 0.7), g = g1 * P, h = h1 * P, c = tope(u / 5.7) * 3 % 1, [p, q] = pista(c, [[0, N.p0, N.q0], [0.26, [6, 33.4, 32.4], Qe], [0.4, [6, 35.4, 34.6], Qe], [0.72, [25, 50, 31], Qt], [0.8, [25.6, 51, 31], Qt], [1, N.p0, N.q0]]);
      N.va(g * k, p, q, { polo: [42, 28, 4] }); mueve(zurdo, -1.4 * entre(c, 0.3, 0.45, 0.75, 0.95) * g * k, 0.8 * entre(c, 0.1, 0.26, 0.4, 0.5) * g * k, 0);
      const s = entre(w, 0.6, 0.9, 3.9, 4.4) * sin(w * 8.6), y = (11 + 4.4 * s) * h * k, z = (3 + 1.4 * cos(w * 8.6) * entre(w, 0.6, 0.9, 3.9, 4.4)) * h * k;
      mueve(zurdo, 0, y, z); mueve(diestro, 0, y, z); su.position.set(base[8].x, base[8].y + y, base[8].z + z); mecida.alza = y / 11;
      cu.rotation.x -= 0.035 * h * k;
      return [(0.16 - 0.1 * entre(c, 0.45, 0.65, 0.8, 1) * g - 0.18 * h) * k, (0.1 * entre(c, 0.45, 0.65, 0.8, 1) * g) * k, (0.05 * h * sin(w * 2) + 0.03) * k];
    };
  } else if (quien === 'coquera') {
    // El machete: `Qg`, cómo lo toma; `R1`, del revés de la vaina al coco: la hoja acostada, con el filo hacia abajo. Tomado, va pegado a la mano.
    const g0 = v3([0, 2.4, 6.4]), agarre = v3(VAINA).add(g0), Qg = palma([-0.45, 0.1, 0.85], [0.86, 0, 0.5]), R1 = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(v3([0, 0, 1]), v3([1, 0, 0]), v3([0, 1, 0]))), qL = giro0[0].clone().multiply(Qg.clone().invert()), enMano = new T.Matrix4().compose(AG.clone().applyQuaternion(giro0[0]).sub(g0.clone().applyQuaternion(qL)), qL, new T.Vector3(1, 1, 1)), Z = v3([0, 0, 1]), Q3 = new T.Quaternion();
    haz.coquera = (t, k) => { // ofrece el coco con su pajilla a quien pasa; después saca el machete de la vaina, abre otro coco en su tabla, en tres golpecitos, y lo guarda
      const P = puesto(), [g, u] = uno(t, 5.2, 0.8), [h1, w] = dos(t, 6, 0.7), h = h1 * P, da = 0.62 - 0.38 * cos((u - 0.6) * 3.1); mueve(diestro, 5 * da * g * k, 12 * da * g * k, 13 * da * g * k); mueve(diestro, 3 * h * k, -1.5 * h * k, -4 * h * k);
      posa(0, P * k, [-31.4, 37.6, 12], [-0.45, -0.25, 0.86], [0, -1, -0.1], [-46, 30, -6], 4);
      const ida = suave((w - 1.05) / 0.9) * (1 - suave((w - 4.1) / 0.9)), sube = entre(w, 1.05, 1.4, 4.6, 5), golpe = [2.3, 2.95, 3.6].reduce((s, c) => s + suave(1 - abs(w - c + 0.16) / 0.32), 0);
      const R = Q3.setFromAxisAngle(Z, -0.62 * golpe * ida).multiply(new T.Quaternion().slerp(R1, ida)), G = agarre.clone().lerp(W.set(-40.4, 55.6, 12), ida); G.y += 9 * sube * (1 - ida) + 7 * golpe * ida; const Q = R.clone().multiply(Qg); W.copy(AG).applyQuaternion(Q); lleva(zurdo, h * k, G.x - W.x, G.y - W.y, G.z - W.z, Q.multiply(inv0[0]), { arco: 3, polo: [-40, 28, -6] });
      cu.rotation.y += 0.13 * g * k; cu.position.y -= 0.9 * g * k * (0.5 + 0.5 * sin(u * 2.6 - 1.4));
      mecida.fin = () => { const suya = P > 0.99; su.scale.setScalar(suya ? 1 : 1e-4); cosa()?.presta(suya); cosa()?.abre(((t - G2) % VUELTA + VUELTA) % VUELTA, h1 > 0 || w > 6 ? k * P : 0); if (P * k > 0.98 && w > 0.86 && w < 5.12) { deRaiz(zurdo.mano, MB).multiply(enMano).decompose(W, Q3, VS); su.position.copy(W); su.quaternion.copy(Q3); } else quietoSuelto(); if (!suya) su.position.set(0, 40, 0); /* guardado: dentro del cuerpo, que su contorno no quede en el aire */ };
      return [(0.08 * g + 0.2 * h) * k, (0.12 * g - 0.3 * h) * k, (-0.05 * g + 0.07 * h) * k];
    };
  } else if (quien === 'vidriero') {
    const Z = objeto(0, [0.12, 0, 0]), eu = new T.Euler();
    haz.vidriero = (t, k) => { // levanta un pedacito y lo mira a contraluz, girándolo; después pasa la mano por los hilos del arco y los hace sonar
      const [g, u] = uno(t, 5.6, 0.9), [h, w] = dos(t, 5.4, 0.8), gira_ = sin((u - 0.8) * 1.9);
      Z.va(g * k, [-41, 62 + 1.6 * sin(u * 1.4), 24], en(0.12, 0.9 * gira_, 0.24 + 0.16 * gira_), { polo: [-48, 40, 0] });
      const toca = entre(w, 0.7, 1, 3.4, 4), s = sin(w * 5.2) * toca; posa(1, h * k, [43 + 6 * s, 68 + 7 * cos(w * 2.6) * toca, 0], [0.35 + 0.3 * s, 0.9, -0.2], [0.35, -0.1, -0.9], [50, 42, -2], 10);
      const suena = entre(w, 0.9, 1.3, 3.6, 6.4); su.quaternion.setFromEuler(eu.set(0.02 * sin(t * 1.3) + 0.05 * sin(w * 6.3) * suena * k, 0, 0.022 * sin(t * 0.9) + 0.085 * sin(w * 5.2 - 0.5) * suena * k));
      return [(-0.17 * g - 0.1 * h) * k, (-0.3 * g + 0.3 * h) * k, (0.05 * gira_ * g - 0.1 * h) * k];
    };
  } else if (quien === 'surfito') {
    haz.surfito = (t, k) => { // encera la tabla de punta a punta; después practica: abre los brazos, se ladea para un lado y para el otro… y se cae sentado
      const P = puesto(), [g1, u] = uno(t, 5.6, 0.5), [h1, w] = dos(t, 5.9, 0.5), g = g1 * P, h = h1 * P, v = (u - 0.5) * 4.2, cae = entre(w, 2.62, 3.22, 4.7, 5.6), ens = entre(w, 0.3, 0.8, 2.4, 2.75), o = sin((w - 0.4) * 4.1) * ens * (0.75 + 0.35 * tope(w / 2.4)), susto = entre(w, 2.4, 2.9, 3.2, 3.9), rie = entre(w, 3.5, 3.8, 4.5, 4.9);
      posa(1, P * k, [45, 48, 11.6], [0.55, 0.83, 0.04], [0.05, 0.02, -1], [40, 26, 6], 5); posa(1, g * k, [45 + 3.6 * cos(v), 48 + 17 * sin(v), 11.6], [0.5, 0.86, 0.04], [0.05, 0.02, -1], [40, 24, 6], 2);
      cu.rotation.y += 0.22 * g * k; cu.rotation.z += (0.27 * o * h + 0.05 * sin(v) * g) * k; cu.position.y += (1.6 * sin(v) * g - 3 * ens * h - 11.4 * cae + 0.7 * abs(sin(w * 8)) * rie) * k; cu.position.z -= 5 * cae * k; cu.rotation.x -= (0.16 * cae - 0.1 * ens * h) * k; cu.scale.y *= 1 - 0.05 * max(0, sin(PI * tope((w - 3.1) / 0.34))) * h * k;
      posa(0, h * k, [-42 + 6 * cae, 48 + 15 * o + 26 * susto * (1 - cae) - 30 * cae * (1 - susto) + 14 * cae * susto, 12 - 16 * cae * (1 - susto)], [-0.95, 0.12 + 0.5 * o + 0.7 * susto - 0.7 * cae * (1 - susto), 0.25], [0, -1, 0.15 + 0.6 * susto], [-34, 42, -14], 8);
      posa(1, h * k, [42 - 6 * cae, 47 - 15 * o + 26 * susto * (1 - cae) - 42 * cae * (1 - susto) + 6 * cae * susto, 12 - 18 * cae * (1 - susto)], [0.95, 0.12 - 0.5 * o + 0.7 * susto - 0.7 * cae * (1 - susto), 0.25], [0, -1, 0.15 + 0.6 * susto], [34, 42, -14], 8);
      for (const [p, pie, i, l] of [[pi, fi, 5, -1], [pd, fd, 6, 1]]) { p.position.z = base[i].z + (2 * cae + 0) * k; if (h * k > 0.001) { p.position.y -= 10.4 * cae * k; p.rotation.x -= (1.36 * cae + 0.06 * sin(w * 8 + l) * rie) * k; p.rotation.z = (0.16 * l * cae + 0.1 * l * ens * h) * k; pie.rotation.x -= 0.1 * sin(w * 7 + l) * rie * k; } }
      return [(0.05 * g - 0.03 * h - 0.12 * susto + 0.06 * rie * sin(w * 9)) * k, (0.24 * g - 0.04 * h) * k, (-0.2 * o * h + 0.05 * sin(v) * g + 0.07 * rie) * k];
    };
  }
  // Con las manos vacías (`tiene`, de 1 a 0: guardó lo que llevaba) los brazos cuelgan como los de cualquiera, con el vaivén del paso, y no hace su oficio.
  const cuelga = brazos.map((a, i) => ({ en: [25.2 * a.l, 23.2, 9], giro: palma([-0.3 * a.l, -10.8, 5.5], [-0.42 * a.l, -0.1, -0.9]).multiply(inv0[i]), polo: [25.5 * a.l, 34, 3.5] })), VA = new T.Vector3(), Q0 = new T.Quaternion();
  const suelto = (a, i, k) => { const c = cuelga[i]; VA.copy(a.vaiven ?? VA.set(0, 0, 0)); Q0.copy(a.pone).multiply(c.giro); lleva(a, k, c.en[0] + VA.x, c.en[1] + VA.y, c.en[2] + VA.z, Q0, { arco: 0, polo: c.polo }); a.vaiven?.copy(VA); };
  const suyo = haz[quien];
  return { [quien]: (t, k) => { mecida.x = mecida.z = 0; mecida.fin = null; const tiene = b[0].userData.tiene ?? 1, l = suyo(t, k * tiene); if (tiene < 1) brazos.forEach((a, i) => { suelto(a, i, 1 - tiene); }); return l; } };
}
/** Los dos gestos de cada uno, con el segundo en que empiezan y lo que duran. */
export const GESTOS_GENTE = { cuidadora: ['cepilla las placas', 'le rasca la aleta'], nidera: ['alza el farol', 'suelta las tortuguitas'], coralero: ['pega un brote', 'mide el coral'], buza: ['enseña la caracola', 'sacude las aletas'], caracolero: ['sopla el caracol', 'mueve la flecha'], lanchero: ['empuja la lancha', 'llama'], redera: ['teje un nudo', 'sacude la red'], coquera: ['ofrece el coco', 'abre un coco'], vidriero: ['mira a contraluz', 'suenan los hilos'], surfito: ['encera la tabla', 'practica y se cae sentado'] };
