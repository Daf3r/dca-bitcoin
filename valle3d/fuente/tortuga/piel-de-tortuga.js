// (841, 845) Cómo se pinta y cómo se mueve una tortuga de las de cuerpo-de-tortuga.js. Todo su cuerpo es una sola malla: la cabeza, las cuatro aletas, la colita y los párpados los dobla el sombreador, con lo que diga su `pose`.
// La cría la usa tal cual (cria-piel.js); las cuatro que anidan traen su escama y su caparazón (anidan-especies.js).
import * as T from 'three';
import { UA } from './agua.js';
import { mate, RUIDO } from './materiales.js';
import { pintaOjo } from './mirada.js';
import { AGUA } from './terreno.js';

const N = (v) => (Number.isInteger(+v.toFixed(4)) ? `${+v.toFixed(4)}.` : `${+v.toFixed(4)}`), V3 = (v) => `vec3(${v.map(N).join(',')})`;
/**
 * Lo que obedece su cuerpo. `uCab`: la cabeza, [a un lado, arriba, ladeada, estirada]. `uAla`, de cada aleta de adelante (0, la de su izquierda): [cuánto sube desde el hombro, cuánto más la punta, cuánto va hacia adelante, cuánto más la punta];
 * `uTuerce`, cuánto gira cada una sobre sí misma, y `uTimon`, lo que suben las dos de atrás y lo que se mueve la colita. `uPar`: 1, dormida; `uBoca`: 1, bien abierta; `uMira`, a dónde ve; `uMoja`: 1, parada en el agua, con el pecho recién salido; `uHunde`: 1, nadando por debajo.
 */
export const pose = () => ({ uCab: { value: new T.Vector4() }, uAla: { value: [new T.Vector4(), new T.Vector4()] }, uTuerce: { value: new T.Vector2() }, uTimon: { value: new T.Vector3() }, uPar: { value: 0 }, uMira: { value: new T.Vector2() }, uMoja: { value: 0 }, uBoca: { value: 0 }, uHunde: { value: 0 } });
/** Dobla cada punto según a quién obedece. `E`: lo que da `cuerpoDe`, y `gira`, el punto desde donde vuelve la cabeza. */
const mueve = ({ OJOS, BOCA, ALETAS: { frente: F, timon: G }, gira = [0, 0.55, 3.6] }, muchas = '') => `{
    float w = cuero.w; vec3 n = objectNormal; ${BOCA.baja('w > 1.99 && w < 2.01')}
    if (abs(cierra) > 5.) {
      vec3 C = cierra > 0. ? ${V3(OJOS[1].c)} : ${V3(OJOS[0].c)}, A = cierra > 0. ? ${V3(OJOS[1].eje)} : ${V3(OJOS[0].eje)}, Z = cierra > 0. ? ${V3(OJOS[1].ve)} : ${V3(OJOS[0].ve)}; float g = (abs(cierra) - 10.)*uPar, co = cos(g), se = sin(g); vec3 q = transformed - C;
      q = q*co + cross(A, q)*se + A*dot(A, q)*(1. - co);
      // A media bajada la raya quedaba en diagonal hacia el pico, con cara de enojo: ladeada un poquito, baja pareja.
      float la = -sign(cierra)*.9*uPar*(1. - uPar)*clamp((abs(cierra) - 10.)*.8, 0., 1.), cl = cos(la), sl = sin(la); q = q*cl + cross(Z, q)*sl + Z*dot(Z, q)*(1. - cl); n = n*cl + cross(Z, n)*sl + Z*dot(Z, n)*(1. - cl); float fr = dot(q, Z); transformed = C + q - Z*fr*0.32*uPar*smoothstep(.60, .94, fr/max(length(q), .001)); n = n*co + cross(A, n)*se + A*dot(A, n)*(1. - co);
    }
    // Al cerrarse, el globo se mete y el párpado queda llano: si no, dormida tenía dos pelotas.
    if (cuero.z > 2.5 && cuero.z < 4.5) { vec3 C = cuero.z < 3.5 ? ${V3(OJOS[1].c)} : ${V3(OJOS[0].c)}, Z = cuero.z < 3.5 ? ${V3(OJOS[1].ve)} : ${V3(OJOS[0].ve)}; transformed -= Z*max(dot(transformed - C, Z), 0.)*.42*uPar; }
    if (w > .99 && w < 2.01) {
      float k = w - 1.; vec3 c = ${gira[1] === 0.55 && gira[2] === 3.6 ? 'vec3(0., .55, 3.6)' : V3(gira)}, q = transformed - c; q.z += uCab.w*k;
      gira(q.xy, n.xy, uCab.z*k); gira(q.zy, n.zy, uCab.y*k); gira(q.xz, n.xz, -uCab.x*k); transformed = c + q;
    } else if (w > 2.99 && w < 10.99) {
      bool atras = w > 6.99; float t = fract(w), l = mod(floor(w), 4.) > 2.5 ? 1. : -1.; vec3 h = atras ? ${V3(G.hombro)} : ${V3(F.hombro)}; vec4 a = l > 0. ? uAla[0] : uAla[1]; float tu = l > 0. ? uTuerce.x : uTuerce.y; if (atras) { a = vec4(l > 0. ? uTimon.x : uTimon.y, .25*(l > 0. ? uTimon.x : uTimon.y), 0., 0.); tu = 0.; }
      vec3 q = vec3(transformed.x*l, transformed.yz) - h; n.x *= l; float z0 = (atras ? ${N(-G.atras)} : ${N(-F.atras)})*t*t;
      q.z -= z0; gira(q.zy, n.zy, -tu*t); q.z += z0; gira(q.xz, n.xz, a.z + a.w*t); gira(q.xy, n.xy, a.x + a.y*t);
      transformed = vec3((q.x + h.x)*l, q.yz + h.yz); n.x *= l;
    } else if (w > 10.99) { float t = w - 11.; transformed.x += uTimon.z*t*t; }
    vNormal = normalize(normalMatrix${muchas}*n);
  }`;
