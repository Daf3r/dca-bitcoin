// Las piezas de las islas del cielo (composición, en bloques): las islas y sus cristales, las amarras, los escalones que flotan, los campamentos y el agua.
const { cuerpo, I, H, CUERDAS, CAIDAS, CAMPS, SUELTAS, CORAZON } = SUYO;
const CREMA = ['#f3e3c3', '#e6d0a6', '#fbf0d8'], SOGA = '#e9c98b', SOGAS = '#c99a55', CORAL = '#e2735a';
const llega = (y) => alturasDe(y);
/** Un cristal: prisma de seis lados con su punta. Hacia abajo cuelga; hacia arriba crece. */
function cristal(m, x, y, z, r, L, az, abajo = true) { const s = abajo ? -1 : 1, rx = (az() - 0.5) * 0.34, rz = (az() - 0.5) * 0.34; m.en({ x, y, z, rx, rz, ry: az() * 6 }, () => { m.pon(tallada(new T.CylinderGeometry(abajo ? r : r * 0.82, abajo ? r * 0.82 : r, L * 0.62, 6, 1, true)), '#ffffff', { y: s * L * 0.31 }); m.pon(tallada(new T.ConeGeometry(r * 0.82, L * 0.38, 6, 1, true)), '#ffffff', { y: s * L * 0.81, rx: abajo ? Math.PI : 0 }); }); }
/** Un árbol de copa en nube: tronco y tres bolas. */
function copa(m, x, y, z, s, c, az) { m.cil(0.13 * s, 0.2 * s, 1.9 * s, '#7b5140', { x, y: y + 0.8 * s, z, n: 5, abierto: true }); for (const [u, v, w, r] of [[0, 2.5, 0, 1.12], [0.72, 1.95, 0.2, 0.78], [-0.68, 2.05, -0.1, 0.72]]) m.pon(new T.IcosahedronGeometry(r * s, 1), c, { x: x + u * s, y: y + v * s, z: z + w * s, ry: az() * 6 }); }
const FLORES = [['#a77bd6', '#d6b5f2'], ['#ee8fb4', '#ffc6d8'], ['#54b79a', '#a5e0b4'], ['#54b79a', '#a5e0b4'], ['#f3b04d', '#ffdf8e']];
function islas() {
  const quieta = [[rellanos.cabana, 3, 7, false], [rellanos.torre, 3.4, 8], [rellanos.cumbre, 4.1, 9, false], [rellanos.osos, 4.8, 8, false]], q = cuaja(conRepisa(cuerpo, { quieta }), [-24, 10, -34, 70, 60, 30], 0.92);
  const az = semilla(83), K = new Modelo(), luz = [];
  // Los cristales cuelgan por debajo, más largos al centro.
  I.forEach((i, n) => { const paso1 = 2.7, [cx, cz] = i.c; for (let a = -14; a <= 14; a++) for (let b = -10; b <= 10; b++) { const x = cx + (a + (b & 1) / 2) * paso1 + (az() - 0.5) * 1.3, z = cz + b * paso1 * 0.9 + (az() - 0.5) * 1.3, k = i.q(x, z), u = az(); if (k > 0.93 || u < (i.hondo > 6 ? 0.42 : 0.3)) continue; const y = i.bajo(k) + 0.9 + (x - cx) * i.ladea, L = (i.hondo > 6 ? 1.4 + az() * 2.2 : 0.7 + az() * 1.1) * (1.25 - k * 0.6) + (i.hondo > 15 ? 1.2 : 0); cristal(K, x, y, z, 0.42 + az() * 0.5, L, az); luz.push(n); } });
  if (CORAZON) { const [x, y, z, r, L] = CORAZON; cristal(K, x, y + 3, z, r, L + 3, () => 0.5); for (let j = 0; j < 6; j++) { const g = (j / 6) * ARO; cristal(K, x + Math.cos(g) * r * 1.5, y + 3.6, z + Math.sin(g) * r * 1.4, r * 0.55, L * 0.62 + 2.4 + az(), az); } } // la piedra que la sostiene en el aire
  const S1 = llega(I[0].y + 1), DE = I.map((i) => llega(i.y + 1.5)); void S1;
  const cual = (x, y, z) => { let m = 9e9, j = 0; I.forEach((i, n) => { const d = Math.abs(i.d(x, y, z)); if (d < m) { m = d; j = n; } }); return j; };
  for (const [x, y, z, r] of SUELTAS) { K.m.identity?.(); for (let j = 0; j < 5; j++) cristal(K, x + (az() - 0.5) * r, y - r * 0.3, z + (az() - 0.5) * r, 0.3 * r, (0.8 + az()) * r, az); }
  const t = tramosDe('salto')[0], pasos = []; if (t) { const L = largoDe(t), n = Math.round(L / 2.35); for (let j = 0; j <= n; j++) { const [x, y, z] = enTramo(t, j / n, 0, 0); pasos.push([x, y, z]); for (let k = 0; k < 3; k++) cristal(K, x + (az() - 0.5) * 1.4, y - 0.9, z + (az() - 0.5) * 1.4, 0.3 + az() * 0.16, 1 + az() * 1.1, az); } }
  // La aguja de cristal de la cumbre: se enciende al llegar.
  const o = rellanos.cumbre; for (const [u, w, r, L] of [[3.6, -2.4, 0.95, 5.4], [4.8, -1.2, 0.7, 3.6], [2.4, -3.4, 0.7, 3.8], [5.4, -2.8, 0.55, 2.6]]) cristal(K, o.x + u, o.y - 0.5, o.z + w, r, L, az, false);
  const R = new Modelo(); for (const [x, y, z, r] of SUELTAS) R.pon(tallada(new T.CylinderGeometry(r, r * 0.34, r * 1.3, 8, 2)), '#ffffff', { x, y: y - r * 0.4, z, ry: x }).pon(tallada(new T.ConeGeometry(r * 1.04, r * 0.5, 8, 1)), '#ffffff', { x, y: y + r * 0.42, z, ry: x }); for (const [x, y, z] of pasos) R.pon(tallada(new T.CylinderGeometry(1.5, 0.7, 1.5, 9, 1)), '#ffffff', { x, y: y - 0.82, z, ry: x });
  return mallaCon(q, (x, y, z) => [0, DE[cual(x, y, z)], 0, y], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu; ${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} vec3 b; float cri = step(1.5, vDato.x);
      if (cri > .5) { float h = ruido(P.xz*.9 + 3.); b = mix(vec3(.06,.56,.66), vec3(.44,.26,.86), smoothstep(.35, .72, h)); b = mix(b, vec3(.70,.93,.98), .22*smoothstep(.2, 1., fn.x*.6 + fn.z*.5)); }
      else {
        // La tierra, en capas de color, como un pastel cortado.
        float v = P.y*.52 + (ruido(P.xz*.13) - .5)*2.4 + (hn - .5)*.8, i = floor(v), f = fract(v), a = azar1(vec2(i, 3.)); vec3 c1 = vec3(.70,.30,.235), c2 = vec3(.86,.50,.36), c3 = vec3(.94,.76,.56), c4 = vec3(.45,.215,.27);
        b = a < .3 ? c1 : a < .58 ? c2 : a < .8 ? c3 : c4; b *= .90 + .16*hf; b = mix(b, b*.74, smoothstep(.10, .0, f)); b *= mix(vec3(.72,.70,.86), vec3(1.14,1.08,1.), smoothstep(-.3, .8, fn.x*.6 + fn.z*.4 + fn.y*.2));
        float ver = smoothstep(.46, .54, fn.y + (hn - .5)*.3); vec3 g = mix(vec3(.20,.47,.17), vec3(.47,.66,.22), ruido(P.xz*.5)*.6 + hf*.4); float fl = ruido(P.xz*.33 + 9.), pu = smoothstep(.62, .74, ruido(P.xz*2.7)); g = mix(g, fl < .42 ? vec3(.62,.38,.80) : fl < .56 ? vec3(.95,.52,.66) : vec3(.98,.80,.32), pu*.85);
        b = mix(b, g, ver); }
      diffuseColor.rgb = b*mix(1., .62, uNoche*(1. - cri));`,
    normal: 'nm = normalize(nm + bulto(vMundo, fn)*(1. - cri)*.8);',
    brillo: `${LUNA} { float on = smoothstep(-2., 6., uTu - vDato.y), va = .85 + .15*sin(uReloj*.6 + vMundo.x*.3); outgoingLight += cri*diffuseColor.rgb*mix(.16, mix(.30, 1.15*va, on), uNoche); outgoingLight += cri*diffuseColor.rgb*on*(1. - uNoche)*.22;
      // Lo que alumbran los cristales: la panza de la isla, desde abajo.
      outgoingLight += (1. - cri)*diffuseColor.rgb*vec3(.42,.78,1.05)*uNoche*max(0., -fn.y + .1)*mix(.22, .80, on); }`,
  }), [[K.geometria(), (x, y, z) => [2, y > 50 ? llega(51) : DE[cual(x, y, z)], 0, y]], [R.geometria(), (x, y) => [0, llega(y), 0, y]]]);
}
/** Una amarra: tres cabos torcidos que cuelgan un poco, con su nudo en cada punta. */
function soga(m, a, b, r = 0.26, panza = 0.05) {
  const A = new T.Vector3(a[0], a[2], a[1]), B = new T.Vector3(b[0], b[2], b[1]), D = B.clone().sub(A), L = D.length(), u = new T.Vector3(D.z, 0, -D.x).normalize(), w = u.clone().cross(D).normalize(), n = Math.max(6, Math.round(L / 1.1));
  for (let k = 0; k < 2; k++) m.tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, g = (t * L) / (r * 9) + k * Math.PI, p = A.clone().addScaledVector(D, t).addScaledVector(u, Math.cos(g) * r * 0.55).addScaledVector(w, Math.sin(g) * r * 0.55); p.y -= L * panza * 4 * t * (1 - t); return p.toArray(); }), r * 0.72, k ? SOGA : SOGAS, { n: 5, tramos: n * 2, tapas: false });
  for (const p of [A, B]) m.esfera(r * 2.1, SOGA, { x: p.x, y: p.y, z: p.z, n: 8, sy: 0.85 });
}
/** La subida por la amarra grande: el cabo gordo y, encima, sus gradas de tabla con pasamanos. */
function amarra(m, tr) {
  const L = largoDe(tr), n = Math.round(L / 0.9), r = 0.95;
  for (let k = 0; k < 3; k++) m.tubo(Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i / (n * 2), q = camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t)))], g = (t * L) / 1.9 + (k * ARO) / 3, [x, y, z] = enTramo(tr, t, Math.cos(g) * r * 0.62, -1.25 + Math.sin(g) * r * 0.62); void q; return [x, y, z]; }), r * 0.66, [SOGA, SOGAS, '#dbb270'][k], { n: 7, tramos: n * 4 });
  for (let i = 0; i <= n; i++) { const t = i / n, q = camino[Math.min(tr[1], Math.round(mezcla(tr[0], tr[1], t)))], [x, y, z] = enTramo(tr, t, 0, 0); m.hueso = LOSA(mezcla(largos[tr[0]], largos[tr[1]], t)); m.bloque(2.5, 0.2, 0.62, CREMA[i % 3], { x, y: y + 0.02, z, ry: Math.atan2(q.t.x, q.t.z), r: 0.05 }); m.hueso = 0; }
  for (const l of [-1.3, 1.3]) { const k = Math.round(L / 2.6); for (let i = 0; i <= k; i++) { const [x, y, z] = enTramo(tr, i / k, l, 0.6); m.cil(0.09, 0.11, 1.3, '#7a4a32', { x, y, z, n: 5 }); } m.tubo(Array.from({ length: k * 2 + 1 }, (_, i) => enTramo(tr, i / (k * 2), l, 1.16 - (i % 2) * 0.16)), 0.065, '#f3e3c3', { n: 4, tramos: k * 4, tapas: false }); }
}
/** Un noray de piedra, donde se amarra. */
const noray = (m, [x, z, y], s = 1) => { m.cil(1.05 * s, 1.35 * s, 2.1 * s, ['#8a5a50', '#c98a6e'], { x, y: y + 0.6 * s, z, n: 9 }).cil(1.5 * s, 1.3 * s, 0.6 * s, '#f0d3ac', { x, y: y + 1.8 * s, z, n: 9 }); };
/** El campamento de la primera isla: la casa del nudo, con su torno y su mástil de velas. */
function casaNudo(m, v, x, y, z) {
  m.en({ x, y, z, ry: 0.12 }, () => { m.bloque(4.4, 2.7, 3.4, '#fff1d6', { y: 1.35, r: 0.08 }).bloque(4.5, 0.5, 3.5, '#a7564a', { y: 0.25, r: 0.05 }).bloque(0.95, 1.7, 0.16, '#2f8f97', { x: -0.9, y: 1.05, z: 1.72, r: 0.06 });
    for (const s of [-1, 1]) m.en({ y: 3.5, x: s * 1.28, rz: -s * 0.72 }, () => m.bloque(3.4, 0.26, 4.1, CORAL, { r: 0.06 })); m.cil(0.12, 0.16, 7.6, '#7a4a32', { x: 2.9, y: 3.8, z: 0.4, n: 6 }); for (const [h, w, c] of [[5.9, 2.2, '#f7c65b'], [4.4, 2.9, '#4fb7b2'], [2.8, 3.5, '#f59a86']]) { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(w, 0.1); s.lineTo(0, 1.35); m.pon(new T.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }), c, { x: 2.95, y: h, z: 0.4 }); } });
  v.en({ x, y, z, ry: 0.12 }, () => v.bloque(0.95, 0.95, 0.08, '#4c7f8a', { x: 1.05, y: 1.55, z: 1.72, r: 0.04 }));
}
/** El de la segunda: un molino de viento, con cuatro aspas de tela. Al llegar, se pone a girar. */
function molino(m, v, x, y, z, s = 1) {
  m.en({ x, y, z, s }, () => { m.cil(1.35, 2, 5.6, ['#f2d6b0', '#fff4de'], { y: 2.8, n: 12 }).cil(1.62, 1.5, 0.35, '#a7564a', { y: 5.6, n: 12 }).cil(0.1, 1.65, 1.9, '#7a5bb0', { y: 6.7, n: 12 }).bloque(0.95, 1.7, 0.2, '#7a5bb0', { y: 0.85, z: 1.92, r: 0.06 }).cil(0.3, 0.3, 0.9, '#7a4a32', { y: 5.3, z: 1.75, rx: Math.PI / 2, n: 8 });
    for (let i = 0; i < 4; i++) m.en({ y: 5.3, z: 2.15, rz: 0.42 + (i * Math.PI) / 2 }, () => { m.caja(0.14, 3.9, 0.12, '#7a4a32', { y: 1.95 }); m.caja(1.15, 2.7, 0.06, ['#f7c65b', '#4fb7b2', '#f59a86', '#b79ae0'][i], { x: 0.62, y: 2.4 }); }); });
  v.en({ x, y, z, s }, () => v.bloque(0.7, 0.8, 0.1, '#4c7f8a', { y: 3.3, z: 1.62, r: 0.04 }));
}
function propio(m, v, ha, b) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: CREMA, borde: ['#fff6e2', '#f3dfb8'], poste: '#a7664a', cuerda: '#f3e3c3', medio: 1.3, prende: true, canto: 0.26 });
  for (const t of tramosDe('puente')) puenteColgante(m, t); for (const t of tramosDe('amarra')) amarra(m, t);
  { const t = tramosDe('salto')[0]; if (t) { const L = largoDe(t), n = Math.round(L / 2.35); for (let j = 0; j <= n; j++) { const [x, y, z] = enTramo(t, j / n, 0, 0); m.hueso = LOSA(mezcla(largos[t[0]], largos[t[1]], j / n)); m.cil(1.42, 1.5, 0.24, CREMA[j % 3], { x, y: y + 0.02, z, n: 9 }); m.hueso = 0; } } }
  for (const [a, q] of CUERDAS) soga(m, a, q, Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]) > 14 ? 0.32 : 0.2, Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]) > 14 ? 0.07 : 0.02);
  for (const [a] of CUERDAS) if (a[2] < 16) noray(m, a, 0.8); { const p = camino[tramosDe('amarra')[0][0]].p; noray(m, [p.x - 2.6, p.z + 0.4, p.y - 0.3], 1.25); noray(m, [p.x + 2.6, p.z + 0.4, p.y - 0.3], 1.25); }
  const [[ax, az1, ay], [bx, bz, by]] = CAMPS; casaNudo(m, v, ax, ay, az1); molino(m, v, bx, by, bz, 1);
  b.push([ax - 3.4, ay, az1 + 0.6, 6.6, 1.25, '#ff9a2e'], [bx - 3.4, by, bz - 2.4, 10.6, 1.25, '#ff9a2e']); ha.push([ax + 1, ay + 1.6, az1 + 2.2, 4], [bx, by + 3.3, bz + 2, 4]);
  // Los árboles de cada isla, lejos del camino.
  for (let i = 0; i < 900; i++) { const k = I[i % 3], g = az() * 360, u = az() ** 0.6, [cx, cz] = k.c, x = cx + Math.cos(g) * k.r[0] * u, z = cz + Math.sin(g) * k.r[1] * u, q = k.q(x, z), y = k.alto(q) + (x - cx) * k.ladea; if (q > 0.9 || i > 420 && i % 3 === 0 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.9 && c.p.y - y < 6 && y - c.p.y < 5) || CAMPS.some(([a, c]) => Math.hypot(a - x, c - z) < 4.4) || Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 6.4 && Math.abs(o.y - y) < 9) || I.some((j) => j !== k && j.q(x, z) < 1.1 && j.y > y && j.bajo(Math.min(1, j.q(x, z))) - y < 5) || YA.some(([a, c]) => Math.hypot(a - x, c - z) < 2.5)) continue; YA.push([x, z]); copa(m, x, y - 0.2, z, 0.66 + az() * 0.5, FLORES[Math.floor(az() * 5)], az); }
}
const YA = [];
function agüita(G, m) {
  G.add(islas());
  const L = [remanso(H.c[0], H.agua, H.c[1], H.r[0] * 0.99, H.r[1] * 0.99, 48)]; for (const [a, b, w0, w1] of CAIDAS) L.push(cortina([a[0], a[2], a[1]], [b[0], b[2], b[1]], w0, w1, 0.9, { hebras: false }));
  G.add(new T.Mesh(juntas(L), m));
}
const nubesPropias = () => { const az = semilla(9); return algodon(Array.from({ length: 13 }, (_, i) => [mezcla(-330, 330, i / 12) + (az() - 0.5) * 30, 2 + az() * 8, -330 - az() * 160, 20 + az() * 13]), ['#cdc8ea', '#ffffff']); };
