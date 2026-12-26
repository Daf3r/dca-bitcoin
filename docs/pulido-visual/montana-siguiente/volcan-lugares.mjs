// Los sitios del volcán C, uno por uno: cada lugar del Modo ambiental, hecho para este mapa. Los nombres y las cámaras son los de hoy; lo que cambia es lo que se ve.
/** La piedra de aquí: basalto con vetas moradas, y cal en los cantos. */
const LAVA = "P = '#83757c', PO = '#665962', PC = '#f0e2c6'";
export const LUGARES = ({ cambia, entre, lee }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t);
  return {
    // ── El fondo: una cadena de volcanes en vez de la sierra, y monte de copa redonda en la otra orilla ──
    'lejania.js': [pares([
      ['volcan = tabla(LEJOS.filter((_, i) => i % 2 === 0));', 'volcan = conos;'],
      ["const cr = (px) => (px < -20 ? mezcla(294, 330, paso(-20, -260, px)) + (fbm(px * 0.012, 2) - 0.5) * 40 * paso(-20, -200, px) : px > 1950 ? 334 - 46 * paso(1950, 2250, px) * paso(2600, 2350, px) + (fbm(px * 0.012, 5) - 0.5) * 24 : volcan(px));", 'const cr = volcan;'],
      ['barranco: 0.9, ancho: 0.03, salto: 12', 'barranco: 0.5, ancho: 0.05, salto: 9'],
      ['b(372, 46, 0.006, 3)', 'b(378, 34, 0.006, 3)'],
      ['new T.ConeGeometry(1, 3.2, 5, 1).translate(0, 1.5, 0)', 'new T.IcosahedronGeometry(1.25, 0).scale(1.25, 1, 1.25).translate(0, 0.5, 0)'], ["color: '#2f6f55'", "color: '#4a8a52'"],
    ]), (t) => `${t}\nvoid LEJOS; void tabla;\n${lee('volcan-fondo')}`],
    // ── La playa: arena negra, columnas de basalto en las puntas y pocitas ──
    'playa.js': [pares([
      ["SECA = tinta('#b7a084'), OSCURA = tinta('#957f69'), MOJADA = tinta('#5b4f48'), FONDO = tinta('#5d7d78')", "SECA = tinta('#6d6468'), OSCURA = tinta('#4b444b'), MOJADA = tinta('#262329'), FONDO = tinta('#2f7f7c')"],
      ["PI1 = '#cdbb98', PC = '#e4d6b6', PO = '#b09c78'", "PI1 = '#83757c', PC = '#f0e2c6', PO = '#665962'"], ["m.pon(g, '#8c8177');", "m.pon(g, '#5d5359');"],
      ["const roca = ['#7d828c', '#92959b', '#6f747f', '#a09f9c'];", "basalto(m); const roca = ['#4a434b', '#5b525b', '#3d373f', '#675d66'];"],
    ]), (t) => `${t}\n${lee('volcan-playa')}`],
    // ── El tren del café: viaducto de lava con cal, estación con galería de teja y dos vagones cargados de sacos ──
    'tren.js': [pares([
      ["P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0', vano", `${LAVA}, vano`], ["k % 2 ? PC : '#cdb98f'", "k % 2 ? PC : '#9a8b8e'"], ["'#8f7c68', { y: VIA - 0.2 }", "'#5d5359', { y: VIA - 0.2 }"],
      ["vagon('#1f8f8c', '#155f66'), vagon('#e0563a', '#8f2f2a')]) {", "vagonDeCafe(3), vagonDeCafe(8)]) {"],
    ]), (t) => `import { sacoDeCafe } from './pueblo.js';\n${t}\n${lee('volcan-tren')}`],
    'anden.js': [pares([
      ["P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0'", LAVA], ["k % 2 ? PC : '#cdb98f'", "k % 2 ? PC : '#9a8b8e'"],
      // La galería: el doble de larga, con dos postes más.
      ['const tx = x0 + 1.95, a = 3.3,', 'const tx = x0 + 2.72, a = 4.84,'], ['for (const x of [tx - a / 2 + 0.14, tx + a / 2 - 0.14]) for', 'for (const x of [tx - a / 2 + 0.14, tx, tx + a / 2 - 0.14]) for'], ['i < 9; i++) for (let j = 0; j < 4; j++) { const d = (j + 0.5) / 4, z = tm', 'i < 13; i++) for (let j = 0; j < 4; j++) { const d = (j + 0.5) / 4, z = tm'], ['(i + 0.5) * ((a + 0.32) / 9)', '(i + 0.5) * ((a + 0.32) / 13)'],
      ['    poste(-2.9, z1 - 0.32);\n', '    poste(-0.9, z1 - 0.32);\n    cargaDeCafe(m, Y, z0, z1);\n'],
    ]), (t) => `import { sacoDeCafe } from './pueblo.js';\n${t}\n${lee('volcan-anden')}`],
    // ── El teleférico: techos de teja y torres de madera ──
    'teleferico.js': [pares([["i % 2 ? '#1a7274' : '#23908f'", "i % 2 ? '#c1492f' : '#dd6a48'"], ["'#125a5e', { y: H + 2.12", "'#a83c2a', { y: H + 2.12"], ["['#8f9ea2', '#b9c0b8']", "['#665962', '#8f8085']"], ["i % 2 ? '#a5b0b0' : '#c9ccc0'", "i % 2 ? '#7f7177' : '#a89a9c'"]])],
    // ── La cueva: basalto tibio, agua turquesa que alumbra las paredes, raíces y helechos ──
    'cueva.js': [pares([
      ["TONOS = ['#5a668c', '#626f96', '#525c82', '#6b7197', '#4c5679'], VETA = '#7d7fa8'", "TONOS = ['#6b5a60', '#77656a', '#5e4f58', '#7d6a68', '#574852'], VETA = '#84705f'"],
      ["(enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? ['#8b8aa6', '#8482a0'][(az() * 2) | 0] : ['#626b8d', '#5b6486', '#697293'][(az() * 3) | 0])", "(enPoza(x, z) < 1 ? '#4f434c' : alCamino(x, z) < 1.1 ? ['#b8a898', '#ad9c8e'][(az() * 2) | 0] : ['#75646a', '#6d5c64', '#7f6e6e'][(az() * 3) | 0])"],
      ["['#a9a5bb', '#9b98b2', '#b3adc0'][(az() * 3) | 0]", "['#e2d2b4', '#d6c3a2', '#ecdfc4'][(az() * 3) | 0]"], ["'#aba6bd', { x: ANDA.at(-1)[0]", "'#e2d2b4', { x: ANDA.at(-1)[0]"],
      ['  // Las lajas del camino.', '  columnas(m, az); raices(m, az);\n  // Las lajas del camino.'],
      // De día entra un chorro de luz por la cascada; de noche, apenas la luna, y manda la poza. `FUERA_N`: qué tan de noche es afuera (adentro, `uNoche` va fijo). Es lo mismo que en el mundo remendado.
      ['const ADENTRO = {', 'const FUERA_N = { value: 0 };\nconst ADENTRO = {'], ['const antes = {}, faro = U.uFaro.value.w;', 'const antes = {}, faro = U.uFaro.value.w; FUERA_N.value = U.uNoche.value;'],
      ['multiplyScalar(1.15);', 'multiplyScalar(mezcla(2.5, 0.42, FUERA_N.value));'], ['contra.intensity = 1.7;', 'contra.intensity = mezcla(3.2, 0.7, FUERA_N.value); ambiente.intensity = mezcla(1.2, 0.36, FUERA_N.value);'],
      ['uniforms: { ...U, ...UA, ...u },\n    vertexShader: \'varying vec3 vP; void main(){ vP = position;', 'uniforms: { ...U, ...UA, ...u, uFueraN: FUERA_N },\n    vertexShader: \'varying vec3 vP; void main(){ vP = position;'],
      ['uniform vec3 uRio, uRioBajo, uEspuma, uEntra; uniform float uTiempo; ${RUIDO}', 'uniform vec3 uRio, uRioBajo, uEspuma, uEntra; uniform float uTiempo, uFueraN; ${RUIDO}'], ['c *= .56 + .20*exp(', 'c *= mix(1.45, .5, uFueraN)*.56 + mix(.7, .08, uFueraN)*exp('],
      // El agua, clara y con luz propia; y su red de luz, que tiembla en las paredes.
      ['c = vec3(.012, .045, .085)*(.7 + .8*ruido(p*.9 + w*2.));', `c = vec3(.006, .19, .20)*(.55 + .75*ruido(p*.9 + w*2.));
        { float ce = abs(ruido(p*2.3 + w*1.2 + uTiempo*.07) - .5), cf = abs(ruido(p*3.7 - w - uTiempo*.05 + 5.) - .5); c += vec3(.03, .46, .42)*(smoothstep(.10, 0., ce)*.55 + smoothstep(.07, 0., cf)*.3); }`],
      ['      float lj = length(uLint.xyz - vMundo)', `      { vec3 lp = vec3(${'${X + 4}'}., -.1, 9.) - vMundo; float dp = length(lp); vec2 qp2 = vMundo.y > 3. ? vMundo.xz : vec2(vMundo.x + vMundo.z, vMundo.y*1.1); float r1 = abs(ruido(qp2*1.25 + uTiempo*.10) - .5), r2 = abs(ruido(qp2*2.1 - uTiempo*.08 + 4.) - .5);
        sc += vec3(.05, .72, .66)*(.25 + .75*max(dot(nc, lp/dp), 0.))*(.42 + 1.1*smoothstep(.10, 0., r1) + .6*smoothstep(.08, 0., r2))*7./(5. + dp*dp); }
      float lj = length(uLint.xyz - vMundo)`],
      ["new T.HemisphereLight('#8796d8', '#2d2745', 0.62)", "new T.HemisphereLight('#a9a7c8', '#4a3540', 0.66)"],
    ]), (t) => `import { hoja as hojaDe } from './animales.js';\n${t}\n${lee('volcan-cueva')}`],
    // ── La milpa: un cafetalito ──
    'temporada.js': [pares([
      ['const SURCOS = 4, MATAS = 10,', 'const SURCOS = 4, MATAS = 4,'], ['(i - (MATAS - 1) / 2) * 0.94 + (az() - 0.5) * 0.16', '(i - (MATAS - 1) / 2) * 2.4 + (s - 1.5) * 0.72 + (az() - 0.5) * 0.16'], ['Math.hypot(u - 0.4, v + 0.6) < 0.75 || ', ''], ['W.set(k, k, k))));\n      matas.castShadow', 'W.set(k * 1.16, k * 0.74, k * 1.16))));\n      matas.castShadow'], ['campo.add(suelo = pinta(tierra(cual)));', 'campo.add(suelo = new T.Mesh(tierraDeCafe(cual), mate({}, AL_FAROL))); suelo.castShadow = suelo.receiveShadow = true; farolito ??= (() => { const o = farolDeCafe(); campo.add(o); return o; })();'], ['  function siembra(cual, brote) {', '  let farolito = null;\n  function siembra(cual, brote) {'], ["    if (cual !== 'rastrojo') {\n      const az = semilla(41)", '    {\n      const az = semilla(41)'],
      ["Boolean(faena) && faena !== 'siembra'", "faena === 'tapisca'"], ["(cual === 'tapisca' && falta < 0.3)) continue;", 'u > 3 && v < -1.2) continue; void falta;'], ["k * (cual === 'siembra' ? 0.45 + 0.75 * brote : 1)", "k * (cual === 'siembra' ? 0.8 + 0.3 * brote : 0.94)"], ["cual === 'doblada' || cual === 'tapisca' ? (g / 6.28 - 0.5) * 1.5 : g", 'g'],
      ['new T.InstancedMesh(maiz(cual),', "new T.InstancedMesh(cual === 'siembra' ? almacigo() : cafeto(cual),"], ['mate({ side: T.DoubleSide }), l.length)', 'mate({ side: T.DoubleSide }, AL_FAROL), l.length)'], ['      mono ??= (() => {', '      if (0) mono ??= (() => {'], ['otras: cosecha() }', 'otras: cosechaDeCafe() }'], ['aqui(-MILPA.an / 2 - 1.1, 1.2)', 'aqui(-MILPA.an / 2 - 1.7, 1.5)'], ['aqui(-MILPA.an / 2 - 0.1, MILPA.al / 2 + 0.7)', 'aqui(-MILPA.an / 2 - 0.2, MILPA.al / 2 + 0.9)'],
    ]), (t) => `import { brillo, halos } from './camino.js';\nimport { follaje, sacoDeCafe } from './pueblo.js';\nimport { enLinea, muroSeco } from './escuela.js';\n${t}\n${lee('volcan-cafetal')}`],
    // ── La laguna: la última poza ──
    'laguna.js': [pares([["import { AGUA } from './terreno.js';", "import { AGUA, altura, laguna as contornoDe } from './terreno.js';\nimport { hoja as hojaDe } from './animales.js';"], ['  // Tablas sueltas sobre dos largueros', '  orillaDeCal(m);\n  // Tablas sueltas sobre dos largueros']]), (t) => `${t}\n${lee('volcan-laguna')}`],
    'agua.js': [pares([['vec3 c = mix(fondo, ref, clamp(fr, 0., .62));', `// La laguna del prado es la última poza del volcán: el mismo turquesa, y de noche alumbra un poco.
          float lg = smoothstep(33., 27., abs(P.x - 34.))*smoothstep(76., 82., P.z)*smoothstep(110., 103., P.z); vec3 tq = mix(vec3(.10,.70,.66), vec3(.0,.42,.48), smoothstep(.1, 1.7, hondo));
          fondo = mix(fondo, tq*mix(1., .34, uNoche), lg*.86); fr *= mix(1., .62, lg);
          vec3 c = mix(fondo, ref, clamp(fr, 0., .62));
          { float ce = abs(ruido(P.xz*1.5 + o*.6 + t*.05) - .5); c += lg*(uNoche*vec3(.0,.13,.12) + vec3(.10,.42,.36)*mix(.34, .30, uNoche)*smoothstep(.07, 0., ce)*smoothstep(.0, .5, hondo)); }`]])],
    // ── La escuela ──
    'escuela.js': [pares([
      ["CAL = '#fdf3dd', AZUL = '#3f86c6', AZULO = '#2c649e'", "CAL = '#ffe6b8', AZUL = '#22a19b', AZULO = '#177a7a'"], ["m.bloque(3.1, 0.66, 0.1, '#1f5f8f'", "m.bloque(3.1, 0.66, 0.1, '#14686c'"], ["'#fff8e8', { z: D / 2 - 0.4", "'#fff4dc', { z: D / 2 - 0.4"],
      // El zócalo: piedra de lava en vez de la franja pintada, y las hojas de las ventanas ceden su sitio a la pintura.
      [".caja(W + 0.08, 0.95, D + 0.08, AZUL, { y: 0.47 })", ''], ["m.caja(W + 0.3, 2.4, D + 0.3, '#a89f8d', { y: -1.2 })", "for (const f of [0, 1, 2]) { piedrasE(m, W + 0.14, 0.16 + f * 0.31, D / 2 + 0.03, 0.31, 0.14, az); for (const s of [-1, 1]) m.en({ x: s * (W / 2 + 0.03), ry: s * PI / 2 }, () => piedrasE(m, D, 0.16 + f * 0.31, 0, 0.31, 0.12, az)); } pintada(m, W, D); buganvilia(m, -W / 2 + 0.1, H + 0.15, D / 2 + 0.22, az);\n    m.caja(W + 0.3, 2.4, D + 0.3, '#665962', { y: -1.2 })"],
      ["      for (const k of [-1, 1]) m.bloque(0.5, 1.5, 0.08, AZUL, { x: x + k * 0.95, y: 2.12, z: D / 2 + 0.05, r: 0.025 });\n", ''],
      ["m.bloque(3.3, 0.5, 1.5, '#dcc49a'", "m.bloque(3.3, 0.5, 1.5, '#a89a9c'"], ["bloque(4.1, 0.5, 2.2, '#cdb288'", "bloque(4.1, 0.5, 2.2, '#8f8085'"], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#a89a9c' : '#8f8085'"],
      ["m.caja(an + 0.7, 2.2, 0.5, '#a89f8d', { y: -1.95 })", "m.caja(an + 0.7, 2.2, 0.5, '#665962', { y: -1.95 }); for (const f of [0, 1]) piedrasE(m, an + 0.5, -0.02 + f * 0.31, 0.24, 0.31, 0.1, az);\n    m"], ['  // La pared del mural:', '  andenesDeLava(m, az);\n  // La pared del mural:'],
    ]), (t) => `import { mata } from './pueblo.js';\n${cambia(t, 'import { obra, semilla }', 'import { mezcla, obra, paso, semilla }')}\n${lee('volcan-muros')}\n${lee('volcan-escuela')}`],
    // ── La plaza: adoquín de lava con junta de cal, un maquilishuat en flor y el kiosco de teja ──
    'pueblo.js': [pares([
      ['[-37.5, 111.7, 3.0]', '[-40.2, 113, 3.0]'],
      ['pos = [], col = [], ix = [], c = new T.Color(), n = 5;', 'pos = [], col = [], ix = [], c = new T.Color(), n = 4;'],
      ["k.fillStyle = '#c79560';", "k.fillStyle = '#d9cab0';"], ["['#e4b57f', '#dcab74', '#e9bf8b', '#d8a56c', '#e6ba84', '#cf9d68']", "['#a4969a', '#998a90', '#b0a3a5', '#8f8088', '#a89ba0', '#94868c']"], ["'rgba(255,240,210,.22)'", "'rgba(255,240,225,.20)'"],
      // Los pétalos que caen debajo del árbol.
      ["float mp = ruido(vMundo.xz*.35) + .5*ruido(vMundo.xz*1.1); diffuseColor.rgb *= .90 + .14*mp;", "float mp = ruido(vMundo.xz*.35) + .5*ruido(vMundo.xz*1.1); diffuseColor.rgb *= .90 + .14*mp; { vec2 pc = vMundo.xz*3.6, ce = floor(pc), fr = fract(pc) - .5; float a1 = fract(sin(dot(ce, vec2(12.9, 78.2)))*43758.5), a2 = fract(a1*57.3); vec2 q = fr - (vec2(a2, fract(a1*91.7)) - .5)*.5; float cs = cos(a1*40.), sn = sin(a1*40.); q = vec2(q.x*cs + q.y*sn, (q.y*cs - q.x*sn)*1.9); float cae = smoothstep(9.5, 2., length((vMundo.xz - vec2(-38.6, 95.))*vec2(1., 1.25))); if (a1 > 1. - .62*cae) diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.90,.36,.58), vec3(1.,.66,.80), a2), smoothstep(.24, .17, length(q))); }"],
      ["['#3d7f3f', '#7fb552'], 2, true)", "['#d9629a', '#ffb8d6'], Math.round(r * 10))"], ['[[4.1, 4.7, 2.5, 0.62], [4.5, 4.45, 2.2, 0.42], [3.75, 4.95, 2.85, 0.4]]', '[[3.7, 5.05, 2.35, 1.2], [4.75, 4.95, 2.1, 0.8], [2.75, 5.3, 1.9, 0.92], [3.6, 5.7, 1.7, 0.86]]'], ["['#3d7f3f', '#7fb552'], i + Math.round(a * 3), i > 0)", "[['#d4568f', '#ffa9cc'], ['#e06ba2', '#ffc2dc'], ['#c94a86', '#f895c0']][i % 3], i + Math.round(a * 3), i > 0)"],
      ["const c = i % 2 ? '#fff3dc' : i % 4 ? AZO : AZ, geo", "const c = i % 2 ? '#dd6a48' : i % 4 ? '#c1492f' : '#cf5638', geo"],
    ])],
    // Quien toca se corre dos metros hacia la torre, y la osezna se para en otro punto de la fuente: ya no le tapan la guitarra ni se tapan entre ellos. La banca de delante va pegada a la orilla, detrás de por donde pasa el cartero.
    'vida.js': [pares([["pon('musico', -52.4, PISO, 101.2,", "pon('musico', -54.6, PISO, 102,"], ['brinca: true, delante: 5.2', 'brinca: true, delante: 9']])],
    'camina.js': [pares([['[-37.5, 111.7, 0.9]', '[-40.2, 113, 0.9]']])], 'a-gatas.js': [pares([['[-37.5, 111.7]', '[-40.2, 113]']])], 'paseo.js': [pares([['[-37.5, 111.7, 1.4]', '[-40.2, 113, 1.4]']])],
    // El río baja con el color de la laguna.
    'montar.js': [pares([
      // «Plaza»: un poco más atrás y con más lente. Los osos salen igual de grandes, y el patio del café entra entero, con quien lo rastrilla.
      ['{ p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 }', '{ p: [-37.4, 14.4, 141], o: [-39.2, 1.9, 100], fov: 34 }'],
      // «Cumbre»: los tres sentados en su repisa, la laguna al lado y la bandera arriba. Con la cámara de hoy no salían.
      ['return { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2, 8], fov: 28 };', 'return { p: [-6, 31, 41], o: [9.4, 41, -4], fov: 46 };'],["['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);", "['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);\n    for (const k of ['uRio', 'uRioBajo']) { const c = UA[k].value; c.setRGB(c.r * 0.8, Math.max(c.g, c.b * 0.94), c.b * 0.84); }"]])],
    // ── La maqueta: el corte enseña de qué está hecha la tierra. Zacate, ceniza, tierra de café, una capa de pómez, basalto en columnas y, abajo, una veta de lava que alumbra poquito ──
    'maqueta-corte.js': [pares([
      ['vec3 negra = vec3(.150, .090, .055), barro = vec3(.420, .205, .095), clara = vec3(.560, .380, .205), roca = vec3(.262, .252, .262);', 'vec3 negra = vec3(.120, .070, .060), barro = vec3(.360, .135, .070), clara = vec3(.700, .560, .400), roca = vec3(.190, .160, .185);'],
      ['c *= .86 + .24*g; c *= 1. -', `// Las columnas de basalto: de pie, cada una con su tono y su junta.
      float col = a*.62 + (ruido(vec2(a*.23, vMundo.y*.16)) - .5)*.5, cu = floor(col), jx = abs(fract(col) - .5), bas = smoothstep(9.5, 9.7, y)*step(vCorte.y, 1.5);
      c *= mix(1., (.74 + .62*azar1(vec2(cu, 3.)))*(1. - .55*smoothstep(.40, .47, jx))*(1. - .30*smoothstep(.44, .5, abs(fract(vMundo.y*.34 + azar1(vec2(cu, 8.))) - .5))), bas);
      // La veta de lava: entra por debajo de las columnas, se adelgaza y se pierde.
      float vy = vMundo.y - (-11.0 + (ruido(vec2(a*.055, 21.)) - .5)*3.4 + (ruido(vec2(a*.3, 5.)) - .5)*.7), gv = .16 + .50*smoothstep(.36, .72, ruido(vec2(a*.045, 31.))), ve = smoothstep(gv, gv*.35, abs(vy))*smoothstep(.34, .46, ruido(vec2(a*.045, 31.)));
      lava = ve; c = mix(c, mix(vec3(.62, .09, .02), vec3(1., .52, .10), smoothstep(gv*.7, 0., abs(vy) + (g - .5)*.2)), ve); c += vec3(.30, .06, .01)*exp(-abs(vy)*1.1)*smoothstep(.34, .5, ruido(vec2(a*.045, 31.)))*(1. - ve)*.6;
      c *= .86 + .24*g; c *= 1. - (1. - bas)*`],
      ['hay = step(.52, azar1(i + 5.))*step(2.3, y);', 'hay = step(.52, azar1(i + 5.))*step(2.3, y)*(1. - bas);'],
      ["cabeza: `varying vec2 vCorte;", "cabeza: `varying vec2 vCorte; float lava = 0.;"],
      ["mix(outgoingLight, diffuseColor.rgb*mix(.92, .8, uNoche), .72);'", "mix(outgoingLight, diffuseColor.rgb*mix(.92, .8, uNoche), .72); outgoingLight += diffuseColor.rgb*lava*mix(.35, .9, uNoche);'"],
    ])],
    // ── Las piedras sueltas del prado, de la laguna y de la boca de la cueva: lava ──
    'vegetacion.js': [pares([["import { enEscuela, enLosas } from './escuela.js';", "import { enAnden, enEscuela, enLosas } from './escuela.js';"], ['if (enBeneficio(x, z, r * s) ||', 'if (enBeneficio(x, z, r * s) || enAnden(x, z, r * s) ||'], ["['#93a5ad', '#7d929e', '#a3aca6'][i % 3]", "['#6d6067', '#7f7177', '#8f8085'][i % 3]"], ["['#a9b4b2', '#93a3a8', '#bfc3b6']", "['#7f7177', '#6d6067', '#968a8e']"], ["0.28 + az() * 0.45, '#a9aea2'", "0.28 + az() * 0.45, '#8a7d82'"], ["p.z, s, '#8d8fa6'", "p.z, s, '#6f646c'"]])],
    'boca-cueva.js': [(t) => t.replaceAll('#74899a', '#6d6067').replaceAll('#6b8294', '#5d5359').replaceAll('#8197a6', '#7f7177').replaceAll('#1f3142', '#2a2028')],
    'camino.js': [pares([["az() < 0.5 ? '#8197a6' : '#6b8294'", "az() < 0.5 ? '#7f7177' : '#625760'"]])],
  };
};