const POSE = 'uniform vec4 uCab, uAla[2]; uniform vec2 uTuerce; uniform vec3 uTimon; uniform float uPar;';
const cabezaV = ({ BOCA }, trae = POSE) => `attribute vec4 cuero; attribute float cierra; varying vec3 vPiel, vSuyo; ${trae} uniform float uBoca; ${BOCA.cabezaV}
  void gira(inout vec2 p, inout vec2 n, float a){ float c = cos(a), s = sin(a); mat2 m = mat2(c, s, -s, c); p = m*p; n = m*n; }`;
const cabezaF = ({ BOCA }) => `varying vec3 vPiel, vSuyo; uniform vec3 uLuz, uLuzDe, uAguaBaja, uBrillo; uniform vec2 uMira; uniform float uReloj, uMoja, uBoca; ${BOCA.cabeza}
  ${RUIDO}
  float rampa(float a, float b, float x){ float u = clamp((x - a)/(b - a), 0., 1.); return 6.*u*(1. - u)/(b - a); }
  vec2 deA, deB; // hacia dónde quedan las dos más cercanas: con eso la cuesta de la escama sale exacta, y no a cuadritos
  vec3 celda(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = .5 + (azar2(i + g) - .5)*.62, v = g + o - f; float d = length(v); if (d < a) { b = a; deB = deA; a = d; deA = v/max(d, .001); id = i + g; } else if (d < b) { b = d; deB = v/max(d, .001); } } return vec3(a, b - a, azar1(id)); }`;
