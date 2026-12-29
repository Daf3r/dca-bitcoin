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
