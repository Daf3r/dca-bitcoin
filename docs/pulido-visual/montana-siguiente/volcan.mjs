// «El volcán y el pueblo de teja»: dos composiciones, en bloques. `m-volcan-a`, el volcán que rebosa; `m-volcan-b`, el volcán que florece.
// El pueblo es el de hoy, tal cual: lo que le falta está dicho en LA-MONTANA.md.
/** La tierra del volcán: por fuera, rojiza y poca; por dentro (`a`), la pared pintada en capas, con el musgo y los helechos que cuelgan donde baja el agua. */
const TIERRA_ROJA = (dentro) => ({
  musgo: '0.', talla: 'roca*.7',
  donde: `smoothstep(.50, .60, inc + (hf - .5)*.16)*smoothstep(11., 14., P.y)*(1. - smoothstep(.1, .4, -vZona.z))${dentro ? '*(1. - smoothstep(0., 4., P.z)*smoothstep(37., 33., P.y))' : ''}`,
  color: `      float ca = floor(fn.x*3.1 + .37)*7.3 + floor(fn.z*2.3 + .41)*3.1; vec3 g3 = lascas(vec2(uu*.30 + ca, P.y*.14 + ca));
      vec3 piedra = mix(vec3(.23,.115,.085), vec3(.44,.245,.165), g3.y); piedra *= mix(.80, 1., smoothstep(.0, .08, g3.z));
      ${dentro ? `vec2 qv = vec2((P.x - 27.)/19.5, (P.z + 4.)/(P.z < -4. ? 19. : 13.)); float adentro = smoothstep(1.03, .97, length(qv));
      float capa = P.y*.40 + (hn - .5)*1.2 + sin(uu*.10)*.4, n1 = fract(sin(floor(capa)*91.7 + 3.1)*437.5), bo = smoothstep(.0, .14, fract(capa));
      vec3 capas = n1 < .26 ? vec3(.78,.47,.22) : n1 < .50 ? vec3(.90,.74,.52) : n1 < .74 ? vec3(.70,.33,.22) : vec3(.86,.60,.36); capas *= mix(.80, 1., bo)*mix(.90, 1.08, g3.y);
      piedra = mix(piedra, capas, adentro);` : ''}
      piedra *= mix(vec3(.74,.70,.86), vec3(1.14,1.08,1.02), smoothstep(-.35, .75, fn.x*.6 + fn.z*.4));
      // El musgo cuelga en cortinas: más cerca del borde y donde escurre.
      float giro = atan(P.z + 6., P.x - 28.)*18., cu = smoothstep(.50, .58, ruido(vec2(giro*.34 + 3., P.y*.055)) + (ruido(vec2(giro*1.3, P.y*.12)) - .5)*.35 + (hf - .5)*.12 + smoothstep(.62, .40, inc)*.3); piedra = mix(piedra, mix(vec3(.11,.27,.09), vec3(.30,.47,.14), hf), cu*.92);
`,
  bulto: '',
});
/** El cafetal: terrazas con su talud de tierra y zacate, matas en hilera y, encima, los árboles que dan sombra. */
const CAFETAL = {
  suelo: [(t) => { for (const [de, a] of [['vZona.z*.85)', 'max(vZona.z, 0.)*.85)']]) { if (!t.includes(de)) throw new Error(`no encuentro «${de}»`); t = t.replace(de, a); } return t.replace('      // Huerto: surcos de tierra y hojas.', `      { float k = max(-vZona.z, 0.), f = fract(P.y/2.1 + (hf - .5)*.10); vec3 llano = mix(vec3(.27,.36,.12), vec3(.40,.46,.17), hf), talud = mix(vec3(.17,.31,.09), vec3(.40,.24,.13), smoothstep(.50, .68, ruido(P.xz*.35 + 7.)));
        prado = mix(prado, mix(llano, talud, smoothstep(.16, .30, f)*smoothstep(1., .94, f)), k); }
      // Huerto: surcos de tierra y hojas.`); }, ['nieve = 38.2', 'nieve = 99']],
  terreno: [(t) => t.replace('const huerto = paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z);', 'const huerto = paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z) - FORMA.suyo.cafetal(x, z);'), (t) => t.replace('if (h > 15) return 1.12;', 'if (h > 15) return FORMA.suyo.cafetal(x, z) > 0.5 ? 1.34 : 1.12;')],
  matas: (flores) => [["from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';"],
    ['const g = fbm(x * 0.06 + 2, z * 0.07 + 5, 3), alto = paso(17, 27, y), inc = pendiente(x, z);', 'const g = fbm(x * 0.06 + 2, z * 0.07 + 5, 3), alto = paso(17, 27, y), inc = pendiente(x, z);\n    if (SUYO.cafetal(x, z) > 0.2) continue;'],
    ['  // Matas sueltas por la ladera y al pie de los árboles.', `  { const V1 = ['#2f7d45', '#3b8a48', '#2a7142', '#4a9650'], ya = new Map(), k = (x, z) => Math.floor(x / 1.5) * 4096 + Math.floor(z / 1.5), hay = (x, z) => { for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const [a, b] of ya.get(k(x + u * 1.5, z + w * 1.5)) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < 1.75) return true; return false; };
    // Los árboles de sombra, primero: sueltos y lejos del camino.
    const SO = ['#6fae4a', '#86bd52', '#5fa24a', '#a4c95a']; let n = 0;
    for (let i = 0; i < 3000 && n < ${flores > 0.1 ? 30 : 26}; i++) { const x = mezcla(-34, 96, az()), z = mezcla(-20, 54, az()), y = altura(x, z), s = 1.1 + az() * 0.7; if (SUYO.cafetal(x, z) < 0.6 || y > 36 || !libre(x, z, 1.4) || tapa(x, y, z, s * 1.4, s * 4) || !cabe(x, z, s * 2.6)) continue; arboles[i % 2].push([x, y - 0.1, z, s, az() < ${flores} ? ['#ff8fc0', '#ff6a3c', '#ffcf4a'][i % 3] : SO[i % 4]]); n++; }
    for (let i = 0; i < 60000; i++) { const x = mezcla(-34, 96, az()), z = mezcla(-22, 54, az()), f = SUYO.fase(x, z); if (f < 0.2 || f > 0.42 || SUYO.cafetal(x, z) < 0.45 || hay(x, z) || !libre(x, z, -0.7)) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); cafe.push([x, altura(x, z) - 0.1, z, 0.95 + az() * 0.3, V1[Math.floor(az() * 4)]]); }
    // Al pie de la pared de adentro, helechos y flores.
    if (SUYO.jardin) for (let i = 0; i < 5000; i++) { const x = mezcla(6, 50, az()), z = mezcla(-24, 6, az()); if (SUYO.jardin(x, z) < 0.3 + az() * 0.5 || hay(x, z) || !libre(x, z, -0.7)) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); cafe.push([x, altura(x, z) - 0.15, z, 0.8 + az() * 0.6, ['#58a84c', '#7cc05a', '#3f9150', '#ff7ab4', '#ffb03c'][Math.floor(az() * 4.6)]]); }
    // Los ríos de flores.
    if (SUYO.colada) for (let i = 0; i < 9000; i++) { const x = mezcla(-10, 74, az()), z = mezcla(-6, 46, az()); if (SUYO.colada(x, z) < 0.5 || (hay(x, z) && az() < 0.88) || !libre(x, z, -0.7)) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); cafe.push([x, altura(x, z) - 0.15, z, 1 + az() * 0.45, ['#ff7ab4', '#f2559e', '#ff9fca', '#ff8a6a'][Math.floor(az() * 3.4)]]); } }
  // Matas sueltas por la ladera y al pie de los árboles.`]],
};
/** En vez de pinos, árboles de copa ancha: los de un cafetal. */
const COPAS = [
  // Los árboles redondos, con dos bolas al lado en vez de cuatro, y las copas de lejos, con menos cortes: hacen la misma sombra y pesan un tercio menos.
  ["(t) => 0.17 - 0.06 * t, '#7a5438', { n: 7, tramos: 5 }", "(t) => 0.17 - 0.06 * t, '#7a5438', { n: 5, tramos: 3 }"], ['for (let i = 0; i < 4; i++) {\n    const a = i * 1.57 + az();\n    follaje(m, Math.cos(a) * 0.62, 1.72 + az() * 0.5, Math.sin(a) * 0.55, 0.52 + az() * 0.18,', 'for (let i = 0; i < 2; i++) {\n    const a = i * 2.9 + az();\n    follaje(m, Math.cos(a) * 0.66, 1.78 + az() * 0.5, Math.sin(a) * 0.55, 0.62 + az() * 0.18,'],
  ["  const menudo = [enFranjas(siembra(mata(), monte, matas), franjas), enFranjas(siembra(mata(true), ho, cafe, { ladeo: 0.4 }), franjas)", "  const cafeto = new Modelo(); { const g = new T.SphereGeometry(0.74, 6, 3, 0, 6.2832, 0, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.86 + 0.28 * ruido(p.getX(i) * 3 + 4, p.getZ(i) * 3 + p.getY(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.86 + 0.34, p.getZ(i) * k); } cafeto.pon(g, ['#93a493', '#ffffff']); }\n  const menudo = [enFranjas(siembra(mata(), monte, matas), franjas), enFranjas(siembra(cafeto.geometria(), ho, cafe, { ladeo: 0.4 }), franjas)"], ['export function pino(n = 9) {', `export function pino() { const m = new Modelo(); m.cil(0.12, 0.2, 2.1, '#8a6a52', { y: 0.8, n: 5, abierto: true }); for (const [u, v, w, r] of [[0, 2.7, 0, 1.2], [0.86, 2.2, 0.2, 0.86], [-0.8, 2.3, -0.14, 0.8]]) m.pon(v > 2.5 ? new T.SphereGeometry(r, 7, 5, 0, 6.2832, 0, 2.5) : new T.IcosahedronGeometry(r, 0), ['#a9b9a0', '#ffffff'], { x: u, y: v, z: w, sy: 0.72 }); return m.geometria(); }
function pinoDeSiempre(n = 9) {`], ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "C.set(['#5fa24a', '#7ab552', '#4c9150', '#93c25a'][Math.floor(az() * 4)]).multiplyScalar(0.8 + az() * 0.25).getStyle()"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22)', "C.set(['#4c9150', '#5fa24a', '#7ab552', '#3f8450'][Math.floor(az() * 4)]).multiplyScalar(0.75 + az() * 0.25)"]];
/** El suelo de los ríos de flores: pétalos sobre la tierra (los mismos números de montes/volcan-b.js). */
const COLADAS = [(t) => t.replace('      // Huerto: surcos de tierra y hojas.', `      { float h = P.y + .5, tt = clamp((46. - h)/34., 0., 1.), k = 0.; vec4 C[3] = vec4[3](vec4(19.,3.,2.4,19.), vec4(30.,29.,2.,22.), vec4(39.,58.,2.2,17.));
        for (int i = 0; i < 3; i++) { float c0 = mix(C[i].x, C[i].y, pow(tt, 1.2)) + sin(h*.3 + float(i)*2.)*C[i].z*tt; k = max(k, smoothstep(2.4 + tt*2.6, 1.2 + tt*1.6, abs(P.x - c0) + (hf - .5)*1.4)*smoothstep(C[i].w - 3., C[i].w + 1., h)); }
        k *= step(-8., P.z)*step(h, 48.); prado = mix(prado, mix(vec3(.80,.22,.46), vec3(1.,.58,.76), smoothstep(.35, .65, ruido(P.xz*1.9))), k*.9); }
      // Huerto: surcos de tierra y hojas.`)];
