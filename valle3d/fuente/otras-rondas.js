// (776) Cinco rondas de los hermanos con Puppy. Entran caminando desde
// la fila y vuelven al mismo sitio. El reloj también sirve para una foto.
import { RONDAS_DEL_PRADO } from '../../app/static/hermanos-3d.js';
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { actua, APLAUDE, CINCO, FILA, L, pasos, respira } from './juegos-base.js';
import { entre, pisoAbajo } from './tres-lugares.js';
import { mezcla, paso } from './util.js';
import { pintaAro, picnic, mariposa } from './objetos-ronda.js';

const { PI, sin, max, min } = Math;
const P = 'peluche',
  B = 'peque',
  C = 'camisita',
  G = 'guia',
  Q = 'chiquitin';
const INICIO = 8,
  FIN = 14,
  TOTAL = 22,
  X = 1.52;
const GRADAS = { [C]: [-2.75, 102.95, 0.83], [G]: [4.9, 102.65, -0.67], [Q]: [7.68, 104.2, -0.98] };
const PUBLICO = { [C]: [-3.68, 102.98, 0.91], [G]: [1.45, 102.42, 0.11], [Q]: [6.64, 103.42, -0.82] };
const enFila = [P, C, B, G, Q],
  publico = [C, G, Q];
// Al sesgo para que desde la orilla también se vea el hueco del aro.
const aroX = 2.42,
  aroZ = 105.85,
  rumbo = 1.12,
  dx = sin(rumbo),
  dz = Math.cos(rumbo);
