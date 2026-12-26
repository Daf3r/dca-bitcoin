// (659) Las medidas del muelle y del puentecito, aparte de las piezas: las usan quien los levanta (muelle-laguna.js) y quien anda por ellos.
export const MUELLE = { x: 38.7, z: 95.6, y: 0.62 };
/** A qué altura del muelle está la escalera. */
export const ESCALERA = 44.85;
/** El puentecito que cruza el arroyo, entre el muelle y el prado: por ahí va el pescador a la plaza. `y(x)`: a qué altura se pisa. */
export const PUENTE = { x0: 44.1, x1: 50.1, z: 101.7, ancho: 1.9, y: (x) => 0.4 + 0.72 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 44.1) / 6))) };
