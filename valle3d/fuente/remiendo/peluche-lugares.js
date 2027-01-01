// (731) Los sitios del cachorrito en el mundo remendado: los de siempre, contados desde su manta y su carrito. Cambia por dónde entra al bolsillo: derecho desde el paso de cebra, que por el cruce de la puerta haría una horquilla.
import * as VALLE from '../peluche-lugares.js';

export * from '../peluche-lugares.js';
export const SALE = { ...VALLE.SALE, cruce: ['detras', 'cebra'] };
/** (735) La vista de la cumbre tiene que abarcar la máscara y la bandera, y ahí los cuatro se ven chiquitos: mientras cenan se mira de cerca, con la máscara al lado. */
export const MIRA = {
  p: [6, 47.5, 46], o: [11, 45.2, 0], fov: 22,
  /** (819) En la tele, tres miradas: los cinco, las caras de los tres hermanos y los dos amigos. A qué segundo de la visita llega cada una, desde dónde, hacia dónde y cuánto abarca. */
  tele: [
    [0, [7, 52, 26], [7.3, 44.2, 2.3], 28], [16, [4, 52, 25.5], [7.3, 44.2, 2.3], 28],
    [23, [11.4, 48, 18], [10.6, 46.2, 1], 25], [37, [9.4, 48, 18.2], [10.6, 46.2, 1], 25],
    [43, [8.4, 47.4, 17], [7.7, 42, 4], 21], [59, [6, 46.4, 17.6], [7.7, 42, 4], 21],
    [67, [7, 52, 26], [7.3, 44.2, 2.3], 28],
  ],
};