/** La piel: escamas suaves; el carey, con sus rayos; el peto, con sus placas; y los ojos de la familia (mirada.js). */
const color = ({ BOCA, pinta }) => `vec3 base = diffuseColor.rgb; float relieve = 0., brilla = 0., propia = 0., esCarey = 0.; vec2 cuesta = vec2(0.); float metro = length(fwidth(vSuyo));
    if (vPiel.z > -.5 && vPiel.z < 2.5) {
      vec2 q = vPiel.xy/${pinta.escama}; vec3 ce = celda(q); float fina = fwidth(q.x) + fwidth(q.y), orilla = fwidth(ce.y), hay = smoothstep(.25, .75, vPiel.z), junta = smoothstep(.13 + fina*.4 + orilla*.7, .02 - orilla*.7, ce.y)*(1. - smoothstep(.5, 1.2, fina)), poro = ruido(vSuyo.xy*9. + vSuyo.z*7.) - .5;
      ${pinta.piel}
      { vec2 cu = .030*rampa(.03, .30, ce.y)*(deA - deB) + .012*rampa(.05, .55, ce.x)*deA; cuesta = hay*smoothstep(.9, .3, fina)*vec2(dot(cu, dFdx(q)), dot(cu, dFdy(q))); } relieve = .006*poro*smoothstep(.05, .015, metro);
      // El pecho: por delante, el cuello lleva las mismas placas del peto, más chicas mientras más arriba. Dos por hilera, y su junta honda.
      if (vPiel.x > 39.5 && vPiel.x < 44.5) {
        float de = min(abs(vPiel.y + 2.356), abs(vPiel.y - 7.069)), fi = vPiel.x*1.45 + .10*sin(de*4.), y = abs(fract(fi) - .5), l = abs(de - .62*step(.5, fract(floor(fi)*.5))), j = min((.5 - y)*.95, l), an = fwidth(j), pe = 1. - smoothstep(.0, .55, vPiel.z);
        base = mix(base, base*(1. + .10*(ruido(vPiel.xy*2.6 + 7.) - .5))*mix(1.05, .95, smoothstep(.05, .4, j)), pe); base = mix(base, vec3(.80,.52,.26), smoothstep(.055 + an, .012, j)*.58*pe); relieve += .02*smoothstep(0., .09, j)*pe*smoothstep(.06, .02, metro);
      }
      if (hay > .01) { vec3 gS; vec2 tS = grano(vec3(vPiel.xy*1.6, 0.), vec3(0., 0., 1.), CAPA_ESCAMA, 0., gS); base *= 1. + uTrama.x*tS.x*hay*.6*(1. - .5*junta); }
    } else if (vPiel.z < -3.5) {
      // El peto: placas anchas de crema, con su junta honda por el medio y al través.
      vec2 e = vec2(vPiel.x, vPiel.y*.62 + .10*sin(vPiel.x*2.)); float tr = abs(fract(e.y) - .5), me = abs(e.x), j = min((.5 - tr)*1.6, me), an = fwidth(j); float ju = smoothstep(.05 + an, .01, j); base *= 1. + .07*(ruido(vPiel.xy*1.7) - .5) + .05*sin(j*26.)*smoothstep(.3, .02, an*9.); base = mix(base, vec3(.80,.52,.26), ju*.62); relieve = .02*smoothstep(0., .09, j)*smoothstep(.06, .02, metro);
    } else if (vPiel.z < -.9 && vPiel.z > -2.5) {
      // El carey de una cría: miel casi crema y todavía blando. Nace en un botón, como el de su mamá, pero apenas se le asoman tres o cuatro rayos anchos por placa.
      esCarey = 1.; float id = floor(vPiel.x/10. + .5); vec2 e = vec2(vPiel.x - id*10., vPiel.y); bool ala = vPiel.z < -1.5; vec2 v = ala ? vec2(e.x, e.y + 1.1) : e; float k = ala ? (e.y + .9)/1.8 : length(e); vec2 di = v/max(length(v), .02);
      ${pinta.carey}
      relieve = ${pinta.mota ?? '.004'}*(ruido(e*30. + id) - .5)*smoothstep(.05, .015, metro);
    }
    if (vPiel.z < -.5 && vPiel.z > -.9) { // las placas de la frente y las del canto de las aletas: blandas, con dos anillos
      vec2 e = vec2(vPiel.x - floor(vPiel.x/10. + .5)*10., vPiel.y); float k = length(e), on = k*3.2 + .3*ruido(e*4.), an = fract(on), pa = fwidth(on); base *= mix(1., .93 + .10*smoothstep(0., .2, an)*smoothstep(1., .8, an), smoothstep(.4, .1, pa)); base *= .94 + .12*ruido(e*6. + vPiel.x); base = mix(base, base*1.22 + .03, smoothstep(.66, .84, k)*smoothstep(1.02, .92, k)*.8); relieve = .004*(ruido(e*20.) - .5)*smoothstep(.05, .015, metro);
    }
    ${BOCA.pinta}
    diffuseColor.rgb = base; ${pintaOjo('uMira')}`;
