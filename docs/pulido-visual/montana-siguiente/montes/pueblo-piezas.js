// Las piezas de la montaña del pueblo (borrador): las terrazas, las casas con sus ventanas, el café en hileras, las flores y la calle.
const { cuerpo, obra, monte, cerro, TERRAZAS, en, CZ } = SUYO, CAL2 = ['#fbf4e4', '#f4ead2', '#fffaf0', '#f8e6c8', '#f3d9b8', '#dfe9e4'], PUERTA = ['#2f7f78', '#b9482f', '#2f6aa3', '#7a4526', '#d08a2c'], TEJA = [['#b8482e', '#e0764c'], ['#a63f2a', '#cf6440'], ['#c4553a', '#e8875a']], VENTANAS = [];
/** Una casa: `w` de frente, `h` de alto por piso, `n` pisos. Mira hacia +z. */
function casita(m, w, h, n, az, s) {
  const c = CAL2[Math.floor(az() * 6)], p = PUERTA[Math.floor(az() * 5)], t = TEJA[Math.floor(az() * 3)], H = h * n, d = 4;
  m.bloque(w, H + 1.2, d, c, { y: H / 2 - 0.6, r: 0.09 }).bloque(w + 0.06, 0.62, d + 0.06, p, { y: 0.24, r: 0.04 }); // el zócalo, del color de la puerta
  for (const l of [-1, 1]) m.pon(prisma(d + 0.2, 1.35, 0.24), c, { x: l * (w / 2 - 0.12), y: H, ry: Math.PI / 2 });
  for (const l of [-1, 1]) for (let k = 0; k < 4; k++) m.bloque(w + 0.7, 0.16, 0.86, k % 2 ? t[1] : t[0], { y: H + 1.36 - k * 0.42, z: l * (0.3 + k * 0.66), rx: 0.56 * l, r: 0.05 });
  m.cil(0.15, 0.15, w + 0.74, t[0], { y: H + 1.56, rz: Math.PI / 2, n: 7 });
  const caben = Math.max(2, Math.round(w / 1.55)), pu = Math.floor(az() * caben);
  for (let f = 0; f < n; f++) for (let i = 0; i < caben; i++) {
    const x = ((i + 0.5) / caben - 0.5) * (w - 0.5), y = f * h;
    if (!f && i === pu) { m.bloque(0.98, 1.95, 0.14, p, { x, y: 0.98, z: d / 2 + 0.03, r: 0.04 }).esfera(0.06, '#ffce5a', { x: x + 0.3, y: 0.95, z: d / 2 + 0.13, n: 6 }); continue; }
    m.bloque(1.06, 1.3, 0.14, p, { x, y: y + 1.5, z: d / 2 + 0.02, r: 0.04 }); const q = new T.Vector3(x, y + 1.5, d / 2 + 0.11).applyMatrix4(m.m); VENTANAS.push([m.m.clone(), x, y + 1.5, d / 2 + 0.11, s, q.x * 1.7]);
    if (az() < 0.5) for (let k = 0; k < 4; k++) m.esfera(0.17, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48'][k], { x: x - 0.4 + k * 0.27, y: y + 0.8, z: d / 2 + 0.2, n: 6 });
  }
  if (n > 1) { m.bloque(w * 0.92, 0.14, 0.8, '#8a5634', { y: h + 0.06, z: d / 2 + 0.4, r: 0.03 }).bloque(w * 0.92, 0.09, 0.09, '#8a5634', { y: h + 0.86, z: d / 2 + 0.74, r: 0.02 }); for (let i = 0; i <= 8; i++) m.cil(0.04, 0.04, 0.8, '#8a5634', { x: (i / 8 - 0.5) * w * 0.9, y: h + 0.46, z: d / 2 + 0.74, n: 5 }); }
}
/** Las casas de cada terraza, con la espalda contra el muro de la que sigue. */
function casas(m) {
  const az = semilla(23);
  TERRAZAS.forEach((t, k) => {
    const sig = TERRAZAS[k + 1]; if (!sig || k > 4) return;
    let g = 170; while (g > 9) {
      const w = 4.2 + az() * 1.9, [x, z] = en(t, g, 5.7), [xa, za] = en(t, g + 2, 5.7), [xb, zb] = en(t, g - 2, 5.7), L = Math.hypot(xb - xa, zb - za) / 4, ry = Math.atan2(-(zb - za), xb - xa), y = t.piso(x), muro = sig.piso(x) - y;
      const cabe = muro > 4.3 && !Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 7.4 && Math.abs(o.y - y) < 9) && (k > 0 || g < 122);
      if (cabe) { m.en({ x, y, z, ry }, () => casita(m, w, 2.75, muro > 7.6 ? 2 : 1, az, alturasDe(y + 0.4))); g -= (w + 0.7) / Math.max(0.2, L); } else g -= 3;
    }
  });
}
/** Una mata de café, con sus granos rojos. */
function cafe(m, x, y, z, s, az) { m.esfera(s, ['#1f5a34', '#4f9a48'], { x, y: y + s * 0.62, z, sy: 0.95, n: 8, ry: az() * 6 }); for (let i = 0; i < 4; i++) { const a = az() * 6.28, h = az(); m.esfera(0.13, '#d8322c', { x: x + Math.cos(a) * s * 0.92, y: y + s * (0.4 + h * 0.6), z: z + Math.abs(Math.sin(a)) * s * 0.92, n: 5, m: 4 }); } }
const BUG = ['#e23d7b', '#ff7fae'], BUG2 = ['#c43fb0', '#ea86d8'], FLO = ['#ff8a3c', '#ffc35a'];
function propio(m, v, ha) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: ['#d9c6a4', '#cbb58f', '#e6d6b8'], borde: ['#fbf4e4', '#f1e6cf', '#fffaf0'], poste: null });
  casas(m);
  // El café: donde el muro es bajo y no cupo casa, y en hileras por la falda.
  TERRAZAS.forEach((t, k) => { const sig = TERRAZAS[k + 1]; if (!sig) return; for (let g = 172; g > 6; g -= 57 * 1.5 / t.rx) { const [x, z] = en(t, g, 4.7), y = t.piso(x), muro = sig.piso(x) - y; if (muro > 4.3 || muro < 0.7 || (k === 0 && g > 122)) continue; cafe(m, x, y, z, 0.72 + az() * 0.16, az); } });
  for (let f = 0; f < 4; f++) for (let g = 118; g > 14; g -= 2.3) { const [x, z] = en(TERRAZAS[0], g, -2.6 - f * 2.7); if (Math.abs(x - 26) < 5 + f || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6)) continue; cafe(m, x, altura(x, z), z, 0.8 + az() * 0.2, az); }
  // Buganvilias que cuelgan de los muros.
  TERRAZAS.forEach((t, k) => { for (let i = 0; i < 12 - k; i++) { const g = mezcla(166, 12, az()), [x, z] = en(t, g, 0.2), y = t.piso(x), c = [BUG, BUG2, FLO][i % 3]; for (let j = 0; j < 9; j++) m.esfera(0.24 + az() * 0.26, j % 4 ? c[j % 2] : '#3f8a45', { x: x + (az() - 0.5) * 1.9, y: y + 0.4 - az() * 1.9, z: z + 0.25 + az() * 0.2, n: 6 }); } });
  // Árboles entre las casas: maquilishuats y madrecacaos. Y el bosque del peñón, más ralo hacia arriba.
  const libre = (x, y, z, r) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r && Math.abs(c.p.y - y) < 5) && !Object.values(rellanos).some((c) => Math.hypot(c.x - x, c.z - z) < 5.6 && Math.abs(c.y - y) < 9);
  const redondo = (x, y, z, s, c) => { m.cil(0.12 * s, 0.2 * s, 1.7 * s, '#6d4a30', { x, y: y + 0.8 * s, z, n: 6 }); for (const [a, b, d, e] of [[0, 2.3, 0, 1.15], [0.8, 1.9, 0.3, 0.8], [-0.8, 2, 0.1, 0.85], [0.1, 2, 0.75, 0.8]]) m.esfera(e * s, c, { x: x + a * s, y: y + b * s, z: z + d * s, n: 9, sy: 0.85, ry: az() * 6 }); };
  const COPA = [['#c9568f', '#ffb3d3'], ['#2f6f3a', '#7dbb55'], ['#c4472f', '#ff9a5c'], ['#27633a', '#69ab4c']]; let nA = 0;
  TERRAZAS.forEach((t, k) => { const sig = TERRAZAS[k + 1]; if (!sig) return; for (const g of [174, 178, 186, 4, -3, -12]) { const [x, z] = en(t, g, 5.2), y = t.piso(x); if (sig.piso(x) - y > 1.2 && libre(x, y, z, 3)) redondo(x, y, z, 0.95 + az() * 0.35, COPA[nA++ % 4]); } });
  for (let i = 0; i < 900; i++) { const x = mezcla(-22, 72, az()), z = mezcla(-40, 26, az()), y = cerro(x, z); if (y < 12.6 || az() < (y - 20) / 34 || obra(x, y, z) < 1.2 || obra(x, y + 4, z) < 0.8 || !libre(x, y, z, 3.4)) continue; const h = altoDe(x, z, y); if (h != null) pinito(m, x, h - 0.2, z, mezcla(1.15, 0.75, tope((h - 12) / 34)) * mezcla(0.8, 1.15, az()), az); }
  void v; void ha; void CZ;
}

