// ── Lo que la ola llevaba adentro cuando se heló, y la aurora (boceto 56). ──
/** La cara de adentro de la ola, del pie a la punta del labio: `enHielo(t, z, afuera)` da el punto y por dónde sale. */
const INTERIOR = curvaDe([[68, 10.4], [57, 12.8], [48, 15.2], [41.6, 19.2], [38.2, 25.4], [37.8, 33], [39.6, 40.6], [43.4, 46], [49.4, 49], [55.4, 48.2], [60.8, 44.4], [65, 38.6], [67, 37.4]]), LARGO_INT = INTERIOR.getLength();
function enHielo(t, z, sale = 0) {
  const p = INTERIOR.getPointAt(tope(t)), d = INTERIOR.getTangentAt(tope(t)), [x, y] = enCorte([p.x, p.y], z), n = [d.y, -d.x]; // el hueco queda a la derecha del que sube
  return [x + n[0] * sale, y + n[1] * sale, z];
}
/** La cara del labio que mira al frente, medida con el rayo: arriba y abajo, de la izquierda a la punta. `s`, metros a lo largo; `v`, de -1 (abajo) a 1. */
const FRENTE = [[29.5, 45.5, 12, 29, 36.4, 15.2], [33.3, 47.4, 10.5, 33, 38.9, 12.2], [37.2, 48.9, 9.1, 37, 40.9, 10.3], [41.1, 49.8, 7.9, 40.9, 42.1, 8.8], [45, 50.3, 6.7, 44.8, 42.9, 7.5], [48.9, 49.4, 5.9, 48.8, 43, 6.3], [52.8, 48.5, 4.9, 52.8, 42, 5], [56.9, 47.1, 3.5, 56.9, 40.4, 3.4], [60.9, 44.5, 2.5, 61, 39, 2.2], [63.4, 42.1, 1.6, 63.6, 37.7, 0.8]].map((q) => [new T.Vector3(...q.slice(0, 3)), new T.Vector3(...q.slice(3))]);
function enFrente(s, v, sale = 0) {
  const f = Math.max(0, Math.min(8.99, s / 4.15)), i = Math.floor(f), P = (k, w) => FRENTE[k][1].clone().lerp(FRENTE[k][0], 0.5 + w / 2), p = P(i, v).lerp(P(i + 1, v), f - i), n = P(i + 1, 0).sub(P(i, 0)).cross(P(i, 1).sub(P(i, -1))).normalize();
  return p.addScaledVector(n, sale).toArray();
}
/** Un animal dentro del hielo, sobre una de las dos caras: `u` a lo largo (0, la nariz), `w` a lo ancho. Solo se modela el lado que se ve. `S(s, v, sale)`: la cara. */
const bicho = (m, S, { L, W, gordo, radio, tono, filas = 11, cols = 26, curva = () => 0, voltea = false }) => m.pon(...manta(filas, cols, (i, j) => {
  const u = i / cols, a = ((voltea ? filas - 1 - j : j) / (filas - 1)) * Math.PI, r = radio(u);
  return [...S((0.5 - u) * L, Math.cos(a) * W * r + curva(u), (gordo > 1 ? 0.15 + 0.6 * paso(0.5, 0.92, u) : -0.3) + Math.sin(a) * gordo * r), tono(u, Math.cos(a), i, j)];
}));
/** La ballena: va en el labio, donde el hielo es más delgado, surfeando su propia ola. La barriga clara de surcos, el ojo contento y la cola en alto. */
function ballena(m, { s = 17.2, v = -0.04, L = 24, W = 0.8, voltea = false } = {}) {
  const R = (u) => Math.max(0.02, Math.min(1, (u / 0.2) ** 0.55) * (u < 0.3 ? 1 : 1 - 0.8 * paso(0.3, 0.97, u) ** 0.86)), curva = (u) => 0.9 * Math.max(0, u - 0.5) ** 1.7, S = (a, b, c) => enFrente(s + a, v + b, c), LOMO_B = '#174a63', FLANCO = '#2b7388', PANZA = '#eaf7f0', SURCO = '#9ccdd0';
  bicho(m, S, { L, W, gordo: 1.5, radio: R, curva, voltea, filas: 15, cols: 34, tono: (u, c, _i, j) => (c < -0.2 && u < 0.62 ? (j % 2 ? PANZA : SURCO) : c < -0.02 ? FLANCO : LOMO_B) });
  const en = (u, w, h) => S((0.5 - u) * L, w * W + curva(u), h);
  // La cola, en dos hojas que se abren hacia arriba y hacia abajo; y la aleta del pecho.
  for (const l of [-1, 1]) m.pon(...manta(5, 7, (i, j) => { const u = i / 7, w = ((voltea === l > 0 ? j : 4 - j) / 4 - 0.5) * 2 * Math.sin(Math.PI * Math.min(0.94, 0.22 + u * 0.8)) * 0.05; return [...en(0.95 + 0.06 * u + w + 0.05 * u ** 2, l * u * 0.9, 0.7 + 0.2 * (1 - (j / 2 - 1) ** 2)), j === 0 ? FLANCO : LOMO_B]; }));
  m.pon(...manta(5, 7, (i, j) => { const u = i / 7, w = ((voltea ? j : 4 - j) / 4 - 0.5) * 2 * Math.sin(Math.PI * Math.min(0.96, 0.2 + u * 0.78)) * 0.045; return [...en(0.36 + 0.14 * u + w, -0.25 - 0.85 * u, 1.7 - 0.6 * u), '#256a80']; }));
  // La cara: el ojo, su brillo y la sonrisa.
  { const p = (u, w, h) => { const [x, y, z] = en(u, w, h); return { x, y, z }; }; m.esfera(0.42, '#f3fbf7', { ...p(0.15, 0.02, 1.4), n: 12 }).esfera(0.28, '#0f2b38', { ...p(0.146, 0.03, 1.66), n: 10 }).esfera(0.1, '#ffffff', { ...p(0.138, 0.08, 1.9), n: 7 }); }
  m.tubo([[0.035, -0.12, 0.95], [0.07, -0.25, 1.24], [0.12, -0.3, 1.46], [0.18, -0.2, 1.62]].map(([a, w, h]) => en(a, w, h)), 0.085, '#0f3a4a', { n: 5, tramos: 12 });
}
/** Un cardumen: peces de colores, todos subiendo con el agua. */
function cardumen(m, l) {
  for (const [i, [t, z, s, c]] of l.entries()) {
    const L = 3.7 * s, k = tallaDe(z), g = 0.25 * Math.sin(i * 2.3);
    const q0 = (d, w, h) => enHielo(t + (d * Math.cos(g) + w * Math.sin(g)) / (LARGO_INT * k), z + w * Math.cos(g) - d * Math.sin(g), h);
    bicho(m, q0, { L, W: 0.95 * s, gordo: 0.6 * s, filas: 6, cols: 9, radio: (u) => Math.max(0.05, Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.98)) ** 0.8), tono: (u, w) => (w < -0.4 ? '#fff0d0' : u > 0.28 && u < 0.42 ? '#fff0d0' : c) });
    const q = (a, w, h) => enHielo(t + ((0.5 - a) * L * Math.cos(g) + w * Math.sin(g)) / (LARGO_INT * k), z + w * Math.cos(g) - (0.5 - a) * L * Math.sin(g), h), A = q(0.76, 0.2 * s, 0.16), A2 = q(0.76, -0.2 * s, 0.16), B = q(1.24, 0.85 * s, 0.25), C = q(1.24, -0.85 * s, 0.25), D = q(1.12, 0, 0.2);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([...A, ...B, ...D, ...A, ...D, ...A2, ...A2, ...D, ...C], 3)); geo.computeVertexNormals(); m.pon(geo, c);
    const [x, y, w] = q(0.17, 0.1 * s, 0.6 * s); m.esfera(0.15 * s, '#0f2b38', { x, y, z: w, n: 6 });
  }
}
/** Lo de adentro va en una malla: se ve a través del hielo, así que toma su color; y cuando la luz pasa, se aclara. */
const POR_DENTRO = { cabeza: 'uniform float uReloj; varying vec3 vNo;', cabezaV: 'varying vec3 vNo;', vertice: 'vNo = normalize(mat3(modelMatrix)*objectNormal);', brillo: `
  { float f = clamp(1. - pow(clamp((vMundo.z + 2.)/37., 0., 1.), 1.3), 0., 1.); float t = fract(uReloj/30.)*40. - 7., v = smoothstep(5., .0, abs(26. - t - (1. - f)*25.));
    vec3 hielo = vec3(.16,.62,.68)*mix(1., .55, uNoche);
    outgoingLight = mix(outgoingLight, hielo*(.35 + .9*dot(diffuseColor.rgb, vec3(.33))), .34);
    outgoingLight += diffuseColor.rgb*vec3(.55,1.,1.05)*uNoche*(.30 + .75*v) + vec3(.05,.12,.12)*v*(1. - uNoche); }` };
