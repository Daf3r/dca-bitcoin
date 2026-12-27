// ── Lo que viste las terrazas de los pinares (boceto 56): la escalera, el té, los helechos, los faroles de piedra, el agua que baja de una a otra y la niebla baja. Se cose en camino.js. ──
const PIEDRA_T = ['#8f8d84', '#a3a095', '#7c7b74', '#b3ae9f'], EN_AGUA = 8.3;
/** Un farol de piedra, con su musgo: pie, copa, cuarto de luz y sombrero. */
function farolDePiedra(m, v, ha, x, y, z, { s = 1, halo = 3 } = {}) {
  ambos(m, v, { x, y, z, s, ry: 0.3 }, () => {
    m.cil(0.4, 0.33, 0.22, PIEDRA_T[2], { y: 0.08, n: 6 }).cil(0.15, 0.13, 0.86, PIEDRA_T[1], { y: 0.6, n: 6 }).cil(0.2, 0.4, 0.16, PIEDRA_T[0], { y: 1.08, n: 6 }).cil(0.4, 0.4, 0.07, PIEDRA_T[3], { y: 1.19, n: 6 });
    v.cil(0.2, 0.2, 0.34, PAPEL, { y: 1.4, n: 6 }); for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + Math.PI / 6; m.caja(0.07, 0.34, 0.07, PIEDRA_T[2], { x: Math.sin(a) * 0.23, y: 1.4, z: Math.cos(a) * 0.23, ry: a }); }
    m.cil(0.56, 0.5, 0.07, PIEDRA_T[2], { y: 1.6, n: 6 }).cil(0.52, 0.1, 0.3, ['#7d8a5c', '#a9a798'], { y: 1.77, n: 6 }).cil(0.1, 0.02, 0.2, PIEDRA_T[3], { y: 2.0, n: 6 });
  });
  if (halo) ha.push([x, y + 1.4 * s, z, halo]);
}
/** La escalera de la escuela: gradas de piedra entre dos muritos, con sus faroles. */
function escalera(m, v, ha) {
  const { a, b, ya, yb, ancho } = ESCALERA, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]), n = 20, az = semilla(77), en = (t, l, y = 0) => [mezcla(a[0], b[0], t) + Math.cos(ry) * l, mezcla(ya, yb, t) + y, mezcla(a[1], b[1], t) - Math.sin(ry) * l];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, [x, , z] = en(t, 0), y = mezcla(ya, yb, i / n) + 0.02; m.bloque(ancho * 2 - 0.1, 0.42, L / n + 0.16, PIEDRA_T[(i * 7) % 4], { x: x + (az() - 0.5) * 0.06, y, z, ry: ry + (az() - 0.5) * 0.03, r: 0.05 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const [x, y, z] = en((i + 0.5) / 9, s * (ancho + 0.14)); m.bloque(0.42, 0.62, L / 9 + 0.05, PIEDRA_T[(i * 5 + (s > 0 ? 1 : 0)) % 4], { x, y: y + 0.12, z, ry, rx: Math.atan2(yb - ya, L), r: 0.07 }); }
  for (const t of [0, 0.5, 0.98]) for (const s of [-1, 1]) { const [x, y, z] = en(t, s * (ancho + 0.62)); farolDePiedra(m, v, ha, x, Math.min(y - 0.05, altura(x, z) + 0.05), z, { s: 1.12, halo: 3.4 }); }
}
/** Una hilera de té: un seto podado, con el lomo redondo y parejo y un surco entre mata y mata. */
const MATA_T = [0, 1].map((k) => { const g = new T.IcosahedronGeometry(1, 1).rotateY(k * 0.7).rotateX(k * 0.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y > 0.5 ? 0.5 + (y - 0.5) * 0.45 : y); } g.computeVertexNormals(); return g; });
function seto(m, l, { dentro = 0.95, az } = {}) {
  let L = 9; l.forEach(([x, z, a, b], i) => {
    const q = l[Math.min(i + 1, l.length - 1)], r = l[Math.max(i - 1, 0)];
    if (i) L += Math.hypot(x - l[i - 1][0], z - l[i - 1][1]); if (L < 0.98) return; L = 0; const X = x + a * dentro, Z = z + b * dentro, s = 0.66 + az() * 0.07; m.pon(MATA_T[i % 2], i % 3 ? ['#12351b', '#5f9436'] : ['#153d1e', '#6fa33c'], { x: X, y: altura(X, Z) + s * 0.5, z: Z, sx: 0.86, sy: s * 1.12, sz: s * 1.02, ry: Math.atan2(-(q[1] - r[1]), q[0] - r[0]) });
  });
}
const cantos = (i, x, libre) => { let k = null; for (let z = 95; z > 50 && !k; z -= 0.4) { const e = enTerraza(x, z); if (e && e.i >= i && e.m > 0.7) k = z; } return k === null ? [] : cantoDe(i, x, k, { libre }); };
/** Los bancales de té: del patio de la escuela al río, detrás de ella y del otro lado del agua. */
const enTe = (x, z) => { const e = enTerraza(x, z); return !!e && e.m > 0.8 && (e.i > 4 || orillaDe(x, z) < -1.2); };
function te(m) {
  const az = semilla(43);
  for (const [i, x, dentro] of [[1, 11.2, 0.95], [2, 22, 0.95], [3, 21, 0.95], [5, 18, 0.95], [5, 18, 2.5], [6, 18, 0.95], [6, 18, 2.4], [7, 14, 0.95], [8, 12, 0.95], [2, 40, 0.95], [2, 40, 2.6], [3, 40, 0.95], [4, 40, 0.95], [5, 40, 0.95], [6, 40, 0.95], [7, 40, 0.95]]) {
    const l = cantos(i, x, (a, b) => enTe(a, b) && Math.abs(a - 11.6) + Math.abs(b - 89.6) > 0 && !cercaDeEscalera(a, b)).filter((p) => { const X = p[0] + p[2] * dentro, Z = p[1] + p[3] * dentro, e = enTerraza(X, Z); return e && e.i === i && e.d > 0.75 && e.m > 0.75; });
    // A trechos: por los pasos entre seto y seto se entra a cortar.
    let t = []; const T0 = 23 + ((i * 5) % 9); l.forEach((p, k) => { if ((k + i * 3) % T0 < 3) { seto(m, t, { dentro, az }); t = []; } else t.push(p); }); seto(m, t, { dentro, az });
  }
}
const cercaDeEscalera = (x, z) => { const { a, b, ancho } = ESCALERA, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), t = ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L); return t > -0.1 && t < 1.1 && Math.abs((x - a[0]) * dz - (z - a[1]) * dx) / L < ancho + 1.5; };
/** Un helecho: frondas que se arquean. `cuelga`, para los que nacen en el muro. */
function helecho(m, x, y, z, s, ry, { n = 7, cuelga = 0 } = {}) {
  const p = [], ix = []; for (let i = 0; i < n; i++) { const a = ry + (cuelga ? ((i / (n - 1)) - 0.5) * 2.6 : (i / n) * 6.283), c = Math.sin(a), d = Math.cos(a), k = 0.8 + ((i * 37) % 10) * 0.04; const b = p.length / 3; for (const [u, h, w] of [[0.02, 0, 0.05], [0.42, 0.44 - cuelga * 0.3, 0.17], [0.8, 0.42 - cuelga * 0.75, 0.13], [1.08, 0.18 - cuelga * 1.1, 0.02]]) for (const l of [-1, 1]) p.push((c * u + d * w * l) * k, h * k, (d * u - c * w * l) * k); for (let j = 0; j < 3; j++) { const e = b + j * 2; ix.push(e, e + 2, e + 1, e + 1, e + 2, e + 3, e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) * 0.3, 0.9, q.getZ(i) * 0.3); m.pon(g, ['#1c4a20', '#6a9c3c'], { x, y, z, s });
}
function helechos(m) {
  const az = semilla(91);
  for (let i = 1; i < 9; i++) for (const x of [3, 18, 40]) cantos(i, x).forEach(([a, b, c, d], k) => { if ((k * 3 + i * 5 + x) % 11 > 1 || a < 8.6 && i < 5 && az() < 0.5 || az() < 0.3) return; const e = enTerraza(a + c * 0.3, b + d * 0.3); if (!e || cercaDeEscalera(a, b)) return; const u = az(); helecho(m, a - c * 0.22, e.y - 0.25 - u * 0.7, b - d * 0.22, 0.6 + az() * 0.5, Math.atan2(-c, -d), { n: 5, cuelga: 1 }); });
}
/** Los caños: medio tronco hueco que saca el agua de un estanque y la deja caer en el de abajo; el primero, del ojo de agua. Devuelve dónde. */
const CANOS = () => [[4, 0.62], [3, 0.3], [2, 0.7], [1, 0.34]].flatMap(([i, t]) => { const l = bordeDe(i); if (l.length < 6) return []; const [x, z, c, d] = l[Math.floor(l.length * t)], e = i > 1 ? NIVEL_T[i - 1] : altura(x - c * 1.1, z - d * 1.1); return [{ i, x, z, c, d, y: NIVEL_T[i], abajo: e }]; });
/** El salto de la garganta, en dos: del labio a la repisa y de la repisa a la niebla. */
const SALTO_G = [[41.25, 36.62, -3.75], [41.2, 29.2, -2.95], [41.15, 29.1, -2.75], [41, 19.4, -1.9]];
/** El labio de piedra de donde sale el agua, y la repisa donde pega: peñas mojadas a los dos lados y una losa que vuela un poco. */
function labioDeAgua(m) {
  const P = [['#5f5450', '#a8978c'], ['#6b5f59', '#b5a497'], ['#554b49', '#94857c']], peña = (x, y, z, r, k, o = {}) => m.pon(new T.DodecahedronGeometry(r, 1), P[k], { x, y, z, sy: 0.72, ry: x * 3 + k, rz: (k - 1) * 0.2, ...o });
  m.bloque(2.5, 0.5, 2.2, P[2], { x: 41.25, y: 36.05, z: -4.6, r: 0.12, rx: 0.06 }).bloque(2.9, 0.55, 1.7, P[2], { x: 41.2, y: 28.7, z: -3.6, r: 0.14, rx: 0.1 });
  for (const [x, y, z, r, k] of [[39.95, 36.7, -4.2, 0.72, 0], [42.6, 36.75, -4.3, 0.8, 1], [40.5, 37.5, -6, 0.7, 2], [42.1, 37.6, -6.2, 0.8, 0], [39.8, 29.1, -3.2, 0.62, 1], [42.6, 29.2, -3.3, 0.74, 2], [42.1, 28.4, -2.9, 0.5, 0], [40.1, 28.3, -2.8, 0.44, 1]]) peña(x, y, z, r, k);
  for (const [x, y, z, s] of [[39.7, 37.2, -3.9, 0.8], [43, 37.3, -4, 0.9], [39.5, 29.6, -2.9, 0.7], [43, 29.7, -3, 0.75]]) helecho(m, x, y, z, s, 0, { n: 6, cuelga: 0.5 });
}
/** Los bordos: tierra con zacate que parte el agua, el murito de la orilla de la escuela y las piedras del canto del huerto. */
function bordos(m) {
  const az = semilla(67), V = [['#4b3a26', '#6f9a3a'], ['#46371f', '#83ad45']];
  for (const i of [1, 2, 3]) { const l = []; for (let z = 94; z > 60; z -= 0.45) { const x = bordoEn(i, z), e = enTerraza(x, z); if (e?.i === i && e.f > 0.1 && e.d > 0.12) l.push([x, NIVEL_T[i] - 0.16, z]); } if (l.length > 3) m.tubo(l, (u) => 0.46 + 0.05 * Math.sin(u * 17), V[i % 2], { n: 7, tramos: l.length }); }
  for (const i of ESTANQUES) for (let z = 92; z > 56; z -= 0.44) { let x = -9; while (x < 14 && orillaDe(x, z) > 0) x += 0.2; const e = enTerraza(x, z); if (e?.i === i && e.f > 0.2 && e.d > 0.1 && e.m > 0.5) m.bloque(0.5, 0.52, 0.48, PIEDRA_T[Math.floor(az() * 4)], { x: x + (az() - 0.5) * 0.1, y: NIVEL_T[i] + 0.1, z, ry: (az() - 0.5) * 0.3, r: 0.09 }); }
  const { x: X, z: Z, an, al, y } = BANCAL; for (let k = 0; k < 40; k++) { const a = -0.35 + (k / 39) * (Math.PI + 0.7), c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2, x = X + c * r * (an / 2), z = Z + s * r * (al / 2); m.bloque(0.56 + az() * 0.16, 0.5, 0.42, PIEDRA_T[Math.floor(az() * 4)], { x, y: y - 0.14 + az() * 0.05, z, ry: Math.atan2(-s * Math.abs(s) ** 3, c * Math.abs(c) ** 3) + Math.PI / 2 + (az() - 0.5) * 0.2, r: 0.1 }); }
}
function canos(m) {
  for (const { x, z, c, d, y } of CANOS()) m.en({ x: x - c * 0.05, y: y + 0.1, z: z - d * 0.05, ry: Math.atan2(-c, -d), rx: 0.1 }, () => { m.pon(new T.CylinderGeometry(0.24, 0.24, 1.5, 9, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#7a4e2e', { z: 0.1, rz: Math.PI }).pon(new T.CylinderGeometry(0.2, 0.2, 1.5, 9, 1, true, Math.PI / 2, Math.PI).scale(-1, 1, 1).rotateX(Math.PI / 2), '#b98a5a', { z: 0.1, rz: Math.PI }); for (const s of [-1, 1]) m.bloque(0.34, 0.4, 0.5, PIEDRA_T[s > 0 ? 1 : 3], { x: s * 0.42, y: -0.02, z: -0.2, r: 0.08 }); });
}
function agüitaDeTerrazas(G, m) {
  for (const { x, z, c, d, y, abajo } of CANOS()) { const p = [], uv = [], t = [], ix = [], n = 7; for (let i = 0; i <= n; i++) { const u = i / n, s = 0.7 + 0.42 * Math.min(1, u * 1.6), h = y + 0.13 - Math.max(0, u - 0.16) ** 1.5 * 1.31 * (y - abajo); for (const l of [-1, 0, 1]) { p.push(x - c * (s - 1.35 * (1 - Math.min(1, u * 5))) - d * l * 0.17, h, z - d * (s - 1.35 * (1 - Math.min(1, u * 5))) + c * l * 0.17); uv.push(l * 0.8, u * (y - abajo) * 0.9); t.push(1); } if (i < n) for (const k of [0, 1]) { const b = i * 3 + k; ix.push(b, b + 3, b + 1, b + 1, b + 3, b + 4); } } G.add(new T.Mesh(deAgua(p, uv, t, ix), m)); const e = new T.IcosahedronGeometry(1, 1).scale(0.42, 0.16, 0.42).translate(x - c * 1.12, abajo + 0.12, z - d * 1.12); G.add(new T.Mesh(deAgua([...e.attributes.position.array], [...e.attributes.uv.array], Array(e.attributes.position.count).fill(2), [...Array(e.attributes.position.count).keys()]), m)); }
}
/** Los espejos: el agua quieta de los estanques. Una sola malla; el dibujo se recorta en el canto y al pie del muro. */
function espejos() {
  const p = [], q = [], ix = [], P = 0.6, X0 = -11, Z0 = 55, W = 44, H = 66, k = new Map();
  const en = (i, a, b) => { const c = `${i}|${a}|${b}`; if (k.has(c)) return k.get(c); const x = X0 + a * P, z = Z0 + b * P, e = enTerraza(x, z); let f = -3, d = -3; if (e) { if (e.i === i) [f, d] = [e.f, e.d]; else if (e.i === i + 1) [f, d] = [3, -Math.min(3, e.f)]; else if (e.i === i - 1) [f, d] = [-Math.min(3, e.d), 3]; } const n = p.length / 3; p.push(x, NIVEL_T[i] + 0.1, z); q.push(f, d, e?.m ?? 0, orillaDe(x, z)); k.set(c, n); return n; };
  for (const i of ESTANQUES) for (let a = 0; a < W - 1; a++) for (let b = 0; b < H; b++) { const v = [[a, b], [a + 1, b], [a, b + 1], [a + 1, b + 1]]; if (orillaDe(X0 + a * P, Z0 + b * P) < -0.9 || !v.some(([u, w]) => enTerraza(X0 + u * P, Z0 + w * P)?.i === i)) continue; const [r, s, t, u] = v.map(([c, d]) => en(i, c, d)); ix.push(r, t, s, s, t, u); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 4)); g.setIndex(ix);
  return new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, ...UA }, vertexShader: 'attribute vec4 q; varying vec4 vQ; varying vec3 vMundo; void main(){ vQ = q; vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    // El cielo se ve al revés: cerca de quien mira, lo alto; al fondo, el horizonte; y al pie del muro, la sombra del muro.
    fragmentShader: `varying vec4 vQ; varying vec3 vMundo; uniform vec3 uBrillo, uLuz; ${NIEBLA} ${RUIDO}
      void main(){ vec3 P = vMundo; float on = ruido(vec2(P.x*.9 + uTiempo*.10, P.z*3.4 - uTiempo*.07)) - .5, o = min(min(vQ.x - .44, vQ.y - .30), min(vQ.w, (vQ.z - .62)*3.)); if (o < 0.) discard;
      float lejos = clamp((vQ.x + on*1.1)/6.4, 0., 1.);
      vec3 alto = vec3(.055,.27,.36), medio = vec3(.20,.52,.56), bajo = vec3(.78,.66,.40);
      vec3 cielo = mix(mix(alto, medio, smoothstep(0., .45, lejos)), bajo, smoothstep(.45, 1., lejos));
      float nube = smoothstep(.52, .74, fbm(vec2(P.x*.20 + 3., P.z*.52 - uTiempo*.004))); cielo = mix(cielo, vec3(.86,.84,.74), nube*.5);
      cielo = mix(cielo, uNiebla*1.15, .18); vec3 noche = mix(vec3(.045,.10,.24), vec3(.16,.22,.40), lejos); cielo = mix(cielo, noche + vec3(.10,.10,.12)*nube, uNoche);
      vec3 muro = mix(vec3(.10,.17,.10), vec3(.018,.03,.06), uNoche); float pie = smoothstep(1.55 + on*1.1, .5, vQ.y); vec3 c = mix(cielo, muro, pie*.72);
      c = mix(c, mix(vec3(.17,.20,.09), vec3(.02,.03,.05), uNoche), smoothstep(.34, .0, o)*.78);
      float ra = ruido(vec2(P.x*1.3 + uTiempo*.14, P.z*8. - uTiempo*.09)); c += uBrillo*smoothstep(.80, .92, ra)*.16*(1. - pie);
      gl_FragColor = vec4(conNiebla(c, P), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
}
/** La niebla baja: mantos anchos entre los troncos, que van y vienen despacio. Cada uno sabe a qué altura tiene el suelo debajo: ahí se deshace. `l`: [x, y, z, ancho, alto]. */
function nieblaBaja(l, fuerza = 0.62) {
  const p = [], q = [], ix = [], N = 14; for (const [x, y, z, w, h] of l) { const b = p.length / 3; for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, X = x + u * w * 0.5, s = altura(X, z); for (const v of [-1, 0, 1]) { const Y = y + v * h * 0.5; p.push(X, Y, z); q.push(u, v, Y - s, x * 1.7 + z); } if (i < N) for (const k of [0, 1]) { const c = b + i * 3 + k; ix.push(c, c + 3, c + 1, c + 1, c + 3, c + 4); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 4)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, uF: { value: fuerza } },
    vertexShader: 'attribute vec4 q; varying vec4 vQ; varying vec3 vMundo; void main(){ vQ = q; vMundo = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec4 vQ; varying vec3 vMundo; uniform float uF; ${NIEBLA} ${RUIDO} void main(){ float t = uTiempo*.02, n = ruido(vec2(vQ.x*2.4 + vQ.w + t, vQ.y*.8 + vQ.w))*.62 + ruido(vec2(vQ.x*5.5 + vQ.w*2. - t*1.6, vQ.y*2. + 4.))*.38, y = vQ.y + (n - .5)*.9; float a = smoothstep(1., .45, abs(vQ.x))*smoothstep(.9, -.1, y)*smoothstep(-1., -.6, vQ.y)*smoothstep(.0, 2.2, vQ.z)*(.35 + .9*n)*uF*mix(1., .5, uNoche); vec3 c = mix(vec3(.90,.96,.95), vec3(.34,.44,.62), uNoche); gl_FragColor = vec4(conNiebla(c, vMundo), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); m.renderOrder = 6; return m;
}
const NIEBLAS = [[41, 20.6, -0.6, 9, 6], [-12, 17.4, 38, 30, 5.4], [-22, 14.6, 40, 22, 5], [-4, 21.4, 29, 30, 5.6], [-16, 11.4, 48, 14, 4.6], [-30, 9.4, 42, 26, 5.4], [-20, 18, 32, 24, 5], [16, 20.6, 26, 34, 5], [46, 20, 28, 26, 5], [68, 14, 36, 30, 6], [60, 9.6, 49, 26, 5], [76, 9, 48, 28, 6], [70, 5.4, 63, 26, 5]];

/** El bambusal de la loma, detrás del pueblo: macollas de cañas que se abren arriba, con la hoja en penachos. */
function bambusal(m) {
  const az = semilla(83), sitios = [];
  for (let k = 0; k < 900 && sitios.length < 34; k++) {
    const x = mezcla(-49, -20.5, az()), z = mezcla(41, 58, az()), y = altura(x, z); if (y < 3.4 || y > 11.8 || camino.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < 4.2) || sitios.some(([a, b]) => Math.hypot(a - x, b - z) < 2.5)) continue; sitios.push([x, z, y]);
  }
  for (const [x, z, y] of sitios) {
    const n = 5 + Math.floor(az() * 3), H = 4.6 + az() * 1.8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + az(), h = H * (0.72 + az() * 0.34), abre = 0.5 + az() * 0.75, c = Math.cos(a), s = Math.sin(a), eje = (u) => [x + c * (0.2 + abre * u * u), y - 0.2 + h * u - abre * 0.5 * u ** 4, z + s * (0.2 + abre * u * u)];
      m.tubo([0, 0.35, 0.7, 1].map(eje), (u) => 0.075 - 0.045 * u, ['#7f9a3e', '#a9bd58', '#93ad4a'][i % 3], { n: 4, tramos: 3 });
      for (const [u, L] of [[0.52, 0.85], [0.72, 1.05], [0.88, 1.0], [1, 0.8]]) { const [p, q, r] = eje(u); for (let j = 0; j < 3; j++) { const g = a + (j - 1) * 1.5 + az() * 0.8, w = 0.19, C = Math.cos(g), D = Math.sin(g), pt = (l, k, b) => [p + C * l - D * k, q + b, r + D * l + C * k]; m.pon(aro_([...pt(0, 0, 0.04), ...pt(L * 0.45, w, 0.12), ...pt(L * 0.45, -w, 0.12), ...pt(L, 0, -0.34)], [0, 1, 2, 1, 3, 2, 0, 2, 1, 1, 2, 3]).toNonIndexed(), (i + j) % 2 ? ['#4f8438', '#a3c65a'] : ['#3f7334', '#86b04c']); } }
    }
  }
}
