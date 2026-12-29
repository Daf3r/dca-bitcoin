// (830) Lo que hace la tortuga: respira, parpadea, mueve un poco el timón de atrás y de vez en cuando saluda con la aleta que lleva en alto; de noche, cuando el pueblo duerme, cierra los ojos.
// Todo sale del reloj de los sombreadores (`uReloj`, los segundos de esta hora: cada ciclo cabe entero en la hora y no hay brinco al dar la siguiente).
// Por donde pasa el sendero (la aleta que descansa, el caparazón y el arrecife), y donde se apoya el mirador del millón, no se mueve nada: ahí el peso es 0.
import { paso } from './util.js';

const { max } = Math, G = (v) => (Number.isInteger(v) ? `${v}.` : `${v}`), V3 = (v) => `vec3(${v.map((x) => G(+x.toFixed(4))).join(',')})`;
/** Cuánto obedece un punto y a qué: de 0 a 1, la cabeza; de 2 a 3, la aleta en alto; de 4 a 5, lo de atrás. */
export function pesoDe(x, y, z) {
  if (x > -2 && x < 17 && y > 2 && z > 28) return paso(28.8, 35, z);
  if (z > 4 && z < 32 && y > 10 && x > 42) return 2 + paso(43.5, 53, x + max(0, y - 20) * 0.5);
  if (z < -44 && y < 12) return 4 + paso(-46, -58, z);
  return 0;
}
/** Lo que gira el párpado de arriba al cerrarse, en radianes. */
export const CIERRA = 2.3;
/** Un saludo cada dos minutos: tres vaivenes en nueve segundos. La respiración, cada siete segundos y medio; el parpadeo, cada seis. `ojos`: de cada uno, su centro, el eje de su párpado, hacia dónde mira y cuánto le cae el párpado: al bajar se endereza, que a medio cerrar y caído se vería triste. */
export const mueve = (ojos) => ({
  cabeza: 'uniform float uReloj, uDuerme;',
  vertice: `{
    float w = piel.w;
    if (cierra > .5) {
      vec3 C = cierra > 1.5 ? ${V3(ojos[1].c)} : ${V3(ojos[0].c)}, A = cierra > 1.5 ? ${V3(ojos[1].eje)} : ${V3(ojos[0].eje)};
      float f = mod(uReloj + 1.3, 6.), g = ${G(CIERRA)}*max(uDuerme, smoothstep(0., .11, f)*smoothstep(.36, .17, f)), co = cos(g), se = sin(g);
      vec3 Z = cierra > 1.5 ? ${V3(ojos[1].mira)} : ${V3(ojos[0].mira)}, q = transformed - C, n = objectNormal;
      float h = (cierra > 1.5 ? ${G(ojos[1].cae)} : ${G(ojos[0].cae)})*smoothstep(0., .55, g), ch = cos(h), sh = sin(h);
      q = q*ch + cross(Z, q)*sh + Z*dot(Z, q)*(1. - ch); n = n*ch + cross(Z, n)*sh + Z*dot(Z, n)*(1. - ch);
      transformed = C + q*co + cross(A, q)*se + A*dot(A, q)*(1. - co);
      vNormal = normalize(normalMatrix*(n*co + cross(A, n)*se + A*dot(A, n)*(1. - co)));
    }
    if (w > 3.99) transformed.x += .30*sin(uReloj*.5712)*(w - 4.);
    else if (w > 1.99) {
      float f = mod(uReloj + 60., 120.), va = smoothstep(0., 1.8, f)*smoothstep(9.4, 7., f)*(1. - uDuerme), g = -(.014*sin(uReloj*.5236) + .080*va*sin(max(f - .2, 0.)*2.05))*(w - 2.), co = cos(g), se = sin(g);
      vec2 q = transformed.xy - vec2(42., 19.); transformed.xy = vec2(42., 19.) + vec2(q.x*co - q.y*se, q.x*se + q.y*co);
    } else if (w > 0.) transformed.y += (.16*sin(uReloj*.83776) - .22*uDuerme)*w;
  }`,
});
