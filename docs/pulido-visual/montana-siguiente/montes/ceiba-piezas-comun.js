// ── La ceiba que es la montaña: la madera, las hojas y las piezas comunes a sus composiciones. ──
const { cuerpo, madera, hojas } = SUYO, TABLON = { losa: ['#e3b878', '#d3a263', '#efca90', '#c6935a'], borde: ['#f3dcae', '#e6c78f', '#dcb87c'], poste: '#7a4f2e', cuerda: '#f3e3b8', grada: 0.34 }, CASTANO = ['#8a5f3a', '#a5764a', '#6e4a2e'];
const VIENTO = 'float me = hoja*max(position.y - 28., 0.)*.0045; transformed.x += sin(uTiempo*.9 + position.x*.16 + position.z*.11)*me; transformed.y += sin(uTiempo*1.2 + position.x*.21)*me*.7;';
/** Las hojas: motas de luz y sombra; cada 40 segundos, con la hora de verdad, un soplo cruza la copa, y de noche suben las luciérnagas. */
const HOJAS = `vec2 q = mix(P.xy + vec2(P.z*.35, 0.), P.xz, step(.5, smoothstep(.42, .72, nm.y))); float h1 = ruido(q*1.55)*.58 + ruido(q*3.4 + 5.)*.42, h2 = ruido(q*.30 + 3.), h3 = ruido(q*7.1);
    diffuseColor.rgb *= .76 + .48*smoothstep(.32, .70, h1); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.42,1.16,.66), smoothstep(.46, .74, h2)*.6); diffuseColor.rgb *= .90 + .24*h3;
    float w = fract(uReloj/40.)*200. - 70., so = smoothstep(17., 0., abs(P.x + (P.y - 45.)*.5 - w + (h2 - .5)*16.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.30 + vec3(.050,.075,.030), so*smoothstep(.40, .62, h1 + (h3 - .5)*.3)*(1. - uNoche*.6));`;
const LUCIERNAGAS = `if (uNoche > .02) { vec3 c = floor(vMundo/1.7), f = fract(vMundo/1.7) - .5; float a = az3(c), b = az3(c + 7.3), sale = step(.80, a), r = length(f - (vec3(b, az3(c + 3.1), az3(c + 5.7)) - .5)*.5), u = fract(uReloj/20. - (vMundo.y - 32.)/46. - b*.22), en = smoothstep(.0, .08, u)*smoothstep(.60, .22, u);
      outgoingLight += (vec3(1.,.90,.42)*smoothstep(.19, .05, r)*2.6 + vec3(.80,.86,.20)*smoothstep(.50, .05, r)*.6)*sale*en*uNoche; }`;
