// Las piezas de «La flota», segunda vuelta: la nave con su mástil, sus velas y su molino; las islas de paso; los cristales en racimo; el muelle y las amarras; y quienes viven arriba.
const { cuerpo, I, H, CUERDAS, CAIDAS, SUELTAS, RACIMOS, MASTIL, PROA, BAUPRES, MOLINO, CASA } = SUYO, NAVE = I[2];
const CREMA = ['#f3e3c3', '#e6d0a6', '#fbf0d8'], SOGA = '#e9c98b', SOGAS = '#c99a55', CORAL = '#e2735a', TURQ = '#3fa9a5', SOL = '#f7c65b', LILA = '#a88be0', ROBLE = '#7a4a32';
const llega = (y) => alturasDe(y);
/** Un árbol de copa en nube: tronco y tres bolas. */
function copa(m, x, y, z, s, c, az) { m.cil(0.2 * s, 0.13 * s, 1.9 * s, '#7b5140', { x, y: y + 0.8 * s, z, n: 5, abierto: true }); for (const [u, v, w, r, q] of [[0, 2.45, 0, 1.2, 1], [0.74, 1.9, 0.24, 0.86, 0]]) m.pon(new T.IcosahedronGeometry(r * s, q), c, { x: x + u * s, y: y + v * s, z: z + w * s, ry: az() * 6 }); }

