// (830) La piel de la tortuga: su material (escamas, pliegues, luz de día y de noche, y lo que se mueve) y las herramientas con que se arma su cuerpo.
// Cada punto lleva en `piel` por dónde queda en su propia piel (x, y: metros a lo largo y a lo ancho), si ahí hay escamas (z: 1, sí; 0, liso: ojos, boca, pico y panza)
// y qué tanto obedece al que respira o saluda (w: respira.js). Así las escamas siguen al cuerpo por todos lados y nunca pasan por encima de un ojo.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { mueve } from './respira.js';

export const ARO = Math.PI * 2;
/** Una malla de filas por columnas, con su color por punto: `f(i, j)`, columna y fila, → [x, y, z, color]. */
export const manta = (filas, cols, f) => {
  const p = [], ix = [], col = [], c = new T.Color();
  for (let i = 0; i <= cols; i++) for (let j = 0; j < filas; j++) { const [x, y, z, k] = f(i, j); p.push(x, y, z); c.set(k).toArray(col, col.length); if (i < cols && j < filas - 1) { const b = i * filas + j; ix.push(b, b + filas, b + 1, b + 1, b + filas, b + filas + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, new Float32Array(col)];
};
/** Las caras, hacia afuera: hacia `N`, o hacia donde diga `N(i)` en cada punto. */
export function alDerecho(g, N) {
  const p = g.attributes.position.array, n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) { const v = typeof N === 'function' ? N(i) : N; if (v) s += n.getX(i) * v.x + n.getY(i) * v.y + n.getZ(i) * v.z; }
  if (s >= 0) return; if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } else for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
  for (let i = 0; i < n.array.length; i++) n.array[i] *= -1;
}
/** Cose la vuelta de una manta cerrada: la primera y la última fila comparten la luz, y no se ve la raya. `filas`, los puntos de cada vuelta. */
export function cose(g, filas) {
  const N = g.attributes.normal;
  for (let a = 0; a < N.count; a += filas) { const b = a + filas - 1, v = [0, 1, 2].map((k) => N.array[a * 3 + k] + N.array[b * 3 + k]), L = Math.hypot(...v) || 1; for (const q of [a, b]) N.setXYZ(q, v[0] / L, v[1] / L, v[2] / L); }
}

/** Su piel. `escama`, cuánto mide una, en metros; `ojos`, dónde están (respira.js). El carey lleva -1 en `piel.z`: va pulido y brilla. De día, un borde claro; de noche, la luna por un lado y el pueblo por abajo. */
export const pielDeTortuga = (ojos, escama = 1.6) => { const m = mueve(ojos); return mate({}, {
  cabezaV: `attribute vec4 piel; attribute float cierra; varying vec3 vPiel; ${m.cabeza}`, vertice: `vPiel = piel.xyz; ${m.vertice}`,
  cabeza: `varying vec3 vPiel; uniform vec3 uLuz, uLuzDe;\n${RUIDO}\nvec3 celda(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + (azar2(i + g) - .5)*.62; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(a, b - a, azar1(id)); }`,
  color: `vec2 q = vPiel.xy/${escama.toFixed(2)}; vec3 ce = celda(q); float hay = smoothstep(.35, .75, vPiel.z), fina = fwidth(q.x) + fwidth(q.y);
    float junta = smoothstep(.15 + fina*.5, .05, ce.y)*(1. - smoothstep(.5, 1.1, fina));
    vec3 base = diffuseColor.rgb; base *= mix(1., .90 + .20*ce.z, hay); base *= 1. + .15*smoothstep(.42, .05, ce.x)*hay;
    base = mix(base, mix(base, vec3(.62,.74,.86), .42), junta*hay*.9); diffuseColor.rgb = base*(.95 + .10*ruido(vPiel.xy*.35 + 3.));`,
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6); vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.47,.49,.55)*(1. - uNoche)); outgoingLight += diffuseColor.rgb*vec3(.26,.28,.32)*borde*(.4 + .6*max(nw.y*.5 + .5, 0.))*(1. - uNoche); outgoingLight += diffuseColor.rgb*vec3(.34,.24,.12)*max(-nw.y, 0.)*(1. - uNoche); // lo que devuelve la arena
    float lu = smoothstep(-.10, .95, dot(nw, normalize(vec3(.80, .52, .30)))), ba = smoothstep(.1, 1., dot(nw, normalize(vec3(-.50, -.40, .70))))*smoothstep(30., 10., vMundo.y);
    outgoingLight = mix(outgoingLight, diffuseColor.rgb*(vec3(.17,.22,.38) + lu*vec3(.46,.62,.98) + ba*vec3(1.05,.52,.18)*.55) + diffuseColor.rgb*vec3(.34,.48,.8)*borde*lu, uNoche*.92);
    if (vPiel.z < -.5) { vec3 vi = normalize(vViewPosition), re = reflect(-vi, normal); outgoingLight += uNiebla*pow(1. - max(dot(normal, vi), 0.), 3.)*.30 + uLuz*pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 26.)*.22; }`,
}); };