const NORMAL = '{ vec3 dx = dFdx(vMundo), dy = dFdy(vMundo), r1 = cross(dy, nm), r2 = cross(nm, dx); float de = dot(dx, r1); vec2 su = cuesta*2.2 + vec2(dFdx(relieve), dFdy(relieve)); vec3 gr = sign(de)*(su.x*r1 + su.y*r2); float L = length(gr)/max(abs(de), 1e-7); nm = normalize(nm - L/(1. + .85*L)*normalize(gr + 1e-12)); }';
/** Encima del agua: blandita y mojada. En la línea del agua se oscurece, y por debajo le baila la luz que devuelve el mar. */
const BRILLO = `vec3 vi = normalize(vViewPosition), nw = normalize((vec4(normal, 0.)*viewMatrix).xyz), re = reflect(-vi, normal); float borde = pow(1. - max(dot(normal, vi), 0.), 2.4), dia = 1. - uNoche, h = vMundo.y - ${N(AGUA)};
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.50,.53,.60)*dia); outgoingLight += diffuseColor.rgb*vec3(.30,.33,.38)*borde*dia;
    outgoingLight += diffuseColor.rgb*uAguaBaja*(.35 + .65*dia)*max(-nw.y*.8 + .25, 0.)*smoothstep(3.2, 0., h)*.75;
    { float r0 = abs(ruido(vMundo.xz*.9 + vec2(uReloj*.32, vMundo.y*1.1 - uReloj*.22)) - .5); outgoingLight += diffuseColor.rgb*uBrillo*smoothstep(.10, .0, r0)*smoothstep(.45, -.35, nw.y)*smoothstep(2.6, .1, h)*mix(.42, .10, uNoche); }
    float ola = .18*sin(vMundo.x*1.7 + uReloj*.9), moja = smoothstep(.55 + ola, .05, h), pecho = uMoja*smoothstep(.10, .0, h - 1.75 - ola*1.4 - .5*(ruido(vMundo.xz*1.9) - .5)); outgoingLight *= 1. - .22*moja;
    outgoingLight = mix(outgoingLight, outgoingLight*vec3(.80,.84,.90) + uNiebla*.05, pecho); outgoingLight += uBrillo*pecho*pow(max(1. - abs(dot(normal, vi)), 0.), 3.)*.22;
    outgoingLight += uLuz*(pow(max(dot(re, normalize((viewMatrix*vec4(uLuzDe, 0.)).xyz)), 0.), 46.)*mix(.26, .42, esCarey))*(1. - brilla) + uNiebla*pow(1. - max(dot(normal, vi), 0.), 3.)*mix(.16, .30, esCarey);
    if (uNoche > .01) { float lu = smoothstep(.0, 1., dot(nw, normalize(vec3(.80, .52, .30)))); outgoingLight = mix(outgoingLight, outgoingLight*.62 + diffuseColor.rgb*(vec3(.022,.034,.066) + lu*vec3(.11,.16,.26)) + diffuseColor.rgb*vec3(.22,.34,.60)*borde*lu, uNoche); outgoingLight += esCarey*uNoche*diffuseColor.rgb*vec3(.105,.062,.012); }
    outgoingLight += diffuseColor.rgb*propia*uNoche*.45; outgoingLight = mix(outgoingLight, vec3(1., .985, .95)*mix(1.05, .62, uNoche), brilla);`;
