// ── El camino del mundo remendado: una costura. Se cose en camino.js, después de la tela y antes de las piezas de remiendo-a. ──
// Cada mundo lo hace de lo suyo (calle, gradas, rocas, hielo, tablones, hierro, tela), y todo lleva la misma orilla de tela clara. Por esa orilla va el hilo de la abuela:
// cosido y encendido hasta donde llegó «Tú»; de ahí para arriba, los agujeros de la aguja y el trazo de tiza.
/** Qué se pisa en cada nodo: lo dice el punto del trazado que le queda más cerca. */
const PISO = camino.map(({ p }) => { let d = 1e9, k = 'losa'; for (const [x, z, y, q] of SUYO.pisos) { const e = Math.hypot(x - p.x, z - p.z, ((y ?? p.y) - p.y) * 1.4); if (e < d) [d, k] = [e, q]; } return k; });
/** De cada piso: [medio ancho, ancho de la orilla, tonos de lo que se pisa, tono de abajo, poste de la baranda]. */
const PISOS = {
  losa: [1.15, 0.55, ['#e6d3a6', '#d6c08e', '#efdfba'], '#8f7f5c', '#6e4a2e'],
  calle: [1.5, 0.6, ['#3f4854'], '#4a525c', '#2f3a44'],
  grada: [1.2, 0.6, ['#a5542f', '#b9683a', '#94492a'], '#6a3018', '#6b3a22'],
  roca: [1.3, 0.4, ['#8f8fd0', '#7d7dc0', '#a3a3de'], '#2a2b58', '#2c3560'],
  hielo: [1.2, 0.6, ['#3f8fb8', '#56a6cc', '#347fa8'], '#2f6f98', '#3d7f9e'],
  tabla: [1.25, 0.5, ['#a5764a', '#b98a55', '#956840'], '#5b3b28', '#6e4a2e'],
  cuero: [1.2, 0.5, ['#7a4a2c', '#86532f', '#6f4226'], '#4a2c1a', '#e9b95a'],
  hierro: [1.2, 0.5, ['#55665f', '#4b5a56', '#61736b'], '#2b3733', '#e9b95a'],
  cadena: [1.25, 0.1, ['#8a5f3a', '#a5764a', '#7a5232'], '#3b5a50', '#e9b95a'],
  tela: [1.15, 0.55, ['#1d6b4a', '#23774f', '#185c3f'], '#0e3b29', '#e9b95a'],
  luz: [1.15, 0.2, ['#f0dfb6'], '#1fae74', '#c9ffe2'],
};
/** De qué lado va el hilo: del que mira al valle. Solo cambia en las vueltas, y ahí cruza el camino como una puntada larga. */
const LADO = (() => { let l = 1; const r = camino.map((c) => { if (c.w.z * l < -0.38) l = -l; return l; }); return r.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += r[Math.max(0, Math.min(r.length - 1, i + j))]; return s / 7; }); })();
/** Dónde está el camino a `s` metros: entre qué nodos. */
const nodoDe = (s) => { let i = 1; while (i < largos.length - 1 && largos[i] < s) i++; return [i - 1, tope((s - largos[i - 1]) / (largos[i] - largos[i - 1] || 1))]; };
/** El borde de afuera a `s` metros: `fuera`, metros más allá de la orilla; `sube`, sobre lo que se pisa. */
const enOrilla = (s, fuera = 0, alza = 0) => {
  const [i, t] = nodoDe(s), a = camino[i], b = camino[i + 1], M = (j) => PISOS[PISO[j]][0] + PISOS[PISO[j]][1] + fuera, l0 = LADO[i] * M(i), l1 = LADO[i + 1] * M(i + 1), cruza = 1 - Math.abs(mezcla(LADO[i], LADO[i + 1], t)), y = alza * (1 - cruza) + cruza * 0.42;
  return [mezcla(a.p.x + a.w.x * l0, b.p.x + b.w.x * l1, t), mezcla(a.p.y, b.p.y, t) + y, mezcla(a.p.z + a.w.z * l0, b.p.z + b.w.z * l1, t), mezcla(a.w.x, b.w.x, t) * Math.sign(LADO[i] || 1), mezcla(a.w.z, b.w.z, t) * Math.sign(LADO[i] || 1)];
};
/** Cuánto hay debajo de la orilla: hasta el suelo, o hasta donde ya es puro aire. */
const hondura = (x, y, z, max = 6) => { for (let d = 0.4; d < max; d += 0.4) if (y - d < altura(x, z) || SUYO.solido(x, y - d, z) < 0.1) return d; return max; };
/** Una orilla: de noche se tiñe del hilo hasta donde llegó «Tú». */
const ORILLA = (s) => -(4000 + s);
/** El tramo del puente de luz, de pie a pie. */
const DE_LUZ = (() => { const a = PISO.indexOf('luz'), b = PISO.lastIndexOf('luz'); return [Math.max(0, a - 1), Math.min(camino.length - 1, b + 1)]; })();
function senda(m) {
  const az = semilla(617), N = camino.length, liga = m.detalle < 1, CREMA = '#ecdcb4', TAPA = '#fff6e2', suelto = (k) => k === 'roca' || k === 'cadena' || k === 'luz';
  const cinta = (I, f, color, hu = -0.8) => { const p = [], ix = []; I.forEach((i, k) => { const c = camino[i]; for (const [o, y] of f(i)) p.push(c.p.x + c.w.x * o, c.p.y + y, c.p.z + c.w.z * o); if (k) { const b = k * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } }); if (I.length < 2) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, color); const h = m.partes.at(-1).attributes.hueso.array; if (typeof hu === 'number') h.fill(hu); else I.forEach((i, k) => { h[k * 2] = h[k * 2 + 1] = hu(i); }); };
  // Los tramos seguidos del mismo piso; cada uno pisa un nodo del que sigue, para que no quede rendija.
  const T1 = []; for (let i = 0; i < N; i++) { if (T1.length && PISO[i] === T1.at(-1).k) T1.at(-1).I.push(i); else { T1.at(-1)?.I.push(i); T1.push({ k: PISO[i], I: [i] }); } }
  for (const { k, I } of T1) {
    const [M, O, C, bajo, poste] = PISOS[k], L0 = largos[I[0]], L1 = largos[I.at(-1)], W = M + O;
    if (!suelto(k)) {
      // La orilla de tela clara: del lado del valle, alta y con su cara al frente; del lado del cerro, un vivo bajito.
      for (const l of [-1, 1]) {
        const alta = (i) => tope((LADO[i] * l + 0.6) / 1.2), h = (i) => mezcla(0.14, 0.27, alta(i)), giro = (q) => (l > 0 ? q : [q[1], q[0]]);
        cinta(I, (i) => giro([[l * M, h(i)], [l * W, h(i)]]), TAPA, (i) => ORILLA(largos[i])); cinta(I, (i) => giro([[l * W, h(i)], [l * W, -0.62]]), CREMA, (i) => ORILLA(largos[i])); cinta(I, (i) => giro([[l * M, -0.1], [l * M, h(i)]]), '#cdbd94');
        const H = I.map((i) => { const c = camino[i]; return 0.62 + Math.min(2.6, hondura(c.p.x + c.w.x * l * W, c.p.y - 0.4, c.p.z + c.w.z * l * W, 2.6)); }), HI = new Map(I.map((i, j) => [i, H[j] > 3.1 ? 1.15 : H[j]]));
        cinta(I, (i) => giro([[l * (W - 0.06), -0.6], [l * (W - 0.5), -HI.get(i)]]), bajo, 0);
      }
    }
    if (k === 'calle') { // asfalto con su raya
      cinta(I, (i) => [[-M, 0.06], [0, 0.1]], C[0], (i) => LOSA(largos[i])); cinta(I, (i) => [[0, 0.1], [M, 0.06]], C[0], (i) => LOSA(largos[i]));
      for (let s = L0 + 0.6; s < L1 - 0.8; s += 2.2) { const [a, t] = nodoDe(s), c = camino[a], n = camino[a + 1]; m.hueso = LOSA(s); m.pon(piedra(0.3, 0.12, 1.25, 0.03, false, true), '#f3cf6b', { x: mezcla(c.p.x, n.p.x, t), y: mezcla(c.p.y, n.p.y, t) + 0.09, z: mezcla(c.p.z, n.p.z, t), ry: Math.atan2(c.t.x, c.t.z), rx: -Math.atan(sube(c, a)) }); } m.hueso = 0;
    } else if (k === 'roca') { // peñas que flotan, amarradas con el hilo
      const n = Math.max(1, Math.round((L1 - L0) / 2.75)); for (let j = 0; j <= n; j++) { const s = mezcla(L0 + 0.7, L1 - 0.7, j / n), [a, t] = nodoDe(s), c = camino[a], q = camino[a + 1], x = mezcla(c.p.x, q.p.x, t), y = mezcla(c.p.y, q.p.y, t), z = mezcla(c.p.z, q.p.z, t), g = az() * 3, r = 1.62 + az() * 0.16, h = 1.5 + az() * 1.3;
        m.pon(new T.CylinderGeometry(r * 0.96, r * 0.62, 0.8, 7, 1), ['#3c3d74', '#5a5b9c'], { x, y: y - 0.95, z, ry: g }).pon(new T.ConeGeometry(r * 0.64, h, 6, 1, true), '#2a2b58', { x, y: y - 1.3 - h / 2, z, rx: Math.PI, ry: g });
        m.hueso = ORILLA(s); m.pon(new T.CylinderGeometry(r * 1.05, r * 1.02, 0.62, 9, 1), CREMA, { x, y: y - 0.26, z, ry: g }); m.hueso = LOSA(s); m.pon(new T.CylinderGeometry(r * 0.76, r * 0.8, 0.14, 9, 1), C[j % 3], { x, y: y + 0.1, z, ry: g }); m.hueso = 0; }
    } else if (k !== 'luz') {
      const paso1 = k === 'tabla' || k === 'cadena' ? 0.52 : k === 'hierro' ? 1.35 : 0.78, n = Math.max(1, Math.round((L1 - L0) / (paso1 * (liga ? 1.35 : 1)))), d = (L1 - L0) / n;
      for (let j = 0; j < n; j++) {
        const s = L0 + (j + 0.5) * d, [a, t] = nodoDe(s), c = camino[a], q = camino[a + 1], cu = sube(c, a), es = Math.abs(cu) > 0.36 && k !== 'cadena', e = { x: mezcla(c.p.x, q.p.x, t), y: mezcla(c.p.y, q.p.y, t), z: mezcla(c.p.z, q.p.z, t), ry: Math.atan2(c.t.x, c.t.z), rx: es ? 0 : -Math.atan(cu) }, al = es ? 0.36 + Math.abs(cu) * d : 0.3;
        m.hueso = LOSA(s); m.pon(piedra(Math.round((k === 'cadena' ? M * 2 + 0.5 : M * 2 - 0.04) * 100) / 100, Math.round(al * 10) / 10, Math.round((d - (k === 'tabla' || k === 'cadena' ? 0.08 : k === 'hielo' ? 0.03 : 0.05) + (es ? 0.1 : 0)) * 100) / 100, k === 'hierro' ? 0.03 : 0.05, false, true), C[Math.floor(az() * C.length)], { ...e, y: e.y + 0.12 - Math.round(al * 10) / 20 + (k === 'tabla' ? (az() - 0.5) * 0.04 : 0) }); m.hueso = 0;
        if (k === 'hierro' && !liga) for (const l of [-1, 1]) m.pon(new T.SphereGeometry(0.1, 5, 3, 0, ARO, 0, Math.PI / 2), '#e9c98a', { x: e.x + c.w.x * l * (M - 0.2), y: e.y + 0.12, z: e.z + c.w.z * l * (M - 0.2) });
      }
      // Sobre el agua, sus pilotes; en el hierro y donde no hay nada debajo, ménsulas.
      for (let s = L0 + 1; s < L1; s += k === 'tabla' ? 2.6 : 2.3) { const [a] = nodoDe(s), c = camino[a]; if (k === 'tabla') { for (const l of [-1, 1]) m.cil(0.17, 0.2, 2.2, '#5b3b28', { x: c.p.x + c.w.x * l * (W - 0.2), y: c.p.y - 1.4, z: c.p.z + c.w.z * l * (W - 0.2), n: 6, abierto: true }); continue; } if (k === 'cadena') continue; const l = LADO[a] < 0 ? -1 : 1, x = c.p.x + c.w.x * l * (W - 0.3), z = c.p.z + c.w.z * l * (W - 0.3); if (hondura(x, c.p.y - 0.7, z, 3) > 2) m.pon(new T.CylinderGeometry(0.95, 0.2, 1.5, 5), k === 'hierro' ? '#5d6f69' : bajo, { x: c.p.x + c.w.x * l * (W - 1), y: c.p.y - 1.3, z: c.p.z + c.w.z * l * (W - 1) }); }
    }
    if (k === 'grada' || k === 'hielo') for (let s = L0 + 2.2; s < L1 - 1; s += 4.6) { const [a] = nodoDe(s), c = camino[a], h = hondura(c.p.x, c.p.y - 1.6, c.p.z, 12); if (h < 1.6 || h > 11) continue; const T3 = k === 'hielo' ? ['#4f9fc6', '#c9edf8'] : ['#7d3a1e', '#c77f45'], y0 = c.p.y - 1.2, H = h + 1.6, e = { x: c.p.x, z: c.p.z, ry: Math.atan2(c.t.x, c.t.z) }; m.pon(new T.CylinderGeometry(1.75, 0.82, H * 0.34, 7, 1), T3, { ...e, y: y0 - H * 0.17, sx: 0.8 }).pon(new T.CylinderGeometry(0.82, 1.35, H * 0.7, 7, 1), T3, { ...e, y: y0 - H * 0.66, sx: 0.8 }); }
    if (k === 'luz') continue;
    // La baranda: solo donde hay vacío. Postes y una cuerda que cuelga un poco.
    const P = []; let R = []; for (let s = L0 + 0.5; s < L1 - 0.2; s += k === 'cadena' ? 2.1 : 2.5) { const [a, t] = nodoDe(s), c = camino[a], q = camino[a + 1], r = []; for (const l of k === 'cadena' || k === 'roca' ? [-1, 1] : [LADO[a] < 0 ? -1 : 1]) { const o = l * (W - (k === 'roca' ? 0.12 : 0.22)), x = mezcla(c.p.x + c.w.x * o, q.p.x + q.w.x * o, t), y = mezcla(c.p.y, q.p.y, t), z = mezcla(c.p.z + c.w.z * o, q.p.z + q.w.z * o, t); if (Math.abs(LADO[a]) > 0.9 && (suelto(k) || hondura(x + c.w.x * l * 0.9, y - 0.4, z + c.w.z * l * 0.9, 3) > 2.2)) r.push([l, x, y, z]); } if (r.length) R.push(r); else if (R.length) { P.push(R); R = []; } } if (R.length) P.push(R);
    for (const r of P) for (const l of [-1, 1]) { const q = r.map((e) => e.find((u) => u[0] === l)).filter(Boolean); for (const [, x, y, z] of q) m.cil(0.09, 0.11, 1.3, poste, { x, y: y + 0.72, z, n: 5, abierto: true }).esfera(0.13, '#f3cf6b', { x, y: y + 1.4, z, n: 6 }); if (q.length > 1) m.tubo(q.flatMap(([, x, y, z], i) => (i < q.length - 1 ? [[x, y + 1.24, z], [mezcla(x, q[i + 1][1], 0.5), mezcla(y, q[i + 1][2], 0.5) + 1.05, mezcla(z, q[i + 1][3], 0.5)]] : [[x, y + 1.24, z]])), 0.055, '#fff3d8', { n: 3, tramos: q.length * 3, tapas: false }); }
  }
}
/** El hilo: puntadas gordas por la cara de la orilla, de agujero a agujero. Cosidas hasta `uTu`; lo que falta, tiza y agujeros. Una llamada; y la aguja, que va adelante de «Tú», otra. */
function hiloDelCamino() {
  const G = new T.Group(), P = [], N = [], A = [], I = [], L = largos.at(-1), LL = 1.62, HU = 0.5, NR = 6, NC = 5;
  const v = (p, n, s, u, g, c) => { P.push(...p); N.push(...n); A.push(s, u, g, c); return P.length / 3 - 1; };
  const echa = (q, s0, Lu, h) => { const b = P.length / 3, p = q.attributes.position, no = q.attributes.normal, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) v([p.getX(i), p.getY(i), p.getZ(i)], [no.getX(i), no.getY(i), no.getZ(i)], s0 + uv.getX(i) * Lu, h, 0, 3); for (const i of q.index.array) I.push(b + i); };
  for (let s = 0.4; s + LL < L; s += LL + HU) {
    const k = PISO[nodoDe(s + LL / 2)[0]]; if (k === 'luz') continue; const alto = k === 'cadena' ? 1.2 : -0.17, b = P.length / 3;
    for (let i = 0; i <= NR; i++) { const u = i / NR, e = s + u * LL, [x, y, z, nx, nz] = enOrilla(e, 0, alto), [x1, y1, z1] = enOrilla(Math.min(L, e + 0.05), 0, alto), t = new T.Vector3(x1 - x, y1 - y, z1 - z).normalize(), n = new T.Vector3(nx, 0, nz).normalize(), up = new T.Vector3().crossVectors(t, n).normalize(); if (up.y < 0) up.negate(); const sale = -0.1 + 0.24 * Math.sin(Math.PI * tope(u * 0.94 + 0.03)) ** 0.45, r = 0.165 * (0.72 + 0.28 * Math.sin(Math.PI * u) ** 0.5);
      for (let j = 0; j <= NC; j++) { const a = (j / NC) * ARO, c = Math.cos(a), d = Math.sin(a), nn = [n.x * c + up.x * d, up.y * d, n.z * c + up.z * d]; v([x + n.x * sale + nn[0] * r, y + nn[1] * r, z + n.z * sale + nn[2] * r], nn, e, u * LL, a, 0); if (i < NR && j < NC) { const q = b + i * (NC + 1) + j; I.push(q, q + NC + 1, q + 1, q + 1, q + NC + 1, q + NC + 2); } } }
    // La tiza y los dos agujeros, planos sobre la tela.
    const plano = (e, dy, fu) => { const [x, y, z, nx, nz] = enOrilla(e, fu, alto + dy); return [[x, y, z], [nx, 0, nz]]; }, cu = [[s + 0.24, -0.09], [s + LL - 0.24, -0.09], [s + LL - 0.24, 0.09], [s + 0.24, 0.09]].map(([e, dy]) => { const [p, n] = plano(e, dy, 0.03); return v(p, n, s + 0.2, e, dy, 1); }); I.push(cu[0], cu[1], cu[2], cu[0], cu[2], cu[3]);
    for (const e of [s, s + LL]) { const o = [...Array(6)].map((_, j) => { const a = (j / 6) * ARO, [p, n] = plano(tope((e + Math.cos(a) * 0.15) / L) * L, Math.sin(a) * 0.15, 0.024); return v(p, n, e, 0, 0, 2); }); for (let j = 1; j < 5; j++) I.push(o[0], o[j], o[j + 1]); }
  }
  // El puente de hilo de luz: tres hebras trenzadas y su pasamano. Hasta que «Tú» llega, es hilo claro sin encender.
  { const t = DE_LUZ, Lu = largoDe(t), n = Math.round(Lu / 0.36), s0 = largos[t[0]], k = Math.round(Lu / 1.7); for (const l of [-1, 1]) { for (let h = 0; h < 3; h++) for (const [al, r, g] of [[0.02, 0.2, 0.125], [1.3, 0.11, 0.075]]) { const c = new T.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const a = i * 0.62 + (h / 3) * ARO, [x, y, z] = enTramo(t, i / n, l * 1.16 + Math.cos(a) * r, al + Math.sin(a) * r - (al > 1 ? 0.16 * Math.abs(Math.sin((i / n) * Math.PI * k)) : 0)); return new T.Vector3(x, y, z); })), q = new T.TubeGeometry(c, n, g, 4); echa(q, s0, Lu, h); } for (let i = 0; i <= k; i++) { const [a, b] = [0.05, 1.3].map((y) => new T.Vector3(...enTramo(t, i / k, l * 1.16, y))); echa(new T.TubeGeometry(new T.LineCurve3(a, b), 1, 0.06, 4), s0 + (i / k) * Lu, 0, 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(A, 4)); g.setIndex(I);
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, { cabezaV: 'attribute vec4 aH; varying vec4 vH;', vertice: 'vH = aH;', cabeza: `varying vec4 vH; uniform float uTu; ${RUIDO}`,
    color: `float pas = uTu + 1.6 - vH.x, on = smoothstep(0., .25, pas), tw = smoothstep(.25, .75, .5 + .5*sin(vH.z*2. + vH.y*9.)); vec3 lum = vec3(0.);
      if (vH.w < .5) { if (pas < 0.) discard; diffuseColor.rgb = mix(vec3(.015,.36,.20), vec3(.10,.86,.50), tw); lum = mix(vec3(.02,.42,.23), vec3(.20,1.,.60), tw)*mix(.34, 1.35, uNoche)*(1. + .35*exp(-pow((fract(vH.x*.012 - uTiempo*.05) - .5)*14., 2.))); }
      else if (vH.w < 1.5) { if (pas > .2) discard; diffuseColor.rgb = vec3(1.,1.,1.)*(.86 + .14*ruido(vMundo.xy*6.)); lum = mix(vec3(.10), vec3(.34,.42,.50), uNoche); }
      else if (vH.w < 2.5) diffuseColor.rgb = vec3(.10,.08,.07);
      else { diffuseColor.rgb = mix(vec3(.86,.90,.78), vH.y < .5 ? vec3(.30,1.,.65) : vH.y < 1.5 ? vec3(.79,1.,.88) : vec3(.12,.75,.47), on); lum = diffuseColor.rgb*mix(mix(.06, .30, uNoche), mix(.45, 1.25, uNoche), on); }`,
    brillo: 'outgoingLight += lum;' }, { }));
  o.frustumCulled = false; o.layers.set(1); G.add(o);
  // La aguja: de acero, con su ojo, clavada en la orilla unos pasos adelante de «Tú».
  const a = new Modelo(); a.pon(new T.CylinderGeometry(0.13, 0.015, 2.1, 7).translate(0, -1.05, 0), ['#dfe8e6', '#aebcba'], {}).pon(new T.TorusGeometry(0.2, 0.075, 6, 12).scale(0.8, 1.7, 1), '#e6eeec', { y: 0.27 }); const ag = new T.Mesh(a.geometria(), mate()); ag.castShadow = false; ag.frustumCulled = false; ag.layers.set(1); ag.matrixAutoUpdate = false;
  const ma = new T.Matrix4(), qa = new T.Quaternion(), e = new T.Vector3(), z1 = new T.Vector3(0, -1, 0); ag.onBeforeRender = () => { const s = Math.min(L - 0.5, U.uTu.value + 3.4), p = enOrilla(s, 0.34, 0.5), b = enOrilla(Math.min(L, s + 1), 0.2, -0.1); e.set(b[0] - p[0], b[1] - p[1] - 0.25, b[2] - p[2]).normalize(); qa.setFromUnitVectors(z1, e); ma.compose(new T.Vector3(p[0], p[1], p[2]), qa, new T.Vector3(1, 1, 1)); ag.matrixWorld.copy(ma); }; G.add(ag);
  return G;
}
/** Lo más alto que puede ser algo en ese sitio sin taparle el camino a ninguna de las dos cámaras. */
const CAMARAS = [[0, 23.82, 220], [-102, 45, 200]];
const maxAlto = (x, z, r) => { let h = 99; for (const [cx, cy, cz] of CAMARAS) for (let i = 0; i < camino.length; i += 2) { const p = camino[i].p, dx = p.x - cx, dz = p.z - cz, L2 = dx * dx + dz * dz, t = ((x - cx) * dx + (z - cz) * dz) / L2; if (t > 0.995 || t < 0.2) continue; const d = Math.abs((x - cx) * dz - (z - cz) * dx) / Math.sqrt(L2); if (d < r + 1.5) h = Math.min(h, cy + (p.y + 0.1 - cy) * t); } return h; };
