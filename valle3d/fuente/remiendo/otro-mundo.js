// (661) El cielo roto: la rasgadura, el mundo que viene por ella y los cinco pedazos que faltan por coser.
import * as T from 'three';
import { roca } from './camino.js';
import { cortina, juntas } from './caidas.js';
import { mate, RUIDO, U } from './materiales.js';
import { HILADO } from './lumbres.js';
import { altura, largos } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

// ── El otro mundo, que viene hacia acá, y los pedazos que faltan por coser. Se cose en camino.js y sale por `nubesPropias`. ──
/** Dónde está y cuánto mide al pie y en la cumbre. A la derecha del rey, encima de la palma, visto de ancho y de pie. */
export const OTRO = { x: 73, y: 63, z: -36, de: 13, a: 26 };
/** Los guardianes: por dónde toca cada uno, sus palmas (las dos del sol, la de los aros y la del metal), cuánto empuja cada quien y sus dos gestos: la onda de una compra y la vuelta de oro de una meta, de 0 a 1. */
export const GUARDA = { uToca: { value: [0, 1, 2].map(() => new T.Vector3(0, -99, 0)) }, uPalma: { value: [0, 1, 2, 3].map(() => new T.Vector3(0, -99, 0)) }, uFuerza: { value: new T.Vector3() }, uGesto: { value: new T.Vector2() } };
export const LARGO_T = largos.at(-1);
/** Lo mismo que hace el sombreador del otro mundo para saber dónde está: su centro, su derecha, su arriba y cuánto mide. */
export const EN_OTRO = /* glsl */ `void otro(out vec3 C, out vec3 r, out vec3 u, out float R, out float vTel, out float vCre){ vTel = smoothstep(1.05, .8, projectionMatrix[1][1]/projectionMatrix[0][0]); C = vec3(${OTRO.x}., ${OTRO.y}., ${OTRO.z}.); vec2 M = vec2(27., -5.), q = cameraPosition.xz - M; float az = atan(q.x, q.y), gi = (az - .6*sin(az) - .2*sin(2.*az))*smoothstep(40., 90., length(q)), cg = cos(gi), sg = sin(gi); q = C.xz - M; C.xz = M + vec2(q.x*cg + q.y*sg, q.y*cg - q.x*sg); vec3 f = normalize(C - cameraPosition); r = normalize(cross(f, vec3(0.,1.,0.))); u = cross(r, f); vCre = smoothstep(0., ${LARGO_T.toFixed(1)}, uTu); R = mix(${OTRO.de}., ${OTRO.a}., vCre)*mix(1., .84, vTel); C += (r*.42 - u*.50)*R*vTel; }`;
/** La rasgadura: nuestro cielo se rompió y detrás hay otro, siempre de noche, con el mundo que viene. Un planeta de verdad: mares, continentes con relieve, media cara en sombra con sus ciudades prendidas, y cordilleras de luz donde se cose un mundo con otro. Crece con «Tú». Una sola llamada: un cuadrado que siempre mira a la cámara. */
export function otroMundo() {
  const g = new T.PlaneGeometry(5, 5), S = ['.15,.36,.80', '-.62,.20,.70', '.58,-.10,.76', '-.05,-.62,.72', '-.80,-.42,.30', '.70,.62,.22', '-.20,.88,.35', '.35,-.90,.10', '-.93,.35,-.05', '.95,-.35,.05', '-.4,-.1,-.9', '.4,.2,-.9'];
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uHiloA: U.uHiloA, uHiloB: U.uHiloB, uHiloC: U.uHiloC, uTu: U.uTu, uNiebla: U.uNiebla, ...GUARDA },
    vertexShader: `varying vec2 vL; varying float vCre, vTel; uniform float uTu; uniform vec3 uToca[3]; flat varying vec2 vG[3]; void main(){ vL = position.xy; vTel = smoothstep(1.05, .8, projectionMatrix[1][1]/projectionMatrix[0][0]); vec3 C = vec3(${OTRO.x}., ${OTRO.y}., ${OTRO.z}.); vec2 M = vec2(27., -5.), q = cameraPosition.xz - M; /* de frente se queda quieto; si alguien le da la vuelta al valle, gira con él y nunca tapa la montaña */ float az = atan(q.x, q.y), gi = (az - .6*sin(az) - .2*sin(2.*az))*smoothstep(40., 90., length(q)), cg = cos(gi), sg = sin(gi); q = C.xz - M; C.xz = M + vec2(q.x*cg + q.y*sg, q.y*cg - q.x*sg); vec3 f = normalize(C - cameraPosition), r = normalize(cross(f, vec3(0.,1.,0.))), u = cross(r, f); vCre = smoothstep(0., ${largos.at(-1).toFixed(1)}, uTu); float R = mix(${OTRO.de}., ${OTRO.a}., vCre)*mix(1., .84, vTel); C += (r*.42 - u*.50)*R*vTel; /* en una pantalla alta el saldo va encima: el hueco baja y se corre a la derecha */ for (int i = 0; i < 3; i++) { vec3 w = uToca[i] - cameraPosition; w = cameraPosition + w*dot(C - cameraPosition, f)/dot(w, f) - C; vG[i] = vec2(dot(w, r), dot(w, u))/R; } gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x + u*vL.y)*R, 1.); }`,
    // La distancia negativa cae dentro del hueco. El borde, casi recto de lejos,
    // se desgarra en hilachas al acercarse. Bajo las manos de los guardianes cede
    // y le corren ondas. Una compra manda una mayor y una meta da una vuelta de oro.
    // Tras el borde vienen el polvo de estrellas, los continentes, las cordilleras
    // y los racimos de ciudades junto al mar. De noche las costuras son ríos de luz.
    // Al sol queda una línea de atmósfera. Por fuera se dobla la tela y se ven las
    // puntadas irregulares, hasta donde llegó la aguja. En el teléfono las nubes
    // arrastradas hacia la abertura parecían humo, por eso el labio queda limpio.
    fragmentShader: `varying vec2 vL; flat varying vec2 vG[3]; uniform vec3 uFuerza; uniform vec2 uGesto; varying float vCre, vTel; uniform float uTiempo, uNoche; uniform vec3 uNiebla; ${RUIDO}\n${HILADO}
      const vec3 S[${S.length}] = vec3[${S.length}](${S.map((q) => `normalize(vec3(${q}))`).join(', ')});
      float az3(vec3 p){ p = fract(p*.3183099 + .13)*17.; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
      float r3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(mix(az3(i), az3(i + vec3(1,0,0)), f.x), mix(az3(i + vec3(0,1,0)), az3(i + vec3(1,1,0)), f.x), f.y), mix(mix(az3(i + vec3(0,0,1)), az3(i + vec3(1,0,1)), f.x), mix(az3(i + vec3(0,1,1)), az3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float f3(vec3 p){ return .5*r3(p) + .25*r3(p*2.03 + 3.1) + .125*r3(p*4.1 + 1.7) + .0625*r3(p*8.2 + 5.3); }
      float lado(vec2 l, vec2 n, float d){ return dot(l, normalize(n)) - d; }
      void main(){
        vec2 l = vL; float r = length(l), t = uTiempo; vec2 d = l/max(r, .001); float an = atan(l.y, l.x)/6.28318 + .5, px = (fwidth(l.x) + fwidth(l.y))*.5;
        vec2 w = l + (vec2(ruido(l*1.6 + 3.), ruido(l*1.6 + 9.)) - .5)*.20; float k = 9., e = log(exp(k*lado(w, vec2(-1.,.52), 1.20)) + exp(k*lado(w, vec2(-.42,-1.), 1.32)) + exp(k*lado(w, vec2(.75,-.8), 1.46)) + exp(k*lado(w, vec2(1.,.2), 1.72)) + exp(k*lado(w, vec2(.2,1.), mix(1.50, 1.20, vTel))) + exp(k*lado(w, vec2(-.8,1.), mix(1.62, 1.26, vTel))))/k;
        float de = ruido(d*5.5 + 2.); float ro = smoothstep(.35, .75, ruido(d*2.6 + 21.)); e += (de - .5)*.24 + (ruido(d*17.) - .5)*.09*ro + (ruido(d*52. + 4.) - .5)*.030*ro; e -= .13*pow(1. - abs(ruido(d*3.3 + 11.)*2. - 1.), 14.);
        float hc = an*190. + e*9.*(ruido(d*9.) - .3), hi = floor(hc), hl = azar1(vec2(hi, 3.)); hl = .004 + .15*pow(hl, 5.); float he = smoothstep(.20, .08, abs(fract(hc) - .5)/(1.05 - clamp(-e/hl, 0., 1.)))*step(-e, hl);
        float den = smoothstep(px, -px, e)*(1. - he), af = 0.; vec3 c = vec3(0.), fu = vec3(0.);
        if (e < .02) {
          vec2 l0 = l; float r0 = r, cede = 0.; vec3 toca = vec3(0.);
          for (int i = 0; i < 3; i++) {
            vec2 g = normalize(vG[i]); float co = dot(d, g), F = uFuerza[i], ab = exp((co - 1.)*(i == 1 ? 7. : i == 2 ? 11. : 15.)), D = length(l - vG[i]*min(1., 1.02/length(vG[i]))), viva = smoothstep(.25, .6, F); vec3 K = i == 0 ? vec3(1.,.66,.18) : i == 1 ? vec3(.72,.42,1.) : vec3(1.,.80,.40);
            cede += .042*F*ab*smoothstep(.55, 1., r); toca += K*F*(exp(-pow((r - .985)*42., 2.))*ab*(i == 2 ? .95 : .70) + smoothstep(.45, 1., sin(D*(i == 0 ? 40. : 30.) - t*2.2))*exp(-D*(i == 2 ? 5. : 5.2))*.32*viva*step(r, 1.) + exp(-D*D*(i == 2 ? 9. : 13.))*(i == 2 ? .24 : .10));
            toca += K*min(F, 1.3)*exp(-pow((D - uGesto.x*1.7)*8., 2.))*.55*uGesto.x*(1. - uGesto.x)*4.*step(r, 1.);
          }
          float vu = fract(.25 - atan(l.y, l.x)/6.28318 - uGesto.y*1.6 + 1.6), cola = pow(1. - vu, 5.)*smoothstep(0., .07, vu)*1.25*smoothstep(0., .08, uGesto.y)*smoothstep(1., .8, uGesto.y); toca += vec3(1., .78, .32)*cola*(exp(-pow((r - .985)*30., 2.))*1.5 + exp(-max(1. - r, 0.)*9.)*.35*step(r, 1.));
          l *= 1. + cede; r *= 1. + cede;
          float y = clamp(l.y*.33 + .5, 0., 1.); vec3 dia = mix(vec3(.040,.150,.215), vec3(.040,.050,.170), y), noc = mix(vec3(.018,.052,.070), vec3(.040,.020,.092), y); c = mix(dia, noc, uNoche);
          float ri = dot(l, normalize(vec2(.86,.5))) + .75, pol = exp(-ri*ri*3.2)*fbm(l*2.3 + 5.) + .55*exp(-pow(ri - 1.9, 2.)*3.)*fbm(l*2.1 + 1.); c += mix(vec3(.10,.26,.27), vec3(.17,.10,.30), smoothstep(-.6, .9, l.y))*pol*1.05;
          for (int j = 0; j < 3; j++) { float q = j == 0 ? 9. : j == 1 ? 19. : 34.; vec2 b = l*q + float(j)*7.3, ib = floor(b), z = azar2(ib); float s = azar1(ib + 3.1), ta = j == 0 ? .10 : j == 1 ? .15 : .19; c += mix(vec3(.72,.86,1.), vec3(1.,.90,.74), azar1(ib + 8.))*smoothstep(ta*(.5 + s*.6), .0, length(fract(b) - .15 - z*.7))*step(j == 2 ? .42 : .5, s)*(.82 + .18*sin(t*(.4 + s) + s*40.))*(j == 0 ? 1.4 : j == 1 ? .95 : .55); }
          vec3 sol = normalize(mix(vec3(-.80,.50,.24), vec3(-.82,.52,.02), uNoche)); float ha = dot(d, normalize(sol.xy));
          c += mix(vec3(.10,.46,.50), vec3(.16,.40,.58), uNoche)*exp(-max(r - 1., 0.)*13.)*(.10 + .75*smoothstep(-.35, .9, ha))*step(1. - px, r);
          if (r < 1.) {
            vec3 n = vec3(l, sqrt(max(1. - r*r, 0.))); float g = t*.005 + 2.55, cg = cos(g), sg = sin(g);
            #define GIRA(q) vec3((q.x*.94 - q.y*.34)*cg + q.z*sg, q.x*.34 + q.y*.94, q.z*cg - (q.x*.94 - q.y*.34)*sg)
            vec3 p = GIRA(n), ps = GIRA(sol); vec3 wa = vec3(r3(p*2.4 + 1.), r3(p*2.4 + 9.), r3(p*2.4 + 17.)) - .5, q = p + wa*.42;
            float h = f3(q*2.05 + 2.2), hs = f3((q + ps*.030)*2.05 + 2.2), mo = f3(q*7.5), ms = f3((q + ps*.012)*7.5);
            vec3 pw = normalize(p + wa*.50 + (vec3(r3(p*8.), r3(p*8. + 5.), r3(p*8. + 11.)) - .5)*.17); float a = -2., b = -2.; int ia = 0, ib = 0; for (int j = 0; j < ${S.length}; j++) { float v = dot(pw, S[j]); if (v > a) { b = a; ib = ia; a = v; ia = j; } else if (v > b) { b = v; ib = j; } }
            float ds = (a - b)/length(S[ia] - S[ib]), cor = exp(-ds*20.)*(.35 + .9*mo); int m = ia % 6; h += cor*.16; hs += cor*.16;
            float ti = smoothstep(.448, .462, h), al = clamp((h - .455)*3.4, 0., 1.);
            vec3 A = m == 0 ? vec3(.085,.180,.095) : m == 1 ? vec3(.440,.285,.150) : m == 2 ? vec3(.560,.640,.710) : m == 3 ? vec3(.075,.055,.060) : m == 4 ? vec3(.150,.120,.270) : vec3(.150,.215,.170), B = m == 0 ? vec3(.330,.385,.200) : m == 1 ? vec3(.690,.540,.340) : m == 2 ? vec3(.900,.930,.960) : m == 3 ? vec3(.270,.185,.160) : m == 4 ? vec3(.420,.345,.520) : vec3(.430,.420,.330);
            vec3 mar = mix(vec3(.060,.300,.350), vec3(.018,.085,.165), smoothstep(.0, .13, .455 - h)); if (m == 2) mar = mix(mar, vec3(.62,.74,.82), smoothstep(.36, .56, mo)*.75); if (m == 3) mar = mix(mar, vec3(.05,.10,.13), .6);
            vec3 tie = mix(A, B, clamp(al*.9 + (mo - .45)*1.1, 0., 1.)); tie = mix(tie, vec3(.88,.91,.94), smoothstep(.62, .80, al + mo*.35)*(m == 1 ? .15 : .8)); tie = mix(tie, vec3(.72,.62,.42), smoothstep(.03, .0, al)*.5);
            float di = dot(n, sol), lu = smoothstep(-.07, .52, di), re = clamp(1. - (hs - h)*7.5 - (ms - mo)*3.6, .42, 1.75);
            vec3 q2 = p + vec3(0., 0., 0.) + wa*.55; float nb = f3(vec3(q2.x*2.1, q2.y*4.6, q2.z*2.1) + vec3(t*.0035, 0., 0.)), nu = smoothstep(.615, .745, nb), ns = smoothstep(.61, .78, f3(vec3(q2.x*2.1, q2.y*4.6, q2.z*2.1) + ps*.075 + vec3(t*.0035, 0., 0.)));
            vec3 V = vec3(0.,0.,1.), H = normalize(sol + V); vec3 su = mix(mar + vec3(1.,.93,.78)*pow(max(dot(n, H), 0.), 60.)*.55, tie*re, ti);
            vec3 cp = su*(1. - .42*ns*(1. - nu))*lu*1.34; cp = mix(cp, vec3(.96,.97,.98)*(.10 + 1.05*lu)*mix(.86, 1.06, clamp(1. - (ns - nu)*.4, 0., 1.)), nu*.74*smoothstep(-.12, .30, di)); cp += su*vec3(.035,.065,.095);
            cp += vec3(.95,.38,.14)*exp(-pow((di - .015)*13., 2.))*.10*(1. - nu*.5);
            float so = smoothstep(.16, -.10, di), ra = smoothstep(.50, .70, r3(p*6.5 + 4.)); vec3 qc = p*62.; float pu = smoothstep(.46, .10, length(fract(qc) - .5))*step(.50, az3(floor(qc) + 2.)); vec3 qg = p*27.; float pg = smoothstep(.40, .05, length(fract(qg) - .5))*step(.80, az3(floor(qg) + 5.));
            cp += vec3(1.,.68,.32)*(pu*ra*1.5 + pg*.9 + ra*ra*.10)*ti*so*(1. - nu*.75);
            float gr = .0045 + .016*r3(p*15. + 2.)*r3(p*5. + 8.), li = smoothstep(gr + px*.9, gr*.25, ds), la = exp(-ds*24.); vec3 HI2 = vec3(.40,1.,.68); cp = mix(cp, HI2, li*mix(.26, .92, so)*(1. - nu*.55)); cp += HI2*la*(.012 + .20*so)*(1. - nu*.5); if (m == 3) cp += vec3(1.,.30,.06)*smoothstep(.030, .0, abs(mo - .47))*ti*(.10 + .75*so)*(1. - nu);
            float fr = pow(1. - n.z, 3.6), fl = smoothstep(-.28, .55, di); cp = mix(cp, vec3(.42,.78,.86)*(.05 + 1.05*fl), clamp(fr*.86, 0., 1.)); cp += vec3(.50,.92,1.)*pow(1. - n.z, 9.)*fl*.5;
            cp *= mix(1., .70, uNoche*smoothstep(-.1, .4, di)); cp = mix(cp, c, .07); c = mix(c, cp, smoothstep(1., 1. - px*1.5, r));
          }
          l = l0; r = r0; c += toca*smoothstep(.0, -.08, e);
          c *= 1. - .62*smoothstep(-.17, .0, e);
        }
        fu = mix(vec3(1.,.985,.945), vec3(.300,.330,.560), uNoche); af = 0.; float gd = .012 + .040*pow(ruido(d*13. + 6.), 2.), dob = smoothstep(gd + px, gd - px, e)*step(0., e + px); vec3 cd = mix(mix(vec3(.96,.93,.84), vec3(.60,.80,.82), smoothstep(gd, 0., e)*.8), mix(vec3(.34,.40,.68), vec3(.13,.17,.36), smoothstep(gd, 0., e)*.8), uNoche); fu = mix(fu, cd, dob); af = max(af, dob*.92); af = max(af, he*step(e, 0.)*.92); if (e < 0.) fu = cd;
        float lz = ruido(d*7. + 5.), hz = smoothstep(.006 + .016*lz + px, .002, abs(e + .012))*smoothstep(.28, .5, lz); vec3 HI = hilado(mix(vec3(.62,1.,.80), vec3(.36,1.,.66), uNoche), an*4., 40.);
        vec4 o = vec4(mix(fu, c, den), max(den, af)); o.rgb += HI*exp(-abs(e)*26.)*mix(.05, .16, uNoche)*den; o = mix(o, vec4(HI, 1.), hz*mix(.55, .85, uNoche));
        float cu = an*36. + .17, ic = floor(cu), z1 = azar1(vec2(ic, 1.)), z2 = azar1(vec2(ic, 2.)), z3 = azar1(vec2(ic, 5.)); if (z1 > .24) { vec2 q = vec2((fract(cu) - .5 - (z2 - .5)*.42)*r*6.283/36., e - .012 - (z3 - .5)*.05); float gi = (z3 - .5)*1.1 + .22; q = vec2(q.x*cos(gi) - q.y*sin(gi), q.x*sin(gi) + q.y*cos(gi)); float L = .060 + .045*z2, an2 = .015 + .004*z1, D = length(vec2(q.x, max(abs(q.y) - L, 0.))), so = smoothstep(an2*2.3, an2*.7, length(vec2(q.x - .012, max(abs(q.y + .012) - L, 0.))));
          o.rgb = mix(o.rgb, o.rgb*.45, so*.65*o.a); o.a = max(o.a, so*.22); float cb = smoothstep(an2 + px, an2 - px, D), tw = smoothstep(.35, .65, abs(fract(q.y*15. + q.x*13. + z1*7.) - .5)*2.); vec3 cc = mix(vec3(.66,.50,.29), vec3(.93,.82,.58), tw)*(1.08 - .5*pow(D/an2, 2.)); cc *= mix(vec3(1.), vec3(.34,.44,.66), uNoche); cc += HI*uNoche*.10; o = mix(o, vec4(cc, 1.), cb); }
        gl_FragColor = o;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -3; return o;
}
/** Un pedazo suelto: la orilla de pasto que cuelga, la peña en capas cortada en punta, y sus raíces de piedra. */
function pedazo(m, x, y, z, r, tapa, pena, s = 1, k = 1) {
  const az = semilla(s * 71 + 5), n = 26, L = Array.from({ length: n }, (_, i) => 0.84 + 0.12 * Math.sin(i * 0.72 + s) + (az() - 0.5) * 0.16), P = [], C = [], anillo = (q, h, ru = 0) => L.map((l, i) => { const a = (i / n) * Math.PI * 2, u = r * l * q * (1 + (az() - 0.5) * ru); return [x + Math.cos(a) * u * k, y + h + (az() - 0.5) * r * 0.1 * (ru > 0), z + Math.sin(a) * u]; });
  const A = [anillo(0.55, r * 0.05), anillo(1, 0), anillo(1.045, -r * 0.035), anillo(1.0, -r * 0.085), anillo(0.95, -r * 0.09, 0.03), anillo(0.90, -r * 0.22, 0.08), anillo(0.74, -r * 0.3, 0.12), anillo(0.68, -r * 0.46, 0.14), anillo(0.48, -r * 0.6, 0.2), anillo(0.4, -r * 0.78, 0.22), anillo(0.2, -r * 0.96, 0.3), anillo(0.05, -r * 1.2, 0.3)];
  const tri = (a, b, c, t) => { P.push(...a, ...b, ...c); const q = new T.Color(t).multiplyScalar(0.84 + az() * 0.3); for (let i = 0; i < 3; i++) C.push(q.r, q.g, q.b); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri([x, y + r * 0.07, z], A[0][j], A[0][i], tapa[i % tapa.length]); for (let q = 0; q < A.length - 1; q++) { const t = q < 3 ? tapa[(i + q) % tapa.length] : pena[(q + (i % 3 === 0)) % pena.length]; tri(A[q][i], A[q][j], A[q + 1][i], t); tri(A[q][j], A[q + 1][j], A[q + 1][i], t); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(C));
  for (let i = 0; i < 9; i++) { const a = az() * 6.283, u = r * (0.2 + az() * 0.55), h = r * (0.2 + az() * 0.3), b = -r * (0.95 - u / r * 0.95); m.pon(new T.ConeGeometry(r * 0.07, h, 5).rotateX(Math.PI), pena[i % pena.length], { x: x + Math.cos(a) * u * k, y: y + b - h * 0.3, z: z + Math.sin(a) * u }); }
}
/** Los cinco que faltan, ya cerca de la orilla. Cada uno deja caer su agua, y un hilo de luz lo trae. */
const EN_CAMINO = [[-166, 21, -350, 25, 'selva', 1.25], [-118, 27, -430, 27, 'volcan', 1.1], [-66, 15, -335, 21, 'reino', 1.3], [-24, 33, -470, 23, 'nieve', 1.1], [150, 22, -330, 24, 'mar', 1.3]];
/** Lo que baja cada uno, en metros. El panel del saldo mide lo mismo en cualquier pantalla y el paisaje no: con un tope fijo, en una más baja les tapaba la copa a la ceiba y
 * la boca al volcán. Lo de cada pedazo baja entero, y su hilo, desde nada en la estaca hasta todo en la isla. */
const uBajan = { value: [0, 0, 0, 0, 0] }, BAJA = { cabezaV: 'attribute vec2 aIsla; uniform float uBajan[5];', vertice: 'transformed.y -= uBajan[int(aIsla.x + .5)]*aIsla.y;' };
/** De qué pedazo es cada vértice y cuánto lo sigue. `cortes`: dónde acaba cada uno, en vértices. */
const deCual = (g, cortes) => { const p = g.attributes.position, A = new Float32Array(p.count * 2); let k = 0; for (let i = 0; i < p.count; i++) { while (i >= cortes[k]) k++; const [, , z, r] = EN_CAMINO[k], a = AMARRES[k][2], b = z + r * 0.8; A.set([k, tope((a - p.getZ(i)) / (a - b))], i * 2); } g.setAttribute('aIsla', new T.BufferAttribute(A, 2)); return g; };
/** Lo más alto de cada uno, su base y lo ancho que es, sobre su sitio. */
const ALTOS = [[32, -20, 33], [22, -24, 22], [36, -20, 24]];
/** (montar.js: `mide`) `abajo`: hasta qué píxel llega el panel del saldo, y `derecha`, hasta cuál a lo ancho; `en`: un punto del mundo, en la portada. */
export function bajaPedazos({ an, al, abajo, derecha, en }) {
  ALTOS.forEach(([h, b, w], i) => {
    const [x, y, z] = EN_CAMINO[i], [, arriba] = en(x, y + h, z), [, pie] = en(x, y + b, z), [izq] = en(x - w, y, z), m = (pie - arriba) / (h - b);
    uBajan.value[i] = abajo > 0 && an >= 900 && izq < derecha ? Math.min(Math.max(0, abajo + 8 - arriba), Math.max(0, al * 0.66 - pie)) / m : 0;
  });
}
/** Una copa de varias bolas aplastadas. */
const copaDe = (m, x, y, z, r, C, az, n = 6) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + az(), u = i ? r * 0.62 : 0; m.pon(new T.IcosahedronGeometry(r * (i ? 0.52 + az() * 0.14 : 0.74), 1).scale(1, 0.72, 1), C, { x: x + Math.cos(a) * u, y: y + (i ? -r * 0.1 : r * 0.26), z: z + Math.sin(a) * u, ry: a }); } };
/** Una torre redonda de castillo: almenas, techo con vuelo, bandera y ventanas. */
const torreon = (m, l, x, y, z, q, h, P, Z, tope1 = true) => { m.cil(q, q * 1.12, h, [P, '#cdbf9f'], { x, y: y + h / 2, z, n: 14 }).cil(q * 1.24, q * 1.02, q * 0.55, P, { x, y: y + h + q * 0.2, z, n: 14 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; m.caja(q * 0.4, q * 0.45, q * 0.4, P, { x: x + Math.cos(a) * q * 1.12, y: y + h + q * 0.68, z: z + Math.sin(a) * q * 1.12, ry: -a }); } if (tope1) m.torno([[q * 1.28, 0], [q * 1.02, q * 0.5], [q * 0.62, q * 1.5], [q * 0.26, q * 2.5], [0.02, q * 3.4]], Z, { x, y: y + h + q * 0.62, z, n: 14 }).cil(0.07, 0.07, q * 1.3, '#e9b95a', { x, y: y + h + q * 4.4, z, n: 5 }).caja(q * 0.9, q * 0.5, 0.06, '#e9b95a', { x: x + q * 0.48, y: y + h + q * 4.7, z }); for (let i = 0; i < Math.floor(h / 4); i++) l.bloque(q * 0.34, q * 0.62, 0.3, '#ffd489', { x: x + (i % 2 ? 0.3 : -0.3) * q, y: y + 2.6 + i * 3.8, z: z + q * 1.02, r: 0.1 }); };
/** (875) De qué está hecho cada pedazo: la peña, en capas y con musgo donde da el cielo; lo verde, hoja por hoja. Los muros y el hielo se quedan como están. */
const DE_CERCA = /* glsl */ `{ vec2 q = vec2(vMundo.x + vMundo.z*.6, vMundo.y); vec3 k = diffuseColor.rgb; float r1 = ruido(q*.42), r2 = ruido(q*1.15 + 9.), mx = max(k.r, max(k.g, k.b)), hoja = smoothstep(.01, .06, k.g - max(k.r, k.b)), pena = (1. - hoja)*smoothstep(.60, .42, (mx - min(k.r, min(k.g, k.b)))/mx)*smoothstep(.50, .34, mx);
  float capa = ruido(vec2(q.y*.80 + r1*2.2, 3.))*.65 + r2*.35; k = mix(k, mix(k*vec3(.50,.52,.62), k*vec3(1.62,1.46,1.30), smoothstep(.22, .74, capa)), pena); k = mix(k, vec3(.115,.225,.075)*(.7 + .7*r2), pena*smoothstep(.25, .70, nm.y + (r1 - .5)*.7)*.85);
  diffuseColor.rgb = mix(k, mix(k*vec3(.42,.52,.62), k*vec3(1.55,1.38,1.0), smoothstep(.20, .78, r2*.62 + r1*.38)), hoja); }`;
export function pedazosPorLlegar() {
  const m = new Modelo(), l = new Modelo(), G = new T.Group(), aguas = [], cm = [], cl = [], az = semilla(77), PENA = ['#6d5a66', '#8d7a80', '#5b4c5b', '#a08c90', '#75636c'];
  EN_CAMINO.forEach(([x, y, z, r, que, k], i) => {
    const T0 = { selva: ['#2f7d46', '#3b9150', '#256b3c'], volcan: ['#4a4048', '#584a50', '#3b343c'], reino: ['#7fa64a', '#8fb04c', '#6f9843'], nieve: ['#eef4fa', '#dbe7f2', '#ffffff'], mar: ['#f0dba4', '#e6cd90', '#f7e7bd'] }[que], Y = y + r * 0.05; pedazo(m, x, y, z, r, T0, PENA, i + 1, k);
    if (que === 'selva') {
      m.tubo([[x - 3, Y - 1, z], [x - 2.2, Y + 6, z + 0.6], [x - 3.4, Y + 12, z], [x - 1.4, Y + 18, z]], (t) => 3 - 1.7 * t, '#9b7f6c', { n: 10, tramos: 10 }); for (const [a, b, c] of [[-9, 0, 3], [3, 0, 4], [-6, 0, 6], [4, 0, -4]]) m.tubo([[x - 2.6, Y + 5, z], [x - 2.6 + a * 0.5, Y + 2, z + c * 0.6], [x - 2.6 + a, Y - 0.4, z + c]], (t) => 1.2 - 0.8 * t, '#8c705e', { n: 6, tramos: 6 }); for (const [a, b, c] of [[-13, 17, 1], [9, 19, 1], [1, 23, -2]]) m.tubo([[x - 2.8, Y + 11, z], [x - 2 + a * 0.5, Y + 14, z + c], [x + a, Y + b, z + c]], (t) => 1.1 - 0.6 * t, '#9b7f6c', { n: 6, tramos: 6 });
      const C = ['#1f6a3a', '#6cbf5a']; copaDe(m, x - 1, Y + 24, z, 11, C, az, 7); copaDe(m, x - 14, Y + 18.6, z + 1, 7, C, az, 6); copaDe(m, x + 11, Y + 20.4, z + 1, 7.6, C, az, 6); for (let j = 0; j < 7; j++) { const a = -20 + j * 6.2; m.tubo([[x + a, Y + 18 + (j % 3), z + 5], [x + a + 0.6, Y + 13, z + 5.6], [x + a - 0.4, Y + 9 - (j % 2) * 3, z + 5.4]], 0.2, '#4f9a45', { n: 4, tramos: 5 }); }
      for (let q = 0; q < 4; q++) m.caja(11 - q * 2.5, 1.7, 8 - q * 1.8, ['#b9ab8e', '#a59879'][q % 2], { x: x + 17, y: Y + 0.8 + q * 1.7, z: z + 2 }); m.caja(2.2, 2.4, 2, '#c9bc9f', { x: x + 17, y: Y + 7.9, z: z + 2 }).caja(1.8, 5.4, 0.8, '#d9cdb2', { x: x + 17, y: Y + 3, z: z + 5.6, rx: -0.5 }); l.caja(0.9, 1.2, 0.2, '#ffd489', { x: x + 17, y: Y + 7.7, z: z + 3.1 });
      for (let j = 0; j < 20; j++) { const a = az() * 6.283, q = r * (0.45 + az() * 0.42); copaDe(m, x + Math.cos(a) * q * k, Y + 1.8, z + Math.sin(a) * q, 1.7 + az() * 1.5, ['#246b3c', '#4c9c4c'], az, 3); } }
    if (que === 'volcan') {
      const n = 22, P = [], C = [], H = [[19, 0], [15.4, 2.6], [11, 7], [7.6, 12.4], [5.2, 17.4], [4.4, 19.4], [3.3, 18.4]], an = H.map(([q, h], b) => Array.from({ length: n }, (_, j) => { const a = (j / n) * 6.283, u = q * (1 + 0.10 * Math.cos(a * 6 + 1) * (b < 5) + (az() - 0.5) * 0.06); return [x + Math.cos(a) * u, Y + h + (b > 3 ? Math.sin(a * 3) * 0.7 : 0), z + Math.sin(a) * u]; })); for (let b = 0; b < H.length - 1; b++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, c = new T.Color(['#5c4a50', '#4a3b43', '#6b555a'][(j + b) % 3]).lerp(new T.Color('#8a6a64'), b / 9); for (const v of [an[b][j], an[b][q], an[b + 1][j], an[b][q], an[b + 1][q], an[b + 1][j]]) { P.push(...v); C.push(c.r, c.g, c.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(C));
      l.pon(new T.CylinderGeometry(3.6, 3.6, 0.5, 14), '#ffb04a', { x, y: Y + 18.5, z });
      // (876) La lava va por la piel del cono y se adelgaza antes de llegar al pie: más abajo, las nubes la partían y quedaba una gota suelta.
      const piel = (g, h) => { const k = Math.max(1, H.findIndex((v) => v[1] >= h)), [q0, h0] = H[k - 1], [q1, h1] = H[k], q = mezcla(q0, q1, (h - h0) / (h1 - h0)) * (1 + 0.1 * Math.cos(g * 6 + 1)) + 0.12; return [x + Math.cos(g) * q, Y + h, z + Math.sin(g) * q]; };
      for (const L of [[[1.31, 19], [1.42, 14], [1.5, 10], [1.34, 6.4], [1.4, 4.2]], [[2.5, 18.6], [2.42, 13], [2.3, 8.6], [2.4, 5]], [[0.46, 18.6], [0.6, 13], [0.52, 9], [0.64, 7]]]) l.tubo(L.map(([g, h]) => piel(g, h)), (t) => (0.62 + t * 0.9) * (1 - paso(0.72, 1, t) * 0.9), '#ff7a2c', { n: 6, tramos: 16 }); for (let j = 0; j < 14; j++) { const a = az() * 6.283, q = r * (0.72 + az() * 0.2); m.pon(new T.IcosahedronGeometry(0.8 + az() * 1.3, 0), ['#3b343c', '#6d5a60'], { x: x + Math.cos(a) * q * k, y: Y + 0.3, z: z + Math.sin(a) * q, ry: a }); } for (const [a, c, h] of [[-19, 9, 4], [18, 10, 3.2]]) { m.cil(0.9, 2.6, h, '#4a3b43', { x: x + a, y: Y + h / 2, z: z + c, n: 9 }); l.cil(0.7, 0.7, 0.2, '#ff9a3c', { x: x + a, y: Y + h, z: z + c, n: 9 }); } }
    if (que === 'reino') {
      const P = '#eadfc6', Z = '#3d62b4', V = [[-13, 6], [-5, 9.5], [5, 9.5], [13, 6], [11, -6], [-11, -6]]; V.forEach(([a, c], j) => { const [b, d] = V[(j + 1) % 6], L = Math.hypot(b - a, d - c), ry = -Math.atan2(d - c, b - a); m.caja(L, 5, 1.2, [P, '#d3c5a4'], { x: x + (a + b) / 2, y: Y + 2.3, z: z + (c + d) / 2, ry }); for (let q = 0; q < Math.round(L / 1.5); q++) { const s = (q + 0.5) / Math.round(L / 1.5); m.caja(0.8, 0.8, 1.3, P, { x: x + mezcla(a, b, s), y: Y + 5.1, z: z + mezcla(c, d, s), ry }); } }); V.forEach(([a, c], j) => torreon(m, l, x + a, Y, z + c, 1.9, j > 0 && j < 3 ? 8 : 6.8, P, Z));
      m.caja(12, 11, 8, [P, '#d3c5a4'], { x, y: Y + 6, z: z - 1 }).caja(12.8, 0.7, 8.8, P, { x, y: Y + 11.6, z: z - 1 }).pon(new T.CylinderGeometry(0.05, 8.2, 5.4, 4).rotateY(Math.PI / 4), Z, { x, y: Y + 14.6, z: z - 1, sz: 0.72 }); torreon(m, l, x - 6.4, Y, z + 0.6, 2, 15, P, Z); torreon(m, l, x + 6.4, Y, z + 0.6, 2, 13, P, Z); torreon(m, l, x + 0.8, Y, z - 5, 2.7, 20, P, Z);
      for (let q = 0; q < 8; q++) l.bloque(0.7, 1.4, 0.3, '#ffd489', { x: x - 4.4 + (q % 4) * 2.9, y: Y + 6.4 + Math.floor(q / 4) * 3, z: z + 3.1, r: 0.1 }); m.bloque(3.4, 4.6, 0.6, '#5b3b28', { x, y: Y + 2, z: z + 10, r: 0.3 }).caja(3.2, 0.4, 7, '#a5764a', { x, y: Y + 0.1, z: z + 13.6 }); for (const [a, c, s] of [[-20, 6, 1.1], [-21, -1, 1], [20, 5, 1.15], [21, -2, 0.9], [-17.6, 11, 0.85], [17, 11.6, 0.9]]) m.caja(3.4 * s, 2.4 * s, 2.8 * s, P, { x: x + a, y: Y + 1.1 * s, z: z + c }).pon(new T.CylinderGeometry(0.05, 2.7 * s, 2 * s, 4).rotateY(Math.PI / 4), Z, { x: x + a, y: Y + 3.3 * s, z: z + c }), l.caja(0.5, 0.7, 0.1, '#ffd489', { x: x + a, y: Y + 1.2 * s, z: z + c + 1.45 * s }); for (let j = 0; j < 13; j++) { const a = az() * 6.283, q = r * (0.7 + az() * 0.2); m.pon(new T.ConeGeometry(1.1, 3.6, 7), ['#2f6b3f', '#5d9a4a'], { x: x + Math.cos(a) * q * k, y: Y + 1.8, z: z + Math.sin(a) * q }); } }
    if (que === 'nieve') {
      for (const [a, b, q, h, n] of [[-3, -3, 10, 24, 9], [6.4, -1, 7.4, 16.6, 8], [-12, 0, 7, 13.4, 8], [1.6, 4, 5.4, 9.4, 7], [13, 2, 4.6, 7.6, 7]]) { const g = new T.ConeGeometry(q, h, n, 5).toNonIndexed(), p = g.attributes.position, C = []; for (let j = 0; j < p.count; j++) { const Q = p.getY(j) / h + 0.5, rn = Math.sin(p.getX(j) * 3.1 + p.getZ(j) * 5.7 + a), s = 1 + 0.16 * rn * (Q < 0.98); p.setX(j, p.getX(j) * s); p.setZ(j, p.getZ(j) * s); } for (let j = 0; j < p.count; j += 3) { const Q = (p.getY(j) + p.getY(j + 1) + p.getY(j + 2)) / 3 / h + 0.5, c = new T.Color(Q + Math.sin(j * 1.7) * 0.12 > 0.44 ? '#ffffff' : ['#8fa9c6', '#7b95b5'][(j / 3) % 2 | 0]); for (let e = 0; e < 3; e++) C.push(c.r, c.g, c.b); } g.computeVertexNormals(); m.pon(g, new Float32Array(C), { x: x + a, y: Y + h / 2 - 0.6, z: z + b, ry: a }); }
      for (let j = 0; j < 22; j++) { const a = az() * 6.283, q = r * (0.5 + az() * 0.36), s = 0.7 + az() * 0.5, X = x + Math.cos(a) * q * k, Z0 = z + Math.sin(a) * q; for (const [e, f] of [[1.5, 1.6], [1.1, 3], [0.7, 4.3]]) m.pon(new T.ConeGeometry(e * s, 2.2 * s, 7), ['#3f7a72', '#eaf4f7'], { x: X, y: Y + f * s, z: Z0 }); } m.caja(3, 2, 2.6, '#8a5f3a', { x: x + 5, y: Y + 1, z: z + 14 }).pon(new T.CylinderGeometry(0.05, 2.5, 1.9, 4).rotateY(Math.PI / 4), '#ffffff', { x: x + 5, y: Y + 2.9, z: z + 14 }); l.caja(0.7, 0.8, 0.1, '#ffd489', { x: x + 5, y: Y + 1.1, z: z + 15.36 }); }
    if (que === 'mar') { for (const [a, h, c] of [[-8, 11, 0], [-3, 8, 2], [9, 9.4, -1]]) { m.tubo([[x + a, Y - 0.4, z + c], [x + a + 1, Y + h * 0.6, z + c], [x + a + 3, Y + h, z + c]], (t) => 0.75 - 0.3 * t, '#a57b54', { n: 7, tramos: 7 }); for (let j = 0; j < 9; j++) { const g = (j / 9) * 6.283; m.tubo([[x + a + 3, Y + h, z + c], [x + a + 3 + Math.cos(g) * 3.4, Y + h + 1.2, z + c + Math.sin(g) * 3.4], [x + a + 3 + Math.cos(g) * 6, Y + h - 1.8, z + c + Math.sin(g) * 6]], (t) => 0.8 * (1 - t * 0.85), '#4fa860', { n: 4, tramos: 5 }); } } m.pon(new T.CylinderGeometry(r * 0.42, r * 0.42, 0.2, 24), '#3fb8c4', { x: x + 2, y: Y + 0.75, z: z + 10, sx: 1.5, sz: 0.6 }).caja(5, 3, 4, '#e9d3a4', { x: x + 16, y: Y + 1.4, z }).pon(new T.ConeGeometry(4.2, 3.2, 9), '#c79a58', { x: x + 16, y: Y + 4.4, z }); l.caja(0.9, 1.1, 0.1, '#ffd489', { x: x + 16, y: Y + 1.6, z: z + 2.04 }); }
    // El agua que se le cae y el hilo que lo jala.
    const q = que === 'mar' ? 5 : 2.6, ax = x + (que === 'reino' ? 13 : que === 'volcan' ? -14 : que === 'mar' ? 6 : 9); aguas.push(cortina([ax, y + 0.5, z + r * 0.8], [ax, y - r * 1.5, z + r * 0.8 + 5], q, q * 1.5, 1, { hebras: false, espuma: false }));
    const o = [...AMARRES[i]]; if (!o[1]) { const y0 = altura(o[0], o[2]); o[1] = y0 + 3; m.cil(0.3, 0.46, 3.2, ['#33443f', '#5d6f69'], { x: o[0], y: y0 + 1.2, z: o[2], n: 8 }).pon(new T.TorusGeometry(0.6, 0.13, 6, 16), '#e9b95a', { x: o[0], y: o[1], z: o[2] }); } for (const f of [0, Math.PI]) { const n = 46, H = Array.from({ length: n + 1 }, (_, j) => { const t = j / n, c = (a, b, d) => (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * d; return [c(x, mezcla(x, o[0], 0.5), o[0]) + Math.cos(t * 60 + f) * 0.3, c(y + 0.6, mezcla(y, o[1], 0.5) - 10, o[1]) + Math.sin(t * 60 + f) * 0.3, c(z + r * 0.86, mezcla(z, o[2], 0.5), o[2])]; }); l.tubo(H, 0.24, f ? '#b8ffd9' : '#3fe39a', { n: 4, tramos: 70 }); }
    for (let j = 0; j < 11; j++) { const t = 0.06 + az() * 0.55, s = 0.6 + az() ** 2 * 2.8; m.pon(roca(j), [PENA[j % 5], '#b5a5a4'], { x: mezcla(x, o[0], t) + (az() - 0.5) * 22, y: mezcla(y, o[1], t) - 3 + (az() - 0.5) * 10, z: mezcla(z, o[2], t), ry: az() * 6, rz: j * 1.7, s: s * 1.1 }); }
    for (const [q, c] of [[m, cm], [l, cl]]) c.push(q.partes.reduce((a, g) => a + g.attributes.position.count, 0));
  });
  const agua = juntas(aguas), porIsla = agua.attributes.position.count / EN_CAMINO.length;
  G.add(new T.Mesh(deCual(m.geometria(), cm), mate({ uniforms: { uBajan } }, { ...BAJA, cabeza: RUIDO, color: DE_CERCA, brillo: 'outgoingLight += diffuseColor.rgb*vec3(.10,.17,.20)*uNoche;' })), new T.Mesh(deCual(l.geometria(), cl), mate({ uniforms: { uBajan } }, { ...BAJA, cabeza: `${RUIDO}\n${HILADO}`, brillo: 'vec3 k = diffuseColor.rgb; outgoingLight = (k.r > k.g*1.1 ? k : hilado(k, vMundo.y*.13, vMundo.y))*(.80 + .5*uNoche);' })), new T.Mesh(deCual(agua, EN_CAMINO.map((_, i) => porIsla * (i + 1))), deLejos())); for (const o of G.children) o.userData.seco = true; return G; // desde la otra orilla, su reflejo lo tapa el prado (montar.js)
}
/** Dónde se amarra cada hilo: tres en las argollas de la playa (remiendo-playa.js); los otros dos, en una estaca de la espalda. */
const AMARRES = [[-88, 3.4, -57.6], [-70, 3.4, -63.4], [-49.5, 3.4, -60.6], [-6, 0, -52], [66, 0, -38]];
/** El agua que cae al vacío: blanca arriba, y abajo se deshace. */
const deLejos = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uHiloA: U.uHiloA, uHiloB: U.uHiloB, uHiloC: U.uHiloC, uBajan }, vertexShader: `varying vec2 vU; ${BAJA.cabezaV} void main(){ vU = uv; vec3 transformed = position; ${BAJA.vertice} gl_Position = projectionMatrix*modelViewMatrix*vec4(transformed, 1.); }`,
  fragmentShader: `varying vec2 vU; uniform float uTiempo, uNoche; ${RUIDO}\n${HILADO} void main(){ float h = vU.y, r = ruido(vec2(vU.x*4.2, h*.30 - uTiempo*.5)); vec3 c = mix(vec3(.34,.74,.84), vec3(.97,1.,1.), smoothstep(.36, .62, r)); c *= mix(vec3(1.), vec3(.42,.54,.80), uNoche); gl_FragColor = vec4(c, smoothstep(1.02, .7, abs(vU.x))*smoothstep(26., 6., h)*.95);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
