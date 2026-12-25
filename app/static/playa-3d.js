// (554) La playa, detrás del puente: lo que dice el cartel, según la hora y quién haya. Vale para el recorrido, la tele y el Modo ambiental, así que no
// habla del saldo ni de quién mira.

/** @param {string} [momento] el de la plaza: con `playa`, medio pueblo está aquí @param {number} [h] @returns {[string, string]} */
export function cartelDePlaya(momento = '', h = window.libroCielo.hora()) {
  if (momento === 'playa') return ['Un día en la playa', h < 12 ? 'Medio pueblo llegó en el tren. El osezno le corre a las olas y la abuela ya encontró la hamaca.'
    : h < 15.5 ? 'Hay cocos fríos, pelota y un castillo que se parece mucho a la montaña. La abuela sigue dormida.' : 'Nadie se quiere ir todavía. El tren espera con las llantas en el techo.'];
  return ['La playa', h >= 19 || h < 4.5 ? 'De noche solo quedan el farol de la estación y las olas, que no descansan.'
    : h < 7 ? 'Amanece y la arena todavía está fría. El primer tren viene vacío.'
    : h >= 17 ? 'Se va el sol detrás de las palmeras. La arena oscura guarda el calor un rato más.'
    : 'Arena oscura de volcán, palmeras y una estación pequeñita. En Semana Santa y en agosto se llena.'];
}
