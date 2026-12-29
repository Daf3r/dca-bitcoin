// (802) El aire de un recuerdo en el valle: la nube que tapa la pantalla mientras cambia el día, y las letras de la fecha. Cada mapa trae los suyos (reino/, remiendo/).
/** Lo que se ve al atravesar la nube. Entran `q` (de −1 a 1 a lo alto), `cerca` (0 en medio, 1 en la orilla) y `uT`; salen el color `c` y lo espeso, `d`, de 0 a 1. Aquí, la neblina dorada de la tarde con sus luciérnagas. */
export const NUBE = /* glsl */ `
  float w = 0.; d = 0.;
  for (int i = 0; i < 3; i++) { float f = fract(uT*.13 + float(i)/3.), k = smoothstep(0., .3, f)*smoothstep(1., .62, f), z = mix(2.4, .5, f); d += k*fbm(q*z + float(i)*7.3 + vec2(uT*.03, 0.)); w += k; }
  d = d/max(w, .001)*1.12;
  c = mix(vec3(.86, .60, .40), vec3(1., .89, .68), smoothstep(.18, .72, d + q.y*.16));
  c = mix(c, vec3(.60, .48, .60), smoothstep(.1, -1.1, q.y)*.42);
  for (int i = 0; i < 2; i++) { vec2 g = q*(3.4 + float(i)*2.2) + vec2(float(i)*3.1, -uT*(.16 + .07*float(i))), n = floor(g), r = azar2(n + 3.7*float(i)); vec2 e = fract(g) - .5 - .34*vec2(sin(uT*1.1 + r.x*6.3), cos(uT*.9 + r.y*6.3));
    c += vec3(1., .82, .34)*(.0045/(dot(e, e) + .0035))*max(.35 + .65*sin(uT*(1.6 + r.y*2.) + r.x*6.3), 0.)*step(.52, r.x)*.55; }`;
/** Las letras: crema, con el resplandor de quien las escribe. `chispa`: el color de las luciérnagas; `de`: de dónde salen, en alturas de letra alrededor de su sitio. */
export const LETRAS = {
  fuente: 'Bricolage', peso: 800, relleno: ['#fffaf0', '#ffe9bf'], filo: '#5b2f22', sombra: 'rgba(52, 24, 38, .62)', halo: 'rgba(255, 188, 92, .55)', chispa: [1, 0.86, 0.42], vuela: [0.2, -5.4], junta: 1, costura: false,
};
