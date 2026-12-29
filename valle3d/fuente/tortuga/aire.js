// (873) Los colores de la costa a cada hora. El mar manda: turquesa y transparente junto a la arena de día, nácar al alba, y añil al irse el sol; de noche, un azul que deja ver lo bajito. El cielo
// es de mar abierto, azul y limpio de arriba abajo; el durazno queda pegado al horizonte. La bruma casi no pesa: la arena ya da bastante amarillo.
import * as T from 'three';

/**
 * Por dónde van el sol y la luna. Salen del mar, debajo del saldo de la tele; cruzan deprisa por detrás del coral, asoman entre los tres hermanos y «Tú», pasan por encima de la cumbre y bajan por
 * la derecha, a un lado de la aleta levantada, hasta meterse detrás de la tortuga que sigue. Así nada los deja partidos a media altura por horas.
 */
const SUBE = [[576, 490], [588, 409], [603, 359], [618, 321], [634, 301], [793, 293], [827, 204], [864, 101], [878, 31], [903, -20], [951, -62], [1020, -86], [1082, -103]], BAJA = [[1178, -94], [1283, -56], [1379, -10], [1462, 44], [1532, 97], [1586, 161], [1606, 230], [1611, 296], [1611, 358], [1610, 429], [1610, 504]];
const por = (horas, l) => horas.map((h, i) => [h, ...l[i]]);
export const CAMINO = {
  sol: [...por([4.7, 5.2, 5.8, 6.5, 7.05, 7.4, 7.8, 8.2, 8.7, 9.5, 10.6, 11.6, 12.2], SUBE), ...por([13.2, 14.1, 14.8, 15.4, 15.9, 16.5, 17, 17.4, 17.75, 18.3, 19.05], BAJA)],
  luna: [...por([19.05, 19.5, 19.9, 20.4, 20.8, 21.1, 21.4, 21.7, 22.1, 22.6, 23.2, 23.8, 24.2], SUBE), ...por([25, 25.6, 26.1, 26.6, 27, 27.4, 27.7, 28, 28.2, 28.45, 28.7], BAJA)],
};
export const AIRE = {
  madrugada: { agua: '#173a6b', aguaBaja: '#3b7f9c' },
  claridad: { cielo: ['#26508a', '#507fb2', '#89a0c2', '#d6a9b6', '#f8b498'], halo: '#ffb89a', niebla: '#7b90b4', nieblaSol: '#c8a6b4', agua: '#2f6496', aguaBaja: '#7f9cbc' },
  alba: { cielo: ['#2f5e98', '#6090c0', '#a8accc', '#f3aeb0', '#ffa684'], halo: '#ffb89a', niebla: '#a29cba', nieblaSol: '#f2b8aa', agua: '#4b76a6', aguaBaja: '#a9b4c4', nube: '#f2c4c6' },
  amanecer: { cielo: ['#74b6dc', '#a9d5e2', '#eadfd2', '#ffc9a0', '#fc9f82'], cenit: '#bed4f2', niebla: '#ead0c0', agua: '#52a2c0', aguaBaja: '#b9d2c8', nubeS: '#d3a2ac' },
  temprano: { cielo: ['#4fafe0', '#83cdec', '#c2e8ee', '#ffe2ae', '#ffc289'], luz: '#ffdfae', niebla: '#cfe6e6', nieblaSol: '#ffe6b8', agua: '#1f9fc0', aguaBaja: '#8fe2d2', nubeS: '#b3cbe6' },
  manana: { cielo: ['#2f9fdf', '#5bbce9', '#97dbf1', '#c8eef5', '#e6f6ee'], cenit: '#b8e2fc', suelo: '#c0b492', niebla: '#b8e3ee', nieblaSol: '#ebf6ea', agua: '#0f9fc2', aguaBaja: '#7cebdc', nubeS: '#b4d2ec' },
  mediodia: { cielo: ['#2997dc', '#52b6e8', '#91d8f2', '#cdeef7', '#f2f6e8'], luz: '#fff8ea', cenit: '#bde6fc', suelo: '#c4b896', niebla: '#b0e2ec', nieblaSol: '#eef4e2', agua: '#0a98c2', aguaBaja: '#6cefdc', nubeS: '#b6d6ec' },
  dia: { cielo: ['#4db4dc', '#80d0e6', '#bbe9ec', '#f6efd2', '#ffdcae'], agua: '#0f9fc2', aguaBaja: '#7feadb' },
  dorada: { cielo: ['#2f8fd2', '#5aafe0', '#9fd4ee', '#f2ecdc', '#ffdaa0'], suelo: '#a29684', niebla: '#a6dce8', nieblaSol: '#ffe9c0', agua: '#0f9abf', aguaBaja: '#7fe8d8', nubeS: '#a3b4d8' },
  oro: { cielo: ['#2462a4', '#3c7fb6', '#6fa1c4', '#f4d6a8', '#ffc672'], agua: '#2f82b2', aguaBaja: '#98c8cc' },
  naranja: { cielo: ['#26428a', '#4a64a0', '#a48aa2', '#f8a06c', '#ffbc5c'], agua: '#4a74ac', aguaBaja: '#9caebe' },
  tarde: { agua: '#4a5f9e', aguaBaja: '#8fb0c0' },
  azul: { cielo: ['#101f4a', '#1f3672', '#484c8a', '#b66c82', '#f3a070'], agua: '#2f4a8c', aguaBaja: '#5f86ae' },
  noche: { agua: '#123668', aguaBaja: '#2f7796' },
  // La luz fría de la lluvia, sobre la arena, daba verde.
  lluvia: { luz: '#f2e0d2', suelo: '#a88f84', cenit: '#cfc6de', agua: '#2f7f94', aguaBaja: '#7cbfc0', tinte: new T.Vector3(1.03, 0.93, 1.08) },
};
