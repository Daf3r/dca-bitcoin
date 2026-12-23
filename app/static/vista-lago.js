// El lago desde la orilla, con el cielo de cualquier hora (500). Son siete fotos del valle en 3D (`foto-vista-*.webp`, valle3d/vistas.json) que se
// funden una con otra: la usan «El cielo de hoy» y las ventanas de los refugios. Aquí solo se decide cuáles se ven y cuánto.

/** Desde qué hora manda cada cielo; entre uno y otro, se funden. */
const HORAS = [[0, 'noche'], [4.6, 'noche'], [5.6, 'alba'], [6.4, 'alba'], [8, 'dia'], [16.4, 'dia'], [17.6, 'tarde'], [18.3, 'tarde'], [19.2, 'noche'], [24, 'noche']];
/** Lo que se pone encima de día: el cielo gris, la lluvia o el arcoíris. */
const TIEMPOS = {
  nubes: [['gris', 0.92]], frente: [['gris', 0.7]], llovizna: [['gris', 1], ['lluvia', 0.6]], lluvia: [['lluvia', 1]], aguacero: [['lluvia', 1]], escampa: [['arco', 1]],
};

/** Los cielos de esa hora, de atrás hacia delante: cuál y con cuánta fuerza. @param {number} h @param {string} [estado] @returns {[string, number][]} */
export function cielosDelLago(h, estado = '') {
  const i = Math.max(1, HORAS.findIndex(([t]) => t >= h));
  const [t0, a] = HORAS[i - 1], [t1, b] = HORAS[i], t = (h - t0) / (t1 - t0 || 1);
  const capas = /** @type {[string, number][]} */ ([[a, 1]]);
  if (a !== b && t > 0) capas.push([b, t]);
  // De noche no se pinta el gris del día: el cielo cerrado se nota por la tarde y al amanecer, a medias.
  const claro = capas.reduce((s, [c, k]) => s * (1 - k) + k * ({ dia: 1, alba: 0.5, tarde: 0.6 }[c] ?? 0), 0);
  for (const [c, k] of claro > 0.02 ? (TIEMPOS[estado] ?? []) : []) capas.push([c, k * claro]);
  return capas;
}

/** Pinta la vista dentro de `caja`. Cada foto se pide la primera vez que hace falta. @param {Element} caja @param {number} h @param {string} [estado] */
export function pintarLago(caja, h, estado) {
  const capas = new Map(cielosDelLago(h, estado));
  for (const c of capas.keys()) {
    if (caja.querySelector(`:scope > .vl-${c}`)) continue;
    const i = document.createElement('i');
    i.className = `vl vl-${c}`;
    caja.append(i);
  }
  for (const e of /** @type {NodeListOf<HTMLElement>} */ (caja.querySelectorAll(':scope > .vl'))) {
    const c = e.className.slice(6);
    e.style.opacity = String(Math.round((capas.get(c) ?? 0) * 1000) / 1000);
    e.style.zIndex = String([...capas.keys()].indexOf(c) + 1);
  }
}
