// Los once sitios del Modo ambiental. Cámaras: las de tomas/sitios.json son la propuesta. Aquí va lo que había que diseñar para que ninguno sea el del valle: la cueva, la playa, lo de atrás y la maqueta.
export default ({ mas, entre, pares, cambia }) => {
  // ── La cueva: el hueco bajo el caparazón. Mismos puntos, misma cámara, mismo farolero; cambian la roca, el piso y los cristales. ──
  mas({ 'cueva.js': [
    pares([
      ["import { roca } from './camino.js';", "import { roca } from './camino.js';\nimport { conchaPorDentro, coralVivo, lajas, nadadora, pisoDeArena, rincones } from './sitios-cueva.js';"],
      ['(fbm(i * 0.42 + 3, z * 0.33 + 8, 3) - 0.5) * 0.52;', '(fbm(i * 0.3 + 3, z * 0.2 + 8, 2) - 0.5) * 0.16;'], // la concha es lisa: la pared casi no se mete
      ["cr = { p: [], c: [] }", "cr = { p: [], c: [], n: [] }"],
    ]),
    (t) => entre(t, '  // ── La roca ──', '  // Donde nace cada cristal,', '  const va = paseo(ANDA, VEL);\n  conchaPorDentro(m, ANCHA, ALTA, bulto);\n  pisoDeArena(m, suelo, enPoza, alCamino);\n  lajas(m, va, az);\n  rincones(m, suelo, angosta);\n'),
    (t) => entre(t, '  const racimo = (cual,', '  return { e, G, u, m, va,', '  const racimo = (cual, base, menos = 1) => coralVivo(cr, cual, base, menos);\n'),
    pares([
      ["m.pon(roca(3), TONOS[1], {", "m.esfera(1, ['#7a6390', '#b190a6'], {"],
      ["m.pon(cono(1.25 * s, 1.9 * s), TONOS[0], {", "m.torno([[0, 0], [1.25 * s, 0], [1.1 * s, 0.35 * s], [0.6 * s, 1.1 * s], [0, 1.9 * s]], '#7a6390', {"],
      [".pon(roca(7), TONOS[4], {", ".esfera(1, '#6d5a86', {"],
      ["  g.computeVertexNormals();\n  if (hay)", "  g.setAttribute('normal', new T.Float32BufferAttribute(cr.n, 3));\n  if (hay)"],
      // El coral alumbra por las puntas, y la rama se oscurece hacia el pie.
      ['.62*pow(1. - vC.y, 1.6)', '.78*pow(vC.y, 1.5)'], ['c = vCol*(.07 + .13*vC.z);', 'c = vCol*(.16 + .05*vC.z);'], ['+ .34*vC.z) + claro*vVivo', '+ .16 + .12*vC.z) + claro*vVivo'], ['smoothstep(.54, .82, veta)*.42', 'smoothstep(.60, .86, veta)*.20'],
      // El agua manda sus reflejos al techo: una red de luz que se mueve despacio, más viva encima de la poza.
      ['      outgoingLight += diffuseColor.rgb*sc;', `      { vec2 q = vMundo.xz*1.05 + vMundo.y*vec2(.55, -.42); float a = ruido(q + vec2(uTiempo*.16, uTiempo*.11)), b = ruido(q*1.7 - vec2(uTiempo*.13, uTiempo*.19) + 6.), v1 = abs(a - .5 + (b - .5)*.45), v2 = abs(b - .5 + (a - .5)*.3), re = max(smoothstep(.07, .0, v1)*smoothstep(.02, .3, v2), smoothstep(.06, .0, v2)*smoothstep(.02, .3, v1)*.8);
        float cae = exp(-pow(length((vMundo.xz - vec2(\${X}. + 3.2, 8.4))/vec2(7.2, 8.)), 2.))*smoothstep(1.2, 3.2, vMundo.y); outgoingLight += (vec3(.10, .62, .58)*.5 + diffuseColor.rgb*.7)*re*cae*(.75 + .25*sin(uTiempo*.5)); }
      outgoingLight += diffuseColor.rgb*sc;`],
      // La poza brilla: el borde y unas nubecitas de luz que despiertan donde se mueve el agua.
      ['        float fr = .25 + .75*pow(1. - max(R.y, 0.), 3.);', `        float fr = .25 + .75*pow(1. - max(R.y, 0.), 3.);
        { vec2 pe = (p - vec2(\${X}. + \${(POZA[0] * angosta + (1 - angosta) * 0.9).toFixed(3)}, \${POZA[1].toFixed(2)}))/vec2(\${(POZA[2] * angosta).toFixed(3)}, \${POZA[3].toFixed(2)}); float e = length(pe) + (ruido(p*.8 + 3.) - .5)*.3, nu = ruido(p*1.1 + w*2. + uTiempo*.05), pu = azar1(floor(p*9.)), pt = length(fract(p*9.) - .5);
          c += vec3(.05, .62, .60)*(smoothstep(.62, 1.02, e)*.75 + .28*smoothstep(.45, .8, nu)) + vec3(.35, 1., .86)*step(.86, pu)*smoothstep(.28, .05, pt)*smoothstep(.35, .7, nu)*(.55 + .45*sin(uTiempo*1.3 + pu*70.)); }`],
      ["  const contra = new T.DirectionalLight('#fff', 1)", "  const nada = new T.Mesh(nadadora().geometria(), mate({}, { seco: true, brillo: 'outgoingLight += diffuseColor.rgb*vec3(.42, .62, .60);' })); nada.scale.setScalar(1.05); G.add(nada);\n  const contra = new T.DirectionalLight('#fff', 1)"],
      ["new T.HemisphereLight('#8796d8', '#2d2745', 0.62)", "new T.HemisphereLight('#9db4e6', '#3a3358', 0.82)"],
      ['      G.updateMatrixWorld();\n      s.suelto', '      { const a = t * 0.26 + 2.2, rx = 1.75 * angosta, cx = POZA[0] * angosta + (1 - angosta) * 0.9; nada.position.set(cx + cos(a) * rx, AGUA + 0.02 + 0.02 * sin(t * 1.7), POZA[1] - 0.1 + sin(a) * 2.1); nada.rotation.set(0.05 * sin(t * 1.7), atan2(-sin(a) * rx, cos(a) * 2.1), 0.1 * sin(t * 1.7)); }\n      G.updateMatrixWorld();\n      s.suelto'],
      ['const { sin, cos, PI, hypot, abs, min, max, floor } = Math;', 'const { atan2, sin, cos, PI, hypot, abs, min, max } = Math;'],
    ]),
  ] });
  // ── Lo de atrás y los costados: donde el caparazón se apoya ya no hay zacate. Arena en lo tendido y piedra de coral, en capas, en lo empinado. ──
  mas({ 'suelo.js': [
    ['are = max(are, (1. - roca)*smoothstep(8., 20., P.z));', 'are = max(are, 1. - roca);'],
    ['      float moj = max(-vZona.y, 0.);', `      { float ris = smoothstep(.13, .30, inc + (hf - .5)*.08)*smoothstep(1.0, 3.2, P.y)*(1. - cu)*max(smoothstep(26., 8., P.z), smoothstep(-13., -21., P.x)*smoothstep(37., 27., P.z)), ca = P.y*.42 + ruido(P.xz*.12)*1.6 + (bn - .5)*.35, fr = fract(ca);
        vec3 pc = mix(vec3(.72,.42,.33), vec3(.90,.66,.48), smoothstep(.0, .6, fr)); pc = mix(pc, vec3(.96,.84,.68), smoothstep(.70, .86, fr)*smoothstep(1., .94, fr)); pc = mix(pc, vec3(.62,.40,.50), .55*smoothstep(.5, .75, ruido(P.xz*.09 + floor(ca)*3.7))); c = mix(c, pc*(.88 + .2*an), ris); }
      float moj = max(-vZona.y, 0.);`],
  ] });
  // ── La playa de atrás ──
  mas({ 'playa.js': [pares([
    ["y: arena(-85.6, -49.8) + 0.24, z: -49.6", "y: arena(-85.6, -49.8) - 0.06, z: -49.6"], // la lancha varada, asentada en la arena, con las bancas adentro del casco y el remo echado sobre ellas
    ["[[-1.2, 1.5], [0.2, 1.7]]", "[[-1.2, 1.14], [0.2, 1.42]]"],
    ["m.tubo([[-1.9, 0.85, 0.75], [0.2, 0.8, 0.95], [2.6, 0.78, 1.05]], 0.04, '#c98f56', { n: 6, tramos: 6 }).bloque(0.8, 0.05, 0.3, '#e8a33a', { x: 2.8, y: 0.78, z: 1.06, r: 0.02 });", "m.tubo([[-1.7, 0.66, -0.3], [0.2, 0.64, 0.06], [1.2, 0.72, 0.22]], 0.04, '#c98f56', { n: 6, tramos: 6 }).bloque(0.8, 0.05, 0.3, '#e8a33a', { x: 1.4, y: 0.745, z: 0.26, ry: -0.17, rz: 0.1, r: 0.02 });"],
    ["const SECA = tinta('#b7a084'), OSCURA = tinta('#957f69'), MOJADA = tinta('#5b4f48'), FONDO = tinta('#5d7d78');", "const SECA = tinta('#e2c394'), OSCURA = tinta('#cda874'), MOJADA = tinta('#94754f'), FONDO = tinta('#5fa39a');"],
    ["const PI1 = '#cdbb98', PC = '#e4d6b6', PO = '#b09c78'", "const PI1 = '#dfb99e', PC = '#f3e2c8', PO = '#c99a84'"],
    ["const roca = ['#7d828c', '#92959b', '#6f747f', '#a09f9c'];", "const roca = ['#d2a890', '#e2b9a0', '#b98a80', '#ecd6bc'];"],
    ["else if (f < 0.86) P.mata(m, x, y, z, 0.62 + az() * 0.4, az, ['#7fae5a', '#9cc466', '#6a9f58']);", "else if (f < 0.86) m.en({ x, y: y + 0.02, z, s: 1.05 + az() * 0.4, ry: az() * 6 }, () => bejucoDePlaya(m, az));"],
    // La boca del túnel, con su ceja de concha; y en la arena, las tablas y tres nidos marcados, lejos de donde juega la gente.
    ["    m.caja(R * 2, y0 + H + 4, 0.1, '#0d0a14'", "    cejaDeConcha(m, y0 + H + 1.4);\n    m.caja(R * 2, y0 + H + 4, 0.1, '#0d0a14'"],
    ["  // Conchas, estrellas y un coco caído.", "  m.en({ x: -54.4, z: -47.0 }, () => tablas(m, (d) => arena(-54.4 + d, -47)));\n  [[-46.4, -39.6, '#f0705a'], [-49.8, -41.4, '#25a79c'], [-43.6, -43.0, '#ffce6a']].forEach(([x, z, c]) => m.en({ x, y: arena(x, z), z }, () => nido(m, c)));\n  // Conchas y un coco caído."],
    [(() => "  for (const [x, z, c] of [[-74.6, -42.9, '#ff8a5a'], [-52.4, -40.2, '#ffb04a']])")(), "  for (const [x, z, c] of [])"], // estrellas de mar, solo la de ella y la de «Tú»
  ]), (t) => `import { bejucoDePlaya, cejaDeConcha, nido, tablas } from './sitios-playa.js';\n${t}`], 'camino.js': [
    (t) => `import { llanoDeMarea } from './sitios-playa.js';\n${t}`, ['laMarina()); const f = ', 'laMarina(), llanoDeMarea(altura)); const f = '],
    // La nubecita propia quedaba a ras del mar y de lado parecía un huevo: sube, se aleja y lleva compañía.
    ['algodon([[92, 21, -40, 5]])', 'nubeBaja(120, 52, -122)'],
    // Siete bultos que se enciman, con la panza pareja: ninguno queda suelto a un lado como un huevo.
    ['const nubesPropias = ', "const nubeBaja = (x, y, z) => { const m = new Modelo(); for (const [a, b, r, d] of [[0, 0, 6.6, 0], [6.4, -1.5, 5, 1], [-6.2, -1.7, 4.8, 0.6], [11.6, -3, 3.5, 0], [-11.2, -3.1, 3.4, 1], [3.2, 2.6, 4.6, -1], [-3, 1.9, 4.5, -0.6]]) m.esfera(r, ['#c9dfe6', '#ffffff'], { x: x + a, y: y + b, z: z + d, sy: 0.74, n: 18 }); return new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = mix(outgoingLight, mix(vec3(.96,.99,1.), vec3(.21,.29,.56), uNoche), mix(.42, .72, uNoche));' })); };\nconst nubesPropias = "],
  ] });
  // ── La maqueta: marco de madera lavada con soga y conchas, corte de playa y, atrás, cocoteros y uva de playa donde había pinos y árboles de otoño. ──
  mas({ 'maqueta.js': [pares([
    ["import { enClaro } from './visitas.js';", "import { enClaro } from './visitas.js';\nimport { marcoDeMar } from './sitios-maqueta.js';"],
    ["'#6d4128', [90, 1, 0]", "'#8a7359', [90, 1, 0]"], ["'#8a5634', [90, 2, 0]", "'#c3a988', [90, 2, 0]"], ["'#a87a52', [27, 3, 0]", "'#cdb79a', [27, 3, 0]"],
    ['    G.add(...tierra, roca, tunel,', '    G.add(marcoDeMar(contorno, [[BORDE, 1], [BORDE_FARO, 0.6]], HONDO + 1.5), ...tierra, roca, tunel,'],
  ])], 'maqueta-corte.js': [pares([
    // Las capas: arena suelta, arena con conchas, piedra de coral, arena vieja y la roca azul del fondo.
    ['vec3 negra = vec3(.150, .090, .055), barro = vec3(.420, .205, .095), clara = vec3(.560, .380, .205), roca = vec3(.262, .252, .262);', 'vec3 negra = vec3(.80, .62, .38), barro = vec3(.70, .36, .26), clara = vec3(.86, .68, .47), roca = vec3(.135, .29, .36);'],
    ['vec3 filo = mix(mix(vec3(.170, .330, .105), vec3(.46, .36, .13), uSeca), vec3(.74, .60, .38), bajoAgua);', 'vec3 filo = mix(vec3(.93, .80, .56), vec3(.74, .60, .38), bajoAgua) + 0.*uSeca;'],
    ['mix(vec3(.62, .57, .50), vec3(.36, .37, .41), r.y)', 'mix(vec3(.98, .92, .80), vec3(.95, .62, .52), r.y)'],
  ])], 'espalda.js': [pares([
    ["import { mata, pino, redondo, siembra } from './vegetacion.js';", "import { siembra } from './vegetacion.js';\nimport { cocoteroDeMesa } from './sitios-maqueta.js';\nimport { piedraDeCoral, rinonina, uvaBaja } from './pueblo-costa.js';"],
    ["const VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c'], OTONO = ['#ffb53d', '#f5a02e', '#ffc85c'];", "const VERDES = ['#7fa860', '#8fb56a', '#6f9f66', '#9dbb68', '#78a672'], OTONO = ['#b99a58', '#a9a35c', '#c08f5a'];"],
    ["C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.56 + az() * 0.24).getStyle(), 0.95 + az() * 0.42]", "C.setScalar(0.86 + az() * 0.14).getStyle(), 0.95 + az() * 0.42]"],
    ["az() < 0.12 ? '#e9b24a' : VERDES[i % 5]]);", "VERDES[i % 5]]);"], ["['#93a5ad', '#7d929e', '#a3aca6'][i % 3]", "['#e2b9a0', '#cfa992', '#ecd6bc'][i % 3]"],
    ["siembra(pino(7), hojasMate(), pinos), siembra(redondo(3), hojasMate({ seco: 0.34 }), arboles), siembra(mata(true), hojasMate({ seco: 0.62 }), matas, { sombra: false }), siembra(roca(2), mate(), piedras, { ladeo: 0.6 })", "siembra(cocoteroDeMesa(), hojasMate(), pinos), siembra(uvaBaja(3), hojasMate({ seco: 0.34 }), arboles, { ladera: 0.7 }), siembra(rinonina(), hojasMate({ seco: 0.62 }), matas, { sombra: false, ladera: 1 }), siembra(piedraDeCoral(2), mate(), piedras, { ladeo: 0.6 })"],
    ["import { roca } from './camino.js';\n", ''],
    ["if (y < 0.7 || y > 31 ||", "if (hypot((x - 3) / 45, (z + 8) / 46) < 1 || y < 0.7 || y > 31 ||"], // nada crece encima de ella
    ["if (y < 0.05 || y > 30 ||", "if ((atras && hypot((x - 3) / 45, (z + 8) / 46) < 1) || y < 0.05 || y > 30 ||"],
  ])] });
  void cambia;
};