/** La aurora: dos cortinas muy lejos, que se encienden solas con la noche y ondulan despacio con la hora. Una llamada. */
function aurora() {
  const pos = [], uv = [], ix = [], N = 80, F = 5;
  for (const [n, [x0, x1, z, y0, alto]] of [[-560, 470, -560, 128, 190], [-240, 640, -640, 196, 170]].entries()) { const o = pos.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= F; j++) { const u = i / N, v = j / F; pos.push(mezcla(x0, x1, u) + 26 * Math.sin(u * 9 + n * 2) + v * 30, y0 + 34 * Math.sin(u * 5.2 + n * 1.7) + 12 * Math.sin(u * 13 + n) + alto * v, z + 70 * Math.sin(u * 7 + n)); uv.push(u + n * 3, v); if (i < N && j < F) { const a = o + i * (F + 1) + j, b = a + F + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    vertexShader: 'uniform float uReloj; varying vec2 vQ; void main(){ vQ = uv; vec3 p = position; p.x += 14.*sin(uReloj*.05 + uv.x*11.)*(.4 + uv.y); gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }',
    fragmentShader: `uniform float uReloj, uNoche; varying vec2 vQ; ${RUIDO}
      void main(){ float n = floor(vQ.x/3. + .1), u = vQ.x - n*3., v = vQ.y, ray = ruido(vec2(u*46. + uReloj*.05, 3. + n*7.)), ancho = ruido(vec2(u*7. - uReloj*.018, 9. + n*5.));
        float a = smoothstep(.0, .10, v)*pow(1. - v, 1.7)*(.30 + .95*ray)*smoothstep(.10, .60, ancho)*smoothstep(.0, .12, u)*smoothstep(1., .86, u);
        vec3 c = mix(vec3(.16,.95,.62), vec3(.22,.62,.95), smoothstep(.12, .5, v)); c = mix(c, vec3(.62,.34,.90), smoothstep(.42, .95, v));
        gl_FragColor = vec4(c*a*uNoche*uNoche*(n > .5 ? .55 : .8), 1.); }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -1; o.userData.cielo = true; return o;
}