const pasa = (largo, lado, mira) => [aroX + largo * dx - lado * dz, aroZ + largo * dz + lado * dx, rumbo + mira];
function donde(r, q, t) {
  if (r === 'espejo') {
    const d = enFila.indexOf(q) - 2;
    return [X + d * 2.72, 105.16 + 0.22 * d * d, -d * 0.176];
  }
  if (r === 'ola') {
    const d = enFila.indexOf(q) - 2;
    return [X + d * 2.56, 105.16 + 0.18 * d * d, -d * 0.133];
  }
  if (r === 'aro') {
    if (q === P) return pasa(-2.6 + 4.88 * paso(0.22, 2.64, t), 2.14 * paso(1.86, 3.47, t), -2.56 * paso(2.7, 3.85, t));
    if (q === B)
      return pasa(-4.74 + 2.12 * paso(0.46, 2.35, t) + 5.24 * paso(2.58, 4.98, t), -0.37 * paso(4.22, 4.98, t), -1.67 * paso(4.63, 5.32, t));
    return PUBLICO[q];
  }
  if (GRADAS[q]) return GRADAS[q];
  const lado = q === P ? -1 : 1;
  if (r === 'cesta') return [X + 1.294 * lado, 104.79 + 3.48 * paso(0.22, 4.24, t), -0.38 * lado * paso(4.02, 4.9, t)];
  return [X + lado * 1.08, 106.15, -lado * 0.21];
}
function puestos(r, q, u) {
  const t = min(6, max(0, u - INICIO)),
    a = FILA[q],
    b = donde(r, q, t);
  const tiempo = u < FIN ? u : TOTAL - u;
  // Puppy entra por delante de la camisita y deja pasar al más chico detrás.
  let k = paso(0.76, 6.55, tiempo);
  if (r === 'aro' && q === B && u < INICIO) k = paso(3.25, 6.55, tiempo);
  const frente = q === P ? 1.25 : q === B ? (r === 'aro' && u > FIN ? 1.18 : 0.61) : 0;
  return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k) + frente * sin(PI * k), mezcla(a[2], b[2], k)];
}
// El guía propone el gesto. Quienes lo miran lo repiten con la otra pata.
// Puppy levanta primero una oreja, después la otra y al final las dos.
// La segunda vez el chiquitín se adelanta y mira a los demás antes de aplaudir.
function espejo(q, t) {
  const retraso = { [G]: 0, [C]: 0.76, [B]: 1.05, [Q]: 1.31 };
  const q1 = entre(0.18, 0.65, 1.05, 1.53, t),
    q2 = entre(2.13, 2.58, 3, 3.47, t);
  const juntos = entre(4.22, 4.63, 5.15, 5.71, t);
  if (q === P) {
    const a = entre(1.16, 1.55, 1.87, 2.29, t),
      b = entre(3.19, 3.52, 3.82, 4.18, t);
    const eco = entre(4.61, 4.94, 5.27, 5.85, t) * (1 + 0.114 * sin((t - 4.73) * 15));
    return actua(
      t,
      [
        [V.boca, 0.02, 1.25, 0.53],
        ['brinca', 4.81, 1],
      ],
      {
        cola: 0.45 + 0.55 * max(a, b, juntos),
        gira: 0.69 * (q1 + q2) + 0.28 * (a + b),
        ladea: 0.29 * (b - a),
        cielo: 0.21 * (q1 + q2),
        escucha: [a + eco, b + eco],
      }
    );
  }
  const guia = q === G,
    lado = guia ? 1 : 0,
    a = retraso[q],
    b = q === Q ? 1.9 : 2.13 + a * 0.77;
  const v = entre(a, a + 0.52, a + 0.77, a + 1.29, t) - entre(b, b + 0.5, b + 0.78, b + 1.34, t);
  const entrada = q === Q ? entre(2.72, 3.04, 3.57, 4.04, t) : 0;
  const mira = guia ? -0.68 * (1 - paso(0.22, 1.65, t)) - 0.83 * paso(1.72, 2.5, t) : (q === Q ? -0.89 : 0.67) * (1 - 0.35 * max(0, v));
  return actua(
    t,
    [
      [V.sube, a, a + 1.29, 0.91, lado],
      [V.sube, b, b + 1.34, 0.91, 1 - lado],
      [V.alas, 4.01, 5.14, 0.86],
      [APLAUDE, 4.96, 6.26, 0.95],
      ['brinca', 5.21 + a * 0.08, 1],
    ],
    {
      cola: 1,
      gira: mezcla(mira, -0.81, juntos),
      ladea: (guia ? -1 : 1) * 0.25 * v + 0.12 * entrada,
      mece: (guia ? 1 : -1) * v * 0.31,
      baja: q === Q ? 0.19 * entrada : 0.22 * juntos,
    }
  );
}
function anima(r, q, t) {
  if (r === 'espejo') return espejo(q, t);
  const i = publico.indexOf(q),
    lado = q === P ? 1 : -1;
  if (r === 'ola') {
    const j = enFila.indexOf(q),
      a = 0.03 + j * 0.405,
      b = 2.13 + (4 - j) * 0.39;
    return actua(
      t,
      [
        [V.sube, a, a + 1.04],
        [V.sube, b + 0.21, b + 1.09],
        [V.alas, 4.65, 6.19],
        ['brinca', a + 0.204, 1],
        ['brinca', b + 0.201, 1],
        ['brinca', 4.87, 2],
      ],
      { cola: 1, gira: 0.45 * sin(0.9 * t - j * 0.32), mece: 0.26 * sin(3 * t + j) }
    );
  }
  if (r === 'alas') {
    const llega = paso(-0.21, 1.34, t),
      cruza = paso(1.93, 3.47, t),
      sale = paso(4.07, 6.16, t);
    if (i >= 0)
      return actua(
        t,
        [
          [q === G ? V.panza : V.boca, 0.64, 4.5],
          ['saluda', 4.5, 6.44],
        ],
        { cola: 1, gira: 0.41 * (0.51 * (cruza * 2 - 1) + 1.11 * (sale + llega - 1)), baja: 0.84 - 0.84 * sale - 0.3 * (1 - llega) }
      );
    return actua(
      t,
      [
        [V.asombra, q === P ? 0.44 : 2.64, q === P ? 2.32 : 4.48],
        ['saluda', 4.51, 6.45],
      ],
      {
        cola: 1,
        gira: q === P ? -0.66 + 0.95 * llega + 0.3 * cruza + 0.22 * sale : -0.51 + 0.22 * cruza + 1.01 * sale,
        cielo: 0.45 * (1 - llega + sale) + 0.21 * sin(PI * cruza),
      }
    );
  }
  if (i >= 0) {
    const a = (r === 'aro' ? 1.05 : 0.65) + i * 0.17;
    return actua(
      t,
      [
        [APLAUDE, a, a + 1.44],
        ['brinca', a + 0.27, 1],
        [i ? APLAUDE : V.sube, a + 2.09, a + 4.71],
        ['brinca', a + 2.82, 1],
      ],
      { cola: 1, baja: 0.32 + 0.21 * sin(3 * t + i), mece: 0.12 * sin(4.2 * t + i) }
    );
  }
  if (r === 'aro') {
    return q === P
      ? actua(
          t,
          [
            [V.alas, 0.76, 2.12],
            ['brinca', 1.245, 1],
            [APLAUDE, 3.36, 5.44],
            ['brinca', 4.94, 1],
          ],
          { cola: 1, gira: 0.38 * entre(3.28, 3.68, 3.87, 4.4, t) }
        )
      : actua(t, [
          [V.boca, 1.42, 2.72],
          [V.alas, 3.14, 4.33],
          ['brinca', 3.545, 1],
          ['brinca', 5.12, 1],
          [V.sube, 4.76, 6.13],
        ]);
  }
  return actua(
    t,
    [
      ['baja', 0.25, 1.67, 0.79],
      ['baja', 3.25, 4.35, 0.62],
      ['saluda', 4.73, 6.45, 1],
    ],
    {
      cola: 1,
      brazo: -lado,
      gira: lado * (0.39 * entre(1.45, 2.2, 2.7, 3.22, t) + 0.2 * entre(4, 4.48, 4.77, 5.3, t)),
      prepara: 0.58 * (entre(-1.54, -0.96, -0.65, 0, t) + entre(5.21, 5.75, 6.01, 6.7, t)),
    }
  );
}
function ronda(r) {
  const va = Object.fromEntries(CINCO.map(q => [q, pasos(u => puestos(r, q, u), TOTAL, L[q])]));
  return {
    T: TOTAL,
    va,
    cambia(q, u, d) {
      if (r !== 'aro' || (q !== P && q !== B)) return;
      const a = (u - INICIO - (q === P ? 1.485 : 3.78)) / 0.518;
      if (Math.abs(a) < 1) return { y: pisoAbajo(d.x, d.z) + 0.31 * (1 - a * a) ** 2 };
    },
    hace(q, u, resto) {
      if (u < 0 || u >= TOTAL) return respira(q, u, TOTAL, resto);
      const t = u - INICIO,
        k = entre(-1.5, -0.25, 6.25, 7.36, t);
      const h = anima(r, q, t);
      for (const a of ['gira', 'baja', 'cielo', 'mece']) if (h[a]) h[a] *= k;
      return h;
    },
  };
}
export const RONDAS = Object.fromEntries(RONDAS_DEL_PRADO.map(r => [r, ronda(r)]));

