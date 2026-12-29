// (802) El aire de un recuerdo en el valle: la nube que tapa la pantalla mientras cambia el día, y las letras de la fecha. Cada mapa trae los suyos (reino/, remiendo/).
/** Lo que se ve al atravesar la nube. Entran `q` (de −1 a 1 a lo alto), `cerca` (0 en medio, 1 en la orilla) y `uT`; salen el color `c` y lo espeso, `d`, de 0 a 1. Aquí, la neblina dorada de la tarde con sus luciérnagas. */
export const NUBE = /* glsl */ `
  float w = 0.; d = 0.;
  for (int i = 0; i < 3; i++) { float f = fract(uT*.13 + float(i)/3.), k = smoothstep(0., .3, f)*smoothstep(1., .62, f), z = mix(2.4, .5, f); d += k*fbm(q*z + float(i)*7.3 + vec2(uT*.03, 0.)); w += k; }
  d = d/max(w, .001)*1.12;
  c = mix(vec3(.86, .60, .40), vec3(1., .89, .68), smoothstep(.18, .72, d + q.y*.16));
  c = mix(c, vec3(.60, .48, .60), smoothstep(.1, -1.1, q.y)*.42);
  for (int i = 0; i < 2; i++) { vec2 g = q*(3.4 + float(i)*2.2) + vec2(float(i)*3.1, -uT*(.16 + .07*float(i))), n = floor(g), r = azar2(n + 3.7*float(i)); vec2 e = fract(g) - .5 - .24*vec2(sin(uT*1.1 + r.x*6.3), cos(uT*.9 + r.y*6.3));
    float cabe = max(1. - dot(e, e)*15., 0.); // su resplandor se acaba antes del borde de su celda: si no, se le ve el cuadro
    c += vec3(1., .82, .34)*(.0045/(dot(e, e) + .0035))*cabe*cabe*max(.35 + .65*sin(uT*(1.6 + r.y*2.) + r.x*6.3), 0.)*step(.52, r.x)*.55; }`;
/** Las letras: crema, con el resplandor de quien las escribe. `chispa`: el color de las luciérnagas; `de`: de dónde salen, en alturas de letra alrededor de su sitio. */
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#fffaf0', '#ffe9bf'], filo: '#5b2f22', sombra: 'rgba(52, 24, 38, .62)', halo: 'rgba(255, 188, 92, .55)', chispa: [1, 0.86, 0.42], vuela: [0.2, -5.4], junta: 1, costura: false,
};
const arco = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const w = a + ((b - a) * i) / n; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; }), PI2 = Math.PI * 2;
/** (804) Lo que dibujan las luces de los faroles: `trazos`, de -1 a 1; `sitio`, su centro y su medio alto en la pantalla; `letras` y `medio`, dónde va lo que se lee. Aquí, un osito que guiña. */
export const CIELO = {
  trazos: [arco(0, -0.12, 0.76, 0.70, 0.98, 2.16, 9), arco(-0.60, 0.56, 0.30, 0.30, -0.05, 3.90, 14), arco(0, -0.12, 0.76, 0.70, 2.52, 6.90, 34), arco(0.60, 0.56, 0.30, 0.30, -0.76, 3.19, 14), arco(0, -0.34, 0.33, 0.24, 0, PI2, 18), [[-0.10, -0.24], [0.10, -0.24], [0, -0.36], [-0.10, -0.24]], arco(-0.31, 0.10, 0.075, 0.10, 0, PI2, 8), arco(0.31, 0.10, 0.075, 0.10, 0, PI2, 8)],
  /** El ojo que guiña (centro y tamaño), y los trazos que van sin línea. */
  guino: [0.31, 0.10, 0.10], solas: [6, 7], sitio: [-0.36, 0.36, 0.50], letras: [0.46, 0.58], medio: 0.45, chispa: [1, 0.60, 0.15], puntada: false,
};
/** (808) Con qué se tapa la pantalla, si no es con la nube. */
export const CUBRE = null;
