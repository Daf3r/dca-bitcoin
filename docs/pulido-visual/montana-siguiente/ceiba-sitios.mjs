// (Boceto 56) Los once sitios del Modo ambiental en la ceiba. Los nombres, las fechas y quién está en cada uno son los de hoy; lo que cambia es el lugar. La plaza, «Tú», la playa y la vuelta entera ya eran de este mapa.
// Fotos: tomas/ceiba-sitios.json, con el vestido `m-ceiba-a`.
export const SITIOS = ({ cambia, lee }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), conRaiz = "import { raizC_ } from './util.js';\n";
  return {
    // ── La cueva: debajo del árbol. Tierra y raíces en vez de roca, la poza de añil y hongos que alumbran ──
    'cueva.js': [pares([
      ["TONOS = ['#5a668c', '#626f96', '#525c82', '#6b7197', '#4c5679'], VETA = '#7d7fa8'", "TONOS = ['#7a5f49', '#876a50', '#6b523f', '#93765a', '#5f4938'], VETA = '#a08262'"],
      ['  m.pon(vb, deRoca);', '  void deRoca; void vb; paredDeTierra(m, boveda);'],
      ["(enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? ['#8b8aa6', '#8482a0'][(az() * 2) | 0] : ['#626b8d', '#5b6486', '#697293'][(az() * 3) | 0])", "(enPoza(x, z) < 1 ? '#4c3f42' : alCamino(x, z) < 1.1 ? ['#a58663', '#9a7b59'][(az() * 2) | 0] : ['#775b43', '#6d523c', '#81654b'][(az() * 3) | 0])"],
      // Las lajas del camino son rodajas de tronco, como el piso de la plaza.
      ["m.pon(plana(new T.CylinderGeometry(0.52 + az() * 0.1, 0.6, 0.12, 7)), ['#a9a5bb', '#9b98b2', '#b3adc0'][(az() * 3) | 0], {", "const rr = 0.52 + az() * 0.1; m.pon(new T.CylinderGeometry(rr * 0.62, rr * 0.62, 0.02, 14), '#c79a63', { x: x, y: 0.068, z, sx: 1.12, sz: 0.86 }).pon(new T.CylinderGeometry(rr * 0.3, rr * 0.3, 0.02, 10), '#e6c592', { x: x, y: 0.075, z, sx: 1.12, sz: 0.86 }); m.pon(new T.CylinderGeometry(rr, 0.6, 0.12, 15), (_x, y) => (y > 0.05 ? '#e2c08c' : '#7d5a3a'), {"],
      ["'#aba6bd', { x: ANDA.at(-1)[0]", "'#d9b47e', { x: ANDA.at(-1)[0]"],
      ['  // Las lajas del camino.', '  raices(m, az);\n  // Las lajas del camino.'],
      ['  G.add(new T.Mesh(m.geometria(), piedra));', '  G.add(new T.Mesh(m.geometria(), piedra), hongosDeLuz(az));'],
      // De día entra la luz por la cascada; de noche mandan los hongos y la poza. (Igual que en el volcán.)
      ['const ADENTRO = {', 'const FUERA_N = { value: 0 };\nconst ADENTRO = {'], ['const antes = {}, faro = U.uFaro.value.w;', 'const antes = {}, faro = U.uFaro.value.w; FUERA_N.value = U.uNoche.value;'],
      ['multiplyScalar(1.15);', 'multiplyScalar(mezcla(2.5, 0.42, FUERA_N.value));'], ['contra.intensity = 1.7;', 'contra.intensity = mezcla(3.0, 0.8, FUERA_N.value); ambiente.intensity = mezcla(1.25, 0.42, FUERA_N.value);'],
      ['uniforms: { ...U, ...UA, ...u },\n    vertexShader: \'varying vec3 vP; void main(){ vP = position;', 'uniforms: { ...U, ...UA, ...u, uFueraN: FUERA_N },\n    vertexShader: \'varying vec3 vP; void main(){ vP = position;'],
      ['uniform vec3 uRio, uRioBajo, uEspuma, uEntra; uniform float uTiempo; ${RUIDO}', 'uniform vec3 uRio, uRioBajo, uEspuma, uEntra; uniform float uTiempo, uFueraN; ${RUIDO}'], ['c *= .56 + .20*exp(', 'c *= mix(1.45, .5, uFueraN)*.56 + mix(.7, .08, uFueraN)*exp('],
      ['c = vec3(.012, .045, .085)*(.7 + .8*ruido(p*.9 + w*2.));', `c = vec3(.010, .045, .24)*(.6 + .75*ruido(p*.9 + w*2.));
        { float ce = abs(ruido(p*2.3 + w*1.2 + uTiempo*.07) - .5), cf = abs(ruido(p*3.7 - w - uTiempo*.05 + 5.) - .5); c += vec3(.07, .24, .80)*(smoothstep(.10, 0., ce)*.55 + smoothstep(.07, 0., cf)*.3); }`],
      ['      float lj = length(uLint.xyz - vMundo)', `      { vec3 lp = vec3(${'${X + 4}'}., -.1, 9.) - vMundo; float dp = length(lp); vec2 qp2 = vMundo.y > 3. ? vMundo.xz : vec2(vMundo.x + vMundo.z, vMundo.y*1.1); float r1 = abs(ruido(qp2*1.25 + uTiempo*.10) - .5), r2 = abs(ruido(qp2*2.1 - uTiempo*.08 + 4.) - .5);
        sc += vec3(.16, .34, 1.05)*(.25 + .75*max(dot(nc, lp/dp), 0.))*(.42 + .9*smoothstep(.10, 0., r1) + .5*smoothstep(.08, 0., r2))*7./(5. + dp*dp); }
      { ${'${lucesDeHongo().map((l) => `{ vec3 lh = ${l} - vMundo; float dh = dot(lh, lh); sc += vec3(1.25, .64, .22)*(.25 + .75*max(dot(nc, lh/sqrt(dh)), 0.))*1.7/(.4 + dh*(.9 + dh*.10)); }`).join(" ")}'} }
      float lj = length(uLint.xyz - vMundo)`],
      ["new T.HemisphereLight('#8796d8', '#2d2745', 0.62)", "new T.HemisphereLight('#a9a3bd', '#43304a', 0.62)"],
    ]), (t) => `import { hoja as hojaDe } from './animales.js';\n${conRaiz}${t}\n${lee('ceiba-cueva')}`],
    // ── La escuela: la raíz que la abraza ──
    'escuela.js': [pares([
      ['    // El farol de la entrada.', '    raizDeLaEscuela(m, v, hal, W, D, H);\n    // El farol de la entrada.'], ["'#dcc49a'", "'#c99a62'"], ["'#cdb288'", "'#b5834e'"], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#dcb67e' : '#cda269'"],
    ]), (t) => `${conRaiz}${t}\n${lee('ceiba-escuela')}`],
    // ── La milpa: el añilar ──
    'temporada.js': [pares([
      ['const SURCOS = 4, MATAS = 10,', 'const SURCOS = 4, MATAS = 7,'], ['(i - (MATAS - 1) / 2) * 0.94 + (az() - 0.5) * 0.16', '(i - (MATAS - 1) / 2) * 1.34 + (s % 2 - 0.5) * 0.6 + (az() - 0.5) * 0.16'], ["(cual === 'tapisca' && falta < 0.3)) continue;", "(cual === 'tapisca' && (falta < 0.18 || (u < -2.6 && v > 0.6)))) continue;"],
      ["cual === 'doblada' || cual === 'tapisca' ? (g / 6.28 - 0.5) * 1.5 : g", 'g'], ['new T.InstancedMesh(maiz(cual), mate({ side: T.DoubleSide }), l.length)', 'new T.InstancedMesh(jiquilite(cual), mate({ side: T.DoubleSide }, AL_FAROL), l.length)'],
      ["if (etapa !== 'siembra' && etapa !== 'rastrojo') for (const [u, v, k, gi] of", "palo_(m); if (0) for (const [u, v, k, gi] of"], ['otras: cosecha() }', 'otras: cosechaDeAnil() }'], ['aqui(-MILPA.an / 2 - 1.1, 1.2)', 'aqui(-MILPA.an / 2 - 1.5, 1.1)'], ['aqui(-MILPA.an / 2 - 0.1, MILPA.al / 2 + 0.7)', 'aqui(-MILPA.an / 2 + 0.5, MILPA.al / 2 + 0.95)'],
      ['campo.add(suelo = pinta(tierra(cual)));', 'campo.add(suelo = new T.Mesh(tierra(cual), mate({ side: T.DoubleSide }, AL_FAROL))); suelo.castShadow = suelo.receiveShadow = true; suelo.frustumCulled = false; nido ??= (() => { const o = luzDelAnilar(); campo.add(o); return o; })();'], ['  function siembra(cual, brote) {', '  let nido = null;\n  function siembra(cual, brote) {'],
      ["i % 3 ? ['#b98d4a', '#e6c884'] : ['#a67c3c', '#d3ad68']", "i % 3 ? ['#6f8a62', '#b9cf9a'] : ['#7f8a52', '#cdc78a']"], ["i % 2 ? '#e2c27c' : '#cda664', { x: Math.cos(i * 0.52)", "i % 2 ? '#a9c290' : '#8fae84', { x: Math.cos(i * 0.52)"],
    ]), (t) => `import { brillo, halos } from './camino.js';\n${t}\n${lee('ceiba-anil')}`],
    // Y el sembrado grande, junto a la vía: matas de añil en surcos, con sus espigas.
    'vegetacion.js': [pares([["['#4f9a50', '#62ab55', '#458c55'][Math.floor(az() * 3)]]);\n  }\n  // Matas sueltas", "['#5aa391', '#6fb8a0', '#4c9485'][Math.floor(az() * 3)]]);\n  }\n  // Matas sueltas"], ['siembra(cafeto.geometria(), ho, cafe,', 'siembra(mataDeAnil(), ho, cafe.filter((q) => q[2] < CERCA_A),'], ['  G.add(h, f, arbol, suelo', '  G.add(siembra(mataFina(), ho, cafe.filter((q) => q[2] >= CERCA_A).map(([x, y, z, s, c]) => [x, y, z, s * 1.12, c]), { ladeo: 0.3, sombra: false, capa: 1 }));\n  G.add(h, f, arbol, suelo']]), (t) => `${t}
/** Desde qué surco se ve de cerca (los de adelante, hacia el pueblo): ahí va la mata fina; más allá, el bulto. */
const CERCA_A = 43.5;
/** La mata del añilar, de cerca: varas abiertas, hojita en pares y una espiga rosada en la punta. 220 triángulos, como la de la parcela pero sin tubos. */
function mataFina() {
  const p = [], n = [], c = [], ix = [], k = new T.Color(), A = new T.Color('#5f8f86'), B = new T.Color('#ffffff'), pon = (P, N, K) => { p.push(...P); n.push(...N); c.push(...K); return p.length / 3 - 1; };
  for (let v = 0; v < 8; v++) {
    const a = v * 2.4, ca = Math.cos(a), sa = Math.sin(a), ab = v ? 0.34 + (v % 3) * 0.17 : 0.04, H = 1.42 * (1 - ab * 0.42), en = (t) => [ca * ab * t ** 1.3, H * t, sa * ab * t ** 1.3], N = [ca * 0.42, 0.84, sa * 0.42];
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
      const t = 0.2 + i * 0.17, [x, y, z] = en(t), L = 0.4 * (1.16 - t * 0.55), g = a + s * (1.25 - t * 0.35) + i * 0.5, u = Math.cos(g), w = Math.sin(g), an = 0.075, tono = [k.copy(A).lerp(B, 0.1 + t * 0.7).r, k.g, k.b], luz = tono.map((q) => Math.min(1.12, q * 1.28));
      const o = pon([x, y, z], N, tono); pon([x + u * L * 0.5 - w * an, y + 0.15 * L, z + w * L * 0.5 + u * an], N, tono); pon([x + u * L * 0.5 + w * an, y + 0.15 * L, z + w * L * 0.5 - u * an], N, luz); pon([x + u * L, y + 0.02, z + w * L], N, luz); ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    }
    // La vara, que se ve entre las hojas, y su espiga: angosta y larga, no un pico.
    { const [x, y, z] = en(1), o = pon([-sa * 0.02, 0, ca * 0.02], N, [0.62, 0.6, 0.42]); pon([sa * 0.02, 0, -ca * 0.02], N, [0.62, 0.6, 0.42]); pon([x, y, z], N, [0.75, 0.78, 0.55]); ix.push(o, o + 1, o + 2); }
    if (v < 7) { const [x, y, z] = en(0.96), R = (h) => [x + ca * h * 0.22, y + h, z + sa * h * 0.22], r = 0.062, e = [0, 1, 2].map((j) => { const g = a + j * 2.094, q = R(0.1); return pon([q[0] + Math.cos(g) * r, q[1], q[2] + Math.sin(g) * r], [Math.cos(g) * 0.8, 0.5, Math.sin(g) * 0.8], v % 2 ? [3.5, 0.72, 1.62] : [2.8, 0.52, 1.36]); }), pie = pon(R(-0.02), N, [2.2, 0.5, 1.1]), punta = pon(R(0.42), [0, 1, 0], [4.4, 1.25, 2.3]); for (let j = 0; j < 3; j++) { const q = e[j], w = e[(j + 1) % 3]; ix.push(q, punta, w, q, w, pie); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
/** La mata del añilar, de lejos: el mismo bulto redondo y siete espigas rosadas. */
function mataDeAnil() {
  const m = new Modelo(); for (const [r, n, k, x, z, c] of [[0.74, 7, 3, 0, 0, '#ffffff'], [0.46, 5, 2, 0.52, 0.14, '#f4f4f0']]) { const g = new T.SphereGeometry(r, n, k, 0, 6.2832, 0, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = 0.86 + 0.28 * ruido(p.getX(i) * 3 + 4 + x, p.getZ(i) * 3 + p.getY(i)); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * 0.86 + r * 0.46, p.getZ(i) * q); } m.pon(g, ['#93a493', c], { x, z }); }
  for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.12 + (i % 3) * 0.17; const g = new T.OctahedronGeometry(0.12, 0).scale(1, 2.1, 1), k = g.attributes.position.count; m.pon(g, Float32Array.from({ length: k * 3 }, (_, j) => (i % 2 ? [5.6, 0.86, 2.2] : [4.4, 0.62, 1.9])[j % 3]), { // más de 1: la siembra multiplica por el verde de la mata
      x: Math.cos(a) * r + (i % 2) * 0.2, y: 1.06 - r * 0.6, z: Math.sin(a) * r, rz: -Math.cos(a) * 0.4, rx: Math.sin(a) * 0.4 }); }
  return m.geometria();
}`],
    // ── La laguna: la raíz que baja a beber, las hojas de agua y la barca de vaina ──
    'laguna.js': [pares([["import { mezcla, Modelo, semilla } from './util.js';", "import { mezcla, Modelo, paso, semilla } from './util.js';"], ["import { AGUA } from './terreno.js';", "import { AGUA, altura } from './terreno.js';\nimport { hoja as hojaDe } from './animales.js';"], ['  // Tablas sueltas sobre dos largueros', '  orillaDeRaiz(m);\n  // Tablas sueltas sobre dos largueros'],
      ["casco(1, '#dd4a34');", "casco(1, (x, y, z) => { const v = 0.5 + 0.5 * Math.sin(Math.atan2(z * 1.6, y - 0.4) * 9 + x * 0.3); return v > 0.62 ? '#a97c46' : v > 0.25 ? '#8b6136' : '#704a28'; });"], ["m.pon(h, '#b9783f');", "m.pon(h, '#f3e6cd');"], ["'#c98f56', { y: -0.24", "'#fff6e6', { y: -0.24"], ["0.075, '#8a4a24', { cerrado", "0.085, '#c99a5a', { cerrado"], ["0.05, '#fff4dc', { cerrado", "0.05, '#7fa04a', { cerrado"], ["'#e0503a', { x: -1.35", "'#3f86c6', { x: -1.35"],
    ]), (t) => `${conRaiz}${t}\n${lee('ceiba-laguna')}`],
    // ── El tren del algodón y del añil ──
    'tren.js': [pares([["vagon('#1f8f8c', '#155f66'), vagon('#e0563a', '#8f2f2a')]) {", 'vagonDeAlgodon(), vagonDeTelas()]) {'], ['      m.bloque(1.55, 1.0, 2.5, PO, { x: L / 2 - 0.05, y: -0.45, r: 0.12 });', '      m.bloque(1.55, 1.0, 2.5, PO, { x: L / 2 - 0.05, y: -0.45, r: 0.12 }); verdeDelArco(m, i, L, r, base);']]), (t) => `${conRaiz}${t}\n${lee('ceiba-tren')}`],
    // ── «Cumbre»: los tres en la punta de su rama, la flor y la bandera. Con la cámara de hoy no salían ──
    'montar.js': [pares([['return { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2, 8], fov: 28 };', 'return { p: [-9, 50, 41], o: [8.4, 51.6, -3], fov: 40 };']])],
    // ── La maqueta: el corte enseña las raíces, que bajan hasta la roca, y los hilos blancos de los hongos ──
    'maqueta-corte.js': [pares([
      ['vec3 negra = vec3(.150, .090, .055), barro = vec3(.420, .205, .095), clara = vec3(.560, .380, .205), roca = vec3(.262, .252, .262);', 'vec3 negra = vec3(.110, .070, .045), barro = vec3(.300, .170, .090), clara = vec3(.470, .320, .180), roca = vec3(.235, .215, .205);'],
      ['      // El zacate asoma en el filo; bajo el agua, arena.', `      // Los hilos de los hongos, en la tierra negra; y las raíces: cada una nace arriba, serpentea, se adelgaza y echa una hija.
      { float hi = smoothstep(.045, .012, abs(ruido(vec2(a*.85, vMundo.y*1.5)) - .5))*smoothstep(4.6, 2.2, y)*step(.7, y); c = mix(c, vec3(.80, .74, .62), hi*.42); }
      for (int k = 0; k < 3; k++) {
        float es = k == 0 ? 15. : k == 1 ? 8.5 : 5.2, ci = floor(a/es + float(k)*.37), s1 = azar1(vec2(ci, 40. + float(k))), s2 = azar1(vec2(ci, 51. + float(k))), L = (k == 0 ? 13.5 : k == 1 ? 9. : 5.)*(.65 + .5*s2), yy = max(hondo, 0.), t = yy/L; if (t > 1. || s2 < .16) continue;
        float cx = (ci - float(k)*.37 + .5 + (s1 - .5)*.35)*es, x = a - cx - (ruido(vec2(yy*.24 + ci*3.7, 7. + float(k))) - .5)*(1.2 + yy*.42), w = (k == 0 ? 1.45 : k == 1 ? .74 : .36)*(1. - t*.86)*(1. + .9*smoothstep(1.6, 0., yy)), hj = yy - L*.34, x2 = x - (s1 > .5 ? 1. : -1.)*hj*.72 - (ruido(vec2(yy*.5, ci)) - .5)*1.2, w2 = w*.5*step(0., hj)*(1. - smoothstep(L*.2, L*.46, hj));
        float de = min(abs(x)/max(w, .001), abs(x2)/max(w2, .001)), en = smoothstep(1.06, .94, de); vec3 md = mix(vec3(.80, .60, .37), vec3(.60, .40, .22), smoothstep(.25, .95, abs(fract(de*2.6 + g*.35) - .5)*2.)); md = mix(md, vec3(.25, .15, .085), smoothstep(.76, .9, de));
        c = mix(c, md*(.86 + .24*g), en);
      }
      // El zacate asoma en el filo; bajo el agua, arena.`],
    ])],
  };
};
