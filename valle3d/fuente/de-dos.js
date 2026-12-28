// (780) Dos vecinos. La pose se consulta al planear el camino y al animar.
// Las manos se ajustan después de respirar y girar, con los huesos de ese cuadro.
import * as T from 'three';
import { PISO } from './pueblo.js';
import { flor, pelota } from './flor-y-pelota.js';
import { publico } from './paseos-de-plaza.js';

const { sin, cos, PI, max, min } = Math,
  V = (...a) => new T.Vector3(...a);
const sat = x => max(0, min(1, x)),
  mix = (a, b, w) => a + (b - a) * w,
  sm = t => sat(t) ** 2 * (3 - 2 * sat(t)),
  q = (t, a, b) => sm((t - a) / (b - a)),
  pulso = (t, a, b, c, d) => q(t, a, b) - q(t, c, d),
  camp = (t, a, b) => sin(PI * sat((t - a) / (b - a))) ** 2;
const quieta = { en: [26, 24, 11], dedos: [0.24, -0.93, 0.25], palma: [-0.45, -0.2, -0.86], polo: [30, 26, 0] };
const X = -33,
  Z = 103;
const dpos = (x, y, z) => V(X + x, PISO + y, Z + z);

function apoya(s, { i, meta, dedos, palma, peso, polo }) {
  const a = s.anima.brazos[i],
    cu = s.huesos[1],
    inv = cu.getWorldQuaternion(new T.Quaternion()).invert();
  const p = cu.worldToLocal(dpos(...meta));
  p.y += 12;
  const apunta = w =>
    V(...w)
      .normalize()
      .applyQuaternion(inv)
      .toArray();
  a.meta.lerp(p, peso);
  a.pone.slerp(s.anima.giroVivo(i, apunta(dedos), apunta(palma)), peso);
  a.polo.lerp(V(...(polo || [34 * a.l, 21, 7])), peso);
  s.anima.llega(a);
}

function gesto(s, f, fuerza) {
  const h = s.huesos;
  const cara = h[2].rotation;
  cara.set(mix(cara.x, f.cara[0], fuerza), mix(cara.y, f.cara[1], fuerza), mix(cara.z, f.cara[2], fuerza));
  h[1].rotation.z += f.cuerpo * fuerza;
  h[1].rotation.x += f.inclina * fuerza;
  s.obj.updateMatrixWorld(true);
  for (const objetivo of f.metas) apoya(s, fuerza === 1 ? objetivo : { ...objetivo, peso: objetivo.peso * fuerza });
}

