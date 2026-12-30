// (830) La piel de la tortuga: su material (escamas, pliegues, luz de día y de noche, y lo que se mueve) y las herramientas con que se arma su cuerpo.
// Cada punto lleva en `piel` por dónde queda en su propia piel (x, y: metros a lo largo y a lo ancho), si ahí hay escamas (z: 1, sí; 0, liso: ojos, boca, pico y panza)
// y qué tanto obedece al que respira o saluda (w: respira.js). Así las escamas siguen al cuerpo por todos lados y nunca pasan por encima de un ojo.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { pintaOjo } from './mirada.js';
import { mueve } from './respira.js';
import { enLargo } from './terreno.js';

export const ARO = Math.PI * 2;
/** Una malla de filas por columnas, con su color por punto: `f(i, j)`, columna y fila, → [x, y, z, color]. */
export const manta = (filas, cols, f) => {
  const p = [], ix = [], col = [], c = new T.Color();
  for (let i = 0; i <= cols; i++) for (let j = 0; j < filas; j++) { const [x, y, z, k] = f(i, j); p.push(x, y, z); c.set(k).toArray(col, col.length); if (i < cols && j < filas - 1) { const b = i * filas + j; ix.push(b, b + filas, b + 1, b + 1, b + filas, b + filas + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); g.userData.malla = [filas, cols]; return [g, new Float32Array(col)];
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
/** Su piel. `escama`, cuánto mide una, en metros; `ojos`, dónde están (respira.js); `B`, su boca (boca.js). El carey lleva -1 en `cuero.z`: va pulido y brilla; un escudo de la piel, -0.75. De día, un borde claro; de noche, la luna por un lado y el pueblo por abajo. */
export const pielDeTortuga = (ojos, B, escama = 1.6) => { const m = mueve(ojos, B); return mate({}, {
  cabezaV: `attribute vec4 cuero; attribute float cierra; varying vec3 vPiel, vSuyo; ${m.cabeza}`, vertice: `vPiel = cuero.xyz; vSuyo = position; ${m.vertice}`,
  cabeza: `varying vec3 vPiel, vSuyo; uniform vec4 uCara; uniform vec3 uLuz, uLuzDe; uniform float uReloj;\n${B.cabeza}\n${RUIDO}\nconst vec3 CAMINO[${FAROLES.length}] = vec3[${FAROLES.length}](${FAROLES.map((q) => `vec3(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')});\nfloat rampa(float a, float b, float x){ float u = clamp((x - a)/(b - a), 0., 1.); return 6.*u*(1. - u)/(b - a); }\nvec3 celda(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + (azar2(i + g) - .5)*.62; float d = length(g + o - f); if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d; } return vec3(a, b - a, azar1(id)); }`,
  // De lo que sobresale la piel salen las luces y las sombras de cada escama (`normal`, abajo). `relieve`, lo menudo, en metros. `cuesta`, lo de filo marcado: su pendiente se saca punto por punto. Restando un punto y el de al lado,
  // que el aparato calcula de cuatro en cuatro, un surco de dos o tres puntos de ancho salía como costura a dientes.
  color: `vec2 q = vPiel.xy/${escama.toFixed(2)}; vec3 ce = celda(q), base = diffuseColor.rgb; float relieve = 0.; vec2 cuesta = vec2(0.); float brilla = 0., propia = 0., hay = smoothstep(.35, .75, vPiel.z)*step(vPiel.z, 2.5), chica = clamp(vPiel.z - 1., 0., 1.)*step(vPiel.z, 2.5), fina = (fwidth(q.x) + fwidth(q.y))*(1. + 1.3*chica), cara = smoothstep(33., 36.5, vMundo.z)*step(-1., vMundo.x)*step(vMundo.x, 18.);
    // (844) En el canto de una aleta la piel va estirada y las escamas salían a rayas: ahí sigue la piel sin escamas.
    { vec2 ax = dFdx(vPiel.xy), ay = dFdy(vPiel.xy); hay *= smoothstep(.30, .72, abs(ax.x*ay.y - ax.y*ay.x)/max(length(cross(dFdx(vMundo), dFdy(vMundo))), 1e-7)); }
    if (chica > .01) ce = mix(ce, celda(q*2.3 + 3.1), chica);
    float orilla = fwidth(ce.y), cerca = smoothstep(1., .35, fina), dentro = smoothstep(.03 - orilla*.5, .26 + orilla*1.2, ce.y), junta = smoothstep(.11 + fina*.5 + orilla*.8, .02 - orilla*.8, ce.y)*(1. - smoothstep(.5, 1.1, fina))*smoothstep(.34, .12, orilla), mancha = mix(ruido(vPiel.xy*.31 + 3.), ruido(vSuyo.xy*.21 + vSuyo.z*.17), cara), poro = (ruido(vSuyo.xy*vec2(4.6, 5.2) + vSuyo.z*3.7) + ruido(vSuyo.zy*vec2(5.4, 4.4) - vSuyo.x*4.1))*.5 - .5;
    // Cada escama con su tono, clara al medio y más honda en la orilla; la piel de entre escama y escama, pálida.
    base *= mix(1., .80 + .36*ce.z, hay*.8); base *= 1. + (.20*smoothstep(.42, .05, ce.x) - .20*(1. - dentro))*hay; base = mix(base, mix(base, vec3(.55,.68,.82), .52), junta*hay*.85); base *= .92 + .15*mancha + .10*poro*cerca;
    relieve = (.020*poro*smoothstep(.5, .12, fina));
    { float am = hay*(1. - .45*chica)*cerca*smoothstep(.15, .055, orilla);
      am *= smoothstep(3.2, 1.6, length(fwidth(vPiel.xy))/max(length(fwidth(vMundo)), 1e-5)); // en los pliegues de la ceja la piel va apretada: ahí la escama es solo color
      cuesta = am*(.085*(1. - .3*chica)*rampa(.03, .26, ce.y)*vec2(dFdx(ce.y), dFdy(ce.y)) + (.153*cos(ce.x*34.)*dentro*(1. - chica)*smoothstep(.10, .04, fwidth(ce.x)) - .035*rampa(.05, .55, ce.x))*vec2(dFdx(ce.x), dFdy(ce.x))); }
    // (869) Dentro de cada escama, los granitos de la piel; en la cara, apenas. Se cuentan sobre su propia piel, y así van con el cuerpo.
    if (hay > .01) {
      vec3 gS; vec2 tS = grano(vec3(vPiel.xy, 0.), vec3(0., 0., 1.), CAPA_ESCAMA, 0., gS); float am = hay*(1. - .25*cara)*(1. - .5*junta); base *= 1. + uTrama.x*tS.x*am*1.1;
      cuesta += uTrama.y*2.*am*vec2(dot(gS.xy, dFdx(vPiel.xy)), dot(gS.xy, dFdy(vPiel.xy)));
      // Verdín en lomo de las aletas y del cuello, y arena donde toca la playa. La cara, limpia.
      float ver = smoothstep(.56, .74, fbm(vPiel.xy*.19 + 9.)*1.25)*smoothstep(.15, .8, nm.y)*(1. - cara); base = mix(base, mix(vec3(.045,.125,.085), vec3(.11,.24,.12), poro + .5), ver*.55*hay);
      float are = smoothstep(2.6, .3, vMundo.y + 1.5*ruido(vMundo.xz*.9 + vMundo.y*.4) - .5)*step(14., vMundo.z); base = mix(base, vec3(.60,.42,.21), are*(.34 + .42*(1. - dentro))*hay);
    }
    // (844) Lo claro y sin escamas —la panza, el cuello por abajo, los bordes de las aletas, el hocico—: poros, granitos y arrugas finas que se cruzan. En la cara, un poco menos.
    if (vPiel.z > -.5 && hay < .95) {
      vec3 gP, gQ; float li = (1. - hay)*step(vPiel.z, 2.6)*(1. - .3*cara)*(vPiel.z < -.2 ? .5 : 1.); vec2 tP = grano(vSuyo, nm, CAPA_ARRUGA, 0., gP), tQ = grano(vSuyo*2.7 + 3., nm, CAPA_ARRUGA, 0., gQ);
      base *= 1. + uTrama.x*li*(tP.x + .55*tQ.x); base = mix(base, base*vec3(1.05,.95,.86), li*.6*smoothstep(.45, .7, ruido(vSuyo.xy*.6 + vSuyo.z*.45)));
      vec3 gT = (gP + gQ*.6)*li*uTrama.y*1.7; cuesta += vec2(dot(gT, dFdx(vSuyo)), dot(gT, dFdy(vSuyo)));
    }
    // Las placas claras del costado: los mismos anillos del carey, tenues, porque ahí el cuerno es más blando y lo lava la marea.
    if (vPiel.z < -.2 && vPiel.z > -.4) {
      float id = floor(vPiel.x/10. + .5); vec2 e = vec2(vPiel.x - id*10., vPiel.y), ab = pow(abs(e) + 1e-4, vec2(3.1)); float k = pow(ab.x + ab.y, 1./3.1);
      float on = pow(k, 1.35)*5.2 + (ruido(e*1.5 + id*3.1) - .5)*.55, an = fract(on), po = fwidth(on), ancho = max(.34, 2.4*po), lej = smoothstep(.45, .14, po)*smoothstep(.16, .34, k), surco = smoothstep(0., ancho, an)*smoothstep(1., 1. - ancho, an), ni = azar1(vec2(floor(on), id)), lava = .30 + .70*smoothstep(.34, .62, ruido(e*1.9 + id*2.3)*.7 + ni*.3);
      base *= mix(vec3(1.), mix(vec3(.90,.84,.74), vec3(1.02), surco)*(.95 + .08*ni), lej*lava); base = mix(base, base*vec3(.88,.72,.50), .6*smoothstep(.80, .97, k + (ruido(e*6. + id) - .5)*.08)); base *= 1. + .10*smoothstep(.55, .1, k);
      cuesta += .030*lej*lava*smoothstep(.26, .08, po)*(rampa(0., ancho, an) - rampa(1. - ancho, 1., an))*vec2(dFdx(on), dFdy(on));
      // Rayitas que salen del centro, apenas.
      vec2 di = e/max(length(e), .02); float mi = length(fwidth(di)), ra = (ruido(di*24. + id + k*1.3) - .5)*smoothstep(.07, .02, mi)*smoothstep(.2, .5, k); base *= 1. + ra*.12; relieve += .006*ra;
    }
    // El carey, escudo por escudo. En el filo (-2), todo sale del rincón de adentro de cada pétalo.
    if (vPiel.z < -.5) {
      float id = floor(vPiel.x/10. + .5), miel = vPiel.z > -.9 ? 0. : 1.; vec2 e = vec2(vPiel.x - id*10., vPiel.y); bool ala = vPiel.z < -1.5; vec2 v = ala ? vec2(e.x*1.9, e.y) : e; float k = ala ? e.y : length(e); vec2 di = v/max(length(v), .02);
      // Los anillos con que fue creciendo: finos, cada uno con su surco.
      float on = k*mix(7.5, 11., miel) + (ruido(di*2.1 + id*3.1) - .5)*mix(.8, .42, miel), an = fract(on), paso1 = fwidth(on), ancho = max(.13, 2.2*paso1), ve2 = smoothstep(.45, .16, paso1), surco = smoothstep(0., ancho, an)*smoothstep(1., 1. - ancho, an), den = smoothstep(.10, .24, k);
      cuesta = .040*mix(.6, .30, miel)*den*smoothstep(.24, .07, paso1)*(rampa(0., ancho, an) - rampa(1. - ancho, 1., an))*vec2(dFdx(on), dFdy(on)); relieve = .014*(ruido(e*26. + id) - .5)*smoothstep(.12, .03, fina);
      float g = ruido(vMundo.xz*1.1 + vMundo.y*.8);
      if (miel > .5) {
        // Los rayos: nacen delgados en el centro, se abren hacia la orilla y cada uno llega hasta donde llega. Ámbar, y dentro del ámbar, miel.
        vec2 tu = vec2(ruido(e*5.3 + id*2.7), ruido(e*5.3 - id*4.1 + 9.)) - .5, tv = vec2(ruido(e*13. + id), ruido(e*13. - id + 5.)) - .5; di = normalize(v + (tu*.085 + tv*.075)*min(k*1.5, 1.)*(ala ? 1.6 : 1.) + 1e-4);
        float mide = length(vec2(fwidth(di.x), fwidth(di.y))), corre = k*mix(.45, 2.5, smoothstep(.34, .84, k)), a1 = ruido(di*3.4 + id*3.7 + vec2(corre, -corre*.6)), a2 = ruido(di*mix(8.2, 5.2, smoothstep(.3, .7, k)) + id*1.9 - vec2(corre*1.5, corre*.9)), a3 = ruido(di*19. + id*5.3 + k*1.1), lar = .62 + .5*ruido(di*5.1 + id*9.);
        a3 = mix(a3, .5, smoothstep(.02, .06, mide)); a2 = mix(a2, .5, smoothstep(.06, .16, mide));
        float hebra = a1*.40 + a2*.36 + mix(a3, .5, smoothstep(.2, .45, k))*.24, filo = mix(.62, 1.25, smoothstep(.008, .045, mide)), abre = mix(.60, .465, smoothstep(.05, .6, k)) + .17*(ruido(e*4.4 + id*3.3) - .5)*smoothstep(.12, .4, k), ray = smoothstep(abre - .035*filo, abre + .022*filo, hebra)*smoothstep(lar + .16, lar - .10, k), claro = smoothstep(abre + .055, abre + .055 + .06*filo, hebra)*smoothstep(lar + .02, lar - .25, k), suyo = azar1(vec2(id, 7.)), rojo = smoothstep(abre - .13, abre - .13 + .11*filo, hebra)*smoothstep(lar + .30, lar, k);
        // Lo oscuro, pardo rojizo y a manchas; el ámbar, encendido; la miel, casi clara. Las manchas se meten en el ámbar y la miel se cuela en lo oscuro, como en una placa de verdad.
        float mo = fbm(e*2.6 + id*1.7)*1.25, gota = smoothstep(.60, .72, mo)*smoothstep(.18, .42, k), cuela = smoothstep(.36, .24, mo)*smoothstep(.2, .5, k)*smoothstep(1., .8, k);
        base = mix(vec3(.150,.042,.020)*(.75 + .6*a3), vec3(.330,.100,.030), clamp(rojo*.8 + cuela*.7, 0., 1.)); base = mix(base, mix(vec3(.66,.270,.050), vec3(.76,.360,.070), suyo)*(.84 + .36*a2), ray*(1. - .72*gota)); base = mix(base, mix(vec3(.96,.62,.20), vec3(1.,.74,.30), suyo), claro*.9*(1. - .55*gota));
        base = mix(base, vec3(.88,.50,.13), .55*smoothstep(.32, .10, k)); { float bo = smoothstep(.115, .095, k + (a2 - .5)*.03); base = mix(base, vec3(.66,.33,.075)*(.78 + .5*ruido(e*46. + id)), bo*.9); relieve += .05*bo*(ruido(e*46. + id) - .3)*smoothstep(.12, .03, fina); } // el centro: el botón con que nació, granulado
        // (844) De cerca, lo que la placa ha vivido: cada anillo con su tono y su surco, rayitas que salen del centro, poros y vetas menudas. Lo claro casi no lleva surco: es más liso, como el cuerno.
        { float pe = length(fwidth(e)), cer = smoothstep(.022, .004, pe), ni = ruido(vec2(floor(on)*7.3 + id, id)), lin = ruido(di*46. + id + k*1.4), li2 = ruido(di*97. - id + k*2.6), po1 = smoothstep(.70, .82, ruido(e*41. + id*3.)), po2 = ruido(e*83. - id);
          base *= mix(1., (.80 + .24*surco)*(.93 + .17*ni), den*ve2); base *= 1. + ((lin - .5)*.40*smoothstep(.05, .012, mide) + (li2 - .5)*.36*smoothstep(.026, .006, mide))*smoothstep(.12, .3, k)*(1. - .35*claro);
          base *= 1. + (.16*(po2 - .5) - .16*po1*smoothstep(.5, .62, ruido(e*3.7 + id)))*cer; relieve += (.016*(lin - .5)*smoothstep(.05, .012, mide) + .007*(po2 - .5))*cer; }
        { float bk = k + (g - .5)*.02 + (ruido(e*9. + id) - .5)*.018, lab = smoothstep(.022, .006, abs(bk - .865)); base = mix(base, base*1.45 + vec3(.07,.035,.01), lab*.55*smoothstep(.03, .008, length(fwidth(e)))); } // el canto, gastado: un filo más claro
        base = mix(base, vec3(.085,.028,.014), .80*smoothstep(.80, .95, k + (g - .5)*.05)); // la orilla, más honda: ahí se junta con el otro
      } else {
        base *= mix(1., .92*(.84 + .24*surco)*(.90 + .20*azar1(vec2(floor(on), id))), ve2*den);
        base = mix(base, base*1.5 + .05, smoothstep(.86, .97, k + (g - .5)*.13)*.62);
      }
      // Rayones: lo que ha rozado en tantos años. Van sueltos, cada placa con su rumbo.
      float gi = id*2.4; vec2 ra = vec2(e.x*cos(gi) - e.y*sin(gi), e.x*sin(gi) + e.y*cos(gi)); float rz = smoothstep(.80, .93, ruido(vec2(ra.x*2.1 + id*5., ra.y*30.)))*smoothstep(.52, .70, ruido(ra*3.1 + id*1.3))*smoothstep(.20, .06, fina)*(1. - miel); base = mix(base, base*1.4 + vec3(.04,.035,.02), rz*.6); relieve -= .012*rz*smoothstep(.10, .03, fina);
      // (869) De cerca, la veta del propio carey.
      { vec3 gC; vec2 dx = dFdx(e)*2.4, dy = dFdy(e)*2.4; vec2 tC = granoDe(vec3(ala ? e.x*2.4 : atan(e.y, e.x)*1.14592 + id*.7, k*2.4 + id*1.3, 0.), vec3(dx, 0.), vec3(dy, 0.), vec3(0., 0., 1.), CAPA_CAREY, 0., gC); base *= 1. + mix(.55, .16, miel)*clamp(tC.x, -.6, .6)*uTrama.x*den; }
      float mu = smoothstep(.88, .99, k + (g - .5)*.12)*(ala ? .4 : 1.)*smoothstep(.56, .70, ruido(vMundo.xz*.29 + 5.)); base = mix(base, mix(vec3(.060,.075,.030), vec3(.17,.18,.07), g), mu*mix(.7, .42, miel));
    }
    ${B.pinta}
    diffuseColor.rgb = base; cuesta *= 1. + .35*uTrama.y;
    ${pintaOjo('uCara.xy')}`,
  // El relieve inclina la luz: cuánto cambia la altura de un punto al de al lado de la pantalla, llevado a la superficie.
  normal: `{ vec3 dx = dFdx(vMundo), dy = dFdy(vMundo), r1 = cross(dy, nm), r2 = cross(nm, dx); float de = dot(dx, r1); vec2 su = cuesta + vec2(dFdx(relieve), dFdy(relieve)); vec3 gr = sign(de)*(su.x*r1 + su.y*r2); float L = length(gr)/max(abs(de), 1e-7); nm = normalize(nm - L/(1. + .85*L)*normalize(gr + 1e-12)); }`,
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6); vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.47,.49,.55)*(1. - uNoche)); outgoingLight += diffuseColor.rgb*vec3(.26,.28,.32)*borde*(.4 + .6*max(nw.y*.5 + .5, 0.))*(1. - uNoche); outgoingLight += diffuseColor.rgb*vec3(.34,.24,.12)*max(-nw.y, 0.)*(1. - uNoche); // lo que devuelve la arena
    // De noche la baña la luna, por la derecha, y la calientan los faroles del camino que lleva encima y el pueblo, por abajo a la izquierda. Lo demás, en sombra como todo.
    if (uNoche > .01) { float lu = smoothstep(.0, 1., dot(nw, normalize(vec3(.80, .52, .30)))), ba = smoothstep(.0, 1., dot(nw, normalize(vec3(-.55, -.30, .75))))*smoothstep(26., 6., vMundo.y)*smoothstep(14., -26., vMundo.x), ca = 0.;
      for (int i = 0; i < ${FAROLES.length}; i++) { vec3 l = CAMINO[i] - vMundo; float a = max(0., 1. - length(l)/8.5); ca += a*a*(.45 + .55*max(dot(nw, normalize(l)), 0.)); }
      outgoingLight = mix(outgoingLight, mix(vec3(dot(outgoingLight, vec3(.30, .52, .18))), outgoingLight, .70)*.56 + diffuseColor.rgb*(vec3(.016,.026,.052) + lu*vec3(.085,.128,.215) + (ba*.34 + min(ca, 1.2)*1.5*uFaroles)*vec3(1.,.50,.19)) + diffuseColor.rgb*vec3(.20,.32,.60)*borde*lu, uNoche); }
    outgoingLight += diffuseColor.rgb*propia*uNoche*.45; // los ojos, de noche
    if (vPiel.z < -.9) outgoingLight += diffuseColor.rgb*vec3(.34,.20,.10)*uNoche*(.45 + .55*smoothstep(8., 26., vMundo.y)); // el carey guarda algo de la tarde: de noche se sigue leyendo
    outgoingLight = mix(outgoingLight, vec3(1., .985, .95)*mix(1.05, .62, uNoche), brilla);
    if (vPiel.z < -.5) { vec3 vi = normalize(vViewPosition), re = reflect(-vi, normal); outgoingLight += uNiebla*pow(1. - max(dot(normal, vi), 0.), 3.)*.30 + uLuz*(pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 26.)*(vPiel.z < -.9 ? .09 : .22) + (vPiel.z < -.9 ? .55 : 0.)*pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 320.));
      // El carey deja pasar algo de luz: por donde es claro, se enciende por dentro, sobre todo de lado y hacia el sol.
      if (vPiel.z < -.9) { float cl = smoothstep(.10, .55, diffuseColor.g); outgoingLight += diffuseColor.rgb*vec3(1., .80, .50)*uLuz*cl*(.10 + .16*smoothstep(-.7, .7, dot(nw, normalize(uLuzDe))) + .22*pow(1. - max(dot(normal, vi), 0.), 2.)); } }`,
}); };
