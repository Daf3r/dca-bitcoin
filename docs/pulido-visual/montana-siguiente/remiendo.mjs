// «El mundo remendado». `m-remiendo-a`: la capa, un rey de hierro cuya capa es una colcha de mundos.
import { CABLE } from './volcan.mjs';
const PIEDRA = { losa: ['#efe4cc', '#e0d2b2', '#f8efdc', '#d3c49f'], grada: ['#e0d2b2', '#d3c49f'], muro: ['#8b9a90', '#75857c', '#a0ada2', '#62716a'], muroPie: '#2c4a3c', bordillo: ['#fbf4e2', '#e9dcbc'], canto: { tonos: ['#fbf4e2', '#dccfae', '#b9b094'], cubre: 0.4, alto: 0.24 }, fin: 0, musgo: ['#4f9a5f', '#6fb574', '#3d8450'], mata: ['#3f9a5f', '#6fc07a', '#2f8048'], hastaMata: 12 };
export const remiendos = (V, { con, lee, terreno, esculpida, roca, CERRO, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', ''], ['  repisa(c, 5.7, 3.9);\n', '']];
  V['m-remiendo-a'] = con('hoy', {
    'terreno.js': [terreno('remiendo-a', (q) => `${lee('cuerpo-comun')}\n${lee('remiendo-comun')}\n${q}`), ['.map((k) => largos[junto(rellanos[k])])]', ".map((k) => (k === 'cumbre' ? largos.at(-1) : largos[junto(rellanos[k])]))]"]],
    'camino.js': [...esculpida('remiendo-a', { cama: '#6f7a6a', observatorio: false, piedra: PIEDRA, retoca: (q) => `${lee('remiendo-tela')}\n${q}` }), ...PROPIOS],
    ...COMUN,
    'suelo.js': [roca(CERRO), ...TIERRA, ['nieve = 38.2', 'nieve = 99'], (t) => `${lee('remiendo-tela')}\n${t}`, ["${RUIDO}\n${EPOCA}", "${RUIDO}\n${TELA}\n${EPOCA}"],
      (t) => cambia(t, '      diffuseColor.rgb = c*mix(uTinte, vec3(1.), claro);', `      float ru = ruedo(P), en = smoothstep(-.15, .15, ru)*step(1., P.y), hiR = 0.; vec3 luR = vec3(0.);
      if (en > .01) { Tela te = remiendo(P, nm); float ag = smoothstep(.02, .22, max(-vZona.y, 0.)), or = max(smoothstep(.62, .40, abs(ru - .75)), smoothstep(.36, .24, abs(fract(atan(P.x - 27., P.z + 5.)*11.) - .5))*step(ru, 2.2)); en *= 1. - ag; hiR = max(te.hilo, or)*en; vec3 cr = mix(te.c, HILO*.62, max(te.hilo, or)); c = mix(c, mix(c, cr, 1. - smoothstep(.45, 1.1, sen)*.75), en); claro = max(claro, en); luR = HILO*(hiR*(.30 + .75*uNoche) + max(te.luz, smoothstep(4., 0., ru))*en*.14*uNoche) + te.brasa*en*(1. - or); }
      else { float fu = smoothstep(-5., 0., ru); c *= 1. - .22*fu; }
      diffuseColor.rgb = c*mix(uTinte, vec3(1.), claro);`), ['brillo: `outgoingLight += vec3(', 'brillo: `outgoingLight += luR; outgoingLight += vec3(']],
    'teleferico.js': [teleferico([70, 28]), ...CABLE], 'faroles.js': FAROLES,
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
};