const FLORES = [['#a77bd6', '#d6b5f2'], ['#ee8fb4', '#ffc6d8'], ['#54b79a', '#a5e0b4'], ['#54b79a', '#a5e0b4'], ['#f3b04d', '#ffdf8e']];
/** Un prisma de cristal, con su punta: nace en (x, y, z) y crece hacia `v`. */
function prismaDe(m, [x, y, z], v, r, L) { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.clone().normalize()), e = new T.Euler().setFromQuaternion(q), g = tallada(new T.CylinderGeometry(r, r * 0.74, L * 0.66, 6, 1, true).translate(0, L * 0.33, 0)), p = tallada(new T.ConeGeometry(r, L * 0.34, 6, 1, true).translate(0, L * 0.83, 0)); m.en({ x, y, z, rx: e.x, ry: e.y, rz: e.z }, () => { m.pon(g, '#ffffff'); m.pon(p, '#ffffff'); }); }
/** Un racimo: el del medio, largo; los demás, más cortos y abiertos, todos de la misma raíz. */
function racimo(m, x, y, z, n, r, L, az) { prismaDe(m, [x, y, z], new T.Vector3((az() - 0.5) * 0.16, -1, 0.06), r, L); for (let i = 1; i < n; i++) { const g = (i / (n - 1)) * ARO + az() * 0.7, ab = 0.36 + az() * 0.42, k = 0.42 + az() * 0.36; prismaDe(m, [x + Math.cos(g) * r * 1.15, y + r * 0.5, z + Math.sin(g) * r * 1.05], new T.Vector3(Math.cos(g) * ab, -1, Math.sin(g) * ab), r * (0.5 + az() * 0.28), L * k); } }
/** Las piedras que hacen de escalón entre la isla de paso y la nave: [x, y, z, hacia dónde va]. */
const PASOS = () => { const t = tramosDe('salto')[0], L = largoDe(t), n = Math.round(L / 2.1); return Array.from({ length: n + 1 }, (_, j) => { const p = enTramo(t, j / n, 0, 0), q = camino[Math.min(t[1], Math.round(mezcla(t[0], t[1], j / n)))]; return [...p, Math.atan2(q.t.x, q.t.z), j / n, t]; }); };
function islas() {
  const quieta = [[rellanos.cabana, 3, 7, false], [rellanos.cumbre, 4, 9, false], [rellanos.osos, 4.8, 8, false], [{ x: MOLINO[0], y: MOLINO[2] - 0.2, z: MOLINO[1] }, 3.9, 8, false]], q = cuaja(conRepisa(cuerpo, { quieta }), [-24, 8, -30, 82, 52, 27], 1.16);
  const az = semilla(83), K = new Modelo(), DE = I.map((i) => llega(i.y + 1.5));
  for (const [x, z, n, r, L] of RACIMOS) { const i = I.reduce((a, b) => (b.q(x, z) < a.q(x, z) ? b : a)); racimo(K, x, i.bajo(i.q(x, z), x, z) + 1.5, z, n, r, L, az); }
  for (const [x, y, z, r] of SUELTAS) racimo(K, x, y - r * 0.5, z, 4, 0.36 * r, 1.9 * r, az);
  const pasos = PASOS(); for (const [x, y, z] of pasos) prismaDe(K, [x, y - 1.1, z], new T.Vector3((az() - 0.5) * 0.3, -1, 0), 0.44, 1.9);
  const cual = (x, y, z) => { let m = 9e9, j = 0; I.forEach((i, n) => { const d = Math.abs(i.d(x, y, z)); if (d < m) { m = d; j = n; } }); return j; };
  const R = new Modelo(); for (const [x, y, z, r] of SUELTAS) R.pon(tallada(new T.CylinderGeometry(r, r * 0.3, r * 1.5, 8, 2)), '#ffffff', { x, y: y - r * 0.4, z, ry: x }).pon(tallada(new T.ConeGeometry(r * 1.04, r * 0.5, 8, 1)), '#ffffff', { x, y: y + r * 0.55, z, ry: x }); for (const [x, y, z, ry] of pasos) R.pon(tallada(new T.CylinderGeometry(1.62, 0.7, 1.5, 8, 1)), '#ffffff', { x, y: y - 0.9, z, ry, sx: 1.1 });
  return mallaCon(q, (x, y, z) => [0, DE[cual(x, y, z)], 0, y], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu; ${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} vec3 b; float cri = step(1.5, vDato.x);
      if (cri > .5) { float h = ruido(P.xz*.9 + 3.); b = mix(vec3(.06,.56,.66), vec3(.44,.26,.86), smoothstep(.35, .72, h)); b = mix(b, vec3(.70,.93,.98), .22*smoothstep(.2, 1., fn.x*.6 + fn.z*.5)); }
      else {
        // La tierra, en capas de color, como un pastel cortado.
        float v = P.y*.52 + (ruido(P.xz*.13) - .5)*2.4 + (hn - .5)*.8, i = floor(v), f = fract(v), a = azar1(vec2(i, 3.)); vec3 c1 = vec3(.70,.30,.235), c2 = vec3(.86,.50,.36), c3 = vec3(.94,.76,.56), c4 = vec3(.45,.215,.27);
        b = a < .3 ? c1 : a < .58 ? c2 : a < .8 ? c3 : c4; b *= .90 + .16*hf; b = mix(b, b*.74, smoothstep(.10, .0, f)); b *= mix(vec3(.72,.70,.86), vec3(1.14,1.08,1.), smoothstep(-.3, .8, fn.x*.6 + fn.z*.4 + fn.y*.2));
        float ver = smoothstep(.46, .54, fn.y + (hn - .5)*.3); vec3 g = mix(vec3(.20,.47,.17), vec3(.47,.66,.22), ruido(P.xz*.5)*.6 + hf*.4); float fl = ruido(P.xz*.21 + 9.), pu = smoothstep(.58, .66, ruido(P.xz*.62 + 4.))*(.55 + .45*smoothstep(.35, .6, ruido(P.xz*3.1))); g = mix(g, fl < .42 ? vec3(.62,.38,.80) : fl < .56 ? vec3(.95,.52,.66) : vec3(.98,.80,.32), pu*.62);
        b = mix(b, g, ver); }
      diffuseColor.rgb = b*mix(1., .62, uNoche*(1. - cri));`,
    normal: 'nm = normalize(nm + bulto(vMundo, fn)*(1. - cri)*.8);',
    brillo: `${LUNA} { float on = smoothstep(-2., 6., uTu - vDato.y), va = .85 + .15*sin(uReloj*.6 + vMundo.x*.3); outgoingLight += cri*diffuseColor.rgb*mix(.16, mix(.30, 1.15*va, on), uNoche); outgoingLight += cri*diffuseColor.rgb*on*(1. - uNoche)*.22;
      // Lo que alumbran los cristales: la panza de la isla, desde abajo.
      outgoingLight += (1. - cri)*diffuseColor.rgb*vec3(.42,.78,1.05)*uNoche*max(0., -fn.y + .1)*mix(.22, .80, on); }`,
  }), [[K.geometria(), (x, y, z) => [2, DE[cual(x, y, z)], 0, y]], [R.geometria(), (x, y) => [0, llega(y), 0, y]]]);
}
/** El reflejo de cada racimo en la laguna: de noche, una estela que tiembla hacia quien mira. */
function reflejos() {
  // La luz de cada racimo cae debajo de él; si queda sobre la orilla, se arrima al agua.
  const P = [], Q = [], X = []; for (const [x0, z0, , r] of RACIMOS) { const q = H.q(x0, z0); if (q > 1.2) continue; const k = Math.min(1, 0.66 / q), x = mezcla(H.c[0], x0, k), z = mezcla(H.c[1], z0, k), w = r * 5 + 3.6, y = H.agua + 0.12, b = P.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + u * w, y, z + v * w * 0.8); Q.push(u, v); } X.push(b, b + 2, b + 1, b, b + 3, b + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); g.setIndex(X);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uNoche: U.uNoche, uReloj: U.uReloj }, vertexShader: 'varying vec2 vQ; varying vec3 vP; void main(){ vQ = uv; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; varying vec3 vP; uniform float uNoche, uReloj; ${RUIDO}
      void main(){ float t = ruido(vec2(vP.x*.42, vP.z*1.7 - uReloj*.7)), r = length(vQ + vec2((t - .5)*.5, 0.)), a = smoothstep(1., .05, r)*mix(.06, .95, uNoche)*(.30 + .95*smoothstep(.40, .60, t));
        gl_FragColor = vec4(mix(vec3(.30,.86,.95), vec3(.66,.50,1.), smoothstep(.2, .8, ruido(vP.xz*.3))), a); }` })); o.renderOrder = 6; return o;
}
// ── Lo de tela: las velas, los banderines, la ropa tendida, las cometas y las aspas. Una sola malla, que se mueve en el sombreador. ──
/** `dato`: [clase, cuánto, desfase, alto]. Clase 0, se infla y tiembla; 1, un aspa del molino; 2, una cometa con su hilo. */
function telas() {
  const partes = [], junto = (f, d) => { const m = new Modelo(); f(m); partes.push([m.geometria(), d]); }, [mx, mz, my, mt] = MASTIL;
  // Una vela: cuatro esquinas (abajo al mástil, abajo afuera, arriba afuera, arriba al mástil), con su panza hacia quien mira y las franjas a lo ancho.
  const vela = (E, panza, tonos, fase, nx = 10, ny = 14) => { const g = new T.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, v = E.map((a) => new T.Vector3(...a)), C = []; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, w = p.getY(i) + 0.5, a = v[0].clone().lerp(v[1], u), b = v[3].clone().lerp(v[2], u), q = a.lerp(b, w); q.z += panza * Math.sin(Math.PI * Math.min(1, u * 0.92 + 0.04)) * Math.sin(Math.PI * (w * 0.86 + 0.08)); q.y -= Math.sin(Math.PI * u) * 0.5 * (1 - w); p.setXYZ(i, q.x, q.y, q.z); C.push(w); } g.computeVertexNormals(); const n = g.toNonIndexed(), W = []; for (const i of g.index.array) W.push(C[i]); const f = new Float32Array(W.length * 3); for (let i = 0; i < W.length; i += 3) { const c = new T.Color(tonos[Math.min(tonos.length - 1, Math.floor(((Math.min(W[i], W[i + 1], W[i + 2]) + Math.max(W[i], W[i + 1], W[i + 2])) / 2) * tonos.length))]); for (let k = 0; k < 3; k++) f.set([c.r, c.g, c.b], (i + k) * 3); } { const de = Math.min(...E.map((a) => a[1])), a = Math.max(...E.map((q) => q[1])); junto((m) => m.pon(n, f), (x, y) => [0, 0.16, fase, 1 - (y - de) / (a - de)]); } };
  vela([[mx - 0.5, my + 4.2, mz + 0.1], [mx - 14.4, my + 5, mz + 1.6], [mx - 10.4, my + 14.6, mz + 1], [mx - 0.5, my + 13.6, mz + 0.1]], 1.7, [CORAL, '#fff1da', CORAL, '#fff1da', CORAL, '#fff1da', CORAL], 0.3);
  const enEstay = (t) => [mezcla(mx, BAUPRES[0], t), mezcla(mt - 1.4, BAUPRES[2], t), mezcla(mz, BAUPRES[1], t)];
  { const a = enEstay(0.1), b = enEstay(0.84); vela([[mx + 12.6, my + 3, mz + 3.4], b, [b[0] - 0.3, b[1] + 0.3, b[2]], a], 2, [SOL, SOL, '#ffedbd', SOL, SOL, SOL, SOL], 1.4); }
  { const a = [mx + 0.9, mt - 3.4, mz - 0.6]; vela([[mx + 2, my + 3.6, mz - 0.4], [mx + 15.6, my + 4.4, mz - 0.8], [mx + 15.3, my + 4.7, mz - 0.8], a], 1.4, [TURQ, TURQ, '#a6e0d8', TURQ, TURQ, TURQ, TURQ], 2.6, 9, 12); }
  // Los banderines: del tope a la popa y por la borda.
  const tiraDe = (a, b, cae, n, tonos, s = 0.8) => junto((m) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = mezcla(a[0], b[0], t), y = mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), z = mezcla(a[2], b[2], t), f = new T.Shape([new T.Vector2(-0.42 * s, 0), new T.Vector2(0.42 * s, 0), new T.Vector2(0, -1.15 * s)]); m.pon(new T.ShapeGeometry(f), tonos[i % tonos.length], { x, y, z, rz: Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])) * Math.sign(b[0] - a[0] || 1) * 0.6 }); } }, (x, y) => [0, 0.1, x, 0.3]);
  tiraDe([mx, mt - 0.6, mz], [MOLINO[0] - 1.6, MOLINO[2] + 1.6, MOLINO[1] - 4], 1.4, 26, [SOL, TURQ, '#f59a86', LILA], 1);
  // La ropa tendida, en la popa y en la proa.
  for (const [a, b] of TENDEDEROS) junto((m) => { ['#ffffff', '#f59a86', '#bfe3e8', SOL, '#ffffff', LILA].forEach((c, i) => { const t = (i + 0.7) / 6.4, w = [0.8, 0.5, 0.9, 0.55, 0.7, 0.5][i], h = [1.1, 0.9, 1.2, 0.8, 1, 0.95][i]; m.pon(new T.PlaneGeometry(w, h, 2, 3).translate(0, -h / 2, 0), c, { x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t) - 0.3 * 4 * t * (1 - t) - 0.04, z: mezcla(a[2], b[2], t), ry: -Math.atan2(b[2] - a[2], b[0] - a[0]) }); }); }, (x) => [0, 0.14, x * 2, 0.3]);
  // Las aspas del molino: cuatro velas de tela sobre su palo.
  { const [x, z, y, s] = MOLINO; junto((m) => { for (let i = 0; i < 4; i++) m.en({ x, y: y + 5.35 * s, z: z + 2.3 * s, s, rz: 0.42 + (i * Math.PI) / 2 }, () => { m.caja(0.15, 4.7, 0.13, ROBLE, { y: 2.35 }).caja(1.36, 3.5, 0.06, [CORAL, '#fff1da', TURQ, LILA][i], { x: 0.72, y: 2.85 }); for (const h of [1.6, 2.5, 3.4, 4.3]) m.caja(1.42, 0.09, 0.1, ROBLE, { x: 0.72, y: h, z: 0.02 }); }); }, () => [1, 0, 0, 0]); }
  // Las cometas, siempre más bajas que la bandera.
  for (const [p, q, c, d, f] of COMETAS) junto((m) => { const A = new T.Shape([[0, 1.5], [0.95, 0.3], [0, -1.5], [-0.95, 0.3]].map(([a, b]) => new T.Vector2(a, b))); m.en({ x: q[0], y: q[1], z: q[2], rz: -0.5, rx: -0.25, s: 1.15 }, () => { m.pon(new T.ShapeGeometry(A), c).caja(1.9, 0.07, 0.05, ROBLE, { y: 0.3, z: 0.03 }).caja(0.07, 3, 0.05, ROBLE, { z: 0.03 }); for (let i = 0; i < 4; i++) m.caja(0.42, 0.2, 0.03, i % 2 ? c : d, { x: -0.22 - i * 0.24, y: -2 - i * 0.55, rz: 0.6 - i * 0.4 }); });
      m.tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [mezcla(p[0], q[0], t), mezcla(p[1], q[1], t) - 4 * t * (1 - t) * 1.3, mezcla(p[2], q[2], t)]; }), 0.035, '#f3e3c3', { n: 4, tramos: 16, tapas: false }); }, (x, y) => [2, tope((y - p[1]) / (q[1] - p[1])), f, y]);
  const [hx, hz, hy, s] = MOLINO, o = mallaCon({ P: [], N: [], I: [] }, () => [0, 0, 0, 0], mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute vec4 dato; varying float vTela, vPie; uniform float uReloj;', cabeza: 'varying float vTela, vPie;',
    vertice: `vTela = 1.; vPie = dato.x < .5 ? clamp(dato.w, 0., 1.) : .2; if (dato.x < .5) { float w = sin(uReloj*1.7 + dato.z + position.x*.55 + position.y*.4)*.6 + sin(uReloj*2.9 + dato.z*2. + position.y*.9)*.4; transformed += normal*w*dato.y; }
      else if (dato.x < 1.5) { float g = -uReloj*.42; vec2 e = position.xy - vec2(${hx.toFixed(2)}, ${(hy + 5.35 * s).toFixed(2)}); transformed.xy = vec2(${hx.toFixed(2)}, ${(hy + 5.35 * s).toFixed(2)}) + vec2(e.x*cos(g) - e.y*sin(g), e.x*sin(g) + e.y*cos(g)); }
      else { transformed.x += dato.y*(sin(uReloj*.7 + dato.z)*1.1 + sin(uReloj*1.9 + dato.z)*.25); transformed.y += dato.y*sin(uReloj*.9 + dato.z*1.7)*.6; }`,
    // La luz pasa por la tela.
    brillo: 'if (vTela > .5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*mix(1.02, .30, uNoche), .62); outgoingLight += diffuseColor.rgb*vec3(1., .66, .36)*uFaroles*uNoche*mix(.20, 1.15, vPie*vPie);',
  }), partes); o.castShadow = true; return o;
}
const TENDEDEROS = [[[41.8, 43.6, 2.4], [47.2, 43, 1.8]]], COMETAS = [[[54.4, 42.6, -4.2], [57.4, 56.4, -9], '#f59a86', SOL, 0.4], [[-6.4, 25, 15], [-15.4, 35.4, 9], TURQ, '#fff1da', 2.1]];
/** Una casita de aquí arriba: redonda de esquinas, techo de barco volcado y chimenea chata. */
function casita(m, v, x, y, z, ry, s, pared, techo, puerta = '#2f8f97') {
  m.en({ x, y, z, ry, s }, () => { m.bloque(3.5, 2.7, 3, pared, { y: 1.35, r: 0.18 }).bloque(3.62, 0.42, 3.1, '#a7564a', { y: 0.21, r: 0.06 }).bloque(0.86, 1.55, 0.16, puerta, { x: -0.72, y: 0.98, z: 1.5, r: 0.08 }).bloque(0.98, 0.98, 0.12, '#fff6e2', { x: 0.82, y: 1.5, z: 1.5, r: 0.06 });
    m.pon(new T.CylinderGeometry(1.86, 1.86, 3.9, 12, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateY(Math.PI / 2), techo, { y: 2.55, sy: 0.98, sz: 1 }).bloque(4.1, 0.2, 3.9, '#fff6e2', { y: 2.58, r: 0.06 }).bloque(4.02, 0.2, 0.34, '#fff6e2', { y: 4.36, r: 0.06 }); });
  v.en({ x, y, z, ry, s }, () => v.bloque(0.74, 0.74, 0.08, '#4c7f8a', { x: 0.82, y: 1.5, z: 1.55, r: 0.04 }));
}
/** Un huerto en bancales: surcos de tierra con sus matas. */
function huerto(m, x, y, z, ry, w, n, az) { m.en({ x, y, z, ry }, () => { for (let i = 0; i < n; i++) { m.bloque(w, 0.34, 0.74, '#7a4a3a', { y: 0.12, z: i * 1.05, r: 0.08 }); for (let k = 0; k < w / 0.62 - 1; k++) m.pon(new T.IcosahedronGeometry(0.27 + az() * 0.1, 0), [['#4fa85a', '#8fd06f'], ['#4fa85a', '#8fd06f'], ['#e2735a', '#f7a98a'], ['#a77bd6', '#d6b5f2']][(i + (k % 5 === 0)) % 4], { x: -w / 2 + 0.6 + k * 0.62, y: 0.46, z: i * 1.05 }); } }); }
/** El molino grande de la popa: torre de barco, balcón y su techo. Las aspas van con las telas. */
function molino(m, v, x, y, z, s) {
  m.en({ x, y, z, s }, () => { m.cil(2.15, 1.42, 5.7, ['#eccfa6', '#fff4de'], { y: 2.85, n: 14 }).cil(2.42, 2.3, 0.5, '#a7564a', { y: 0.25, n: 14 }).cil(2.1, 2.32, 0.24, ROBLE, { y: 2.5, n: 14 }).cil(1.6, 1.76, 0.34, CORAL, { y: 5.7, n: 14 }).cil(1.8, 0.1, 2.1, '#7a5bb0', { y: 6.9, n: 14 }).esfera(0.2, '#ffce5a', { y: 7.95, n: 8 }).bloque(1, 1.75, 0.24, '#7a5bb0', { y: 1.05, z: 2.02, r: 0.1 }).cil(0.34, 0.34, 1.4, ROBLE, { y: 5.35, z: 1.75, rx: Math.PI / 2, n: 8 }).esfera(0.46, '#ffce5a', { y: 5.35, z: 2.46, n: 10 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * ARO; m.cil(0.05, 0.05, 0.8, '#fff1da', { x: Math.cos(a) * 2.2, y: 3, z: Math.sin(a) * 2.2, n: 4 }); } m.torno([[2.24, 0], [2.24, 0.1], [2.16, 0.1]], '#fff1da', { y: 3.38, n: 18 }); });
  v.en({ x, y, z, s }, () => { v.bloque(0.72, 0.9, 0.1, '#4c7f8a', { x: 0.5, y: 3.6, z: 1.72, r: 0.04 }); });
}
/** El campamento de la primera isla: la casa de quien cuida las amarras, con su torno. */
function casaNudo(m, v, x, y, z) { casita(m, v, x, y - 0.3, z, 0.35, 1.22, '#fff1d6', CORAL); m.en({ x: x + 3.4, y, z: z + 2.4 }, () => { m.cil(0.5, 0.5, 1.5, SOGA, { y: 0.75, rz: Math.PI / 2, n: 10 }); for (const s of [-1, 1]) m.cil(0.72, 0.72, 0.16, ROBLE, { x: s * 0.82, y: 0.75, rz: Math.PI / 2, n: 10 }).bloque(0.2, 1, 0.9, ROBLE, { x: s * 1.05, y: 0.5, r: 0.04 }); }); }
/** El gran mástil: el palo, la cofa, la botavara, el pico, los estayes y el bauprés. */
function mastil(m, v) {
  const [x, z, y, t] = MASTIL, [bx, bz, by] = BAUPRES, [px, pz, py] = PROA;
  m.cil(0.62, 0.34, t - y, [ROBLE, '#a86a44'], { x, y: (t + y) / 2, z, n: 10 }).cil(0.7, 1.3, 0.8, ROBLE, { x, y: t - 0.95, z, n: 12 }).cil(1.34, 1.34, 0.12, '#fff1da', { x, y: t - 0.5, z, n: 12 }).cil(1.4, 1, 0.9, '#c98a6e', { x, y: y + 0.2, z, n: 10 });
  m.tubo([[x - 0.2, y + 3.9, z + 0.1], [x - 15, y + 4.7, z + 1.7]], 0.24, ROBLE, { n: 7, tramos: 2 }).tubo([[x - 0.2, y + 13.5, z + 0.1], [x - 11, y + 14.9, z + 1.1]], 0.2, ROBLE, { n: 7, tramos: 2 });
  m.tubo([[px - 5, py - 0.6, pz], [bx, by, bz]], (k) => 0.66 - 0.26 * k, [ROBLE, '#a86a44'], { n: 8, tramos: 4 }).esfera(0.46, '#ffce5a', { x: bx, y: by, z: bz, n: 10 });
  const cabo = (a, b, r = 0.07) => m.tubo([a, b], r, SOGA, { n: 4, tramos: 1, tapas: false }); cabo([x, t - 1, z], [bx, by, bz], 0.09); cabo([x, t - 0.8, z], [MOLINO[0] - 1.6, MOLINO[2] + 1.6, MOLINO[1] - 4], 0.08); cabo([x - 11, y + 14.9, z + 1.1], [x, t - 0.8, z]); cabo([x - 15, y + 4.7, z + 1.7], [x - 11, y + 14.9, z + 1.1], 0.05);
  const luces = (a, b, n, cae) => { for (let i = 1; i < n; i++) { const t = i / n; v.esfera(0.2, '#fff1da', { x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t) - 0.24, z: mezcla(a[2], b[2], t), n: 6 }); } }; luces([x, t - 0.8, z], [bx, by, bz], 15, 0); luces([x, t - 0.8, z], [MOLINO[0] - 1.6, MOLINO[2] + 1.6, MOLINO[1] - 4], 11, 0);
  // La borda de la proa.
  let antes = null; for (let g = -46; g <= 66; g += 9) { let k = 0; while (k < 9 && cuerpo(...((p) => [p[0], NAVE.cubierta(p[0]) - 1.2, p[1]])(NAVE.en(g, 0, -0.4 - k * 0.5))) > -0.4) k++; const [a, b] = NAVE.en(g, 0, -0.4 - k * 0.5), h = sobreNave(a, b); m.cil(0.11, 0.13, 1.9, '#fff1da', { x: a, y: h + 0.3, z: b, n: 5 }); if (antes) m.tubo([antes, [a, h + 1.1, b]], 0.08, SOGA, { n: 4, tramos: 1, tapas: false }); antes = [a, h + 1.1, b]; }
}
/** La cumbre: la cubierta de mando. Un piso redondo de tablas y, al lado de quien llega, el timón de la nave. */
function llegada(m, v, ha, b, o) {
  void v; m.cil(3.5, 3.9, 0.5, ['#a86a44', '#d8b083'], { x: o.x, y: o.y - 0.18, z: o.z, n: 22 }).cil(3.7, 3.7, 0.06, '#e3bf94', { x: o.x, y: o.y + 0.1, z: o.z, n: 22 });
  m.en({ x: o.x + 4.4, y: o.y, z: o.z + 0.9, ry: 0.28 }, () => { m.cil(0.5, 0.28, 1.5, ROBLE, { y: 0.75, n: 8 }); m.en({ y: 2.1, z: 0.32 }, () => { m.pon(new T.TorusGeometry(1.12, 0.13, 6, 22), '#c98a4e').pon(new T.TorusGeometry(0.44, 0.1, 6, 14), '#ffce5a'); for (let i = 0; i < 8; i++) m.en({ rz: (i / 8) * ARO }, () => m.cil(0.06, 0.07, 1.62, ROBLE, { y: 0.81, n: 5 })); }); });
  ha.push([o.x + 1, o.y + 2.4, o.z + 1.6, 4]); void b;
}
/** El muelle sobre la laguna: tablas, pilotes y un farol en la punta; al final, la plataforma de la amarra. */
function muelle(m, tr, v) {
  const L = largoDe(tr), n = Math.round(L / 0.5), k = Math.round(L / 3.4); for (let i = 0; i <= n; i++) { const [x, y, z] = enTramo(tr, i / n, 0, 0), q = camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], i / n)))]; m.hueso = LOSA(mezcla(largos[tr[0]], largos[tr[1]], i / n)); m.caja(2.9, 0.16, 0.44, ['#d8b083', '#c79a6a', '#e3bf94'][i % 3], { x, y: y + 0.02, z, ry: Math.atan2(q.t.x, q.t.z) }); m.hueso = 0; }
  for (let i = 0; i <= k; i++) for (const l of [-1.55, 1.55]) { const [x, y, z] = enTramo(tr, i / k, l, 0); m.cil(0.2, 0.22, y - H.agua + 2.9, ROBLE, { x, y: (y + 1 + H.agua - 1.9) / 2, z, n: 6 }).cil(0.24, 0.24, 0.16, '#fff1da', { x, y: y + 1, z, n: 6 }); }
  for (const l of [-1.55, 1.55]) m.tubo(Array.from({ length: k * 2 + 1 }, (_, i) => enTramo(tr, i / (k * 2), l, 0.82 - (i % 2) * 0.22)), 0.07, SOGA, { n: 4, tramos: k * 4, tapas: false });
  const [x, y, z] = enTramo(tr, 1, 0, 0); for (const s of [-1, 1]) v.esfera(0.26, '#fff1da', { x: x + 0.4 + s * 2.3, y: y + 1.5, z: z + 0.6, n: 8 }); for (const s of [-1, 1]) m.cil(0.08, 0.1, 1.6, ROBLE, { x: x + 0.4 + s * 2.3, y: y + 0.6, z: z + 0.6, n: 5 }); m.cil(3.1, 3.1, 0.3, '#c79a6a', { x: x + 0.4, y: y - 0.2, z: z - 0.8, n: 16 }); for (const a of [0.4, 1.7, 3, 4.6]) m.cil(0.24, 0.26, 3.6, ROBLE, { x: x + 0.4 + Math.cos(a) * 2.6, y: y - 1.9, z: z - 0.8 + Math.sin(a) * 2.6, n: 6 });
}
function propio(m, v, ha, b) {
  const az = semilla(17), libre = (x, z, y, r) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r && c.p.y - y < 7 && y - c.p.y < 6);
  for (const t of tramosDe('rama')) andador(m, t, { losa: CREMA, borde: ['#fff6e2', '#f3dfb8'], poste: '#a7664a', cuerda: '#f3e3c3', medio: 1.3, prende: true, canto: 0.26 });
  for (const t of tramosDe('puente')) puenteColgante(m, t); for (const t of tramosDe('amarra')) amarra(m, t); for (const t of tramosDe('muelle')) muelle(m, t, v);
  { const l = PASOS(), t = l[0][5]; for (const [j, [x, y, z, ry, k]] of l.entries()) { m.hueso = LOSA(mezcla(largos[t[0]], largos[t[1]], k)); m.pon(new T.CylinderGeometry(1.55, 1.64, 0.26, 8), CREMA[j % 3], { x, y: y + 0.02, z, ry, sx: 1.1 }); m.hueso = 0; for (const s of [-1, 1]) { const [a, c, d] = enTramo(t, k, s * 1.5, 0.7); m.cil(0.08, 0.1, 1.5, '#a7664a', { x: a, y: c, z: d, n: 5 }); } } const n = l.length * 2 - 2; for (const s of [-1.5, 1.5]) m.tubo(Array.from({ length: n + 1 }, (_, i) => enTramo(t, i / n, s, 1.36 - (i % 2) * 0.2)), 0.06, SOGA, { n: 4, tramos: n * 2, tapas: false }); }
  for (const [a, q] of CUERDAS) { const L = Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]); soga(m, a, q, L > 14 ? 0.3 : 0.2, 0.05); noray(m, a, 0.8); }
  { const p = camino[tramosDe('amarra')[0][0]].p; for (const s of [-2, 2]) noray(m, [p.x + 1.4, p.z + s * 0.9, p.y - 0.8], 0.85); }
  // Los ojos de buey: en el casco también vive gente.
  for (const [x, y, r] of [[17.6, 33.4, 0.72], [22.4, 33, 0.72], [36.4, 33.2, 0.72], [44.6, 33.6, 0.72], [49.4, 34.4, 0.62], [28, 29.4, 0.6], [34, 28.6, 0.6]]) { const z = frente(x, y); if (z == null) continue; const e = 1.2, nx = cuerpo(x + e, y, z) - cuerpo(x - e, y, z), ny = cuerpo(x, y + e, z) - cuerpo(x, y - e, z), nz = cuerpo(x, y, z + e) - cuerpo(x, y, z - e), en = { x, y, z: z + 0.12, ry: Math.atan2(nx, nz), rx: 0 }, cae = Math.atan2(-ny, Math.hypot(nx, nz)); m.en(en, () => m.en({ rx: cae }, () => m.pon(new T.TorusGeometry(r, 0.2, 6, 14), ['#e8b64a', '#ffdf8e']).cil(r * 1.1, r * 1.1, 0.5, '#2b4a63', { z: -0.2, rx: Math.PI / 2, n: 12 }))); v.en(en, () => v.en({ rx: cae }, () => v.cil(r * 0.88, r * 0.88, 0.06, '#4c7f8a', { z: 0.08, rx: Math.PI / 2, n: 12 }))); ha.push([x, y, z + 1, 2.4]); }
  mastil(m, v); molino(m, v, MOLINO[0], MOLINO[2], MOLINO[1], MOLINO[3]); casaNudo(m, v, CASA[0], CASA[2], CASA[1]);
  // El caserío de la proa, los huertos y los tendederos.
  for (const [x, z, ry, s, p, t] of CASERIO) casita(m, v, x, sobreNave(x, z) - 0.1, z, ry, s, p, t); for (const [x, z, ry, w, n] of HUERTOS) huerto(m, x, sobreNave(x, z) - 0.1, z, ry, w, n, az); huerto(m, 9.8, 26.5, 12.4, 0.1, 4.4, 2, az);
  for (const l of TENDEDEROS) { for (const [x, y, z] of l) m.cil(0.09, 0.11, 2.9, ROBLE, { x, y: y - 1.3, z, n: 5 }); m.tubo([l[0], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2 - 0.3, (l[0][2] + l[1][2]) / 2], l[1]], 0.04, SOGA, { n: 4, tramos: 6, tapas: false }); }
  b.push([CASA[0] - 1.1, CASA[2] - 1, CASA[1] - 2.2, 9.1, 1.25, '#ff9a2e'], [3.6, MOLINO[2] - 0.9, -4.4, 6.6, 1.25, '#ff9a2e'], [MASTIL[0], MASTIL[3] - 0.5, MASTIL[1], 4, 1.5, '#ffb43c']); ha.push([CASA[0] + 1, CASA[2] + 1.8, CASA[1] + 2.2, 4], [MOLINO[0], MOLINO[2] + 5, MOLINO[1] + 4, 5], [52, 44, 0, 5]);
  // Los árboles: pocos, y ninguno delante del camino.
  const YA = [...CASERIO, ...HUERTOS, ...VECINOS().map(([, x, , z]) => [x, z + 0.6])].map(([x, z]) => [x, z]); for (let i = 0; i < 700; i++) { const n = i % 4, k = I[n], g = az() * 360, u = 0.35 + az() * 0.55, [cx, cz] = k.c, x = cx + Math.cos(g) * k.r[0] * u, z = cz + Math.sin(g) * k.r[1] * u, q = k.q(x, z), y = k.alto(q, x); if (q > 0.88 || !libre(x, z, y, 2.9) || Math.hypot(x - CASA[0], z - CASA[1]) < 4.8 || (n === 0 && x < -12 && z > 11) || Math.hypot(x - MOLINO[0], z - MOLINO[1]) < 6 || Math.hypot(x - 9.8, z - 13) < 4 || Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 5 && Math.abs(o.y - y) < 9) || (n === 2 && Math.abs(x - 24) < 9 && z < -8) || YA.some(([a, c]) => Math.hypot(a - x, c - z) < 3)) continue; YA.push([x, z]); copa(m, x, y - 0.2, z, 0.6 + az() * 0.42, FLORES[Math.floor(az() * 5)], az); }
}
/** La cara de delante de la roca en (x, y): su z. */
const frente = (x, y, z = 20) => { for (let i = 0; i < 300; i++) { const d = cuerpo(x, y, z); if (d < 0.03) return z; z -= Math.max(0.05, d * 0.5); if (z < -30) return null; } return z; };
const sobreNave = (x, z) => NAVE.alto(Math.min(1, NAVE.q(x, z)), x);
/** [x, z, giro, escala, pared, techo] */
const CASERIO = [[49.8, -4.4, 0.16, 0.95, '#fff1d6', TURQ], [54.2, -8.8, -0.3, 0.85, '#fbd9c4', LILA], [44.8, -3, 0.3, 0.86, '#eaf3ea', CORAL], [48, -10.6, 0.1, 1, '#fff6e2', SOL]], HUERTOS = [[36.4, 3.6, 0.05, 4.4, 2]];
/** Quienes viven aquí, por ahora con ropa prestada del pueblo: [quién, x, alto, z, hacia dónde mira, talla]. */
const VECINOS = () => [['carpintero', -14.4, 22.95, 15.4, 0.3], ['campesino', 17.6, null, -8.8, -0.05], ['costurera', 49.4, null, 0, 0.1], ['osezno', 54, null, -4, 0.3, 0.74], ['florista', 12.4, 26.5, 13.2, 0]];
function vecinos() {
  const [piel, linea] = pielYLinea(), K = 0.034, G = new T.Group(), pon = (g, mt) => { const o = new T.Mesh(g, mt); o.scale.setScalar(K); o.layers.set(1); G.add(o); }, q = cocidoDe(1);
  if (q) { const g = new T.BufferGeometry(), c = new T.BufferGeometry(); for (const [n, l] of [['position', q.P], ['normal', q.N], ['color', q.C]]) g.setAttribute(n, new T.Float32BufferAttribute(l, 3)); g.setIndex(q.I); for (const n of ['position', 'normal']) c.setAttribute(n, g.attributes[n]); c.setIndex(q.I.slice(0, q.borde)); pon(g, piel); pon(c, linea); return G; } // el contorno son los mismos puntos
  const l = VECINOS().map(([q, x, y, z, ry, k = 1]) => { const M = new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(k, k, k)).setPosition(x / K, (y ?? sobreNave(x, z) - 0.1) / K, z / K); return estatuaLigera(q).map((g) => g.applyMatrix4(M)); }), r = [0, 1].map((i) => mergeGeometries(l.map((g) => g[i])));
  globalThis.VECINDAD?.([r]); pon(r[0], piel); pon(r[1], linea); return G;
}
function agüita(G, m) {
  G.add(islas(), telas(), reflejos(), vecinos());
  const la = remanso(H.c[0], H.agua, H.c[1], H.r[0] * 0.99, H.r[1] * 0.99, 48), uv = la.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, Math.abs(uv.getY(i))); // sin la raya donde el círculo se cierra
  const L = [la]; for (const [a, b, w0, w1] of CAIDAS) L.push(cortina([a[0], a[2], a[1]], [b[0], b[2], b[1]], w0, w1, 0.9, { hebras: false }));
  G.add(new T.Mesh(juntas(L), m));
}
/** Una amarra: tres cabos torcidos que cuelgan un poco, con su nudo en cada punta. */
function soga(m, a, b, r = 0.26, panza = 0.05) {
  const A = new T.Vector3(a[0], a[2], a[1]), B = new T.Vector3(b[0], b[2], b[1]), D = B.clone().sub(A), L = D.length(), u = new T.Vector3(D.z, 0, -D.x).normalize(), w = u.clone().cross(D).normalize(), n = Math.max(6, Math.round(L / 1.1));
  for (let k = 0; k < 2; k++) m.tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, g = (t * L) / (r * 9) + k * Math.PI, p = A.clone().addScaledVector(D, t).addScaledVector(u, Math.cos(g) * r * 0.55).addScaledVector(w, Math.sin(g) * r * 0.55); p.y -= L * panza * 4 * t * (1 - t); return p.toArray(); }), r * 0.72, k ? SOGA : SOGAS, { n: 5, tramos: n, tapas: false });
  for (const p of [A, B]) m.esfera(r * 2.1, SOGA, { x: p.x, y: p.y, z: p.z, n: 8, sy: 0.85 });
}
/** La subida por la amarra grande: el cabo gordo y, encima, sus gradas de tabla con pasamanos. */
function amarra(m, tr) {
  const L = largoDe(tr), n = Math.round(L / 0.9), r = 0.95;
  for (let k = 0; k < 3; k++) m.tubo(Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i / (n * 2), q = camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t)))], g = (t * L) / 1.9 + (k * ARO) / 3, [x, y, z] = enTramo(tr, t, Math.cos(g) * r * 0.62, -1.25 + Math.sin(g) * r * 0.62); void q; return [x, y, z]; }), r * 0.66, [SOGA, SOGAS, '#dbb270'][k], { n: 6, tramos: n * 2 });
  for (let i = 0; i <= n; i++) { const t = i / n, q = camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t)))], [x, y, z] = enTramo(tr, t, 0, 0); m.hueso = LOSA(mezcla(largos[tr[0]], largos[tr[1]], t)); m.caja(2.5, 0.2, 0.62, CREMA[i % 3], { x, y: y + 0.02, z, ry: Math.atan2(q.t.x, q.t.z) }); m.hueso = 0; }
  for (const l of [-1.3, 1.3]) { const k = Math.round(L / 2.6); for (let i = 0; i <= k; i++) { const [x, y, z] = enTramo(tr, i / k, l, 0.6); m.cil(0.09, 0.11, 1.3, '#7a4a32', { x, y, z, n: 5 }); } m.tubo(Array.from({ length: k * 2 + 1 }, (_, i) => enTramo(tr, i / (k * 2), l, 1.16 - (i % 2) * 0.16)), 0.065, '#f3e3c3', { n: 4, tramos: k * 4, tapas: false }); }
}
/** Un noray de piedra, donde se amarra. */
const noray = (m, [x, z, y], s = 1) => { m.cil(1.05 * s, 1.35 * s, 2.1 * s, ['#8a5a50', '#c98a6e'], { x, y: y + 0.6 * s, z, n: 9 }).cil(1.5 * s, 1.3 * s, 0.6 * s, '#f0d3ac', { x, y: y + 1.8 * s, z, n: 9 }); };
const nubesPropias = () => { const az = semilla(9); return algodon(Array.from({ length: 13 }, (_, i) => [mezcla(-330, 330, i / 12) + (az() - 0.5) * 30, 2 + az() * 8, -330 - az() * 160, 20 + az() * 13]), ['#cdc8ea', '#ffffff']); };
