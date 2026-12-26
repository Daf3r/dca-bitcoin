// (Boceto 56) Las seis paradas propias y los dos hitos del mundo remendado, para el PR C del lote. `m-remiendo-p` es `m-remiendo-a` con ocho lugares más en la orilla: las seis paradas (montes/remiendo-paradas.js) y los dos hitos de etapa, de 36 metros (montes/remiendo-hitos.js); lo que está en la ficha no cambia. Se
// fotografían con `lugar: 'alfiletero' | 'telar' | 'relojes' | 'gata' | 'cierre' | 'jardin' | 'dedal' | 'puntada'` (tomas/remiendo-paradas.json); `t` son los segundos desde que llega «Tú».
export const paradasDelRemiendo = (V, { lee, cambia }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), A = V['m-remiendo-a'], NUEVAS = ['alfiletero', 'telar', 'relojes', 'gata', 'cierre', 'jardin', 'dedal', 'puntada'];
  V['m-remiendo-p'] = {
    ...A,
    'lago.js': [...A['lago.js'], (t) => cambia(t, 'export const LUGARES = { ', `${lee('remiendo-paradas')}\n${lee('remiendo-hitos')}\nexport const LUGARES = { ${NUEVAS.join(', ')}, `), pares([["import { mezcla, Modelo, paso, ruido, semilla } from './util.js';", "import { arranca, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';\nimport { animal as animalDe } from './animales.js';\nimport { oso as osoDe } from './osos.js';"]])],
    // Desde la orilla, el valle de enfrente no proyecta sombra: a esa distancia no se nota y se dibujaba dos veces. Son 350 mil triángulos menos en cualquier lugar de la orilla.
    'montar.js': [...A['montar.js'], pares([['      far.refleja(!enOrilla);\n', '      far.refleja(!enOrilla);\n      if (enOrilla) e.children.forEach((o) => { if (o !== ori.grupo) o.traverse((h) => { if (h.castShadow && h.isMesh) { h.castShadow = false; enfrente.push(h); } }); }); else { for (const h of enfrente) h.castShadow = true; enfrente.length = 0; }\n'], ['  function mueve(dt = 0) {\n', '  const enfrente = []; // lo que deja de hacer sombra mientras se está en la orilla\n  function mueve(dt = 0) {\n']])],
    // «Tú» sin la vara, para lo que se hace con las dos manos: la misma ropa.
    'osos.js': [...(A['osos.js'] ?? []), pares([['/** Lo suelto: de qué hueso cuelga y por dónde se mece. */', "VESTIR['caminante-suelta'] = (m) => VESTIR.tu(m, false, { ...ATUENDO.senda, vara: false });\n/** Lo suelto: de qué hueso cuelga y por dónde se mece. */"]])],
  };
};