// Reloj en segundos y posiciones en metros, medidos desde el centro de la pareja.
function pose(j, t, { x, z = 0, yaw = 0.61, cuello = 0.38, pitch = 0, roll = 0, duerme = 0, cuerpo = 0, inclina = 0, manos = [], ...mas }) {
  return {
    x,
    z,
    ry: (1 - 2 * j) * yaw,
    cuerpo,
    inclina,
    metas: [],
    cara: [pitch + 0.028 * sin(PI * t + 1.3 * j), (1 - 2 * j) * cuello + 0.027 * sin((2 * PI * t) / 3 + j), roll + 0.018 * sin((PI * t) / 3 + j)],
    h: { manos, duerme, apoya: 0, propio: true, ...mas },
  };
}
function mano(s, i, meta, dedos, palma, peso = 1, polo = null) {
  if (peso > 0) s.metas.push({ i, meta, dedos, palma, peso, polo });
}
function cinco(t, r) {
  let c1 = camp(t, 1.13, 1.97),
    c2 = camp(t, 2.37, 3.03);
  for (let j of [0, 1]) {
    const L = 1 - 2 * j,
      ini = 0.17 + j * 0.42,
      g = pulso(t, ini, ini + 0.54, 3.01, 3.59),
      hit = c1 + c2,
      brinco = sat((t - 3.65 - 0.07 * j) / 0.56),
      saludo = pulso(t, 4.41 + j * 0.18, 5.06 + j * 0.18, 5.25 + j * 0.1, 5.95 + j * 0.05);
    const s = (r.p[j] = pose(j, t, {
      x: -L * 1.19 * (j ? r.b : r.a),
      yaw: 0.308,
      cuello: 0.638 - 0.27 * saludo,
      pitch: 0.157 * camp(t, 0.05, 0.68) - 0.101 * g + 0.12 * hit + 0.23 * camp(t, 4.92 + j * 0.37, 5.52 + j * 0.31),
      roll: L * (0.1 * g - 0.15 * hit),
      cuerpo: -L * (0.078 * hit - 0.067 * camp(t, 1.94, 2.36)),
      manos: [quieta, quieta],
      saluda: saludo,
      brio: 0.44,
      brazo: -L,
      brinca: brinco,
      prepara: camp(t, 3.32 + j * 0.07, 3.69 + j * 0.07),
    }));
    let pos = [
      -L * (0.55 - 0.354 * hit + 0.125 * camp(t, 1.94, 2.36)),
      1.18 + 0.13 * c1 + 0.17 * c2 + 0.05 * sin(t * 7) * (1 - hit),
      0.342 + 0.11 * (1 - hit),
    ];
    pos[0] *= j ? r.b : r.a;
    pos[1] *= (r.a + r.b) / 2;
    pos[2] *= j ? r.b : r.a;
    mano(s, 1 - j, pos, [L * 0.04, 1, 0.035], [L, 0, 0], g, [L * 36, 26, 0]);
    const arriba = pulso(t, 3.36 + j * 0.07, 3.88 + j * 0.07, 3.99 + j * 0.07, 4.64 + j * 0.07);
    if (arriba)
      for (let i = 0; i < 2; i++) {
        let a = 2 * i - 1;
        mano(
          s,
          i,
          [-L * 1.19 + a * (a === L ? 0.849 : 1.017), 1.875, 0.2].map(n => n * (j ? r.b : r.a)),
          [a * 0.43, 0.9, 0],
          [0, 0, 1],
          arriba
        );
      }
  }
}
function regalo(t, r) {
  const ofrece = q(t, 0.55, 2.18),
    recoge = q(t, 3.34, 4.65),
    g = q(t, 1.76, 2.68),
    sale = q(t, 3.08, 3.82),
    asiente = camp(t, 4.79, 5.55),
    saluda = pulso(t, 3.77, 4.16, 4.85, 5.43);
  let x = -0.36 + 0.36 * ofrece + 0.356 * recoge,
    y = (0.94 + 0.14 * ofrece + 0.21 * camp(t, 0.62, 2.15)) * (r.a + (1 - r.a) * recoge) + 0.336 * recoge - 0.135 * asiente,
    z = 0.48 + 0.243 * (1 - ofrece + recoge),
    a = -0.15 * (1 - ofrece) + 0.116 * recoge + 0.03 * sin(t * 3.22);
  r.o = { pos: [x, y, z], giro: [0.03 * sin(t * 3), 0.03 * cos(t * 5), a] };
  const A = (r.p[0] = pose(0, t, {
    x: -1.211 * r.a,
    yaw: 0.233,
    cuello: 0.67 - 0.28 * (1 - ofrece),
    roll: 0.09 - 0.18 * ofrece,
    pitch: -0.17 + 0.365 * (1 - ofrece) - 0.122 * recoge + 0.22 * camp(t, 5.27, 5.9),
    cuerpo: -0.056 * ofrece * (1 - sale),
    manos: [quieta, quieta],
    saluda: saluda,
    brazo: -1,
  }));
  const B = (r.p[1] = pose(1, t, {
    x: 1.535,
    yaw: 0.285,
    cuello: 0.58 - 0.17 * recoge + 0.19 * asiente,
    roll: 0.17 * ofrece - 0.175 * recoge,
    pitch: 0.135 + 0.155 * pulso(t, 0.65, 1.6, 3.47, 4.5) - 0.081 * recoge + 0.17 * asiente,
    cuerpo: 0.026 * g * (1 - recoge),
    inclina: 0.065 * g * (1 - recoge),
    manos: [quieta, quieta],
  }));
  for (const j of [0, 1]) {
    const lado = 1 - 2 * j,
      dy = j ? 0.36 : -0.025,
      s = j ? B : A,
      peso = j ? g : 1 - sale,
      sep = j ? 1 - g : sale;
    const ax = x - dy * sin(a),
      ay = y + dy * cos(a),
      az = z + dy * 0.03 * sin(t * 3);
    const meta = [
      ax - lado * ((j ? 0.245 - 0.012 * recoge : 0.267 * r.a) + 0.388 * sep),
      ay - (j ? 0.118 : 0.087) - 0.054 * sep,
      az - (j ? 0.018 : 0.009) + 0.115 * sep,
    ];
    mano(s, 1 - j, meta, [lado * 0.08, 1, 0.21], [lado, 0, 0], peso);
  }
  const gracias = pulso(t, 3.51, 4.18, 5.51, 6.2);
  mano(B, 1, [1.33, 1.31, 0.86], [-0.91, 0.4, 0.16], [0, 0, -1], gracias);
}
const R = 0.295;
function vuelo(t, x0, y0, x1, y1, inicio, bote, fin) {
  const h = t <= bote ? bote - inicio : fin - bote,
    dt = t <= bote ? t - inicio : t - bote,
    a = t <= bote ? y0 : R,
    b = t <= bote ? R : y1;
  return [mix(x0, x1, (t - inicio) / (fin - inicio)), mix(a, b, dt / h) + 4.905 * dt * (h - dt)];
}
function balon(t, r) {
  const xA = -0.866,
    xB = 1.08,
    yA = 1.53,
    yB = 1.29 * r.b;
  const p = 7 / 6,
    b = 1.75,
    h = 2.25,
    l = 3.375,
    f = 4.25,
    u = 29 / 6;
  const sale = q(t, 0.49, p),
    atrapa = q(t, h, h + 0.42),
    lanza = q(t, h + 0.68, l),
    llega = q(t, u, u + 0.46);
  const arco = (t > p && t < h) || (t > l && t < u);
  let [x, y] =
    t <= p
      ? [xA - 0.235 * (1 - sale), yA + 0.093 * (1 - sale) - 0.253 * camp(t, 0.22, 1.22)]
      : t < h
        ? vuelo(t, xA, yA, xB, yB, p, b, h)
        : t <= l
          ? [xB + 0.194 * (atrapa - lanza), yB - 0.219 * camp(t, h, h + 0.48) - 0.145 * camp(t, h + 0.49, l)]
          : t < u
            ? vuelo(t, xB, yB, xA, yA, l, f, u)
            : [xA - 0.235 * llega, yA - 0.326 * camp(t, u, u + 0.57) + 0.093 * llega];
  // Empalma la velocidad de las manos con cada parábola sin cambiar los dos botes.
  for (const [t0, , , vx, vy, sign] of [
    [p, yA, b - p, (xB - xA) / (h - p), (R - yA) / (b - p) + 4.905 * (b - p), -1],
    [h, yB, h - b, (xB - xA) / (h - p), (yB - R) / (h - b) - 4.905 * (h - b), 1],
    [l, yB, f - l, (xA - xB) / (u - l), (R - yB) / (f - l) + 4.905 * (f - l), -1],
    [u, yA, u - f, (xA - xB) / (u - l), (yA - R) / (u - f) - 4.905 * (u - f), 1],
  ]) {
    const tau = (t - t0) * sign;
    if (tau < 0 || tau >= 0.222) continue;
    const a = (t - t0) * (1 - tau / 0.222) ** 2;
    x += a * vx;
    y += a * vy;
  }
  let z = 0.437;
  r.o = { pos: [x, y, z], giro: [0.18 * sin((2 * PI * t) / 3), 0.2, -(x - xA) * 1.95 + 0.03 * sin((5 * PI * t) / 3)] };
  const a = sat((t - p) / (h - p)),
    d = sat((t - l) / (u - l)),
    fase = a - d;
  for (let j of [0, 1]) {
    let L = 1 - 2 * j,
      dist = j ? 1 - fase : fase;
    const izq = 1 - q(t, p + 0.06, p + 0.55) + q(t, u - 0.57, u - 0.04),
      der = pulso(t, h - 0.7, h - 0.055, l + 0.07, l + 0.58),
      k = j ? der : izq;
    let m = j ? xB : xA,
      n = j ? yB : yA;
    if ((j === 1 && t >= h && t <= l) || (!j && (t <= p || t >= u))) {
      m = x;
      n = y;
    }
    const recibe = j ? camp(t, h - 0.25, h + 0.31) : camp(t, u - 0.21, u + 0.38),
      pasa = j ? camp(t, l - 0.16, l + 0.43) : camp(t, p - 0.2, p + 0.32);
    const s = (r.p[j] = pose(j, t, {
      x: j ? xB + 1.028 * r.b : -2.305,
      yaw: 0.245,
      cuello: 0.464 + 0.354 * dist,
      pitch: min(0.356, 0.147 + 0.285 * (1.26 - y)) + (j ? -0.117 : 0.043) - 0.065 * dist,
      roll: L * 0.1 * recibe,
      cuerpo: -L * (0.068 * k - 0.09 * recibe + 0.05 * pasa),
      inclina: 0.09 * recibe + 0.073 * pasa,
      manos: [quieta, quieta],
      brio: 0.44,
      saluda: j ? pulso(t, 4.71, 5.28, 5.38, 5.99) : 0,
      brazo: 1,
    }));
    let meta = [m - L * (j ? 0.117 * r.b : 0.157), n - R - (j ? 0.1825 * r.b : 0.211), z - 0.035];
    if (arco) {
      meta[1] -= 0.178 * min(1, dist * 3.2);
      meta[0] += L * 0.12 * min(1, dist * 3);
    }
    mano(s, 1 - j, meta, [L, 0.06, 0.15], [-L * 0.06, 1, 0], k);
  }
}
function abrazo(t, r) {
  const abre = pulso(t, 0.11, 0.9, 4.3, 4.96),
    entra = q(t, 0.84, 2.42),
    sale = q(t, 4.18, 5.39),
    cerca = entra - sale,
    apoyo = pulso(t, 2.25, 2.92, 3.89, 4.49),
    camina = camp(t, 0.76, 2.59) + camp(t, 4.09, 5.59),
    palmada = camp(t, 2.9, 3.37) + camp(t, 3.49, 3.97);
  for (let j of [0, 1]) {
    let L = 1 - 2 * j;
    const x = j ? (1.98 - 1.167 * cerca) * r.b : -0.873 * r.a;
    const s = (r.p[j] = pose(j, t, {
      x,
      z: j ? 0.629 * cerca * r.b : -0.217 * r.a,
      yaw: j ? 0.86 - 0.46 * cerca : 0.46 - 0.29 * cerca,
      cuello: j ? 0.51 - 0.52 * cerca : 0.56 - 0.55 * cerca,
      pitch: j ? -0.227 + 0.183 * apoyo : 0.227 - 0.127 * apoyo + 0.16 * camp(t, 5.22, 5.97),
      roll: -L * (0.07 - 0.125 * cerca),
      cuerpo: L * (j ? 0.034 : 0.047) * cerca,
      inclina: j ? 0.01 : 0.047 * apoyo,
      duerme: apoyo,
      anda: j ? camina * 0.72 : 0,
      zanco: j ? 1.18 * entra + 0.94 * sale : 0,
      manos: [quieta, quieta],
    }));
    if (!j) {
      let c = pulso(t, 1.48, 2.66, 4.08, 4.74);
      let meta = [(0.551 - 0.051 * c) * r.b, (1.427 - 0.345 * c + 0.077 * palmada + 0.17 * (1 - c)) * r.b, (-0.324 + 0.298 * c) * r.a];
      mano(s, 1, meta, [0.91, -0.33, 0.23], [0, 0.12, 1], abre, [36, 29, -15]);
    } else {
      const k = pulso(t, 1.45, 2.49, 4.03, 4.66);
      let meta = [x - 1.015 * r.b, 1.09 * r.b, 0.531 * r.b];
      mano(s, 0, meta, [-0.72, 0.3, 0.48], [-0.36, 0.11, -1], k, [-34, 28, 11]);
    }
  }
}

