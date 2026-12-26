// ── La tela del mundo remendado: qué pedazo toca, su dibujo y su costura. Se cose en camino.js (la capa esculpida) y en suelo.js (el ruedo): una sola cuenta, para que no se note dónde empieza la tierra. ──
/** Cada pedazo: [x, lo alto en la pantalla, qué mundo]. 0, el valle; 1, el mar; 2, la selva; 3, el reino; 4, el volcán; 5, los campos del cielo; 6, la nieve; 7, la noche de luz; 8, la tela verde. */
const REMIENDOS = [[-20, -14, 0], [24, -17, 1], [66, -13, 2], [-18, 14, 3], [72, 14, 4], [12, 10, 5], [42.5, 10, 6], [27, 4, 7], [-6, 36, 8], [60, 36, 8], [27, 18, 1]];
const TELA = `
const vec3 RC[11] = vec3[11](${REMIENDOS.map(([a, b, c]) => `vec3(${a.toFixed(1)}, ${b.toFixed(1)}, ${c.toFixed(1)})`).join(', ')});
struct Tela { vec3 c; float hilo; float luz; vec3 brasa; vec3 borde; float tipo; };
vec3 esmeralda(vec3 P, vec3 N){
  float t = ruido(P.xy*vec2(1.9, .16) + P.z*.9), g = ruido(P.xz*.21 + P.y*.1);
  vec3 c = mix(vec3(.012,.120,.074), vec3(.040,.300,.180), smoothstep(-.35, .85, N.y*.55 + N.x*.42 + N.z*.35));
  c = mix(c, vec3(.075,.440,.250), smoothstep(.55, .85, t)*.35); return c*(.86 + .26*g); }
Tela remiendo(vec3 P, vec3 N){
  Tela s; vec2 q = vec2(P.x, P.y - .36*abs(P.z + 6.)) + (vec2(ruido(P.xz*.10 + 3.), ruido(P.zx*.10 + 7.)) - .5)*vec2(7., 4.); float a = 1e9, b = 1e9; int ia = 0, ib = 0;
  for (int i = 0; i < 11; i++) { vec2 e = (q - RC[i].xy)*vec2(.8, 1.); float d = dot(e, e); if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
  vec2 n2 = (RC[ia].xy - RC[ib].xy)*vec2(.64, 1.), mi = .5*(RC[ia].xy + RC[ib].xy); float l = length(n2), D = dot(q - mi, n2/l), T = RC[ia].z; n2 /= l;
  vec3 G = vec3(n2.x, n2.y, -.36*n2.y*sign(P.z + 6.)); G -= N*dot(N, G); float lg = max(length(G), .2), d = D/lg, largo = dot(q, vec2(-n2.y, n2.x))/max(lg, .45); bool mismo = RC[ia].z == RC[ib].z; if (mismo) d = 9.;
  float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17), hg = ruido(P.xz*.11 + 2.); vec3 c = vec3(.3), br = vec3(0.);
  if (T < .5) { // el valle: potreros y siembras
    float k = floor(hg*5.), f = abs(fract((P.x*.35 + P.z*.18 + k*.4)*1.1) - .5)*2.; c = mix(vec3(.170,.360,.090), vec3(.330,.520,.130), fract(k*.37)); c = mix(c, vec3(.56,.60,.20), step(.62, fract(k*.61))*.7); c *= mix(.82, 1.06, smoothstep(.2, .6, f)); c *= .9 + .2*hf;
  } else if (T < 1.5) { // el mar
    float o = ruido(vec2(P.x*.55 + uTiempo*.10, P.z*.9 - uTiempo*.16)), r = smoothstep(9., 1., d); c = mix(vec3(.010,.170,.270), vec3(.035,.440,.480), smoothstep(.25, .8, o*.5 + hg*.6)); c = mix(c, vec3(.20,.72,.68), r*.75); float e = d + sin(uTiempo*.5 + largo*.3)*.35 + (hf - .5)*.9; c = mix(c, vec3(.93,.98,.96), smoothstep(.5, .0, abs(e - 2.1) - .22)*.9); c = mix(c, vec3(.88,1.,.98), smoothstep(.80, .86, o)*.5); c = mix(c, vec3(.92,.80,.55), smoothstep(1.7, 1.3, e));
  } else if (T < 2.5) { // la selva
    float u = ruido(P.xz*.52 + P.y*.4), w = ruido(P.xz*1.25 + P.y*.8 + 4.); c = mix(vec3(.010,.085,.045), vec3(.085,.290,.085), smoothstep(.30, .72, u*.6 + w*.4)); c = mix(c, vec3(.20,.42,.10), smoothstep(.62, .80, w)*.6);
  } else if (T < 3.5) { // el reino: trigo y piedra clara
    float f = abs(fract((P.x*.22 - P.z*.30)*1.2) - .5)*2.; c = mix(vec3(.60,.42,.16), vec3(.80,.62,.27), smoothstep(.15, .7, f)*.6 + hf*.4); c = mix(c, vec3(.36,.47,.15), smoothstep(.55, .66, hn));
  } else if (T < 4.5) { // el volcán
    float v = abs(ruido(P.xz*.20 + vec2(P.y*.12, 3.)) - .5), w = abs(ruido(P.xz*.52 + 9.) - .5); c = mix(vec3(.050,.040,.050), vec3(.150,.115,.120), hf); float la = max(smoothstep(.040, .008, v), smoothstep(.020, .004, w)*.6); la *= smoothstep(1.2, 3., d); c = mix(c, vec3(.95,.30,.05), la); br = vec3(1.,.27,.04)*la*(.55 + .85*uNoche)*(.88 + .12*sin(uTiempo*.8 + P.x*.4));
  } else if (T < 5.5) { // los campos del cielo: franjas de flores
    float v = (P.x*.10 + P.y*.42 + P.z*.10) + (hg - .5)*.8, i = floor(v), f = fract(v), k = mod(i, 4.); c = k < .5 ? vec3(.44,.30,.72) : k < 1.5 ? vec3(.88,.46,.64) : k < 2.5 ? vec3(.62,.50,.86) : vec3(.96,.72,.62); c = mix(vec3(.24,.42,.20), c, smoothstep(.04, .14, f)*smoothstep(.97, .87, f)); c *= .84 + .32*hf;
  } else if (T < 6.5) { // la nieve
    c = mix(vec3(.62,.75,.90), vec3(.97,.985,1.), smoothstep(.25, .75, hn*.5 + N.y*.5)); c *= .95 + .08*hf;
  } else if (T < 7.5) { // la noche de luz
    c = mix(vec3(.030,.040,.150), vec3(.110,.090,.310), hg + (hn - .5)*.6); vec2 w = vec2(P.x + P.z*.4, P.y + P.z*.5)*.62, i = floor(w), f = fract(w); vec2 r = azar2(i); float e = smoothstep(.16, .03, length(f - .2 - r*.6))*step(.52, azar1(i + 3.1)); br = vec3(.85,.92,1.)*e*(.55 + .45*sin(uTiempo*(.6 + r.x) + r.y*30.))*(.6 + .8*uNoche); c += vec3(.5,.55,.7)*e;
  } else c = esmeralda(P, N);
  // La costura: un surco, el hilo de luz y sus puntadas, que lo cruzan.
  float an = .34, sur = smoothstep(1.5, .1, d), hi = smoothstep(an + .10, an - .10, d), pu = smoothstep(.36, .24, abs(fract(largo/2.5) - .5))*smoothstep(1.55, 1.35, d);
  c *= 1. - .40*sur*(1. - hi); s.hilo = mismo ? 0. : max(hi*.9, pu); s.c = c; s.luz = mismo ? 0. : smoothstep(4.5, .2, d); s.brasa = br*(1. - s.hilo); s.borde = G/lg*smoothstep(1.9, .3, d)*(mismo ? 0. : 1.); s.tipo = T; return s; }
const vec3 HILO = vec3(.22, 1., .56);
/** Hasta dónde llega el ruedo: 1 adentro. La misma orilla de remiendo-a.js. */
float ruedo(vec3 P){ vec2 e = P.xz - vec2(27., -5.); float a = atan(e.x, e.y), r = length(e); const float A[13] = float[13](-3.15, -2., -1.57, -1.05, -.7, -.3, 0., .3, .62, 1.05, 1.57, 2., 3.15); const float O[13] = float[13](52., 56., 60., 66., 76., 80., 77., 73., 68., 64., 60., 56., 52.); float o = 52.; for (int i = 0; i < 12; i++) if (a >= A[i] && a <= A[i + 1]) o = mix(O[i], O[i + 1], (a - A[i])/(A[i + 1] - A[i])); return (o + sin(a*11. + 1.)*1.8) - r; }
`;
