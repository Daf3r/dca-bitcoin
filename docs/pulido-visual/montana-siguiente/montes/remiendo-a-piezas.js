// Las piezas de «la capa»: la colcha de mundos, el hierro del rey, su trono, los broches con su cadena, el puente de hilo y el agua del regazo.
const { cuerpo, piel, verde, tela, cara, manos, enCabeza, alMundo, mascaraDe, BROCHES, AGUJAS, CX } = SUYO;
/** Cuánta luz le llega a cada punto: lo que tiene cerca la tapa. */
const sombraEn = (x, y, z, a, b, c) => { let s = 0; for (const h of [0.9, 2.4, 5]) s += Math.max(0, h - cuerpo(x + a * h, y + b * h, z + c * h)) / h / 3; return Math.max(0.12, 1 - 1.15 * Math.min(1, s)); };
const junta3 = (l) => { const r = { P: [], N: [], I: [] }; for (const q of l) { const b = r.P.length / 3; for (const v of q.P) r.P.push(v); for (const v of q.N) r.N.push(v); for (const v of q.I) r.I.push(v + b); } return r; };
/** La capa. `dato`: ¿tela verde?, nieve de la capucha, -, luz. */
function capaDeMundos() {
  const quieta = [[rellanos.cabana, 4.4, 7], [rellanos.cumbre, 3, 8], [rellanos.osos, 4.8, 8]], q = cuaja(conRepisa(piel, { quieta, alto: 3.4, medio: 1.5, grueso: 1.7 }), [-36, 6, -48, 90, 63, 49], 0.8);
  return mallaCon(q, (x, y, z, a, b, c) => [verde(x, y, z) < tela(x, y, z) ? 1 : 0, 0, 0, sombraEn(x, y, z, a, b, c)], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${TELA}`,
    color: `vec3 P = vMundo; Tela te = remiendo(P, nm); float vd = smoothstep(.4, .6, vDato.x), hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17); vec3 b = te.c; float hi = te.hilo*(1. - vd);
      b = mix(b, esmeralda(P, nm), vd);
      // La nieve de la capucha y de los hombros.
      float ni = smoothstep(.34, .46, nm.y + (hn - .5)*.5 + (hf - .5)*.12)*smoothstep(50., 53.5, P.y + (hn - .5)*4.); b = mix(b, mix(vec3(.72,.83,.94), vec3(.98,.99,1.), hf*.5 + .5*nm.y), ni);
      b *= mix(.34, 1., vDato.w); b = mix(b, HILO*.62, hi);
      diffuseColor.rgb = b;`,
    normal: 'nm = normalize(nm + te.borde*.5*(1. - vd));',
    brillo: `${LUNA} outgoingLight += (HILO*(hi*(.30 + .75*uNoche) + te.luz*(1. - vd)*.16*uNoche) + te.brasa*(1. - vd)*mix(.4, 1., vDato.w));`,
  }));
}
/** El hierro: acero oscuro con algo de verde, que refleja el cielo. `color` de la pieza lo tiñe. */
const hierroMate = () => mate({}, {
  cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform vec3 uLuz, uLuzDe; ${RUIDO}`,
  color: `vec3 P = vMundo; float hf = ruido(P.xy*1.7 + P.z), hg = ruido(P.xy*.33 + P.z*.21), ry = ruido(vec2(P.x*2.6 + P.z*2.1, P.y*.22)); vec3 ti = diffuseColor.rgb; diffuseColor.rgb = ti*mix(vec3(.155,.190,.190), vec3(.330,.375,.370), hg*.7 + hf*.3)*(.86 + .24*smoothstep(.35, .75, ry)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.07,.20,.15), (1. - vDato.w)*.45)*mix(.30, 1., vDato.w);
    float nv = smoothstep(.62, .78, nm.y + (hf - .5)*.3)*smoothstep(44., 50., P.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.92,.98), nv*.85);`,
  brillo: `{ vec3 V = normalize(cameraPosition - vMundo), n = normalize((vec4(normal, 0.)*viewMatrix).xyz), R = reflect(-V, n); float fr = pow(1. - max(dot(n, V), 0.), 3.), ci = smoothstep(-.30, .80, R.y);
    outgoingLight += (mix(vec3(.03,.10,.08), mix(uNiebla, vec3(1.), .25), ci)*(.10 + .55*fr)*(1. - .55*uNoche) + uLuz*pow(max(dot(R, normalize(uLuzDe)), 0.), 18.)*.42*(1. - .5*uNoche))*vDato.w*mix(vec3(1.), diffuseColor.rgb*3., .35); }`,
});
/** Una pieza en el marco de la cabeza: sus puntos, en metros de la cara. */
const enLaCara = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...alMundo(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
const enMascara = (u, v) => { let w = 13; for (let i = 0; i < 300 && mascaraDe(u, v, w) > 0.02; i++) w -= Math.max(0.03, mascaraDe(u, v, w) * 0.6); return w; };
function trono(m) {
  const H = '#c4d2cc', O = '#8fa39b';
  m.bloque(36, 13, 26, O, { x: CX, y: 13, z: -2, r: 0.5 });
  for (const x of [7.8, 46.2]) {
    m.bloque(8.4, 19, 29, H, { x, y: 17, z: 3.6, r: 0.4 }).bloque(10, 2.6, 31, O, { x, y: 26, z: 3.8, r: 0.5 }).bloque(10, 18, 3.2, O, { x, y: 16, z: 18, r: 0.4 }).bloque(11, 4.8, 33, O, { x, y: 9, z: 4, r: 0.6 });
    // El frente del brazo: una ojiva calada y sus clavos.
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
  for (const [u, v] of [[1.4, 5], [3.2, 4.9], [5, 4.5], [5.6, -0.4], [5.4, -3.4], [4.6, -5.6], [0, -9], [1.8, -8.9]]) for (const l of u ? [-1, 1] : [1]) { const w = enMascara(u * l, v); const [x, y, z] = alMundo(u * l, v, w); m.esfera(0.36, H, { x, y, z, n: 8 }); }
}
function hierros() {
  const q = junta3([cuaja(cara, [15.4, 35.4, -7, 37, 55.4, 11], 0.27), cuaja(manos, [0.4, 20.6, 2.6, 16, 33.6, 23], 0.34), cuaja(manos, [43.4, 34.6, -2, 62.6, 55.4, 16.6], 0.34)]), m = new Modelo(); trono(m); prendas(m); m.detalle = 1;
  const g = m.geometria(), A = g.attributes; const luz = (x, y, z) => mezcla(0.5, 1, tope((y - 6) / 22)) * (z < -12 && z > -14.6 && Math.abs(x - CX) < 17 ? 0.6 : 1); void A;
  return mallaCon(q, (x, y, z, a, b, c) => [0, 0, 0, sombraEn(x, y, z, a, b, c)], hierroMate(), [[g, (x, y, z) => [0, 0, 0, luz(x, y, z)]]]);
}
/** Lo que alumbra por dentro: los ojos, el vitral del respaldo y el hilo del puente. De día se ve; de noche manda. */
function brasas() {
  const m = new Modelo(), HI = '#4dffa6';
  for (const l of [-1, 1]) { const g = new T.BoxGeometry(3.7, 1.36, 0.3); g.rotateZ(-l * 0.12); g.rotateY(l * 0.34); g.translate(l * 3.2, 1.35, 4.9); m.pon(enLaCara(g), '#7dffc0'); }
  m.pon(new T.CylinderGeometry(5.3, 5.3, 0.5, 28), '#1fae74', { x: CX, y: 46, z: -15.6, rx: Math.PI / 2 });
  const t = tramosDe('puente').at(-1); if (t) for (const l of [-1, 1]) m.tubo(Array.from({ length: 19 }, (_, i) => { const [x, y, z] = enTramo(t, i / 18, l * (0.95 + 0.12 * Math.sin(i * 2.1)), 0.02); return [x, y, z]; }), 0.27, HI, { n: 6, tramos: 40 });
  if (t) { const n = Math.round(largoDe(t) / 0.8); for (let i = 1; i < n; i++) { const a = enTramo(t, i / n, -1.1, 0.12), b = enTramo(t, i / n, 1.1, 0.12); m.tubo([a, b], 0.16, i % 2 ? HI : '#b8ffd9', { n: 5, tramos: 1 }); } }
  return new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = diffuseColor.rgb*(.95 + .55*uNoche);' }));
}
function llegada() {}
function propio(m, v, ha, b) {
  const L = { losa: ['#efe4cc', '#e0d2b2', '#f8efdc', '#d3c49f'], borde: ['#fbf4e2', '#e9dcbc', '#f3e8cd'], poste: null, medio: 1.05, grada: 0.42, prende: true };
  for (const t of tramosDe('rama')) andador(m, t, L); { const t = tramosDe('puente')[0]; andador(m, t, { ...L, losa: ['#b98a55', '#a5764a', '#cb9d66'], borde: ['#8a5f3a', '#7a5232'], poste: '#6e4a2e', cuerda: '#f3e3b8' }); }
  asiento(m, rellanos.osos, { arriba: '#1d6b4a', tapa: ['#2a8a60', '#1d6b4a'], canto: ['#b98f52', '#e9c98a', '#a57c42'], pie: ['#124a33', '#1a5c40', '#0e3b29'], ancho: [5.2, 4.6] });
  const c = rellanos.cabana, t = rellanos.torre, o = rellanos.cumbre;
  b.push([c.x - 4.6, c.y, c.z - 1.6, 9.6, 1.2, '#f7931a']); b.push([t.x + 1, t.y, t.z - 2.8, 9.6, 1.2, '#f7931a']); b.push([o.x + 0.4, o.y, o.z - 1.6, 9.4, 1.3, '#ffb43c']);
  ha.push([o.x, o.y + 2, o.z + 1, 6]); void v;
}
function agüita(G, mr) {
  G.add(capaDeMundos(), hierros(), brasas());
  G.add(new T.Mesh(juntas([remanso(28.4, 21.35, 16.4, 4, 3), cortina([27, 21.35, 20.6], [27, 13.4, 28.4], 1.9, 2.3, 1)]), mr));
}
const nubesPropias = () => new T.Group();
