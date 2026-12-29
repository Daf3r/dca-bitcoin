// (830) La piel de la tortuga: su material (escamas, pliegues, luz de día y de noche, y lo que se mueve) y las herramientas con que se arma su cuerpo.
// Cada punto lleva en `piel` por dónde queda en su propia piel (x, y: metros a lo largo y a lo ancho), si ahí hay escamas (z: 1, sí; 0, liso: ojos, boca, pico y panza)
// y qué tanto obedece al que respira o saluda (w: respira.js). Así las escamas siguen al cuerpo por todos lados y nunca pasan por encima de un ojo.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { mueve } from './respira.js';
import { enLargo } from './terreno.js';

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

/** Por dónde va el camino encendido encima de ella: cada ocho metros, a la altura de los faroles. */
const FAROLES = Array.from({ length: 13 }, (_, i) => { const { x, y, z } = enLargo(14 + i * 8).p; return [x, y + 1.6, z]; });
/** Su piel. `escama`, cuánto mide una, en metros; `ojos`, dónde están (respira.js). El carey lleva -1 en `piel.z`: va pulido y brilla. De día, un borde claro; de noche, la luna por un lado y el pueblo por abajo. */
export const pielDeTortuga = (ojos, escama = 1.6) => { const m = mueve(ojos); return mate({}, {
  cabezaV: `attribute vec4 piel; attribute float cierra; varying vec3 vPiel; ${m.cabeza}`, vertice: `vPiel = piel.xyz; ${m.vertice}`,
  cabeza: `varying vec3 vPiel; uniform vec3 uLuz, uLuzDe;\n${RUIDO}\nconst vec3 CAMINO[${FAROLES.length}] = vec3[${FAROLES.length}](${FAROLES.map((q) => `vec3(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')});\nvec3 celda(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + (azar2(i + g) - .5)*.62; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(a, b - a, azar1(id)); }`,
  color: `vec2 q = vPiel.xy/${escama.toFixed(2)}; vec3 ce = celda(q); float hay = smoothstep(.35, .75, vPiel.z), fina = fwidth(q.x) + fwidth(q.y);
    float junta = smoothstep(.15 + fina*.5, .05, ce.y)*(1. - smoothstep(.5, 1.1, fina));
    vec3 base = diffuseColor.rgb; base *= mix(1., .90 + .20*ce.z, hay); base *= 1. + .15*smoothstep(.42, .05, ce.x)*hay;
    base = mix(base, mix(base, vec3(.62,.74,.86), .42), junta*hay*.9);
    // El carey, placa por placa: anillos de crecimiento con su surco, vetas de miel sueltas que salen hacia el borde, el filo gastado y musgo en las juntas. En el filo (-2), los anillos siguen la orilla del pétalo.
    if (vPiel.z < -.5) {
      float id = floor(vPiel.x/10. + .5); vec2 e = vec2(vPiel.x - id*10., vPiel.y); bool ala = vPiel.z < -1.5; float k = ala ? e.y : length(e); vec2 di = ala ? vec2(e.x*1.6, .3) : e/max(k, .02);
      float on = k*7.5 + (ruido(di*2.1 + id*3.1) - .5)*.7, an = fract(on), ve2 = smoothstep(.8, .25, fwidth(on)), surco = smoothstep(0., .13, an)*smoothstep(1., .86, an), den = smoothstep(.10, .24, k);
      base *= mix(1., (.70 + .36*surco)*(.90 + .20*azar1(vec2(floor(on), id))), ve2*den);
      float ve = ruido(di*4.6 + id*7.3 + k*.7)*.62 + ruido(e*8. + id*1.7)*.38; ve = smoothstep(.55, .78, ve)*smoothstep(.16, .5, k)*smoothstep(1., .72, k)*(ala ? .5 : 1.);
      base = mix(base, vec3(.58, .38, .14), ve*.40);
      float g = ruido(vMundo.xz*1.1 + vMundo.y*.8), ga = smoothstep(.86, .97, k + (g - .5)*.13); base = mix(base, vec3(.60, .50, .30), ga*.62);
      float mu = smoothstep(.84, .98, k + (g - .5)*.12)*(ala ? .55 : 1.)*smoothstep(.52, .66, ruido(vMundo.xz*.29 + 5.)); base = mix(base, mix(vec3(.05,.13,.05), vec3(.15,.25,.08), g), mu*.8);
    }
    diffuseColor.rgb = base*(.95 + .10*ruido(vPiel.xy*.35 + 3.));`,
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6); vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.47,.49,.55)*(1. - uNoche)); outgoingLight += diffuseColor.rgb*vec3(.26,.28,.32)*borde*(.4 + .6*max(nw.y*.5 + .5, 0.))*(1. - uNoche); outgoingLight += diffuseColor.rgb*vec3(.34,.24,.12)*max(-nw.y, 0.)*(1. - uNoche); // lo que devuelve la arena
    // De noche la baña la luna, por la derecha, y la calientan los faroles del camino que lleva encima y el pueblo, por abajo a la izquierda. Lo demás, en sombra como todo.
    if (uNoche > .01) { float lu = smoothstep(.0, 1., dot(nw, normalize(vec3(.80, .52, .30)))), ba = smoothstep(.0, 1., dot(nw, normalize(vec3(-.55, -.30, .75))))*smoothstep(26., 6., vMundo.y)*smoothstep(14., -26., vMundo.x), ca = 0.;
      for (int i = 0; i < ${FAROLES.length}; i++) { vec3 l = CAMINO[i] - vMundo; float a = max(0., 1. - length(l)/8.5); ca += a*a*(.45 + .55*max(dot(nw, normalize(l)), 0.)); }
      outgoingLight = mix(outgoingLight, mix(vec3(dot(outgoingLight, vec3(.30, .52, .18))), outgoingLight, .70)*.56 + diffuseColor.rgb*(vec3(.016,.026,.052) + lu*vec3(.085,.128,.215) + (ba*.34 + min(ca, 1.2)*1.5*uFaroles)*vec3(1.,.50,.19)) + diffuseColor.rgb*vec3(.20,.32,.60)*borde*lu, uNoche); }
    if (vPiel.z < -.5) { vec3 vi = normalize(vViewPosition), re = reflect(-vi, normal); outgoingLight += uNiebla*pow(1. - max(dot(normal, vi), 0.), 3.)*.30 + uLuz*pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 26.)*.22; }`,
}); };
