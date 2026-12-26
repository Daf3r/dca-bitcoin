// El volcán que rebosa (composición, en bloques): la laguna y sus pozas, el puente bajo las pozas, el portal del beneficio, los baños de la laguna y el mirador del borde.
const POZAS = SUYO.POZAS;
/** El agua, en una sola malla: 0, la cal del borde; 1, la superficie; 2, lo que cae. */
const AGUA_POZAS = { cabezaV: 'attribute float hueso; varying float vCae;', vertice: 'vCae = hueso;', cabeza: `varying float vCae; ${RUIDO}`, color: `
  if (vCae > 1.5) { float n = ruido(vec2(vMundo.x*3.1 + vMundo.z*1.7, vMundo.y*.5 + uTiempo*1.9)); diffuseColor.rgb = mix(vec3(.36,.84,.82), vec3(.92,1.,.98), smoothstep(.38, .62, n)); }
  else if (vCae > .5) { float n = ruido(vMundo.xz*vec2(.55, 1.5) + vec2(uTiempo*.16, uTiempo*.10)) + ruido(vMundo.xz*vec2(1.1, 3.1) - uTiempo*.16); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80,1.,.96), smoothstep(1.24, 1.5, n)*.5); }`,
  // De noche el agua guarda su color: es lo que se ve del volcán desde el pueblo.
  brillo: 'outgoingLight += diffuseColor.rgb*vec3(.55,1.,1.)*uNoche*step(.5, vCae)*.34;' };
