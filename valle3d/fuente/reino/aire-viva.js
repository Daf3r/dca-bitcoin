// (802) El aire de un recuerdo en el reino: el humo violeta y oro de un conjuro, con estrellitas, y las letras que el mago escribe con su bastón.
export const NUBE = /* glsl */ `
  float a = atan(q.y, q.x), r = length(q), g1 = a + 1.7/(r + .55) - uT*.42; vec2 e = vec2(cos(g1), sin(g1))*r;
  float w = 0.; d = 0.;
  for (int i = 0; i < 3; i++) { float f = fract(uT*.12 + float(i)/3.), k = smoothstep(0., .3, f)*smoothstep(1., .62, f), z = mix(2.3, .5, f); d += k*fbm(e*z + float(i)*5.1); w += k; }
  d = d/max(w, .001)*1.12;
  c = mix(vec3(.24, .13, .42), vec3(.62, .40, .78), smoothstep(.2, .62, d));
  c = mix(c, vec3(1., .80, .52), smoothstep(.50, .86, d)*.85);
  for (int i = 0; i < 2; i++) { vec2 g = e*(3.1 + float(i)*2.3) + vec2(float(i)*4.7, uT*.08), n = floor(g), s = azar2(n + 5.3*float(i)); vec2 p = abs(fract(g) - .5 - .3*(s - .5));
    float t = .5 + .5*sin(uT*(1.5 + s.y*2.4) + s.x*6.3); c += vec3(1., .90, .62)*exp(-(p.x + p.y + p.x*p.y*60.)*13.)*t*t*step(.45, s.x)*1.1; }`;
/** Oro bruñido, con el filo morado; salen de la punta del bastón. */
export const LETRAS = {
  fuente: 'Fraunces', peso: 700, relleno: ['#fff7da', '#ffcf6a'], filo: '#3b1d5c', sombra: 'rgba(36, 14, 66, .66)', halo: 'rgba(206, 150, 255, .5)', chispa: [1, 0.84, 0.46], vuela: [0, 0], junta: 0, costura: false,
};
const arco = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const w = a + ((b - a) * i) / n; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; }), PI2 = Math.PI * 2;
const estrella = (x, y, r) => Array.from({ length: 11 }, (_, i) => { const w = Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.42 : r; return [x + k * Math.cos(w), y + k * Math.sin(w)]; });
/** (804) Aquí las luces dibujan un sombrero de mago, con su estrella. */
export const CIELO = {
  trazos: [arco(0, -0.62, 0.95, 0.24, 2.72, 6.70, 26), [[-0.52, -0.52], [-0.40, -0.12], [-0.24, 0.28], [-0.02, 0.56], [0.22, 0.66], [0.40, 0.56], [0.30, 0.48], [0.20, 0.34], [0.30, 0.0], [0.42, -0.28], [0.52, -0.52]], arco(0, -0.42, 0.48, 0.13, 3.36, 6.06, 12), estrella(-0.62, 0.62, 0.26), estrella(0.72, 0.16, 0.17)],
  guino: null, sitio: [-0.40, 0.42, 0.42], letras: [0.40, 0.62], medio: 0.45, chispa: [1, 0.62, 0.20], puntada: false,
};
/**
 * (808) En el reino el tiempo es un libro: para ir atrás, sus hojas pasan de izquierda a derecha y cada una tapa la pantalla; la última trae aquel día, dentro de su marco. Para volver a hoy, pasan al revés.
 * Entran `vP`, la pantalla de -1 a 1; `uK`, lo tapado; `uAbre`, 1 cuando ya tapó; `uVa`, hacia dónde se va. Salen el color `c` y lo tapado `a`.
 */
