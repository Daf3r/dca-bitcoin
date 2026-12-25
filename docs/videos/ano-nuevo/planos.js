// «Ya huele a Año Nuevo»: la osezna habla a la cámara, llega la abuela y el pueblo baila. 16 s, en vertical.
(() => {
const { T, v, e, al, oso, altura, mezcla, tope, osos, LAMPARAS, lienzo } = K;
const { sin, PI, min, max, exp, abs } = Math;
const suave = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
const B = 60 / 104, CAE = 6.3, X = -7.7, Z = 105, GY = altura(X, Z);

// ── El reparto ──
const gente = new Map(), usados = new Set();
const PRENDAS = { osezna: [['bufanda', '#2f8f5b', '#fff1dc']], abuela: [['bufanda', '#d9382f', '#fff1dc']], osezno: [['gorro']] };
const FASE = { osezna: 0.8, abuela: 2.3, osezno: 1.1 };
const quien = (q) => {
  if (!gente.has(q)) { const o = oso(q, { alto: 3, fase: FASE[q] }); for (const p of PRENDAS[q] ?? []) o.viste(...p); o.guarda(true); e.add(o.obj); gente.set(q, o); }
  return gente.get(q);
};
function pon(q, x, z, ry, alto, t, pose = {}) {
  const o = quien(q);
  usados.add(o.obj);
  o.obj.position.set(x, altura(x, z), z);
  o.obj.rotation.set(0, ry, 0);
  o.obj.scale.setScalar(alto / 100);
  o.anima(t, pose);
  return o;
}

// ── La boca: se pinta sobre el hocico de quien la tiene cerrada, y se abre con su voz ──
const hocico = (x, y) => 19 + 14 * Math.sqrt(max(0, 1 - (x / 15.5) ** 2 - ((y - 60) / 11) ** 2));
const bocas = new Map();
function boca(q, k) {
  const o = quien(q);
  if (!bocas.has(q)) {
    const N = 18, capa = (color) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 2 * 3), 3));
      const ix = [];
      for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
      g.setIndex(ix);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
      m.frustumCulled = false; m.layers.set(1); m.position.set(0, -49, 0); o.huesos[2].add(m);
      return m;
    };
    bocas.set(q, { N, filo: capa('#4a241e'), dentro: capa('#76202a'), lengua: capa('#e07a76') });
  }
  const b = bocas.get(q), si = k > 0.07;
  for (const m of [b.filo, b.dentro, b.lengua]) m.visible = si;
  if (!si) return;
  const w = 5.2 + 1.3 * k, y0 = 59.9;
  const pinta = (m, ancho, arriba, abajo, dz) => {
    const p = m.geometry.attributes.position;
    for (let i = 0; i <= b.N; i++) { const x = -ancho + (2 * ancho * i) / b.N, u = x / ancho; for (const [j, y] of [[0, arriba(u)], [1, abajo(u)]]) p.setXYZ(i * 2 + j, x, y, hocico(x, y) + dz); }
    p.needsUpdate = true;
  };
  const sube = (u) => y0 + 1.3 * u * u, baja = (u) => sube(u) - (1.6 + 6.6 * k) * Math.sqrt(max(0, 1 - u * u));
  pinta(b.filo, w + 1.1, (u) => sube(u) + 0.75, (u) => baja(u) - 0.8, 1.0);
  pinta(b.dentro, w, sube, baja, 1.2);
  pinta(b.lengua, w * 0.62, (u) => baja(u * 0.62) + (0.5 + 2.6 * k) * (1 - 0.4 * u * u), (u) => baja(u * 0.62) + 0.25, 1.45);
}

// ── El cielo y la luz ──
const chispa = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { alto: { value: al }, col: { value: new T.Color() }, f: { value: 0 } },
  vertexShader: 'attribute float g; uniform float alto; varying float q; void main(){ q = g; vec4 p = viewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*p; gl_PointSize = alto*projectionMatrix[1][1]*g*.34/-p.z; }',
  fragmentShader: 'uniform vec3 col; uniform float f; varying float q; void main(){ float r = length(gl_PointCoord*2. - 1.); float d = pow(max(1. - r, 0.), 1.5); gl_FragColor = vec4((col*d*1.5 + vec3(.9)*smoothstep(.45, 0., r))*f, 1.); }' });
