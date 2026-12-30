// (661) La tela del mundo remendado: de qué mapa es cada pedazo, su dibujo, su relieve y la costura que lo une al de al lado. Es una sola cuenta, y la usan la capa esculpida (capa.js), el
// suelo (mundo.js: SUELO) y lo sembrado: así no se nota dónde acaba la tela y empieza la tierra.
import { HILADO } from './lumbres.js';
import { paso, ruido } from './util.js';

/** Ruido con volumen, de -0.5 a 0.5. */
export const ruido3 = (x, y, z, f) => (ruido(x * f + y * f * 0.31 + 3, z * f - y * f * 0.27) + ruido(y * f + 11, (x + z * 0.7) * f)) / 2 - 0.5;
// ── La tela del mundo remendado: qué pedazo toca, su dibujo y su grieta. Se cose en camino.js (la capa esculpida), en terreno.js (su relieve) y en suelo.js (el ruedo): una sola cuenta, para que no se note dónde empieza la tierra. ──
/** Cada pedazo: [x, lo alto en la pantalla, qué mundo]. 1, el mar; 2, la selva; 3, el reino; 4, la lava; 5, el desierto; 6, el hielo; 7, la noche; 8, la tela verde; 9, la ciudad. */
export const REMIENDOS = [[-20, -14, 9], [24, -17, 1], [66, -13, 2], [-18, 14, 3], [72, 14, 4], [11.5, 9, 5], [42.5, 10, 6], [27, 3, 7], [27, 18, 1], [1, 25, 2], [61, 27, 5], [13, 39, 8], [42, 39, 8], [27, 48, 8], [16, 56, 8], [40, 57, 8], [27, 30, 8]];
export const TELA = `${HILADO}
const int NR = ${REMIENDOS.length}; const vec3 RC[NR] = vec3[NR](${REMIENDOS.map(([a, b, c]) => `vec3(${a.toFixed(1)}, ${b.toFixed(1)}, ${c.toFixed(1)})`).join(', ')});
struct Tela { vec3 c; float hilo; float luz; vec3 brasa; vec3 borde; float tipo; };
float finoT = .1; // cuánto mide un punto de la pantalla ahí, en metros: se saca una vez, fuera de los casos
/** (878) La trama de una tela, en metros: q.x corre a lo largo y q.y cuenta las pasadas. 0, de punto; 1, sarga; 2, pana. Cuánto aclara u oscurece. */
float trama3(vec2 q, int cual){
  if (cual == 0) { float u = q.x, v = q.y + abs(fract(u) - .5)*1.15; return .62*smoothstep(.0, .4, fract(v))*smoothstep(1., .6, fract(v)) - .30*smoothstep(.34, .5, abs(fract(u) - .5)) - .26; }
  if (cual == 1) return .24*sin((q.x + q.y)*6.283); return .26*sin(q.y*6.283) + .06*sin(q.x*12.566); }
vec3 esmeralda(vec3 P, vec3 N){
  float t = ruido(P.xy*vec2(1.9, .16) + P.z*.9), g = ruido(P.xz*.21 + P.y*.1), q = ruido(P.xy*vec2(.62, .05) + P.z*.35);
  vec3 c = mix(vec3(.010,.098,.060), vec3(.040,.300,.170), smoothstep(-.35, .85, N.y*.55 + N.x*.42 + N.z*.35)); c = mix(c, vec3(.095,.480,.265), smoothstep(.55, .85, t)*.30); c *= mix(.72, 1.12, smoothstep(.25, .70, q)); c *= .88 + .24*g;
  // Es de paño: sarga gorda y, aquí y allá, un remiendo con sus puntadas.
  float fw = finoT, ce = smoothstep(.42, .12, fw); vec2 u = vec2(P.x*.86 + P.z*.55, P.y + P.z*.12); c *= 1. + trama3(vec2(u.x*1.5, u.y*1.9), 1)*.62*ce;
  vec2 m = u/5.6, i = floor(m), r = azar2(i + 13.), l = m - i - .5 - (r - .5)*.34; float gi = (r.x - .5)*1.1; l = vec2(l.x*cos(gi) + l.y*sin(gi), l.y*cos(gi) - l.x*sin(gi))*5.6; vec2 h = vec2(1.05 + .75*r.y, .85 + .6*r.x), d = abs(l) - h; float sd = max(d.x, d.y);
  if (azar1(i + 4.) > .46 && sd < .4) { float w = max(.05, fw*.5), la = d.x > d.y ? l.y : l.x; int k = r.y < .5 ? 0 : 2; vec3 e = c*(r.x < .4 ? vec3(1.75,1.35,1.10) : r.x < .7 ? vec3(.62,.80,1.10) : vec3(1.30,1.55,1.75))*(1. + trama3(l*vec2(1.7, 2.3), k)*ce);
    c *= 1. - .45*smoothstep(.34, .0, sd); c = mix(c, e, smoothstep(w, -w, sd)); c = mix(c, vec3(.80,.72,.46), smoothstep(w*.7, .0, abs(sd + .20) - .035)*step(.38, fract(la*1.9))*min(1., .11/w)*.85); }
  return c; }
Tela remiendo(vec3 P, vec3 N){
  Tela s; finoT = fwidth(P.x) + fwidth(P.y) + fwidth(P.z); vec2 on = vec2(sin(P.x*.11 + P.z*.07 + 1.) + .6*sin(P.z*.19 - P.y*.13), .6*sin(P.z*.09 - P.x*.06 + 2.) + .5*sin(P.x*.17 + P.y*.11)), q = vec2(P.x, P.y - .36*abs(P.z + 6.)) + on*vec2(2.4, 1.7); float a = 1e9, b = 1e9; int ia = 0, ib = 0;
  for (int i = 0; i < NR; i++) { vec2 e = (q - RC[i].xy)*vec2(.8, 1.); float d = dot(e, e); if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
  vec2 n2 = (RC[ia].xy - RC[ib].xy)*vec2(.64, 1.), mi = .5*(RC[ia].xy + RC[ib].xy); float l = length(n2), D = dot(q - mi, n2/l), T = RC[ia].z; n2 /= l;
  vec3 G = vec3(n2.x, n2.y, -.36*n2.y*sign(P.z + 6.)); G -= N*dot(N, G); float lg = max(length(G), .34), d = D/lg; bool mismo = RC[ia].z == RC[ib].z; if (mismo) d = 9.;
  float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17), hg = ruido(P.xz*.11 + 2.), plano = smoothstep(.55, .85, N.y); vec3 c = vec3(.3), br = vec3(0.);
  if (T < 1.5) { // el mar
    // (862) Raso en pliegues, con su pespunte, y la espuma de encaje.
    float o = ruido(vec2(P.x*.55 + uTiempo*.10, P.z*.9 - uTiempo*.16)), r = smoothstep(9., 1., d), pl = P.y*.62 + P.x*.16 + ruido(P.xz*.17 + uTiempo*.03)*3.4, fp = fract(pl), fz = fwidth(pl); c = mix(vec3(.008,.150,.250), vec3(.030,.400,.450), smoothstep(.0, .75, fp)*.75 + hg*.3); c = mix(c, vec3(.18,.66,.64), r*.65); c *= mix(.62, 1., smoothstep(.0, .16, fp)); c += vec3(.10,.26,.25)*smoothstep(.55, .85, fp)*smoothstep(1., .9, fp)*(.5 + .5*sin(P.x*.5 + P.z*.4 + uTiempo*.35)); { float kb = floor(pl), az = azar1(vec2(kb, 7.3)), al = P.x*.80 - P.z*.60 + P.y*.25; int k = az < .38 ? 0 : az < .72 ? 1 : 2; c *= (.86 + .28*azar1(vec2(kb, 1.7)))*(1. + trama3(k == 0 ? vec2(al*1.7, fp*5.) : k == 1 ? vec2(al*1.9, fp*3.) : vec2(al*1.4, fp*6.), k)*smoothstep(.42, .12, finoT)); } c = mix(c, vec3(.78,.95,.90), smoothstep(max(.035, fz*.8), .0, abs(fp - .10))*step(.45, fract((P.x - P.z)*.62 + P.y*.3))*min(1., .05/fz)*.8); float e = d + sin(uTiempo*.5 + P.x*.3 + P.z*.2)*.35 + (hf - .5)*.9; { float la = (P.x*.8 - P.z*.6 + P.y*.5)*.95, on = abs(fract(la) - .5)*2., bo = 2.75 - .55*on*on, ad = smoothstep(bo + .10, bo - .06, e), ho = length(vec2(fract(la + .5) - .5, (e - 2.0)*.62)), h2 = length(vec2(fract(la*2.) - .5, (e - 1.45)*1.5)); c = mix(c, c*.62, smoothstep(bo + .55, bo, e)*(1. - ad)); c = mix(c, mix(vec3(.93,.98,.96), vec3(.98,1.,.98), hf)*(.90 + .10*smoothstep(.0, .3, abs(e - bo))), ad*(1. - .85*smoothstep(.23, .18, ho))*(1. - .8*smoothstep(.26, .20, h2))); } c = mix(c, vec3(.92,.80,.55), smoothstep(1.7, 1.3, e));
  } else if (T < 2.5) { // la selva
    // (878) Mata por mata, medidas cuesta abajo: por la planta, en lo parado salían rayas. Manchas anchas y de borde suave: pasto espeso, no camuflaje.
    vec2 pm = vec2(P.x + P.z*.25, (P.y - P.z)*.72); float u = ruido(pm*.24), w = ruido(pm*.62 + 4.), m2 = ruido(pm*1.9 + 9.), ce = smoothstep(.36, .10, finoT); c = mix(vec3(.026,.122,.050), vec3(.078,.262,.080), smoothstep(.12, .88, u*.62 + w*.38)); c = mix(c, vec3(.150,.345,.090), smoothstep(.50, .95, w)*.5);
    float pe = ruido(vec2(pm.x + (w - .5)*1.6, pm.y*.30)*5.2), pf = ruido(vec2(pm.x + (u - .5)*2., pm.y*.24)*12. + 3.); c *= 1.10*(1. + ((pe - .5)*.52 + (pf - .5)*.40)*ce); // las hebras, peinadas cuesta abajo
    c *= 1. + (m2 - .5)*.30*ce; c = mix(c, vec3(.30,.43,.12), smoothstep(.62, .95, m2*.6 + w*.4)*ce*.30);
  } else if (T < 3.5) { // el reino: trigo y pasto
    float f = abs(fract((P.x*.22 - P.z*.30)*1.2) - .5)*2.; c = mix(vec3(.60,.42,.16), vec3(.80,.62,.27), smoothstep(.15, .7, f)*.6 + hf*.4); c = mix(c, vec3(.36,.47,.15), smoothstep(.55, .66, hn));
  } else if (T < 4.5) { // la lava
    float v = abs(ruido(P.xz*.20 + vec2(P.y*.12, 3.)) - .5), w = abs(ruido(P.xz*.52 + 9.) - .5); c = mix(vec3(.050,.040,.050), vec3(.150,.115,.120), hf); float la = max(smoothstep(.040, .008, v), smoothstep(.020, .004, w)*.6); la *= smoothstep(1.2, 3., d); c = mix(c, vec3(.95,.30,.05), la); br = vec3(1.,.27,.04)*la*(.55 + .85*uNoche)*(.88 + .12*sin(uTiempo*.8 + P.x*.4));
  } else if (T < 5.5) { // el desierto: estratos en las paredes, arena rizada en lo llano
    float y = P.y*.62 + (ruido(P.xz*.13) - .5)*1.5 + (hf - .5)*.12, k = floor(y), f = fract(y), h1 = fract(sin(k*12.99)*43.7), h2 = fract(sin(k*7.13 + 2.)*91.3); vec3 e = mix(vec3(.50,.215,.105), vec3(.80,.47,.215), h1); e = mix(e, vec3(.90,.70,.43), step(.72, h2)); e = mix(e, vec3(.36,.150,.095), step(h2, .16)); e *= mix(.66, 1.06, smoothstep(.0, .30, f)); e *= .90 + .2*ruido(vec2(P.x*1.7 + P.z*1.7, P.y*.4)); float ceD = smoothstep(.40, .10, finoT), fi = ruido(vec2(P.x*.35 + P.z*.35, P.y*5.2 + hf)), gr = ruido(vec2(P.x + P.z, P.y*1.4)*5.5); e *= 1. + ((fi - .5)*.52 + (gr - .5)*.24)*ceD; e = mix(e, e*.42, smoothstep(.030, .010, abs(ruido(vec2((P.x + P.z)*.75, P.y*.22) + 3.) - .5))*ceD*.7);
    float ri = sin((P.x*.55 + P.z*1.0 + hg*5.)*3.4)*.5 + .5; c = mix(e, mix(vec3(.80,.56,.29), vec3(.93,.74,.45), ri*.55 + hn*.4)*(1. + (ruido(P.xz*7.) - .5)*.30*ceD), plano);
  } else if (T < 6.5) { // el hielo: nieve arriba, pared azul con sus grietas
    float gr = abs(ruido(vec2((P.x + P.z)*.42, P.y*.13) + 5.) - .5), ve = abs(ruido(P.xz*.27 + 8.) - .5); vec3 h = mix(vec3(.16,.46,.68), vec3(.58,.84,.94), smoothstep(.0, .22, gr) - .25*hf); c = mix(h, mix(vec3(.68,.82,.94), vec3(.98,.99,1.), hn), smoothstep(.30, .66, N.y + (hn - .5)*.3)); c = mix(c, vec3(.13,.42,.66), smoothstep(.030, .006, ve)*.75*plano); br = vec3(.10,.42,.62)*smoothstep(.10, .0, gr)*(1. - plano)*(.10 + .30*uNoche);
  } else if (T < 7.5) { // la noche
    c = mix(vec3(.018,.034,.120), vec3(.060,.080,.270), hg + (hn - .5)*.6); c = mix(c, vec3(.20,.10,.38), smoothstep(.56, .80, ruido(P.xz*.09 + P.y*.12 + 4.))*.55); vec3 w = P*.52, i = floor(w), f = fract(w) - .5; vec2 r = azar2(i.xy + i.z*17.3), r2 = azar2(i.zy + i.x*9.1 + 4.); float e = smoothstep(.17, .05, length(f - vec3(r - .5, r2.x - .5)*.62))*step(.38, r2.y); br = vec3(.85,.92,1.)*e*(.75 + .25*sin(uTiempo*(.6 + r.x) + r.y*30.))*(.9 + .6*uNoche); c += vec3(.5,.55,.7)*e;
  } else if (T < 8.5) c = esmeralda(P, N);
  else { // la ciudad. (864) Arriba, manzanas de fieltro y calles de mezclilla; en la cuesta, muros de contención de retazos, a nivel: el plano, visto desde arriba, ahí salía estirado y en blanco y negro.
    float pq = N.y - .935 + (hf - .5)*.02, pared = smoothstep(.012, -.012, pq), fz = finoT, cer = smoothstep(.22, .06, fz);
    vec2 g = P.xz/3.4 + .5, f = abs(fract(g) - .5)*3.4, i = floor(g); float mx = max(f.x, f.y), ca = smoothstep(1.24, 1.32, mx), r = fract(sin(dot(i, vec2(12.9, 78.2)))*437.5), lar = (f.x > f.y ? P.z : P.x);
    vec3 lo = mix(mix(vec3(.50,.47,.40), vec3(.66,.60,.47), r), vec3(.24,.40,.17), step(.70, r))*(.88 + .16*hf + .10*(ruido(P.xz*9.) - .5)*cer); lo = mix(lo, vec3(.80,.74,.60)*(.92 + .14*hf), smoothstep(1.08, 1.13, mx));
    lo = mix(lo, vec3(.150,.190,.275)*(.86 + .22*hf + .22*(fract((P.x + P.z)*5.) - .5)*cer), ca); lo = mix(lo, vec3(.88,.80,.56), smoothstep(.07, .03, abs(mx - 1.66))*step(.42, fract(lar*.62))*ca*.8);
    vec2 w = vec2(abs(N.x) > abs(N.z) ? P.z : P.x, P.y); float fi = floor(w.y/.76); w.x += .95*mod(fi, 2.); vec2 b = fract(vec2(w.x/1.9, w.y/.76)), e = min(b, 1. - b)*vec2(1.9, 1.1); float k = min(e.x, e.y), h = azar1(vec2(floor(w.x/1.9), fi) + 3.);
    vec3 mu = mix(vec3(.56,.48,.35), vec3(.72,.63,.47), h); mu = mix(mu, vec3(.47,.52,.52), step(.82, h)); mu *= (.88 + .18*hf + .14*(ruido(w*vec2(7., 15.)) - .5)*cer)*(1. - .30*smoothstep(.08, .0, k)*mix(.5, 1., cer)); mu = mix(mu, vec3(.92,.86,.70), smoothstep(.034, .016, abs(k - .13))*step(.42, fract((e.x < e.y ? w.y : w.x)*2.3))*.75*cer);
    c = mix(mix(lo, mu, pared), vec3(.90,.84,.68), smoothstep(.022, .012, abs(pq))*.8); br = vec3(1.,.66,.26)*ca*(1. - pared)*uNoche*(.10 + .55*smoothstep(.34, .0, length(vec2(mx - 1.45, fract(lar*.45)*2.2 - 1.1))));
  }
  // La costura: un surco en la tela y, al fondo, una grieta fina de luz que no va recta. Las puntadas de cuerda son de verdad (remiendo-a-piezas.js: puntadas).
  float fw = max(fwidth(P.x) + fwidth(P.z) + fwidth(P.y), .02)*.45, an = .055 + .085*ruido(P.xz*.8 + P.y*.7), d2 = abs(d - (hf - .5)*.18), sur = smoothstep(1.25, .10, d), hi = smoothstep(an + fw, an - fw*.5, d2);
  c *= 1. - .62*sur*(1. - hi); s.hilo = mismo ? 0. : hi; s.c = c; s.luz = mismo ? 0. : exp(-max(d, 0.)*1.5)*.62 + exp(-max(d, 0.)*.36)*.20; s.brasa = br*(1. - s.hilo); s.borde = G/lg*smoothstep(1.5, .2, d)*(mismo ? 0. : 1.); s.tipo = T; return s; }
#define HILO hilado(vec3(.30, 1., .60), (vMundo.x + vMundo.y*1.3 - vMundo.z*.7)*.085, vMundo.y)
/** Hasta dónde llega el ruedo: 1 adentro. La misma orilla de remiendo-a.js. */
float ruedo(vec3 P){ vec2 e = P.xz - vec2(27., -5.); float a = atan(e.x, e.y), r = length(e); const float A[13] = float[13](-3.15, -2., -1.57, -1.05, -.7, -.3, 0., .3, .62, 1.05, 1.57, 2., 3.15); const float O[13] = float[13](52., 56., 60., 66., 76., 80., 77., 73., 68., 64., 60., 56., 52.); float o = 52.; for (int i = 0; i < 12; i++) if (a >= A[i] && a <= A[i + 1]) o = mix(O[i], O[i + 1], (a - A[i])/(A[i + 1] - A[i])); return (o + sin(a*11. + 1.)*1.8) - r; }
`;
/** (869) De qué está hecho cada pedazo: raso, monte, trigo, piedra quemada, arena, nieve o paño gordo. Va aparte: necesita los materiales (texturas.js). */
export const DE_QUE = 'float deQue(float t){ return t < 1.5 ? CAPA_PANO : t < 3.5 ? CAPA_ZACATE : t < 4.5 ? CAPA_ROCA : t < 5.5 ? CAPA_ARENA : t < 6.5 ? CAPA_NIEVE : CAPA_PANO; }';
/** Lo mismo en JavaScript: en qué pedazo cae ese punto, cuál le sigue y a cuánto (en la pantalla) está la costura. */
export const pedazoEn = (x, y, z) => {
  const { sin } = Math, u = x + 2.4 * (sin(x * 0.11 + z * 0.07 + 1) + 0.6 * sin(z * 0.19 - y * 0.13)), v = y - 0.36 * Math.abs(z + 6) + 1.7 * (0.6 * sin(z * 0.09 - x * 0.06 + 2) + 0.5 * sin(x * 0.17 + y * 0.11)); let m = 1e9, n = 1e9, a = 0, b = 0;
  for (let i = 0; i < REMIENDOS.length; i++) { const d = ((u - REMIENDOS[i][0]) * 0.8) ** 2 + (v - REMIENDOS[i][1]) ** 2; if (d < m) { n = m; b = a; m = d; a = i; } else if (d < n) { n = d; b = i; } }
  const A = REMIENDOS[a], B = REMIENDOS[b]; return { a, b, T: A[2], U: B[2], d: A[2] === B[2] ? 9 : (n - m) / 2 / Math.hypot((A[0] - B[0]) * 0.64, A[1] - B[1]) };
};
export const mundoEn = (x, y, z) => pedazoEn(x, y, z).T;
/** Cuánto sobresale cada pedazo: acolchado entre costura y costura, y encima el relieve de su mundo. */
export const relieve = (x, y, z) => {
  const { T, d } = pedazoEn(x, y, z), k = paso(7, 12, y), o = paso(0.2, 3.2, d), c = 0.75 * paso(0, 3.4, d); if (T === 8) return d < 9 ? -0.45 * paso(3, 0, d) * k : 0;
  const r = (f) => 1 - Math.abs(ruido3(x, y, z, f)) * 4; let e = 0;
  if (T === 5) { const s = y * 0.31 + ruido3(x, 0, z, 0.13) * 0.75, f = s - Math.floor(s); e = 0.95 * (paso(0, 0.1, f) - paso(0.52, 0.62, f)) - 0.35 + 0.3 * r(0.2); } else if (T === 6) e = 0.9 * r(0.22); else if (T === 4) e = 0.8 * r(0.19); else if (T === 2) e = 1.1 * ruido3(x, y, z, 0.5) + 0.4; else if (T === 7) e = 0.5 * r(0.16); else if (T === 3) e = 0.5 * ruido3(x, y, z, 0.2);
  return (c + e * o) * k;
};
