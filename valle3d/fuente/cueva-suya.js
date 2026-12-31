/**
 * (834) Lo que la cueva (cueva.js) deja a cada mapa, además de sus paredes: con qué forma nace cada luz y qué más brilla. Aquí, nada: cristales y roca.
 * `racimo(cr, cual, base, menos)`: la luz de un campamento. `cristal`: su sombreador. `pared` y `poza`: un pedazo más de los suyos. `cielo`: el color del techo y el del piso. `vive(G, poza)`: lo que se mueve; devuelve quien lo mueve.
 * @typedef {{ x: number, cx: number, cz: number, rx: number, rz: number, y?: number }} Poza
 * @type {{ racimo: null | ((cr: any, cual: number, base: any[], menos?: number) => void), cristal: (t: string) => string, pared: (d: Poza) => string, poza: (d: Poza) => string, cielo: [string, string], vive: null | ((G: any, d: Poza) => (t: number) => void) }}
 */
export const SUYA = { racimo: null, cristal: (t) => t, pared: () => '', poza: () => '', cielo: ['#8796d8', '#2d2745'], vive: null };
