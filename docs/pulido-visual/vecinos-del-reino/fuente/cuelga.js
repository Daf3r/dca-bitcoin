// Lo que llevan los del reino y se mueve por su cuenta: las cubetas, el banderín, las pelotas, las abejas y el halcón. Va cosido al mismo oso, en dos huesos de más (18 y
// 19) y en el suelto (8): no suma dibujos. Se mueve después de cada cuadro y todo sale del reloj y del paso: no guarda nada.
import * as T from 'three';
import { hazHalcon } from './halcon.js';
import { mezcla, paso, tope } from './util.js';

const ARRIBA = new T.Vector3(0, 1, 0), { sin, cos, PI, atan2, floor, hypot, max, min } = Math, CU = [0, 12, 0], MANO = { [-1]: [3, 9, 11], 1: [4, 10, 12] };
const q = new T.Quaternion(), va = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), P = new T.Vector3(), M = new T.Matrix4();
/** Un giro por el lado corto. */
const vuelta = (a) => a - 2 * PI * Math.round(a / (2 * PI));
const suave = (k) => { const u = tope(k); return u * u * (3 - 2 * u); }, mod = (a, b) => ((a % b) + b) % b;

/** Le da a un oso ya hecho los huesos de más: `puntos` = [[x, y, z, padre]…], en sus medidas. Devuelve [los huesos]. */
function masHuesos(o, puntos) {
  const mallas = [];
  o.obj.traverse((h) => { if (h.isSkinnedMesh) mallas.push(h); });
  const antes = mallas[0].skeleton, l = puntos.map(([x, y, z, padre = 1]) => { const h = new T.Bone(), r = antes.boneInverses[padre].elements; h.position.set(x + r[12], y + r[13], z + r[14]); o.huesos[padre].add(h); return h; });
  const esq = new T.Skeleton([...antes.bones, ...l], [...antes.boneInverses, ...puntos.map(([x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z))]);
  for (const m of mallas) m.skeleton = esq;
  return l;
}
/** Después de lo suyo, `f(t, h)`: `h`, lo que se le pidió. */
const despues = (o, f) => { const mueve = o.anima; o.anima = (t, h = {}, ...mas) => { const sale = mueve(t, h, ...mas); f(t, h ?? {}); return sale; }; o.anima(0); return o; };
/** El giro del cuerpo, al revés: con él, algo cosido al cuerpo queda derecho. */
const aPlomo = (o) => q.copy(o.huesos[0].quaternion).multiply(o.huesos[1].quaternion).invert();
/** Dónde está y cómo va una patita, vista desde el cuerpo. */
const deMano = (o, l) => { M.identity(); for (const i of MANO[l]) { o.huesos[i].updateMatrix(); M.multiply(o.huesos[i].matrix); } return M; };
/** Pone lo que nació en `centro` en el punto `p`, girado `g`; el hueso nace en `nace`. */
const pon = (h, p, centro, nace, g) => { v.set(centro[0] - nace[0], centro[1] - nace[1], centro[2] - nace[2]); if (g) { v.applyQuaternion(g); h.quaternion.copy(g); } h.position.set(p[0] - v.x - CU[0], p[1] - v.y - CU[1], p[2] - v.z - CU[2]); };

/** Las cubetas de la aguadora: cada una cuelga de la punta del balancín, a plomo aunque el cuerpo se incline, y se mece un poco después del paso. */
export function cubetas(o) {
  const l = masHuesos(o, [[-43.4, 50, -0.7], [43.4, 50, -0.7]]);
  return despues(o, (t, h) => {
    const anda = h.anda ?? 0, z = (h.zanco ?? 0) * 2 * PI;
    aPlomo(o);
    for (const [i, c] of l.entries()) c.quaternion.copy(q).multiply(va.setFromEuler(e.set(0.1 * anda * sin(z - 0.9 - i * 0.5) + 0.014 * sin(t * 1.15 + i * 1.7), 0, 0.035 * anda * sin(z * 2 - 0.6 + i) + 0.01 * sin(t * 0.8 + i * 2.2))));
  });
}
/** Dónde va la trompeta, en la patita: un poco recostada hacia atrás, para que de lado no le cruce la cara. */
export const TROMPETA = { x: 35.6, y: 30, z: 13.2, rx: -0.17, rz: -0.05 };
/** El banderín: gira sobre la trompeta para caer siempre a plomo. */
export function banderin(o) {
  const tr = new T.Quaternion().setFromEuler(new T.Euler(TROMPETA.rx, 0, TROMPETA.rz)), en = new T.Vector3(0, 60, 0).applyQuaternion(tr), [b] = masHuesos(o, [[TROMPETA.x + en.x, TROMPETA.y + en.y, TROMPETA.z + en.z, 12]]), rt = tr.clone().invert();
  return despues(o, (t, h) => {
    q.copy(o.huesos[0].quaternion).multiply(o.huesos[1].quaternion);
    for (const i of MANO[1]) q.multiply(o.huesos[i].quaternion);
    v.set(0, -1, 0).applyQuaternion(q.multiply(tr).invert()); // en las medidas de la trompeta
    const p = hypot(v.x, v.z), anda = h.anda ?? 0;
    b.quaternion.setFromAxisAngle(ARRIBA, atan2(-v.z, v.x + 0.35 * (1 - p)) + (0.05 + 0.1 * anda) * sin(t * 1.7) + 0.09 * anda * sin((h.zanco ?? 0) * 2 * PI - 0.8) + 0.3 * (h.viento ?? 0) * sin(t * 5.3)).premultiply(tr).multiply(rt);
  });
}
/** Las abejas: van y vienen junto a la colmena, sin pasar por la cara. `abejas`: 1, todas fuera; 0, dentro (de noche y con lluvia). */
const ABEJAS = [[-22, 50, 40, 0], [22, 40, 44, 2.1], [6, 46, 58, 4.4]], NACEN = [[-22, 52, 40], [22, 40, 44], [6, 56, 47]];
export function abejas(o) {
  const l = [...masHuesos(o, NACEN.slice(0, 2)), o.huesos[8]];
  return despues(o, (t, h) => {
    const k = h.abejas ?? 1;
    for (const [i, b] of l.entries()) {
      const [x, y, z, f] = ABEJAS[i], s = suave(k * 1.6 - i * 0.3), en = (u) => [x + 6 * sin(u * 0.9 + f) + 2 * sin(u * 2.3 + f), y + 2.6 * sin(u * 1.7 + f * 2), z + 5 * cos(u * 0.9 + f)], a = en(t), c = en(t + 0.05), g = va.setFromEuler(e.set(0, atan2(c[0] - a[0], c[2] - a[2]), 0.16 * sin(t * 3 + f)));
      pon(b, [mezcla(0, a[0], s), mezcla(26, a[1], s), mezcla(46, a[2], s)], NACEN[i], i < 2 ? NACEN[i] : CU, g);
      b.scale.setScalar(max(0.001, paso(0.04, 0.3, s)));
      if (i === 2) { v.set(NACEN[2][0] - CU[0], NACEN[2][1] - CU[1], NACEN[2][2] - CU[2]).applyQuaternion(g).multiplyScalar(1 - b.scale.x); b.position.add(v); }
    }
  });
}
/** El juglar. `malabar`, de 0 (las tiene en las palmas) a 1 (las lanza): tres pelotas, una mano y la otra, sin que dos se crucen. */
export const PELOTAS = [[-18, 41, 31], [23.4, 41, 30], [13.6, 42, 33]];
// Suben por fuera de la cara y se cruzan por encima del gorro: así nunca le tapan los ojos. Sale por dentro y se recibe por fuera, que es lo que impide que dos se topen.
const TAU = 0.6, TIENE = 0.5, VUELA = 3 * TAU - TIENE, SUBE = 88, DENTRO = 27, FUERA = 35, LISTA = [-1, 1].map(() => ({ en: [31, 32, 23], dedos: [0.12, 0.08, 1], palma: [-0.06, 1, 0], polo: [45, 20, 0] }));
/** Por dónde anda cada patita: lanza hacia dentro y recibe hacia fuera. */
const patita = (l, t) => { const w = mod((t - (l < 0 ? 0 : TAU)) / (2 * TAU), 1), c = 1 - TIENE / (2 * TAU), va1 = w < c, k = va1 ? w / c : (w - c) / (1 - c), s = 0.5 - 0.5 * cos(PI * k); return [mezcla(va1 ? DENTRO : FUERA, va1 ? FUERA : DENTRO, s), 33 + (va1 ? 2.4 : -3.6) * sin(PI * k), 22.5]; };
export function malabares(o) {
  const l = [...masHuesos(o, PELOTAS.slice(0, 2)), o.huesos[8]], suya = [-1, 1, 1], inv = o.obj.children.find((h) => h.isSkinnedMesh).skeleton.boneInverses, mueve = o.anima;
  // Cada pelota empieza y termina en la palma, nunca por el aire: `en1[i]`, cuánto anda ya en el juego. Las patitas esperan a la última.
  const en1 = [0, 0, 0]; let antes = -1e9;
  // Las patitas van antes que el oso: por eso no basta con `despues`.
  o.anima = (t, h = {}, ...mas) => {
    const pide = h.malabar ?? 0, dt = t - antes, salta = dt < 0 || dt > 0.6; antes = t;
    for (const i of [0, 1, 2]) {
      const w = mod(t - i * TAU, 3 * TAU) - VUELA, va1 = pide > 0.5 ? 1 : 0; // recién caída en la mano, y aún le queda medio segundo ahí
      if (salta) en1[i] = va1; else if ((en1[i] > 0 && en1[i] < 1) || (w >= 0 && w < 0.12)) en1[i] = min(1, max(0, en1[i] + (va1 ? dt : -dt) / 0.3));
    }
    const k = max(pide, ...en1.map(suave));
    if (k > 0.001) { for (const i of [0, 1]) LISTA[i].en = patita(i ? 1 : -1, t); h = { ...h, manos: [0, 1].map((i) => { const m = h.manos?.[i]; return { capas: [...(m?.capas ?? (m ? [[m, 1]] : [])), [LISTA[i], k === pide ? suave(k) : max(suave(pide), k)]] }; }) }; }
    const sale = mueve(t, h, ...mas);
    for (const [i, b] of l.entries()) {
      const s = suave(en1[i]), r = inv[MANO[suya[i]][2]].elements, L = v.set(PELOTAS[i][0] + r[12], PELOTAS[i][1] + r[13], PELOTAS[i][2] + r[14]).applyMatrix4(deMano(o, suya[i])).toArray().map((n, j) => n + CU[j]);
      if (s > 0) {
        const u = t - i * TAU, n = i + 3 * floor(u / (3 * TAU)), w = mod(u, 3 * TAU), a = n % 2 ? 1 : -1, en = ([x, y, z], lado) => [x * lado, y + 9.4, z + 5.6];
        let J;
        if (w < VUELA) { const f = w / VUELA, A = en(patita(a, t - w), a), B = en(patita(-a, t - w + VUELA), -a); J = [mezcla(A[0], B[0], f), mezcla(A[1], B[1], f) + SUBE * 4 * f * (1 - f), mezcla(A[2], B[2], f) + 7 * sin(PI * f)]; } else J = en(patita(-a, t), -a);
        for (let j = 0; j < 3; j++) L[j] = mezcla(L[j], J[j], s);
      }
      pon(b, L, PELOTAS[i], i < 2 ? PELOTAS[i] : CU);
    }
    return sale;
  };
  o.anima(0);
  return o;
}
/** El halcón, en el puño de quien lo vuela. `halcon`: nada, posado; `false`, no está; o `{ p, k, ry, rx, rz, vuela, abre… }`, por el aire, en las medidas de su dueña: `k`, de 0 (en el puño) a 1 (en `p`). */
export function conHalcon(o, op) {
  const hal = hazHalcon({ alto: 100, fase: (op?.fase ?? 0) + 0.4 });
  o.obj.add(hal.obj);
  o.halcon = hal;
  return despues(o, (t, h) => {
    const d = h.halcon, g = hal.obj;
    g.visible = d !== false;
    if (!g.visible) return;
    // Posado: sobre el puño, siempre derecho.
    deMano(o, -1);
    v.set(0, 3.4, 0).applyMatrix4(M); // un poco hacia los dedos
    const cu = o.huesos[1];
    v.multiply(cu.scale).applyQuaternion(cu.quaternion).add(cu.position);
    v.y += 5.4;
    const k = d?.p ? d.k ?? 1 : 0;
    g.position.copy(v);
    if (k) g.position.lerp(P.set(...d.p), k);
    g.rotation.set((d?.rx ?? 0) * k, 0.42 + k * vuelta((d?.ry ?? 0) - 0.42), (d?.rz ?? 0) * k, 'YXZ');
    hal.anima(t, { anda: (h.anda ?? 0) * (1 - k), zanco: h.zanco ?? 0, ...(d ?? {}) });
  });
}