/** Su piel, encima del agua o en la arena. `P`, su pose; `mas`, lo que se le suma al final. */
export const pielDe = (E, P, mas = '') => mate({ uniforms: { ...P, uAguaBaja: UA.uAguaBaja, uBrillo: UA.uBrillo } }, { cabezaV: cabezaV(E), vertice: `vPiel = cuero.xyz; vSuyo = position; ${mueve(E)}`, cabeza: cabezaF(E), color: color(E), normal: NORMAL, brillo: BRILLO + mas });
/** Lo que se ve de ella a través del agua. Lo hundido se corre a su mismo rayo hasta la superficie; de canto, el agua es espejo y no deja ver. */
export const pielBajoElAgua = (E, P) => mate({ uniforms: { ...P, uAguaBaja: UA.uAguaBaja, uBrillo: UA.uBrillo, uAgua: UA.uAgua }, transparent: true, depthWrite: false }, {
  cabezaV: `${cabezaV(E)} varying float vHondo; uniform float uHunde, uReloj;`, vertice: `vPiel = cuero.xyz; vSuyo = position; ${mueve(E)}`,
  verticeFin: `vHondo = ${N(AGUA)} - vMundo.y; if (vHondo > 0.) { vec3 r = vMundo + vec3(0., vHondo*.28, 0.) - cameraPosition; vec3 e = cameraPosition + r*((${N(AGUA)} + .02 - cameraPosition.y)/min(r.y, -.01)); 
    // (844) Nadando por debajo se la ve de lomo, como a través de un vidrio que se mueve: cada punto sube derecho a la superficie y las olas le ondulan la orilla.
    float K = smoothstep(.12, .80, uHunde); if (K > 0.) { vec3 p = vec3(vMundo.x, ${N(AGUA)} + .02, vMundo.z); p.xz += .17*vec2(sin(p.z*1.25 + uReloj*1.5) + .6*sin(p.z*2.9 + p.x - uReloj*2.1), sin(p.x*1.4 - uReloj*1.3) + .6*sin(p.x*2.6 - p.z + uReloj*1.8)); e = mix(e, p, K); }
    // Todo cae en el mismo plano: lo menos hondo gana, y así, hundida (que es cuando escribe su fondo: cria.js), el caparazón tapa el cuello y no se ve el uno a través del otro.
    gl_Position = projectionMatrix*viewMatrix*vec4(e, 1.); gl_Position.z -= (10. - min(vHondo, 9.5))*mix(2e-6, 4e-5, K)*gl_Position.w; }`,
  cabeza: `${cabezaF(E)} varying float vHondo; uniform vec3 uAgua; uniform float uHunde;`, color: `if (vHondo < 0.) discard; ${color(E)}`, normal: NORMAL,
  brillo: `vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz); float r0 = abs(ruido(vMundo.xz*.8 + vec2(uReloj*.30, -uReloj*.22)) - .5), r1 = abs(ruido(vMundo.xz*1.3 - vec2(uReloj*.24, uReloj*.31) + 5.) - .5);
    vec3 mar = mix(uAguaBaja, uAgua, .25), fuera = max(outgoingLight, diffuseColor.rgb*vec3(.50,.53,.60)*(1. - uNoche))*.80, suyo = mix(fuera, diffuseColor.rgb*(uAguaBaja*.85 + .16)*(.60 + .35*max(nw.y, 0.)), smoothstep(.0, 1.3, vHondo)*.8) + smoothstep(.0, .5, vHondo)*uBrillo*(smoothstep(.09, 0., r0) + .6*smoothstep(.07, 0., r1))*max(nw.y, 0.)*mix(.22, .05, uNoche); outgoingLight = mix(suyo, mar, clamp(vHondo*.24, 0., .8));
    // (844) Mientras más hondo, menos color: del carey queda la miel desteñida y de la piel, un azul apenas más oscuro que el mar.
    float K = smoothstep(.10, .85, uHunde), hon = smoothstep(.5, 5.2, vHondo)*K; outgoingLight = mix(outgoingLight, mix(mar*mix(.62, .72, uNoche), mix(suyo, diffuseColor.rgb*mix(vec3(.94,.88,.74), vec3(.20,.24,.34), uNoche), esCarey), .36 + .22*esCarey), hon);
    float mira = max(normalize(cameraPosition - vMundo).y, 0.); diffuseColor.a = mix(exp(-vHondo*.38)*.92*smoothstep(.02, .34, mira), mix(.86, .66, hon), K);`,
});
/** (846) La misma piel para muchas a la vez (arribada.js): lo que en una sola es su pose, aquí lo trae cada una en sus atributos. `suyo` pinta lo de cada una, con su `vUna`. */
export function pielDeMuchas(E, mas = '', suyo = '') {
  const suyas = 'attribute vec4 aCab, aAla0, aAla1, aTimon, aResto; vec4 uCab, uAla[2]; vec2 uTuerce; vec3 uTimon; float uPar; varying vec2 vUna;', P = pose();
  return mate({ uniforms: { uMira: P.uMira, uMoja: P.uMoja, uBoca: P.uBoca, uAguaBaja: UA.uAguaBaja, uBrillo: UA.uBrillo } }, {
    cabezaV: cabezaV(E, suyas), vertice: `vPiel = cuero.xyz; vSuyo = position; uCab = aCab; uAla[0] = aAla0; uAla[1] = aAla1; uTuerce = aResto.xy; uPar = aResto.z; uTimon = aTimon.xyz; vUna = vec2(aTimon.w, aResto.w); ${mueve(E, '*mat3(instanceMatrix)')}`,
    cabeza: `${cabezaF(E)} varying vec2 vUna;`, color: `${color(E)} ${suyo}`, normal: NORMAL, brillo: BRILLO + mas });
}
