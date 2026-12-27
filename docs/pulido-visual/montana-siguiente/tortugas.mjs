// (Boceto 56) «La tortuga»: dos composiciones. `m-tortuga-a`, la caminante, de tierra, con el monte en las placas; `m-tortuga-b`, la del arrecife, recién salida del mar.
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE } from './volcan.mjs';
export const tortugas = (V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  const mas = (n, o) => { for (const [f, l] of Object.entries(o)) V[n][f] = [...(V[n][f] ?? []), ...l]; };
  const IMPORTA = (t) => cambia(cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';"), "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }");
  const base = (de, forma, cual, { cama, piedra, bandera, tele, suelo, tierra = [] }) => con(de, {
    'terreno.js': [terreno(forma)], 'camino.js': [IMPORTA, piezas(cual, { cama, piedra, bandera }, (q) => `${lee('tortuga-comun')}\n${q}`), ...PROPIOS],
    ...COMUN, 'suelo.js': [roca(suelo), ...TIERRA, ...tierra], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES, 'lejania.js': conNubes,
    'util.js': [['  r = Math.min(r, w / 2, h / 2, d / 2);\n', '  r = Math.min(r, w / 2, h / 2, d / 2);\n  if (r < 0.04) return caja(w, h, d);\n']], 'tren.js': [['m.bloque(0.46, k === 6 ? 0.78 : 0.56, 0.16,', 'm.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16,']],
  });
  // Dos suelos: el prado del valle y la playa. Sin la calle de negocios nuevos, que importa en círculo y no abre dentro de la app.
  V['tortuga-campo'] = { 'geometria.js': V.orillas['geometria.js'], 'suelo.js': V.orillas['suelo.js'], 'lejania.js': V.pinar['lejania.js'] };
  // ── A · La caminante. Entre placa y placa hay tierra negra y huerto; por debajo del ala, su piel. ──
  const JUNTAS_A = {
    musgo: '0.', talla: '0.',
    donde: 'step(length((P.xz - vec2(11., -4.))/vec2(P.x < 11. ? 45. : 33., 33.)), 1.06)*smoothstep(12.6, 14., P.y)*step(length((P.xz - vec2(11., -4.))/vec2(P.x < 11. ? 47. : 35., 35.)), 1.)',
    color: `      float an = ruido(P.xz*.55 + P.y*.3), bn = ruido(P.xz*1.9 + P.y*1.1); vec3 piedra = mix(vec3(.10,.17,.06), vec3(.22,.34,.10), smoothstep(.35, .7, an*.6 + bn*.4)); piedra = mix(piedra, vec3(.20,.12,.075), smoothstep(.55, .75, ruido(P.xz*.33 + 9.)*.7 + bn*.3)*.8);
      float cu = smoothstep(19.4, 18.4, P.y); piedra = mix(piedra, mix(vec3(.10,.23,.215), vec3(.17,.34,.31), bn)*mix(.45, 1., smoothstep(19., 13., P.y)), cu);
`,
  };
  V['m-tortuga-a'] = base('tortuga-campo', 'caminante', 'caminante-piezas', { cama: '#6b4a34', bandera: [-2.5, -1.6, 9.6], tele: [62, 26], suelo: JUNTAS_A,
    piedra: { losa: ['#f0dfbd', '#e2cba2', '#f8ecd2', '#d5b98d'], grada: ['#f4e3bf', '#e0c79b'], muro: ['#c98f6a', '#b87c5a', '#dba57e', '#a96d50'], canto: { tonos: ['#e8c9a0', '#d2a67c', '#f3e0c2', '#b98a64'], cubre: 0.45, alto: 0.24 }, fin: 3, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5c8f45', '#7dab55', '#4a7c3c'], hastaMata: 60 } });
  for (const n of ['m-tortuga-a']) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(n, ligera); }
};
