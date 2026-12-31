// (830) Lo que hace la tortuga: respira, parpadea, mueve un poco el timón de atrás y de vez en cuando saluda con la aleta que lleva en alto; de noche, cuando el pueblo duerme, cierra los ojos. Jueves y Viernes Santo no saluda (`uCalla`).
// Todo sale del reloj de los sombreadores (`uReloj`, los segundos de esta hora: cada ciclo cabe entero en la hora y no hay brinco al dar la siguiente).
// Por donde pasa el sendero (la aleta que descansa, el caparazón y el arrecife), y donde se apoya el mirador del millón, no se mueve nada: ahí el peso es 0.
import { paso } from './util.js';

const { max } = Math, G = (v) => (Number.isInteger(v) ? `${v}.` : `${v}`), V3 = (v) => `vec3(${v.map((x) => G(+x.toFixed(4))).join(',')})`;
/** Cuánto obedece un punto y a qué: de 0 a 1, la cabeza; de 2 a 3, la aleta en alto; de 4 a 5, lo de atrás. */
export function pesoDe(x, y, z) {
  if (x > -2 && x < 17 && y > 2 && z > 30.6) return paso(31, 37, z);
  if (z > 4 && z < 32 && y > 10 && x > 42) return 2 + paso(43.5, 53, x + max(0, y - 20) * 0.5);
  if (z < -44 && y < 12) return 4 + paso(-46, -58, z);
  return 0;
}
/** Un saludo cada dos minutos: se arma hacia adentro, baja la aleta hacia afuera tres veces, con un descanso arriba entre una y otra, y la punta va siempre un poco después. Son once segundos, y nunca pasa por delante de la perla ni de «Tú». La respiración, cada siete segundos y medio; el parpadeo, cada seis. `ojos`: de cada uno, su centro y el eje de su párpado (parpados.js); `B`, su boca (boca.js). */
export const mueve = (ojos, B) => ({
  cabeza: `uniform float uReloj, uDuerme, uCalla; uniform vec4 uCara; uniform vec2 uGiro;\n${B.cabezaV}`,
  vertice: `{
    float w = cuero.w; ${B.baja('w > .001 && w < 1.001')}
    if (abs(cierra) > 5.) {
      vec3 C = cierra > 0. ? ${V3(ojos[1].c)} : ${V3(ojos[0].c)}, A = cierra > 0. ? ${V3(ojos[1].eje)} : ${V3(ojos[0].eje)};
      float f = mod(uReloj + 1.3, 6.), baja = max(max(uDuerme, uCara.z), smoothstep(0., .13, f)*smoothstep(.40, .19, f)), g = (abs(cierra) - 10.)*baja, co = cos(g), se = sin(g);
      vec3 q = transformed - C, n = objectNormal;
      transformed = C + q*co + cross(A, q)*se + A*dot(A, q)*(1. - co);
      n = n*co + cross(A, n)*se + A*dot(A, n)*(1. - co);
      vNormal = normalize(normalMatrix*n);
    }
    if (w > 3.99) transformed.x += .30*sin(uReloj*.5712)*(w - 4.);
    else if (w > 1.99) {
      float D = max(uDuerme, uCalla); vec2 q = transformed.xy - vec2(42., 19.);
      float lejos = length(q)/40., f = mod(uReloj + 60., 120.) - lejos*.32, va = smoothstep(.2, 1.2, f)*smoothstep(11.4, 9.4, f)*(1. - D), baja = 1. - cos(clamp(f - .6, 0., 10.2)*1.848), g = -(.014*sin(uReloj*.5236) - .05*smoothstep(0., .5, f)*smoothstep(1.5, .7, f)*(1. - D) + va*.42*pow(baja*.5, 1.5)*(.7 + .45*lejos))*(w - 2.), co = cos(g), se = sin(g); transformed.xy = vec2(42., 19.) + vec2(q.x*co - q.y*se, q.x*se + q.y*co);
    } else if (w > 0.) {
      // Respira con toda la cabeza, y la levanta o la vuelve desde el cuello.
      vec3 q = transformed - vec3(7., 12.4, 33.5), n = objectNormal; float a = uGiro.x*w, b = uGiro.y*w, ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
      q = vec3(q.x, q.y*ca + q.z*sa, q.z*ca - q.y*sa); q = vec3(q.x*cb + q.z*sb, q.y, q.z*cb - q.x*sb); transformed = vec3(7., 12.4 + (.24*sin(uReloj*.83776) - .22*uDuerme)*w, 33.5) + q;
      if (abs(cierra) < 5.) { n = vec3(n.x, n.y*ca + n.z*sa, n.z*ca - n.y*sa); vNormal = normalize(normalMatrix*vec3(n.x*cb + n.z*sb, n.y, n.z*cb - n.x*sb)); }
    }
  }`,
});