/** Un solo material para la madera y la copa. `dato`: ¿es hoja?, ¿va acostada?, ¿es la pared de adentro?, cuánta luz le llega. */
const ceibaMate = (otro = {}) => mate(otro, {
  tapa: 'bajoLaCopa(vMundo)',
  cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: `vDato = dato; float hoja = dato.x; ${VIENTO}`,
  cabeza: `varying vec4 vDato; uniform float uReloj; ${RUIDO}\nfloat az3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719)))*43758.5453); }`,
  color: `vec3 P = vMundo; float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17);
    if (vDato.x > .5) { ${HOJAS} } else {
    // La corteza de la ceiba es clara: gris con miel, en vetas largas que siguen la madera; en los huecos, más oscura.
    float ac = smoothstep(.3, .7, vDato.y), pl = smoothstep(.45, .8, abs(nm.y)); float la = smoothstep(.40, .66, abs(nm.x)); vec2 a1 = vec2(P.x*.8, P.y*.045), a3 = vec2(P.z*.8 + 9., P.y*.045), a2 = vec2(P.y*.9 + P.z*.8, P.x*.07); float v1 = mix(mix(ruido(a1), ruido(a3), la), ruido(a2), ac), v2 = mix(mix(ruido(a1*vec2(4.6, 3.) + 7.), ruido(a3*vec2(4.6, 3.) + 7.), la), ruido(a2*vec2(3.4, 3.) + 7.), ac), v3 = ruido(vec2(P.x*1.7 + P.z*1.3, P.y*.55));
    vec3 c = mix(vec3(.455,.360,.262), vec3(.690,.590,.455), smoothstep(.20, .80, v1)); c = mix(c, vec3(.80,.715,.575), smoothstep(.60, .85, v2)*.42*(1. - pl)); c *= 1. - .22*smoothstep(.34, .22, v2)*(1. - pl); c *= .94 + .10*v3; c *= 1. - .08*smoothstep(.80, .92, fract(P.y*.42 + hn*.9))*(1. - ac)*(1. - pl);
    c *= mix(vec3(.60,.58,.80), vec3(1.14,1.09,1.01), smoothstep(-.45, .75, nm.x*.62 + nm.z*.42 + nm.y*.25))*mix(.62, 1., vDato.w);
    // Musgo: en lo que mira al cielo y al pie, en lenguas; la corteza se sigue viendo hasta el suelo.
    float mu = smoothstep(.44, .66, nm.y + (hf - .5)*.5)*smoothstep(50., 44., P.y); mu = max(mu, smoothstep(15.5, 11.5, P.y + (hn - .5)*7.)*(.5 + .5*hf)); mu = max(mu, smoothstep(.62, .74, ruido(vec2(a1.x*.7 + 3., P.y*.05)))*smoothstep(33., 18., P.y)*.55*(1. - ac));
    float suelta = smoothstep(1.4, 1.8, vDato.y); mu *= mix(1., .42, suelta); c = mix(c, c*vec3(.80,.73,.68), suelta); // las raíces del prado, con poco musgo: si no, se pierden en la grama
    c = mix(c, mix(vec3(.105,.235,.060), vec3(.310,.450,.120), hf), mu);
    // Por dentro, madera viva: anillos de miel.
    float an = ruido(vec2(atan(P.x - 28.4, P.z - 3.6)*5., P.y*.09 + hn*.3)), ra = smoothstep(.40, .60, an); vec3 miel = mix(vec3(.470,.245,.105), vec3(.700,.430,.200), ra)*(.86 + .2*hf); miel = mix(miel, mix(vec3(.10,.22,.06), vec3(.27,.38,.10), hf), smoothstep(.55, .8, nm.y)*smoothstep(17., 13., P.y));
    diffuseColor.rgb = mix(c, miel*mix(.45, 1., vDato.w), smoothstep(.44, .56, vDato.z)); }`,
  brillo: `outgoingLight += diffuseColor.rgb*vec3(.12,.19,.35)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.);
    if (vDato.x > .5) { ${LUCIERNAGAS} } else { // De noche, por dentro: la luz sale de los tres farolitos y del camino, y se apaga hacia la boca y hacia el fondo.
      float lz = 0.; for (int i = 0; i < 3; i++) { vec3 l = i == 0 ? vec3(24.6, 33., -4.) : i == 1 ? vec3(32.2, 32., -4.) : vec3(28.4, 29., 3.); lz += exp(-length((vMundo - l)*vec3(1., .72, 1.))/5.2); }
      outgoingLight += diffuseColor.rgb*vec3(1.5,.76,.27)*smoothstep(.5, .9, vDato.z)*uNoche*min(lz, 1.1)*mix(.5, 1.25, vDato.w)*smoothstep(14., 5., vMundo.z)*(.94 + .06*sin(uTiempo*.7)); }`,
});
const VERDE = ['#1f5a3a', '#358248', '#58a551', '#a5cf67'].map((c) => new T.Color(c));
/** El árbol, en una malla; y sus hojas sueltas, que le hacen el borde a la copa, en otra. */
/** Los tablones del camino en rama: cruzados, con las puntas a la vista, sobre dos troncos; por encima, un rollizo a cada orilla. Cada tabla se enciende cuando «Tú» pasa. */
const TABLAS = ['#dba566', '#c78c4c', '#e6b877', '#b97e42'];
function pasarela(m, tr, { troncos = true } = {}) {
  const az = semilla(29 + tr[0]), [a, b] = tr, L = largoDe(tr), n = Math.round(L / (m.detalle < 1 ? 1 : 0.7)), ej = (t) => Math.min(b, Math.round(mezcla(a, b, t))), pts = Math.max(3, Math.round(L / 1.9)), lado = (l, y) => Array.from({ length: pts + 1 }, (_, i) => enTramo(tr, i / pts, l, y));
  for (let i = 0; i <= n; i++) {
    const t = i / n, j = ej(t), q = camino[j], cu = sube(q, j), es = Math.abs(cu) > 0.34, al = es ? 0.4 : 0.2, [x, y, z] = enTramo(tr, t, (az() - 0.5) * 0.1, 0.26 - al / 2);
    m.hueso = LOSA(mezcla(largos[a], largos[b], t)); m.pon(piedra(Math.round((2.4 + az() * 0.3) * 10) / 10, al, Math.round((es ? 0.74 : L / n - 0.07) * 100) / 100, 0.05, false, true), TABLAS[Math.floor(az() * 4)], { x, y, z, ry: Math.atan2(q.t.x, q.t.z) + (az() - 0.5) * 0.05, rx: es ? 0 : -Math.atan(cu) }); m.hueso = 0;
  }
  for (const l of [-1, 1]) { m.tubo(lado(l * 1.14, 0.35), 0.12, '#a86f3c', { n: 5, tramos: Math.round(L / 1.3) }); if (troncos) m.tubo(lado(l * 0.8, -0.16), 0.24, '#8f5f36', { n: 6, tramos: Math.round(L / 1.6) }); }
  const k = Math.max(1, Math.round(L / 2.7)); let P = [];
  for (let i = 0; i <= k; i++) { const q = camino[ej(i / k)], l = q.w.z >= 0 ? 1 : -1, p = enTramo(tr, i / k, l * 1.3, 0); m.cil(0.1, 0.13, 1.5, TABLON.poste, { x: p[0], y: p[1] + 0.62, z: p[2], n: 5, abierto: true }); if (P.length && Math.hypot(P.at(-1)[0] - p[0], P.at(-1)[2] - p[2]) > 4.6) { if (P.length > 2) m.tubo(P, 0.06, TABLON.cuerda, { n: 3, tramos: P.length * 2, tapas: false }); P = []; } P.push([p[0], p[1] + 1.25, p[2]]); }
  if (P.length > 1) m.tubo(P, 0.06, TABLON.cuerda, { n: 3, tramos: P.length * 2, tapas: false });
}
/** Las vigas que cargan las rampas del hueco: dos troncos por rampa, con las puntas metidas en la pared, y sus puntales, amarrados con cuerda. */
function vigas(m, V, P) {
  // Cada punta se alarga hasta quedar metida en la pared.
  const mete = (a, b) => { const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], L = Math.hypot(...d); let u = 0; while (u < 9 && cuerpo(a[0] + (d[0] / L) * u, a[1] + (d[1] / L) * u, a[2] + (d[2] / L) * u) > -0.9) u += 0.3; return u < 9 ? a.map((q, i) => q + (d[i] / L) * u) : a; };
  V = V.map((l) => [mete(l[0], l[1]), ...l.slice(1, -1), mete(l.at(-1), l.at(-2))]); P = P.map(([a, b]) => [mete(a, b), b]);
  for (const l of V) for (const s of [-1, 1]) m.tubo(l.map(([x, y, z], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], d = Math.hypot(dx, dz) || 1; return [x - (dz / d) * s * 0.66, y - 0.5, z + (dx / d) * s * 0.66]; }), 0.36, s > 0 ? '#9a673a' : '#7d5230', { n: 8, tramos: l.length * 3 });
  for (const [a, b] of P) { m.tubo([a, [mezcla(a[0], b[0], 0.5), mezcla(a[1], b[1], 0.5) - 0.12, mezcla(a[2], b[2], 0.5)], b], 0.27, '#8f5f36', { n: 7, tramos: 4 }); const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d)); m.pon(new T.TorusGeometry(0.31, 0.09, 5, 12), TABLON.cuerda, { x: b[0] - d.x * 0.9, y: b[1] - d.y * 0.9, z: b[2] - d.z * 0.9, rx: q.x, ry: q.y, rz: q.z }); }
}
/** El ojo de agua: su espejo, hundido, sin espuma en la orilla, porque ahí el agua está quieta. */
const espejo = ({ x, y, z, rx, rz }) => { const g = remanso(x, y, z, rx * 1.12, rz * 1.12, 40), q = g.attributes.uv; for (let i = 0; i < q.count; i++) q.setX(i, q.getX(i) * 0.7); return g; };
/** Su orilla: piedras trabadas, con musgo en el lomo, y un paso libre por donde sale el agua (`sale`: hacia dónde). */
function brocal(m, { x, y, z, rx, rz, orilla }, sale) {
  const az = semilla(83), PI = ['#8f9aa0', '#a7b0b1', '#7c888f', '#b9bdb6'], MU = ['#5f9a3f', '#86b84a', '#4a8436'], n = 25;
  for (let i = 0; i < n; i++) {
    const a = ((i + (az() - 0.5) * 0.3) / n) * ARO, dif = Math.abs(((a - sale + Math.PI * 3) % ARO) - Math.PI); if (dif < 0.3) continue;
    const e = orilla(a) * (1.03 + az() * 0.07), s = (Math.sin(a) < -0.1 ? 0.86 : 0.6) + az() * 0.3, p = { x: x + Math.cos(a) * rx * e, y: y - 0.02 + az() * 0.06, z: z + Math.sin(a) * rz * e, ry: az() * 6, sx: s * 1.15, sy: s * 0.72, sz: s };
    m.pon(roca(i), PI[i % 4], p); if (i % 5 !== 2) m.pon(roca(i), MU[i % 3], { ...p, y: p.y + s * 0.2, sx: s * 0.98, sy: s * 0.62, sz: s * 0.86 });
  }
  // Lajas por fuera, a medio enterrar, y hojas de lirio sobre el agua quieta.
  for (const [a, e, s] of [[2.5, 1.28, 0.9], [3.6, 1.3, 1], [0.5, 1.26, 0.8], [-0.5, 1.3, 0.9], [-2.2, 1.34, 0.7]]) m.pon(roca(Math.round(a * 3 + 9)), PI[2], { x: x + Math.cos(a) * rx * e, y: y + 0.2, z: z + Math.sin(a) * rz * e, sx: s, sy: 0.3, sz: s * 0.7, ry: a });
  for (const [u, w, s] of [[-0.58, -0.3, 0.62], [-0.44, 0.02, 0.44], [0.6, -0.26, 0.56], [0.46, -0.5, 0.4], [-0.3, -0.62, 0.46]]) { m.pon(new T.CylinderGeometry(s, s * 0.94, 0.06, 14, 1, false, 0.3, ARO - 0.6), ['#3f8f45', '#7dbb55'], { x: x + u * rx, y: y + 0.05, z: z + w * rz, ry: u * 9 }); if (s > 0.55) for (let i = 0; i < 6; i++) { const a = i * 1.047; m.esfera(0.14, i % 2 ? '#ffd3e4' : '#ff9fca', { x: x + u * rx + Math.sin(a) * 0.16, y: y + 0.2, z: z + w * rz + Math.cos(a) * 0.16, sy: 1.5, n: 6 }); } }
}
/** El labio de la cascada: por detrás, dos piedras a cada lado del cauce, con musgo, sujetan la orilla. */
function labio(m) { const p = rioAlto.at(-1).p; for (const [x, z, s, i] of [[-1.7, -0.5, 0.9, 1], [1.75, -0.7, 0.85, 4], [-1.5, -2, 0.55, 2], [1.6, -2.3, 0.6, 5]]) { const q = { x: p.x + x, y: p.y - 0.1, z: p.z + z, ry: i * 1.3, sx: s * 1.15, sy: s * 0.66, sz: s }; m.pon(roca(i), i % 2 ? '#8f9aa0' : '#a7b0b1', q).pon(roca(i), '#6fa046', { ...q, y: q.y + s * 0.17, sx: s, sy: s * 0.6, sz: s * 0.86 }); } }
function arbol(G, { quieta, limpia = null, caja, luz = () => 1, esDentro = () => 0, acostada, racimos = 2600, echa = [] }) {
  const f = conRepisa(cuerpo, { quieta, medio: 1.6, grueso: 1.5 }), q = cuaja(limpia ? (x, y, z) => { const d = f(x, y, z), h = d < 1.5 ? limpia(x, y, z) : 0; return h < -0.3 ? Math.max(d, -h - 0.3) : d; } : f, caja, 0.86), hoja = [], k = new T.Color(); // `limpia`: el hueco, donde el camino no lleva repisa de corteza sino vigas
  const o = mallaCon(q, (x, y, z) => { const h = hojas(x, y, z) < madera(x, y, z) ? 1 : 0; hoja.push(h); return [h, acostada(x, y, z), h ? 0 : esDentro(x, y, z), luz(x, y, z)]; }, ceibaMate(), echa);
  const C = o.geometry.attributes.color.array, { P, N } = q; // la copa, más clara arriba que por debajo
  const verde = (i, sube = 0) => { const u = tope(N[i + 1] * 0.55 + 0.42 + sube + (ruido(P[i] * 0.4, P[i + 2] * 0.4 + P[i + 1] * 0.3) - 0.5) * 0.3); return k.copy(VERDE[0]).lerp(VERDE[1], paso(0, 0.38, u)).lerp(VERDE[2], paso(0.34, 0.74, u)).lerp(VERDE[3], paso(0.8, 1.1, u) * 0.8); };
  hoja.forEach((h, i) => { if (h) verde(i * 3).toArray(C, i * 3); }); G.add(o);
  if (!hoja.some(Boolean)) return; // la copa va aparte (ceiba-copa.js)
  const az = semilla(19), p = [], n = [], c = [], d = [], ix = [], suyas = hoja.map((h, i) => [h, i]).filter(([h, i]) => h && N[i * 3 + 2] > -0.45).map(([, i]) => i * 3), u = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(), nn = new T.Vector3(), dir = new T.Vector3(), ojo = new T.Vector3();
  for (let t = 0; t < racimos && suyas.length; t++) {
    const i = suyas[Math.floor(az() * suyas.length)], x = P[i], y = P[i + 1], z = P[i + 2]; nn.set(N[i], N[i + 1], N[i + 2]); ojo.set(-x, 24 - y, 220 - z).normalize();
    u.set(0, 1, 0).cross(nn); if (u.lengthSq() < 0.01) u.set(1, 0, 0); u.normalize(); v.crossVectors(nn, u); const g0 = az() * ARO, s = 0.85 + az() * 0.6; verde(i, 0.12 + (az() - 0.5) * 0.3);
    for (let h = 0; h < 5; h++) {
      const a = g0 + (h / 5) * ARO, L = s * (1.1 + az() * 0.5), W = s * 0.36; dir.copy(nn).multiplyScalar(0.62).addScaledVector(u, Math.cos(a) * 0.8).addScaledVector(v, Math.sin(a) * 0.8); dir.y -= 0.12; dir.normalize(); w.crossVectors(dir, nn).normalize();
      const b = p.length / 3; for (const [f, l, e] of [[-0.1, 0, 0.72], [0.5, 1, 1], [0.5, -1, 0.92], [1, 0, 1.18]]) { p.push(x + dir.x * L * f + w.x * W * l, y + dir.y * L * f + w.y * W * l - f * f * 0.22, z + dir.z * L * f + w.z * W * l); c.push(k.r * e, k.g * e, k.b * e); n.push(nn.x * 0.8 + dir.x * 0.3, nn.y * 0.8 + dir.y * 0.3, nn.z * 0.8 + dir.z * 0.3); d.push(1, 0, 0, 1); }
      const cara = dir.clone().multiplyScalar(-1).cross(w).dot(ojo); ix.push(...(cara > 0 ? [b, b + 1, b + 2, b + 1, b + 3, b + 2] : [b, b + 2, b + 1, b + 1, b + 2, b + 3])); // cada hoja, con una sola cara: la que mira al pueblo
    }
  }
  const g = new T.BufferGeometry(); for (const [m, l, e] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['dato', d, 4]]) g.setAttribute(m, new T.Float32BufferAttribute(l, e)); g.setIndex(ix);
  const r = new T.Mesh(g, o.material); r.receiveShadow = true; r.layers.set(1); G.add(r);
}
/** Un nido colgado, del tamaño de una casa: tejido de bejuco, con su puerta redonda, su ventana y su luz. `y`, de dónde cuelga; `L`, el largo de la soga. */
function nido(m, v, ha, x, y, z, L, s, { gira = 0, C = ['#a9793f', '#dcb26c'] } = {}) {
  const Y = y - L - 6.4 * s, F = [[0, 0], [1.1, 0.12], [1.9, 0.75], [2.25, 1.7], [2.1, 2.8], [1.55, 3.9], [0.95, 4.9], [0.5, 5.8], [0.24, 6.5]];
  m.tubo([[x, y + 0.4, z], [x, Y + 6.2 * s, z]], 0.13, '#7a4f2e', { n: 6, tramos: 2 });
  m.en({ x, y: Y, z, ry: gira, s }, () => {
    m.torno(F, C, { n: 18 });
    for (const [i, h] of [0.5, 1.15, 2.6, 3.3, 3.95, 4.6, 5.2].entries()) { let r = 0; for (let k = 1; k < F.length; k++) if (h >= F[k - 1][1] && h <= F[k][1]) r = mezcla(F[k - 1][0], F[k][0], (h - F[k - 1][1]) / (F[k][1] - F[k - 1][1])); m.pon(new T.TorusGeometry(r + 0.02, 0.1, 5, 22), i % 2 ? '#8a5f34' : '#f0d193', { y: h, rx: Math.PI / 2 }); }
    m.pon(new T.CylinderGeometry(1.12, 1.12, 0.9, 20), '#7a4f2e', { y: 1.9, z: 1.96, rx: Math.PI / 2 }).pon(new T.TorusGeometry(1.06, 0.17, 6, 20), '#f0d193', { y: 1.9, z: 2.42 }).cil(1.3, 1, 0.2, ['#8a5f3a', '#d3a263'], { y: 0.7, z: 2.3, n: 14 });
  });
  v.en({ x, y: Y, z, ry: gira, s }, () => { v.pon(new T.CylinderGeometry(0.94, 0.94, 0.1, 20), '#ffcf7a', { y: 1.9, z: 2.4, rx: Math.PI / 2 }); });
  ha.push([x + Math.sin(gira) * 2 * s, Y + 1.8 * s, z + 2.4 * s, 3.4 * s]);
}
/** La flor de la ceiba, que es de noche: de día está casi cerrada; al oscurecer abre sus cinco pétalos y alumbra. `L`, lo que mide un pétalo. */
function flor(x, y, z, L = 4.6) {
  const p = [], c = [], f = [], ix = [], A = new T.Color('#e0709a'), B = new T.Color('#ffe9dc'), D = new T.Color('#ffc64a'), k = new T.Color(), NU = 9, NV = 5;
  for (let h = 0; h < 5; h++) { const b = p.length / 3, a = (h / 5) * ARO + 0.32; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { const t = i / NU, s = (j / NV) * 2 - 1, w = 0.36 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88) ** 0.8) * (1 - 0.15 * t) + 0.05; p.push(s * w * L, 0, 0); f.push(a, t, s, 0); k.copy(A).lerp(B, tope(t * 1.25 - 0.1 + s * s * 0.22)).toArray(c, c.length); if (i < NU && j < NV) { const q = b + i * (NV + 1) + j; ix.push(q, q + 1, q + NV + 1, q + 1, q + NV + 2, q + NV + 1); } } }
  // Los estambres: cinco, con la punta de oro.
  for (let h = 0; h < 5; h++) for (const [t0, t1, r0, r1] of [[0, 0.72, 0.028, 0.02], [0.7, 0.86, 0.06, 0.05]]) { const b = p.length / 3, a = (h / 5) * ARO + 0.95; for (let i = 0; i <= 4; i++) for (let j = 0; j < 6; j++) { const g = (j / 6) * ARO, r = mezcla(r0, r1, i / 4) * (t0 && (i === 0 || i === 4) ? 0.2 : 1) * L; p.push(Math.cos(g) * r, Math.sin(g) * r, 0); f.push(a, mezcla(t0, t1, i / 4), 0, 1); (t0 ? D : B).toArray(c, c.length); if (i < 4) { const q = b + i * 6 + j, q2 = b + i * 6 + ((j + 1) % 6); ix.push(q, q2, q + 6, q2, q2 + 6, q + 6); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('flor', new T.Float32BufferAttribute(f, 4)); g.setIndex(ix);
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute vec4 flor; varying vec4 vFlor;', cabeza: 'varying vec4 vFlor;',
    vertice: `vFlor = flor; float ab = mix(.46, .98, smoothstep(.15, .85, uNoche))*(flor.w > .5 ? .42 : 1.) + sin(uTiempo*.6 + flor.x)*.02, t = flor.y, g = ab*(.42 + .72*t), rr = ${L.toFixed(2)}*t*sin(g), hh = ${L.toFixed(2)}*t*cos(g) - (1. - cos(position.x*.7))*.35*(1. - flor.w);
      vec3 di = vec3(sin(flor.x), 0., cos(flor.x)), la = vec3(di.z, 0., -di.x); transformed = di*(rr + position.y*flor.w + .25) + la*position.x + vec3(0., hh, 0.);`,
    color: 'vec3 fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn; diffuseColor.rgb *= (.80 + .28*max(fn.y*.6 + fn.z*.5, 0.))*(1. - .16*smoothstep(.55, .9, abs(fract(vFlor.z*3.) - .5)*2.)*(1. - vFlor.w));',
    brillo: 'outgoingLight += diffuseColor.rgb*uNoche*(vFlor.w > .5 ? vec3(1.6,1.15,.45) : mix(vec3(1.5,.95,.55), vec3(.55,.42,.50), smoothstep(.0, .75, vFlor.y)));',
  })); o.position.set(x, y, z); o.castShadow = true; o.frustumCulled = false; return o;
}
/** Un hongo de repisa: media cúpula pegada a la corteza, que sostiene el camino por debajo. */
const repisaDeHongo = (m, x, y, z, ry, s, k = 0) => m.en({ x, y, z, ry, s }, () => { m.pon(new T.SphereGeometry(1, 16, 5, 0, ARO, 0, Math.PI / 2), [['#b85f34', '#f0b069'], ['#c9803f', '#f6cf8d']][k % 2], { sx: 2.2, sy: 0.7, sz: 1.5 }).pon(new T.CylinderGeometry(1, 0.62, 0.42, 16), '#fbe7c6', { y: -0.2, sx: 2.16, sz: 1.46 }); });
/** Bejucos que cuelgan, con sus hojas. */
const bejuco = (m, x, y, z, L, az) => { m.tubo([[x, y + 1.2, z], [x + 0.3, y - L * 0.5, z + 0.2], [x, y - L, z]], 0.09, '#5b7f3a', { n: 4, tramos: 5, tapas: false }); for (let i = 1; i < L * 1.3; i++) m.pon(CANTO[i % 4], i % 2 ? '#5fa048' : '#86c25a', { x: x + (i % 2 ? 0.26 : -0.22), y: y - i * 0.76, z: z + 0.1, sx: 0.42, sy: 0.2, sz: 0.32, rz: az() }); };
/** Un farolito colgado. */
const farolito = (m, v, ha, x, y, z, s = 1) => { m.cil(0.04, 0.04, 0.8 * s, '#6e4a2e', { x, y: y + 0.8 * s, z, n: 4, abierto: true }).pon(new T.ConeGeometry(0.42 * s, 0.34 * s, 8), '#7a4f2e', { x, y: y + 0.42 * s, z }); v.cil(0.26 * s, 0.2 * s, 0.52 * s, '#ffcf7a', { x, y, z, n: 8 }); ha.push([x, y, z + 0.3, 1.7 * s]); };
/** Una plataforma de tablas, redonda, sobre su rama, con baranda menos donde llega el camino. */
function tablado(m, o, r, { abre = 2.2, baranda = true, sz = 0.86 } = {}) {
  m.pon(new T.CylinderGeometry(r, r * 0.9, 0.5, 22), ['#7a4f2e', '#b98246'], { x: o.x, y: o.y - 0.24, z: o.z, sz }); const n = Math.ceil(r / 0.6);
  for (let i = -n; i <= n; i++) { const x = i * 0.6, w = Math.sqrt(Math.max(0, r * r - x * x)) * sz; if (w > 0.4) m.pon(piedra(0.56, 0.16, Math.round(w * 20) / 10, 0.04, false, true), TABLON.losa[(i + 40) % 4], { x: o.x + x, y: o.y + 0.08, z: o.z }); }
  if (!baranda) return; let L = []; const k = Math.round(r * 3.4); for (let i = 0; i <= k; i++) { const a = (i / k) * ARO, x = o.x + Math.cos(a) * (r - 0.16), z = o.z + Math.sin(a) * (r - 0.16) * sz; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < abre && Math.abs(c.p.y - o.y) < 3)) { if (L.length > 1) m.tubo(L, 0.07, TABLON.cuerda, { n: 4, tramos: L.length * 2, tapas: false }); L = []; continue; } m.cil(0.1, 0.12, 1.2, TABLON.poste, { x, y: o.y + 0.7, z, n: 5, abierto: true }); L.push([x, o.y + 1.2, z]); } if (L.length > 1) m.tubo(L, 0.07, TABLON.cuerda, { n: 4, tramos: L.length * 2, tapas: false });
}
const nubesPropias = () => new T.Group();
