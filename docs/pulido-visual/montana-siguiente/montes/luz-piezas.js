// Las piezas del corazón de luz (borrador): la montaña partida, el borde de la grieta, los cristales, el agua que cae por dentro y los puentes.
const { cuerpo, monte, grieta, eje, medio, abre } = SUYO, LAJAS = ['#cfd8dd', '#b9c5cc', '#dfe6e9', '#a9b7c0'], NIEVES = ['#f4f8fa', '#e8eff3', '#fdfefe'];
/** Los cristales: [de dónde sale, hacia dónde, largo, grueso, a qué altura se prende]. Unos pocos enormes que mandan y, a sus pies, los menudos. */
const CRISTALES = (() => {
  const az = semilla(91), l = [], e = 0.4, pu = camino.filter((c) => c.que === 'puente' || c.que === 'rama').map((c) => c.p), V = (...q) => new T.Vector3(...q);
  const normal = (x, y, z) => V(cuerpo(x + e, y, z) - cuerpo(x - e, y, z), cuerpo(x, y + e, z) - cuerpo(x, y - e, z), cuerpo(x, y, z + e) - cuerpo(x, y, z - e)).normalize();
  const estorba = (en, dir, L, g) => pu.some((p) => { for (const t of [0.35, 0.6, 0.8, 1]) { const q = en.clone().addScaledVector(dir, L * t); if (Math.hypot(q.x - p.x, q.z - p.z) < 1.9 + g && q.y > p.y - 1.2 && q.y < p.y + 7) return true; } return false; });
  const pon = (x, y, L, g, dir) => { const z = frenteDeCuerpo(x, y); if (z == null || -monte(x, y, z) < 1) return; const d = dir ?? normal(x, y, z).multiplyScalar(0.7).add(V((az() - 0.5) * 0.8, 0.35 + az() * 0.45, 0.3 + az() * 0.3)).normalize(), en = V(x, y, z).addScaledVector(d, -0.16 * L); if (l.some((q) => q[0].distanceTo(en) < (q[3] + g) * 0.8)) return; for (let k = 0; k < 4 && estorba(en, d, L, g); k++) L *= 0.78; if (!estorba(en, d, L, g) && L > g * 3) l.push([en, d, L, Math.min(g, L * 0.22), y]); };
  // Los grandes: por las dos paredes, hacia arriba y hacia el medio, cada uno a su aire.
  for (let y = 11.5, i = 0; y < 47; y += 1.7, i++) { const s = i % 2 ? 1 : -1, w = abre(y); pon(dentroDe(y) + s * w * mezcla(0.62, 0.84, az()), y, mezcla(6, 10.5, az()) * mezcla(1.1, 0.72, tope((y - 12) / 34)), mezcla(0.85, 1.45, az()), V(-s * mezcla(0.25, 0.75, az()), mezcla(0.75, 1.05, az()), mezcla(0.35, 0.75, az())).normalize()); }
  for (let i = 0; i < 44; i++) { const y = mezcla(11, 46, az()); pon(dentroDe(y) + (az() * 2 - 1) * abre(y) * 0.6, y, mezcla(4, 7.5, az()), mezcla(0.6, 1.1, az())); }
  for (let i = 0; i < 1600 && l.length < 330; i++) { const y = mezcla(10.5, 48, az()), g = mezcla(0.24, 0.55, az()); pon(dentroDe(y) + (az() * 2 - 1) * abre(y) * 1.02, y, g * mezcla(3.4, 6, az()), g); }
  return l;
})();
/** El medio de la grieta en su fondo, visto de frente. */
function dentroDe(y) { return medio(y, SUYO.fondo(y) + 8); }
function frenteDeCuerpo(x, y) { let z = 46; for (let i = 0; i < 220; i++) { const d = cuerpo(x, y, z); if (d < 0.03) return z; z -= Math.max(0.06, d * 0.6); if (z < -40) return null; } return z; }
function montana() {
  const quieta = [[rellanos.torre, 3.6, 8], [rellanos.cumbre, 4.1, 9], [rellanos.osos, 5, 8]], f = conRepisa(cuerpo, { quieta }), q = cuaja(f, [-34, 7, -44, 84, 62, 46], 0.86);
  // El corazón: un cristal enorme, de pie entre las dos hojas, y los que nacen a su lado. Se llena de luz como un vaso, hasta la altura de «Tú».
  const grandes = [[[33, 8, 5], [27.4, 53, -5], 4.5], [[32, 10, 9], [22.6, 34, 8], 2.5], [[35, 10, 7], [35.4, 38, 1], 2.6], [[33, 9, 13], [30, 25.6, 17], 2.1], [[35, 12, -2], [34.6, 45, -8], 2.3], [[31, 12, 0], [20.6, 45.5, -6], 2.3], [[30, 9, 16], [24, 20.6, 22], 1.6], [[38, 9, 13], [39.6, 21, 18], 1.8], [[35, 9, 16], [36, 17, 22], 1.3], [[29, 9, 18], [27.6, 16, 24], 1.2]].map(([a, b, g], i) => {
    const p = new T.Vector3(...a), d = new T.Vector3(...b).sub(p), L = d.length(), punta = g * 2.1, m = new Modelo(); d.normalize(); m.m = new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), 0.35 + i)), new T.Vector3(1, 1, 1));
    m.pon(tallada(new T.CylinderGeometry(g, g * 0.94, L - punta, 6, 24, true)), '#ffffff', { y: (L - punta) / 2 }).pon(tallada(new T.ConeGeometry(g, punta, 6, 8, true)), '#ffffff', { y: L - punta / 2 });
    return [m.geometria(), (x, y, z) => [3, alturasDe(y), tope(((x - p.x) * d.x + (y - p.y) * d.y + (z - p.z) * d.z) / L), i / 8]];
  });
  const cris = CRISTALES.map(([p, d, largo, g, y]) => {
    const m = new Modelo(), v = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d); m.m = new T.Matrix4().compose(p, v, new T.Vector3(1, 1, 1));
    const punta = g * 1.7; m.pon(tallada(new T.CylinderGeometry(g * 0.86, g, largo - punta, 6, 1, true)), '#ffffff', { y: (largo - punta) / 2 }).pon(tallada(new T.ConeGeometry(g * 0.86, punta, 6, 1, true)), '#ffffff', { y: largo - punta / 2 });
    const s = alturasDe(y); return [m.geometria(), (x, yy, z) => [2, s, tope(((x - p.x) * d.x + (yy - p.y) * d.y + (z - p.z) * d.z) / largo), (p.x * 7.3 + p.y * 3.1) % 1]];
  });
  return mallaCon(q, (x, y, z, nx, ny, nz) => { const c = grieta(x, y, z), h = -monte(x, y, z); const dentro = c < 0.9 && h > 0.05 && !camino.some((q) => q.que === 'rama' && Math.hypot(q.p.x - x, q.p.z - z) < 2.7 && Math.abs(q.p.y - 1.4 - y) < 3.4); let w = 0; if (dentro) { const e = 0.6, a = monte(x + e, y, z) - monte(x - e, y, z), b = monte(x, y + e, z) - monte(x, y - e, z), d = monte(x, y, z + e) - monte(x, y, z - e), k = Math.abs(a * nx + b * ny + d * nz) / (Math.hypot(a, b, d) || 1); w = k > 0.93 && h < 1.2 ? 0 : (h * 1.5) / Math.sqrt(Math.max(0.08, 1 - k * k)); } return [0, alturasDe(y), w, Math.max(0, c)]; }, mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} float on = smoothstep(-3., 5., uTu - vDato.y), luce = 0., ni = 0.;
    if (vDato.x < .5) {
      vec3 b = penasco(P, fn, vec3(.085,.165,.27), vec3(.27,.385,.47), vec3(.46,.57,.62));
      // Abajo, pasto; arriba, la nieve donde se puede posar.
      b = mix(b, pasto, smoothstep(.555, .585, fn.y + (hn - .5)*.22 + (hf - .5)*.08)*smoothstep(30., 26., P.y + (hn - .5)*9.)); b = mix(b, b*vec3(.80,1.02,.84), smoothstep(30., 14., P.y)*.5);
      ni = max(smoothstep(.485, .515, fn.y + (hn - .5)*.16 + (hf - .5)*.06)*smoothstep(32., 35., P.y + (hn - .5)*10.), smoothstep(48., 55., P.y + (hn - .5)*7. + fn.y*6.)*smoothstep(.12, .3, fn.y + (hf - .5)*.2)); ni *= step(vDato.z, .3);
      b = mix(b, mix(vec3(.74,.84,.94), vec3(.97,.985,1.), hf*.6 + .4*fn.y), ni);
      // El corte de la geoda: por fuera la piedra; luego, el cuarzo blanco y sus vetas; adentro, cristal menudo.
      float h = vDato.z; if (h > .02) {
        float w = h + (ruido(P.xy*.4) - .5)*.4; vec3 ve = mix(vec3(.96,.96,.94), vec3(.15,.21,.38), smoothstep(.85, .95, w)); ve = mix(ve, vec3(.72,.77,.90), smoothstep(1.25, 1.35, w));
        vec3 l3 = lascas(vec2(dot(P.xz, normalize(vec2(-fn.z, fn.x) + 1e-4)) + floor(fn.x*3.)*5., P.y*1.05 + fn.y*2.)*.95); vec3 dr = mix(vec3(.10,.11,.27), vec3(.27,.30,.52), l3.y)*(.72 + .28*smoothstep(.0, .2, l3.z)); dr = mix(dr, mix(vec3(.72,.40,.22), vec3(.98,.70,.42), l3.y*.8), on);
        b = mix(ve, dr, smoothstep(1.9, 2.3, w)); luce = smoothstep(1.9, 3.2, w)*(.45 + .5*l3.x); }
      diffuseColor.rgb = b*mix(1., mix(.40, 1., smoothstep(.02, .06, vDato.z)*step(.02, vDato.z) + ni), uNoche*step(b.b, b.g*.8));
    } else {
      // Un cristal: frío y claro si no se ha llegado; con luz por dentro, si ya se pasó. Más claro en la punta.
      float t = vDato.z, ca = .5 + .5*fn.x*.6 + fn.y*.25; vec3 fr = mix(vec3(.25,.27,.62), vec3(.86,.90,1.), clamp(ca*.60 + t*.50, 0., 1.)), mi = mix(vec3(1.,.42,.10), vec3(1.,.90,.58), clamp(ca*.50 + t*.62, 0., 1.));
      diffuseColor.rgb = mix(fr, mi, on)*(.92 + .16*vDato.w); luce = .75 + .45*t;
      if (vDato.x > 2.5) { // Los grandes: vetas a lo largo, el filo claro y, por dentro, el velo de la luz que sube.
        float fa = azar1(floor(fn.xz*3.4 + fn.y*2.) + floor(vDato.w*9.)), rz = 1. - abs(dot(fn, normalize(cameraPosition - P))), ve = ruido(vec2(dot(P.xz, normalize(vec2(-fn.z, fn.x) + 1e-4))*1.3 + vDato.w*31., P.y*.16)), nu = ruido(vec2(P.x*.22 + P.z*.2, P.y*.30));
        fr = mix(vec3(.30,.36,.72), vec3(.90,.95,1.), clamp(.02 + fa*.55 + rz*.40 + (ve - .5)*.30 + (nu - .5)*.5, 0., 1.)); mi = mix(vec3(1.,.53,.20), vec3(1.,.95,.66), clamp(.02 + fa*.62 + rz*.30 + (ve - .5)*.30 + (nu - .5)*.6, 0., 1.));
        float bor = exp(-pow((uTu - vDato.y + 1.)/2.6, 2.)); diffuseColor.rgb = mix(mix(fr, mi, on), vec3(1.,.97,.86), bor*.7); luce = mix(.46, .80, uNoche) + bor*.4; } }`,
    normal: 'if (vDato.x < .5) nm = normalize(nm + bulto(vMundo, fn)*(ni > .5 ? .45 : .85));',
    brillo: `${LUNA} { float on = smoothstep(-3., 5., uTu - vDato.y), va = .90 + .10*sin(uReloj*.7 - vMundo.y*.35 + vDato.w*3.), corre = pow(max(0., sin(uReloj*.2618 - vMundo.y*.11)), 24.); vec3 ca = vec3(1.,.72,.36);
      outgoingLight = mix(outgoingLight, diffuseColor.rgb*(.55 + .5*dot(outgoingLight, vec3(.33))), on*step(1.5, vDato.x)*.6*step(vDato.x, 2.5)); outgoingLight += diffuseColor.rgb*luce*on*(va + .35*corre)*mix(.50, 1.05, uNoche); outgoingLight += diffuseColor.rgb*step(1.5, vDato.x)*(1. - on)*(1. - uNoche)*mix(.22, .06, step(2.5, vDato.x)); outgoingLight += diffuseColor.rgb*luce*(1. - on)*vec3(.16,.20,.36)*uNoche*1.4;
      // El resplandor en la piedra de los lados.
      if (vDato.x < .5) outgoingLight += diffuseColor.rgb*ca*on*exp(-vDato.w*.20)*uNoche*1.5*step(vDato.z, 1.4); }`,
  }), [...cris, ...grandes]);
}
function propio(m, v, ha) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: LAJAS, borde: NIEVES }); for (const t of tramosDe('puente')) puenteColgante(m, t);
  asiento(m, rellanos.osos, { arriba: '#eef5fb', tapa: ['#f7fbff', '#e6eff7'], hielo: true, ancho: [5.3, 4.7] });
  for (let i = 0; i < 150; i++) { const x = mezcla(-26, 78, az()), y = mezcla(13, 30, az() ** 1.4), z = frenteDeCuerpo(x, y); if (z == null || grieta(x, y, z) < 3.4 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.4 && Math.abs(c.p.y - y) < 8) || Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 6 && Math.abs(o.y - y) < 9)) continue; pinito(m, x, y - 0.4, z - 0.2, 0.95 + az() * 0.75, az, y > 25); }
  void v; void ha;
}
function agüita(G, m) {
  G.add(montana());
  // Un solo hilo de agua: sale de lo alto de la grieta y cae libre por delante de los cristales hasta el fondo.
  const L = [cortina([19.6, 25.4, 24.6], [21.4, 12.5, 30], 0.7, 1.2, 0.8, { hebras: false })];
  G.add(new T.Mesh(juntas(L), m));
}
const nubesPropias = () => new T.Group();
