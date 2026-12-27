// (Boceto 56) «La tortuga»: dos composiciones. `m-tortuga-a`, la caminante, de tierra, con el monte en las placas; `m-tortuga-b`, la del arrecife, recién salida del mar.
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CABLE } from './volcan.mjs';
export const tortugas = (V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  const mas = (n, o) => { for (const [f, l] of Object.entries(o)) V[n][f] = [...(V[n][f] ?? []), ...l]; };
  const IMPORTA = (t) => cambia(cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';"), "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }");
  const base = (de, forma, cual, { cama, piedra, bandera, tele, suelo, tierra = [] }) => con(de, {
    'terreno.js': [terreno(forma)], 'camino.js': [IMPORTA, piezas(cual, { cama, piedra, bandera }, (q) => `${lee('tortuga-comun')}\n${q}`), ...PROPIOS],
    ...COMUN, 'suelo.js': [roca(suelo), ...TIERRA, (t) => t.replace(/nieve = [\d.]+/, 'nieve = 99'), ...tierra], 'teleferico.js': [teleferico(tele), ...CABLE], 'faroles.js': FAROLES, 'lejania.js': conNubes,
    'util.js': [['  r = Math.min(r, w / 2, h / 2, d / 2);\n', '  r = Math.min(r, w / 2, h / 2, d / 2);\n  if (r < 0.04) return caja(w, h, d);\n']], 'tren.js': [['m.bloque(0.46, k === 6 ? 0.78 : 0.56, 0.16,', 'm.caja(0.46, k === 6 ? 0.78 : 0.56, 0.16,']],
  });
  // Dos suelos: el prado del valle y la playa. Sin la calle de negocios nuevos, que importa en círculo y no abre dentro de la app.
  V['tortuga-campo'] = { 'geometria.js': V.orillas['geometria.js'], 'suelo.js': V.orillas['suelo.js'], 'lejania.js': V.pinar['lejania.js'] };
  // ── A · La caminante. Entre placa y placa hay tierra negra y huerto; por debajo del ala, su piel. ──
  const JUNTAS_A = {
    musgo: '0.', talla: '0.', cabeza: 'float tramo(vec2 p, vec2 a, vec2 b){ vec2 e = b - a; return length(p - a - e*clamp(dot(p - a, e)/dot(e, e), 0., 1.)); }\nfloat laCola(vec2 p){ return min(min(tramo(p, vec2(-20., 40.), vec2(-31., 32.4)) - 3.7, tramo(p, vec2(-31., 32.4), vec2(-36., 24.)) - 4.9), min(tramo(p, vec2(-36., 24.), vec2(-36., 15.6)) - 5.8, tramo(p, vec2(-36., 15.6), vec2(-30., 9.)) - 6.8)); }',
    donde: 'max(step(length((P.xz - vec2(9., -4.))/vec2(P.x < 9. ? 45. : 29., 35.)), P.z < -12. ? 1.16 : 1.02)*smoothstep(.0, .8, P.y - (P.z < -12. ? 6.9 : 8.4)), smoothstep(.5, .0, laCola(P.xz))*smoothstep(22., 21., P.y))',
    color: `      float an = ruido(vec2(P.x*.5 + P.z*.32, P.y*.62 - P.z*.3)), bn = ruido(vec2(P.x*1.7 + P.z*.9, P.y*1.9 - P.z*.8)); vec3 piedra = mix(vec3(.10,.17,.06), vec3(.22,.34,.10), smoothstep(.35, .7, an*.6 + bn*.4)); piedra = mix(piedra, vec3(.20,.12,.075), smoothstep(.55, .75, ruido(P.xz*.33 + 9.)*.7 + bn*.3)*.8);
      float cu = smoothstep(19.4, 18.4, P.y), co = smoothstep(.5, .0, laCola(P.xz))*smoothstep(22., 21., P.y); piedra = mix(piedra, mix(vec3(.030,.075,.075), vec3(.06,.13,.12), bn)*mix(.6, 1.2, smoothstep(17., 9., P.y)), cu*(1. - co));
      // La cola: la misma piel, con sus anillos.
      vec2 ec = floor(P.xz*1.5 + P.y*.7); piedra = mix(piedra, mix(vec3(.105,.315,.285), vec3(.215,.455,.385), smoothstep(.2, .8, ruido(ec*3.7)*.6 + bn*.5))*(1. - .22*smoothstep(.40, .5, abs(fract(length(P.xz - vec2(-18., 6.))*.42) - .5))), co);
`,
  };
  V['m-tortuga-a'] = base('tortuga-campo', 'caminante', 'caminante-piezas', { cama: '#6b4a34', bandera: [-2.5, -1.6, 9.6], tele: [64, 24], suelo: JUNTAS_A,
    piedra: { losa: ['#f0dfbd', '#e2cba2', '#f8ecd2', '#d5b98d'], grada: ['#f4e3bf', '#e0c79b'], muro: ['#c98f6a', '#b87c5a', '#dba57e', '#a96d50'], canto: { tonos: ['#e8c9a0', '#d2a67c', '#f3e0c2', '#b98a64'], cubre: 0.45, alto: 0.24 }, fin: 3, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5c8f45', '#7dab55', '#4a7c3c'], hastaMata: 60 } });
  // ── B · La del arrecife. La playa de la costa, sin su molino ni su busito; ella acaba de salir del agua. ──
  const { 'calles.js': _c, 'osos.js': _o, 'pueblo.js': P, ...playa } = V.costa; V['tortuga-playa'] = { ...playa, 'pueblo.js': [...P.slice(0, 5), (t) => P[6](t).replace("import { propiosEn } from './calles.js';\n", '')] };
  const CORAL_B = {
    musgo: '0.', talla: '0.', cabeza: 'float elipse(vec2 p, vec2 c, vec2 r){ return length((p - c)/r); }',
    donde: 'max(step(elipse(P.xz, vec2(3., -8.), vec2(43., P.z < -8. ? 44. : 36.)), 1.)*smoothstep(.0, .8, P.y - (P.z < -12. ? .4 : 8.4)), smoothstep(1.06, .9, elipse(P.xz, vec2(4., 34.), vec2(56., 26.)) + (hn - .5)*.2))',
    color: `      float an = ruido(vec2(P.x*.5 + P.z*.32, P.y*.62 - P.z*.3)), bn = ruido(vec2(P.x*1.7 + P.z*.9, P.y*1.9 - P.z*.8)), cn = ruido(P.xz*.21 + P.y*.12);
      vec3 piedra = mix(vec3(.80,.63,.40), vec3(.93,.79,.55), smoothstep(.3, .75, an*.6 + bn*.4));
      // De la arena para arriba: la piel en sombra bajo el borde, la junta clara y, desde los 31, la roca del arrecife en franjas.
      float al = step(elipse(P.xz, vec2(3., -8.), vec2(43., P.z < -8. ? 44. : 36.)), 1.), cu = al*smoothstep(.0, .6, P.y - (P.z < -12. ? .4 : 8.4)), ar = al*smoothstep(30.5, 32., P.y + an*2.);
      piedra = mix(piedra, mix(vec3(.045,.12,.16), vec3(.09,.20,.25), bn), cu); piedra = mix(piedra, mix(vec3(.040,.150,.175), vec3(.080,.245,.250), bn), al*smoothstep(14.6, 15.6, P.y));
      vec3 co = mix(vec3(.70,.24,.27), vec3(.86,.42,.30), smoothstep(.35, .65, cn)); co = mix(co, vec3(.52,.28,.60), smoothstep(.55, .75, ruido(P.xz*.16 + 21.))); co = mix(co, vec3(.95,.70,.52), smoothstep(.62, .8, bn)*.2); float es = fract((P.y - 31.6)/3.9); co *= mix(.72, 1.06, smoothstep(.0, .5, es)); co = mix(co, vec3(.97,.80,.66), smoothstep(.74, .86, es)*smoothstep(1., .93, es)*.7); piedra = mix(piedra, co*(.86 + .22*an), ar);
`,
  };
  V['m-tortuga-b'] = base('tortuga-playa', 'arrecife', 'arrecife-piezas', { cama: '#e9cf9c', bandera: [-2.5, -1.6, 9.6], tele: [66, 26], suelo: CORAL_B,
    piedra: { arena: true, losa: ['#fff0d6', '#f3dcb8', '#fff8e8', '#e8cba0'], grada: ['#fbe3bf', '#efcf9f'], muro: ['#f7b9a0', '#f0a58e', '#ffd0b8', '#e6957f'], canto: { tonos: ['#fff4e4', '#ffd3bd', '#f7e6cc', '#f0b9a6'], cubre: 0.45, alto: 0.22 }, fin: 3, concha: ['#fff4e4', '#f6b9a2', '#ffd9b8', '#f3e0f0'], mata: ['#57a84c', '#86c25a', '#3f8f45'], hastaMata: 12 } });
  for (const n of ['m-tortuga-a', 'm-tortuga-b']) { const { 'pueblo.js': _teja, ...ligera } = SOMBRA_LIGERA; mas(n, ligera); }
};