/** La altura de la roca en (x, z), buscándola desde un poco más arriba de `y`. */
function altoDe(x, z, y) { for (let q = y + 4; q > y - 6; q -= 0.12) if (monte(x, q, z) < 0) return q; return null; }
function agüita(G) {
  const q = cuaja(cuerpo, [-38, 8, -52, 86, 56, 34], 0.8), echa = [];
  { const m = new Modelo(); for (const [k, x, y, z, s, r] of VENTANAS) { m.m = k; m.caja(0.8, 1.02, 0.07, '#8fc4cf', { x, y, z }); echa.push([m.geometria(), [2, s, (Math.abs(r) * 7.13) % 1, 0]]); } }
  G.add(mallaCon(q, (x, y, z, nx, ny) => { if (obra(x, y, z) > 0.35) return [1, alturasDe(y), 9, 1]; let falta = 9; for (const t of TERRAZAS) { const d = t.piso(x) - y; if (d > -0.3 && d < falta) falta = d; } return [ny > 0.7 ? 1 : 0, alturasDe(y), falta, 0]; }, mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${PENASCO}`,
    color: `${CARA_VIVA}
    if (vDato.w > .5) {
      vec3 b = penasco(P, fn, vec3(.20,.17,.15), vec3(.46,.41,.35), vec3(.72,.66,.57)); b = mix(b, pasto, smoothstep(.44, .52, fn.y + (hn - .5)*.3 + (hf - .5)*.1)); diffuseColor.rgb = b*mix(1., .8, uNoche);
    } else if (vDato.x < 1.5) {
      // El muro: sillares claros, trabados y a nivel, con el filo encalado y musgo abajo.
      float an = atan(P.z + 4., P.x - 25.)*34., fi = floor(P.y/.95), u = an/1.9 + .5*mod(fi, 2.), a1 = azar1(vec2(floor(u), fi)), fx = fract(u), fy = fract(P.y/.95);
      vec3 b = mix(vec3(.50,.40,.27), vec3(.74,.63,.45), a1)*mix(.62, 1., smoothstep(.0, .06, fx)*smoothstep(1., .94, fx)*smoothstep(.0, .11, fy)*smoothstep(1., .90, fy)); b *= .86 + .24*ruido(P.xy*.4 + P.z*.3);
      b = mix(b, vec3(.93,.88,.76), smoothstep(1., .85, vDato.z)); b = mix(b, mix(vec3(.13,.26,.07), vec3(.28,.42,.12), hf), smoothstep(.60, .70, ruido(vec2(an*.30, P.y*.16)) + (hf - .5)*.12)*.8);
      b = mix(b, pasto, smoothstep(.55, .75, fn.y)); diffuseColor.rgb = b*mix(1., .75, uNoche);
    }`,
    brillo: `${LUNA} if (vDato.x > 1.5) { float on = smoothstep(vDato.z*.6, vDato.z*.6 + .3, uNoche)*step(vDato.y, uTu + 3.); outgoingLight = mix(outgoingLight*mix(1., .45, uNoche), vec3(1.,.62,.22)*1.25, on); }`,
  }), echa));
}
const nubesPropias = () => new T.Group();
