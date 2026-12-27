// (Boceto 56) Los pinares: su suelo, su plaza, sus casas y su escuela. «Cada valle debe tener su propia ilustración»: aquí se cambia lo que en `m-pinares-b` seguía siendo del valle de siempre. Lo llama pinares.mjs.
const LIGERA = (t) => `${t}\nexport function estatuaLigera(quien, k = 0.26) { const d = calidad.detalle, de = moldes.get(quien); calidad.detalle = k; moldes.delete(quien); const r = estatua(quien); calidad.detalle = d; de ? moldes.set(quien, de) : moldes.delete(quien); return r; }`;
import { FAROL_APARTE } from './farol-aparte.mjs';
import { conTuDe } from './tu-en-mapa.mjs';
export function mundoDePinares(mas, { lee, pares, cambia, V }) {
  const quita = (t, de, hasta) => { const i = t.indexOf(de); if (i < 0) throw new Error(`no encuentro ${de}`); const j = t.indexOf(hasta, i); if (j < 0) throw new Error(`no encuentro el final de ${de}`); return t.slice(0, i) + t.slice(j + hasta.length); };
  mas('m-pinares-b', {
    'terreno.js': [pares([
      ['const base = (x, z) => {', 'const base0 = (x, z) => {'],
      ['export const ANCHO = 1.15;', `const base = (x, z) => { const h = base0(x, z); return HAY_T ? terraza(x, z, h) : h; };\n${lee('pinares-terrazas')}\nexport const ANCHO = 1.15;`],
      ['// La laguna y su playa, en planta.', 'HAY_T = 1;\n// La laguna y su playa, en planta.'],
      ['  let alli = 0; // la altura', '  puntosDeTerrazas(pone, libre);\n  let alli = 0; // la altura'],
      ['zona.set([arena, senda - mojada, huerto, farol], i * 4);', 'zona.set([arena, senda - mojada, huerto - mascaraT(x, z), farol], i * 4);'],
      ['(FORMA.claros ?? []).some(([a, b, r, L = 1]) => Math.hypot((x - a) / L, z - b) < r)', '(HAY_T && mascaraT(x, z) > 0.2) || Math.hypot(x - 4.6, z - 99) < 6.4 || (FORMA.claros ?? []).some(([a, b, r, L = 1]) => Math.hypot((x - a) / L, z - b) < r)'],
    ])],
    'suelo.js': [pares([
      ['vZona.z*.85);', 'max(vZona.z, 0.)*.85);\n      float ter = smoothstep(.12, .3, -vZona.z);'],
      ['*smoothstep(8., 13., P.y);', '*smoothstep(8., 13., P.y)*(1. - smoothstep(.12, .3, -vZona.z));'],
      // El muro de cada terraza: piedra seca, con sus juntas y su musgo.
      ['      float are = vZona.x*(1. - roca);', `      { vec3 an5 = abs(nm); float us = an5.x > an5.z*1.2 ? P.z + 40. : P.x; vec3 g5 = lascas(vec2(us*1.5, P.y*2.35)); float gg = fwidth(g5.z), par = ter*smoothstep(.86, .70, fn.y);
        vec3 pie = mix(vec3(.17,.17,.165), vec3(.40,.385,.34), g5.x); pie = mix(pie, vec3(.33,.27,.21), step(.8, g5.y)*.6); pie *= mix(1., .38, smoothstep(.14 + gg, .02, g5.z)/(1. + gg*3.));
        float mus = smoothstep(.42, .60, ruido(vec2(us*.42, P.y*.7) + 3.)*.62 + ruido(vec2(us*2.6, P.y*3.) + 9.)*.38); pie = mix(pie, mix(vec3(.06,.15,.045), vec3(.17,.30,.075), ruido(vec2(us*1.3, P.y*1.6) + 5.)), mus*.92);
        c = mix(c, pie, par); }
      float are = vZona.x*(1. - roca);`],
    ])],
    // Las ventanas de todo el pueblo: papel y celosía. De día son claras; de noche se encienden como las de siempre.
    // Las losas del camino van en su propia malla, sin sombra: pegadas al suelo no se les nota, y es lo que más pesa.
    // El oficio de cada quien, junto a los de los vecinos. Quien lleva algo con las dos patitas no mueve los brazos al respirar.
    'gestos.js': [['  const OFICIO = {\n', `  const OFICIO = {\n${lee('pinares-oficios')}`], ["['panadera', 'maestra', 'musico'].includes(quien), bajo", "['panadera', 'maestra', 'musico', 'pinonero', 'papelera'].includes(quien), bajo"]],
    'utileria.js': [['export const UTILERIA = {', `${lee('pinares-cosas')}\nexport const UTILERIA = {\n  ...DE_LOS_PINARES,`]],
    // La caída de la garganta queda entre paredes en sombra: de noche no brilla como la de la quebrada.
    'camino.js': [['gl_FragColor = vec4(conNiebla(c, vMundo), 1.);', 'c *= mix(vec3(1.), vec3(.36,.42,.60), uNoche*smoothstep(17., 19., vMundo.y)*step(25., vMundo.x)); gl_FragColor = vec4(conNiebla(c, vMundo), 1.);'], (t) => { const i = t.indexOf('export function refugios() {'), a = t.indexOf('  empedrado(', i), j = t.indexOf('\n', a), k = t.indexOf('  malla.castShadow = malla.receiveShadow = true;\n', j), fila = t.slice(a, j); if (i < 0 || a < 0 || k < 0 || !/, m\);$/.test(fila)) throw new Error('no encuentro el empedrado'); return `${t.slice(0, a)}  const losas_ = new Modelo();\n${fila.replace(/, m\);$/, ', losas_);')}${t.slice(j, k)}  { const l = new T.Mesh(losas_.geometria(), malla.material); l.receiveShadow = true; malla.add(l); }\n${t.slice(k)}`; },
      (t) => { const i = t.indexOf('export function ventana(m, v, x, y, z, w, h, marco, o = {}) {'), j = t.indexOf('\n}\n', i); if (i < 0) throw new Error('no encuentro la ventana'); return `${t.slice(0, i)}export function ventana(m, v, x, y, z, w, h, marco, o = {}) {
  void marco; const M = '#3f281f'; m.en({ x, y, z, ry: o.ry || 0 }, () => {
    for (const s of [-1, 1]) m.caja(w + 0.26, 0.12, 0.16, M, { y: (s * h) / 2 }).caja(0.12, h, 0.14, M, { x: (s * w) / 2 }); for (const k of [-0.25, 0.25]) m.caja(0.045, h, 0.09, M, { x: k * w }); for (const k of [-0.17, 0.17]) m.caja(w, 0.045, 0.09, M, { y: k * h });
  });
  const antes = v.m; v.m = m.m.clone(); v.en({ x, y, z, ry: o.ry || 0 }, () => v.caja(w, h, 0.05, '#ffe3a6')); v.m = antes;
}
${t.slice(j + 3)}`; }],
    'pueblo.js': [
      (t) => ['function fuente(m, X, Z) {', 'export function farol(m, v, x, z, hal) {', 'export function maceta(m, x, y, z, s, az) {', 'function bici(m, x, z, ry) {', 'function kiosco(m, v, X, Z) {'].reduce((q, f) => quita(q, f, '\n}\n'), t),
      (t) => { const a = '  m.en({ x: -29.4, y: PISO, z: 97.4, ry: 0.06 }, () => {', i = t.indexOf(a), b = '  for (const [x, z, ry] of [[-41.6, 98.4, 0]', j = t.indexOf(b, i), k = t.indexOf('\n  });\n', j), fila = t.slice(j, t.indexOf('() => {', j)); if (i < 0 || j < 0) throw new Error('no encuentro el puesto'); return `${t.slice(0, i)}  { const d = { x: -29.4, y: PISO, z: 97.4, ry: 0.06 }; m.en(d, () => v.en(d, () => puesto(m, v))); }\n${fila}() => banco(m));\n${t.slice(k + 7)}`; },
      // El adoquín, por laja; y el bordillo, de la misma piedra.
      (t) => { const i = t.indexOf("  k.fillStyle = '#c79560';"), j = t.indexOf('  const t = new T.CanvasTexture(c);', i); if (i < 0 || j < 0) throw new Error('no encuentro el adoquín'); return `${t.slice(0, i)}  lajas(k, 512);\n${t.slice(j)}`; },
      (t) => { let i = 0; return t.replace(/zoc: '#[0-9a-f]{6}'/g, () => `zoc: '${['#8f8d84', '#7c7b74', '#a3a095'][i++ % 3]}'`).replace(/(const fila = \[)([\s\S]*?)(\n  \];)/, (_, a, b, d) => a + b.replace(/('#[0-9a-f]{6}'), '#[0-9a-f]{6}'/g, (__, c) => `${c}, '${['#8f8d84', '#7c7b74', '#a3a095'][i++ % 3]}'`) + d); },
      pares([
        ["az() < 0.5 ? '#cdbb98' : '#b9a684'", "['#8f8d84', '#a3a095', '#b3ae9f'][Math.floor(az() * 3)]"], ['  bordilloDeCalle(m);\n', '  bordilloDeCalle(m); gradas(m, curva);\n'],
        ['  bici(m, -24.1, 97.0, 0.12);', '  armazon(m, v, -24.1, 97.0, 0.12);'], ['EDIFICIO.pinar(m, v,', 'EDIFICIO.pinares(m, v,'], ['const EDIFICIO = {\n', `const EDIFICIO = {\n${lee('pinares-reloj')}`],
        // Las casas: sin contraventanas, puerta recta, chimenea de piedra y crisantemos en la ventana.
        ["semi: 2, postigos: '#fff4de', pc: '#8a5230'", "semi: 2, pc: '#7a4a2c'"], ["color: '#4f9fd6'", "color: '#ecd9b4'"], ["color: '#f2bd4c'", "color: '#e6c9a0'"], ["color: '#fbeedb'", "color: '#f4ead2'"], ['semi: 3, arcoP: true, pc: TEAL', "semi: 3, pc: '#8a5a38'"], ['puertaEn: -1.65, pc: TEAL', "puertaEn: -1.65, pc: '#7a4a2c'"],
        ["arcoP: i % 2 === 1, pc: i % 3 === 1 ? TEAL : i % 3 ? '#7d3a4c' : MAD, postigos: i % 2 ? null : '#fff4de'", "pc: i % 3 === 1 ? '#8a5a38' : i % 3 ? '#6b3f2a' : '#7a4a2c'"],
        ["0.72, '#c9714c'", "0.72, '#8f8d84'"], ["0.92, '#8f4530'", "0.92, '#7c7b74'"], ["'#5d2f22', { x: chimenea", "'#55544e', { x: chimenea"], ["m.bloque(1.25, 0.28, 0.36, '#a8512f'", "m.bloque(1.25, 0.28, 0.36, '#5a3a2b'"],
        ["flores = ['#f2584e', '#ffd05e', '#f58db0']", "flores = ['#f2a13c', '#fff1d8', '#c9485e']"], ["i % 2 ? '#3f8f4c' : '#57a855'", "i % 2 ? '#2f6f45' : '#5f9a4a'"],
        ["pan, '#c13f2c', '#f0b94e', true);", "pan, '#3f281f', '#c4472c', true); cortinilla(m, 0, 2.22, d / 2 + 0.34, 1.5, '#c4472c');"], ["maceta(m, 2.45, 0, d / 2 + 0.55, 0.95, az);", "maceta(m, 2.45, 0, d / 2 + 0.55, 0.95, az); cortinilla(m, 0, 2.2, d / 2 + 0.34, 1.4, '#4a5f8f');"], ["}, '#1b7f78', '#f0b94e', false);", "}, '#3f281f', '#5e633b', false);"],
        ["m.bloque(2.7, 1.5, 0.14, '#1d7f80'", "m.bloque(2.7, 1.5, 0.14, '#4b3026'"], ["v.caja(2.4, 1.15, 0.06, '#2f6470'", "v.caja(2.4, 1.15, 0.06, '#ffe3a6'"], ["2.9, 1.0, [TEAL, '#fff4de']);", "2.9, 1.0, ['#40508c', '#f2e3c4']);"],
        // Las guirnaldas: farolitos de papel, menos y más grandes.
        ['[-36.9, Y + 3.9, 95.7], 0.55, 9)', '[-36.9, Y + 3.9, 95.7], 0.55, 6)'], ['[-29.1, Y + 3.9, 95.6], 0.75, 12)', '[-29.1, Y + 3.9, 95.6], 0.75, 8)'], ['[-22.4, Y + 3.9, 97.3], 0.65, 11)', '[-22.4, Y + 3.9, 97.3], 0.65, 7)'], ['[-47.6, Y + 3.9, 95.6], 0.2, 4)', '[-47.6, Y + 3.9, 95.6], 0.2, 2)'],
        ["bm.esfera(0.1, BC[i % 4], { x, y, z, sy: 1.3, n: 7, m: 6 })", "bm.esfera(0.17, BC[i % 4], { x, y: y - 0.06, z, sy: 1.12, n: 9, m: 6 })"], ["const BC = ['#ffd27a', '#ff9e6b', '#fff0c0', '#ffb84d']", "const BC = ['#ffd991', '#ff9468', '#fff0c8', '#ffb84d']"],
        ["i % 2 ? '#e3d3ad' : '#d3c19a', { x: xx,", "i % 2 ? '#a3a095' : '#8f8d84', { x: xx,"],
      ]),
      (t) => `${t}\n${lee('pinares-plaza')}`],
    'escuela.js': [pares([
      ['for (let i = 0; i < 6; i++) { const [x, z] = deEscuela(sin(i * 1.4) * 0.25, 4.95 + i * 1.02);', 'for (let i = 0; i < 3; i++) { const [x, z] = deEscuela(sin(i * 1.4) * 0.1, 5.1 + i * 1.1);'], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#a3a095' : '#8f8d84'"],
      ["caja(W, H, D, CAL, { y: H / 2 }).caja(W + 0.08, 0.95, D + 0.08, AZUL, { y: 0.47 }).caja(W + 0.12, 0.09, D + 0.12, '#fffaf0', { y: 0.97 });", "caja(W, H, D, CAL, { y: H / 2 }).caja(W + 0.08, 1.35, D + 0.08, '#5a3a2b', { y: 0.67 }).caja(W + 0.14, 0.14, D + 0.14, '#c4472c', { y: 1.38 }).caja(W + 0.14, 0.2, D + 0.14, '#3f281f', { y: H - 0.1 });\n    for (const x of [-1, -0.52, 0.52, 1]) for (const z of [-1, 1]) m.caja(0.2, H, 0.2, '#3f281f', { x: (x * W) / 2, y: H / 2, z: (z * D) / 2 }); for (let i = 0; i < 9; i++) m.caja(0.03, 1.2, 0.03, '#3f281f', { x: -3.5 + i * 0.875, y: 0.68, z: D / 2 + 0.05 });"],
      ["      for (const k of [-1, 1]) m.bloque(0.5, 1.5, 0.08, AZUL, { x: x + k * 0.95, y: 2.12, z: D / 2 + 0.05, r: 0.025 });\n", ''], ['ventana(m, v, x, 2.12, D / 2 + 0.01, 1.15, 1.35,', 'ventana(m, v, x, 2.3, D / 2 + 0.04, 1.4, 1.3,'],
      // Las hojas de la puerta, de madera clara; el marco donde se miden los oseznos se queda igual.
      ["m.bloque(0.76, 3.2, 0.09, AZULO,", "m.bloque(0.76, 3.2, 0.09, '#97683f',"], ["m.bloque(0.52, h, 0.05, AZUL,", "m.bloque(0.52, h, 0.05, y > 1 ? '#f6e2b4' : '#a8764a',"],
      ["m.bloque(3.1, 0.66, 0.1, '#1f5f8f'", "m.bloque(3.1, 0.66, 0.1, '#3f281f'"], ["m.bloque(3.3, 0.5, 1.5, '#dcc49a'", "m.bloque(3.3, 0.5, 1.5, '#a3a095'"], ["bloque(4.1, 0.5, 2.2, '#cdb288'", "bloque(4.1, 0.5, 2.2, '#8f8d84'"],
      // La pared del mural: el mismo papel, con zócalo de piedra y su techito.
      ["caja(an + 0.44, al + 0.62, 0.36, '#fffaf0', { y: 0.2 + (al + 0.62) / 2 }).caja(an + 0.48, 1.3, 0.42, AZUL, { y: -0.18 });", "caja(an + 0.44, al + 0.62, 0.36, '#f2e3c4', { y: 0.2 + (al + 0.62) / 2 }).caja(an + 0.48, 1.3, 0.42, '#7c7b74', { y: -0.18 });"], ["m.bloque(0.34, al + 1.95, 0.5, '#f3e4c4'", "m.bloque(0.34, al + 1.95, 0.5, '#4b3026'"],
    ]),
      (t) => { const i = t.indexOf('    // El cuerpo de en medio: sube hasta el arco'), j = t.indexOf('    // El letrero, con dos soportes', i); if (i < 0 || j < 0) throw new Error('no encuentro el cuerpo de en medio'); return `${t.slice(0, i)}    // El portal: postes de laca, su techito y, encima, la campana en su casita.
    { const A = 1.86, zm = (D / 2 - 0.4 + FRENTE) / 2, dz = FRENTE - D / 2 + 0.4; m.caja(A * 2, 4.5, dz, '#f2e3c4', { y: 2.25, z: zm }).caja(A * 2 + 0.06, 1.35, dz + 0.04, '#5a3a2b', { y: 0.67, z: zm }).bloque(A * 2 + 0.24, 0.24, dz + 0.2, '#3f281f', { y: 4.56, z: zm, r: 0.04 }); for (const s of [-1, 1]) m.cil(0.17, 0.15, 4.5, '#c4472c', { x: s * A, y: 2.25, z: FRENTE + 0.02, n: 9 }).cil(0.27, 0.3, 0.3, '#8f8d84', { x: s * A, y: 0.12, z: FRENTE + 0.02, n: 8 });
      m.en({ y: 4.72, z: zm - 0.05 }, () => tejado(m, A * 2 - 0.1, dz, 1.0, { a: 0.42 })); const zc = zm - 0.35; m.caja(1.7, 0.7, 1.2, '#4b3026', { y: 5.55, z: zc }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.13, 1.5, 0.13, '#c4472c', { x: a * 0.72, y: 6.5, z: zc + b * 0.48 }); m.caja(1.7, 0.13, 0.16, '#3f281f', { y: 7.1, z: zc + 0.48 }); m.en({ y: 7.2, z: zc }, () => tejado(m, 1.5, 1.0, 0.85, { a: 0.34 }));
      m.torno([[0, 0.02], [0.4, 0], [0.43, 0.08], [0.31, 0.27], [0.26, 0.52], [0.17, 0.66], [0, 0.7]], '#f0b440', { y: 6.3, z: zc, n: 20 }).esfera(0.09, '#8a5a1c', { y: 6.28, z: zc, n: 8 }).cil(0.03, 0.03, 0.2, '#3f281f', { y: 7.02, z: zc, n: 5 }); }
${t.slice(j)}`; },
      (t) => { const i = t.indexOf("    for (let i = 0; i < n; i++) m.cil(w * 0.52, w * 0.56, 0.72, ['#d4573a'"), j = t.indexOf('\n', i); if (i < 0) throw new Error('no encuentro la teja del mural'); return `${t.slice(0, i)}    void n; void w; m.en({ y: al + 0.86 }, () => tejado(m, an + 0.7, 0.5, 0.62, { a: 0.4 }));${t.slice(j)}`; }],
    // En primer plano, helechos grandes con sus hongos en vez de magueyes; el árbol de la plaza, un pino de nubes que florece igual que el de siempre.
    'vegetacion.js': [pares([['[-17.2, 92.4, 1.05, 0]', '[-17.2, 92.4, 1.05, 3]'], ['c === 3 ? OTONO[0] : VERDES[c]', "c === 3 ? (z > 90 ? '#e9b04a' : OTONO[0]) : VERDES[c]"]]), (t) => { const i = t.indexOf('function maguey() {'), j = t.indexOf('\n}\n', i); if (i < 0) throw new Error('no encuentro el maguey'); return `${t.slice(0, i)}function maguey() { const m = new Modelo();
  for (const [n, L, a0, sube] of [[9, 1.25, 0, 0.62], [7, 0.95, 0.4, 0.95]]) for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, c = Math.sin(a), d = Math.cos(a), p = [], ix = [], k = L * (0.86 + ((i * 37) % 10) * 0.03);
    for (const [u, h, w] of [[0.03, 0, 0.04], [0.3, 0.62, 0.17], [0.62, 0.86, 0.19], [0.88, 0.74, 0.12], [1.05, 0.5, 0.01]]) for (const l of [-1, 0, 1]) p.push((c * u + d * w * l) * k, (h * sube - Math.abs(l) * 0.05) * k, (d * u - c * w * l) * k);
    for (let j = 0; j < 4; j++) for (const q of [0, 1]) { const b = j * 3 + q; ix.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b, b + 1, b + 3, b + 1, b + 4, b + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const N = g.attributes.normal; for (let e = 0; e < N.count; e++) N.setXYZ(e, N.getX(e) * 0.35, 0.85, N.getZ(e) * 0.35); m.pon(g, i % 2 ? ['#173f22', '#5f9640'] : ['#1f4d2a', '#74a548']); }
  for (const [x, z, s] of [[0.5, 0.52, 1], [0.74, 0.34, 0.66], [0.3, 0.72, 0.56]]) { m.cil(0.05 * s, 0.07 * s, 0.26 * s, '#f0e2c6', { x, y: 0.13 * s, z, n: 7 }).pon(new T.SphereGeometry(0.17 * s, 10, 5, 0, 6.283, 0, 1.7), '#c4472c', { x, y: 0.24 * s, z, sy: 0.72 }); }
  return m.geometria();
}
${t.slice(j + 3)}`; },
      (t) => { const i = t.indexOf('export function florido() {'), j = t.indexOf('\n}\n', i); if (i < 0) throw new Error('no encuentro el árbol de la plaza'); return `${t.slice(0, i)}export function florido() { const m = new Modelo(), T1 = '#6b4a38';
  m.tubo([[0, -0.2, 0], [0.16, 0.5, 0], [-0.14, 1.05, 0.05], [0.12, 1.55, 0], [0.02, 2.0, 0]], (u) => 0.21 - 0.12 * u, T1, { n: 7, tramos: 12 }).tubo([[-0.1, 0.95, 0.04], [-0.62, 1.22, 0.1], [-0.92, 1.3, 0.12]], (u) => 0.1 - 0.05 * u, T1, { n: 5, tramos: 4 }).tubo([[0.06, 1.35, 0], [0.6, 1.5, -0.04], [0.86, 1.62, -0.06]], (u) => 0.09 - 0.05 * u, T1, { n: 5, tramos: 4 });
  for (const [x, y, z, r, k] of [[-0.94, 1.36, 0.12, 0.62, 0], [0.92, 1.68, -0.06, 0.64, 1], [0.0, 2.16, 0.02, 0.8, 2], [-0.4, 1.8, -0.26, 0.5, 3], [0.36, 1.2, 0.32, 0.4, 4]]) m.en({ x, y, z, sy: 0.5 }, () => follaje(m, 0, 0, 0, r, ['#7f9184', '#ffffff'], k, true));
  return m.geometria();
}
${t.slice(j + 3)}`; }],
    // La montaña del fondo, lejana: un velo de bruma del color del horizonte, más espeso abajo.
    // La orilla del lago y la isla: pinos torcidos por el viento donde había palmeras.
    'playa.js': [(t) => `${quita(t, 'export function palmera(m, x, z, alto, cae, hacia, az) {', '\n}\n')}\n${lee('pinares-playa')}`, ['  const G = new T.Group(), m = new Modelo(), h = new Modelo(), az = semilla(554);\n', '  const G = new T.Group(), m = new Modelo(), h = new Modelo(), az = semilla(554); m.detalle = 0.55;\n']],
    // Lo que de lejos no se nota va con menos cortes: quienes van sentados en la cabina, el viaducto y el faro. Con eso caben las fiestas.
    'osos.js': [LIGERA], 'teleferico.js': [["import { estatua, pielYLinea }", "import { estatua, estatuaLigera, pielYLinea }"], ["const [p, c] = typeof tono === 'string' ? estatua(tono) : estatua('chiquitin', ['bufanda', ...tono])", "const [p, c] = typeof tono === 'string' ? (hueca ? estatua(tono) : estatuaLigera(tono, 0.5)) : estatua('chiquitin', ['bufanda', ...tono])"]],
    'tren.js': [(t) => t.replace(/(export function viaducto\(\) \{\n  const m = new Modelo\(\)[^\n]*)/, (q) => `${q} m.detalle = 0.5;`)], 'lugares.js': [['export function faro(m, v) {', 'export function faro(m, v) {\n  m.detalle = Math.min(m.detalle, 0.6);']],
    'lejania.js': [['new T.PlaneGeometry(190, 118, 190, 118)', 'new T.PlaneGeometry(190, 118, 126, 78)'], (t) => `${t}
function velo() {
  const g = new T.PlaneGeometry(1, 1), a = rayo(-330, 700, 560), b = rayo(1180, 60, 560), m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: 'varying vec2 vU; varying vec3 vMundo; void main(){ vU = uv; vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    fragmentShader: \`varying vec2 vU; varying vec3 vMundo; \${NIEBLA} void main(){ float x = smoothstep(0., .2, vU.x)*smoothstep(1., .72, vU.x), a = x*mix(.66, .30, smoothstep(.12, .62, vU.y))*smoothstep(1., .72, vU.y)*smoothstep(.0, .07, vU.y); vec3 c = mix(mix(vec3(.70,.86,.84), vec3(.93,.90,.78), smoothstep(.2, .75, vU.y)), uNiebla*.9, uNoche); gl_FragColor = vec4(c, a*mix(1., .75, uNoche));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }\` }));
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, a.z); m.scale.set(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1); m.renderOrder = 1; return m;
}`, pares([["import { mate, RUIDO } from './materiales.js';", "import { mate, NIEBLA, RUIDO, U } from './materiales.js';"], ['G.add(nubesPropias());', 'G.add(nubesPropias(), velo());']])],
    'camina.js': [pares([['[5.4, 99], [7.6, 94], [11.4, 90], [14.2, 86], [14.9, 81]] };', '[5.4, 99.6], [8.7, 95.4], [14.6, 83.7], [14.9, 81]] };'], ['[...LOMA.sigue.slice(0, 5), [15.4, 87], [20, 84], [21, 79.8], [21.4, 75.4]]', '[...LOMA.sigue.slice(0, -1), [15, 82.2], [17, 80.9], [20, 80.2], [21.2, 78.4], [21.4, 75.4]]']])],
    // El huerto de la abuela es la terraza de más abajo, delante de los estanques: en su sitio de siempre lo cruzaría el sendero. La cerca, de caña.
    'huerto.js': [pares([['HUERTO = { x: -2.1, z: 80.5, ry: 0.04, an: 6, al: 4.8 }', 'HUERTO = { x: -1.6, z: 96.3, ry: 0.02, an: 6, al: 4.8 }'], ['{ p: [3.6, 9.4, 103.5], o: [-2.3, 2.5, 81], fov: 27 }', '{ p: [3.4, 9.2, 119.4], o: [-1.8, 2, 96.8], fov: 27 }'],
      ["m.bloque(0.17, 0.95, 0.07, i % 2 ? '#fff4de' : '#f3e4c4', { y: 0.42 + (i % 3) * 0.03, ry: Math.abs(u) > W / 2 - 0.01 && v > -D / 2 ? PI / 2 : 0, r: 0.03 })", "m.cil(0.055, 0.06, 0.95, i % 2 ? '#b9a452' : '#8f9a48', { y: 0.42 + (i % 3) * 0.04, n: 6 })"]])],
    'camina.js': [pares([['[[-14.9, 99.2], [-12, 95.6], [-10.2, 92.6], [-9.6, 89.8]]', '[[-15.6, 101.1], [-13.2, 99], [-10.6, 96.4], [-11.6, 93.4], [-9.8, 89.8]]'], ['const RAMALES = [', "const A_HUERTO = { es: (x, z) => x > -6.6 && x < 3.4 && z > 92.6 && z < 102, x: -16, z: 105.9, sigue: [[-10, 106], [-4.4, 104.8], [0.6, 103]] };\nconst RAMALES = [A_HUERTO, "]])],
    // La milpa de este mapa es arroz: las mismas fechas, en los estanques. El espantapájaros se queda, con los pies en el agua.
    'temporada.js': [pares([
      ["import { AGUA, altura } from './terreno.js';", "import { AGUA, altura, bordeDe, enBordo, enClaroDeAgua, enTerraza, ESTANQUES, NIVEL, orillaDe } from './terreno.js';"], ["import { Modelo, paso, semilla } from './util.js';", "import { mezcla, Modelo, paso, semilla } from './util.js';"],
      ['MILPA = { x: 13.2, z: 98.6, ry: -0.12, an: 9.6, al: 5 }', 'MILPA = { x: 5.4, z: 90.8, ry: 0, an: 9.6, al: 5 }'],
      ['const [x, z] = aqui(-MILPA.an / 2 - 1.1, 1.2);', 'const [x, z] = [7.6, 88.4];'], ['const [x, z] = aqui(-MILPA.an / 2 - 0.1, MILPA.al / 2 + 0.7);', 'const [x, z] = [5.4, 93.4];'], ['peon.obj.rotation.y = 0.75;', 'peon.obj.rotation.y = -0.25;'],
    ]), (t) => { const i = t.indexOf('    campo.add(suelo = pinta(tierra(cual)));'), j = t.indexOf("    if (mono) mono.visible = cual !== 'rastrojo';", i); if (i < 0 || j < 0) throw new Error('no encuentro la siembra'); return `${t.slice(0, i)}    { const g = secadero(cual); if (g) campo.add(suelo = pinta(g)); }
    const l = matasDeArroz(cual); matas = new T.InstancedMesh(mataDeArroz(cual), mate({ side: T.DoubleSide }), l.length);
    l.forEach(([x, y, z, k, , g], i) => { const s = k * (cual === 'siembra' ? 0.6 + 0.6 * brote : 1); matas.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, g, 0)), W.set(k, s, k))); });
    matas.receiveShadow = true; matas.frustumCulled = false; campo.add(matas);
    mono ??= (() => { const o = pinta(espanta()), [x, z] = aqui(0.4, -0.6); o.position.set(x, altura(x, z) - 0.1, z); o.rotation.y = -0.1; o.scale.setScalar(1.24); campo.add(o); return o; })();
    if (mono) mono.visible = true;${t.slice(j + "    if (mono) mono.visible = cual !== 'rastrojo';".length)}`.replace('function siembra(cual, brote) {', 'function siembra(cual, brote) {'); },
      (t) => `${t}\n${lee('pinares-arroz')}`],
  });
  // El mueble de música, en el sitio de la rockola; y sus animales: la grulla de los estanques, y el tejoncito en lugar del garrobo y del cusuco. Lo demás (gallinas, ranas, venados, conejos, ardillas) también vive en un pinar.
  mas('m-pinares-b', {
    'rockola.js': [(t) => { const i = t.indexOf('function mueble() {'), j = t.indexOf('\n}\n', i) + 3; if (i < 0) throw new Error('no encuentro el mueble'); return `${t.slice(0, i)}${lee('pinares-musica')}${t.slice(j)}`; }, pares([['vQ = position.xy - vec2(0., 1.98)', 'vQ = position.xy - vec2(0., 1.42)']]),
      // En la luna de papel gira una flor recortada, en sombra, con la luz por detrás.
      (t) => { const i = t.indexOf('        float r = length(vQ), a = atan(vQ.y, vQ.x);'), j = t.indexOf('      } else {', i); if (i < 0 || j < 0) throw new Error('no encuentro el disco'); return `${t.slice(0, i)}        float r = length(vQ), a = atan(vQ.y, vQ.x) + uGira*.6, h = .30 + .045*sin(a*3.) + .03*sin(a*7. + 1.), q = .22 + .05*sin(a*5. + 2.);
        c = mix(vec3(1.,.90,.66), vec3(1.,.70,.32), smoothstep(0., .5, r))*(.86 + .22*uSuena + .20*noche);
        c = mix(c, vec3(.80,.42,.24), smoothstep(h - .006, h + .006, r)*.62); c = mix(c, vec3(.36,.17,.15), smoothstep(h + .07, h + .082, r + .05*sin(a*11.)));
        c = mix(c, vec3(.85,.24,.14), smoothstep(.105, .098, r));
${t.slice(j)}`; }],
    'animales.js': [["const HACER = {", `${lee('pinares-animales')}\nconst HACER = {\n  grulla: grullaDeAqui, tejon: tejonDeAqui,`],
      [/ {2}cusuco\(\{ obj, pieza \}\) \{/, '  cusuco: tejonDeAqui,\n  cusucoDeTierra({ obj, pieza }) {'], [/ {2}garrobo\(\{ obj, pieza \}\) \{/, '  garrobo: tejonDeAqui,\n  garroboDeTierra({ obj, pieza }) {']],
    'rutas.js': [['corre = (...via) => ({ anda: via, v: 3.2 })', 'corre = (...via) => ({ anda: via, v: 2.2 })'], ["[['garrobo', 2.6]]", "[['garrobo', 2.2]]"], ["[['cusuco', 2.9]]", "[['cusuco', 2.3]]"]],
  });
  mas('m-pinares-b', FAROL_APARTE);
  // «Tú», vestido de los pinares (montes/tu-pinares.js), con lo común de docs/pulido-visual/tu-por-mapa.
  V['m-pinares-b'] = conTuDe(V['m-pinares-b'], { id: 'pinares', Nombre: 'Pinares', texto: lee('tu-pinares') });
}