const N = 110, COLA = 4;
//              sale   x      y     z    color     radio
const COHETES = [[6.35, -20, 30, 55, '#ffc53a', 8], [7.5, 8, 34, 50, '#ff5f6d', 9], [8.65, -8, 40, 45, '#5ad1ff', 8], [9.8, 14, 27, 58, '#8dff8a', 7], [10.9, -22, 36, 50, '#ff8ad8', 9],
  [12.0, 2, 42, 45, '#ffd76a', 11], [13.25, -13, 35, 52, '#ff5f6d', 9], [13.6, 12, 39, 48, '#5ad1ff', 10], [14.3, -2, 30, 60, '#ffffff', 7], [14.9, 9, 44, 45, '#ffc53a', 9]].map(([sale, x, y, z, color, radio], n) => {
  const geo = new T.BufferGeometry(), pos = new Float32Array(N * COLA * 3), g = new Float32Array(N * COLA);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('g', new T.BufferAttribute(g, 1));
  const m = chispa.clone(); m.uniforms.col.value.set(color); m.uniforms.alto.value = al;
  const o = new T.Points(geo, m); o.frustumCulled = false; o.layers.set(1); o.renderOrder = 30; e.add(o);
  const dirs = [...Array(N)].map((_, i) => { const h = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - h * h), a = i * 2.39996 + n; return [r * Math.cos(a), h, r * Math.sin(a), 0.82 + 0.18 * sin(i * 7.3 + n)]; });
  return { o, pos, g, m, sale, x: X + x, y, z, radio, dirs };
});
function cielo(t) {
  for (const c of COHETES) {
    const s = t - c.sale;
    c.o.visible = s > -0.55 && s < 1.9;
    if (!c.o.visible) continue;
    if (s < 0) { // sube
      const u = 1 + s / 0.55;
      c.g.fill(0);
      for (let j = 0; j < 9; j++) { const w = max(0, u - j * 0.035); c.pos.set([c.x, mezcla(c.y - 20, c.y, 1 - (1 - w) ** 2), c.z], j * 3); c.g[j] = 0.75 - j * 0.07; }
      c.m.uniforms.f.value = 0.9;
    } else { // se abre y cae
      for (let i = 0; i < N; i++) for (let j = 0; j < COLA; j++) {
        const w = max(0, s - j * 0.05), r = c.radio * (1 - exp(-w * 3.6)) * c.dirs[i][3];
        c.pos.set([c.x + c.dirs[i][0] * r, c.y + c.dirs[i][1] * r - 2.6 * w * w, c.z + c.dirs[i][2] * r], (i * COLA + j) * 3);
        c.g[i * COLA + j] = (1.15 - j * 0.24) * (1 - 0.5 * suave(0.5, 1.9, s));
      }
      c.m.uniforms.f.value = (1 - suave(0.7, 1.9, s)) * (s > 1 ? 0.8 + 0.2 * sin(s * 40) : 1);
    }
    c.o.geometry.attributes.position.needsUpdate = true; c.o.geometry.attributes.g.needsUpdate = true;
  }
}
const LUZ16 = new T.Vector4(0, -99, 0, 1);
let animales = null;
const nuestros = (o) => { for (let p = o; p; p = p.parent) if ([...gente.values()].some((g) => g.obj === p) || p === osos.grupo) return true; return false; };
e.onBeforeRender = () => {
  for (const s of osos.todos) s.obj.visible = false;
  for (const c of osos.grupo.children) if (!osos.todos.some((s) => s.obj === c)) c.visible = false;
  animales ??= (() => { const l = []; e.traverse((o) => { if (o.isSkinnedMesh && !nuestros(o)) l.push(o); }); return l; })();
  for (const o of animales) o.visible = false;
  LAMPARAS[16].copy(LUZ16);
};
v.ponDia({ navidad: true, cohetes: 0 });

