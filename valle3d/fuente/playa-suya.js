/**
 * (834) Lo que la playa de atrás (playa.js) deja a cada mapa, además de su arena (orilla-playa.js) y de lo hecho a mano (apeadero.js). Aquí, lo del valle.
 * `piedra`: los tres tonos de la boca del túnel. `rocas`: los de las piedras sueltas. `mata`: lo que crece en el médano. `ceja(m, y)`: lo que corona la boca; `y`, lo alto de su clave.
 * `lancha`: cómo queda la varada, sus bancas [x, ancho] y su remo. `estrellas`: las de mar que se quedan en la arena.
 */
export const SUYA = {
  piedra: ['#cdbb98', '#e4d6b6', '#b09c78'],
  rocas: ['#7d828c', '#92959b', '#6f747f', '#a09f9c'],
  mata: null,
  ceja: null,
  lancha: { pone: (arena) => ({ y: arena(-90.6, -49.8) + 0.24, rz: 0.1 }), bancas: [[-1.2, 1.5], [0.2, 1.7]], remo: [[-1.9, 0.85, 0.75], [0.2, 0.8, 0.95], [2.6, 0.78, 1.05]], pala: { x: 2.8, y: 0.78, z: 1.06, r: 0.02 } },
  estrellas: [[-74.6, -42.9, '#ff8a5a'], [-52.4, -40.2, '#ffb04a']],
};
