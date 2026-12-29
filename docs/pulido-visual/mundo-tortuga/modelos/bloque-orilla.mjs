// La orilla de enfrente de la tortuga: playa de arena, mangle en el agua y piedra de coral. Lo que crece y el sendero están en modelos/orilla-plantas.js; aquí se dice qué reemplaza cada cosa. Nada cambia de sitio: ni el sendero, ni los faroles,
// ni los letreros, ni por dónde se pisa.
export default ({ mas, pares }) => {
  mas({ 'orilla.js': [pares([
    ["import { sombras } from './vida.js';", "import { sombras } from './vida.js';\nimport { arbolDeMaderas, farolDeOrilla, GRUESO_PLAYA, placasDelSendero, PLAYA } from './orilla-plantas.js';\nObject.assign(P, PLAYA);\nObject.assign(GRUESO, GRUESO_PLAYA);"],
    // La playa baja más despacio hasta el agua: así se ve la orilla mojada desde el sendero.
    ["[-7.4, -0.32], [-6.2, 0.18], [-3.5, 0.55], [0, 0.66]", "[-7.4, -0.44], [-6.2, -0.1], [-4.6, 0.12], [-2.5, 0.33], [0, 0.52]"],
    // La arena: seca arriba, apisonada junto al sendero y mojada donde llega la ola.
    ["V: tonos('#6f9f5c', '#8fb467', '#b7c67c', '#578a5c'), tierra: tonos('#e0b577', '#c08f55'), roca: tonos('#a8a698', '#7d8088'),", "V: tonos('#dfb47c', '#e9c38e', '#f3d9ad', '#d1a26a'), tierra: tonos('#d3a268', '#b8854f'), roca: tonos('#dcc4a4', '#b89c80'),"],
    ["['pino', 3, -5.4, -1.5, 0.9, 1.4, 'borde'], ['arbol', 3, -4.5, 5, 0.72, 0.95, 'borde'], ['junco', 9, -7, -5.6, 0.7, 1.1, 'agua'], ['mata', 12, -5, 24, 0.6, 1.1], ['hierba', 90, -5.6, 26, 0.8, 1.4],", "['mangle', 3, -9.4, -5.8, 0.82, 1.12, 'esquina'], ['mangle', 1, -10.2, -8.6, 0.7, 0.95, 'agua'], ['pino', 1, -4.6, -1.5, 1.0, 1.35, 'borde'], ['uvaDePlaya', 3, -4.4, 4.5, 0.95, 1.35, 'borde'], ['uvaDePlaya', 3, 11, 26, 0.8, 1.15], ['raicillas', 9, -7.4, -5.2, 0.8, 1.25, 'esquina'], ['rinonina', 3, -3.5, 5, 0.85, 1.1, 'borde'], ['rinonina', 7, 10, 25, 0.9, 1.3], ['coral', 5, -6.8, 24, 0.28, 0.6],"],
    ["['flor', 14, -4.5, 24, 0.9, 1.5, '', '#ff7f6a'], ['flor', 14, -4.5, 24, 0.9, 1.5, '', '#fff4de'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#ffd05e'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#c79bea'], ['piedra', 12, -7, 22, 0.16, 0.42]", "['concha', 16, -5.4, 5, 0.8, 1.3], ['concha', 24, 10, 26, 0.9, 1.6], ['palito', 5, -5, 5, 0.7, 1.3], ['palito', 6, 10, 26, 0.8, 1.5]"],
    ["ARENA = new T.Color('#e9cf95'), FONDO = new T.Color('#3f8f8c')", "ARENA = new T.Color('#c39a69'), FONDO = new T.Color('#3aa79c')"],
    ["if (donde === 'borde' && abs(lx) < medio * 0.66) continue;", "if ((donde === 'borde' || donde === 'esquina') && abs(lx) < medio * 0.66) continue;"],
    ["if (donde === 'agua' ? y > 0.15 || y < -0.62", "if (donde === 'agua' || donde === 'esquina' ? y > 0.15 || y < (cual === 'mangle' ? -1.9 : -0.5)"],
    ["P[cual](cual === 'piedra' ? c.m : c.h, lx, y, z, s, az, tono);", "P[cual](/^(piedra|coral|concha|palito|raicillas)$/.test(cual) ? c.m : c.h, lx, cual === 'mangle' ? max(y, -0.55) : y, z, s, az, tono, c);"],
    // La arena se pinta a rachas: rizos del viento, la raya de la última marea y el brillo de lo mojado.
    ["    c.lerp(ARENA, paso(0.34, 0.06, y + (g - 0.5) * 0.18) * paso(-3.4, -5, z));", `    { const r = sin(z * 5.2 + n * 9 + sin(x * 0.55) * 1.6) * 0.5 + 0.5; c.multiplyScalar(1 - 0.075 * r * r * paso(0.35, 0.65, ruido(x * 0.21 + 7, z * 0.3 + 2)) * paso(-4.4, -3, z)); }
    c.lerp(ARENA, paso(0.26, 0.02, y + (g - 0.5) * 0.1) * paso(-2.6, -4.2, z));
    { const d = z + 3.5 + (ruido(x * 0.5 + 3, 8) - 0.5) * 1.3; c.lerp(S1.set('#8a6a42'), 0.5 * paso(0.3, 0.04, abs(d)) * paso(0.36, 0.6, g)); }`],
    // La ola que va y viene: la espuma sube y baja por la arena, sin hacer ruido.
    ["smoothstep(.20, .08, vH + (q - .5)*.10)*.75", "(smoothstep(.40, .06, vH + (q - .5)*.30 + .09*sin(uTiempo*.7 + vP.x*.33))*.5 + smoothstep(.13, .04, vH + (r - .5)*.14)*.3)"],
    // El sendero: el lomo de una tortuga, en piedra.
    ["PIEDRA = tonos('#3d5468', '#7d8f9c')", "PIEDRA = tonos('#f0dcb4', '#e3c493')"],
    ['[-0.74, 0.17], [-0.7, 0.1], [0, 0.1], [0.7, 0.1], [0.74, 0.17]', '[-0.74, 0.13], [-0.7, 0.05], [0, 0.05], [0.7, 0.05], [0.74, 0.13]'],
    ["      const raya = barrido(pts, E([[-0.09, 0.14], [0.09, 0.14]]), a, b, false), ix = raya.index.array, si = [];\n      for (let i = 0; i < ix.length; i += 6) if ((((q.x0 + (a + i / 6) * PASO) % 1.6) + 1.6) % 1.6 < 0.95) si.push(...ix.slice(i, i + 6));\n      raya.setIndex(si);\n      c.m.pon(raya, new Float32Array(raya.attributes.position.count * 3).fill(RAYA));", '      void RAYA; placasDelSendero(c.m, pts, a, b, K, q.x0);'],
    ["P.piedra(c.m, lx, y - 0.02, z, 0.13 + az() * 0.1, az, ['#d6d0bd', '#b9b7a8']);", 'az() < 0.45 ? P.concha(c.m, lx, y, z, 1.1 + az() * 0.5, az) : P.coral(c.m, lx, y - 0.02, z, 0.13 + az() * 0.09, az);'],
    // Los faroles y el arbolito de diciembre.
    [`      m.cil(0.13, 0.1, 0.18, F, { x, y: y + 0.06, z, n: 10 }).cil(0.055, 0.045, 2.1, F, { x, y: y + 1.05, z, n: 8 }).cil(0.13, 0.19, 0.05, F, { x, y: y + 2.12, z, n: 6 }).cil(0.26, 0.06, 0.2, F, { x, y: y + 2.6, z, n: 6 }).esfera(0.055, '#ffce5a', { x, y: y + 2.74, z, n: 8 });
      v.cil(0.12, 0.19, 0.38, '#fff3d0', { x, y: y + 2.32, z, n: 6 });`, '      farolDeOrilla(m, v, x, y, z);'],
    ["const { m, v, h } = c, F = '#2b3f4c', pts", 'const { m, v } = c, pts'],
    ['    P.pino(h, x, y, z, 1.05, () => 0.5);', '    arbolDeMaderas(m, x, y, z, 1.05);'],
  ])],
  // El lago visto desde esta orilla: el reflejo de la montaña llegaba recortado, como cajas. Se le quita fuerza y se difumina a lo ancho.
  'agua.js': [pares([["ref = mix(ref, ref*uAgua*2.6, .42*(1. - uNoche));", `
          float desdeAqui = smoothstep(232., 242., cameraPosition.z);
          if (desdeAqui > 0.) { vec3 s = ref; for (int i = 1; i < 5; i++) { float k = float(i)*.021; s += texture2D(tDiffuse, clamp(uv + vec2(k, k*.35), .002, .998)).rgb + texture2D(tDiffuse, clamp(uv - vec2(k, k*.35), .002, .998)).rgb; } ref = mix(ref, s/9., desdeAqui); }
          ref = mix(ref, ref*uAgua*2.6, .42*(1. - uNoche));`], ["vec3 c = mix(fondo, ref, clamp(fr, 0., .62));", "vec3 c = mix(fondo, ref, clamp(fr, 0., .62)*(1. - .5*desdeAqui));"],
    // En esta orilla la playa entra muy despacio al agua: la espuma se volvía una faja ancha y gris, como hielo. Aquí va turquesa de agua baja, con dos orillas de espuma delgadas y curvas.
    ['          float e = hondo +', `          float pl = smoothstep(120., 128., P.z)*step(P.z, 189.); if (pl > 0.) { float g = dot(uAguaBaja, vec3(.33)); c = mix(c, vec3(.36, 1.42, 1.26)*g*1.15, pl*smoothstep(1.5, .1, hondo)*.8); }
          float e = hondo +`],
    ['smoothstep(.30, .12, e)*.72*step(0., hondo));', 'mix(smoothstep(.30, .12, e)*.72, smoothstep(.085, .03, e)*.9 + smoothstep(.035, .0, abs(e - .2 - .05*sin(t*.5 + P.x*.4)))*.5, pl)*step(0., hondo));'], ['smoothstep(.07, .0, abs(e - .62))*.35);', 'smoothstep(.07, .0, abs(e - .62))*.35*(1. - pl));']])],
  'carteles.js': [pares([
    ["import { Modelo } from './util.js';", "import { techoDeLetrero } from './orilla-plantas.js';\nimport { Modelo } from './util.js';"],
    ["  for (const k of [-1, 1]) m.bloque(AN + 0.5, 0.12, 0.62, k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });", '  techoDeLetrero(m, AN + 0.3);'],
    ["POSTE = '#7a4526', TABLA = '#a8683a', TABLA2 = '#96592f', PASADA = '#8d5a34'", "POSTE = '#8a6c50', TABLA = '#25727c', TABLA2 = '#1d5f6b', PASADA = '#4a6f74'"],
    ["'#9aa5a4', { x: a, y: 0.06", "'#e3cdb0', { x: a, y: 0.06"],
  ])],
  // Mientras se está en la orilla, el valle de enfrente no hace sombra: queda a 150 metros y no se nota. (Es el cambio que ya probaron las orillas de las otras montañas.)
  'montar.js': [pares([
    ['      far.refleja(!enOrilla);\n', '      far.refleja(!enOrilla);\n      if (enOrilla) e.children.forEach((o) => { if (o !== ori.grupo) o.traverse((h) => { if (h.castShadow && h.isMesh) { h.castShadow = false; enfrente.push(h); } }); }); else { for (const h of enfrente) h.castShadow = true; enfrente.length = 0; }\n'],
    ['  function mueve(dt = 0) {\n', '  const enfrente = []; // lo que deja de hacer sombra mientras se está en la orilla\n  function mueve(dt = 0) {\n'],
  ])] });
};
