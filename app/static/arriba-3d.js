// (553) Sentarse en la cumbre con los tres a mirar el valle: lo que dice el cartel, según la hora. Vale para el recorrido y para el Modo ambiental, así
// que no habla del saldo ni de quién mira.

/** @param {{ h?: number, estrellas?: boolean }} d la hora y si los tres bajaron al prado a contar estrellas (532) @returns {[string, string]} */
export function cartelDeArriba({ h = window.libroCielo.hora(), estrellas = false } = {}) {
  const linea = estrellas ? 'Esta noche los tres bajaron al prado a contar estrellas y dejaron el sitio libre.'
    : h >= 22 || h < 4.5 ? 'El pueblo duerme, y al otro lado del lago queda alguna luz.'
    : h < 7 ? 'Amanece sobre el pueblo, el cafetal y el lago.'
    : h < 17 ? 'Abajo, el pueblo y el cafetal; enfrente, la otra orilla del lago. Así lo ven los tres todos los días.'
    : h < 18.6 ? 'Se va el sol, y abajo el pueblo empieza a encender sus luces.'
    : 'El pueblo ya encendió sus ventanas, y al otro lado del lago también hay luces.';
  return ['Desde la cumbre', linea];
}
