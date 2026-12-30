// (879) La espuma al pie de las caídas del reino: un ruedo bajo que hierve, con burbujas y huecos por donde se ve el agua. Era un montón de bolas lisas, como merengue. La pide cascada.js.
import { deAgua } from './caidas.js';
import { paso, semilla } from './util.js';

const { PI, cos, hypot, sin } = Math;
/** El ruedo: `b`, donde pega el agua; `a`, de dónde viene; `w`, su medio ancho. En `uv.x` va cuánto le falta para la orilla. */
export function ruedo(a, b, w) {
  const l = hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, az = semilla(Math.round(a[0] * 7)), f = az() * 6, pos = [], uv = [], ix = [], N = 22, R = 6;
  for (let r = 0; r <= R; r++) for (let i = 0; i <= N; i++) {
    const t = (i / N) * PI * 2, u = r / R, x = cos(t), z = sin(t), on = 1 + 0.10 * sin(t * 3 + f) + 0.07 * sin(t * 7 + f * 2), q = u * on;
    pos.push(b[0] - dz * x * q * w * 1.5 + dx * (z * q * w * 0.82 + 0.2), b[1] + 0.02 + w * 0.36 * (1 - u * u) ** 0.8 * (0.8 + 0.3 * sin(x * u * 7 + f) * cos(z * u * 6 + f * 3)), b[2] + dx * x * q * w * 1.5 + dz * (z * q * w * 0.82 + 0.2));
    uv.push(1 - u, t);
    if (r < R && i < N) { const k = r * (N + 1) + i; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
  }
  return deAgua(pos, uv, Array(pos.length / 3).fill(2), ix);
}
/** El último metro de la lámina también hierve: se le dice cuánto le falta para llegar (`tipo`, de 1 a 1.09). */
export function hierve(g, y) { const { position: p, tipo } = g.attributes; for (let i = 0; i < p.count; i++) if (tipo.getX(i) === 1) tipo.setX(i, 1 + 0.09 * paso(y + 1.05, y, p.getY(i))); return g; }

export const HERVOR = /* glsl */ `
/** Las burbujas: el color y, en w, cuánto hay. den: de 0 (casi ninguna) a 1. */
vec4 hervor(float den){
  float t = uTiempo; vec2 q = mat2(.80,-.60,.60,.80)*(vMundo.xz*3.6 + vec2(vMundo.y*1.7 + t*.35, vMundo.y*3.9 + t*1.5)), q2 = mat2(.6,.8,-.8,.6)*q*2.3 + 4., q3 = mat2(.28,.96,-.96,.28)*q*5.3 + 9.;
  float a = ruido(q), b = ruido(q2), e = ruido(q3), bu = a*.42 + b*.35 + e*.23, um = mix(.70, .36, den), luz = (ruido(q2 + vec2(.42,.30)) - b)*.8 + (ruido(q3 + vec2(.42,.30)) - e)*.7;
  return vec4(mix(uRioBajo, mix(uEspuma, uRioBajo, clamp(luz*1.5 + .14, 0., .72)), smoothstep(um - .02, um + .11, bu)), smoothstep(um - .06, um + .02, bu));
}`;
