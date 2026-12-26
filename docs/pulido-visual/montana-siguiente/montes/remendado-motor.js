// ── Lo que se estira y lo que cuelga. Este texto entra en gestos.js. Huesos de más, del 17 en adelante: nueve por brazo y cinco para la capa. Cada punto
// de la malla obedece a tres seguidos (una curva cuadrática): por eso el brazo se dobla parejo y la capa no se quiebra. ──
// Al pasarlo a la app: `main` ya usa el hueso 17 para la falda, así que aquí DESDE sería 18 (y CAPA y los 20 a 50 de `hueso` siguen igual).
const NB = 9, NC = 5, DESDE = 17, enC = (k, n) => (k - 0.5) / (n - 2), ARRIBA = new T.Vector3(0, 1, 0);
/** En `hueso`: 20 a 30, el brazo izquierdo de punta a punta; 30 a 40, el derecho; 40 a 50, la capa de arriba abajo. */
export function reparteDeMas(v, si, sw, i) {
  const g = Math.floor(v / 10) - 2, n = g === 2 ? NC : NB, base = DESDE + g * NB, u = tope((v - 20 - g * 10) / 9.98) * (n - 2), k = Math.min(n - 3, Math.floor(u)), t = u - k;
  const w = [0.5 * (1 - t) ** 2, 0.5 * (1 + 2 * t - 2 * t * t), 0.5 * t * t].map((x) => Math.round(x * 255));
  w[1] += 255 - w[0] - w[1] - w[2];
  for (let j = 0; j < 3; j++) { si[i + j] = base + k + j; sw[i + j] = w[j]; }
}
/** Los cuadros de una curva: dónde va cada hueso y cómo gira, sin torcerse. `en(u)` da el punto, también un poco antes y después de los extremos. */
function cuadros(en, n, q0, t0) {
  const l = [], a = new T.Vector3(), b2 = new T.Vector3();
  let q = null, antes = null;
  for (let k = 0; k < n; k++) {
    const u = enC(k, n), p = en(u, new T.Vector3()), tg = en(u + 0.02, a).clone().sub(en(u - 0.02, b2)), largo = tg.length() / 0.04;
    tg.normalize();
    q = q ? new T.Quaternion().setFromUnitVectors(antes, tg).multiply(q) : new T.Quaternion().setFromUnitVectors(t0 ?? ARRIBA, tg).multiply(q0 ?? UNO);
    antes = tg;
    l.push({ p, q, tg, largo });
  }
  return l;
}
/** Una curva que se puede preguntar fuera de sus extremos: sigue derecho. */
const sigueRecto = (c) => (u, out) => { const v = tope(u); c.getPointAt(v, out); if (u !== v) out.addScaledVector(c.getTangentAt(v), (u - v) * c.getLength()); return out; };
const curvaDe = (h, c, f) => new T.CatmullRomCurve3([h.clone(), c.clone(), f.clone()]);
export function huesosDeMas(b, art, dy) {
  const O = new T.Vector3(0, 12, 0);
  for (const i of [0, 1]) {
    const a = art.brazos[i], l = cuadros(sigueRecto(curvaDe(a.h, a.c, a.f)), NB);
    for (const { p, q } of l) { const h = new T.Bone(); h.position.copy(p).sub(O); h.quaternion.copy(q); b[1].add(h); b.push(h); }
  }
  for (let k = 0; k < NC; k++) { const h = new T.Bone(); h.position.set(0, 50 - 42 * enC(k, NC) - 12, -16); b[1].add(h); b.push(h); }
}
/** El brazo que se estira. En reposo es una manguera suave que pasa por el hombro, el codo y la muñeca; al estirarse crece por su camino, como quien no quiere. */
function brazoLargo(a, b, dy) {
  const i = a.l < 0 ? 0 : 1, suyos = b.slice(DESDE + i * NB, DESDE + (i + 1) * NB), O = new T.Vector3(0, 12 + dy, 0);
  const L0 = curvaDe(a.h, a.c, a.f).getLength(), [r0] = cuadros(sigueRecto(curvaDe(a.h, a.c, a.f)), NB), q0 = r0.q.clone(), t0 = r0.tg.clone(), Zp = new T.Vector3(), Yp = new T.Vector3(), X = new T.Vector3();
  let k = 0, via = null, q = 0;
  return {
    /**
     * `alarga`: { lado, k (0 a 1, cuánto ha llegado), en (la muñeca, en medidas de oso), dedos, palma, sale (hacia dónde sale del hombro), panza (cuánto se comba) }.
     * La patita recorre la misma curva que después ocupa el brazo.
     */
    alarga(p, brazo, baja) {
      k = p?.k ?? 0;
      if (k <= 0.0005) { via = null; return; }
      const fin = new T.Vector3(p.en[0], p.en[1] + baja, p.en[2]), d = fin.distanceTo(a.h), panza = p.panza ?? 0.4, dedos = new T.Vector3(...p.dedos).normalize();
      via = p.via ? new T.CatmullRomCurve3([a.h.clone(), ...p.via.map((v) => new T.Vector3(v[0], v[1] + baja, v[2])), fin], false, 'centripetal')
        : new T.CubicBezierCurve3(a.h.clone(), a.h.clone().addScaledVector(X.set(...(p.sale ?? [a.l, 0.1, 0.4])).normalize(), d * panza), fin.clone().addScaledVector(dedos, -d * panza), fin);
      // Al principio la patita deja lo que hacía y entra en el camino; al final gira hasta como tiene que quedar.
      const entra = paso(0, 0.22, k), u = mezclaN(0.1, 1, k), en = via.getPointAt(u), tg = via.getTangentAt(u);
      brazo.meta.lerp(en, entra);
      q = entra;
      Zp.set(...p.palma);
      const fino = p.firme ? 1 : paso(0.62, 1, k); // `firme`: lleva algo que va derecho todo el camino
      Yp.copy(tg).lerp(dedos, fino).normalize();
      Zp.addScaledVector(Yp, -Zp.dot(Yp)).normalize();
      const giro = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Yp, Zp), Yp, Zp)).multiply(brazo.reposo ??= giroInverso(brazo));
      brazo.pone.slerp(giro, entra);
    },
    sigue(brazo, codo, muneca) {
      const corta = sigueRecto(curvaDe(a.h, codo, brazo.meta)), larga = via && ((u, out) => { const v = u * mezclaN(0.1, 1, k), w = tope(v); via.getPointAt(w, out); if (v !== w) out.addScaledVector(via.getTangentAt(w), (v - w) * via.getLength()); return out; });
      const z = new T.Vector3(), otro = new T.Vector3(), en = larga ? (u, out) => corta(u, out).lerp(larga(u, otro), q * paso(-0.1, 0.55, u + q * 0.6)) : corta, l = cuadros(en, NB, q0, t0);
      l.forEach((c, j) => { const e = c.largo / L0, f = 1 / Math.max(0.6, e) ** 0.2; suyos[j].position.copy(c.p).sub(O); suyos[j].quaternion.copy(c.q); suyos[j].scale.set(Math.min(1.08, f), Math.max(0.5, e), Math.min(1.08, f)); });
      // La patita va suelta, justo al final de la curva.
      en(1, z);
      brazo.hombro.quaternion.identity();
      brazo.codo.quaternion.identity();
      brazo.codo.position.copy(brazo.c).sub(brazo.h);
      brazo.mano.position.copy(z).sub(brazo.c);
      brazo.mano.quaternion.copy(brazo.pone);
      void muneca;
    },
  };
}
const mezclaN = (a, b, t) => a + (b - a) * t;
const giroInverso = (a) => a.giro0.clone().invert();
/** La capa: cinco tramos que cuelgan de los hombros. Se queda atrás al andar y ondea con el viento; nunca va hacia las piernas. */
function capaQueCuelga(b) {
  const suyos = b.slice(DESDE + 2 * NB, DESDE + 2 * NB + NC), z0 = suyos.map((h) => h.position.clone());
  return (t, { anda, viento, gira, cae }) => {
    let y = z0[0].y, z = z0[0].z, x = 0;
    suyos.forEach((h, k) => {
      const v = Math.max(0, enC(k, NC)), sopla = viento * (0.34 + 0.5 * v + 0.2 * v * sin(t * 6.1 - v * 4.2)), th = (0.012 + 0.014 * sin(t * 1.3 - v * 2.4)) + 0.2 * anda * (0.55 + 0.45 * v) + 0.03 * anda * sin(t * 7 - v * 3) + sopla + 0.5 * cae * v, lado = viento * 0.12 * sin(t * 4.3 - v * 5) + 0.012 * sin(t * 0.9 + v * 3) - gira * 0.25 * v;
      if (k) { const L = z0[k - 1].y - z0[k].y; y -= L * cos(th); z -= L * sin(th); x += L * sin(lado); }
      h.position.set(x, y, z);
      h.rotation.set(th, 0, lado);
    });
  };
}
// ── La falda, al sentarse. Dos huesos: el ruedo (17), que baja al suelo y se abre a los lados y atrás, y el regazo (18), que la sube por delante encima de las patas:
// así los zapatos salen por debajo del ruedo. Cuánto obedece cada punto sale de dónde está; de pie, los dos quietos y la falda es la de siempre. ──
/** Sentado en el suelo, en medidas de oso: cuánto baja el cuerpo, cuánto bajan, se abren y salen las patas (y con falda, que es más ancha, cuánto más). */
const SIENTA = { baja: 8.6, pata: 6.6, abre: 2.4, sale: 7, falda: 13 };
/** Un punto del cuerpo que queda por fuera del torso es de la falda. Devuelve si lo era. */
export function reparteFalda(pos, i, [y0, r], si, sw) {
  const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i) / 0.9, R = Math.hypot(x, z), en = y > y0 + 17 ? mezclaN(23.4, Math.max(r - 6, 25), tope((33 - y) / (16 - y0))) : mezclaN(Math.max(r - 6, 25), r, tope((y0 + 17 - y) / 17) ** 1.3);
  if (y > 33 || R < en - 1.4) return false;
  const h = tope((33 - y) / (33 - y0)), a = Math.abs(Math.atan2(x, z)), sube = h * paso(1.25, 0.66, a) * (1 - 0.85 * paso(0.5, 0.1, a)), w = [h - sube, sube].map((k) => Math.round(k * 255));
  si.set([1, DESDE, DESDE + 1, 0], i * 4); sw.set([255 - w[0] - Math.min(w[1], 255 - w[0]), w[0], Math.min(w[1], 255 - w[0]), 0], i * 4);
  return true;
}
export function huesosDeFalda(b) { for (const p of [[0, 33 - 12, 0], [0, 8 - 12, 25]]) { const h = new T.Bone(); h.position.set(...p); b[1].add(h); b.push(h); } }
/** `k`, cuánto se ha sentado. */
function faldaQueSeDobla(b) {
  const [ruedo, regazo] = b.slice(DESDE), casa = regazo.position.clone();
  return (k) => { ruedo.scale.set(1 + 0.13 * k, 1 - 0.1 * k, 1 + 0.13 * k); regazo.position.set(casa.x, casa.y + 25 * k ** 0.8, casa.z + 4 * k); regazo.rotation.x = -0.5 * k; };
}