export const CUBRE = {
  cabeza: /* glsl */ `
  float raya(float d, float g){ return 1. - smoothstep(g, g + .004, abs(d)); }
  float estrella(vec2 p, float r, float rf){ const vec2 a = vec2(.809017, -.587785), b = vec2(-.809017, -.587785); p.x = abs(p.x); p -= 2.*max(dot(a, p), 0.)*a; p -= 2.*max(dot(b, p), 0.)*b; p.x = abs(p.x); p.y -= r;
    vec2 q = rf*vec2(.587785, .809017) - vec2(0., 1.); float h = clamp(dot(p, q)/dot(q, q), 0., r); return length(p - q*h)*sign(p.y*q.x - p.x*q.y); }
  /** Una hoja escrita, con su marco y su dibujo: \`p\`, desde su centro, con el alto de -1 a 1; \`m\`, su medio ancho. */
  vec3 hoja(vec2 p, float m, float n){
    float f = fbm(p*2.6 + n*7.7), x = (p.x + m)/(2.*m);
    vec3 c = mix(vec3(.93, .83, .64), vec3(1., .955, .84), smoothstep(.22, .72, f)) - .035*ruido(p*95. + n);
    c = mix(c, vec3(.66, .46, .28), .60*smoothstep(.14, 0., x) + .34*smoothstep(.90, 1.02, x) + .34*smoothstep(.84, 1.06, abs(p.y)));
    float b = max(abs(p.x) - m + .17, abs(p.y) - .83), oro = max(raya(b, .010), raya(b + .045, .003));
    vec2 e = abs(p) - vec2(m - .17, .83); oro = max(oro, raya(length(e + .02) - .075, .006)); // las esquinas, con su aro
    c = mix(c, vec3(.72, .47, .13), oro*.85);
    float k = mod(n, 4.), r, t = 0.; vec2 g = p - vec2(0., .44);
    t = raya(length(g) - .275, .005);
    if (k < .5) { t = max(t, smoothstep(.006, 0., max(length(g) - .19, .175 - length(g - vec2(.085, .05))))); }
    else if (k < 1.5) { t = max(t, smoothstep(.006, 0., estrella(g, .20, .46))); }
    else if (k < 2.5) { vec2 h = abs(g - vec2(0., -.05)); r = min(max(h.x - .055, h.y - .12), max(abs(h.x - .115) - .035, abs(g.y + .09) - .08)); r = min(r, max(abs(g.x)*1.5 + g.y - .19, .065 - g.y)); t = max(t, smoothstep(.006, 0., r)); }
    else { r = max(g.y + abs(g.x)*1.15 - .13, -.15 - g.y); r = max(r, -max(g.y + abs(g.x)*1.15 - .10, .045 - g.y - .02*sin(g.x*60.))); t = max(t, smoothstep(.006, 0., r)); }
    float R = p.y*8.5, id = floor(R), onda = .17*sin(p.x*62. + 5.*ruido(vec2(p.x*9., id*5. + n)))*(.45 + ruido(vec2(p.x*13., id*7. + n))), van = step(.30, ruido(vec2(p.x*6. + n*3., id*3.7)));
    t = max(t, (1. - smoothstep(.04, .11, abs(fract(R) - .5 - onda)))*van*step(p.y, .09)*step(-.74, p.y)*step(abs(p.x), m - .34)*.72);
    return mix(c, vec3(.29, .15, .36), t*.86);
  }
  /** Por dónde va su filo en la pantalla. */
  float orilla(float x0, float an, float u){ float th = 1.27*(1. - u*u*(3. - 2.*u)); return (x0 + an*cos(th))*5.5/(5.5 - an*sin(th)); }
  /** Dónde cae este punto en una hoja que va por \`u\` de su vuelta: x, desde el lomo; y; lo que está inclinada; y si está. */
  vec4 vuelta(vec2 s, float x0, float an, float u){
    float e = u*u*(3. - 2.*u), th = 1.27*(1. - e), b = th, X = 0., y = 0., D = 5.5, prof = D, antes = 0.;
    for (int i = 0; i < 5; i++) { antes = X; float co = cos(b), se = sin(b), q = D*co + s.x*se; X = D*(s.x - x0)/(abs(q) < .02 ? .02 : q); prof = D - X*se; b = th + .30*sin(3.14159*e)*pow(clamp(X/an, 0., 1.), 2.); }
    y = s.y*prof/D;
    return vec4(X, y, cos(b), X > 0. && X < an && prof > .25 && abs(y) < 1.07 && u > 0. && abs(X - antes) < .05*an ? 1. : 0.);
  }`,
  cuerpo: /* glsl */ `
  vec2 s = vec2(vP.x*uAs*-uVa, vP.y); float an = 2.*uAs + .13, x0 = -uAs - .065, m = an*.5; const int N = 6;
  if (uAbre < .5) for (int i = 0; i < N; i++) {
    float u = clamp(uK*(1. + .46*float(N - 1)) - .46*float(i), 0., 1.); if (u <= 0.) break;
    vec4 h = vuelta(s, x0, an, u); float filo = orilla(x0, an, u), so = sin(3.14159*u);
    c *= mix(vec3(1.), vec3(.50, .36, .32), .85*so*(1. - smoothstep(0., .8, s.x - filo)));
    a = max(a, .30*so*(1. - smoothstep(0., .5, s.x - filo))*step(filo, s.x));
    if (h.w > .5) { c = hoja(vec2((h.x - m)*-uVa, h.y), m, float(i) + 3.)*(.60 + .40*abs(h.z)) + vec3(.10, .07, .02)*so; a = 1.; }
    // El polvo de oro que suelta el filo.
    vec2 g = vec2(s.x - filo, s.y)*9. + float(i)*3.7, n = floor(g), z = azar2(n + floor(uT*7.)); vec2 p = abs(fract(g) - .3 - .4*z); float o = exp(-(p.x + p.y + p.x*p.y*40.)*9.)*step(.62, z.x)*so*exp(-abs(s.x - filo)*3.6)*1.7;
    c = mix(c, vec3(1., .86, .48), min(o, 1.)); a = max(a, min(o, 1.));
  } else {
    float u = 1. - uK; vec4 h = vuelta(s, x0, an, u); float so = sin(3.14159*u), filo = orilla(x0, an, u);
    c = hoja(vec2((s.x - x0 - m)*-uVa, s.y), m, float(N) + 2.)*mix(vec3(1.), vec3(.50, .36, .32), .8*so*(1. - smoothstep(0., .9, s.x - filo))); a = 1.;
    if (h.w > .5) { // la que trae el otro día: adentro de su orilla, se ve
      float b = max(abs(h.x - m) - m + .05, abs(h.y) - 1.02), orla = smoothstep(-.004, .004, b), oro = raya(b + .02, .008);
      c = mix(vec3(1., .93, .74)*(.75 + .25*h.z), vec3(.80, .55, .18), oro); a = mix(.42*so*so, 1., max(orla, oro)); }
  }`,
};