/** Entra andando desde `de` hasta `a` entre t0 y t1, y al llegar se vuelve a la cámara. */
function llega(q, t, t0, t1, de, a, z, alto, pose) {
  const k = suave(t0, t1, t), x = mezcla(de, a, k), anda = suave(t0, t0 + 0.2, t) * (1 - suave(t1 - 0.3, t1, t));
  const ry = (a > de ? 1 : -1) * (PI / 2) * (1 - suave(t1 - 0.45, t1 + 0.1, t));
  return pon(q, x, z, ry, alto, t, anda > 0.02 ? { anda, zanco: abs(x - de) / (1.53 * alto / 2.65) } : pose ?? {});
}
/** El baile: `b` es el pulso desde que entra; `f` desfasa a cada quien. */
function baila(q, x, z, alto, t, i, boc = 0) {
  const b = (t - CAE) / B, f = (b / 2 + (i % 2) * 0.5) % 1;
  const sube = (a, z2) => suave(a, a + 0.8, b) * (1 - suave(z2 - 0.6, z2, b));
  const uno = sube(0.1, 2.1) + sube(2.1, 4.1), lado = (b < 2.1) === (i % 2 === 0) ? -1 : 1;
  const dos = sube(4.1, 8.1), fin = suave(11.6, 12.4, b);
  const vuelta = suave(8 + (i % 2) * 0.5, 10.2 + (i % 2) * 0.5, b) * 2 * PI;
  const tres = suave(10.4, 11.2, b) * (1 - fin);
  const salta = (b < 4 || (b >= 4.5 && b < 8)) && f < 0.58 ? f / 0.58 : 0;
  const saluda = max(uno, dos, tres, fin), brazo = dos > 0.02 || fin > 0.02 ? 0 : lado;
  return pon(q, x + 0.17 * sin((PI * b) / 2 + i), z, vuelta, alto, t, { saluda: min(1, saluda), brazo, brinca: salta, mece: sin(PI * b + (i % 2) * PI) * (1 - fin), cielo: 0.35 * fin, ladea: 0.1 * sin(PI * b + i) * (1 - fin), propio: true });
}

const TOMA = (en, dedos, palma, polo) => ({ en, dedos, palma, polo });
const OFRECE = TOMA([21, 45, 29], [0.45, 0.25, 0.85], [-0.2, 0.95, -0.2], [38, 24, 4]);
const PECHO = TOMA([6, 40, 30], [-0.8, 0.35, 0.3], [0, 0, -1], [32, 22, 12]);

