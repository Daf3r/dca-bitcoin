// ── El mundo remendado en fiestas (borrador; se cose en navidad.js). En cada fiesta cambia el hilo: todas las costuras, el camino y los hilos de las islas toman otra luz, y no suma ni un dibujo. ──
// Además la figura grande se viste: lo que cuelga de su cadena, un ribete nuevo en la capucha y una cinta en cada aguja. Sale de la fecha, dura el día entero, y se suelta al terminar.
/*TRAIDO*/
const { AGUJAS, CUELGA, alMundo } = SUYO, ARO = Math.PI * 2;
/** Dos colores que se turnan por el hilo, el de más arriba, y cuánto corre por segundo. */
const HILOS = {
  navidad: [[1, 0.66, 0.2], [1, 0.16, 0.13], 0], santa: [[0.62, 0.36, 1], [0.86, 0.76, 1], 0], pascua: [[1, 0.93, 0.68], [1, 0.70, 0.82], 0], agosto: [[0.22, 0.88, 0.94], [1, 0.40, 0.66], 0.10],
  patria: [[0.20, 0.46, 1], [0.92, 0.96, 1], 0], difuntos: [[1, 0.50, 0.08], [0.74, 0.36, 1], 0], meta: [[1, 0.76, 0.22], [1, 0.93, 0.62], 0.16],
};
/** Por debajo de la cadena, de lado a lado: [x, y, z] parejos. La cadena cuelga, y lo de abajo la sigue. */
const deLaCadena = (n, baja = 0.75) => Array.from({ length: n }, (_, i) => { const q = ((i + 0.5) / n) * (CUELGA.length - 1), k = Math.min(CUELGA.length - 2, Math.floor(q)), f = q - k; return [mezcla(CUELGA[k][0], CUELGA[k + 1][0], f), mezcla(CUELGA[k][2], CUELGA[k + 1][2], f) - baja, CUELGA[k][1] + 0.3]; });
/** La fila de paños que cuelga de la cadena: `n`, sus telas. */
const colgaduras = (m, telas, n = 7, tres = false) => deLaCadena(n).forEach(([x, y, z], i) => pano(m, [x, y, z, 0, 1.95, 3.1], telas[i % telas.length], tres));
/** El ribete de la capucha, de cabo a cabo; `f(x, y, z, i)`, cada tantos metros. */
const porElRibete = (cada, f) => { const R = ANCLAS.ribete; let s = 0, i = 0; for (let k = 1; k < R.length; k++) { s += Math.hypot(R[k][0] - R[k - 1][0], R[k][1] - R[k - 1][1], R[k][2] - R[k - 1][2]); if (s >= cada) { s = 0; f(...R[k], i++); } } };
/** El ribete de peluche: bolas grandes y chicas, una pegada a la otra. */
const peluche = (m, c, r = 0.95) => { const az = semilla(12); porElRibete(0.86, (x, y, z, i) => { const k = r * (0.86 + az() * 0.3); m.pon(new T.IcosahedronGeometry(k, 1), i % 3 ? c[0] : c[1], { x: x + (az() - 0.5) * 0.2, y, z: z + 0.25, rx: az() * 6 }); }); };
/** En cada puntada de cuerda que mira al frente, algo. */
const enPuntadas = (f, cual = () => true) => { let i = 0; for (const [x, y, z, a, b, c] of ANCLAS.puntadas) if (cual(x, y, z, a, b, c)) f(x + a * 0.34, y + b * 0.34, z + c * 0.34, i++); };
/** Una cinta al viento en la punta de cada aguja. La del frente de 1M, no: ahí está su bandera. */
const cintas = (m, L, largo2 = 5) => AGUJAS.slice(0, 5).forEach(([x, z, , , p], i) => { cinta(m, x, p - 0.3, z + 0.3, L[i % L.length], largo2 * (i === 2 || i === 3 ? 1.2 : 1), 0.42); });
/** Las dos orillas del camino, por dentro del muro: cada `cada` metros, hasta la cumbre. */
const orillas = (cada, f, hasta = 60) => { let s = cada * 0.4, ant = null, i = 0; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (s < cada || q.p.y > hasta || SUYO.ocultos?.some?.(([a, b]) => q.s > a && q.s < b)) continue; s = 0; const l = i % 2 ? 1 : -1; f(q.p.x + q.w.x * 1.12 * l, q.p.y + 0.12, q.p.z + q.w.z * 1.12 * l, i++, q); } };
/** El velo de Jueves y Viernes Santo: una tela morada que cae de la frente y tapa la cara. */
function velo(m) {
  const nu = 34, nv = 26, W = [], I = [], alto = (j) => 6.35 - (j / nv) * 17, arco = (v) => (v > -2 ? 7 * tope(1 - ((v + 2) / 9) ** 1.7) ** 0.72 : 7 - 0.03 * (v + 2) ** 2) + 0.05, U = (i, j) => (i / nu - 0.5) * 2 * arco(alto(j));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { let w = 3; for (const a of [-1, 0, 1]) for (const b of [-0.9, 0, 0.9]) w = Math.max(w, ANCLAS.enMascara(tope(U(i, j) + a, -6.2, 6.2), tope(alto(j) + b, -8.6, 6.4))); W.push(w); }
  const en = (i, j) => { let s = 0, n = 0; for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x > nu || y > nv) continue; s += W[y * (nu + 1) + x]; n++; } return s / n; };
  const pos = [], col = [], c = new T.Color(), O = new T.Color(OROV); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j / nv, f = Math.sin(i * 1.18 + Math.sin(k * 3) * 0.5) * 0.62 + Math.sin(i * 0.47 + 1.3) * 0.38; pos.push(...alMundo(U(i, j) * (1 - 0.03 * k), alto(j), Math.max(en(i, j), 4.6) + 0.8 + 0.62 * f * (0.18 + 0.9 * k))); c.set(MORA).multiplyScalar(0.78 + 0.42 * f); if (j >= nv - 1) c.copy(O); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); con(m, 0.12, () => m.pon(g, new Float32Array(col)));
}
/** Una flor de cinco pétalos, de cara a quien mira. */
const florecita = (m, x, y, z, r, c, i, d = 1) => m.en({ x, y, z, rz: i * 1.1, rx: -0.15 }, () => { for (let k = 0; k < 5; k++) { const a = (k / 5) * ARO; m.pon(new T.IcosahedronGeometry(r * 0.52, d), c, { x: Math.cos(a) * r * 0.62, y: Math.sin(a) * r * 0.62, sz: 0.42 }); } m.pon(new T.IcosahedronGeometry(r * 0.36, d), c === '#ffd23f' ? '#fff6e2' : '#ffc53a', { z: r * 0.24 }); });
/** Un pompón de cempasúchil: dos bolas de pétalos, la de adentro más oscura. */
const pompon = (m, x, y, z, r, c, i) => { m.pon(new T.IcosahedronGeometry(r, 1), c, { x, y, z, rx: i, ry: i * 1.7 }).pon(new T.IcosahedronGeometry(r * 0.62, 0), '#d9660f', { x, y, z: z + r * 0.52, rx: i * 2.1 }); };
const ARMA = {
  // Navidad: un foquito en cada puntada, el ribete de la capucha de peluche blanco, paños rojos y verdes en la cadena y la estrella en la aguja más alta.
  navidad(m, lu, x) {
    const C = COLORES; enPuntadas((a, b, c, i) => lu.push([a, b, c, 0.34, C[i % C.length], 8])); peluche(m, ['#ffffff', '#eef3f6']); colgaduras(m, [[ROJOV, OROV, X], [X, PINO_, OROV]]);
    const [ax, az, , , p] = AGUJAS[2]; estrella(x.oro, 1.9, 0.8, 0.5, { x: ax, y: p + 1.5, z: az + 0.4 }); x.halos.push([ax, p + 1.5, az + 1, 7]); x.rayos.push([ax, p + 1.5, az + 1.2, 7]);
    porElCamino(8.6, true, (a, b, c, i) => { if (c > 92 && a < -8) return; m.cil(0.08, 0.11, 3.1, '#8a5634', { x: a, y: b + 1.5, z: c, n: 6 }); con(m, 3, () => estrella(m, 0.92, 0.42, 0.3, { x: a, y: b + 3.7, z: c, rz: (i % 2 ? 1 : -1) * 0.14 })); lu.push([a, b + 3.7, c + 0.3, 0.05, '#ffd98a', 30]); });
  },
  // Semana Santa: todo morado y quieto. Jueves y Viernes, el velo en la cara, la alfombra en la avenida y ninguna cinta.
  santa(m, _lu, _x, { calla }) {
    colgaduras(m, [[MORA, X, MORO], [MORO, X, MORA]]); if (calla) { velo(m); alfombra(m); } else { porElCamino(7.4, true, (a, b, c, i) => palmon(m, a, b - 0.1, c, i % 2 ? 0.4 : Math.PI - 0.4, 0.66)); }
  },
  // Pascua: blanco, y una flor en cada puntada.
  pascua(m) { const F = ['#fffaf0', '#ffd23f', '#f7b6cf', '#bfe3c4']; enPuntadas((a, b, c, i) => { florecita(m, a, b, c, 0.8, F[i % 4], i, 0); }); colgaduras(m, [[X, OROV, '#fff0cf']]); porElRibete(1.15, (x, y, z, i) => florecita(m, x, y, z + 0.5, 0.86 + (i % 3) * 0.12, F[i % 4], i)); cintas(m, [[X, OROV]]); },
  // Agosto: papel picado de la cadena, banderines en la capucha, una cinta de cada color en las agujas y globos amarrados a las puntadas de abajo.
  agosto(m) {
    const P = [NAR, AGUA, OROV, ROSA], G = ['#f0453f', '#ffc53a', '#2f9fe0', '#e25f9f', '#3fbf6f']; deLaCadena(8, 0.62).forEach(([x, y, z], i) => con(m, 0.7, () => m.pon(HOJA, [NAR, AGUA, OROV, ROSA, X][i % 5], { x, y, z, s: 2.15, sy: 2.7 })));
    porElRibete(1.5, (x, y, z, i) => con(m, 0.7, () => m.pon(PICO, P[i % 4], { x, y: y + 0.2, z: z + 0.7, s: 1.25 }))); cintas(m, [[NAR, OROV], [AGUA, X], [ROSA, OROV], [AGUA, OROV]], 6);
    enPuntadas((a, b, c, i) => { if (i % 4) return; for (let k = 0; k < 3; k++) { const g = k * 2.1 + i, r = 0.62, X0 = a + Math.cos(g) * 0.62, Y0 = b + 3.1 + (k % 2) * 0.75, Z0 = c + Math.sin(g) * 0.4; m.tubo([[a, b, c], [X0, Y0 - r, Z0]], 0.035, '#fff3dc', { n: 3, tramos: 1, tapas: false }); con(m, 7, () => m.pon(new T.SphereGeometry(r, 10, 8), G[(i + k) % 5], { x: X0, y: Y0, z: Z0, sy: 1.18 })); } }, (x, y, z, q, r, c) => y < 17 && z > 20 && c > 0);
    porElCamino(6.2, 2, (a, b, c, i) => rehilete(m, a, b, c, [P[i % 4], X, P[(i + 1) % 4]], i % 2 ? 2.7 : 1.5));
  },
  // Septiembre: azul y blanco. Un farolito de papel cada tantos pasos, hasta la cumbre.
  patria(m, lu) {
    const F = ['#ffb43c', '#ff7a4a', '#ffe08a', '#ff9a5a', '#ff8fb0', '#ffd05a']; colgaduras(m, [[X, AZU, AZU]], 7, true); cintas(m, [[AZU, X]], 6.4);
    orillas(5.6, (a, b, c, i) => { const h = i % 2 ? 1.7 : 1.15; m.cil(0.06, 0.08, h, '#a8703f', { x: a, y: b + h / 2, z: c, n: 5 }); farolito(m, lu, a, b + h + 0.4, c, F[i % 6], i, 1.12); });
    porElRibete(1.5, (x, y, z, i) => con(m, 0.7, () => m.pon(PICO, i % 2 ? AZU : X, { x, y: y + 0.2, z: z + 0.7, s: 1.25 })));
  },
  // Los difuntos: una corona de cempasúchil alrededor de la capucha, velas en la orilla del camino, ayotes en la avenida y papel picado morado.
  difuntos(m, lu) {
    const F = [CEMPA, '#ffd23f', CEMPA, '#ef7d22', '#f6f0e6', MORO], P = [MORA, CEMPA, ROSA, X], az = semilla(9); porElRibete(0.62, (x, y, z, i) => { const c = F[i % 6], P = [x + (az() - 0.5) * 0.5, y + (az() - 0.5) * 0.4, z + 0.35]; if (c === CEMPA || c === '#ef7d22') pompon(m, ...P, 0.62 + az() * 0.2, c, i); else florecita(m, ...P, 0.62 + az() * 0.16, c, i); });
    deLaCadena(8, 0.62).forEach(([x, y, z], i) => con(m, 0.7, () => m.pon(HOJA, P[i % 4], { x, y, z, s: 2.15, sy: 2.7 }))); cintas(m, [[MORA, CEMPA]]);
    orillas(4.2, (a, b, c, i) => { if (b < 9.8 && i % 3 === 0) { ayote(m, lu, a, b - 0.05, c, 0.1, 0.7); return; } vela(m, a, b, c, 1.25); lu.push([a, b + 0.85, c, 0.05, '#ffb04a', 30]); });
    enPuntadas((a, b, c, i) => { flor(m, a, b, c, 0.55, F[i % 6], i); flor(m, a + 0.6, b + 0.15, c + 0.1, 0.4, F[(i + 2) % 6], i); }, (_x, y) => y < 30);
  },
  // La meta: el hilo se vuelve de oro desde la plaza hasta la cumbre, y cada puntada que alcanza enciende su foquito.
  meta(m, lu, _x, { de }) { if (de) return; const G = ['#ffcf6a', '#fff0b8', '#ff8f3a']; enPuntadas((a, b, c, i) => lu.push([a, b, c, 0.3, G[i % 3], 8])); colgaduras(m, [[X, NAR, OROV], [OROV, X, NAR]]); cintas(m, [[NAR, OROV], [OROV, X]], 7); porElRibete(1.3, (x, y, z, i) => lu.push([x, y, z + 0.4, 0.26, G[i % 3], 7])); },
};
export function fiestasDelRemiendo() {
  const G = new T.Group(); let puesta = null, de = '', nuevo = '', desde = null; const A = U.uHiloA.value, B = U.uHiloB.value, D = U.uHiloC.value;
  const tela = mate({ side: T.DoubleSide }, { cabezaV: 'attribute float hueso; varying float vH; uniform float uReloj, uCalla;',
    // hueso: hasta 1.5, tela que se mece; 3, con luz de noche; 7, globo que se mece con su hilo.
    vertice: `vH = hueso; if (hueso > 0. && hueso < 1.5) { float f = uReloj*1.35 - position.x*.5 + position.y*.7 + position.z*.3, k = hueso*hueso*(1. - .8*uCalla); transformed += normal*k*.17*(1. + sin(f)); transformed.x += k*(.12 + .09*sin(f + 1.7)); transformed.y += k*.05*sin(f + .8); } else if (hueso > 6.5) { transformed.x += .22*sin(uReloj*.8 + position.x*.7); transformed.y += .10*sin(uReloj*1.1 + position.z); }`,
    cabeza: 'varying float vH; uniform float uReloj;', color: 'if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .13*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uReloj*1.3);',
    brillo: 'if (vH > 2.5 && vH < 3.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), uNoche); else outgoingLight += diffuseColor.rgb*vec3(1.,.78,.56)*uNoche*.34;' });
  const suelta = () => { for (const o of [...G.children]) { o.traverse((h) => { h.geometry?.dispose(); if (h.material && h.material !== tela) h.material.dispose(); }); G.remove(o); } };
  const arma = (nombre, q) => {
    const m = new Modelo(), oro = new Modelo(), lu = [], x = { oro, halos: [], rayos: [] }; m.detalle = 0.8; m.hueso = 0; ARMA[nombre](m, lu, x, q); const g = new T.Group();
    if (m.partes.length) { const o = new T.Mesh(m.geometria(), tela); o.receiveShadow = true; g.add(o); } if (oro.partes.length) g.add(new T.Mesh(oro.geometria(), oroVivo())); if (lu.length) g.add(luces(lu)); if (x.halos.length) g.add(halos(x.halos, '#ffc860', 0.6)); if (x.rayos.length) g.add(destellos(x.rayos)); g.traverse((h) => h.layers.set(1)); return g;
  };
  return Object.assign(G, {
    pon(dia) {
      const q = fiestaDeIslas(dia), clave = `${q.de}|${q.meta}|${q.calla}`; nuevo = q.nuevo; if (clave === puesta) return; puesta = clave; suelta(); de = q.meta ? 'meta' : q.de; desde = null; U.uCalla.value = q.calla ? 1 : 0;
      const h = HILOS[de]; A.w = h ? 1 : 0; if (h) { A.set(...h[0], 1); B.set(...h[1], 0); D.set(0.3, 1, 0.6, 999); } if (q.de) G.add(arma(q.de, q)); if (q.meta) G.add(arma('meta', q));
    },
    mueve(reloj, doce) {
      const h = HILOS[de]; if (!h) return; B.w = (reloj * h[2]) % 1;
      // La meta: el oro sube de la plaza a la cumbre en doce segundos. La noche del 31, con cada campanada el hilo de oro y blanco sube un doceavo de la montaña; por encima sigue el de Navidad.
      if (de === 'meta') { desde ??= reloj; D.w = 72 * Math.min(1, Math.max(0, reloj / 12)); } else if (nuevo) { const k = nuevo === '01-01' && !(doce >= 0 && doce < 60) ? 13 : tope(doce / 3 + 1, 0, 13), s = Math.floor(k) + paso(0, 0.5, k % 1); D.set(1, 0.4, 0.17, k >= 13 ? 999 : k <= 0 ? -99 : (s / 12) * 66 - 2); A.set(1, 0.78, 0.26, 1); B.set(1, 0.97, 0.86, 0); }
    },
  });
}
