// ── La lluvia sobre la tortuga ── Se cose al final de camino.js. El agua junta por las juntas de las placas, baja al borde y cae en hilos entre los pétalos del filo. Se corta antes de llegar al
// sendero y vuelve a salir del otro lado: por el camino no corre ni gotea. Una sola llamada, menos de tres mil triángulos, y no se dibuja si no está mojado.
function escurre() {
  const pos = [], uv = [], tipo = [], ix = [], P = (a, r) => { const [x, y, z] = enCareyB(a, Math.min(r, 0.95)); if (r <= 0.95) return [x, Math.max(y, altura(x, z)) + 0.42, z]; const [X, , Z] = enCareyB(a, r); return [X, 14.95 + 0.75 * Math.sin(Math.PI * tope((r - 0.95) / 0.16)), Z]; };
  const libra = (x, y, z, m = 2.9) => camino.every((c) => Math.abs(c.p.y - y) > 7 || Math.hypot(c.p.x - x, c.p.z - z) > m);
  /** Una cinta por esos puntos: `w`, su medio ancho; `t`, 0 si corre, 1 si cae. */
  const cinta = (l, w, t, lado) => {
    if (l.length < 2) return; let s = 0; const b = pos.length / 3;
    l.forEach((p, i) => { const q = l[Math.min(l.length - 1, i + 1)], o = l[Math.max(0, i - 1)]; if (i) s += Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]); const d = [q[0] - o[0], 0, q[2] - o[2]], L = Math.hypot(d[0], d[2]) || 1, n = lado ?? [-d[2] / L, 0, d[0] / L], W = w(i / (l.length - 1)); for (const k of [-1, 1]) { pos.push(p[0] + n[0] * W * k, p[1], p[2] + n[2] * W * k); uv.push(k, s); tipo.push(t, i / (l.length - 1)); } if (i) { const a = b + i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } });
  };
  const N = 24, junta = (a) => { const k = Math.round((a - 8) / 15); return 8 + k * 15 - 0.25; };
  // Las juntas de arriba, por donde se junta el agua: entre placa y placa.
  for (const [a, r0, r1] of [[68.7, 0.7, 0.93], [89.1, 0.68, 0.93], [109.5, 0.66, 0.93], [48, 0.72, 0.94], [26.3, 0.58, 0.94], [152.7, 0.62, 0.94], [130, 0.62, 0.94], [177, 0.62, 0.94], [5.8, 0.6, 0.94], ...Array.from({ length: 6 }, (_, i) => [203.3 + i * 26, 0.62, 0.94])]) {
    const fin = junta(a), l = []; let va = [];
    for (let i = 0; i <= 14; i++) l.push(P(a, mezcla(r0, r1, i / 14))); if (r1 > 0.9) for (let i = 1; i <= 5; i++) l.push(P(mezcla(a, fin, Math.min(1, i / 3)), mezcla(r1, 1.11, i / 5)));
    for (const p of l) { if (libra(...p)) va.push(p); else { cinta(va, (t) => 0.44 + 0.5 * t, 0); va = []; } } cinta(va, (t) => 0.44 + 0.56 * t, 0);
  }
  // El borde: un hilo entre pétalo y pétalo, menos sobre la cabeza y donde pasa el sendero.
  const caen = [];
  for (let i = 0; i < N; i++) {
    const a = i * 15 + 7.75, p = P(a, 1.12), [x, , z] = p, g = (a * Math.PI) / 180, X = x + Math.cos(g) * 0.5, Z = z + Math.sin(g) * 0.5; if ((a > 62 && a < 108) || camino.some((c) => c.p.y < 15.5 && Math.hypot(c.p.x - X, c.p.z - Z) < 3.4)) continue;
    const y1 = Math.max(AGUA, altura(X, Z)) + 0.12; if (y1 > 13) continue; const n = 7, l = Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return [mezcla(x, X, Math.min(1, t * 2.4) ** 0.6), mezcla(14.7, y1, t ** 1.25), mezcla(z, Z, Math.min(1, t * 2.4) ** 0.6)]; }), k = 0.62 + 0.42 * ((i * 7) % 5) / 4;
    cinta(l, (t) => k * (1 - 0.34 * t), 1, [-Math.sin(g), 0, Math.cos(g)]); caen.push([X, y1, Z, k]);
  }
  // Donde pega: un ruedo de espuma.
  for (const [x, y, z, k] of caen) { const b = pos.length / 3, r = 1.5 * k + 0.5; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { pos.push(x + u * r, y + 0.05, z + v * r); uv.push(u, v); tipo.push(2, 0); } ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 2)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, uEspuma: UA.uEspuma, uRio: UA.uRio },
    vertexShader: 'attribute vec2 tipo; varying vec2 vQ, vT; varying vec3 vMundo; void main(){ vQ = uv; vT = tipo; vMundo = position; gl_Position = projectionMatrix*viewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ, vT; varying vec3 vMundo; uniform vec3 uEspuma, uRio; uniform float uLluvia; ${NIEBLA} ${RUIDO}
      void main(){
        float llena = max(uLluvia, uMojado*.45), a; vec3 c;
        if (vT.x < .5) { // corre por la junta
          float n = ruido(vec2(vQ.x*1.6 + vMundo.x*.3, vQ.y*.9 - uTiempo*3.2)), h = ruido(vec2(vQ.x*4., vQ.y*2.2 - uTiempo*5.)), filo = 1. - vQ.x*vQ.x; c = mix(uRio*1.15, uEspuma, .30 + .7*smoothstep(.42, .78, n*.6 + h*.4)); a = smoothstep(0., .55, filo)*(.52 + .42*smoothstep(.35, .7, n))*smoothstep(0., .12, vT.y)*smoothstep(1., .96, vT.y);
        } else if (vT.x < 1.5) { // cae en hilos
          float x = vQ.x + .10*sin(vQ.y*.7 - uTiempo*2.), hi = abs(fract(x*1.9 + .5*ruido(vec2(floor(x*1.9)*7., 3.))) - .5)*2., n = ruido(vec2(floor(x*3.8)*5.3, vQ.y*.62 - uTiempo*5.6)); c = mix(uRio*1.2, uEspuma, .62 + .38*n); a = smoothstep(1., .30, abs(vQ.x))*(.30 + .62*smoothstep(.30, .62, n))*mix(1., smoothstep(.95, .25, hi), smoothstep(.1, .7, vT.y));
        } else { float r = length(vQ), n = ruido(vQ*3.1 + vec2(uTiempo*1.1, -uTiempo*.8)), on = abs(fract(r*1.6 - uTiempo*.9) - .5)*2.; c = uEspuma; a = smoothstep(1., .25, r)*(.35*smoothstep(.45, .75, n) + .5*smoothstep(.5, .1, r) + .25*smoothstep(.8, 1., on)); }
        gl_FragColor = vec4(conNiebla(c, vMundo), a*smoothstep(.02, .55, llena));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.renderOrder = 7; m.layers.set(1); let quiere = true;
  Object.defineProperty(m, 'visible', { get: () => quiere && Math.max(U.uLluvia.value, U.uMojado.value) > 0.04, set: (v) => { quiere = v; } });
  return m;
}

