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
