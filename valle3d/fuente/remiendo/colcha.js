// (875) Las tierras de lejos del mundo remendado: cada sierra es una colcha, y cada pedazo viene de otro mundo: hielo, arenisca, selva, volcán y labranza. Los parches se
// inflan entre costura y costura, y donde se juntan dos mundos la puntada es gruesa y de noche alumbra. La forma sale de ../lomas-forma.js.
import { F, OJO } from './encuadre.js';
import { aire, cordillera, cuchilla, TINTE } from './lomas-forma.js';
import { mate, RUIDO, U } from './materiales.js';
import { fbm, mezcla, paso, tope } from './util.js';

/** De qué mundo es cada tramo, de izquierda a derecha: 0 selva, 1 hielo, 2 arenisca, 3 volcán, 4 labranza. El primero es el de atrás; el segundo, el de en medio. */
const TRAMO = [340, 270], DE = -900, MUNDOS = [[4, 1, 0, 2, 1, 3, 0, 1, 2, 4, 1, 0], [2, 0, 4, 0, 1, 2, 4, 0, 3, 0, 4, 2, 0, 1]];
/** Cómo termina por arriba un tramo de ese mundo: `x` va de 0 a 1 por el tramo y `y` sale de 0 (el valle) a 1 (lo más alto). */
const PERFIL = [
  (x, r) => 0.62 * Math.sin(Math.PI * x) ** 0.7 + 0.16 * r,
  (x, r) => 0.34 + 0.66 * Math.max(1 - Math.abs(x - 0.42) * 3.1, 0.72 - Math.abs(x - 0.74) * 3.4, 0.5 - Math.abs(x - 0.14) * 3) + 0.2 * r,
  (x, r) => 0.18 + 0.62 * paso(0.12, 0.2, x) * paso(0.66, 0.58, x) + 0.42 * paso(0.7, 0.75, x) * paso(0.96, 0.9, x) + 0.05 * r,
  (x, r) => 0.16 + 0.84 * tope(1.18 - Math.abs(x - 0.5) * 2.5, 0, 0.86) - 0.1 * paso(0.07, 0, Math.abs(x - 0.5)) + 0.1 * r,
  (x, r) => 0.3 + 0.12 * Math.sin(x * 9) + 0.14 * r,
];
const cresta = (k, base, alto) => (px) => {
  const M = MUNDOS[k], v = (px - DE) / TRAMO[k], i = tope(Math.floor(v), 0, M.length - 1), x = tope(v - i, 0, 1), r = cuchilla(px * 0.034 + k * 5, 3) * 0.6 + cuchilla(px * 0.09, 7) * 0.4 - 0.5, orilla = paso(0, 0.12, Math.min(x, 1 - x));
  return base - alto * mezcla(0.2 + 0.08 * fbm(px * 0.02, k), PERFIL[M[i]](x, r), orilla);
};
const lista = (M) => `float[14](${Array.from({ length: 14 }, (_, i) => `${M[i] ?? 0}.`).join(',')})`;

