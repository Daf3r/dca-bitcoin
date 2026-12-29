// (802) El aire de un recuerdo en el mundo remendado: se pasa por dentro del relleno, copos de algodón apretados, con algún hilo que los cruza. Las letras son de fieltro, cosidas a mano.
export const NUBE = /* glsl */ `
  float w = 0., luz = 0.; d = 0.;
  for (int i = 0; i < 3; i++) {
    float f = fract(uT*.11 + float(i)/3.), k = smoothstep(0., .3, f)*smoothstep(1., .64, f), z = mix(3.4, .8, f); vec2 g = q*z + float(i)*9.7 + .16*vec2(ruido(q*z*5.), ruido(q*z*5. + 9.)), n = floor(g), m = fract(g); float h = 9.; vec2 hacia = vec2(0.);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 b = vec2(x, y), o = b + .5 + .42*(azar2(n + b) - .5)*2. - m; float l = dot(o, o); if (l < h) { h = l; hacia = o; } }
    float copo = 1. - smoothstep(.0, .95, h); d += k*(.34 + .66*copo); luz += k*(.55*copo + .30*dot(normalize(vec3(-hacia, .7)), vec3(-.42, .62, .66))); w += k;
  }
  d /= max(w, .001); luz /= max(w, .001);
  c = mix(vec3(.55, .50, .66), vec3(1., .97, .90), smoothstep(.22, .86, luz + .10*fbm(q*26.) + .06*q.y));
  float hilo = abs(q.y - .42*sin(q.x*1.7 + uT*.24) - .12*sin(q.x*4.1 - uT*.3)), punto = smoothstep(.42, .5, abs(fract(q.x*3.6 - uT*.12) - .5) + .12);
  c = mix(c, vec3(.13, .62, .46)*(.8 + .3*sin(q.x*140.)), smoothstep(.016, .011, hilo)*punto);`;
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#1f5c49', '#17463a'], filo: '#fff6e2', sombra: 'rgba(28, 22, 48, .6)', halo: 'rgba(28, 22, 48, .35)', chispa: [0.42, 1, 0.76], vuela: [-1.2, 0.2], junta: 0, costura: true, tela: ['#fbf0da', '#2b8f6c', '#d8674e', '#4c7fb8'],
};
const corazon = Array.from({ length: 49 }, (_, i) => { const t = Math.PI + (i / 48) * Math.PI * 2, s = Math.sin(t); return [0.92 * s ** 3, 0.06 + (0.92 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 16]; });
/** (804) Aquí las luces cosen un corazón remendado, con su parche. */
export const CIELO = {
  trazos: [corazon, [[0.10, 0.36], [0.62, 0.30], [0.56, -0.14], [0.06, -0.08], [0.10, 0.36]], [[-0.62, 0.26], [-0.42, 0.14]], [[-0.60, 0.04], [-0.36, -0.06]], [[-0.46, -0.16], [-0.24, -0.24]]],
  guino: null, sitio: [-0.44, 0.40, 0.42], letras: [0.36, 0.56], medio: 0.45, chispa: [0.5, 1, 0.8], puntada: true,
};
/**
 * (808) En el mundo remendado el tiempo se cose: dos colchas entran por los lados y una aguja las cierra puntada por puntada, de abajo arriba. Para salir a aquel día se jala el hilo: las puntadas se sueltan y
 * las colchas se abren. Entran y salen las mismas cosas que en el reino.
 */
export const CUBRE = {
  cabeza: /* glsl */ `
  float tramo(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, l = b - a; return length(q - l*clamp(dot(q, l)/dot(l, l), 0., 1.)); }
  /** Una colcha de retazos: cada uno de su tela, pegado con su puntada. */
  vec3 colcha(vec2 p, float n){
    vec2 g = p*1.55 + vec2(n*3.3, .2), id = floor(g), f = fract(g) - .5; vec2 z = azar2(id + n*11.); float k = floor(z.x*5.99), dib = z.y;
    vec3 c = k < 1. ? vec3(.98, .93, .82) : k < 2. ? vec3(.20, .56, .50) : k < 3. ? vec3(.89, .45, .36) : k < 4. ? vec3(.95, .74, .36) : k < 5. ? vec3(.55, .46, .74) : vec3(.36, .58, .76), claro = k < 1. ? vec3(.86, .42, .36) : vec3(1., .95, .86);
    if (dib < .28) c = mix(c, claro, .55*smoothstep(.34, .30, length(fract(f*4.) - .5)));
    else if (dib < .52) c = mix(c, claro, .42*smoothstep(.45, .55, abs(fract((f.x + f.y)*3.2) - .5)*2.));
    else if (dib < .72) c = mix(c, claro, .30*(step(.5, fract(f.x*3.5)) + step(.5, fract(f.y*3.5))));
    float hebra = sin(p.x*300.)*.5 + sin(p.y*300.)*.5, d = .5 - max(abs(f.x), abs(f.y)), bulto = smoothstep(0., .22, d);
    c *= .90 + .05*hebra + .06*ruido(p*60.); c *= .72 + .34*bulto + .07*(f.y - f.x);
    // La puntada que lo pega, un poco adentro de su orilla.
    vec2 a = abs(f); float largo = a.x > a.y ? f.y : f.x, hilo = smoothstep(.011, .006, abs(d - .055))*smoothstep(.20, .28, abs(fract(largo*9.) - .5));
    return mix(c, vec3(1., .97, .88), hilo*.9);
  }`,
  cuerpo: /* glsl */ `
  vec2 s = vec2(q.x*-uVa, q.y); float junta = .10*sin(s.y*1.3 + .4), x = s.x - junta, ancho = uAs + .25, abre, sube; // la costura no es recta: va a mano
  // Al cerrar, la aguja sube y detrás de ella ya no hay hueco; al abrir, el hilo se va de abajo arriba y el hueco lo sigue.
  if (uAbre < .5) { float entra = smoothstep(0., .42, uK); sube = mix(-2.0, 1.46, smoothstep(.12, 1., uK)); abre = mix(ancho*1.25, .50, entra)*smoothstep(-.02, .85, s.y - sube) + (1. - smoothstep(0., .16, uK))*ancho; }
  else { float u = 1. - uK; sube = mix(-1.5, 2.2, smoothstep(0., .62, u)); abre = mix(.46, ancho*1.3, smoothstep(.30, 1., u))*smoothstep(-.02, .75, sube - s.y); }
  float d = abs(x) - abre, borde = 1. - smoothstep(-.004, .004, d); // lo que hay de paño aquí: negativo, hueco
  borde = 1. - borde; vec2 p = vec2(x - sign(x)*abre, s.y);
  c = colcha(p + vec2(sign(x)*.35, 0.), x > 0. ? 1. : 2.); a = borde;
  c *= mix(.60, 1., smoothstep(0., .10, d)); c = mix(c, c*1.25 + .05, smoothstep(.05, .025, abs(d - .045))*.6); // el dobladillo
  if (borde < .5) { c = vec3(.10, .07, .16); a = .55*exp(-max(-d, 0.)*9.)*step(.001, uK); } // su sombra en el valle
  // Las puntadas: cada una cruza de un paño al otro, y donde aún hay hueco se ve el hilo tirante.
  const float CADA = .235; float van = uAbre < .5 ? sube + .30 : 9., desde = uAbre < .5 ? -9. : sube - .34, n0 = floor(s.y/CADA);
  for (int i = -1; i <= 1; i++) for (int j = 0; j < 2; j++) {
    float n = n0 + float(i), y = (n + .5)*CADA; if (y > van || y < desde) continue;
    float jn = .10*sin(y*1.3 + .4), hueco = uAbre < .5 ? .50*smoothstep(-.02, .85, y - sube) : .46*smoothstep(-.02, .75, sube - y), m = .085 + hueco, lado = j < 1 ? 1. : -1.;
    vec2 A = vec2(jn - m, y - .055*lado), B = vec2(jn + m, y + .055*lado); float r = tramo(s, A, B), t = dot(s - A, normalize(B - A));
    if (tramo(s + vec2(-.010, .016), A, B) < .024) { c *= .72; a = max(a, .5); }
    if (r < .019) { c = mix(vec3(.10, .50, .37), vec3(.55, 1., .80), .5 + .5*(1. - r/.019))*(.84 + .16*sin(t*170.)); a = 1.; }
  }
  if (uAbre < .5 && uK > .02 && uK < .995) { // la aguja, con su ojo y su hebra
    float w = sube*6.6, y = sube + .36 + .06*cos(w*2.), giro = .78*cos(w), g = .34*sin(w); vec2 o = vec2(.10*sin(y*1.3 + .4) + g, y), dir = normalize(vec2(sin(giro)*1.1, 1.)), t = s - o; float l = dot(t, dir), z = dot(t, vec2(dir.y, -dir.x)), gr = .040*smoothstep(.46, .10, l)*smoothstep(-.42, -.36, l) + .001;
    vec2 ojo = o - dir*.33; float hb = tramo(s, ojo, vec2(.10*sin(sube*1.3 + .4) - .06*sign(g), sube + .02));
    if (hb < .014) { c = mix(vec3(.12, .56, .42), vec3(.55, 1., .80), 1. - hb/.014); a = 1.; }
    if (length(vec2(z + .012, l + .016)*vec2(1., .22)) < .042 && abs(l) < .42) { c *= .65; a = max(a, .35); }
    if (abs(z) < gr && abs(l) < .47 && length(vec2(z, (l + .33)*.36)) > .0165) { float b = z/gr; c = mix(vec3(.42, .50, .62), vec3(1.), smoothstep(-.9, .1, b)*(1. - .55*smoothstep(.2, 1., b))); a = 1.; }
  }`,
};
