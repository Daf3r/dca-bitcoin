// (830) La piel de la tortuga: su material (escamas, pliegues, luz de día y de noche, y lo que se mueve) y las herramientas con que se arma su cuerpo.
// Cada punto lleva en `piel` por dónde queda en su propia piel (x, y: metros a lo largo y a lo ancho), si ahí hay escamas (z: 1, sí; 0, liso: ojos, boca, pico y panza)
// y qué tanto obedece al que respira o saluda (w: respira.js). Así las escamas siguen al cuerpo por todos lados y nunca pasan por encima de un ojo.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { PINTA_OJO } from './mirada.js';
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
/** Su piel. `escama`, cuánto mide una, en metros; `ojos`, dónde están (respira.js). El carey lleva -1 en `cuero.z`: va pulido y brilla; un escudo de la piel, -0.75. De día, un borde claro; de noche, la luna por un lado y el pueblo por abajo. */
export const pielDeTortuga = (ojos, escama = 1.6) => { const m = mueve(ojos); return mate({}, {
  cabezaV: `attribute vec4 cuero; attribute float cierra; varying vec3 vPiel, vSuyo; ${m.cabeza}`, vertice: `vPiel = cuero.xyz; vSuyo = position; ${m.vertice}`,
  cabeza: `varying vec3 vPiel, vSuyo; uniform vec3 uLuz, uLuzDe; uniform float uReloj;\n${RUIDO}\nconst vec3 CAMINO[${FAROLES.length}] = vec3[${FAROLES.length}](${FAROLES.map((q) => `vec3(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')});\nfloat rampa(float a, float b, float x){ float u = clamp((x - a)/(b - a), 0., 1.); return 6.*u*(1. - u)/(b - a); }\nvec3 celda(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + (azar2(i + g) - .5)*.62; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(a, b - a, azar1(id)); }`,
  // De lo que sobresale la piel salen las luces y las sombras de cada escama (`normal`, abajo). `relieve`, lo menudo, en metros. `cuesta`, lo de filo marcado: su pendiente se saca punto por punto. Restando un punto y el de al lado,
  // que el aparato calcula de cuatro en cuatro, un surco de dos o tres puntos de ancho salía como costura a dientes.
  color: `vec2 q = vPiel.xy/${escama.toFixed(2)}; vec3 ce = celda(q), base = diffuseColor.rgb; float relieve = 0.; vec2 cuesta = vec2(0.); float brilla = 0., propia = 0., hay = smoothstep(.35, .75, vPiel.z)*step(vPiel.z, 2.5), chica = clamp(vPiel.z - 1., 0., 1.)*step(vPiel.z, 2.5), fina = (fwidth(q.x) + fwidth(q.y))*(1. + 1.3*chica), cara = smoothstep(33., 36.5, vMundo.z)*step(-1., vMundo.x)*step(vMundo.x, 18.);
    if (chica > .01) ce = mix(ce, celda(q*2.3 + 3.1), chica);
    float orilla = fwidth(ce.y), cerca = smoothstep(1., .35, fina), dentro = smoothstep(.03 - orilla*.5, .26 + orilla*1.2, ce.y), junta = smoothstep(.11 + fina*.5 + orilla*.8, .02 - orilla*.8, ce.y)*(1. - smoothstep(.5, 1.1, fina))*smoothstep(.34, .12, orilla), mancha = ruido(vPiel.xy*.31 + 3.), poro = (ruido(vSuyo.xy*vec2(4.6, 5.2) + vSuyo.z*3.7) + ruido(vSuyo.zy*vec2(5.4, 4.4) - vSuyo.x*4.1))*.5 - .5;
    // Cada escama con su tono, clara al medio y más honda en la orilla; la piel de entre escama y escama, pálida.
    base *= mix(1., .80 + .36*ce.z, hay*.8); base *= 1. + (.20*smoothstep(.42, .05, ce.x) - .20*(1. - dentro))*hay; base = mix(base, mix(base, vec3(.55,.68,.82), .52), junta*hay*.85); base *= .92 + .15*mancha + .10*poro*cerca;
    relieve = (.020*poro*smoothstep(.5, .12, fina));
    { float am = hay*(1. - .45*chica)*cerca*smoothstep(.15, .055, orilla);
      am *= smoothstep(3.2, 1.6, length(fwidth(vPiel.xy))/max(length(fwidth(vMundo)), 1e-5)); // en los pliegues de la ceja la piel va apretada: ahí la escama es solo color
      cuesta = am*(.085*(1. - .3*chica)*rampa(.03, .26, ce.y)*vec2(dFdx(ce.y), dFdy(ce.y)) + (.153*cos(ce.x*34.)*dentro*(1. - chica)*smoothstep(.10, .04, fwidth(ce.x)) - .035*rampa(.05, .55, ce.x))*vec2(dFdx(ce.x), dFdy(ce.x))); }
    // (869) Dentro de cada escama, los granitos de la piel; en la cara, apenas. Se cuentan sobre su propia piel, y así van con el cuerpo.
    if (hay > .01) {
      vec3 gS; vec2 tS = grano(vec3(vPiel.xy, 0.), vec3(0., 0., 1.), CAPA_ESCAMA, 0., gS); float am = hay*(1. - .55*cara)*(1. - .5*junta); base *= 1. + uTrama.x*tS.x*am*1.1;
      cuesta += uTrama.y*2.*am*vec2(dot(gS.xy, dFdx(vPiel.xy)), dot(gS.xy, dFdy(vPiel.xy)));
      // Verdín en lomo de las aletas y del cuello, y arena donde toca la playa. La cara, limpia.
      float ver = smoothstep(.56, .74, fbm(vPiel.xy*.19 + 9.)*1.25)*smoothstep(.15, .8, nm.y)*(1. - cara); base = mix(base, mix(vec3(.045,.125,.085), vec3(.11,.24,.12), poro + .5), ver*.55*hay);
      float are = smoothstep(2.6, .3, vMundo.y + 1.5*ruido(vMundo.xz*.9 + vMundo.y*.4) - .5)*step(14., vMundo.z); base = mix(base, vec3(.60,.42,.21), are*(.34 + .42*(1. - dentro))*hay);
    }
    // El carey, placa por placa: anillos de crecimiento con su surco, vetas de miel sueltas que salen hacia el borde, el filo gastado y musgo en las juntas. En el filo (-2), los anillos siguen la orilla del pétalo.
    if (vPiel.z < -.5) {
      float id = floor(vPiel.x/10. + .5), miel = vPiel.z > -.9 ? 0. : 1.; vec2 e = vec2(vPiel.x - id*10., vPiel.y); bool ala = vPiel.z < -1.5; float k = ala ? e.y : length(e); vec2 di = ala ? vec2(e.x*1.6, .3) : e/max(k, .02);
      float on = k*7.5 + (ruido(di*2.1 + id*3.1) - .5)*.7, an = fract(on), paso1 = fwidth(on), ancho = max(.13, 2.2*paso1), ve2 = smoothstep(.45, .16, paso1), surco = smoothstep(0., ancho, an)*smoothstep(1., 1. - ancho, an), den = smoothstep(.10, .24, k);
      base *= mix(1., mix(.92, 1., miel)*(mix(.84, .70, miel) + mix(.24, .36, miel)*surco)*(.90 + .20*azar1(vec2(floor(on), id))), ve2*den); relieve = .014*(ruido(e*26. + id) - .5)*smoothstep(.12, .03, fina);
      cuesta = .040*mix(.6, 1., miel)*den*smoothstep(.24, .07, paso1)*(rampa(0., ancho, an) - rampa(1. - ancho, 1., an))*vec2(dFdx(on), dFdy(on));
      // Rayones: lo que ha rozado en tantos años. Van sueltos, cada placa con su rumbo.
      float gi = id*2.4; vec2 ra = vec2(e.x*cos(gi) - e.y*sin(gi), e.x*sin(gi) + e.y*cos(gi)); float rz = smoothstep(.80, .93, ruido(vec2(ra.x*2.1 + id*5., ra.y*30.)))*smoothstep(.52, .70, ruido(ra*3.1 + id*1.3))*smoothstep(.20, .06, fina); base = mix(base, base*1.5 + vec3(.045,.05,.045), rz*.8); relieve -= .012*rz*smoothstep(.10, .03, fina);
      float ve = ruido(di*4.6 + id*7.3 + k*.7)*.62 + ruido(e*8. + id*1.7)*.38; ve = smoothstep(.55, .78, ve)*smoothstep(.16, .5, k)*smoothstep(1., .72, k)*(ala ? .5 : 1.);
      base = mix(base, mix(base*1.55 + .02, vec3(.58, .38, .14), miel), ve*.40);
      // (869) Las llamas del carey salen del centro de la placa hacia la orilla.
      { vec3 gC; vec2 dx = dFdx(e)*2.4, dy = dFdy(e)*2.4; vec2 tC = granoDe(vec3(ala ? e.x*2.4 : atan(e.y, e.x)*1.14592 + id*.7, k*2.4 + id*1.3, 0.), vec3(dx, 0.), vec3(dy, 0.), vec3(0., 0., 1.), CAPA_CAREY, 0., gC);
        float ll = uTrama.x*den*smoothstep(1., .86, k); base = mix(base, mix(base*1.9 + .03, vec3(.66, .40, .11), miel), clamp(tC.x*1.5, 0., .7)*ll); base *= 1. + .5*min(tC.x, 0.)*ll; }
      float g = ruido(vMundo.xz*1.1 + vMundo.y*.8), ga = smoothstep(.86, .97, k + (g - .5)*.13); base = mix(base, mix(base*1.5 + .05, vec3(.60, .50, .30), miel), ga*.62);
      float mu = smoothstep(.84, .98, k + (g - .5)*.12)*(ala ? .55 : 1.)*smoothstep(.52, .66, ruido(vMundo.xz*.29 + 5.)); base = mix(base, mix(vec3(.05,.13,.05), vec3(.15,.25,.08), g), mu*.8);
    }
    diffuseColor.rgb = base; cuesta *= 1. + .35*uTrama.y;
    ${PINTA_OJO}`,
  // El relieve inclina la luz: cuánto cambia la altura de un punto al de al lado de la pantalla, llevado a la superficie.
  normal: `{ vec3 dx = dFdx(vMundo), dy = dFdy(vMundo), r1 = cross(dy, nm), r2 = cross(nm, dx); float de = dot(dx, r1); vec2 su = cuesta + vec2(dFdx(relieve), dFdy(relieve)); vec3 gr = sign(de)*(su.x*r1 + su.y*r2); float L = length(gr)/max(abs(de), 1e-7); nm = normalize(nm - L/(1. + .85*L)*normalize(gr + 1e-12)); }`,
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6); vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.47,.49,.55)*(1. - uNoche)); outgoingLight += diffuseColor.rgb*vec3(.26,.28,.32)*borde*(.4 + .6*max(nw.y*.5 + .5, 0.))*(1. - uNoche); outgoingLight += diffuseColor.rgb*vec3(.34,.24,.12)*max(-nw.y, 0.)*(1. - uNoche); // lo que devuelve la arena
    // De noche la baña la luna, por la derecha, y la calientan los faroles del camino que lleva encima y el pueblo, por abajo a la izquierda. Lo demás, en sombra como todo.
    if (uNoche > .01) { float lu = smoothstep(.0, 1., dot(nw, normalize(vec3(.80, .52, .30)))), ba = smoothstep(.0, 1., dot(nw, normalize(vec3(-.55, -.30, .75))))*smoothstep(26., 6., vMundo.y)*smoothstep(14., -26., vMundo.x), ca = 0.;
      for (int i = 0; i < ${FAROLES.length}; i++) { vec3 l = CAMINO[i] - vMundo; float a = max(0., 1. - length(l)/8.5); ca += a*a*(.45 + .55*max(dot(nw, normalize(l)), 0.)); }
      outgoingLight = mix(outgoingLight, mix(vec3(dot(outgoingLight, vec3(.30, .52, .18))), outgoingLight, .70)*.56 + diffuseColor.rgb*(vec3(.016,.026,.052) + lu*vec3(.085,.128,.215) + (ba*.34 + min(ca, 1.2)*1.5*uFaroles)*vec3(1.,.50,.19)) + diffuseColor.rgb*vec3(.20,.32,.60)*borde*lu, uNoche); }
    outgoingLight += diffuseColor.rgb*propia*uNoche*.45; // los ojos, de noche
    outgoingLight = mix(outgoingLight, vec3(1., .985, .95)*mix(1.05, .62, uNoche), brilla);
    if (vPiel.z < -.5) { vec3 vi = normalize(vViewPosition), re = reflect(-vi, normal); outgoingLight += uNiebla*pow(1. - max(dot(normal, vi), 0.), 3.)*.30 + uLuz*pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 26.)*.22; }`,
}); };
