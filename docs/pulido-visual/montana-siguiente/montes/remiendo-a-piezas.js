// Las piezas de «la capa»: la colcha de mundos, el hierro del rey, su trono, los broches con su cadena, el puente de hilo y el agua del regazo.
const { cuerpo, piel, verde, tela, cara, manos, enCabeza, alMundo, mascaraDe, lisa, capuchaDe, BROCHES, AGUJAS, CX } = SUYO;
/** Cuánta luz le llega a cada punto: lo que tiene cerca la tapa. */
const sombraEn = (x, y, z, a, b, c) => { let s = 0; for (const h of [0.9, 2.4, 5]) s += Math.max(0, h - cuerpo(x + a * h, y + b * h, z + c * h)) / h / 3; return Math.max(0.12, 1 - 1.15 * Math.min(1, s)); };
/** Cuánto dobla hacia afuera: el canto de una placa se gasta y brilla. */
const canto = (f, x, y, z, a, b, c, h = 0.42) => tope((f(x - a * h, y - b * h, z - c * h) + h * 0.86) / (h * 0.62));
const junta3 = (l) => { const r = { P: [], N: [], I: [] }; for (const q of l) { const b = r.P.length / 3; for (const v of q.P) r.P.push(v); for (const v of q.N) r.N.push(v); for (const v of q.I) r.I.push(v + b); } return r; };
/** La capa. `dato`: ¿tela verde?, nieve de la capucha, -, luz. */
let MALLA = null;
function capaDeMundos() {
  const quieta = [[rellanos.cabana, 4.4, 7], [rellanos.cumbre, 2.4, 6], [rellanos.osos, 4.6, 8]], con = conRepisa(piel, { quieta, alto: 3.4, medio: 1.4, grueso: 1.3 }), F = (x, y, z) => (x > 41 && y > 35 ? piel(x, y, z) : con(x, y, z)), q = junta3([cuaja(F, [-36, 6, -48, 90, 38.8, 49], 0.8, 1.7, 0), cuaja(F, [-2, 38, -20, 58, 63, 18], 0.42, 1.7, 1)]); MALLA = { q: { P: q.P.slice(), N: q.N.slice(), I: q.I.slice() }, F };
  return mallaCon(q, (x, y, z, a, b, c) => [0, 0, 0, sombraEn(x, y, z, a, b, c)], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${TELA}`,
    color: `vec3 P = vMundo; Tela te = remiendo(P, nm); float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17); vec3 b = te.c; float hi = te.hilo;
      // La nieve de la capucha y de los hombros.
      float ni = smoothstep(.34, .46, nm.y + (hn - .5)*.5 + (hf - .5)*.12)*smoothstep(50., 53.5, P.y + (hn - .5)*4.); b = mix(b, mix(vec3(.72,.83,.94), vec3(.98,.99,1.), hf*.5 + .5*nm.y), ni);
      b *= mix(.30, 1., vDato.w); b = mix(b, mix(vec3(.46,.82,.60), HILO, uNoche), hi*mix(.75, .95, uNoche));
      diffuseColor.rgb = b;`,
    normal: 'nm = normalize(nm + te.borde*.6);',
    brillo: `${LUNA} outgoingLight += HILO*(hi*(.05 + 1.05*uNoche) + te.luz*(.03 + .42*uNoche)) + te.brasa*mix(.4, 1., vDato.w); outgoingLight += diffuseColor.rgb*vec3(.55,.95,.80)*uNoche*(.30*smoothstep(-.4, .7, nm.y) + .42*smoothstep(40., 14., P.y)*smoothstep(-.6, .5, nm.z) + 1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.)));`,
  }));
}
/** Los tres metales: el hierro oscuro del trono, el acero claro de la máscara y los guanteletes (`dato.y`: 1 y .6) y el oro de los broches (se reconoce por su color). Reflejan el cielo. En la máscara, además, las juntas, la sombra de las cuencas y la luz del fondo de los ojos. */
const F1 = (n) => n.toFixed(4), [HA, HB, HC] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => { const o = enCabeza(0, 0, 0), p = enCabeza(...e); return p.map((n, i) => n - o[i]); }), H0 = enCabeza(0, 0, 0);
const hierroMate = () => mate({}, {
  cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform vec3 uLuz, uLuzDe; ${RUIDO}
    float tramo(vec2 p, vec2 a, vec2 b){ vec2 e = b - a, q = p - a; return length(q - e*clamp(dot(q, e)/dot(e, e), 0., 1.)); }
    vec3 deCara(vec3 P){ return vec3(${[0, 1, 2].map((i) => `dot(P, vec3(${F1(HA[i])}, ${F1(HB[i])}, ${F1(HC[i])})) + ${F1(H0[i])}`).join(', ')}); }`,
  color: `vec3 P = vMundo; float hf = ruido(P.xy*1.7 + P.z), hg = ruido(P.xy*.33 + P.z*.21), ry = ruido(vec2(P.x*2.6 + P.z*2.1, P.y*.22)); vec3 ti = diffuseColor.rgb; float fil = vDato.x, claro = smoothstep(.3, .6, vDato.y), masc = step(.9, vDato.y)*step(vDato.y, 1.2), oro = smoothstep(1.45, 1.8, ti.r/max(ti.b, .01))*step(vDato.y, .1)*step(.3, ti.r), cue = smoothstep(1.45, 1.8, ti.r/max(ti.b, .01))*step(vDato.y, .1)*step(ti.r, .3);
    vec3 osc = ti*mix(vec3(.070,.096,.092), vec3(.150,.186,.180), hg*.7 + hf*.3), ace = mix(vec3(.40,.44,.46), vec3(.70,.74,.76), hg*.45 + ry*.40 + .15); ace = mix(ace, vec3(.36,.34,.31), smoothstep(.62, .82, ruido(P.xy*.9 + 7.))*.22);
    diffuseColor.rgb = mix(osc*(.86 + .24*smoothstep(.35, .75, ry)), ace*mix(.72, 1., step(.9, vDato.y)), claro); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.36,.165,.028), vec3(.80,.44,.085), .25 + .6*hg + .2*hf), oro); diffuseColor.rgb = mix(diffuseColor.rgb, ti*(.75 + .5*hg), cue); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.030,.150,.105), vec3(.13,.24,.20), claro)*(1. - oro) + oro*vec3(.35,.17,.04), (1. - vDato.w)*.55)*mix(.30, 1., vDato.w); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.46,.53,.51), vec3(.90,.93,.94), claro), fil*.7*(1. - masc)*(1. - oro));
    float hueco = 0., ojo = 0., halo = 0.; if (masc > .5) { vec3 q = deCara(P); vec2 p = vec2(abs(q.x), q.y); float w = max(fwidth(P.x) + fwidth(P.y), .01)*.7, fr = step(1., q.z);
      float cu = max((length((p - vec2(3.15, .60))/vec2(2., 1.75)) - 1.)*1.75, (p.y - 1.15 - .43*(p.x - 1.1))*.92), bo = max(p.x - 2.55 + (p.y + 5.3)*.16, abs(p.y + 5.3 + p.x*p.x*.03) - 1.12); hueco = smoothstep(.10 + w, .10 - w, cu)*fr;
      float li = min(min(min(tramo(p, vec2(1.5,2.9), vec2(1.62,4.2)), tramo(p, vec2(1.62,4.2), vec2(1.35,5.9))), min(tramo(p, vec2(1.8,-1.25), vec2(3.05,-2.3)), min(tramo(p, vec2(3.05,-2.3), vec2(3.85,-3.9)), tramo(p, vec2(3.85,-3.9), vec2(3.6,-6.3))))), min(tramo(p, vec2(5.05,.2), vec2(5.85,-1.6)), min(tramo(p, vec2(5.85,-1.6), vec2(5.75,-4.)), tramo(p, vec2(5.75,-4.), vec2(4.7,-6.6)))));
      float ju = smoothstep(.085 + w, .085 - w*.4, li)*fr*(1. - hueco); diffuseColor.rgb *= 1. - .30*smoothstep(.42, .10, li)*fr; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030,.042,.042), ju*.92);
      diffuseColor.rgb *= 1. - .45*smoothstep(1.1, .0, cu)*fr*smoothstep(1.4, .2, p.y - .43*p.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.006,.012,.011), hueco); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.010,.018,.017), smoothstep(.06 + w, .06 - w, bo)*fr*.95);
      float e = length((p - vec2(3.0, .42))*vec2(1., 1.12)); ojo = hueco*smoothstep(mix(.42, .72, uNoche) + w, mix(.42, .72, uNoche) - w - .10, e); halo = hueco*exp(-e*mix(2.6, 1.05, uNoche)) + (1. - hueco)*fr*exp(-max(cu, 0.)*1.5)*uNoche*.55; hueco = max(hueco, smoothstep(.06, -.06, bo)*fr); }
    float nv = smoothstep(.62, .78, nm.y + (hf - .5)*.3)*smoothstep(44., 50., P.y)*(1. - claro); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.92,.98), nv*.85);`,
  brillo: `{ vec3 V = normalize(cameraPosition - vMundo), n = normalize((vec4(normal, 0.)*viewMatrix).xyz), R = reflect(-V, n); float fr = pow(1. - max(dot(n, V), 0.), 3.), ci = smoothstep(-.12, .62, R.y), or = exp(-pow((R.y - .06)*5., 2.));
    vec3 ce = mix(vec3(.02,.07,.055), mix(uNiebla, vec3(1.), .30), ci) + mix(uNiebla, vec3(1.), .4)*or*.35, tin = mix(mix(vec3(1.), normalize(ti + .01)*1.7, .6), vec3(1.), claro); tin = mix(tin, vec3(1.9,1.12,.34), oro);
    outgoingLight += (ce*(.20 + .60*fr + .10*claro + .16*oro)*(1. - .62*uNoche)*(1. - .8*cue) + uLuz*pow(max(dot(R, normalize(uLuzDe)), 0.), 22.)*(.62 + .5*oro)*(1. - .5*uNoche) + vec3(.05,.26,.17)*fr*uNoche)*vDato.w*tin*(1. - hueco); outgoingLight += diffuseColor.rgb*vec3(.30,.44,.62)*uNoche*claro*(.35 + .65*max(n.y*.5 + n.x*.4 + .3, 0.));
    outgoingLight += vec3(.26,1.,.56)*(ojo*mix(1.05, 2.1, uNoche) + halo*mix(.20, .62, uNoche)) + vec3(.6,1.,.8)*ojo*ojo*uNoche*.7; }`,
});
/** Una pieza en el marco de la cabeza: sus puntos, en metros de la cara. */
const enLaCara = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...alMundo(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
const enMascara = (u, v) => { let w = 13; for (let i = 0; i < 300 && lisa(u, v, w) > 0.02; i++) w -= Math.max(0.03, lisa(u, v, w) * 0.6); return w; };
/** Lo que lleva la máscara encima: los remaches de la orilla, la rejilla con su marco y la nariz. Va de acero claro. */
function rostro(m) {
  const en = (u, v, mas = 0) => alMundo(u, v, enMascara(u, v) + mas), A = '#ffffff';
  for (const l of [-1, 1]) for (const [u, v] of [[2.7, 5.1], [4.5, 4.3], [5.75, 2.7], [6.15, 0.2], [6.05, -2.2], [4.75, -2.7], [5.5, -4.7], [4.5, -7]]) { const [x, y, z] = en(u * l, v); m.pon(new T.SphereGeometry(0.4, 10, 7), A, { x, y, z }); } { const [x, y, z] = en(0, -7.5); m.pon(new T.SphereGeometry(0.4, 10, 7), A, { x, y, z }); }
  const marco = []; for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const [u0, v0] = [a, b], [u1, v1] = a === b ? [a, -b] : [-a, b]; for (let i = 0; i < 8; i++) { const s = i / 8, h = mezcla(v0, v1, s), an = mezcla(u0, u1, s) * (2.6 - h * 0.2); marco.push(en(an, -5.3 + h * 1.16 - an * an * 0.03, 0.02)); } } m.tubo(marco, 0.25, A, { n: 7, tramos: 72, cerrado: true });
  for (let i = -3; i <= 3; i++) m.tubo([-1, -0.33, 0.33, 1].map((h) => { const u = i * (0.67 - h * 0.05); return en(u, -5.3 + h * 1.12 - u * u * 0.03, -0.12); }), 0.17, A, { n: 6, tramos: 6, tapas: false });
  const g = new T.SphereGeometry(1, 22, 14); g.scale(1.45, 0.98, 0.95); g.translate(0, -1.5, enMascara(0, -1.5) + 0.05); m.pon(enLaCara(g), '#9aa6ac');
}
/** El borde de la capucha: un ribete grueso, que dibuja el pico alrededor de la cara. */
function ribete(m) {
  const P = [], ancho = (v) => (v > -2 ? 7 * tope(1 - ((v + 2) / 9) ** 1.7) ** 0.72 : 7 - 0.03 * (v + 2) ** 2) + 0.25; for (let i = 0; i <= 26; i++) { const v = 6.95 - 17.6 * (1 - i / 26) ** 1.5; P.push([ancho(v), v]); } const T2 = [...P, [0, 7.5], ...P.slice().reverse().map(([u, v]) => [-u, v])];
  m.tubo(T2.map(([u, v]) => { let w = 16; for (let i = 0; i < 400 && capuchaDe(u * 1.02, v + (v > 5 ? 0.3 : 0), w) > 0.03 && w > -2; i++) w -= Math.max(0.05, capuchaDe(u * 1.02, v + (v > 5 ? 0.3 : 0), w) * 0.6); return alMundo(u, v, w - 0.12); }), 0.46, '#35985f', { n: 7, tramos: 130 });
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
/** Lo que el rey lleva puesto: broches con cadena, cinturón con hebilla y los clavos de la máscara. */
function prendas(m) {
  const B = '#e9c98a', B2 = '#b98f52', H = '#dfe9e4';
  for (const { x, y, z, a } of BROCHES) m.en({ x, y, z, ry: a, rx: -0.26 }, () => { m.pon(new T.CylinderGeometry(3.9, 4.1, 1.6, 32), B2, { rx: Math.PI / 2 }).pon(new T.TorusGeometry(3.55, 0.5, 8, 36), B, { z: 0.8 }).pon(new T.TorusGeometry(2.2, 0.22, 6, 28), B, { z: 0.9 }).pon(new T.CylinderGeometry(1.5, 1.7, 1.1, 8), B, { z: 1, rx: Math.PI / 2 }); for (let i = 0; i < 12; i++) { const g = (i / 12) * ARO; m.esfera(0.26, B, { x: Math.sin(g) * 2.86, y: Math.cos(g) * 2.86, z: 0.86, n: 6 }); } });
  for (let i = 0; i < 13; i++) { const t = (i + 0.5) / 13, s = t * 2 - 1, g = new T.TorusGeometry(0.62, 0.25, 6, 14); g.scale(1.45, 1, 1); m.en({ x: CX + s * 8.6, y: 33.6 + 4 * s * s, z: 5.6 - 1.4 * s * s + 0.4, rz: s * 0.75 }, () => m.pon(g, B, { rx: i % 2 ? Math.PI / 2 : 0.2 })); }
  const c = new T.Shape(); c.absellipse(0, 0, 13.2, 10.2, 0, ARO); const h = new T.Path(); h.absellipse(0, 0, 11.4, 8.4, 0, ARO, true); c.holes.push(h); m.placa(c, 3, '#6b4a2f', { x: CX, y: 28.5, z: -4.4, rx: Math.PI / 2, curva: 30 }); for (const y of [28.55, 25.5]) { const e = new T.TorusGeometry(1, 0.03, 5, 40); e.scale(13.3, 10.3, 10); m.pon(e, B2, { x: CX, y, z: -4.4, rx: Math.PI / 2 }); }
  const s = new T.Shape(); s.moveTo(-2.7, -2.1); s.lineTo(2.7, -2.1); s.lineTo(2.7, 2.1); s.lineTo(-2.7, 2.1); const k = new T.Path(); k.moveTo(-1.5, -1); k.lineTo(-1.5, 1); k.lineTo(1.5, 1); k.lineTo(1.5, -1); s.holes.push(k); m.placa(s, 0.9, B, { x: CX, y: 27, z: 5.4, bisel: 0.2 }).bloque(0.5, 2.6, 0.5, B, { x: CX - 0.2, y: 27, z: 6.5, r: 0.1 });
  void H;
}
function hierros() {
  const q = junta3([cuaja(cara, [16.4, 35.4, -6, 38, 56, 11.4], 0.24, 1.7, 2), cuaja(manos, [0.4, 20.6, 2.6, 16, 33.6, 23], 0.26, 1.7, 3), cuaja(manos, [43.4, 34.6, -8, 67, 57, 16.6], 0.26, 1.7, 4)]), m = new Modelo(), rr = new Modelo(), R2 = []; trono(m); prendas(m); m.detalle = 1; rostro(rr);
  // El guantelete de la mano abierta: tres vueltas de placa en el puño, para que se lea armadura y no torre.
  for (const [y, r] of [[44.4, 4.1], [40.6, 5], [36.6, 6.5]]) { const k = tope((44.6 - y) / 8.6); const o = new T.TorusGeometry(r, 0.42, 7, 36); o.rotateX(Math.PI / 2); R2.push([o, mezcla(52.4, 52, k), y, mezcla(7.4, 5.6, k)]); } for (const [o, x, y, z] of R2) rr.pon(o, '#ffffff', { x, y, z });
  const g = m.geometria(), A = g.attributes; const luz = (x, y, z) => mezcla(0.5, 1, tope((y - 6) / 22)) * (z < -12 && z > -14.6 && Math.abs(x - CX) < 17 ? 0.6 : 1); void A;
  return mallaCon(q, (x, y, z, a, b, c) => { const ma = cara(x, y, z) < 0.6 && x < 40 && x > 16 && y > 35; return [ma ? 0 : canto(manos, x, y, z, a, b, c), ma ? 1 : 0.6, 0, sombraEn(x, y, z, a, b, c)]; }, hierroMate(), [[g, (x, y, z) => [0, 0, 0, luz(x, y, z)]], [rr.geometria(), (x, y, z) => { const q = enCabeza(x, y, z); return [0, x > 42 ? 0.6 : Math.hypot(q[0] / 1.6, (q[1] + 1.5) / 1.1) < 1 && q[2] > 5.6 ? 0.42 : 1.4, 0, 1]; }]]);
}
/** Lo que alumbra por dentro: los ojos, el vitral del respaldo y el hilo del puente. De día se ve; de noche manda. */
function brasas() {
  const m = new Modelo(), HI = '#4dffa6';
  m.pon(new T.CylinderGeometry(5.3, 5.3, 0.5, 28), '#1fae74', { x: CX, y: 46, z: -15.6, rx: Math.PI / 2 });
  const t = tramosDe('puente').at(-1); if (t) for (const l of [-1, 1]) m.tubo(Array.from({ length: 19 }, (_, i) => { const [x, y, z] = enTramo(t, i / 18, l * (0.95 + 0.12 * Math.sin(i * 2.1)), 0.02); return [x, y, z]; }), 0.27, HI, { n: 6, tramos: 40 });
  if (t) { const n = Math.round(largoDe(t) / 0.8); for (let i = 1; i < n; i++) { const a = enTramo(t, i / n, -1.1, 0.12), b = enTramo(t, i / n, 1.1, 0.12); m.tubo([a, b], 0.16, i % 2 ? HI : '#b8ffd9', { n: 5, tramos: 1 }); } }
  // El hilo que sale del carrete de la abuela, sigue el borde del camino y llega al ruedo de la capa. El carrete, lleno de hilo.
  const [cx, cz] = [-15.6, 100.6], cy = altura(cx, cz); m.torno([[0.42, 0.28], [0.92, 0.36], [1, 0.8], [1.02, 1.3], [1, 1.8], [0.92, 2.28], [0.42, 2.36]], (x, y) => (Math.floor((y - cy) * 5.5 + 20) % 2 ? '#6dffb8' : '#12804f'), { x: cx, y: cy, z: cz, n: 20 });
  const hasta = camino.findIndex((q) => SUYO.radio(q.p.x, q.p.z) < 78.5), L = [[cx + 0.9, cy + 0.9, cz + 0.4], [cx + 1.6, cy + 0.2, cz - 0.2]]; for (let i = 6; i <= hasta; i += 3) { const q = camino[i], l = -1.75 + 0.18 * Math.sin(i * 0.9), x = q.p.x + q.w.x * l, z = q.p.z + q.w.z * l; L.push([x, altura(x, z) + 0.12, z]); } m.tubo(L, 0.12, HI, { n: 5, tramos: L.length * 2 });
  return new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = diffuseColor.rgb*(.80 + .75*uNoche);' }));
}
/** Las puntadas: trozos de cuerda gruesa, sueltos e inclinados, que cruzan cada costura siguiendo el relieve. Se busca por dónde pasa la costura, triángulo a triángulo. */
function puntadas() {
  const m = new Modelo(), az = semilla(77), C = ['#e8d3a2', '#d9bf88', '#f2e2bb', '#cdb07a'], cada = 3.3, puestas = new Map(), k3 = (x, y, z) => `${Math.floor(x / 2)},${Math.floor(y / 2)},${Math.floor(z / 2)}`;
  const cerca = (x, y, z, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const q of puestas.get(k3(x + a * 2, y + b * 2, z + c * 2)) ?? []) if (Math.hypot(q[0] - x, q[1] - y, q[2] - z) < r) return true; return false; };
  const libre = (x, y, z) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.1 && Math.abs(c.p.y - y) < 2.6);
  /** Una puntada en `p`: `n`, hacia afuera; `s`, a lo largo de la costura; `baja` la pega a la tela. */
  const cose = (p, n, s, baja) => {
    const [x, y, z] = p; if (cerca(x, y, z, 2.5) || !libre(x, y, z)) return; const k = k3(x, y, z); puestas.set(k, [...(puestas.get(k) ?? []), p]);
    const c = [n[1] * s[2] - n[2] * s[1], n[2] * s[0] - n[0] * s[2], n[0] * s[1] - n[1] * s[0]], g = 0.5 + (az() - 0.5) * 0.16, d = c.map((q, i) => q * Math.cos(g) + s[i] * Math.sin(g)), L = 1.5 + az() * 0.2, P = [-1, -0.72, 0, 0.72, 1].map((t) => { const q = baja(x + d[0] * t * L, y + d[1] * t * L, z + d[2] * t * L, n), h = [-0.1, 0.13, 0.17, 0.13, -0.1][Math.round(t === -1 ? 0 : t === 1 ? 4 : t * 1.4 + 2)]; return [q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h]; });
    const co = C[Math.floor(az() * 4)], os = { '#e8d3a2': '#b89a62', '#d9bf88': '#a98a52', '#f2e2bb': '#c4a66e', '#cdb07a': '#9e7f4a' }[co]; m.tubo(P, 0.25 + az() * 0.03, (a, b, e) => (Math.floor(((a - x) * d[0] + (b - y) * d[1] + (e - z) * d[2]) * 2.6 + 40.3) % 2 ? co : os), { n: m.detalle < 1 ? 4 : 6, tramos: 11, tapas: false });
  };
  const largo = (x, y, z, lado) => { const a = x - 27, b = z + 5, r = Math.hypot(a, b); return lado ? r * 0.72 - y * 0.62 : Math.atan2(a, b) * mezcla(r, 40, 0.8); };
  const busca = (T1, baja) => { // cada triángulo: tres puntos y su normal
    const e = T1.p.map((q) => pedazoEn(...q)), [i, j] = e[0].T !== e[1].T ? [0, 1] : e[1].T !== e[2].T ? [1, 2] : [0, 2]; if (e[i].T === e[j].T) return; const A = REMIENDOS[e[i].a], B = REMIENDOS[e[j].a], K = [], lado = Math.abs(A[1] - B[1]) / Math.hypot((A[0] - B[0]) * 0.64, A[1] - B[1]) < 0.72;
    for (const [u, v] of [[0, 1], [1, 2], [2, 0]]) if (e[u].T !== e[v].T) { const s = e[u].d / (e[u].d + e[v].d || 1); K.push(T1.p[u].map((q, w) => mezcla(q, T1.p[v][w], s))); } if (K.length !== 2) return;
    const l0 = largo(...K[0], lado) / cada, l1 = largo(...K[1], lado) / cada; if (Math.floor(l0) === Math.floor(l1) || Math.abs(l0 - l1) > 1) return; const s = (Math.max(Math.floor(l0), Math.floor(l1)) - l0) / (l1 - l0), p = K[0].map((q, w) => mezcla(q, K[1][w], s)), di = K[1].map((q, w) => q - K[0][w]), L = Math.hypot(...di) || 1; cose(p, T1.n, di.map((q) => q / L), baja);
  };
  const { P, N, I } = MALLA.q, aTela = (x, y, z, n) => { for (let i = 0; i < 16; i++) { const d = piel(x, y, z); if (Math.abs(d) < 0.03) break; x -= n[0] * d; y -= n[1] * d; z -= n[2] * d; } return [x, y, z]; };
  for (let i = 0; i < I.length; i += 3) { const q = [I[i], I[i + 1], I[i + 2]], p = q.map((k) => [P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]); if (p.some((v) => v[1] < 6.4)) continue; const n = [0, 1, 2].map((e) => q.reduce((s, k) => s + N[k * 3 + e], 0)), L = Math.hypot(...n) || 1; busca({ p, n: n.map((v) => v / L) }, aTela); }
  // En el ruedo la tela ya es tierra: se busca sobre el suelo, y también se cose la orilla.
  const nor = (x, z) => { const a = altura(x - 0.6, z) - altura(x + 0.6, z), b = altura(x, z - 0.6) - altura(x, z + 0.6), L = Math.hypot(a, 1.2, b); return [a / L, 1.2 / L, b / L]; }, aSuelo = (x, _y, z) => [x, altura(x, z), z], G2 = 1.4, H = new Map(), alt = (i, j) => { const k = i * 1000 + j; if (!H.has(k)) H.set(k, altura(i * G2, j * G2)); return H.get(k); };
  for (let i = -38; i < 80; i++) for (let j = -20; j < 56; j++) { const x = i * G2, z = j * G2, r = SUYO.radio(x, z); if (r > 77.6 || r < 40 || SUYO.capa(x, z) > 7.6) continue; const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a * G2, alt(a, b), b * G2]); if (p.some((v) => v[1] < 1.3)) continue; const n = nor(x + 0.7, z + 0.7); busca({ p: [p[0], p[1], p[2]], n }, aSuelo); busca({ p: [p[0], p[2], p[3]], n }, aSuelo); }
  let pa = null; for (let a = -1.5; a < 1.62; a += 0.004) { let r = 50; while (r < 92 && SUYO.radio(27 + Math.sin(a) * r, -5 + Math.cos(a) * r) < 77.9) r += 0.4; const x = 27 + Math.sin(a) * r, z = -5 + Math.cos(a) * r; if (pa && Math.hypot(x - pa[0], z - pa[1]) < cada) continue; const y = altura(x, z); if (y < 1.3 || SUYO.cauce?.(x, z) > 0.2 || (Math.abs(x - 27) < 3 && z > 60)) { pa = [x, z]; continue; } if (pa) { const s = [x - pa[0], 0, z - pa[1]], L = Math.hypot(...s) || 1; if (L < 6) cose([x, y, z], nor(x, z), s.map((q) => q / L), aSuelo); } pa = [x, z]; }
  const o = new T.Mesh(m.geometria(), mate({}, { cabeza: RUIDO, color: 'diffuseColor.rgb *= .80 + .32*ruido(vMundo.xz*4.2 + vMundo.y*3.1);', brillo: 'outgoingLight += diffuseColor.rgb*vec3(.16,.62,.38)*uNoche*.9;' })); o.castShadow = true; o.layers.set(1); return o;
}
/** La ciudad: torres de cuerpos que se meten, todas en una malla; las ventanas las prende el sombreador. */
function ciudad(libre) {
  const m = new Modelo(), az = semilla(911), C = ['#f3e3c3', '#86b9d0', '#ecca92', '#5f9ab6', '#d79a72', '#b5dcd8'];
  for (let i = 0, n = 0; i < 900 && n < 32; i++) { const x = Math.round((-36 + az() * 50) / 3.4) * 3.4, z = Math.round((30 + az() * 44) / 3.4) * 3.4, y = sobre(x, z), p = pedazoEn(x, y, z); if (p.T !== 9 || p.d < 1.7 || y < 1.6 || !libre(x, z, 1.3)) continue; n++;
    const alto = 1.9 + az() ** 1.6 * 5.4 * tope(p.d / 6 + 0.35), c = C[Math.floor(az() * 6)], w = 1.9, d = 1.8; m.caja(w, 1.6, d, '#7d8890', { x, y: y - 0.4, z }).caja(w, alto, d, c, { x, y: y + 0.3 + alto / 2, z }).caja(w + 0.14, 0.14, d + 0.14, '#fff3d8', { x, y: y + 0.34 + alto, z });
    if (alto > 3.6) { const h = alto * 0.36; m.caja(w * 0.68, h, d * 0.68, c, { x, y: y + 0.4 + alto + h / 2, z }).caja(w * 0.76, 0.12, d * 0.76, '#fff3d8', { x, y: y + 0.42 + alto + h, z }); if (i % 2) m.cil(0.34, 0.03, 1.8, '#e9b95a', { x, y: y + alto + h + 1.3, z, n: 6 }); else m.pon(new T.SphereGeometry(0.56, 10, 5, 0, ARO, 0, Math.PI / 2), '#3f9f96', { x, y: y + 0.46 + alto + h, z }); } else if (i % 3 === 0) m.cil(0.5, 0.42, 0.6, '#a5764a', { x: x + 0.3, y: y + alto + 0.8, z, n: 8 }).cil(0.56, 0.04, 0.34, '#6e4a2e', { x: x + 0.3, y: y + alto + 1.25, z, n: 8 }); }
  const o = new T.Mesh(m.geometria(), mate({}, { cabeza: `${RUIDO} float venN = 0.;`, color: `vec3 P = vMundo; vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz); if (abs(nw.y) < .5) { float u = abs(nw.x) > .5 ? P.z : P.x; vec2 g = vec2(u/.44, P.y/.60), f = fract(g), i = floor(g); float v = step(.24, f.x)*step(f.x, .78)*step(.28, f.y)*step(f.y, .80), r = fract(sin(dot(i + floor(P.xz/1.7), vec2(12.9, 78.2)))*437.5); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.10,.22,.30), vec3(.34,.56,.64), r), v*.85); venN = v*step(.30, r)*(.6 + .4*r); }`, brillo: 'outgoingLight += vec3(1.,.70,.30)*venN*uNoche*1.25; outgoingLight += diffuseColor.rgb*vec3(.10,.17,.30)*uNoche;' })); o.castShadow = o.receiveShadow = true; o.layers.set(1); return o;
}
/** La cascada del regazo: una lámina que baja pegada a la tela, con su espuma arriba y abajo. */
function cascadaDelRegazo() {
  const P = [], V = [], I = [], n = 16, al = []; for (let i = 0; i <= n; i++) { const t = i / n, z = mezcla(19.6, 28.6, t), y = sobre(27, z, 24) + 0.22; al.push([y, z]); } let L = 0; al.forEach(([y, z], i) => { if (i) L += Math.hypot(y - al[i - 1][0], z - al[i - 1][1]); const w = mezcla(1.35, 2.1, i / n); for (const s of [-1, 0, 1]) { P.push(27 + s * w, y + (s ? 0 : 0.14), z + (s ? 0 : 0.1)); V.push(s, L); } if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uL: { value: L } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform float uTiempo, uNoche, uL; ${RUIDO} void main(){ float h = vU.y, a = ruido(vec2(vU.x*3.4, h*.42 - uTiempo*1.1)), b = ruido(vec2(vU.x*7. + 3., h*.9 - uTiempo*1.9)), f = smoothstep(.42, .62, a*.65 + b*.35); f = max(f, smoothstep(uL*.80, uL, h + b*2.)); f = max(f, smoothstep(1.4, .3, h)*.7); vec3 c = mix(vec3(.10,.52,.66), vec3(.95,1.,1.), f); c *= mix(vec3(1.), vec3(.42,.60,.86), uNoche); gl_FragColor = vec4(c, smoothstep(1., .82, abs(vU.x) + (b - .5)*.25)*smoothstep(0., .7, h)*smoothstep(uL, uL - .8, h)*.96);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = 3; return o;
}
function llegada() {}
/** Lo alto de la capa en ese punto: se baja hasta tocarla. */
const sobre = (x, z, y = 34) => { for (let i = 0; i < 400 && y > 2; i++) { const d = piel(x, y, z); if (d < 0.05) break; y -= Math.max(0.06, d * 0.6); } return y < 9 ? Math.max(y, altura(x, z)) : y; };
/** Lo pequeño que hace grande al rey: cada mundo con lo suyo, del tamaño de un dedo. */
const SITIOS = [], libreEn = (x, z, r) => { const y = sobre(x, z); return !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r + 1.6 && Math.abs(c.p.y - y) < 4) && SITIOS.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + r) && (SITIOS.push([x, z, r]), true); };
function mundos(m, v, ha) {
  const az = semilla(404), M = SITIOS, libre = libreEn;
  const casita = (x, z, s, muro, techo, ry = 0) => { const y = sobre(x, z) - 0.1; m.en({ x, y, z, ry, s }, () => { m.bloque(1.7, 1.5, 1.4, muro, { y: 0.7, r: 0.05 }).pon(new T.CylinderGeometry(0.05, 1.35, 1.1, 4), techo, { y: 1.95, ry: Math.PI / 4, sx: 1.05, sz: 0.9 }).caja(0.4, 0.7, 0.06, '#5b3b28', { y: 0.4, z: 0.72 }); }); v.en({ x, y, z, ry, s }, () => v.caja(0.34, 0.36, 0.05, '#ffd489', { x: 0.52, y: 0.85, z: 0.72 })); };
  // El reino: un caserío de techos azules y su castillo, en la caída de la izquierda.
  for (const [x, z, s, g] of [[-10, 24, 0.9, 0.3], [-7, 27, 1, -0.2], [-13, 28, 0.85, 0.5], [-9.6, 31, 0.95, 0.1], [-4, 24.4, 0.8, 0]]) if (libre(x, z, 1.3)) casita(x, z, s, '#efe2c6', '#3d62b4', g);
  { const x = -14, z = 17, y = sobre(x, z) - 0.3; M.push([x, z, 4]); m.bloque(4.4, 2.6, 2.4, '#e9dcc0', { x, y: y + 1.2, z, r: 0.1 }); for (const [a, h, q] of [[-2.2, 4.4, 0.62], [2.2, 3.8, 0.6], [-0.5, 6.4, 0.66], [0.9, 5.2, 0.55]]) m.cil(q, q * 0.95, h, '#e9dcc0', { x: x + a, y: y + h / 2, z, n: 8 }).cil(q * 1.35, 0.03, q * 3, '#3d62b4', { x: x + a, y: y + h + q * 1.5, z, n: 8 }); for (let i = 0; i < 4; i++) v.caja(0.26, 0.42, 0.05, '#ffd489', { x: x - 1.5 + i, y: y + 1.5, z: z + 1.24 }); }
  // El mar: tres islitas con su palmera y dos velas.
  for (const [x, z, r] of [[14.5, 58, 1.5], [20.4, 50.6, 1.1], [35.6, 52.6, 1.3], [41.4, 58.4, 1.6]]) { const y = altura(x, z); m.pon(new T.SphereGeometry(r, 12, 7).scale(1.3, 0.42, 1), '#f0dba4', { x, y: y + 0.1, z }); m.tubo([[x, y + 0.4, z], [x + 0.2, y + 1.6, z], [x + 0.7, y + 2.5, z]], 0.13, '#a57b54', { n: 5, tramos: 4 }); for (let j = 0; j < 7; j++) { const a = (j / 7) * ARO; m.tubo([[x + 0.7, y + 2.5, z], [x + 0.7 + Math.cos(a) * 0.8, y + 2.8, z + Math.sin(a) * 0.8], [x + 0.7 + Math.cos(a) * 1.5, y + 2.1, z + Math.sin(a) * 1.5]], (t) => 0.2 * (1 - t * 0.8), '#4fa860', { n: 4, tramos: 3 }); } }
  for (const [x, z, s, c] of [[18, 62.4, 1, '#fff6e6'], [38.4, 63.4, 0.9, '#f3a04a']]) { const y = altura(x, z); m.en({ x, y: y + 0.15, z, s, ry: 0.3 }, () => { m.pon(new T.SphereGeometry(1, 10, 6, 0, ARO, Math.PI / 2, Math.PI / 2).scale(1.2, 0.5, 0.5), '#8a5232', { y: 0.35 }).cil(0.05, 0.05, 2.4, '#6e4a2e', { y: 1.4, n: 5 }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0.08, 0.6, 0, 1.2, 0.7, 0.1, 0.08, 2.5, 0, 0.08, 0.6, 0, 0.08, 2.5, 0, 1.2, 0.7, 0.1, -0.08, 0.7, 0, -0.8, 0.8, 0.1, -0.08, 2.1, 0, -0.08, 0.7, 0, -0.08, 2.1, 0, -0.8, 0.8, 0.1], 3)); g.computeVertexNormals(); m.pon(g, c); }); }
  // El hielo: agujas de cristal que salen de la rodilla, y pinitos cargados.
  for (const [x, z, h, r] of [[45.5, 27.5, 5.6, 1], [47.2, 29, 3.8, 0.8], [44, 29.4, 3, 0.7], [48.4, 26.6, 4.4, 0.8], [40.4, 33.4, 2.6, 0.6], [51.5, 33, 3.4, 0.8], [52.8, 34.2, 2.2, 0.6]]) { const y = sobre(x, z); if (mundoEn(x, y, z) !== 6 || !libre(x, z, r * 0.6)) continue; const ld = [(az() - 0.5) * 0.5, (az() - 0.5) * 0.4]; m.pon(new T.CylinderGeometry(r * 0.72, r, h * 0.7, 6, 1), ['#6fc3e2', '#d5f3fb'], { x, y: y + h * 0.3, z, rx: ld[0], rz: ld[1], ry: az() * 3 }).pon(new T.ConeGeometry(r * 0.72, h * 0.42, 6), ['#d5f3fb', '#ffffff'], { x: x - Math.sin(ld[1]) * h * 0.86, y: y + h * 0.84, z: z + Math.sin(ld[0]) * h * 0.86, rx: ld[0], rz: ld[1], ry: az() * 3 }); }
  for (let i = 0, n = 0; i < 160 && n < 20; i++) { const x = 38 + az() * 19, z = 20 + az() * 24, y = sobre(x, z); if (mundoEn(x, y, z) === 6 && libre(x, z, 0.8)) { n++; pinito(m, x, y - 0.2, z, 0.62 + az() * 0.3, az, 1); } }
  // La lava: dos conos con su brasa.
  for (const [x, z, h] of [[69, 18, 5.2], [64.6, 26, 3.6]]) { const y = sobre(x, z) - 0.5; m.pon(new T.CylinderGeometry(h * 0.2, h * 0.9, h, 9, 2), ['#3b323a', '#75615f'], { x, y: y + h / 2, z }); v.pon(new T.CylinderGeometry(h * 0.17, h * 0.17, 0.12, 9), '#ff9a3c', { x, y: y + h + 0.02, z }); ha.push([x, y + h + 0.3, z, 2.2]); }
  // La noche: peñas que flotan, cada una con su farol o su arbolito; de ellas cuelga un hilo.
  for (const [x, z, h, r, q] of [[18.6, 38, 4.4, 1.5, 0], [35.4, 36.4, 5.6, 1.7, 1], [22.8, 45, 2.8, 1, 0], [33, 45.6, 3.2, 1.1, 0], [14.4, 43, 3.4, 0.9, 1], [3.6, 6, 4.2, 1.2, 0], [-3.4, 11, 3, 1, 1]]) { const y = sobre(x, z, 40) + h; m.pon(new T.CylinderGeometry(r, r * 0.55, r * 0.7, 7, 1), ['#4a4a86', '#6a68ac'], { x, y, z, ry: az() * 3 }).pon(new T.ConeGeometry(r * 0.56, r * 1.25, 6), '#34356a', { x, y: y - r * 0.95, z, rx: Math.PI, ry: az() * 3 }).cil(r * 1.02, r * 0.98, 0.16, '#3f8f7a', { x, y: y + r * 0.38, z, n: 7 }); if (q) pinito(m, x, y + r * 0.4, z, r * 0.62, az, 0); else { m.cil(0.05, 0.07, 1.1, '#2c3560', { x, y: y + r * 0.4 + 0.5, z, n: 5 }); v.pon(new T.OctahedronGeometry(0.4).scale(0.8, 1.3, 0.8), '#cfe6ff', { x, y: y + r * 0.4 + 1.4, z }); ha.push([x, y + r * 0.4 + 1.4, z, 1.9]); } }
  // El desierto: mesetas de estratos al pie de la rodilla, un arco de piedra y cactus.
  { const E = ['#a5542f', '#d08a4a', '#8a4427', '#e0ab6c', '#b9683a', '#d99a58'], meseta = (x, z, r, h, g) => { const y = sobre(x, z) - 0.5; let r0 = r * 1.25; const n = Math.max(3, Math.round(h / 0.7)); for (let i = 0; i < n; i++) { const r1 = r * (1.04 - 0.1 * (i / n)) * (i % 2 ? 0.92 : 1); m.pon(new T.CylinderGeometry(r1, r0, h / n + 0.02, 9, 1), E[(i + Math.round(r * 7)) % 6], { x, y: y + ((i + 0.5) * h) / n, z, ry: g, sz: 0.8 }); r0 = r1; } m.pon(new T.CylinderGeometry(r0 * 0.96, r0, 0.14, 9), '#efc98a', { x, y: y + h + 0.05, z, ry: g, sz: 0.8 }); };
    for (const [x, z, r, h, g] of [[6.4, 41, 1.9, 4.2, 0.4], [10.6, 44, 1.3, 2.8, 1], [2.4, 38.4, 1.4, 3.2, 0.2], [12.4, 35.6, 1.2, 2.4, 0.7]]) if (mundoEn(x, sobre(x, z), z) === 5 && libre(x, z, r)) meseta(x, z, r, h, g);
    for (let i = 0, n = 0; i < 120 && n < 9; i++) { const x = -2 + az() * 22, z = 24 + az() * 24, y = sobre(x, z); if (mundoEn(x, y, z) !== 5 || !libre(x, z, 0.5)) continue; n++; const s = 0.7 + az() * 0.4; m.cil(0.17 * s, 0.2 * s, 1.7 * s, '#3f8f52', { x, y: y + 0.8 * s, z, n: 6 }).tubo([[x, y + 0.7 * s, z], [x + 0.5 * s, y + 0.75 * s, z], [x + 0.52 * s, y + 1.35 * s, z]], 0.12 * s, '#4fa860', { n: 5, tramos: 4 }).tubo([[x, y + 0.95 * s, z], [x - 0.45 * s, y + 1 * s, z], [x - 0.47 * s, y + 1.5 * s, z]], 0.11 * s, '#4fa860', { n: 5, tramos: 4 }); } }
  // La selva: copas grandes, y entre ellas una pirámide de gradas cubierta de musgo y tres columnas.
  { const P1 = ['#8f9a80', '#a7b093', '#7c876e']; for (const [x, z, s] of [[61, 48, 1], [70, 38, 0.7]]) { const y = sobre(x, z) - 0.6; if (!libre(x, z, 3.4 * s)) continue; for (let i = 0; i < 5; i++) { const a = (5.6 - i * 1.05) * s; m.caja(a, 1.05 * s, a, P1[i % 3], { x, y: y + (0.5 + i * 1.02) * s, z, ry: 0.35 }).caja(a + 0.16, 0.2 * s, a + 0.16, i % 2 ? '#5d9a4a' : '#6fae54', { x, y: y + (1.02 + i * 1.02) * s, z, ry: 0.35 }); } m.en({ x, y, z, ry: 0.35, s }, () => { m.caja(1.3, 1.5, 1.3, P1[1], { y: 5.9 }).caja(0.6, 0.95, 0.1, '#20352a', { y: 5.7, z: 0.68 }).caja(1.6, 0.3, 1.6, '#5d9a4a', { y: 6.75 }); for (let i = 0; i < 9; i++) m.caja(1.1, 0.3, 0.5, P1[(i + 1) % 3], { y: 0.5 + i * 0.52, z: 3 - i * 0.28 }); }); v.en({ x, y, z, ry: 0.35, s }, () => v.caja(0.5, 0.8, 0.06, '#8dffc8', { y: 5.7, z: 0.72 })); }
    for (const [x, z, h] of [[53.6, 52, 2.8], [55.4, 53.4, 1.6], [57, 54.4, 3.1]]) { const y = altura(x, z); if (libre(x, z, 0.6)) m.cil(0.36, 0.4, h, P1[1], { x, y: y + h / 2 - 0.2, z, n: 7 }).caja(0.95, 0.24, 0.95, P1[0], { x, y: y + h - 0.1, z }).caja(0.95, 0.3, 0.95, P1[2], { x, y: y, z }); }
    for (let i = 0, n = 0; i < 420 && n < 44; i++) { const iz = i % 3 === 0, x = iz ? -16 + az() * 26 : 46 + az() * 36, z = iz ? -12 + az() * 26 : 26 + az() * 36, y = sobre(x, z, iz ? 40 : 34); if (mundoEn(x, y, z) !== 2 || y < 1.4 || !libre(x, z, iz ? 0.9 : 1.2)) continue; n++; const s = iz ? 0.55 + az() * 0.4 : 0.8 + az() * 0.7; m.cil(0.14 * s, 0.24 * s, 2.4 * s, '#6b4a33', { x, y: y + 0.9 * s, z, n: 5 }); for (const [a, b, d, r] of [[0, 2.6, 0, 1.25], [0.8, 2.2, 0.3, 0.8], [-0.7, 2.1, -0.2, 0.85]]) m.pon(new T.IcosahedronGeometry(r * s, 1), [n % 2 ? '#1f6b3a' : '#2f7d46', n % 2 ? '#5fae55' : '#8cc152'], { x: x + a * s, y: y + b * s, z: z + d * s, sy: 0.62 }); } }
  // Los bosques de los hombros: abetos chiquitos, en manchas.
  for (let i = 0, n = 0; i < 260 && n < 44; i++) { const izq = i % 2, x = izq ? 1 + az() * 8.6 : 44 + az() * 6, z = izq ? -11 + az() * 15 : -10 + az() * 9, y = sobre(x, z, 46), llano = Math.abs(sobre(x + 0.7, z, 46) - sobre(x - 0.7, z, 46)) + Math.abs(sobre(x, z + 0.7, 46) - sobre(x, z - 0.7, 46)); if (y > 30 && llano < 2.6 && Math.hypot(x - rellanos.osos.x, z - rellanos.osos.z) > 5.4) { n++; pinito(m, x, y - 0.25, z, 0.55 + az() * 0.36, az, y > 40 ? 1 : 0); } }
  // La piedra que rompió la tela al posarse.
  for (let i = 0; i < 40; i++) { const a = -1.5 + az() * 3, r = 74 + az() * 7, x = CX + Math.sin(a) * r, z = -5 + Math.cos(a) * r, s = 0.3 + az() * 0.9; if (altura(x, z) < 1.4 || Math.hypot(x - 11, z - 82) < 9 || (z > 60 && x > 22 && x < 36) || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6)) continue; m.pon(new T.IcosahedronGeometry(s, 0).scale(1.3, 0.8, 1), ['#75857c', '#a0ada2'], { x, y: altura(x, z) + s * 0.2, z, ry: az() * 6, rx: az() }); }
}
/** Campamentos: al borde del agua, una tienda de retazos; en la palma, una casita de hierro con su ventana verde. */
function campamentos(m, v, ha) {
  const c = rellanos.cabana, t = rellanos.torre;
  // La plaza de la palma: losas de piedra en rueda y su aro de oro.
  for (const [r, n, w] of [[3.6, 16, 1.32], [2.2, 10, 1.32], [0.85, 5, 1.0]]) for (let i = 0; i < n; i++) { const a = (i / n) * ARO + r; m.pon(piedra(w, 0.2, 1.26, 0.05, false, true), ['#efe4cc', '#e0d2b2', '#d3c49f', '#c9d2c4'][(i * 3 + n) % 4], { x: 52.4 + Math.cos(a) * r * 1.06, y: 47.14, z: 7.4 + Math.sin(a) * r, ry: -a + Math.PI / 2 }); } { const g = new T.TorusGeometry(4.62, 0.2, 6, 40); g.rotateX(Math.PI / 2); g.scale(1.06, 1, 0.98); m.pon(g, '#d9a94a', { x: 52.4, y: 47.2, z: 7.4 }); }
  m.en({ x: c.x + 6.6, y: c.y + 0.05, z: c.z - 1.4, ry: -0.35, s: 1.05 }, () => {
    const R = ['#2a8a60', '#e9c98a', '#c4574a', '#3d62b4', '#efe2c6', '#7a55b0', '#2a8a60', '#e9a24a'], n = 8; for (let i = 0; i < n; i++) { const a = (i / n) * ARO, b = ((i + 1) / n) * ARO, g = new T.BufferGeometry(), P = (q, h, w) => [Math.sin(q) * h, w, Math.cos(q) * h]; if (i === 0) continue; const A = P(a, 1.7, 0), B = P(b, 1.7, 0), C = P(b, 1.35, 1.3), D = P(a, 1.35, 1.3), E = [0, 2.9, 0]; g.setAttribute('position', new T.Float32BufferAttribute([...A, ...B, ...C, ...A, ...C, ...D, ...D, ...C, ...E], 3)); g.computeVertexNormals(); m.pon(g, R[i]); }
    m.cil(0.06, 0.06, 3.3, '#8a5f3a', { y: 1.6, n: 6 }).esfera(0.16, '#e9c98a', { y: 3.3, n: 8 }).cil(1.6, 1.6, 0.06, '#6e4a2e', { y: 0.03, n: 8 }); }); ha.push([c.x + 6.6, c.y + 1, c.z - 0.6, 3]);
  v.esfera(0.24, '#ffd489', { x: c.x + 6.4, y: c.y + 1, z: c.z - 0.4, n: 8 });
  m.en({ x: t.x + 1.6, y: t.y + 0.02, z: t.z - 1.7, s: 0.92 }, () => { m.cil(1.5, 1.4, 1.5, ['#4b5a56', '#6d7f79'], { y: 0.75, n: 8 }).pon(new T.SphereGeometry(1.62, 12, 7, 0, ARO, 0, Math.PI / 2).scale(1, 0.8, 1), '#2a8a60', { y: 1.5 }).cil(0.1, 0.02, 1, '#e9c98a', { y: 3.2, n: 6 }).cil(1.7, 1.7, 0.16, '#e9c98a', { y: 1.5, n: 8 }).bloque(0.7, 1.1, 0.12, '#5b3b28', { y: 0.55, z: 1.4, r: 0.04 }); }); v.en({ x: t.x + 1.6, y: t.y + 0.02, z: t.z - 1.7, s: 0.92 }, () => { for (const a of [-0.8, 0.8]) v.cil(0.26, 0.26, 0.1, '#8dffc8', { x: Math.sin(a) * 1.44, y: 0.95, z: Math.cos(a) * 1.44, rx: Math.PI / 2, ry: 0, n: 10 }); }); ha.push([t.x + 1.6, t.y + 1, t.z - 0.2, 2.4]);
}
function propio(m, v, ha, b) {
  const L = { losa: ['#efe4cc', '#e0d2b2', '#f8efdc', '#d3c49f'], borde: ['#fbf4e2', '#e9dcbc', '#f3e8cd'], poste: null, medio: 1.05, grada: 0.42, prende: true };
  for (const t of tramosDe('rama')) andador(m, t, L); { const t = tramosDe('puente')[0]; andador(m, t, { ...L, losa: ['#b98a55', '#a5764a', '#cb9d66'], borde: ['#8a5f3a', '#7a5232'], poste: '#6e4a2e', cuerda: '#f3e3b8' }); }
  // Sobre el hierro del puño, el camino va en ménsulas de hierro.
  camino.forEach((c, i) => { if (c.que === 'rama' && c.p.x > 41 && c.p.y > 34.6 && c.p.y < 47 && i % 3 === 0) m.pon(new T.CylinderGeometry(1.1, 0.25, 1.5, 6), '#5d6f69', { x: c.p.x, y: c.p.y - 1, z: c.p.z - 0.3 }); });
  mundos(m, v, ha); campamentos(m, v, ha); ribete(m);
  asiento(m, rellanos.osos, { arriba: '#1d6b4a', tapa: ['#2a8a60', '#1d6b4a'], canto: ['#b98f52', '#e9c98a', '#a57c42'], pie: ['#124a33', '#1a5c40', '#0e3b29'], ancho: [5.2, 4.6] });
  const c = rellanos.cabana, t = rellanos.torre, o = rellanos.cumbre;
  b.push([c.x - 4.6, c.y, c.z - 1.6, 9.6, 1.2, '#f7931a']); b.push([t.x - 1.4, t.y, t.z - 2.8, 9.6, 1.2, '#f7931a']); b.push([o.x + 0.4, o.y, o.z - 1.6, 9.4, 1.3, '#ffb43c']);
  ha.push([o.x, o.y + 2, o.z + 1, 6]);
}
/** La bruma a la altura de las rodillas: jirones de luz suave, siempre de cara. Una llamada. */
function brumaDelRey() {
  const L = [[-14, 17, 6, 15, 4.2], [68, 17.5, 10, 14, 4.4], [-22, 9, 36, 13, 3.4], [76, 9, 32, 14, 3.6], [6, 15.4, 34, 9, 2.4], [48, 15.8, 38, 8, 2.2]], P = [], U2 = [], I = [];
  L.forEach(([x, y, z, w, h], k) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, z); U2.push(a, b, w + k * 0.001, h); } const q = k * 4; I.push(q, q + 1, q + 2, q, q + 2, q + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('e', new T.Float32BufferAttribute(U2, 4)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uNiebla: U.uNiebla }, vertexShader: 'attribute vec4 e; varying vec2 vU; varying float vK; void main(){ vU = e.xy; vK = position.x; vec3 f = normalize(position - cameraPosition), r = normalize(cross(f, vec3(0.,1.,0.))), u = cross(r, f); gl_Position = projectionMatrix*viewMatrix*vec4(position + r*e.x*e.z + u*e.y*e.w - f*3., 1.); }',
    fragmentShader: `varying vec2 vU; varying float vK; uniform float uTiempo, uNoche; uniform vec3 uNiebla; ${RUIDO} void main(){ float n = fbm(vec2(vU.x*1.5 + vK + uTiempo*.018, vU.y*1.1 + vK)), a = smoothstep(1., .1, length(vU*vec2(1., 1.05)))*smoothstep(.28, .68, n); gl_FragColor = vec4(mix(vec3(.98,1.,.98), mix(uNiebla, vec3(.55,.80,.90), .4), uNoche), a*.62*(1. - .35*uNoche));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.renderOrder = 6; o.frustumCulled = false; return o;
}
function agüita(G, mr) {
  G.add(capaDeMundos(), hierros(), brasas(), brumaDelRey()); G.add(puntadas(), ciudad(libreEn));
  G.add(new T.Mesh(juntas([remanso(28.4, 21.35, 16.4, 4, 3)]), mr), cascadaDelRegazo());
}
function nubesPropias() { const G = new T.Group(); G.add(otroMundo(), pedazosPorLlegar()); G.traverse((o) => { o.frustumCulled = false; }); return G; }