const ASA = { dedos: [0.5, -0.85, 0.06], palma: [-0.85, -0.5, 0.02] };
function toma(s, i, centro, k) {
  const brazo = s.anima.brazos[i],
    l = brazo.l,
    cuerpo = s.huesos[1];
  s.obj.updateMatrixWorld(true);
  const meta = centro.clone().add(new T.Vector3(-0.717 * l, 0.256, 0.01));
  cuerpo.worldToLocal(meta);
  meta.y += 12;
  brazo.meta.lerp(meta, k);
  brazo.pone.slerp(s.anima.giroDe(i, ASA), k);
  brazo.polo.lerp(new T.Vector3(33 * l, 26, -4), k);
  s.anima.llega(brazo);
  s.obj.updateMatrixWorld(true);
}
/** Se hace una sola malla por pieza rígida y una por ala. */
export function objetos(pieza) {
  return {
    aro() {
      const o = pieza(pintaAro);
      o.name = 'Aro de rayas';
      o.rotation.y = rumbo;
      return {
        que: [o],
        mueve(u, { hay, pisa }) {
          const k = hay * entre(4.2, 6.55, 14.15, 15.24, u);
          o.visible = k > 0.001;
          o.position.set(aroX, pisoAbajo(aroX, aroZ) + 1.645 * k, aroZ);
          o.scale.setScalar(k);
          for (const i of [-1, 1]) pisa((i + 1) / 2, aroX - i * 1.52 * k * dz, aroZ + i * 1.52 * k * dx, 0.44 * k, 0);
        },
      };
    },
    cesta() {
      const o = pieza(picnic);
      o.name = 'Cesta de dos asas';
      return {
        que: [o],
        mueve(u, { quien, pisa, va, hay }) {
          const t = u - INICIO,
            k = hay * entre(-3.2, -1.5, 6.66, 7.51, t);
          const alto = entre(-0.7, 0.08, 5.21, 5.94, t),
            agarre = entre(-1.4, -0.71, 5.98, 6.5, t);
          const a = va(P),
            d = va(B);
          const z = 0.399 + (a.z + d.z) / 2;
          o.position.set(
            X,
            pisoAbajo(X, z) + k * (0.399 + alto * (0.186 + 0.038 * sin(4 * PI * a.zanco) + 0.086 * entre(4, 4.55, 4.92, 5.25, t))),
            z
          );
          o.scale.setScalar(k);
          o.visible = k > 0.001;
          pisa(0, X, z, 0.57 * k, 0.27 * alto);
          if (agarre && quien(P) && quien(B)) {
            toma(quien(P), 1, o.position, agarre);
            toma(quien(B), 0, o.position, agarre);
          }
        },
      };
    },
    alas() {
      const alas = mariposa(pieza),
        a = new T.Vector3(),
        b = new T.Vector3();
      return {
        que: alas,
        mueve(u, { quien, hay }) {
          const t = u - INICIO,
            k = hay * entre(-0.86, 0.08, 5.66, 6.59, t);
          for (const o of alas) o.visible = k > 0.001;
          if (!quien(P) || !quien(B)) return;
          const llega = paso(-0.21, 1.34, t),
            cruza = paso(1.93, 3.47, t),
            sale = paso(4.07, 6.16, t);
          quien(P).huesos[2].localToWorld(a.set(0, 21.2, 42.7));
          quien(B).huesos[2].localToWorld(b.set(0, 23.7, 35.96));
          const reposa = entre(0.78, 1.29, 1.9, 2.35, t) + entre(2.91, 3.47, 4.03, 4.62, t);
          a.lerp(b, cruza);
          a.x += -2.98 * (1 - llega) + 3.21 * sale;
          a.y += 1.29 * (1 - llega) + 1.68 * sin(cruza * PI) + 1.7 * sale + 0.11 * (1 - reposa) * sin(t * 9);
          a.z += 0.4 * sin(cruza * PI) + 0.3 * sale;
          alas.forEach((o, i) => {
            o.position.copy(a);
            o.scale.setScalar(k);
            const giro = (i === 0 ? 0 : i === 1 ? -1 : 1) * (0.59 + 0.54 * sin(t * 28) * (1 - 0.72 * reposa));
            o.rotation.set(-0.24, -0.46 + 0.92 * cruza + 0.11 * sin(t * 4) + giro, 0.21 * sin(t * 6), 'ZXY');
          });
        },
      };
    },
  };
}
