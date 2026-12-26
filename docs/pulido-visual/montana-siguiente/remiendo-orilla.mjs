// (Boceto 56) La orilla del mundo remendado: los cambios de texto que visten los ocho lugares del paseo. Lo usa remiendo.mjs; las piezas nuevas están en montes/remiendo-orilla.js. Ni nombres, ni orden,
// ni sitios cambian. La isla de las garzas es la de las islas del cielo (cielo-a-lugares.js), en su roca morada y amarrada con hilo.
const quita = (q) => q.replace(/^export /gm, '');
export const orillaDelRemiendo = ({ pares, entre, cambia, lee }) => ({
  // El sendero va cosido: la raya del centro son puntadas de luz. Los faroles llevan capucha de aguja.
  'orilla.js': [pares([
    ["PIEDRA = tonos('#3d5468', '#7d8f9c')", "PIEDRA = tonos('#6b7f78', '#e6d9b6')"],
    ['c.m.pon(raya, new Float32Array(raya.attributes.position.count * 3).fill(RAYA));', '{ const q3 = new Float32Array(raya.attributes.position.count * 3); for (let i = 0; i < q3.length; i += 3) q3.set([2.1, 2.92, 2.45], i); c.v.pon(raya, q3); void RAYA; }'],
    ["F = '#2b3f4c', pts", "F = '#33463f', pts"], ['.cil(0.26, 0.06, 0.2, F, { x, y: y + 2.6, z, n: 6 }).esfera(0.055, \'#ffce5a\', { x, y: y + 2.74, z, n: 8 })', ".cil(0.27, 0.02, 0.62, '#1d6b4a', { x, y: y + 2.8, z, n: 6 }).cil(0.29, 0.29, 0.05, '#e9b95a', { x, y: y + 2.51, z, n: 6 }).esfera(0.05, '#e9b95a', { x, y: y + 3.12, z, n: 8 })"],
    ['chorro: materiales().chorro, obra: materiales().obra,', 'chorro: materiales().chorro, obra: materiales().obra, hojas: materiales().hojas, brilla: materiales().luz,'],
  ])],
  // Los letreros: techito de tela verde con ribete de oro, y un botón en cada poste.
  'carteles.js': [pares([
    ["k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });", "k > 0 ? '#2f9468' : '#1d6b4a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });\n  for (let i = 0; i < 9; i++) m.cil(0.03, 0.03, 0.26, '#f4e6c4', { x: -1.9 + i * 0.475, y: 3.79, z: 0.42, rz: 0.4, rx: 0.62, n: 5 });"],
  ])],
  // Un color con 2 de más es luz propia: ni de día ni de noche se entibia. Si es el verde del hilo, en las fiestas cambia con él.
  'camino.js': [pares([
    ['uniform vec3 uNocheC, uLuz; uniform float uCuerda;', 'uniform vec3 uNocheC, uLuz; uniform float uCuerda; uniform vec4 uHiloA, uHiloB;'],
    ['enc, en); // de noche, apagado es oscuro\n', "enc, en);\n        #ifdef USE_COLOR\n          if (vColor.r > 1.9) { vec3 pr = vColor.rgb - 2.; if (pr.g > 1.3*max(pr.r, pr.b)) pr = mix(pr, mix(uHiloA.rgb, uHiloB.rgb, step(.5, fract(vMundo.x*.32 + vMundo.y*.32 + uHiloB.w)))*pr.g, uHiloA.w); outgoingLight = pr*mix(.86, 1.12, uNoche); }\n        #endif\n"],
  ])],
  // 1. El mirador es un broche caído de la capa: disco de oro, muro de hierro y baranda de cadena. El catalejo y los osos no se mueven.
  'mirador-faro.js': [pares([
    ["ROJO = '#e2492f', CAL = '#fff6e4', AZUL = '#1f6f86'", "ROJO = '#e9b95a', CAL = '#4d625a', AZUL = '#1d6b4a'"], ["3.2, '#8d857a', { x: CX", "3.2, '#263530', { x: CX"], ["['#b3aa9a', '#c4bba9', '#a39b8d', '#cfc5b0']", "['#4d625a', '#5b7168', '#41524d', '#6b8078']"],
    ["['#d8cdb4', '#efe6cd'], { x: CX, y: Y, z: CZ, n: 52 }", "['#c98f34', '#f4cf74'], { x: CX, y: Y, z: CZ, n: 52 }"], ["['#d6c39c', '#c9b48b', '#e0d0ad', '#cdbb98']", "['#e2ac48', '#d49c3a', '#efc068', '#dba442']"], ["i ? '#cfc4ab' : '#e2d8bf'", "i ? '#4d625a' : '#6b8078'"],
    ['m.tubo(Array.from({ length: 5 }, (_, j) => { const t = j / 4; return [mezcla(a, d, t), Y + y - 0.36 * t * (1 - t), mezcla(b, e, t)]; }), 0.034, CUERDA, { n: 6, tramos: 9 });', "if (y > 0.5) for (let j = 0; j < 7; j++) { const t = (j + 0.5) / 7; m.pon(new T.TorusGeometry(0.115, 0.034, 5, 12), '#f0c25e', { x: mezcla(a, d, t), y: Y + y - 0.5 * t * (1 - t), z: mezcla(b, e, t), sx: 1.35, ry: -Math.atan2(e - b, d - a) + (j % 2 ? 1.2 : 0.1) }); }"],
  ])],
  // 2. El molino hila: la rueda es de latón y, al lado, se llena un carrete de hilo de luz. (Es el mismo de la franja del prado.)
  'lugares.js': [pares([
    ["['#a5a294', '#c6c2b1'], { y: 0.72, r: 0.1 }", "['#5b6f82', '#93a3b2'], { y: 0.72, r: 0.1 }"], ["i % 2 ? '#c78948' : MADC, { x: R - 0.17, r: 0.02 }", "i % 2 ? '#e9b95a' : '#c98f34', { x: R - 0.17, r: 0.02 }"],
    ["m.pon(new T.TorusGeometry(R, 0.1, 7, 44), MADO, { z })", "m.pon(new T.TorusGeometry(R, 0.1, 7, 44), '#3d524b', { z })"], ["m.bloque(0.5, 1.5, 0.5, '#c97a56', { x: -1.15", "m.bloque(0.5, 1.5, 0.5, '#41524d', { x: -1.15"], ["'#8f4a33', { x: -1.15, y: 5.45", "'#e9b95a', { x: -1.15, y: 5.45"],
    ['    corona(m, -0.75, 0.92, 1.95, 1.1);', "    corona(m, -0.75, 0.92, 1.95, 1.1);\n    { const p = [[RW - 0.15, 1.05, 0.95], [2.5, 1.9, 2.0], [1.2, 2.0, 3.1], [-0.55, 1.45, 3.35], [-2.0, 0.9, 3.05]]; hiloDe(v, p, 0.05, 40); carrete_(m, v, -2.35, -0.02, 3.0, 1.15); m.bloque(0.16, 1.9, 0.16, MADO, { x: 1.2, y: 1.02, z: 3.1, r: 0.03 }).pon(new T.TorusGeometry(0.16, 0.05, 6, 16), '#e9b95a', { x: 1.2, y: 2.02, z: 3.1, ry: 1.57 }); }"],
  ]), (t) => `import { carrete_, hiloDe } from './lago.js';\n${t}`],
  'lago.js': [pares([
    ["tonos = ['#e2492f', '#fff4de', '#1f8f8c', '#ffce5a']", "tonos = ['#2a8a60', '#f4e6c4', '#6d5abb', '#e9b95a']"],
    // 3. El embarcadero: toldos verdes y crema, y al fondo el aro por donde llega la vela de otro mundo.
    ["l > 0 ? '#2f8a72' : '#246b5a', { y: Y + 3.86", "l > 0 ? '#6d5abb' : '#54439c', { y: Y + 3.86"], ["i % 2 ? '#fff4de' : '#1f8f8c', 0.03)", "i % 2 ? '#fff4de' : '#2a8a60', 0.03)"], ["i % 2 ? '#fff4de' : '#1f8f8c', { x: -1.5", "i % 2 ? '#fff4de' : '#2a8a60', { x: -1.5"], ["< 0.42 ? '#e2492f' : '#fff6e4')", "< 0.42 ? '#6d5abb' : '#fff6e4')"],
    ["{ x: -2.6, y: -0.2, z: -6.1, s: 0.56, ry: 0.12 });", "{ x: -1.6, y: -0.2, z: -6.3, s: 0.56, ry: 0.12 });\n    aroDelLago(c, 0.9, 2.5, -7.6, 3.7, -0.62);"],
    // 6. Las ninfas: las hojas grandes son botones de costurera, que flotan amarrados con su hilo.
    ['[4.4, -5.0, 0.85, 3.3], [-4.6, -4.9, 0.9, 2.6]]) hojaL(m, x, z, r, a);', "[4.4, -5.0, 0.85, 3.3], [-4.6, -4.9, 0.9, 2.6]]) if (r > 1.3) { botonDe(m, x, -0.12, z, r, [['#1f6b4a', '#7cc98a'], ['#54439c', '#a99be0'], ['#c98f34', '#ffe09a']][(x * 3 + 30 | 0) % 3], { ry: a }); hiloDe(v, [[x, -0.05, z], [x + 0.3, -0.5, z - 0.3], [x + 0.2, -1.1, z - 0.4]], 0.05); } else hojaL(m, x, z, r, a);"],
    ["c.animal('rana', 0.7, 2.9, { alto: 1.0, ry: -0.3, y: -0.24 }); c.animal('rana', 0.1, -0.8, { alto: 0.85, ry: 0.7, y: -0.24 });", "c.animal('rana', 0.95, 3.2, { alto: 1.0, ry: -0.3, y: -0.09 }); c.animal('rana', 0.4, -0.6, { alto: 0.85, ry: 0.7, y: -0.09 });"],
  ]), (t) => {
    // 4, 5, 7 y 8: la isla que flota, el vado, el arco y la escalinata se arman de nuevo.
    for (const [a, b] of [['const garzas = {', 'const petalo ='], ['const escalinata = {', '/** Un muro con vanos'], ['const arco = {', '/** Los lugares hechos']]) t = entre(t, a, b, '');
    const islas = quita(`${lee('cielo-a-orilla')}\n${lee('cielo-a-lugares')}`).split('\nconst RIO = ')[0].replace(/ROCAT = \[[^\]]*\]/, "ROCAT = ['#6a5ba6', '#5a4c92', '#4a3f7a', '#8272bd', '#3b3264']").replace('K.b = 1.06; K.toArray(c, i * 3);', 'c.set([K.r + 2, K.g + 2, K.b + 2], i * 3);').replace(/VSOGA = '[^']*'/, "VSOGA = '#f4e6c4'").replace(/VCORAL = '[^']*'/, "VCORAL = '#2a8a60'");
    return cambia(t, '/** Los lugares hechos', `${lee('remiendo-orilla')}\nconst garzas = (() => {\n${islas}\nreturn garzas; })();\n/** Los lugares hechos`);
  }],
});
