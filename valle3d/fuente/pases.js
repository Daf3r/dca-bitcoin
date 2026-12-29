// (772) Un mismo reloj para la pelota y los dos pares de manos de la plaza.
import * as T from 'three';
import { relieve } from './apoyo-loza.js';
import { RADIO } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { mezcla, paso, tope } from './util.js';

const TURNO = 2.1, PAUSA = 0.12 * TURNO, { floor, sin, cos, sqrt, PI } = Math;
const ciclo = (t) => { const n = floor(t / TURNO); return [t - TURNO * n, n]; };
export function pasa(t, cual) {
  const [u, n] = ciclo(t), mia = n % 2 === cual, k = mia ? 1 - paso(PAUSA + 0.08, 0.73, u) : paso(1.1, 1.82, u);
  return { manos: [[V.abre, V.caja, k], [V.abre, V.caja, k]], brinca: !mia && u > 0.5 && u < 1.1 ? (u - 0.5) / 0.6 : 0, cielo: 0.3, propio: true };
}

// En cada palma, cuánto debe adelantarse el centro para dejarla tangente a una esfera.
// La pendiente permite encontrar la posición lateral que da el mismo contacto en ambas.
// El relieve del parche sobresale dos milímetros. El margen restante evita que una arista del guante se hunda entre sus vértices.
function frente(a, m, p, c, s, lado) {
  let z = -Infinity, pendiente = 0;
  const x0 = m[12] - p.x, y0 = m[13] - p.y, z0 = m[14] - p.z, r2 = (RADIO + 0.0036) ** 2;
  for (let i = 0; i < a.length; i += 3) {
    const u = a[i], v = a[i + 1], w = a[i + 2];
    const dx = x0 + m[0] * u + m[4] * v + m[8] * w, dy = y0 + m[1] * u + m[5] * v + m[9] * w, dz = z0 + m[2] * u + m[6] * v + m[10] * w;
    const x = dx * c - dz * s - lado, d2 = r2 - x * x - dy * dy;
    if (d2 <= 0) continue;
    const h = sqrt(d2), hasta = dx * s + dz * c + h;
    if (hasta > z) { z = hasta; pendiente = x / h; }
  }
  return [z, pendiente];
}

const A = new T.Vector3(), B = new T.Vector3(), P = new T.Vector3();
function recibe(q, p, k) {
  const { obj, alto } = q, r = obj.rotation.y, c = cos(r), s = sin(r), d = 0.35 * alto + 0.46;
  p.set(obj.position.x + d * s, obj.position.y + alto * 0.36, obj.position.z + d * c);
  if (!k) return;
  const a = relieve(q, 0), b = relieve(q, 1), [i, j] = q.huesos.slice(11, 13);
  i.updateWorldMatrix(true, false); j.updateWorldMatrix(true, false);
  const l = i.matrixWorld.elements, m = j.matrixWorld.elements;
  P.set((l[12] + m[12]) / 2, (l[13] + m[13]) / 2 + 0.06, (l[14] + m[14]) / 2);
  let x = 0, z;
  for (let n = 0; n < 4; n++) {
    const [iz, di] = frente(a, l, P, c, s, x), [de, dd] = frente(b, m, P, c, s, x);
    z = Math.max(iz, de);
    if (!Number.isFinite(z)) return;
    if (n === 3 || Math.abs(iz - de) < 0.001 || dd - di < 0.1) break;
    x = tope(x + (iz - de) / (dd - di), -0.13, 0.13);
  }
  P.x += x * c + z * s; P.z += z * c - x * s;
  p.lerp(P, k);
}

/** Desde las manos ya animadas. En el vuelo se conserva el bote al 70 % de la trayectoria. */
export function bota(t, cosas, de, piso) {
  const o = cosas.get('pelota');
  if (!o?.visible) return;
  const [u, n] = ciclo(t), k = tope((u - PAUSA) / (TURNO - PAUSA));
  recibe(n % 2 ? de.osezno : de.osezna, A, 1 - paso(0.01, 0.13, k));
  recibe(n % 2 ? de.osezna : de.osezno, B, paso(0.84, 0.995, k));
  const f = mezcla(k, paso(0, 1, k), 0.48);
  o.position.lerpVectors(A, B, f);
  const antes = k < 0.7, q = antes ? k / 0.7 : (k - 0.7) / 0.3;
  o.position.y = (antes ? mezcla(A.y, piso + RADIO, q) : mezcla(piso + RADIO, B.y, q)) + (antes ? 7 : 2.3) * q * (1 - q);
  o.rotation.z = -(n + k) * 2.3 * PI;
}
