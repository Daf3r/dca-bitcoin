// (860) El río del valle de cerca: se le ve el lecho de cantos, la corriente corre pareja (sin estirarse) y la espuma nace donde topa con una piedra, donde cae y en la orilla.
import { ALTO, piedrasDelAlto, rocio } from './arroyo-alto.js';
import { caeCerca } from './caida-cerca.js';
import { rio as comun } from './camino.js';
import { GUIJAS } from './guijas.js';
import { RUIDO } from './materiales.js';
import { pena } from './piedra-viva.js';
import { GRANO, LEE } from './texturas.js';
import { AGUA, altura, rioBajo } from './terreno.js';
import { mezcla, paso, semilla } from './util.js';

/** Las piedras que asoman en la corriente: [punto del río, a qué lado (-1 a 1), radio]. */
const ASOMAN = [[19, 0.5, 0.26], [22, -0.5, 0.3], [25, 0.3, 0.24], [28, -0.42, 0.3], [31, 0.52, 0.34], [34, -0.4, 0.27], [36, 0.34, 0.22], [38, -0.62, 0.34], [40, 0.56, 0.36], [41, -0.5, 0.3], [43, 0.5, 0.42], [43, -0.78, 0.46]];
const N = rioBajo.length;
export const EN_LA_CORRIENTE = ASOMAN.map(([i, u, r]) => {
  const { p, w, t } = rioBajo[i], l = Math.hypot(t.x, t.z);
  return { x: p.x + w.x * u, z: p.z + w.z * u, y: mezcla(p.y - 0.32, AGUA, paso(N - 7, N - 1, i)), r, tx: t.x / l, tz: t.z / l };
});
const n = (v) => v.toFixed(2), vec = (f) => EN_LA_CORRIENTE.map(f).join(', ');
/** Cuánto cae el agua en cada punto: 0, llano; 1, un chorro. */
export const cae = (c, i) => {
  const a = c[Math.max(0, i - 1)].p, b = c[Math.min(c.length - 1, i + 1)].p;
  return paso(0.28, 0.95, (a.y - b.y) / (Math.hypot(b.x - a.x, b.z - a.z) || 1));
};
const AGUA_VIVA = {
  vertice: 'attribute float tipo; varying vec2 vS; varying vec3 vMundo; varying float vT; void main(){ vS = uv; vT = tipo; vec3 p = position; float al = dot(p.xz - vec2(32.55, 93.95), vec2(.30, .954)); p.y -= smoothstep(-2.6, .2, al)*(.06 + .46*uv.x*uv.x); vMundo = p; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',
  cabeza: `uniform vec3 uAgua, uAguaBaja;
${GUIJAS}
${LEE}
${GRANO}
const vec3 ASOMA[${EN_LA_CORRIENTE.length}] = vec3[](${vec((q) => `vec3(${n(q.x)},${n(q.z)},${n(q.r)})`)});
const vec2 RUMBO[${EN_LA_CORRIENTE.length}] = vec2[](${vec((q) => `vec2(${n(q.tx)},${n(q.tz)})`)});`,
  color: /* glsl */ `
      vec3 P = vMundo; float s = abs(vS.x), t = uTiempo, noche = uNoche, boca = smoothstep(1.25, .10, P.y - ${n(AGUA)})*step(84., P.z);
      if (P.z > 64. && s > mix(.84, .74, step(88., P.z)) + .16*ruido(vec2(vS.y*2.3, vS.x*2.)) - .10*boca) discard; // y el agua no tiene un canto recto
      // Dos corrientes que se relevan: así nunca se estira.
      float v = mix(1.25, 3.3, vT), f1 = fract(t*.55), f2 = fract(f1 + .5), k = abs(1. - 2.*f2), des = v/.55;
      vec2 q = vec2(vS.x*2.3, vS.y*mix(1.05, .62, vT));
      float e1 = veta(q - vec2(0., des*f2)), e2 = veta(q + vec2(5.3, 17.1) - vec2(0., des*f1)), enc = mix(e1, e2, k);
      float lomo = mix(ruido(q*1.5 - vec2(0., des*1.5*f2)), ruido(q*1.5 + 8.6 - vec2(0., des*1.5*f1)), k);
      // El lecho.
      vec2 F = P.xz + (lomo - .5)*.16;
      vec4 g = guijas(F*2.5), g2 = guijas(F*5.3 + 4.);
      vec3 lecho = mix(vec3(.23,.20,.14), mix(vec3(.38,.36,.28), vec3(.62,.56,.42), g2.y)*(.9 + .3*g2.w), smoothstep(.0, .08, g2.z));
      lecho = mix(lecho, mix(vec3(.27,.31,.30), vec3(.70,.66,.55), g.y)*(.84 + .36*g.w), step(.2, g.x)*smoothstep(.0, .05, g.z));
      lecho *= mix(vec3(1.), uEspuma, .8)*mix(1., .19, noche)*mix(1., .80, smoothstep(.66, .9, s));
      float hon = (1. - s*s)*(.50 + .62*ruido(vec2(vS.x*1.3 + 3., vS.y*.31)));
      vec3 honda = mix(mix(uRio, uAgua, .66 + .34*boca)*vec3(.72,.95,.90), uRioBajo, .14 + .32*lomo);
      vec3 c = mix(lecho*mix(vec3(1.), vec3(.66,.90,.92), smoothstep(.0,.3,hon)), honda, smoothstep(.10, .66, hon)*.86 + .06);
      // Cerca, la misma agua de la laguna (laguna-viva.js): se ve el fondo y es más clara en la orilla.
      vec3 pasa = exp(-pow(max(1. - s*s, 0.), 1.4)*(.42 + .5*ruido(vec2(vS.x*1.3 + 3., vS.y*.31)))*vec3(1.75, .62, .50)*(1. + 1.1*noche));
      c = mix(c, lecho*pasa*vec3(1.02, 1.08, 1.04) + mix(uAgua, uAguaBaja, .22)*mix(1., 1.12, noche)*(1. - pasa), smoothstep(60., 74., P.z));
      c = mix(c, uNiebla, smoothstep(.52, .86, lomo)*.24); // el cielo en los lomos de la corriente
      c += uBrillo*smoothstep(.90, .985, enc)*(1. - vT)*mix(.16, .10, noche);
      // (869) Las crestas: por un lado les da el sol y por el otro se ven hondas.
      if (uTrama.x > 0.) { vec2 qr = vec2(vS.x*.62, vS.y*mix(.42, .25, vT)); float dq = des*.42;
      vec4 cr = mix(texture(uGrano, vec3(qr - vec2(0., dq*f2), CAPA_AGUA)), texture(uGrano, vec3(qr + vec2(.37, .61) - vec2(0., dq*f1), CAPA_AGUA)), k) - .5;
      float sol = dot(cr.yz, vec2(-.55, -.85)); c *= 1. + uTrama.x*(cr.x*.75 + sol*1.6); c += uBrillo*uTrama.y*smoothstep(.10, .30, sol + cr.x*.35)*mix(.42, .16, noche); }
      // De lejos el fondo ya no se distingue: manda el azul de la corriente, con su brillo.
      float dista = smoothstep(52., 112., distance(cameraPosition, P)); vec3 azul = mix(uRio*vec3(.92,1.04,1.02), uRioBajo, .12 + .62*lomo)*mix(1., 1.08, noche);
      c = mix(c, azul, dista*.66); c += uBrillo*dista*smoothstep(.62, .92, lomo)*mix(.10, .16, noche);
      // La espuma.
      float choca = 0., estela = 0.;
      if (P.z > 69.) for (int i = 0; i < ${EN_LA_CORRIENTE.length}; i++) {
        vec2 e = P.xz - ASOMA[i].xy; if (dot(e,e) > 5.) continue;
        vec2 d = RUMBO[i]; float r = ASOMA[i].z, al = dot(e, d), la = abs(dot(e, vec2(-d.y, d.x))), w = length(vec2(la, al)) - r;
        // Por delante, una ceja fina; de los hombros salen dos hilos que se juntan río abajo, y entre ellos el agua va revuelta.
        choca = max(choca, smoothstep(.10, .0, w + (enc - .5)*.12)*smoothstep(r*.55, -r*.7, al)*.85);
        float baja = max(al, 0.), cola = exp(-baja*1.15)*smoothstep(-r*.6, r*.5, al);
        choca = max(choca, smoothstep(.11, .0, abs(la - r*(.98 - .30*min(baja, 2.2))) + (enc - .5)*.10)*cola*.9);
        estela = max(estela, smoothstep(r*1.05, r*.2, la)*cola);
      }
      float ori = smoothstep(.58, .82, s + (ruido(vec2(vS.y*1.7 - t*.5, vS.x*4.)) - .5)*.30);
      float um = mix(.955, mix(.50, .60, dista), clamp(vT*.95 + estela*.80 + ori*.34 + boca*.95, 0., 1.));
      float es = max(choca, smoothstep(um, um + .20, enc)*mix(.80, 1., vT));
      c = mix(c, uEspuma*mix(vec3(1.), vec3(.42,.52,.68), noche)*(.90 + .12*lomo), clamp(es, 0., 1.)*.92)*mix(1., .74, noche);
      ${caeCerca('mix(vec3(1.), vec3(.40, .50, .74), uNoche)')}
      ${ALTO}`,
};
/** Las que flanquean el salto a la laguna: [punto del río, a qué lado, radio, cuánto se hunde]. */
const FLANCO = [[36, 1.75, 0.62, 0.3], [38, -1.7, 0.74, 0.3], [40, 1.75, 0.96, 0.5], [40, -1.95, 0.7, 0.35], [41, -1.62, 0.92, 0.75], [42, 1.7, 0.86, 0.6], [43, 1.6, 1.0, 0.7], [43, -1.72, 1.06, 0.85], [44, 2.3, 0.74, 0.6], [45, 1.3, 0.62, 0.55], [45, -1.5, 0.66, 0.6], [32, 1.8, 0.5, 0.2], [29, -1.75, 0.56, 0.25], [25, 1.7, 0.6, 0.25], [21, -1.7, 0.52, 0.22], [17, 1.65, 0.58, 0.25], [13, -1.7, 0.64, 0.3]];
/** Y las de la orilla: [x, z, radio, cuánto se hunde]. En la primera cae el gato cuando baja de la barca (escondite.js). Por el frente pasan los hermanos (z > 101): ahí van dentro del agua. */
const ORILLA = [[27.2, 101, 0.5, 0.12], [24.3, 100.2, 0.8, 0.35], [25.5, 100.9, 0.54, 0.2], [26.5, 100.6, 0.36, 0.15], [22.9, 99.9, 0.5, 0.2], [21.5, 94.9, 0.86, 0.35], [22.1, 93.6, 0.5, 0.2], [25.6, 91.1, 0.66, 0.28], [26.8, 90.8, 0.42, 0.15], [36.7, 101.0, 0.5, 0.1], [37.7, 100.6, 0.72, 0.2], [38.7, 100.4, 0.4, 0.1], [42.4, 99.9, 0.66, 0.25], [43.5, 99.5, 0.9, 0.35], [44.8, 99.2, 0.5, 0.2], [46.3, 98.6, 0.58, 0.25], [36.0, 88.0, 0.56, 0.25], [41.6, 90.2, 0.6, 0.25], [42.4, 90.6, 0.36, 0.12], [46.8, 88.6, 0.78, 0.35], [48.4, 90.2, 0.52, 0.2], [30.6, 101.2, 0.34, 0.1], [33.3, 101.0, 0.28, 0.08]];
const GRIS = [['#737d7e', '#d3d3c6'], ['#6b7a82', '#c3cfcf'], ['#857b6b', '#dbd0b6']];
/** Dónde quedó cada una, para su sombra de contacto (rincon.js): [x, z, radio]. */
export const PENAS = [];
function penas(m) {
  piedrasDelAlto(m);
  PENAS.length = 0;
  const az = semilla(861);
  let i = 0;
  const pon = (x, y, z, s, agua, sy = 0.78 + az() * 0.2) => PENAS.push([x, z, s]) && pena(m, { x, y, z, s, i: i++, ry: az() * 6.28, rx: (az() - 0.5) * 0.3, sy, tonos: GRIS[i % 3], agua });
  // Las de la corriente, plantadas en el lecho: lo que no se ve también llega abajo.
  for (const { x, y, z, r } of EN_LA_CORRIENTE) { const alto = y + r * 1.05, bajo = Math.min(y - r * 0.8, altura(x, z) - 0.14); pon(x, (alto + bajo) / 2, z, r * 1.12, y - 0.02, (alto - bajo) / 2.24 / r); }
  for (const [k, u, r, h] of FLANCO) { const { p, w } = rioBajo[k], x = p.x + w.x * u, z = p.z + w.z * u, a = mezcla(p.y - 0.34, AGUA, paso(N - 7, N - 1, k)); pon(x, Math.max(altura(x, z), a - 0.25) + r * (0.52 - h), z, r, a); }
  for (const [x, z, r, h] of ORILLA) pon(x, Math.max(altura(x, z), AGUA - 0.1) + r * (0.40 - h), z, r, AGUA);
}
/** Donde pegan las cascadas de la sierra de enfrente (perfil-del-lago.js). */
const PIES = [[-246.8, 3.5, -364, 17, 0.9], [-241, 10.5, -372, 10, 0.7], [-252.5, 28, -386, 9, 0.7], [-230, 28.5, -398, 8, 0.6]];
/** El grano de la piedra: poros, y grietas finas que siguen la capa. */
const PIEL = { cabeza: RUIDO, color: 'float gp = ruido(vMundo.xz*9. + vMundo.y*6.), ga = ruido(vec2(vMundo.x*2.4 + vMundo.z*2.1, vMundo.y*7.)); diffuseColor.rgb *= (.86 + .26*gp)*(1. - .15*smoothstep(.08, .0, abs(ga - .5))*smoothstep(.35, .6, ruido(vMundo.xz*1.3)));' };
export const rio = () => comun({ agua: AGUA_VIVA, cae, ancho: [0.74, 1.16, 1.2, 1.5], penas, piel: PIEL }).add(rocio(PIES));