const PIEL = {
  seco: true, liso: true,
  cabezaV: 'attribute vec3 loma; varying vec3 vLoma;',
  vertice: 'vLoma = loma;',
  cabeza: /* glsl */ `${RUIDO}\nuniform vec3 uLuzDe, uHiloA; varying vec3 vLoma; float gCos, gLava;
    const float M0[14] = ${lista(MUNDOS[0])}, M1[14] = ${lista(MUNDOS[1])};
    float lomo(vec2 p) { return 1. - abs(2.*ruido(p) - 1.); }
    /** De qué mundo es lo que nace en w.x. */
    float mundoDe(float wx, float cerca) { float px = wx*${(F / 1000).toFixed(3)} + ${960 - DE}.; return cerca > .5 ? M1[int(clamp(px/${TRAMO[1]}., 0., 13.))] : M0[int(clamp(px/${TRAMO[0]}., 0., 11.))]; }
    vec3 tierra(float t, vec2 w, float a, float u, float e, float fino) {
      float g = ruido(w*.16 + a*30.), h = ruido(w*vec2(.5, .3) + 7.);
      if (t < .5) { float co = lomo(w*.23)*.6 + lomo(w*.55 + 4.)*.4*fino; return mix(vec3(.060,.200,.130), vec3(.285,.430,.130), clamp(co*.9 + (g - .5)*.7, 0., 1.)); }
      if (t < 1.5) { float ni = smoothstep(.40, .56, u*.72 + (e - .5)*.55 + (g - .5)*.34 + .06); return mix(mix(vec3(.130,.225,.360), vec3(.265,.390,.520), h*.7 + g*.3), vec3(.80,.90,1.), ni); }
      if (t < 2.5) { float es = w.y*.62 + ruido(w*vec2(.05, .02))*3. + a*4., q = fract(es); return mix(mix(vec3(.420,.170,.085), vec3(.660,.360,.190), azar1(vec2(floor(es), 2.))), vec3(.700,.500,.320), smoothstep(.62, .95, q)*.6)*(.9 + .2*h); }
      if (t < 3.5) { float gr = smoothstep(.90, .985, lomo(vec2(w.x*.085 + ruido(w*.09)*1.4, w.y*.022 + 3.)))*smoothstep(.30, .70, u); gLava = gr; return mix(mix(vec3(.085,.060,.110), vec3(.205,.145,.190), h), vec3(1.,.34,.08), gr*.9); }
      vec2 d = a < .5 ? vec2(.94, .34) : vec2(.80, -.6); float su = sin(dot(w, d)*1.5)*.5 + .5; vec3 b = a < .34 ? vec3(.330,.220,.480) : a < .68 ? vec3(.640,.460,.150) : vec3(.300,.430,.140); return b*(1. - .30*su*fino)*(.9 + .2*g);
    }`,
  color: /* glsl */ `
    float u = vLoma.x, e = vLoma.y, cerca = vLoma.z, lz = uLuzDe.x < 0. ? -1. : 1.; gLava = 0.; vec2 w = vec2(vMundo.x, vMundo.y - ${OJO.y.toFixed(1)})*1000./(${OJO.z.toFixed(1)} - vMundo.z);
    float px = max(fwidth(w.x), fwidth(w.y)), tam = mix(21., 25., cerca), fino = smoothstep(2.4, .9, px); vec2 b = (w + (vec2(ruido(w*.05), ruido(w*.05 + 9.)) - .5)*9.)/tam;
    // El parche, y el vecino que le queda más cerca: entre los dos va la costura.
    vec2 ib = floor(b), c1 = vec2(0.), c2 = c1; float d1 = 9., d2 = 9.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = ib + vec2(x, y), c = g + .5 + (azar2(g) - .5)*.62; float d = distance(c, b); if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = c; } else if (d < d2) { d2 = d; c2 = c; } }
    float azar = azar1(floor(c1*7.)), m1 = mundoDe(c1.x*tam, cerca), m2 = mundoDe(c2.x*tam, cerca), otro = step(.5, abs(m1 - m2)), orilla = (d2 - d1)*.5*tam;
    float q = vMundo.x*mix(.030, .046, cerca) + (ruido(vec2(vMundo.x*.013, u*2.6 + cerca*5.)) - .5)*2.4 + (1. - u)*(ruido(vec2(vMundo.x*.006, 4.)) - .5)*5., s0 = lomo(vec2(q, u*1.3 + cerca*3.)), s1 = lomo(vec2(q + .10*lz, u*1.3 + cerca*3.));
    float cara = clamp(.5 + (s0 - s1)*1.9 + dot(b - c1, vec2(lz*.50, .62)), 0., 1.); // cada parche va inflado
    vec3 c = tierra(m1, w, azar, u, e, fino)*(.88 + .24*azar)*mix(.60, 1.24, cara);
    // La costura: el pliegue y, a los lados, las puntadas.
    float an = mix(.55, 1.0, otro), hilo = smoothstep(px*.8, 0., abs(orilla - an*2.1) - an*.42)*step(.42, fract(dot(w, abs(c1.x - c2.x) > abs(c1.y - c2.y) ? vec2(.1, 1.) : vec2(1., .1))*mix(.24, .16, otro)));
    c *= 1. - mix(.34, .52, otro)*smoothstep(an*1.7 + px, 0., orilla);
    c = mix(c, vec3(.88,.80,.60), hilo*mix(.34, .85, otro)*min(1., an*1.4/px));
    gCos = max(smoothstep(an*1.5 + px, 0., orilla)*.8, hilo)*otro;
    c *= mix(.70, 1.08, smoothstep(.10, .62, e));
    diffuseColor.rgb = mix(c, vec3(.42,.56,.62), mix(.34, .16, cerca));
    diffuseColor.a *= smoothstep(-1., 26., vMundo.y - max(cameraPosition.y - 26., 0.)*1.1); // sin mar debajo se les vería el pie
    ${TINTE}`,
  brillo: /* glsl */ `
    float roza = max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(uLuzDe)), 0.), alto = smoothstep(.72, 1., vLoma.x);
    outgoingLight += mix(uNieblaSol*.05, vec3(.40,.52,.80)*.40, uNoche*uNoche)*alto*alto*smoothstep(.30, .85, roza)*(.45 + .55*vLoma.y);
    outgoingLight = mix(outgoingLight, uNiebla, smoothstep(mix(.94, .80, vLoma.z), .10, vLoma.x)*mix(.86, .62, vLoma.z)*mix(1., .76, uNoche));
    outgoingLight += uNoche*(uHiloA*gCos*.55 + vec3(1.,.30,.06)*gLava*.9)*smoothstep(.12, .5, vLoma.x);`,
};
/** Las dos sierras cosidas. */
export function colcha() {
  const o = cordillera([
    { cresta: cresta(1, 398, 62), d: 1000, fondo: 140, salto: 10, filas: 10, abre: 0.0155, alza: 0.4, s: 4.1, plano: 1 },
    { cresta: cresta(0, 372, 104), d: 1250, fondo: 250, salto: 9, filas: 14, abre: 0.0135, alza: 0.36, s: 1.3, plano: 0 },
  ], mate({ vertexColors: false, transparent: true, uniforms: { uNieblaD: aire(0.6), uHiloA: U.uHiloA } }, PIEL));
  o.renderOrder = -4;
  return o;
}
