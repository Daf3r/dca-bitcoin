// La barquilla: en este mapa, el teleférico es un par de globos amarrados. Mientras uno sube al islote de los amigos, el otro baja; los dos corren por su cabo guía. Se cose al final de teleferico.js.
const GAJOS = (P, n, tonos) => { const g = new T.LatheGeometry(P.map(([r, y]) => new T.Vector2(r, y)), n).toNonIndexed(), p = g.attributes.position, c = new T.Color(), f = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += p.getX(i + k); z += p.getZ(i + k); } c.set(tonos[Math.floor(((Math.atan2(z, x) + Math.PI) / (2 * Math.PI)) * 8 * 0.9999) % tonos.length]); for (let k = 0; k < 3; k++) c.toArray(f, (i + k) * 3); } g.computeVertexNormals(); return [g, f]; };
/** El agarre del borde: las patitas encima del aro, por delante. `h`: a qué alto le queda el aro, en las medidas del oso. */
const AL_BORDE = (h) => ({ en: [15, h, 30], dedos: [-0.12, -0.28, 1], palma: [0, -1, -0.25], polo: [38, 28, 2] });
/** Un oso quieto y de una pieza, como `estatua`, pero con el gesto puesto: la piel y su contorno, en sus medidas de siempre. */
function posado(quien, gesto, ...prendas) {
  const o = oso(quien, { alto: 100 }), v = new T.Vector3(), pieles = [], lineas = [], [PIEL] = pielYLinea();
  for (const p of prendas) o.viste(...p);
  o.anima(0.4, gesto); o.obj.updateMatrixWorld(true);
  o.obj.traverse((h) => {
    if (!h.isSkinnedMesh || !h.visible) return;
    const g = h.geometry.clone(), p = g.attributes.position, n = g.attributes.normal, N = new T.Matrix4(), si = h.geometry.attributes.skinIndex, sw = h.geometry.attributes.skinWeight, q = new T.Vector3(); h.skeleton.update();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(h.geometry.attributes.position, i); h.applyBoneTransform(i, v); p.setXYZ(i, v.x, v.y, v.z);
      if (!n) continue; q.set(0, 0, 0); for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w) q.addScaledVector(v.fromBufferAttribute(h.geometry.attributes.normal, i).transformDirection(N.multiplyMatrices(h.skeleton.bones[si.getComponent(i, k)].matrixWorld, h.skeleton.boneInverses[si.getComponent(i, k)])), w); }
      q.normalize(); n.setXYZ(i, q.x, q.y, q.z);
    }
    for (const k of ['skinIndex', 'skinWeight']) g.deleteAttribute(k);
    (h.material === PIEL ? pieles : lineas).push(g);
  });
  return [mergeGeometries(pieles), mergeGeometries(lineas)];
}
/** Quienes van en la canasta, de pie y asomados: [x, z, alto, giro, quién, cuánto suben del piso, sus prendas]. Los de delante, con las dos patitas en el borde. */
function pasajeros(l) {
  const K = 0.018, P = [], C = [], [PIEL, LINEA] = pielYLinea();
  for (const [x, z, alto, ry, quien, alza, prendas = []] of l) {
    const u = alto / 100, borde = (CABINA.y1 + 0.13 - CABINA.y0 - 0.13 - alza) / u + 3.4, delante = z > 0, M = new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(u / K, u / K, u / K)).setPosition(x / K, (CABINA.y0 + 0.13 + alza) / K, z / K);
    const t = { capas: [[AL_BORDE(borde), 1]] }, [p, c] = posado(quien, delante ? { manos: [t, t] } : { saluda: 1, brazo: 1 }, ...prendas);
    // Los pies se encogen hacia adentro: el mimbre es más angosto abajo, y asomaban por fuera.
    for (const g of [p, c]) { g.applyMatrix4(M); const q = g.attributes.position; for (let i = 0; i < q.count; i++) { const a = q.getX(i), b = q.getZ(i), y = q.getY(i) * K, r = Math.hypot(a, b) * K, R = 1.16 + 0.26 * ((y - CABINA.y0) / (CABINA.y1 - CABINA.y0)) - 0.12; if (y < CABINA.y1 - 0.12 && r > R) q.setXYZ(i, (a * R) / r, q.getY(i), (b * R) / r); } }
    P.push(p); C.push(c);
  }
  return [new T.Mesh(mergeGeometries(P), PIEL), new T.Mesh(mergeGeometries(C), LINEA)].map((o) => { o.scale.setScalar(K); return o; });
}
/** Los tres del globo rojo, y dónde va quien viaja en el otro. */
const TRES = [[-0.62, 0.72, 1.42, -0.16, 'chiquitin', 0.4, [['bufanda', '#d9382f', CREMA]]], [0.62, 0.74, 1.36, 0.16, 'chiquitin', 0.44, [['bufanda', '#2f8f5b', CREMA]]], [0, -0.42, 1.6, 0, 'chiquitin', 0.62, [['bufanda', '#f0a23a', CREMA]]]];
const VIAJA = (quien) => [[-0.6, 0.66, TALLA, -0.12, quien, 0.32]];
/** El origen es por donde corría el cable de la cabina: arriba va el globo; abajo, la canasta, con el piso a la misma altura que el de la cabina, y más abajo la roldana. */
function barquilla(tonos, borde, quienes, alza) {
  const G = cabina('#c98f56', '#7a4a32', [], false, alza), m = new Modelo(), v = new Modelo(), { y0, y1 } = CABINA, MIM = '#c98f56', ORO = '#ffce5a', CABO = '#e9c98b';
  // La canasta de mimbre, con sus aros, su borde gordo y los saquitos de lastre.
  m.cil(1.16, 1.42, y1 - y0, ['#a86a3e', '#dcab6c'], { y: (y0 + y1) / 2, n: 16 }).pon(new T.TorusGeometry(1.44, 0.13, 6, 20).rotateX(Math.PI / 2), '#7a4a32', { y: y1 }).cil(1.26, 1.26, 0.14, '#7a4a32', { y: y0, n: 16 });
  for (const t of [0.34, 0.66]) m.pon(new T.TorusGeometry(mezcla(1.18, 1.43, t), 0.05, 4, 18).rotateX(Math.PI / 2), MIM, { y: mezcla(y0, y1, t) });
  m.pon(new T.TorusGeometry(1.36, 0.1, 4, 18).rotateX(Math.PI / 2), borde, { y: mezcla(y0, y1, 0.86) });
  for (let i = 0; i < 6; i++) { const a = 0.5 + (i * Math.PI) / 3; m.esfera(0.2, '#e6d0a6', { x: Math.cos(a) * 1.5, y: y1 - 0.42, z: Math.sin(a) * 1.5, sy: 1.35, n: 7 }); }
  // El globo, de gajos; su falda, el quemador y los ocho cabos.
  const [g, c] = GAJOS([[0.62, 1.15], [1.3, 2.1], [1.95, 3.2], [2.26, 4.3], [2.2, 5.2], [1.75, 6.15], [0.95, 6.8], [0, 7]], 16, tonos); m.pon(g, c); m.pon(new T.TorusGeometry(0.64, 0.09, 5, 14).rotateX(Math.PI / 2), borde, { y: 1.12 }).cil(0.3, 0.12, 0.3, borde, { y: 7.05, n: 10 }).esfera(0.16, ORO, { y: 7.3, n: 8 });
  // Los cabos van a los lados y atrás: ninguno pasa por delante de una cara.
  for (const a of [0.35, Math.PI - 0.35, Math.PI + 1.05, -1.05]) m.tubo([[Math.cos(a) * 1.4, y1, Math.sin(a) * 1.4], [Math.cos(a) * 0.62, 1.15, Math.sin(a) * 0.62]], 0.045, CABO, { n: 4, tramos: 1, tapas: false });
  // La roldana que corre por el cabo guía, debajo del piso: por arriba, el cabo cruzaba la cara de quien viaja.
  m.pon(new T.TorusGeometry(0.2, 0.07, 6, 12).rotateY(Math.PI / 2), ORO, { y: ROLDANA }).pon(new T.TorusGeometry(0.86, 0.05, 4, 14).rotateX(Math.PI / 2), '#7a4a32', { y: 0.1 }); for (const l of [-1, 1]) m.tubo([[l * 0.8, y0 - 0.04, 0], [l * 0.1, ROLDANA + 0.12, 0]], 0.05, '#7a4a32', { n: 4, tramos: 1, tapas: false });
  v.cil(0.2, 0.34, 0.4, '#fff3d0', { y: 1, n: 8 });
  for (const [o, q] of [[G.children[0], m], [G.children[1], v]]) { o.geometry.dispose(); o.geometry = q.geometria(); }
  // De noche el globo se enciende por dentro, más por abajo.
  G.children[0].material = mate({}, { cabezaV: 'varying float vGlobo;', vertice: 'vGlobo = step(1.1, position.y)*mix(1., .35, smoothstep(1.5, 6.5, position.y));', cabeza: 'varying float vGlobo;', brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.1,.74,.44)*uNoche*vGlobo;' });
  if (quienes.length) G.add(...pasajeros(quienes));
  G.children[0].castShadow = false; // su sombra le caía en la cara a uno de los tres amigos
  return G;
}
/** Por dónde va el cabo guía: por debajo de las canastas, de la orilla de un andén a la del otro. */
const ROLDANA = CABINA.y0 - 0.34, cabo = (l) => { const u0 = 3.62 / LARGO, u1 = 1 - u0, p = (u, y) => { const q = cable(u, l); return [q.x, y ?? q.y + ROLDANA, q.z]; }; return [p(u0, PISO_A - 0.2), ...Array.from({ length: 57 }, (_, i) => p(mezcla(u0 + 2.2 / LARGO, u1 - 2.2 / LARGO, i / 56))), p(u1, PISO_B - 0.2)]; };
/** Un andén de globos: sin techo, para que quepan. Piso de tablas, dos postes de amarre con su banderín (hacia donde sopla el viento, esté como esté el andén: `giro`), el torno de los cabos y un farol de barco. */
function andenDeGlobos(m, v, giro, suelo, piedra) {
  const W = 6.4, z0 = -3.5, z1 = 2.7, zm = (z0 + z1) / 2, L = z1 - z0, ROBLE = '#7a4a32';
  if (piedra) for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [z0 + 0.3, zm, z1 - 0.3]) { const y = suelo(x, z) - 0.5; m.cil(0.24, 0.24, -y, ROBLE, { x, y: y / 2, z, n: 7 }); }
  m.bloque(W + 0.3, 0.24, L + 0.3, ROBLE, { y: -0.14, z: zm, r: 0.05 }); for (let i = 0; i < 12; i++) m.bloque(W + 0.1, 0.08, L / 12 - 0.04, i % 2 ? '#d8b083' : '#c79a6a', { y: 0.02, z: z0 + (i + 0.5) * (L / 12), r: 0.02 });
  for (const s of [-1, 1]) { for (let i = 0; i <= 5; i++) m.cil(0.09, 0.09, 1, '#fff1da', { x: s * (W / 2 - 0.1), y: 0.5, z: mezcla(z0 + 0.1, z1 - 0.1, i / 5), n: 6 }); m.bloque(0.1, 0.1, L - 0.2, '#e9c98b', { x: s * (W / 2 - 0.1), y: 0.98, z: zm, r: 0.03 }); }
  // Los palos de los banderines, el torno entre los dos y, en la orilla, las argollas donde terminan los cabos guía.
  for (const s of [-1, 1]) m.pon(new T.TorusGeometry(0.2, 0.075, 5, 12), '#ffce5a', { x: s * LADO, y: -0.2, z: z0 - 0.2 });
  for (const s of [-1, 1]) { m.cil(0.26, 0.17, CAE + 0.9, [ROBLE, '#a86a44'], { x: s * LADO, y: (CAE + 0.9) / 2, z: 1.1, n: 8 }).esfera(0.24, '#ffce5a', { x: s * LADO, y: CAE + 1, z: 1.1, n: 8 }); m.placa(new T.Shape([[0, 0], [1.5, -0.36], [0, -0.72]].map(([a, b]) => new T.Vector2(a, b))), 0.04, s > 0 ? '#3fa9a5' : '#e2735a', { x: s * LADO + 0.12 * Math.cos(giro), y: CAE + 0.84, z: 1.1 + 0.12 * Math.sin(giro), ry: -giro }); }
  m.cil(0.42, 0.42, 2.1, '#e9c98b', { y: 0.95, z: 1.1, rz: Math.PI / 2, n: 12 }); for (const s of [-1, 1]) m.cil(0.66, 0.66, 0.14, ROBLE, { x: s * 1.08, y: 0.95, z: 1.1, rz: Math.PI / 2, n: 12 });
  const f = [W / 2 - 0.1, 2.5, z1 - 0.1]; m.cil(0.09, 0.09, 2.2, ROBLE, { x: f[0], y: 1.1, z: f[2], n: 6 }).cil(0.34, 0.06, 0.26, '#a86a44', { x: f[0], y: 2.86, z: f[2], n: 8 }).cil(0.26, 0.26, 0.1, '#a86a44', { x: f[0], y: 2.2, z: f[2], n: 8 }); v.cil(0.2, 0.24, 0.46, '#fff3d0', { x: f[0], y: 2.5, z: f[2], n: 8 });
  return f;
}