export const volcanes = (V, { PUERTAS, con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const LAJAS = (cubre) => ({ losa: ['#ead9b8', '#dcc79f', '#f3e6cb', '#cfb88e'], grada: ['#dcc79f', '#cfb88e'], muro: ['#c98f6c', '#b67a5a', '#d9a682', '#a5694e'], muroPie: '#7a4c3c', bordillo: ['#fff6e2', '#f3e2c2'], canto: { tonos: ['#fff1da', '#ecd3a8', '#d3a77e'], cubre, alto: 0.26 }, fin: 3, mata: ['#5f9a3f', '#8abf50', '#ee8fb4'], hastaMata: 24 });
  const DEL_LUGAR = [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';\nimport { follaje, hojasMate } from './pueblo.js';")];
  // Los campamentos son del lugar: ni la cabaña ni la torre de troncos.
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  for (const [k, tele, flores] of [['a', [68, 25], 0.12], ['b', [70, 28], 0.05]]) V[`m-volcan-${k}`] = con('hoy', {
    'terreno.js': [terreno(`volcan-${k}`, (q) => `${lee('volcan-comun')}\n${q}`), ...CAFETAL.terreno, ...(k === 'b' ? [PUERTAS] : [])],
    'camino.js': [...DEL_LUGAR, piezas(`volcan-${k}-piezas`, { cama: '#8a5f46', piedra: LAJAS(k === 'a' ? 0.4 : 0.24) }, (q) => `${lee('volcan-piezas')}\n${q}`), ...PROPIOS, ...(k === 'b' ? [['position.y < 42.', 'position.y < 51.']] : [])],
    ...COMUN, 'vegetacion.js': [...COMUN['vegetacion.js'], ...CAFETAL.matas(flores), ...COPAS],
    'suelo.js': [roca(TIERRA_ROJA(k === 'a')), ...TIERRA, ...CAFETAL.suelo, ...(k === 'b' ? COLADAS : [])], 'teleferico.js': [teleferico(tele)], 'faroles.js': FAROLES,
    // El globo de los paseos pasaba a un metro del portal: su vuelta se abre hacia el pueblo.
    'globo.js': [['[-28, 34], [-15, 43], [-6, 58]', '[-28, 38], [-18.6, 49], [-7, 60]'], ['[-20, 54], [-18, 45], [-12, 47], [-4, 58]', '[-21, 57], [-19.4, 51], [-13, 53], [-4, 61]']],
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
};