/** La concha que se abre detrás de los hermanos cuando llueve y les hace techo, como la de la plaza. Nace del plato y crece con la lluvia; sin lluvia no está. */
function conchaDeLluvia() {
  const m = new Modelo(); m.detalle = 1; const V = 12, N = 44, L = [[-0.35, -2.9, 1.1], [1.4, -3.5, 2.6], [3.6, -3.8, 4.3], [5.7, -3.5, 5.6], [7.4, -2.5, 6.4], [8.5, -0.9, 6.9], [9.0, 1.0, 7.1], [9.0, 2.9, 7.0], [8.7, 4.5, 6.7]];
  const punto = (v, u, fuera) => { const q = v * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i, [y, z, w] = [0, 1, 2].map((k) => mezcla(L[i][k], L[i + 1][k], f)), c = Math.cos(u * 11 * Math.PI) * 0.16 * tope(v * 2), k = 1 + 0.05 * v * Math.cos(u * 11 * Math.PI); return [u * w * k, y - u * u * (0.4 + 2.5 * v) + c + fuera, z * (1 - 0.12 * u * u) + (v > 0.95 ? Math.cos(u * 11 * Math.PI) * 0.22 : 0)]; };
  for (const [fuera, tonos] of [[0, ['#ffd9c4', '#fff3e0', '#ffc9b0']], [0.2, ['#ff9a7e', '#ffd2b8', '#f27f6b']]]) {
    const pos = [], col = [], ix = [], C = new T.Color();
    for (let i = 0; i <= V; i++) for (let j = 0; j <= N; j++) { const u = (j / N) * 2 - 1; pos.push(...punto(i / V, u, fuera)); C.set(i > V - 1 ? tonos[1] : Math.cos(u * 11 * Math.PI) > 0 ? tonos[0] : tonos[2]).toArray(col, col.length); if (i && j) { const a = i * (N + 1) + j, b = a - N - 1; fuera ? ix.push(b - 1, a - 1, b, b, a - 1, a) : ix.push(b - 1, b, a - 1, b, a, a - 1); } }
    m.techo = [...(m.techo ?? []), [pos, col, ix]];
  }
  const g = new T.BufferGeometry(), pos = [], col = [], ix = []; for (const [p, c, i] of m.techo) { const b = pos.length / 3; pos.push(...p); col.push(...c); ix.push(...i.map((k) => k + b)); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('hueso', new T.Float32BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(ix); g.computeVertexNormals();
  const o = new T.Mesh(g, mate({ side: T.DoubleSide })), r = rellanos.osos; o.position.set(r.x, r.y, r.z); o.castShadow = true; let quiere = true, va = -1;
  Object.defineProperty(o, 'visible', { get: () => { const k = tope((U.uLluvia.value - 0.12) / 0.4), s = k * k * (3 - 2 * k); if (s !== va) { va = s; o.scale.set(0.25 + 0.75 * s, s || 0.001, 0.25 + 0.75 * s); o.updateMatrixWorld(true); } return quiere && s > 0.01; }, set: (v) => { quiere = v; } });
  return o;
}
