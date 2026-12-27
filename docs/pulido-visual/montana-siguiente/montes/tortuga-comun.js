// ── Lo común de las dos tortugas (boceto 56): el cuerpo por anillos, su piel, las placas con sus años y la cara. Se cose en camino.js. ──
const TINTA_T = '#2b1a16';
/** Un cuerpo por anillos: cada uno, [x, y, z, medio ancho, alto hacia arriba, alto hacia abajo]. Todos miran a +z. */
function anillado(m, A, color, { n = 28, e = 0.86 } = {}) {
  const g = manta(n + 1, A.length - 1, (i, j) => { const [x, y, z, w, a, b] = A[i], t = (j / n) * ARO, c = Math.cos(t), s = Math.sin(t), X = x + Math.sign(c) * Math.abs(c) ** e * w, Y = y + Math.sign(s) * Math.abs(s) ** e * (s > 0 ? a : b); return [X, Y, z, typeof color === 'function' ? color(X, Y, z, i, s) : color]; });
  // La costura del anillo se cierra: la luz no hace raya.
  const N = g[0].attributes.normal; for (let i = 0; i < A.length; i++) { const a = i * (n + 1), b = a + n, v = [0, 1, 2].map((k) => N.array[a * 3 + k] + N.array[b * 3 + k]), L = Math.hypot(...v) || 1; for (const q of [a, b]) N.setXYZ(q, v[0] / L, v[1] / L, v[2] / L); }
  const p = g[0].attributes.position.array, k = Math.floor(A.length / 2) * (n + 1); if (N.getX(k) * (p[k * 3] - A[Math.floor(A.length / 2)][0]) < 0) { const ix = g[0].index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; for (let i = 0; i < N.array.length; i++) N.array[i] *= -1; }
  m.pon(...g);
}
/** Su piel: escamas chicas, pliegues y manchas; de día, un borde claro; de noche, la luna por un lado y el pueblo por abajo. */
const pielDeTortuga = (claro = 'vec3(.30,.27,.2)', orla = 'diffuseColor.rgb*vec3(.72,.76,.74)', esc = '1.35') => mate({}, {
  cabezaV: 'varying vec3 vObj;', vertice: 'vObj = position;', cabeza: `varying vec3 vObj;\n${RUIDO}\nvec2 celda(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(ruido((i + g)*7.31), ruido((i + g)*5.17 + 40.)); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b - a); }`,
  color: `vec3 O = vObj; vec2 uv = nm.y > .75 ? O.xz : abs(nm.x) > abs(nm.z) ? O.zy : O.xy; float n1 = ruido(uv*.42 + 3.), n2 = ruido(uv*1.7); vec2 ce = celda(uv*${esc}); float vie = smoothstep(.62, .74, diffuseColor.r)*smoothstep(.45, .6, diffuseColor.g), osc = step(diffuseColor.r + diffuseColor.g, .09);
    diffuseColor.rgb *= mix(1., .84 + .30*n1, 1. - osc); diffuseColor.rgb = mix(diffuseColor.rgb, ${orla}, smoothstep(.13, .03, ce.y)*(1. - vie)*(1. - osc)*.85); diffuseColor.rgb *= 1. + .16*smoothstep(.35, .05, ce.x)*(1. - vie)*(1. - osc); diffuseColor.rgb *= 1. - .10*smoothstep(.62, .78, n2)*(1. - osc);`,
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6); vec3 nw = normalize((vec4(normal, 0.)*viewMatrix).xyz);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*vec3(.46,.47,.50)*(1. - uNoche)); outgoingLight += diffuseColor.rgb*${claro}*borde*(.4 + .6*max(nw.y*.5 + .5, 0.))*(1. - uNoche);
    float lu = smoothstep(-.10, .95, dot(nw, normalize(vec3(.80, .52, .30)))), ba = smoothstep(.1, 1., dot(nw, normalize(vec3(-.50, -.40, .70))))*smoothstep(30., 10., vMundo.y);
    outgoingLight = mix(outgoingLight, diffuseColor.rgb*(vec3(.15,.20,.36) + lu*vec3(.46,.62,.98) + ba*vec3(1.05,.52,.18)*.55) + diffuseColor.rgb*vec3(.34,.48,.8)*borde*lu, uNoche*.92);`,
});
/** Cuánto falta para el camino o un campamento: 0 encima, 1 lejos. Las placas se aplanan ahí. */
const DESPEJA = (() => { const red = new Map(), k = (x, z) => `${Math.floor(x / 5)},${Math.floor(z / 5)}`; let listo = false;
  return (x, y, z, a = 1.5, b = 3.4) => {
    if (!listo) { listo = true; for (const c of camino) { const q = k(c.p.x, c.p.z); if (!red.has(q)) red.set(q, []); red.get(q).push(c.p); } }
    let d = 9; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of red.get(k(x + i * 5, z + j * 5)) ?? []) d = Math.min(d, Math.hypot(p.x - x, (p.y - y) * 0.5, p.z - z));
    for (const p of Object.values(rellanos)) if (p.y > 16) d = Math.min(d, Math.hypot(p.x - x, (p.y - y) * 0.5, p.z - z) - 2.2);
    return paso(a, b, d);
  };
})();
/** Una placa con sus años: anillos que suben hacia el centro, y rayos claros que salen de él. `P(s, f)` da el punto; `pol`, sus esquinas; `T`, los tonos [orilla, medio, alto, centro, rayo]. */
function placaDeAnios(m, P, pol, { alto = 4, R = 4, tonos, sem = 1, rayos = 12, n = 6, hacia = 0.25, orilla = 0.955 } = {}) {
  const az = semilla(sem * 131 + 7), c0 = pol.reduce((s, q) => [s[0] + q[0] / pol.length, s[1] + q[1] / pol.length], [0, 0]), per = [], K = tonos.map((t) => new T.Color(t)), C = new T.Color();
  pol.forEach((q, i) => { const w = pol[(i + 1) % pol.length]; for (let j = 0; j < n; j++) per.push([mezcla(q[0], w[0], j / n), mezcla(q[1], w[1], j / n)]); });
  const M = per.length, V = (k, h, i) => {
    const q = per[((i % M) + M) % M], s = mezcla(c0[0], q[0], k), f = mezcla(c0[1], q[1], k), p = new T.Vector3(...P(s, f)), a = new T.Vector3(...P(s + 0.4, f)), b = new T.Vector3(...P(s, f + 0.4)), N = new T.Vector3().crossVectors(b.sub(p), a.sub(p)).normalize();
    if (N.y < 0) N.negate(); N.y += hacia; N.normalize();
    // Junto al camino se aplana y se mete en la ladera: ahí manda el terreno.
    const d = DESPEJA(p.x, p.y, p.z), r = p.clone().addScaledVector(N, h * d - (1 - d) * 1.1); if (d < 0.98) r.y = Math.min(r.y, altura(p.x, p.z) + h * d + d * 1.5 - 0.3);
    r.N = N; return r;
  };
  // Cada anillo: su cantito y su descanso. El de más arriba, chato.
  const nivel = []; for (let i = 0; i < R; i++) { const k0 = orilla * (1 - (i / R) * 0.84), k1 = orilla * (1 - ((i + 1) / R) * 0.84), h0 = alto * (i / R) ** 0.85, h1 = alto * ((i + 0.62) / R) ** 0.85; nivel.push([k0, i ? h0 : -0.9, k0 - 0.022, h1, i, 1], [k0 - 0.022, h1, k1, alto * ((i + 1) / R) ** 0.85 - 0.1, i, 0]); }
  const u = nivel.at(-1), tapaK = u[2], tapaH = u[3];
  for (const [ka, ha, kb, hb, i, canto] of nivel) {
    const g = manta(2, M, (j, l) => {
      const k = l ? kb : ka, h = l ? hb : ha, v = V(k, h, j), t = 1 - k / orilla, e = Math.abs(((j / M) * rayos) % 1 - 0.5) * 2, ray = paso(0.55, 0.9, e) * paso(0.02, 0.3, t);
      C.copy(K[0]).lerp(K[1], paso(0, 0.3, t)).lerp(K[2], paso(0.25, 0.62, t)).lerp(K[3], paso(0.6, 0.9, t)).lerp(K[4], ray * 0.32); C.multiplyScalar((canto ? 0.72 : 1) * (0.95 + az() * 0.08) * (i % 2 ? 0.95 : 1)); return [v.x, v.y, v.z, `#${C.getHexString()}`];
    });
    alDerecho(g[0], V(0, 0, 0).N); m.pon(...g);
  }
  // La tapa.
  const cen = V(0, tapaH + 0.12, 0), p = [], col = []; for (let j = 0; j < M; j++) for (const v of [cen, V(tapaK, tapaH, j), V(tapaK, tapaH, j + 1)]) { p.push(v.x, v.y, v.z); K[3].toArray(col, col.length); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); alDerecho(g, V(0, 0, 0).N); m.pon(g, new Float32Array(col));
}
/** Las caras, hacia afuera: hacia `N`, o hacia donde diga `N(i)` en cada punto. */
function alDerecho(g, N) {
  const p = g.attributes.position.array, n = g.attributes.normal; let s = 0; for (let i = 0; i < n.count; i++) { const v = typeof N === 'function' ? N(i) : N; if (v) s += n.getX(i) * v.x + n.getY(i) * v.y + n.getZ(i) * v.z; }
  if (s >= 0) return; if (g.index) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } else for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
  for (let i = 0; i < n.array.length; i++) n.array[i] *= -1;
}
/** El ojo: su bola oscura con dos brillos, el párpado caído y la línea de abajo. Mira a +z; `ab`, cuánto abre. */
function ojoDeTortuga(m, o, { piel, ab = 0.62, iris = '#7a4a2a' } = {}) {
  m.en(o, () => {
    m.esfera(1.16, '#f7efdc', { z: -0.12, sy: 1.02, sz: 0.72, n: 22 }).esfera(0.98, iris, { z: 0.12, sz: 0.66, n: 20 }).esfera(0.8, TINTA_T, { z: 0.3, sz: 0.56, n: 18 }).esfera(0.25, '#ffffff', { x: 0.28, y: 0.32, z: 0.72, sz: 0.5, n: 10 }).esfera(0.13, '#ffffff', { x: -0.3, y: -0.24, z: 0.72, sz: 0.5, n: 8 });
    // El párpado de arriba, medio cerrado, y el de abajo.
    const parp = (a, b, r, c) => m.pon(new T.SphereGeometry(r, 24, 12, 0, ARO, a, b), c, { rx: 0, sz: 0.86, z: -0.06 });
    m.en({ rx: 0.1 }, () => parp(0, Math.PI * (0.5 - (ab - 0.5) * 0.52), 1.34, piel)); parp(Math.PI * 0.74, Math.PI * 0.26, 1.32, piel);
  });
}