window.cuadro = (t, tipo = 'image/jpeg') => {
  usados.clear();
  const bm = window.BOCAS, boc = (q) => (bm[q] ? bm[q][min(bm[q].length - 1, max(0, Math.round(t * 24)))] : 0);
  const aparta = suave(5.75, 6.3, t), OX = X - 1.45, AX = X + 1.5, DO = X - 1.82, DA = X + 1.85, bo = boc('osezna'), ba = boc('abuela');
  if (t < CAE - 0.05) {
    // La osezna: entra, saluda, y cuenta la noticia. Tiempos de cada palabra, medidos en su voz.
    const hola = suave(0.25, 0.65, t) * (1 - suave(1.25, 1.55, t));
    const cuenta = suave(1.55, 1.95, t) * (1 - suave(2.3, 2.55, t));
    const grita = suave(2.5, 2.9, t) * (1 - suave(3.65, 4.0, t));
    const oye = suave(3.9, 4.4, t);
    const brinco = t > 0.05 && t < 0.65 ? (t - 0.05) / 0.6 : t > 2.95 && t < 3.55 ? (t - 2.95) / 0.6 : t > 5.55 && t < 6.15 ? (t - 5.55) / 0.6 : 0;
    pon('osezna', mezcla(OX, DO, aparta), Z, 0, 2.75, t, {
      saluda: max(hola, grita), brazo: grita > 0.01 ? 0 : 1,
      manos: cuenta > 0.01 ? [[OFRECE, OFRECE, 0], null] : undefined,
      brinca: brinco, gira: 0.5 * oye * (1 - suave(5.5, 6, t)), baja: 0.22 * bo - 0.05, ladea: 0.14 * sin(t * 4.2) * (bo > 0 ? 1 : 0.2) + 0.12 * oye * (1 - suave(5.4, 6, t)), propio: true,
    });
    boca('osezna', bo);
    if (t > 2.9) {
      const habla = suave(4.0, 4.35, t) * (1 - suave(5.95, 6.25, t));
      llega('abuela', t, 3.0, 4.35, X + 5.8, mezcla(AX, DA, aparta), Z + 0.05, 3.15, { manos: habla > 0.01 ? [t > 5.1 ? PECHO : null, t <= 5.1 ? OFRECE : null] : undefined, gira: -0.32 * habla, ladea: -0.12 * habla + 0.08 * sin(t * 5) * (ba > 0 ? 1 : 0), baja: 0.2 * ba, brinca: t > 5.75 && t < 6.3 ? (t - 5.75) / 0.6 : 0, propio: true });
      boca('abuela', ba);
    }
    // El osezno viene desde atrás y por la izquierda, fuera del cuadro, y aparece andando cuando la cámara se abre.
    if (t > 4.3) {
      const k = tope((t - 4.3) / 2.0), u = 1 - k, x = X + u * u * -7.5, z = mezcla(Z - 4.8, Z + 1.1, k * k), anda = suave(4.3, 4.5, t) * (1 - suave(6.05, 6.35, t));
      const ry = Math.atan2(15 * u, 11.8 * k + 0.6) * (1 - suave(5.7, 6.3, t));
      pon('osezno', x, z, ry, 2.45, t, anda > 0.02 ? { anda, zanco: (4.4 * k + 5 * k * k) / 1.42 } : { propio: true });
    }
  } else {
    baila('osezna', DO, Z, 2.75, t, 0);
    baila('abuela', DA, Z + 0.05, 3.15, t, 1);
    baila('osezno', X, Z + 1.1, 2.45, t, 2);
    boca('osezna', t > 13.3 ? 0.55 * suave(13.3, 13.5, t) * (1 - suave(14.4, 14.7, t)) : 0);
    boca('abuela', t > 13.3 ? 0.45 * suave(13.35, 13.55, t) * (1 - suave(14.4, 14.7, t)) : 0);
  }
  for (const [q, g] of gente) g.obj.visible = usados.has(g.obj);

  // ── La cámara: un solo movimiento, de una cosa a la otra ──
  //            t     x(cám)     alto  dist   x(mira)   alto(mira)
  const CAM = [
    [0.0, OX + 0.4, 2.45, 9.2, OX, 1.65], [1.9, OX + 0.3, 2.35, 8.6, OX, 1.7], [2.45, OX + 0.2, 2.3, 8.4, OX, 1.75], [2.85, OX + 0.1, 2.15, 6.9, OX, 1.95],
    [3.35, OX + 0.1, 2.15, 6.8, OX, 1.95], [4.15, X, 2.7, 14.2, X, 1.7], [4.6, AX, 2.5, 8.6, AX, 1.95], [5.3, AX - 0.15, 2.5, 8.3, AX - 0.1, 1.95],
    [6.4, X, 4.0, 19.8, X, 1.6], [8.5, X - 0.2, 3.7, 19.1, X - 0.05, 1.7], [10.9, X + 0.2, 3.9, 19.3, X + 0.05, 1.7], [13.2, X, 3.6, 20, X, 2.7],
    [16.0, X, 3.2, 23.5, X, 5.4],
  ];
  let i = 0;
  while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
  const a = CAM[i], z2 = CAM[i + 1], k = suave(a[0], z2[0], t), c = a.map((n, j) => mezcla(n, z2[j], k));
  const ph = (((t - CAE) / B) % 1 + 1) % 1, golpe = suave(0, 0.22, ph) * (1 - suave(0.22, 0.95, ph)) * suave(CAE, CAE + 0.6, t) * (1 - suave(12.2, 13.2, t));
  cielo(t);
  LUZ16.set(X - 0.6, 4.4, Z + 5.2, 15);
  v.cuadro({ t: 40 + t, p: [c[1], GY + c[2], Z + c[3]], o: [c[4], GY + c[5], Z], fov: 34 * (1 - 0.012 * golpe), horas: ['noche'], altitud: 1 });
  return lienzo.toDataURL(tipo, 0.95);
};
})();
