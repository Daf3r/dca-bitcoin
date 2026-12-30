// (661) El rey: su trono, la máscara, los guanteletes, los broches con su cadena, y lo que alumbra por dentro.
import * as T from 'three';
import { ARO } from './canteria.js';
import { canto, junta3, sombraEn } from './capa.js';
import { CARRETE, ENHEBRA } from './carrete.js';
import { cuerda } from './ovillo.js';
import { cocida, mallaCon } from './cuaja.js';
import { AGUJAS, alMundo, BROCHES, capuchaDe, cara, CUELGA, CX, enCabeza, lisa, manos, piel } from './forma.js';
import { HILADO } from './lumbres.js';
import { mate, RUIDO, U } from './materiales.js';
import { enOrilla } from './sendero.js';
import { altura, enLargo } from './terreno.js';
import { conTrama } from './texturas.js';
import { mezcla, Modelo, semilla, tope } from './util.js';

/** De dónde se cuelgan las fiestas (remiendo-fiestas.js): las puntadas de cuerda, con su normal, y el filo de la capucha. */
export const ANCLAS = { puntadas: [], ribete: [], enMascara: (u, v) => enMascara(u, v) };
/** Los tres metales: el hierro oscuro del trono, el acero claro de la máscara y los guanteletes (`dato.y`: 1 y .6) y el oro de los broches (se reconoce por su color). Reflejan el cielo. En la máscara, además, las juntas, la sombra de las cuencas y la luz del fondo de los ojos. */
const F1 = (n) => n.toFixed(4), [HA, HB, HC] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => { const o = enCabeza(0, 0, 0), p = enCabeza(...e); return p.map((n, i) => n - o[i]); }), H0 = enCabeza(0, 0, 0);
/** (869) El metal, gastado: rayones, golpes y algo de óxido, a su tamaño. */
const GASTADO = conTrama('metal', { escala: 0.34, k: 0.9, bulto: 0.55, donde: '1. - hueco' });
const hierroMate = () => mate({}, {
  cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform vec3 uLuz, uLuzDe; ${RUIDO}\n${HILADO}
    float tramo(vec2 p, vec2 a, vec2 b){ vec2 e = b - a, q = p - a; return length(q - e*clamp(dot(q, e)/dot(e, e), 0., 1.)); }
    vec3 deCara(vec3 P){ return vec3(${[0, 1, 2].map((i) => `dot(P, vec3(${F1(HA[i])}, ${F1(HB[i])}, ${F1(HC[i])})) + ${F1(H0[i])}`).join(', ')}); }`,
  color: `vec3 P = vMundo; float hf = ruido(P.xy*1.7 + P.z), hg = ruido(P.xy*.33 + P.z*.21), ry = ruido(vec2(P.x*2.6 + P.z*2.1, P.y*.22)); vec3 ti = diffuseColor.rgb; float fil = vDato.x, claro = smoothstep(.3, .6, vDato.y), masc = step(.9, vDato.y)*step(vDato.y, 1.2), oro = smoothstep(1.45, 1.8, ti.r/max(ti.b, .01))*step(vDato.y, .1)*step(.3, ti.r), cue = smoothstep(1.45, 1.8, ti.r/max(ti.b, .01))*step(vDato.y, .1)*step(ti.r, .3);
    vec3 osc = ti*mix(vec3(.070,.096,.092), vec3(.150,.186,.180), hg*.7 + hf*.3), ace = mix(vec3(.30,.335,.355), vec3(.60,.645,.67), hg*.35 + ry*.45 + .15); ace = mix(ace, vec3(.36,.34,.31), smoothstep(.62, .82, ruido(P.xy*.9 + 7.))*.22);
    diffuseColor.rgb = mix(osc*(.86 + .24*smoothstep(.35, .75, ry)), ace*mix(.72, mix(1.34, 1., uNoche), step(.9, vDato.y)), claro); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.24,.095,.014), vec3(.66,.33,.055), .22 + .62*hg + .2*hf), oro); diffuseColor.rgb = mix(diffuseColor.rgb, ti*(.75 + .5*hg), cue); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.030,.150,.105), vec3(.13,.24,.20), claro)*(1. - oro) + oro*vec3(.35,.17,.04), (1. - vDato.w)*.55)*mix(.30, 1., vDato.w); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.46,.53,.51), vec3(.90,.93,.94), claro), fil*.7*(1. - masc)*(1. - oro));
    float hueco = 0., ojo = 0., halo = 0., enc = 1., alt = 0.; if (masc > .5) { vec3 q = deCara(P); vec2 p = vec2(abs(q.x), q.y); float w = max(fwidth(P.x) + fwidth(P.y), .01)*.7, fr = step(1., q.z);
      vec2 cq = p - vec2(3.15, -.20); cq = vec2(cq.x*.94 + cq.y*.342, cq.y*.94 - cq.x*.342); float cu = max((length(cq/vec2(2.1, 1.08)) - 1.)*1.08, (p.y - .10 - .37*(p.x - 1.1))*.92), bo = max(p.x - 3.3 + (p.y + 5.3)*.16, abs(p.y + 5.3 + p.x*p.x*.03) - 1.12); hueco = smoothstep(.10 + w, .10 - w, cu)*fr;
      float li = min(min(min(tramo(p, vec2(1.5,2.9), vec2(1.62,4.2)), tramo(p, vec2(1.62,4.2), vec2(1.35,5.9))), min(tramo(p, vec2(1.8,-1.25), vec2(3.05,-2.3)), min(tramo(p, vec2(3.05,-2.3), vec2(3.85,-3.9)), tramo(p, vec2(3.85,-3.9), vec2(3.6,-6.3))))), min(tramo(p, vec2(5.05,.2), vec2(5.85,-1.6)), min(tramo(p, vec2(5.85,-1.6), vec2(5.75,-4.)), tramo(p, vec2(5.75,-4.), vec2(4.7,-6.6)))));
      float ju = smoothstep(.085 + w, .085 - w*.4, li)*fr*(1. - hueco); diffuseColor.rgb *= 1. - .30*smoothstep(.42, .10, li)*fr; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030,.042,.042), ju*.92);
      diffuseColor.rgb *= 1. - .50*smoothstep(.95, .0, cu)*fr*smoothstep(.9, -.3, p.y - .37*p.x); float an = q.y > -2. ? 7.*pow(max(1. - pow((q.y + 2.)/9., 1.7), 0.), .72) : 7. - .03*(q.y + 2.)*(q.y + 2.); enc = 1. - .80*smoothstep(2.7, .1, an - p.x)*smoothstep(-12., -6., q.y) - .25*smoothstep(-6.6, -9., q.y); enc = max(enc, .14); diffuseColor.rgb *= enc; alt = q.y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.006,.012,.011), hueco); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.010,.018,.017), smoothstep(.06 + w, .06 - w, bo)*fr*.95);
      float e = length((p - vec2(3.05, -.22))*vec2(.86, 1.12)); ojo = hueco*smoothstep(mix(.36, .66, uNoche) + w, mix(.36, .66, uNoche) - w - .10, e); halo = hueco*exp(-e*mix(2.6, 1.7, uNoche)) + (1. - hueco)*fr*exp(-max(cu, 0.)*2.1)*uNoche*.42; hueco = max(hueco, smoothstep(.06, -.06, bo)*fr); }
    float nv = smoothstep(.62, .78, nm.y + (hf - .5)*.3)*smoothstep(44., 50., P.y)*(1. - claro); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.92,.98), nv*.85); ${GASTADO.color}`,
  normal: GASTADO.normal,
  brillo: `{ vec3 V = normalize(cameraPosition - vMundo), n = normalize((vec4(normal, 0.)*viewMatrix).xyz), R = reflect(-V, n); float fr = pow(1. - max(dot(n, V), 0.), 3.), ci = smoothstep(-.12, .62, R.y), or = exp(-pow((R.y - .06)*5., 2.));
    vec3 ce = mix(vec3(.02,.07,.055), mix(uNiebla, vec3(1.), .30), ci) + mix(uNiebla, vec3(1.), .4)*or*.35, tin = mix(mix(vec3(1.), normalize(ti + .01)*1.7, .6), vec3(1.), claro); tin = mix(tin, vec3(1.9,1.12,.34), oro);
    outgoingLight += (ce*(.20 + .60*fr + .10*claro + .09*oro)*(1. - .62*uNoche)*(1. - .8*cue) + uLuz*pow(max(dot(R, normalize(uLuzDe)), 0.), 22.)*(.62 + .5*oro)*(1. - .5*uNoche) + vec3(.05,.26,.17)*fr*uNoche)*vDato.w*enc*tin*(1. - hueco); { float nx = dot(n, vec3(${F1(HA[0])}, ${F1(HB[0])}, ${F1(HC[0])})), ny = n.y; float st = exp(-pow((nx + .22 + ny*.10)*5.2, 2.)) + .55*exp(-pow((nx - .46)*7.5, 2.)) + .22*exp(-pow((nx + .72)*9., 2.)), ve = masc > .5 ? smoothstep(-9.5, 1.5, alt)*(.72 + .28*smoothstep(1., 4., alt)) : .8; outgoingLight += mix(vec3(.93,.97,1.), vec3(.34,.52,.80), uNoche)*st*ve*claro*(.30 + .16*ry)*enc*vDato.w*(1. - hueco); outgoingLight *= mix(1., .80 + .45*smoothstep(-.5, .8, ny), claro*(1. - hueco));
      float go = smoothstep(-.35, .75, n.y*.75 - n.x*.35 + n.z*.25); outgoingLight = mix(outgoingLight, outgoingLight*mix(vec3(.42,.36,.34), vec3(1.16,1.10,.98), go), oro); outgoingLight += vec3(1.,.80,.42)*oro*vDato.w*(exp(-pow((R.y - .30)*6., 2.))*.42 + pow(max(dot(R, normalize(uLuzDe)), 0.), 60.)*.9)*(1. - .72*uNoche); }
    outgoingLight += diffuseColor.rgb*vec3(.30,.44,.62)*uNoche*claro*(.35 + .65*max(n.y*.5 + n.x*.4 + .3, 0.));
    outgoingLight += hilado(vec3(.26,1.,.56), .5 - uHiloB.w, vMundo.y)*(ojo*mix(1.05, 2.1, uNoche) + halo*mix(.20, .62, uNoche)) + vec3(.6,1.,.8)*ojo*ojo*uNoche*.7; }`,
});
/** Una pieza en el marco de la cabeza: sus puntos, en metros de la cara. */
const enLaCara = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...alMundo(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
const enMascara = (u, v) => { let w = 13; for (let i = 0; i < 300 && lisa(u, v, w) > 0.02; i++) w -= Math.max(0.03, lisa(u, v, w) * 0.6); return w; };
/** Lo que lleva la máscara encima: los remaches de la orilla, la rejilla con su marco y la nariz. Va de acero claro. */
function rostro(m) {
  const en = (u, v, mas = 0) => alMundo(u, v, enMascara(u, v) + mas), A = '#ffffff';
  for (const l of [-1, 1]) for (const [u, v] of [[2.5, 4.9], [4.2, 4.2], [5.7, 1.7], [5.85, -0.6], [5.6, -2.8], [4.6, -2.6], [5.2, -5], [4.7, -7.4]]) { const [x, y, z] = en(u * l, v); m.pon(new T.SphereGeometry(0.34, 10, 7), A, { x, y, z }); } { const [x, y, z] = en(0, -7.6); m.pon(new T.SphereGeometry(0.34, 10, 7), A, { x, y, z }); }
  const marco = []; for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const [u0, v0] = [a, b], [u1, v1] = a === b ? [a, -b] : [-a, b]; for (let i = 0; i < 8; i++) { const s = i / 8, h = mezcla(v0, v1, s), an = mezcla(u0, u1, s) * (3.36 - h * 0.2); marco.push(en(an, -5.3 + h * 1.16 - an * an * 0.03, 0.02)); } } m.tubo(marco, 0.22, A, { n: 7, tramos: 72, cerrado: true });
  for (let i = -5; i <= 5; i++) m.tubo([-1, -0.33, 0.33, 1].map((h) => { const u = i * (0.55 - h * 0.035); return en(u, -5.3 + h * 1.12 - u * u * 0.03, -0.14); }), 0.13, A, { n: 6, tramos: 6, tapas: false });
  const g = new T.SphereGeometry(1, 22, 14); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + p.getY(i) * 0.28)); } g.scale(0.98, 0.62, 0.72); g.translate(0, -1.75, enMascara(0, -1.75) + 0.05); m.pon(enLaCara(g), '#9aa6ac');
}
/** El borde de la capucha: un ribete grueso, que dibuja el pico alrededor de la cara. */
export function ribete(m) {
  const P = [], ancho = (v) => (v > -2 ? 7 * tope(1 - ((v + 2) / 9) ** 1.7) ** 0.72 : 7 - 0.03 * (v + 2) ** 2) + 0.25; for (let i = 0; i <= 26; i++) { const v = 6.95 - 17.6 * (1 - i / 26) ** 1.5; P.push([ancho(v), v]); } const T2 = [...P, [0, 7.5], ...P.slice().reverse().map(([u, v]) => [-u, v])];
  // Una orilla de tela doblada hacia adentro: el doblez de adelante, más claro; atrás, el forro en sombra; y afuera, el dobladillo que se asienta sobre la capucha con su costura.
  const n = 150, C3 = new T.CatmullRomCurve3(T2.map(([u, v]) => new T.Vector3(u, v, 0))), az = semilla(31), on = Array.from({ length: 12 }, () => az()), onda = (s) => { const q = s * 11, a = Math.floor(q), f = q - a, g = f * f * (3 - 2 * f); return mezcla(on[a], on[Math.min(11, a + 1)], g) - 0.5; }, fondo = (u, v, w0 = 16) => { let w = w0; for (let i = 0; i < 400 && capuchaDe(u, v, w) > 0.03 && w > -3; i++) w -= Math.max(0.05, capuchaDe(u, v, w) * 0.6); return w; };
  const PF = [[-0.55, -2.6, '#0d3324'], [-0.42, -0.5, '#14573a'], [-0.18, 0.16, '#2f9a63'], [0.22, 0.34, '#3aa870'], [0.72, 0.22, '#2c8c59'], [1.12, 0.16, '#1f6f47'], [1.2, -0.12, '#0f4a30']], P3 = [], Q = [], I = [];
  for (let i = 0; i <= n; i++) { const s = i / n, p = C3.getPointAt(s), d = C3.getTangentAt(s), nx = -d.y, ny = d.x, sg = nx * p.x + ny * (p.y + 3) > 0 ? 1 : -1, an = 1 + onda(s) * 0.55, W = fondo(p.x + nx * sg * 0.5, p.y + ny * sg * 0.5) + onda((s * 1.7) % 1) * 0.3; PF.forEach(([a, b, c]) => { const u = p.x + nx * sg * a * an, v = p.y + ny * sg * a * an, w = a > 0.5 ? Math.max(fondo(u, v, W + 3) + b, W - 1.6) : W + b * (b < -1 ? 1 : an); P3.push(...alMundo(u, v, w)); const q = new T.Color(c).multiplyScalar(0.92 + onda((s * 3.1) % 1) * 0.3); Q.push(q.r, q.g, q.b); }); }
  const k = PF.length; ANCLAS.ribete = Array.from({ length: n + 1 }, (_, i) => P3.slice((i * k + 3) * 3, (i * k + 3) * 3 + 3)); for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; I.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P3, 3)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal, o = alMundo(0, -2, -4); let s = 0; for (let i = 0; i < N.count; i++) s += N.getX(i) * (P3[i * 3] - o[0]) + N.getY(i) * (P3[i * 3 + 1] - o[1]) + N.getZ(i) * (P3[i * 3 + 2] - o[2]); if (s < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) [x[i + 1], x[i + 2]] = [x[i + 2], x[i + 1]]; g.computeVertexNormals(); } } m.pon(g, new Float32Array(Q));
  for (let i = 3; i < n - 2; i += 4) { const a = (i * k + 4) * 3, b = ((i + 2) * k + 4) * 3, ad = alMundo(0, 0, 0.09), o0 = alMundo(0, 0, 0), f = [0, 1, 2].map((e) => ad[e] - o0[e]); m.tubo([[0, 1, 2].map((e) => P3[a + e] + f[e]), [0, 1, 2].map((e) => P3[b + e] + f[e])], 0.07, '#e9d6a6', { n: 5, tramos: 1 }); }
}
function trono(m) {
  const H = '#c4d2cc', O = '#8fa39b';
  m.bloque(36, 13, 26, O, { x: CX, y: 13, z: -2, r: 0.5 });
  for (const x of [7.8, 46.2]) {
    m.bloque(8.4, 19, 29, H, { x, y: 17, z: 3.6, r: 0.4 }).bloque(10, 2.6, 31, O, { x, y: 26, z: 3.8, r: 0.5 }).bloque(10, 18, 3.2, O, { x, y: 16, z: 18, r: 0.4 }).bloque(11, 4.8, 33, O, { x, y: 9, z: 4, r: 0.6 });
    // El frente del brazo: una ojiva calada y sus clavos.
    m.bloque(10.3, 0.5, 31.3, '#e9c98a', { x, y: 24.6, z: 3.8, r: 0.15 }).bloque(11.2, 0.5, 33.2, '#e9c98a', { x, y: 11.5, z: 4, r: 0.15 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.esfera(0.42, H, { x: x + s * 4.4, y: 13.6 + i * 2, z: 19.65, n: 7 });
    m.bloque(6, 11, 0.5, H, { x, y: 15.4, z: 19.7, r: 0.2 }).pon(new T.TorusGeometry(2.1, 0.35, 6, 20), O, { x, y: 17.6, z: 20.1 }).pon(new T.CylinderGeometry(0.9, 0.9, 0.7, 8), H, { x, y: 17.6, z: 20.1, rx: Math.PI / 2 }); for (const [u, v] of [[-2.3, 10.8], [2.3, 10.8], [-2.3, 20], [2.3, 20]]) m.esfera(0.42, H, { x: x + u, y: v, z: 20, n: 7 });
  }
  // El respaldo: una hoja de hierro que acaba en punta, con sus nervios, y las agujas.
  const f = new T.Shape(); [[-18.4, 4], [18.4, 4], [18.4, 41.5], [0, 59], [-18.4, 41.5]].forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); const ojo = new T.Path(); ojo.absellipse(0, 46, 5.4, 5.4, 0, ARO, true); f.holes.push(ojo);
  m.placa(f, 3.2, O, { x: CX, z: -17.2, bisel: 0.2, curva: 28 });
  for (let i = -3; i <= 3; i++) { const x = i * 4.7, h = 56.4 - Math.abs(x) * 0.95; if (i) { m.bloque(1.2, h - 4, 5.2, H, { x: CX + x, y: (h + 4) / 2, z: -15.6, r: 0.2 }).pon(new T.ConeGeometry(0.9, 3, 4), H, { x: CX + x, y: h + 1.4, z: -15.6, ry: Math.PI / 4 }); } }
  for (const z of [-13.6, -17.8]) { m.pon(new T.TorusGeometry(5.7, 0.62, 8, 36), H, { x: CX, y: 46, z }).pon(new T.TorusGeometry(2, 0.34, 6, 20), H, { x: CX, y: 46, z }); for (let i = 0; i < 8; i++) { const a = (i / 8) * ARO; m.bloque(0.5, 3.6, 0.5, H, { x: CX + Math.sin(a) * 3.8, y: 46 + Math.cos(a) * 3.8, z, rz: -a, r: 0.1 }); } }
  for (const [x, z, g, h, p] of AGUJAS) {
    const r = g * 1.3; m.cil(r, r * 0.92, h - 4, [O, H], { x, y: (h + 4) / 2, z, n: 8 }).cil(r * 1.25, r * 1.25, 0.9, O, { x, y: h - 0.4, z, n: 8 }).cil(r * 1.18, r * 1.18, 0.7, O, { x, y: h * 0.66, z, n: 8 }).cil(r, 0.05, p - h, [H, '#e6efe9'], { x, y: (h + p) / 2, z, n: 8 });
    for (let i = 0; i < 4; i++) { const a = (i / 4) * ARO + 0.785; m.pon(new T.ConeGeometry(0.42, 2.6, 4), H, { x: x + Math.cos(a) * r * 1.12, y: h + 1.2, z: z + Math.sin(a) * r * 1.12 }); }
  }
  for (const l of [-1, 1]) for (const u of [11, 17.6]) { const s = new T.Shape(); [[0, 4], [u > 12 ? -9 : -15, 4], [u > 12 ? -6 : -10, 14], [-3.4, 28], [0, u > 12 ? 38 : 45]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); m.placa(s, 1.6, O, { x: CX + l * u + 0.8, z: -16.6, ry: -Math.PI / 2, bisel: 0.12 }); }
}
/** Un punto de la cadena tensa y su inclinación. */
const enCadena = (s) => { const L = CUELGA, q = s * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), a = L[i], b = L[i + 1]; return [mezcla(a[0], b[0], q - i), mezcla(a[2], b[2], q - i), Math.atan2(b[2] - a[2], b[0] - a[0])]; };
/** Lo que el rey lleva puesto: broches con cadena, cinturón con hebilla y los clavos de la máscara. */
function prendas(m) {
  const B = '#e9c98a', B2 = '#b98f52', H = '#dfe9e4';
  for (const { x, y, z, a } of BROCHES) m.en({ x, y, z, ry: a, rx: -0.26 }, () => { m.pon(new T.CylinderGeometry(3.9, 4.1, 1.6, 32), B2, { rx: Math.PI / 2 }).pon(new T.TorusGeometry(3.55, 0.5, 8, 36), B, { z: 0.8 }).pon(new T.TorusGeometry(2.2, 0.22, 6, 28), B, { z: 0.9 }).pon(new T.CylinderGeometry(1.5, 1.7, 1.1, 8), B, { z: 1, rx: Math.PI / 2 }); for (let i = 0; i < 12; i++) { const g = (i / 12) * ARO; m.esfera(0.26, B, { x: Math.sin(g) * 2.86, y: Math.cos(g) * 2.86, z: 0.86, n: 6 }); } });
  // La cadena: dos filas de eslabones, de broche a broche; encima van los tablones (remiendo-camino.js).
  for (const lz of [1.55, -1.55]) for (let i = 0, n = 14; i < n; i++) { const [x, y, a] = enCadena((i + 0.5) / n), g = new T.TorusGeometry(0.62, 0.24, 6, 14); g.scale(1.42, 1, 1); m.en({ x, y: y - 0.72, z: 8.6 + lz, rz: a }, () => m.pon(g, B, { rx: i % 2 ? Math.PI / 2 : 0.2 })); }
  for (const [x, y, l] of [[18, 35.3, -1], [37, 37.5, 1]]) for (const lz of [1.55, -1.55]) m.tubo([[x, y, 8.6 + lz], [x + l * 1.6, y + 0.5, 7.4 + lz * 0.7], [x + l * 2.6, y + 1.4, 5.6]], 0.3, B2, { n: 6, tramos: 6 });
  // Los miradores: medio disco de hierro al pie de cada broche, con su canto de oro y sus tornapuntas.
  for (const [x, y, z] of [[15.4, 35.9, 7.6], [39.4, 38.45, 7.6]]) { m.pon(new T.CylinderGeometry(3.7, 3.4, 0.6, 24), B2, { x, y: y - 0.42, z }).pon(new T.TorusGeometry(3.66, 0.2, 6, 30), B, { x, y: y - 0.2, z, rx: Math.PI / 2 }); for (const l of [-1, 1]) { const X = x + l * 1.9; let zp = z + 4; for (let i = 0; i < 200 && piel(X, y - 3.6, zp) > 0; i++) zp -= 0.06; zp = Math.min(zp, z + 0.4); const s = new T.Shape(); s.moveTo(-0.7, -0.6); s.lineTo(z + 2.5 - zp, -0.6); s.quadraticCurveTo(z + 2.4 - zp, -1.7, (z - zp) * 0.45 + 0.5, -2.2); s.quadraticCurveTo(0.35, -3, 0.2, -4.4); s.lineTo(-0.7, -4.4); m.placa(s, 0.55, B2, { x: X + 0.27, y, z: zp, ry: -Math.PI / 2, bisel: 0.08 }).cil(0.34, 0.34, 0.95, B, { x: X, y: y - 1.1, z: z + 1.75, rz: Math.PI / 2, n: 10 }); } }
  const c = new T.Shape(); c.absellipse(0, 0, 13.2, 10.2, 0, ARO); const h = new T.Path(); h.absellipse(0, 0, 11.4, 8.4, 0, ARO, true); c.holes.push(h); m.placa(c, 3, '#6b4a2f', { x: CX, y: 28.5, z: -4.4, rx: Math.PI / 2, curva: 30 }); for (const y of [28.55, 25.5]) { const e = new T.TorusGeometry(1, 0.03, 5, 40); e.scale(13.3, 10.3, 10); m.pon(e, B2, { x: CX, y, z: -4.4, rx: Math.PI / 2 }); }
  // La hebilla, abierta: el marco de oro es la puerta del taller, y su hebijón, el palo del toldo.
  const s = new T.Shape(); s.moveTo(-3.2, -2.4); s.lineTo(3.2, -2.4); s.lineTo(3.2, 2.4); s.lineTo(-3.2, 2.4); const k = new T.Path(); k.moveTo(-2.3, -1.9); k.lineTo(-2.3, 1.55); k.lineTo(2.3, 1.55); k.lineTo(2.3, -1.9); s.holes.push(k); m.placa(s, 1.3, B, { x: CX, y: 26.6, z: 5.7, bisel: 0.2 }).cil(0.24, 0.24, 5.9, B, { x: CX, y: 27.95, z: 7.25, rz: Math.PI / 2, n: 8 }).esfera(0.36, B, { x: CX - 3, y: 27.95, z: 7.25, n: 8 }).esfera(0.36, B, { x: CX + 3, y: 27.95, z: 7.25, n: 8 });
  void H;
}
export function hierros() {
  const q = junta3([cocida(2), cocida(3), cocida(4)]), m = new Modelo(), rr = new Modelo(), R2 = []; trono(m); prendas(m); m.detalle = 1; rostro(rr);
  // El guantelete de la mano abierta: tres vueltas de placa en el puño, para que se lea armadura y no torre.
  for (const [y, r] of [[44.4, 4.1], [40.6, 5], [36.6, 6.5]]) { const k = tope((44.6 - y) / 8.6); const o = new T.TorusGeometry(r, 0.42, 7, 36); o.rotateX(Math.PI / 2); R2.push([o, mezcla(52.4, 52, k), y, mezcla(7.4, 5.6, k)]); } for (const [o, x, y, z] of R2) rr.pon(o, '#ffffff', { x, y, z });
  const g = m.geometria(), A = g.attributes; const luz = (x, y, z) => mezcla(0.5, 1, tope((y - 6) / 22)) * (z < -12 && z > -14.6 && Math.abs(x - CX) < 17 ? 0.6 : 1); void A;
  return mallaCon(q, (x, y, z, a, b, c) => { const ma = cara(x, y, z) < 0.6 && x < 40 && x > 16 && y > 35; return [ma ? 0 : canto(manos, x, y, z, a, b, c), ma ? 1 : 0.6, 0, sombraEn(x, y, z, a, b, c)]; }, hierroMate(), [[g, (x, y, z) => { const b = BROCHES.find((q) => Math.hypot(q.x - x, q.y - y, q.z - z) < 4.6); if (!b) return [0, 0, 0, luz(x, y, z)]; const r = Math.hypot((x - b.x) * 1.05, y - b.y); return [0, 0, 0, r > 3.75 ? 0.62 : r > 3.05 ? 1 : r > 2.45 ? 0.58 : r > 1.95 ? 0.95 : r > 1.6 ? 0.5 : 1]; }], [rr.geometria(), (x, y, z) => { const q = enCabeza(x, y, z); return [0, x > 42 ? 0.6 : Math.hypot(q[0] / 1.35, (q[1] + 1.75) / 0.75) < 1 && q[2] > 4.6 ? 0.36 : 1.4, 0, 1]; }]]);
}
/** Lo que alumbra por dentro: los ojos, el vitral del respaldo y el hilo del puente. De día se ve; de noche manda. */
export function brasas() {
  const m = new Modelo(), HI = '#4dffa6';
  m.pon(new T.CylinderGeometry(5.3, 5.3, 0.5, 28), '#1fae74', { x: CX, y: 46, z: -15.6, rx: Math.PI / 2 });
  // El hilo que sale del carrete de la abuela, sigue el borde del camino y llega al ruedo de la capa. El carrete, lleno de hilo.
  const [cx, cz] = CARRETE, cy = altura(cx, cz); m.torno([[0.42, 0.28], [0.92, 0.36], [1, 0.8], [1.02, 1.3], [1, 1.8], [0.92, 2.28], [0.42, 2.36]], '#2fd68c', { x: cx, y: cy, z: cz, n: 24 });
  // De la aguja baja a la orilla de adentro y se mete por debajo del camino: del otro lado sale ya cosido.
  const o = enOrilla(12.6), p = enLargo(12.6).p, L = [...ENHEBRA.map(([a, b, c]) => [cx + a, cy + b, cz + c]), [2 * p.x - o[0], p.y + 0.02, 2 * p.z - o[2]]]; cuerda(m, L, 0.14, ['#0f8f58', '#7dffc0'], { n: 9, tramos: 60, vuelta: 5 });
  return new T.Mesh(m.geometria(), mate({}, { cabeza: `${RUIDO}\n${HILADO}`, color: 'if (diffuseColor.g > max(diffuseColor.r, diffuseColor.b)*1.12) diffuseColor.rgb = hilado(diffuseColor.rgb, vMundo.y*.38 + vMundo.x*.1, vMundo.y); vec2 ca = vMundo.xz - vec2(' + `${cx.toFixed(2)}, ${cz.toFixed(2)}` + '); if (vMundo.y < 9. && length(ca) < 1.06) { float f = fract(vMundo.y*6.5 + atan(ca.y, ca.x)*.159 + ruido(vec2(atan(ca.y, ca.x)*2., vMundo.y*3.))*.25) - .5; diffuseColor.rgb *= .52 + .66*(1. - 4.*f*f); }', brillo: 'outgoingLight = vMundo.y > 20. ? diffuseColor.rgb*(.80 + .75*uNoche) : mix(outgoingLight*.92 + diffuseColor.rgb*.22, diffuseColor.rgb*1.5, uNoche);' }));
}
/** La bruma a la altura de las rodillas: jirones de luz suave, siempre de cara. Una llamada. */
export function brumaDelRey() {
  const L = [[-14, 17, 6, 15, 4.2], [68, 17.5, 10, 14, 4.4], [-22, 9, 36, 13, 3.4], [76, 9, 32, 14, 3.6], [6, 15.4, 34, 9, 2.4], [48, 15.8, 38, 8, 2.2]], P = [], U2 = [], I = [];
  L.forEach(([x, y, z, w, h], k) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, z); U2.push(a, b, w + k * 0.001, h); } const q = k * 4; I.push(q, q + 1, q + 2, q, q + 2, q + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('e', new T.Float32BufferAttribute(U2, 4)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uNiebla: U.uNiebla }, vertexShader: 'attribute vec4 e; varying vec2 vU; varying float vK; void main(){ vU = e.xy; vK = position.x; vec3 f = normalize(position - cameraPosition), r = normalize(cross(f, vec3(0.,1.,0.))), u = cross(r, f); gl_Position = projectionMatrix*viewMatrix*vec4(position + r*e.x*e.z + u*e.y*e.w - f*3., 1.); }',
    fragmentShader: `varying vec2 vU; varying float vK; uniform float uTiempo, uNoche; uniform vec3 uNiebla; ${RUIDO} void main(){ float n = fbm(vec2(vU.x*1.5 + vK + uTiempo*.018, vU.y*1.1 + vK)), a = smoothstep(1., .1, length(vU*vec2(1., 1.05)))*smoothstep(.28, .68, n); gl_FragColor = vec4(mix(vec3(.98,1.,.98), mix(uNiebla, vec3(.55,.80,.90), .4), uNoche), a*.62*(1. - .35*uNoche));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = 6; o.frustumCulled = false; return o;
}
