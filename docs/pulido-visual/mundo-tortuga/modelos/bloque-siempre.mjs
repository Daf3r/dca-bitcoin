// Los de siempre, con ropa de playa: la cara, el pelo y el sitio de las manos no cambian. Abuela, músico y pescador se parchan donde están (su pelo, su barba y su guitarra se quedan); los demás se visten de nuevo en modelos/siempre-ropa.js.
export default ({ mas, lee, pares }) => {
  mas({ 'osos.js': [
    (t) => `import * as MARS from './mar.js';\n${t}`,
    // La ropa de los nueve, a menos cortes que la cara: a la distancia de la plaza no se nota y entre todos quitan unos 60 mil.
    (t) => `${t}\nconst baseDePlaya = (m, o, ropa) => base(m, o, () => { const d = m.detalle; m.detalle = d * 0.76; ropa(); m.detalle = d; });\n`,
    pares([
      // Abuela: descalza de botas; las sandalias se las ponemos al final de su ropa.
      ["base(m, { cola: false, pestanas: true, cejas: false, bota: '#5a2a35',", 'baseDePlaya(m, { cola: false, pestanas: true, cejas: false,'],
      ["1.7, '#7a4322', { n: 8, tramos: 24 });", "(t) => 1.9 + 0.22 * Math.sin(t * 26), (_x, _y, _z, i) => (i % 9 < 5 ? '#cdb08a' : '#a58868'), { n: 8, tramos: 24 });"], // el bastón, de palo lavado
      // Músico: guayabera azul carey de manga corta con sus alforzas claras, bermuda de manta, sandalias, un sombrero de palma sencillo de ala corta y la guitarra de madera lavada con un abanico por puente.
      ["base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: '#232b52', bota: '#2a1a22', brazos: [{ manga: '#2a3263', puno: ORO,", "baseDePlaya(m, { orejas: 'ala', bigote: true, ojos: 'felices', brazos: [{ manga: '#2c5f93', puno: '#fff3e0', largo: 0.5,"],
      ["{ manga: '#2a3263', puno: ORO, codo: [29, 32, 6]", "{ manga: '#2c5f93', puno: '#fff3e0', largo: 0.5, codo: [29, 32, 6]"],
      ["prenda(m, '#fff6e6', 17);\n      saco(m, '#2a3263', { abre: 0.3, y0: 19, escote: 27, filo: ORO });\n      m.torno([[21.6, 15.5], [24.8, 16], [25.6, 20.4], [24, 21]], '#c4392e', { sz: FONDO + 0.02, n: 30 });\n      bufanda(m);", "DE_PLAYA.sandalias(m, '#ee6a50'); DE_PLAYA.bermuda(m, '#ead3a0', '#ee6a50'); DE_PLAYA.guayabera(m, '#2c5f93', '#fff3e0');"],
      ["m.placa(f, 4.5, '#d9822f'", "m.placa(f, 4.5, '#d6a870'"],
      [".bloque(10, 1.8, 1, '#6b3a20', { y: -9, z: 3.2, r: 0.3 }));", "); DE_PLAYA.conchita(m, 8, { y: -12.4, z: 2.4 });"],
      ["sombrero(m, { ala: '#6a2440', copa: '#7d2c4c', cinta: ORO, r1: 52, alto: 27, punta: 0.72, alza: (a, v) => v * v * (3 + 9 * Math.sin(a) ** 2) });", "sombrero(m, { ala: (x, _y, z) => (Math.floor(Math.hypot(x, z) / 4) % 2 ? '#e8c787' : '#d3a85f'), copa: (_x, y) => (Math.floor(y / 3.4) % 2 ? '#e8c787' : '#dcb673'), cinta: '#ee6a50', r1: 38.5, alto: 18, punta: 0.86, alza: (a, v) => v * v * (3.4 * Math.sin(a) ** 2 - 1.6 * Math.cos(a) ** 2) });"],
      ["    m.hueso = CABEZA;\n    m.sin(() => {\n      for (let i = 0; i < 30; i++) {\n        const a = (i / 30) * 6.283;\n        m.esfera(0.95, ORO, { x: Math.sin(a) * 50, y: 85.8 + 3 + 9 * Math.sin(a) ** 2, z: -1 + Math.cos(a) * 47, n: 6 });\n      }\n      m.en({ y: 105, z: 17.6, rx: -0.2 }, () => m.torno([[0, -0.7], [4, 0], [0, 0.7]], ORO, { rx: Math.PI / 2, n: 4 }));\n    });\n", ''],
      // Pescador: overol verde de hule, camisa a rayas coral, botas azules y una red al hombro con sus corchos.
      ["const R = { rayas: ['#f4f1e6', '#2f6f9a'], vueltas: 3, manga: '#f4f1e6' };\n    base(m, { orejas: 'ala', cejas: '#a9a2b4', pantalon: '#e9ad33', bota: '#2f7a5c', suela: '#1f5540',", "const R = { rayas: ['#fff3e0', '#ee6a50'], vueltas: 3, manga: '#fff3e0' };\n    baseDePlaya(m, { orejas: 'lado', cejas: '#a9a2b4', pantalon: '#2f7552', bota: '#2c5f93', suela: '#1f456e',"],
      ["rayada(m, ['#f4f1e6', '#2f6f9a'], 4);\n      peto(m, '#efb63c', { alto: 41, hebilla: '#4a5560' });", "rayada(m, ['#fff3e0', '#ee6a50'], 4);\n      peto(m, '#3f9468', { alto: 41, hebilla: '#ffcf5e' }); DE_PLAYA.redAlHombro(m);"],
      ["(x) => 17.5 + 0.03 * x * x, enTorso(), 1.2, '#d99a26'));", "(x) => 17.5 + 0.03 * x * x, enTorso(), 1.2, '#2f7552'));"],
      // Gorra de lancha: visera larga y un paño que le cae por la nuca. Nadie más lleva esa silueta.
      ["sombrero(m, { ala: '#e3b355', copa: '#edc56e', cinta: '#3f8a63', r1: 43, alto: 19, alza: (a, v) => -v * v * 2.2 + Math.sin(a * 3) * 0.8 * v });", "DE_PLAYA.gorraDeLancha(m, '#ffcb3f', '#2f7552');"],
    ]),
    (t) => `${t}\n${lee('siempre-ropa')}`,
  ] });
  // Dónde para cada quien, para que nadie tape a nadie ni en el monitor ni en el teléfono (medido con s/retoque/herramientas/caras.mjs). Visto desde las dos cámaras quedan en fila, con aire en medio.
  // El cartero recorre el frente de la plaza, once metros por delante de la panadera y la abuela, y se para donde detrás no hay nadie. Los oseznos corretean cada uno a su lado de la fuente: dándole la vuelta, siempre quedaba uno detrás de ella y el otro encima.
  mas({ 'vida.js': [pares([
    ['const RUTA_CARTERO = vuelta([[-22.2, 104.6], [-28, 104.4], [-34, 104.1], [-38.6, 105.4], [-38.4, 108.2], [-34, 108.2], [-28.4, 106.6], [-24.4, 105.4]]);', 'const RUTA_CARTERO = vuelta([[-27.3, 109.4], [-28.9, 110.4], [-31.4, 110.6], [-33.5, 109.7], [-33.1, 108.6], [-31, 108.2], [-28.6, 108.3]]);'],
    ['const RUTA_FUENTE = vuelta(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.2832; return [-45.7 + Math.cos(a) * 4.7, 104.2 + Math.sin(a) * 4.1]; }));', `/** Una vuelta alargada de \`a\` a \`b\`, de medio ancho \`r\`. */
const alLado = ([x0, z0], [x1, z1], r) => vuelta(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.2832, L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, u = Math.cos(a) * L / 2, w = Math.sin(a) * r; return [(x0 + x1) / 2 + ux * u - uz * w, (z0 + z1) / 2 + uz * u + ux * w]; }));
const RUTA_OSEZNA = alLado([-49.6, 104.6], [-46.8, 109.2], 0.9), RUTA_OSEZNO = alLado([-41.8, 105.4], [-43.7, 109.2], 0.9);`],
    ["pon('panadera', -33.4, PISO, 97.6,", "pon('panadera', -34, PISO, 97.6,"], ["pon('abuela', -38.6, PISO, 98.6,", "pon('abuela', -39.2, PISO, 98.6,"],
    ["pon('globero', -25.9, PISO, 101.2,", "pon('globero', -21.6, PISO, 100.4,"], ["pon('maestra', -21.7, PISO, 100.2, { alto: A * 0.96, ry: -0.28 }", "pon('maestra', -27.3, PISO, 101, { alto: A * 0.96, ry: -0.08 }"],
    ["pon('musico', -52.4, PISO, 101.2,", "pon('musico', -53.6, PISO, 101.2,"],
    ['paseo(RUTA_CARTERO, { vel: 1.75, paradas: 3, pausa: 4.6,', 'paseo(RUTA_CARTERO, { vel: 1.5, paradas: 2, pausa: 5.4,'],
    ['paseo(RUTA_FUENTE, { vel: 2.9, paradas: 1.5, pausa: 4.2, zancada: 1.9, desde: 8.6, brinca: true, delante: 5.2 })', 'paseo(RUTA_OSEZNA, { vel: 2.4, paradas: 0.5, pausa: 5.2, zancada: 1.9, desde: 8.6, brinca: true })'],
    ['paseo(RUTA_FUENTE, { vel: 2.9, paradas: 1.5, pausa: 4.2, zancada: 1.95, desde: 7.9 })', 'paseo(RUTA_OSEZNO, { vel: 2.4, paradas: 0.5, pausa: 5.2, zancada: 1.95, desde: 7.4 })'],
  ])] });
};