const aguaDe = (p, z) => p.y - (z - p.z) * p.i;
const radioDe = (p, a) => 1 + (ruido(Math.cos(a) * 1.5 + p.s, Math.sin(a) * 1.5 + 5) - 0.5) * 0.24 + (ruido(Math.cos(a) * 4 + p.s, Math.sin(a) * 4 + 9) - 0.5) * 0.1;
const enPoza = (p, x, z) => { const u = (x - p.x) / p.rx, v = (z - p.z) / p.rz; return Math.hypot(u, v) / radioDe(p, Math.atan2(v, u)); };
const enBorde = (p, a, sale) => { const r = radioDe(p, a), nx = Math.cos(a) / p.rx, nz = Math.sin(a) / p.rz, n = Math.hypot(nx, nz); return [p.x + Math.cos(a) * p.rx * r + (nx / n) * sale, p.z + Math.sin(a) * p.rz * r + (nz / n) * sale]; };
function agüita(G, mr) {
  const m = new Modelo(), A = new T.Color('#0b98a6'), B = new T.Color('#45d6cb'), O = new T.Color('#c8fbee'), c = new T.Color(), tono = (q) => (q < 0.74 ? c.lerpColors(A, B, paso(0.1, 0.74, q)) : c.lerpColors(B, O, paso(0.74, 0.99, q))).getHex(), brumas = [];
  const CALIZA = ['#bfeee2', '#fff8ea', '#fffdf6', '#f6e8cf', '#ecd6b2', '#dcb98c', '#fdf2dc', '#f1dfbe', '#dcb98c', '#a98a68'];
  POZAS.forEach((p, k) => {
    const N = k ? 44 : 76, ondas = k ? 0.8 : 0.5;
    m.hueso = 0;
    m.pon(...manta(10, N, (i, j) => {
      const a = (i / N) * ARO, pl = (ruido(Math.cos(a) * 9 + p.s, Math.sin(a) * 9) - 0.5) * ondas, filo = 0.16 + ruido(i * 0.5 + p.s, 3) * 0.16, rep = 0.28 + ruido(Math.cos(a) * 3 + p.s, Math.sin(a) * 3 + 2) * 0.42, S = [-0.42, -0.16, 0.12, 0.34, 0.38 + pl * 0.25, 0.46 + pl * 0.4, 0.98 + pl * 0.5, 1.06 + pl * 0.6, 1.14 + pl * 0.8, 1.8 + pl][j], [x, z] = enBorde(p, a, S), [, bz] = enBorde(p, a, 0), w = aguaDe(p, bz), g = altura(x, z) - 0.25, alto = Math.max(0.3, w - g);
      const dy = [-0.3, filo, filo + 0.04, -0.05, -rep * alto * 0.5, -rep * alto, -rep * alto - 0.02, -rep * alto - 0.22, -mezcla(rep, 1, 0.72) * alto, -alto][j];
      return [x, Math.min(w + filo + 0.04, Math.max(g, w + dy)), z, (j === 4 || j === 5 || j > 7) && ruido(i * 0.9 + p.s, 1.7) > 0.58 ? CALIZA[Math.min(9, j + 1)] : CALIZA[j]];
    }));
    m.hueso = 1;
    m.pon(...manta(5, N, (i, j) => { const a = (i / N) * ARO, q = [0, 0.4, 0.74, 0.9, 1][j], r = radioDe(p, a) * q, x = p.x + Math.cos(a) * p.rx * r, z = p.z + Math.sin(a) * p.rz * r; return [x, aguaDe(p, z) + 0.02, z, tono(q)]; }));
    // Los hilos: salen por el borde de adelante, se pegan a la pared y corren hasta la poza de abajo.
    m.hueso = 2;
    const az = semilla(p.s), lado = k && k < 9 ? (p.x > 38 ? 1 : p.x < 17 ? -1 : 0) : 0, n = lado ? 3 : k ? 4 : 9; // las pozas de los lados escurren hacia el medio
    for (let h0 = 0; h0 < n; h0++) {
      const t = k ? mezcla(lado > 0 ? 0.6 : lado ? 0.14 : 0.24, lado > 0 ? 0.86 : lado ? 0.4 : 0.76, (h0 + 0.25 + az() * 0.5) / n) : mezcla(0.33, 0.67, (h0 + 0.25 + az() * 0.5) / n), w = k ? 0.18 + az() * 0.38 : 0.3 + az() * 0.6, a = t * Math.PI, [x0, z0] = enBorde(p, a, -0.6), [x1, z1] = enBorde(p, a, 0.5), d = [x1 - x0, z1 - z0], L = Math.hypot(...d), R = []; let x = x0, z = z0, h = aguaDe(p, z0) + 0.05, vx = d[0] / L, vz = d[1] / L, cae = false, cv = 0.02, pasos = 0;
      while (pasos++ < 70) {
        R.push([x, h, z, w * (cae ? 1.15 : 0.75) * (0.85 + ruido(pasos * 0.4, t * 20) * 0.35), vx, vz]);
        const en = POZAS.findIndex((o, i) => i > k && enPoza(o, x, z) < 0.93); if ((en >= 0 && h < aguaDe(POZAS[en], z) + 0.1) || (k < 9 && z > 33) || z > 45) break;
        const sale = enPoza(p, x, z), S = sale < 1 ? 0.2 : h - altura(x, z) > 0.4 ? 0.07 : 0.3; x += vx * S; z += vz * S; vz = mezcla(vz, 1, 0.05); vx *= 0.985;
        if (sale < 1.04) h = Math.max(h, aguaDe(p, z) + 0.05 + 0.24 * paso(0.9, 1, sale));
        else { cae = true; cv = Math.min(0.5, cv + 0.06); let piso = altura(x, z) + 0.1; for (let i = k + 1; i < POZAS.length; i++) if (enPoza(POZAS[i], x, z) < 1.05) piso = Math.max(piso, aguaDe(POZAS[i], z) + 0.05); if (h - cv <= piso) { h = piso; cv = 0.02; } else h -= cv; }
      }
      if (R.length < 5) continue;
      m.pon(...manta(3, R.length - 1, (i, j) => { const [rx, ry, rz, rw, ux, uz] = R[i], s = (j - 1) * rw; return [rx - uz * s, ry + (j === 1 ? 0.07 : -0.04), rz + ux * s, '#c9f4ee']; }));
      const u = R.at(-1); brumas.push([u[0], u[1] + 0.15, u[2] + 0.2, 0.7 + w * 1.3]);
    }
  });
  m.hueso = 0;
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide }, AGUA_POZAS)); o.receiveShadow = true; G.add(o, bruma(brumas));
  // La que alimenta la laguna: nace en la pared del fondo, a la derecha, y pasa por debajo del camino.
  G.add(new T.Mesh(cortina([40.4, 43, -15.2], [38.9, 32.4, -11.8], 0.8, 1.5, 0.8), mr), new T.Mesh(cortina([37.6, 31.8, -8.4], [36.9, 29.9, -7.4], 1.2, 1.7, 0.5), mr));
}
/** Un puente de arcos bajos, de cal y piedra: el agua de las pozas le pasa por debajo. */
function puenteDeArcos(m, tr) {
  const L = largoDe(tr), n = 5, N = 40, az = semilla(5);
  for (const l of [-1.5, 1.5]) for (let i = 0; i < N; i++) { const [x, y, z] = enTramo(tr, (i + 0.5) / N, l), q = camino[Math.round(mezcla(tr[0], tr[1], i / N))], f = (((i + 0.5) / N) * n) % 1, s = Math.abs(f - 0.5) * 2, alto = Math.max(0.5, 3.4 - 2.7 * Math.sqrt(Math.max(0, 1 - (s / 0.82) ** 2))); m.caja(L / N + 0.04, alto, 0.4, az() < 0.4 ? '#f3e2c2' : '#e6cfa8', { x, y: y + 0.75 - alto / 2, z, ry: Math.atan2(q.t.x, q.t.z) + Math.PI / 2 }); }
  for (let i = 0; i < 22; i++) { const [x, y, z] = enTramo(tr, (i + 0.5) / 22), q = camino[Math.round(mezcla(tr[0], tr[1], i / 22))]; m.caja(L / 22 + 0.02, 0.4, 3, '#d9b98f', { x, y: y - 0.22, z, ry: Math.atan2(q.t.x, q.t.z) + Math.PI / 2 }); }
}
function llegada(m, v, ha, b, o) {
  // 10M: el mirador del borde. Cuatro columnas de cal, su tejadito y una banca que mira al valle.
  const y = altura(o.x, o.z);
  m.en({ x: o.x + 5.4, y: y - 0.6, z: o.z + 0.4, s: 0.92 }, () => { m.cil(2.5, 2.7, 0.4, '#e6cfa8', { y: 0.1, n: 12 }); for (const x of [-1.5, 1.5]) for (const z of [-1.2, 1.2]) m.cil(0.16, 0.2, 2.8, CAL, { x, y: 1.7, z, n: 9 }).bloque(0.5, 0.4, 0.5, ZOCALO, { x, y: 0.45, z, r: 0.04 }); m.bloque(2.4, 0.18, 0.7, MADERA, { y: 0.85, z: -0.8, r: 0.05 }); m.en({ y: 3.1 }, () => techito(m, 4.2, 3.6, 1.6, { semi: 4 })); });
  ha.push([o.x + 5.4, y + 1.6, o.z + 1.4, 3.4]); b.push([o.x - 3.4, y - 0.2, o.z + 0.2, 9.6, 1.35, '#ffb43c']);
}
function propio(m, v, ha, b) {
  // 100k: el portal del beneficio, con el café tendido al sol.
  const c = rellanos.cabana; corredor(m, v, { x: c.x - 0.4, y: c.y, z: c.z - 1.6, ry: 0.12, s: 1.1 }); { const q = rellanos.patio; patioDeSecado(m, q.x, q.y + 0.34, q.z, 11, 4.6, 0.14); }
  b.push([c.x + 7.4, c.y, c.z - 2.4, 8, 1.25, '#ff9a2e']); ha.push([c.x - 0.6, c.y + 1.8, c.z + 1, 5]);
  // 1M: los baños de la laguna: la caseta, su muelle y dos botes.
  const t = rellanos.torre; m.en({ x: t.x + 0.8, y: t.y, z: t.z - 0.4, s: 1.1 }, () => { m.bloque(3.4, 2.8, 2.6, CAL, { y: 1.4, r: 0.06 }).bloque(3.5, 0.5, 2.7, '#1f8f93', { y: 0.25, r: 0.04 }).bloque(1.1, 1.9, 0.12, MADERA, { x: -0.7, y: 1.1, z: 1.32, r: 0.05 }); m.en({ y: 2.85 }, () => techito(m, 4.4, 3.8, 1.7, { semi: 6 })); }); v.bloque(0.8, 0.8, 0.08, '#4c7f8a', { x: t.x + 1.7, y: t.y + 1.9, z: t.z + 1.1, r: 0.03 });
  b.push([t.x + 4.2, t.y - 0.6, t.z - 0.4, 10.4, 1.25, '#ff9a2e']); ha.push([t.x + 0.8, t.y + 1.8, t.z + 1.4, 4]);
  { const p = POZAS[0]; for (let i = 0; i < 6; i++) { const x = 40.4 - i * 0.85, z = 2.6; m.bloque(0.75, 0.16, 1.7, '#c08a54', { x, y: aguaDe(p, z) + 0.7, z, r: 0.04 }); if (i % 2) for (const s of [-0.7, 0.7]) m.cil(0.1, 0.1, 1.6, MADERA, { x, y: aguaDe(p, z), z: z + s, n: 6 }); }
    for (const [x, z, ry, k] of [[33.4, 3.4, 0.3, '#e2735a'], [21, 1.4, -0.4, '#f2b544']]) m.en({ x, y: aguaDe(p, z) + 0.1, z, ry, s: 1.25 }, () => m.pon(new T.SphereGeometry(1, 14, 7, 0, ARO, Math.PI / 2, Math.PI / 2).scale(1.5, 0.62, 0.62), k, { y: 0.5 }).pon(new T.RingGeometry(0.8, 1, 18).rotateX(-Math.PI / 2).scale(1.5, 1, 0.62), '#fff1d6', { y: 0.52 }).bloque(0.3, 0.1, 1, MADERA, { y: 0.4, r: 0.03 })); }
  asiento(m, rellanos.osos, { arriba: '#7fae50', tapa: ['#9c6a4e', '#8a5a44'], canto: ['#a87458', '#8f5d48', '#b98566'], pie: ['#7a4c3c', '#93624c', '#6a4034'], ancho: [5.3, 5.2] });
  puenteDeArcos(m, tramosDe('puente')[0]);
}
const nubesPropias = () => algodon([[-34, 20, -34, 4], [-28, 21.5, -38, 5], [92, 19, -34, 6]]);