// Las medidas nominales son las del ensayo. Los oseznos vuelven a medirse
// en cada visita. La flor vuelve de mano en mano para que el tallo nunca salte.
const REPARTO = {
  dosCinco: ['osezna', 'osezno', 2.66, 2.68, cinco],
  dosFlor: ['osezno', 'maestra', 2.68, 3.41, regalo, flor],
  dosBalon: ['cartero', 'osezno', 3.55, 2.68, balon, pelota],
  dosAbrazo: ['abuela', 'osezna', 3.42, 2.66, abrazo],
};
export function pareja(k, de, pieza) {
  const [q, w, a, b, actuar, hacer] = REPARTO[k];
  const dos = [de[q], de[w]];
  let anterior, estado, objeto;
  function en(u) {
    if (u === anterior && estado.a === dos[0].alto / a && estado.b === dos[1].alto / b) return estado;
    const v = ((u % 16) + 16) % 16;
    const t = k === 'dosFlor' ? min(6, max(0, 7 - Math.abs(v - 8))) : min(6, max(0, (v % 8) - 1));
    anterior = u;
    estado = { p: [], a: dos[0].alto / a, b: dos[1].alto / b };
    actuar(t, estado);
    return estado;
  }
  const estan = {};
  for (const [i, quien] of [q, w].entries()) {
    const { x, z, ry } = en(0).p[i];
    estan[quien] = [
      X + x,
      Z + z,
      ry,
      (u, s) => {
        const p = en(u).p[i];
        s.obj.position.set(X + p.x, PISO, Z + p.z);
        s.obj.rotation.y = p.ry;
        return { ...p.h };
      },
    ];
  }
  return {
    alJuntarse: true,
    estan: publico(estan),
    saca() {
      if (!hacer) return [];
      objeto = pieza('pasa ' + k, hacer, X, PISO, Z);
      return [objeto];
    },
    remata(u, _t, fuerza = 1) {
      const { p, o } = en(u);
      const listos = dos.every((s, j) => s.obj.visible && Math.hypot(s.obj.position.x - X - p[j].x, s.obj.position.z - Z - p[j].z) < 0.055);
      if (objeto) {
        objeto.visible = listos && fuerza > 0.001;
        objeto.scale.setScalar(Math.max(0.001, fuerza));
        if (listos) {
          objeto.position.copy(dpos(...o.pos));
          objeto.rotation.set(...o.giro);
        }
      }
      if (listos) for (let i = 0; i < 2; i++) gesto(dos[i], p[i], fuerza);
    },
  };
}
export function parejas(de, pieza) {
  return Object.fromEntries(Object.keys(REPARTO).map(k => [k, () => pareja(k, de, pieza)]));
}

// Los dos caracoles llegan a la meta. Sus animadores chocan la pata libre.
export function saludoDeMeta(de, x, z, peso) {
  if (!peso) return;
  const altos = [de.osezna.alto / 2.66, de.osezno.alto / 2.68];
  for (const [i, s] of [de.osezna, de.osezno].entries()) {
    const L = 1 - 2 * i;
    if (!s.obj.visible || Math.hypot(s.obj.position.x - x + L * 1.19 * altos[i], s.obj.position.z - z) > 0.045) continue;
    s.obj.updateMatrixWorld(true);
    apoya(s, {
      i: 1 - i,
      meta: [x - X - L * 0.196 * altos[i], (1.35 * (altos[0] + altos[1])) / 2, z - Z + 0.342 * altos[i]],
      dedos: [L * 0.04, 1, 0.035],
      palma: [L, 0, 0],
      peso,
      polo: [L * 36, 26, 0],
    });
  }
}
