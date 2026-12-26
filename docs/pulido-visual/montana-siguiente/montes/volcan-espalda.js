// ── La espalda del volcán (se cose en vegetacion.js): el farallón en columnas de seis lados, el café que da la vuelta, la caleta de arena negra y los islotes ──
/** Desde dónde se mira de frente: la portada (monitor y teléfono), la plaza, «Tú», y la vuelta hasta donde se enseña la espalda, de cerca y de lejos. */
const DE_FRENTE = [[0.6, 25, 220], [-101, 46, 200], [-37, 15, 141], [47.5, 35, 45], [104, 47, 176], [27, 52, 145], [93, 52, 130], [68, 30, 80], [-34, 52, 132], [-12, 30, 82]];
/** Si lo que hay en ese punto asoma por encima del cerro desde alguno de esos sitios. */
const asoma = (x, y, z) => DE_FRENTE.some(([a, b, d]) => { const l = Math.hypot(a - x, d - z); for (let s = 2.5; s < l; s += 1.5) { const u = s / l, h = y + (b - y) * u; if (h > 62) return true; if (altura(x + (a - x) * u, z + (d - z) * u) > h) return false; } return true; });
/** Lo de atrás va en dos grupos: lo que asoma por el filo del cerro se dibuja siempre, y lo que el cerro tapa, solo cuando la cámara pasó para ese lado. Así no pesa de frente, y al dar la vuelta nada sale de golpe. */
function laEspalda() {
  const az = semilla(733), G = new T.LOD(), C0 = [27, -4], col = [], cafe = [], filo = [], sombra = [];
  G.update = (cam) => { const e = cam.matrixWorld.elements, x = e[12] - 27, z = e[14], ve = z < 34 || e[13] > 110 || x > 0.5 * (z + 5) || x < (z < 190 ? -0.45 : -0.7) * (z + 5); for (const o of G.children) o.visible = ve || o.userData.siempre === true; };
  // ── Las columnas. Van donde la falda se corta de golpe; cada una sube hasta el nivel del prado de arriba, o se quedó quebrada a media altura. ──
  const TB = ['#4d4650', '#5a525c', '#433d47', '#665d67', '#544b55'], R = 0.94, DX = R * 1.74, DZ = R * 1.52;
  for (let j = 0; j < 62; j++) for (let i = 0; i < 90; i++) {
    const x = -40 + (i + (j % 2) * 0.5) * DX, z = -14 - j * DZ, h = altura(x, z), a = az(), b = az(), t = az(); if (h < -2.6 || h > 23 || z < -72 || hypotE(x + 30.5, z + 36.9) < 11 || (x < -18 && z > -34 && h < 6)) continue;
    const l = hypotE(x - C0[0], z - C0[1]), nx = (x - C0[0]) / l, nz = (z - C0[1]) / l, sube = altura(x - nx * 2.6, z - nz * 2.6), cae = altura(x + nx * 2.4, z + nz * 2.4); if (sube - cae < 5.2 || SUYO.enColada(x, z) < 1.02) continue;
    // Se quiebran por tramos: un trecho entero, el de al lado en gradas.
    const q = fbm(x * 0.11 + 4, z * 0.11, 2), rota = paso(0.5, 0.62, q) * (0.35 + 0.5 * a), alto = mezcla(min2(sube + 0.25 - b * 1.1, 22), max2(h, 0.4) + 0.8, rota); col.push([x, max2(-4, min2(h, cae) - 6), z, alto, TB[Math.floor(t * 5)]]);
  }
  // Los islotes: racimos sueltos que el agua dejó en pie frente a la caleta.
  for (const [cx, cz, n, alto] of [[-17.5, -64.5, 2.3, 5.2], [-22.6, -58.6, 1.5, 3], [52.6, -66.4, 2.2, 4.2], [58.4, -61.6, 1.4, 2.2]]) for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const u = (i + (Math.abs(j) % 2) * 0.5) * DX, w = j * DZ, d = hypotE(u, w) / DX; if (d > n) continue; col.push([cx + u, -4, cz + w, alto * (1 - (d / n) ** 2 * 0.72) + az() * 0.8, TB[(i + j * 2 + 12) % 5]]); }
  const g = new T.CylinderGeometry(R * 0.985, R, 1, 6, 1).toNonIndexed(), p = g.attributes.position, tono = new Float32Array(p.count * 3); let N = 0; const P = [], K = [];
  for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3; if (y < -0.49) continue; const v = y > 0.49 ? 1.75 : 0.86 + 0.2 * ((Math.floor(i / 6) % 6) % 2); for (let k = 0; k < 3; k++) { P.push(p.getX(i + k), p.getY(i + k) + 0.5, p.getZ(i + k)); K.push(v, v, y > 0.49 ? v * 0.98 : v); N++; } } void tono;
  const gc = new T.BufferGeometry(); gc.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gc.setAttribute('color', new T.Float32BufferAttribute(K, 3)); gc.computeVertexNormals();
  const columnas = (l) => { const im = new T.InstancedMesh(gc, mate(), l.length), M = new T.Matrix4(), CC = new T.Color(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    l.forEach(([x, y, z, y1, c], i) => { im.setMatrixAt(i, M.makeRotationY(0.26 * 2).scale({ x: 1, y: max2(0.3, y1 - y), z: 1 }).setPosition(x, y, z)); im.setColorAt(i, CC.set(c)); }); return im; };
  const delBorde = col.map(([x, , z, y1]) => asoma(x, y1 - 0.6, z)), im = columnas(col.filter((_, i) => !delBorde[i])), borde = columnas(col.filter((_, i) => delBorde[i]));
  // ── El café de atrás: en hileras por las terrazas, con sus árboles de sombra. ──
  const V1 = ['#2f7d45', '#3b8a48', '#2a7142', '#4a9650', '#5fa550'], ya = new Map(), k = (x, z) => Math.floor(x / 1.7) * 4096 + Math.floor(z / 1.7), hay = (x, z) => { for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const [a, b] of ya.get(k(x + u * 1.7, z + w * 1.7)) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < 2.7) return true; return false; };
  for (let i = 0; i < 40000 && cafe.length + filo.length < 620; i++) { const x = mezcla(-26, 98, az()), z = mezcla(-58, -21, az()), f = SUYO.faseDeAtras(x, z); if (f < 0.2 || f > 0.42 || SUYO.terrazas(x, z) < 0.5 || hay(x, z) || lejosDelCamino(x, z) < 2) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); const y = altura(x, z) - 0.1, mata = [x, y, z, 0.85 + az() * 0.5, V1[Math.floor(az() * 5)]]; (asoma(x, y + 0.6 * mata[3], z) ? filo : cafe).push(mata); }
  for (let i = 0; i < 6000 && sombra.length < 34; i++) { const x = mezcla(-26, 98, az()), z = mezcla(-58, -20, az()), y = altura(x, z), en = SUYO.terrazas(x, z), s = 1.2 + az() * 0.9; if (y < 15.5 || y > 36 || SUYO.enColada(x, z) < 1.35 || (en > 0.5 && az() < 0.72) || pendiente(x, z) > 1.1 || lejosDelCamino(x, z) < 4 || sombra.some(([a, , b, r]) => hypotE(a - x, b - z) < (r + s) * 1.15)) continue; sombra.push([x, y - 0.1, z, s, az() < 0.1 ? '#ff9fca' : ['#6fae4a', '#86bd52', '#5fa24a', '#a4c95a'][Math.floor(az() * 4)]]); }
  const mt = new T.SphereGeometry(0.74, 6, 3, 0, 6.2832, 0, 2), mp = mt.attributes.position; for (let i = 0; i < mp.count; i++) { const e = 0.86 + 0.28 * ruido(mp.getX(i) * 3 + 4, mp.getZ(i) * 3 + mp.getY(i)); mp.setXYZ(i, mp.getX(i) * e, mp.getY(i) * e * 0.86 + 0.34, mp.getZ(i) * e); } const cafeto = new Modelo(); cafeto.pon(mt, ['#93a493', '#ffffff']);
  // ── La caleta: un cayuco subido a la arena, con sus remos, y las piedras que rodaron. ──
  const m = new Modelo(), yB = altura(1.6, -57) + 0.42;
  m.en({ x: 1.6, y: yB, z: -57, ry: 1.12, rz: 0.1, rx: 0.05, s: 1.6 }, () => {
    const casco = new T.SphereGeometry(1, 16, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2), q = casco.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i), e = Math.abs(u) ** 3; q.setXYZ(i, u * 2.7, q.getY(i) * 0.62 * (1 - e * 0.35) + e * 0.42, q.getZ(i) * 0.78); } casco.computeVertexNormals();
    m.pon(casco, (_x, y) => (y > yB - 0.12 ? '#f3e6cc' : '#d2492f')); const den = casco.clone(); den.scale(0.94, 0.9, 0.9); den.index.array.reverse(); den.computeVertexNormals(); m.pon(den, '#b97d43', { y: 0.03 });
    for (const x of [-1, 0.2, 1.3]) m.bloque(0.34, 0.07, 1.36 - Math.abs(x) * 0.16, '#d9a566', { x, y: -0.12, r: 0.02 });
    for (const s of [-1, 1]) m.tubo([[-1.7, -0.02, 0.2 * s], [1.5, 0.1, 0.44 * s]], 0.045, '#e0b67c', { n: 5, tramos: 2 }).bloque(0.62, 0.05, 0.24, '#f3e6cc', { x: 1.7, y: 0.11, z: 0.46 * s, r: 0.02 });
  });
  for (const [x, z, s] of [[-7.4, -54.4, 1.1], [-5.6, -55.6, 0.6], [9.6, -55, 0.9], [11, -57.6, 1.3], [-10.2, -59.5, 0.8], [5.8, -61.5, 0.5]]) m.pon(roca((s * 10) | 0), TB[(s * 7 | 0) % 5], { x, y: altura(x, z) + 0.1 * s, z, s, ry: x });
  // El farol de quien vino a pescar: colgado de una vara, junto al cayuco. De noche alumbra la arena y el pie de las columnas.
  const fx = 4.9, fz = -57.4, fy = altura(fx, fz); m.tubo([[fx, fy - 0.3, fz], [fx + 0.1, fy + 2.5, fz], [fx - 0.15, fy + 2.9, fz], [fx - 0.6, fy + 2.84, fz]], 0.06, '#8a6a52', { n: 5, tramos: 8 }).cil(0.2, 0.24, 0.07, '#3b3440', { x: fx - 0.6, y: fy + 2.1, z: fz, n: 6 }).cil(0.05, 0.24, 0.16, '#3b3440', { x: fx - 0.6, y: fy + 2.66, z: fz, n: 6 });
  const vela = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.44, 6).translate(fx - 0.6, fy + 2.36, fz), brillo({ dia: '#fff1d0' })), charco = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uFaroles: U.uFaroles }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz*2.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec2 vP; uniform float uFaroles; void main(){ float r = max(1. - length(vP), 0.); gl_FragColor = vec4(vec3(1.,.55,.20)*r*r*.34*uFaroles, 1.); }' }));
  charco.scale.set(11, 1, 9); charco.position.set(fx - 0.6, fy + 0.3, fz); const luces = halos([[fx - 0.6, fy + 2.36, fz, 3.4]], '#ff9a3c', 0.5);
  const cosas = new T.Mesh(m.geometria(), mate()); cosas.castShadow = cosas.receiveShadow = true;
  const mata = cafeto.geometria(), hoja = hojasMate({ seco: 0.4 }), arbol = redondo(3), copa = hojasMate({ seco: 0.34 }), deBorde = sombra.map(([x, y, z, s]) => asoma(x, y + 2.6 * s, z)), delFilo = [borde, siembra(mata, hoja, filo, { ladeo: 0.4, sombra: false }), siembra(arbol, copa, sombra.filter((_, i) => deBorde[i]))]; borde.castShadow = false; for (const o of delFilo) o.userData.siempre = true; // de frente su sombra cae para el otro lado: no se dibuja
  G.add(im, siembra(mata, hoja, cafe, { ladeo: 0.4 }), siembra(arbol, copa, sombra.filter((_, i) => !deBorde[i])), ...delFilo, cosas, vela, charco, luces); G.userData.cuenta = [im.count, borde.count, cafe.length, filo.length, sombra.length];
  return G;
}
const hypotE = Math.hypot, min2 = Math.min, max2 = Math.max;
