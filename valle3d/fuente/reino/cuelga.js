// Lo que llevan los del reino y se mueve por su cuenta: las cubetas, el banderín, las pelotas, las abejas y el halcón. Va cosido al mismo oso, en dos huesos de más (18 y
// 19) y en el suelto (8): no suma dibujos. El juglar recuerda qué pelota salió primero para recogerlas incluso si cambia la escena.
import * as T from 'three';
import { giraConAgua, planta } from './pasos-agua.js';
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
    if (h.vueltaAgua) giraConAgua(o, h.vueltaAgua);
    planta(o);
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
    // Bajo la cubierta el aire sale por el frente del quiosco. El banderín del heraldo
    // cae hacia la plaza y deja a la vista los ojos de quien se refugia a su lado.
    const rumbo = atan2(-v.z, v.x + 0.35 * (1 - p)) - 1.18 * (h.resguarda ?? 0);
    b.quaternion.setFromAxisAngle(ARRIBA, rumbo + (0.05 + 0.1 * anda) * sin(t * 1.7) + 0.09 * anda * sin((h.zanco ?? 0) * 2 * PI - 0.8) + 0.3 * (h.viento ?? 0) * sin(t * 5.3)).premultiply(tr).multiply(rt);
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
const TAU = 0.6, TIENE = 0.5, VUELA = 3 * TAU - TIENE, SUBE = 88, DENTRO = 27, FUERA = 35;
/** Por dónde anda cada patita: lanza hacia dentro y recibe hacia fuera. */
const patita = (l, t) => { const w = mod((t - (l < 0 ? 0 : TAU)) / (2 * TAU), 1), c = 1 - TIENE / (2 * TAU), va1 = w < c, k = va1 ? w / c : (w - c) / (1 - c), s = 0.5 - 0.5 * cos(PI * k); return [mezcla(va1 ? DENTRO : FUERA, va1 ? FUERA : DENTRO, s), 33 + (va1 ? 2.4 : -3.6) * sin(PI * k), 22.5]; };
// En la derecha se separan las dos pelotas lo suficiente para que quepa también la costura.
// Los tres primeros apoyos son los de reposo, los otros dos están en el centro de cada palma.
const APOYOS = [[13.1, 42, 33], [-18, 41, 31], [23.9, 41, 30], [-18.8, 41, 31], [18.8, 41, 31]];
export function malabares(o) {
  const l = [...masHuesos(o, PELOTAS.slice(0, 2)), o.huesos[8]], inv = o.obj.children.find((h) => h.isSkinnedMesh).skeleton.boneInverses, mueve = o.anima;
  const poses = [-1, 1].map(() => ({ en: [31, 32, 23], dedos: [0.12, 0.08, 1], palma: [-0.06, 1, 0], polo: [45, 20, 0] }));
  const en = APOYOS.map(() => new T.Vector3()), del = new T.Vector3(), al = new T.Vector3(), p = [];
  // La primera en salir es la de dentro. Si interrumpen el número, recoger las tres antes de bajar los brazos.
  let orden = [2, 0, 1], antes = -1e9, anterior = 0, empieza = Infinity, total = Infinity, recoge = Infinity;
  const fin = () => (total - 1) * TAU + VUELA;
  const descansa = () => { empieza = total = recoge = Infinity; };
  o.anima = (t, h = {}, ...mas) => {
    const pide = h.malabar ?? 0, dt = t - antes, termina = pide <= 0.5 || (pide < 0.98 && pide < anterior);
    antes = t;
    anterior = pide;
    if (dt < 0 || dt > 0.6) { descansa(); orden = [2, 0, 1]; }
    if (pide > 0.5 && empieza === Infinity) empieza = t + 0.5;
    const u = t - empieza;
    if (termina && empieza !== Infinity && total === Infinity) {
      if (u < 0) descansa();
      else {
        // Cada par de lanzamientos devuelve una pelota a la izquierda y dos a la derecha.
        total = 2 * Math.ceil((1 + u / TAU) / 2);
        recoge = u;
      }
    }
    const k = max(suave(pide), empieza === Infinity ? 0 : paso(-0.5, 0, u) * (total === Infinity ? 1 : 1 - paso(fin(), fin() + 0.45, u)));
    if (k > 0.001) {
      for (const i of [0, 1]) poses[i].en = patita(i ? 1 : -1, max(0, u) + TAU);
      h = { ...h, manos: [0, 1].map((i) => {
        const m = h.manos?.[i];
        return { capas: [...(m?.capas ?? (m ? [[m, 1]] : [])), [poses[i], k]] };
      }) };
    }
    const sale = mueve(t, h, ...mas);
    // Tomar los puntos de apoyo de las manos ya animadas, también al andar o al inclinarse.
    for (const lado of [-1, 1]) {
      const m = deMano(o, lado), r = inv[MANO[lado][2]].elements;
      for (let i = 0; i < en.length; i++) {
        const a = APOYOS[i];
        if (a[0] * lado < 0) continue;
        en[i].set(a[0] + r[12], a[1] + r[13], a[2] + r[14]).applyMatrix4(m);
        en[i].y += CU[1];
      }
    }
    const turno = min(total - 1, floor(u / TAU));
    for (let i = 0; i < 3; i++) {
      const j = orden[i], n = i + 3 * floor((turno - i) / 3); // último lanzamiento de este color
      if (n < 0) en[i].toArray(p);
      else {
        const izq = n % 2, f = tope((u - n * TAU) / VUELA);
        del.copy(en[n < 3 ? i : 4 - izq]);
        al.copy(en[3 + izq]);
        if (n + 3 >= total) {
          const sitio = total === 2 ? 1 - n : n + 3 - total;
          al.lerp(en[sitio], paso(recoge, recoge + 0.4, u));
        }
        // Los arcos alternos pasan por delante, con espacio para la pelota que vuelve.
        del.lerp(al, f);
        del.y += SUBE * 4 * f * (1 - f);
        del.z += (izq ? 25 : 7) * sin(PI * f);
        del.toArray(p);
      }
      pon(l[j], p, PELOTAS[j], j < 2 ? PELOTAS[j] : CU);
    }
    if (u >= fin() + 0.45) {
      orden = total === 2 ? [orden[1], orden[0], orden[2]] : orden.map((_, i) => orden[(total + i) % 3]);
      descansa();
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
