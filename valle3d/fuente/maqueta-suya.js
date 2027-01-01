// (834) Lo que cambia de un mapa a otro en la maqueta: los tonos del marco y de la mesa, las capas de tierra que enseña el corte, el adorno del marco y los
// árboles de la loma del túnel. Aquí van los del valle; un mapa con los suyos trae su propio archivo con este nombre.
export const SUYA = {
  /** El zócalo, el marco y la mesa. */
  marco: ['#6d4128', '#8a5634', '#a87a52'],
  /** Tierra negra, barro, talpetate y roca; las piedritas, claras y oscuras; y el filo: zacate verde, zacate seco y arena bajo el agua. */
  capas: { negra: '.150, .090, .055', barro: '.420, .205, .095', clara: '.560, .380, .205', roca: '.262, .252, .262', piedra: '.62, .57, .50', guijarro: '.36, .37, .41', peña: '.262, .252, .262', filo: '.170, .330, .105', seco: '.46, .36, .13', fondo: '.74, .60, .38' },
  /** @type {null | ((piezas: any[], y: number) => import('three').Object3D[])} lo que lleva puesto el marco, a la altura `y` */
  adorno: null,
  /** @type {null | ((g: import('three').BufferGeometry) => import('three').Material)} pinta la loma del túnel, si no es de zacate y roca */
  loma: null,
  /** @type {null | number[][]} puntos [x, y, z] que también tienen que caber al llegar, con la pantalla ancha */
  cabe: null,
};
