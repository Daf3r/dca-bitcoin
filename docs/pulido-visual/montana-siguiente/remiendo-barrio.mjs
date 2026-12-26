// (Boceto 56) La calle nueva del mundo remendado: las casas de quienes llegan con las etapas y las seis obras, cada una de un mundo. `m-remiendo-b` es `m-remiendo-l` con montes/remiendo-barrio.js.
// El plano, los pasos y las puertas son los de hoy (barrio-plano.js, pueblo-crece.js). Para fotografiarla: `dia: { pueblo: { n, parte, obras, lleva, arbol } }`.
export const barrioDelRemiendo = (V, { lee, cambia }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), P = V['m-remiendo-l'];
  V['m-remiendo-b'] = {
    ...P,
    'barrio.js': [...(P['barrio.js'] ?? []), pares([
      // Las paredes, el techo y los costados, terminada o a punto; antes, la obra es la de hoy.
      ['else if (!c.quiosco) { cuerpo(m, c); techo(m, c); costados(m, v, c, c.semi % 2 ? MAD : \'#7d3a4c\'); }', 'else if (!c.quiosco) viste(m, v, c);'],
      ["{ ry: (s * PI) / 2 });\n      techo(m, c);\n    }", "{ ry: (s * PI) / 2 });\n      viste(m, v, c);\n    }"],
      ["  else cuerpo(m, { ...c, color: k === 3 ? '#e6d9c1' : c.color, zoc: k === 3 ? '#c9b894' : c.zoc });", "  else if (k === 4) viste(m, v, c);\n  else cuerpo(m, { ...c, color: '#e6d9c1', zoc: '#c9b894' });"],
      ['if (!c.quiosco) { techo(m, c); m.en({}, ', 'if (!c.quiosco) { if (c.madera) viste(m, v, c); m.en({}, '],
      // La heladería es de la nieve.
      ["m.bloque(4.1, 1.35, 3.2, '#8fd9c8'", "m.bloque(4.1, 1.35, 3.2, '#a9dcf0'"], ["m.bloque(4.5, 0.34, 3.7, '#e9738c', { y: 3.5, r: 0.12 });\n    for (const ry", "m.bloque(4.5, 0.34, 3.7, '#5aaed6', { y: 3.5, r: 0.12 }); heladeriaNevada(m);\n    for (const ry"], ["ry ? 0.6 : 1.05, ['#e9738c', CREMA]", "ry ? 0.6 : 1.05, ['#5aaed6', '#fbfdff']"],
      // La torre del cuartel, de piedra.
      ["m.caja(2.1, y + 1.5, 2.1, '#c94a34', { y: (y - 1.5) / 2 });", "m.caja(2.1, y + 1.5, 2.1, PIEDRA_R[1], { y: (y - 1.5) / 2 }); esquinas(m, { w: 2.1, d: 2.1, h: y - 0.2 }, PIEDRA_R, semilla(77)); m.placa(new T.Shape([[-0.42, 0], [0.42, 0], [0.42, -1.5], [0, -1.95], [-0.42, -1.5]].map((q) => new T.Vector2(...q))), 0.05, '#d9402f', { y: 5.4, z: 1.1 }).placa(new T.Shape([[-0.42, 0], [0.42, 0], [0.42, -0.2], [-0.42, -0.2]].map((q) => new T.Vector2(...q))), 0.08, ORO, { y: 5.5, z: 1.1 });"], ["m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#7a3d33'", "m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#3f5f94'"],
      // La calle: cada tramo, del suelo de un mundo; y el hilo de techo a techo.
      ["m.bloque(1.45 + az() * 0.25, 0.22, 0.86, i % 2 ? '#e3d3ad' : '#d3c19a',", 'm.bloque(1.45 + az() * 0.25, 0.22, 0.86, losaDe(x, z, i),'],
      ["    for (const c of CASAS) { const k = vaCasa(c); if (k !== null) casa(m, v, c, k, hal, p.n, va, G); }", "    for (const c of CASAS) { const k = vaCasa(c); if (k !== null) casa(m, v, c, k, hal, p.n, va, G); }\n    hiloDeLaCalle(m, v, hal, (c) => vaCasa(c) === 5);"],
      ["tejado(m, D, W, 0.95, { a: 0.28, semi: 3, tonos: TEJAS.miel[0], orilla: TEJAS.miel[1] })", "tejado(m, D, W, 0.95, { a: 0.28, semi: 3, tonos: ['#ff9a6a', '#f58a5a', '#ffab7e', '#ea7c4e', '#ffb890'], orilla: '#c9593a' })"],
    ]), (t) => `${t}\n${lee('remiendo-barrio')}`],
    // Las obras: cuatro son nuevas; en los juegos y los caballitos cambia el techo.
    'barrio-obras.js': [...(P['barrio-obras.js'] ?? []), pares([
      ["      m.pon(new T.ConeGeometry(0.86, 0.7, 4, 1), (x, _y, z) => (floor((Math.atan2(z, x) + PI) / 1.5708) % 2 ? '#ffd05e' : CREMA), { x: -2.1, y: 3.08, z: -0.6, ry: PI / 4 });", '      delMar(m, baja);'],
      ["k > 5 ? ORO : MADC, { r: 0.03 }); for", "k > 5 ? '#ff9f8c' : MADC, { r: 0.03 }); for"], ["k > 5 ? '#2f8f5b' : MADO, { x: 1.2", "k > 5 ? '#3fa9b5' : MADO, { x: 1.2"], ["0.12, k > 5 ? '#e8573c' : MADC", "0.12, k > 5 ? '#2f8fa8' : MADC"],
    ]), (t) => { const a = '      if (q > 3) { const n = 12;', i = t.indexOf(a), j = t.indexOf('\n', i); if (i < 0) throw new Error('barrio-obras.js: el techo de los caballitos'); return `${t.slice(0, i)}      if (q > 3) globoDeCaballitos(g, R);${t.slice(j)}`; },
    pares([["i % 2 ? ROJO : CREMA, { y: 3.42, z: R + 0.02, r: 0.03 })", "i % 2 ? '#3fa9b5' : CREMA, { y: 3.42, z: R + 0.02, r: 0.03 })"]]), (t) => `${t}\n${lee('remiendo-obras')}`],
    // Desde la calle, un gemelo quedaba a medias en la rendija entre dos torres, cuatro horas al día: los dos se juntan un poco frente a su casa. Y la florista, medio paso a la derecha: en el teléfono la tapaba el techo de los caballitos.
    'vecindad.js': [...(P['vecindad.js'] ?? []), pares([['suyo: { ...en(-39.6, 57.4, 0.15, \'24\'), por: [[-39.6, 60.2]] }', 'suyo: { ...en(-37.8, 57.4, 0.15, \'24\'), por: [[-37.8, 60.2]] }'], ['suyo: { ...en(-36.2, 57.4, 0.05, \'24\'), por: [[-36.2, 60.4]] }', 'suyo: { ...en(-35.7, 57.4, 0.05, \'24\'), por: [[-35.7, 60.4]] }'], ["suyo: ante('floristeria', 0.05, 2.6, 'k', 0.1)", "suyo: ante('floristeria', 0.35, 2.6, 'k', 0.1)"]])],
    // Los edificios del pie del monte que caían dentro de la calle nueva, fuera. Los demás no se mueven.
    'camino.js': [...P['camino.js'], pares([['|| !libre(x, z, 1.3)) continue; n++;', '|| !libre(x, z, 1.3)) continue; n++; if ([[-32, 55.2], [-21, 57], [-39.8, 54.2], [-37.3, 46.6]].some(([a, b]) => Math.hypot(x - a, z - b) < 5.6)) continue;']])],
  };
};
