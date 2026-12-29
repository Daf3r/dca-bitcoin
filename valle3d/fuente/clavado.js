// (772) Último paso del clavado de bomba. Las dos patas siguen la carrera hasta el
// despegue, sea cual sea la que ha quedado apoyada en el borde.
import * as T from 'three';
import { paso } from './util.js';

const FINAL = 0.4, tobillo = new T.Vector3(), largo = new T.Vector3(), giro = new T.Euler();

/** Guarda cómo llega cada tobillo en el último paso. La velocidad se mide en los ejes del
 * esqueleto para que la carrera y el giro del cuerpo puedan seguir su curso durante el salto.
 * `alza`: descalzo, la pierna queda un poco más arriba que con botas. */
export function impulso() {
  const pasos = [null, null];
  let anterior = -1, reloj = 0;
  return (t, huesos, f, alza = 0) => {
    if (t < anterior || Math.abs(t - anterior - (f - reloj)) > 0.2) pasos.fill(null);
    anterior = t; reloj = f;
    for (let i = 0; i < 2; i++) {
      const l = i ? 1 : -1, p = huesos[5 + i], pie = huesos[13 + i];
      let a = pasos[i];
      if (t <= 1e-7) {
        // Si se detiene el reloj, se conserva también la velocidad de la última muestra.
        if (!a || t - a.t > 1e-6) {
          tobillo.copy(pie.position).applyQuaternion(p.quaternion).add(p.position);
          const pos = [tobillo.y, tobillo.z, p.rotation.x, pie.rotation.x];
          const vel = pos.map((v, j) => a && t - a.t < 0.13 ? (v - a.pos[j]) / (t - a.t) : 0);
          pasos[i] = { t, pos, vel };
        }
        continue;
      }
      // Si se abre la foto ya en el aire, sin carrera anterior, se parte del pie en reposo.
      a ??= { t: 0, pos: [6, 0, 0, 0], vel: [0, 0, 0, 0] };
      const dura = FINAL - a.t, u = (t - a.t) / dura, v = 1 - u;
      // Hermite cúbica. Al final coinciden el ángulo y la velocidad del balanceo de gestos.js.
      const une = (j, y, dy = 0) => a.pos[j] + (y - a.pos[j]) * u * u * (3 - 2 * u) + dura * u * v * (v * a.vel[j] - u * dy);
      const rx = -1.05 * 0.95, rz = 0.62 * l * 0.95;
      tobillo.set(l * 9.6, 19 + alza, 0).add(largo.copy(pie.position).applyEuler(giro.set(rx, 0, rz)));
      tobillo.set(l * 9.6 + (tobillo.x - l * 9.6) * paso(0, 1, u), une(0, tobillo.y), une(1, tobillo.z));
      giro.set(une(2, rx), 0, rz * paso(0, 1, u));
      // Se mantiene el largo de la pierna. La cadera absorbe el cambio de dirección dentro del cuerpo.
      tobillo.sub(largo.copy(pie.position).applyEuler(giro));
      if (tobillo.y > 21) tobillo.y = 21 + 2 * Math.tanh((tobillo.y - 21) / 2);
      p.position.copy(tobillo);
      p.rotation.copy(giro);
      const fase = (f + FINAL - t) * 2.3 + l;
      pie.rotation.set(une(3, 0.95 * (0.35 + 0.12 * Math.sin(fase)), 0.95 * 0.12 * 2.3 * Math.cos(fase)), 0, 0);
    }
  };
}

// La brazada pasa por los dos costados, lejos de la nariz. Una palma empuja el agua mientras
// la otra se adelanta, con el codo por fuera de la cara.
const REMA = { en: [29, 26, 12], dedos: [0, -0.46, 0.88], palma: [-0.24, -0.86, -0.45], polo: [42, 20, 0] };
const TIRA = { en: [34, 48, 25], dedos: [-0.1, 0.25, 0.96], palma: [-0.25, -0.93, 0.21], polo: [48, 43, 1] };
export const BRAZADA = (b) => [b, 1 - b].map((k) => ({ capas: [[REMA, 1], [TIRA, k]] }));
export const PELDANO = { en: [20, 36, 23], dedos: [0, 0.08, 1], palma: [-1, 0, 0], polo: [37, 26, -2] };

const local = new T.Matrix4(), punto = new T.Vector3(), eje = new T.Vector3(1, 0, 0), q = new T.Quaternion();
/** La última brazada acaba debajo de las dos barandas. Al salir del agua mira al muelle y
 * cada patita sube dos travesaños mientras la otra sigue agarrada al tubo de la escalera. */
export function enLaEscalera(s, w, x, z, suelo, nivel) {
  const { obj, alto, huesos, anima } = s;
  if (w < -0.55 || w > 2 || !obj.visible || Math.abs(obj.position.x - x) > 0.45) return;
  const mira = paso(-0.51, 0.02, w) * (1 - paso(1.1, 1.82, w));
  huesos[2].quaternion.premultiply(q.setFromAxisAngle(eje, -0.43 * mira));
  const agarra = paso(-0.15, 0.28, w) * (1 - paso(1.5, 1.94, w));
  if (!agarra) return;
  const e = alto / 100, avanza = obj.position.y - suelo, cuerpo = huesos[1];
  cuerpo.updateWorldMatrix(true, false);
  local.copy(cuerpo.matrixWorld).invert();
  for (const a of anima.brazos) {
    const lado = a.l < 0 ? 0 : 0.4, v = (avanza + lado) / 0.8, n = Math.floor(v);
    // Una mano empieza a rodar sobre el tubo mientras la otra termina de cerrarse.
    // Con el codo abierto basta una separación corta para librar el metal.
    const sube = paso(0.44, 1, v - n), suelta = Math.sin(Math.PI * sube);
    // Cerca del remate curvo se frena durante el último tramo de la baranda.
    // La parábola conserva la altura y la velocidad de los dos extremos.
    const meta = suelo + 0.42 * alto + 0.8 * (n + sube) - lado, fin = nivel + 0.47, freno = 0.16;
    const y = meta < fin - freno ? meta : fin - Math.max(0, fin + freno - meta) ** 2 / (4 * freno);
    punto.set(x - a.l * (0.34 + 6.5 * e + 0.1 * suelta), y, z + 6.35 * e + 0.08 * suelta);
    punto.applyMatrix4(local).sub(a.hombro.position).add(a.h);
    a.meta.lerp(punto, agarra);
    anima.llega(a);
  }
}
