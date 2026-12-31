// (941) Las actividades de los cinco en la plaza: dónde está cada una, dónde se para cada quien al llegar y por dónde entra. Lo que hacen y lo que llevan va en su archivo aparte (en-la-plaza.js).
// Lo leen los tres (tres-lugares.js) y los otros dos (juntos-lugares.js). La plaza es la misma en los cuatro mapas: los sitios también.
const { PI, atan2, cos, sin } = Math;
/** La fuente: el medio, y a cuánto del medio se para cada quien para alcanzar el agua. */
export const FUENTE = [-45.6, 104.2], A_LA_ORILLA = { guia: 3.62, camisita: 3.46, chiquitin: 3.34, peluche: 3.2, peque: 3.2 };
/** Hacia dónde queda cada uno en la fuente, en grados: 0 es el lado de quien mira. Por delante no se pone nadie: daría la espalda. */
export const EN_LA_FUENTE = { peluche: 112, peque: 165, guia: 206, camisita: 243, chiquitin: 292 };
const alAgua = (q) => { const a = (EN_LA_FUENTE[q] * PI) / 180, x = FUENTE[0] + sin(a) * A_LA_ORILLA[q], z = FUENTE[1] + cos(a) * A_LA_ORILLA[q]; return [x, z, atan2(FUENTE[0] - x, FUENTE[1] - z)]; };
/** La rayuela: por dónde va, en x, y su renglón; las casillas que se pisan, en orden; y la fila de los que esperan, detrás, de la cara al frente. */
export const RAYUELA = { z: 106.7, sale: -41.2, casillas: [-39.45, -37.95, -36.45, -34.95, -33.45, -31.95, -30.3], fin: -28.6, fila: 103.5, puestos: [-28.8, -31.4, -34, -36.7] };
/** La tina, en medio de la plaza. */
export const TINA = [-34.6, 105.7];
const enFila = (i, ry = 0.02) => [RAYUELA.puestos[i], RAYUELA.fila, ry];

/**
 * `en`: el sitio de cada uno, [x, z, hacia dónde mira]; `fila`: en qué orden llegan los tres, si no hay otro mejor. `lados`: a la plaza se entra por la panadería (`comen`) o por el arranque del camino (`salida`), y estos son los pasos de cada quien de ahí a su sitio, y al revés al irse;
 * están medidos para no pasar por encima de nadie que ya esté parado, ni de los vecinos ni de las cosas de ninguno de los mapas. `desde`: los pasos de quien ya estaba en la plaza. `hacia`: los de quien se queda en ella. `antes`: cuántos segundos antes que los tres se va Puppy o el más chico, si les queda en el camino; `tarda`: cuántos espera uno de los tres, por lo mismo.
 */
export const ACTOS = {
  flota: { en: Object.fromEntries(Object.keys(EN_LA_FUENTE).map((q) => [q, alAgua(q)])), fila: ['chiquitin', 'camisita', 'guia'], antes: { peque: 6 },
    lados: {
      comen: { guia: [[-40.4, 100.1], [-44.2, 99.6]], camisita: [[-39.8, 100.2], [-40.6, 103.8], [-42.8, 106.8], [-44.4, 107.8], [-45.8, 108.1], [-49.4, 107.9], [-50.8, 106.8], [-51, 105.2], [-50.5, 103.9]], chiquitin: [[-39.8, 100.2], [-41, 104.4], [-42.8, 106.5], [-44.4, 107.7], [-45.6, 108], [-46.8, 107.8]], peluche: [[-37.8, 99], [-41.4, 102.8]], peque: [[-38.8, 99.4], [-41.6, 100.2]] },
      salida: { guia: [[-26.4, 103.8], [-32.6, 100.9], [-37, 100], [-40.4, 100.1], [-44.2, 99.6]], camisita: [[-26.4, 103.3], [-30.6, 102.4], [-36, 103.6], [-42.4, 106.6], [-44.4, 107.8], [-45.8, 108.1], [-49.4, 107.9], [-50.8, 106.8], [-51, 105.2], [-50.5, 103.9]], chiquitin: [[-26.4, 103.3], [-30.6, 102.4], [-35.8, 103.5], [-42.4, 106.4], [-44.4, 107.7], [-45.6, 108], [-46.8, 107.8]], peluche: [[-26.4, 103.2], [-30.6, 102.5], [-38.4, 103.6]], peque: [[-26.6, 103.4], [-33, 100.9], [-37.2, 99.6], [-41.6, 100.2]] },
    },
    // Al levantarse de la siesta ya están ahí: cada quien se va derecho, sin pasar por los cruces.
    desde: { siesta: { directo: 'sin salida', entra: { chiquitin: [[-38.6, 101.4], [-41.4, 99.9], [-44.6, 99.4], [-48.2, 100], [-49.8, 102.2], [-49.8, 104.2]], camisita: [[-35.6, 104.8], [-36.6, 102.6], [-39, 100.8], [-41.8, 99.8], [-44.6, 99.4], [-47.6, 100.4]], guia: [[-29.5, 102.4], [-35, 100.8], [-40.4, 100.1], [-44.2, 99.6]], peque: [[-39.8, 107.9], [-40.5, 105.8], [-40.8, 102.4], [-42.6, 100.4]], peluche: [] } } },
    hacia: { cartero: { directo: 'sin salida', antes: { peque: 7, peluche: 4 }, entra: { guia: [[-44.2, 99.6], [-40.4, 100.1], [-36, 100.4], [-33.2, 103.8]], camisita: [[-50.5, 103.9], [-51, 105.2], [-50.8, 106.8], [-49.4, 107.9], [-44.6, 107.9], [-42.8, 106.8], [-40, 104.4], [-38.2, 104.2]], chiquitin: [[-47.6, 107.3], [-46.4, 108], [-43.4, 109], [-38.4, 108.9], [-34.6, 108.6]], peluche: [[-42.2, 106.6], [-41, 108.6], [-38.4, 108.9], [-34.6, 108.6], [-31.8, 109.4], [-30, 109.45]], peque: [[-41.8, 100.3], [-41, 102], [-40.9, 104.4], [-40.9, 108.4], [-38.4, 108.9], [-34.6, 108.6], [-31, 109.4], [-29.1, 109.8]] } } } },
  rayuela: { en: { camisita: [RAYUELA.sale, RAYUELA.z, PI / 2], guia: enFila(3, 0.05), peluche: enFila(2), chiquitin: enFila(1), peque: enFila(0, -0.05) }, fila: ['camisita', 'guia', 'chiquitin'],
    lados: {
      comen: { guia: [[-36.2, 101.4]], camisita: [[-38.4, 100.2], [-39.2, 101.6], [-40.8, 104.4]], chiquitin: [[-32.5, 102.1]], peluche: [], peque: [[-30.2, 101.8]] },
      salida: { guia: [[-25.6, 104.4], [-29.4, 106], [-34.6, 106], [-36, 105]], camisita: [[-26.2, 104.8], [-28.4, 105.8], [-36, 106.6]], chiquitin: [[-22.8, 104], [-28.8, 105.6], [-30.2, 105.2]], peluche: [[-25.6, 104.4], [-29, 105.6], [-32, 105.6]], peque: [] },
    },
    desde: { siesta: { directo: 'sin salida', entra: { camisita: [[-38.4, 107]], guia: [[-28.4, 102.3], [-35, 102.2]], chiquitin: [[-36.2, 105.2], [-33, 105]], peluche: [[-37, 106], [-34.8, 105.4]], peque: [[-35, 107.8], [-30, 106.4]] } } },
    hacia: { cartero: { directo: 'sin salida', antes: { peque: 7, peluche: 4 }, entra: { guia: [[-36, 105.2], [-33, 105.2]], camisita: [[-40.6, 104.8], [-38.6, 104]], chiquitin: [[-29.8, 106.2]], peluche: [[-31.2, 104.4], [-28.6, 106.4], [-28, 107.6]], peque: [[-28.9, 106.5], [-28.7, 109.2]] } } } },
  tina: { en: { guia: [TINA[0] - 1.35, TINA[1] - 2.55, 0.42], camisita: [TINA[0] + 1.6, TINA[1] - 2.2, -0.62], chiquitin: [TINA[0] - 2.95, TINA[1] + 0.35, 1.0], peque: [TINA[0] + 2.75, TINA[1] + 0.75, -0.9], peluche: [TINA[0] - 1.5, TINA[1] + 2.15, 0.35] }, fila: ['guia', 'chiquitin', 'camisita'], antes: { peque: 5 },
    lados: {
      comen: { guia: [[-36.2, 100.8]], camisita: [[-33.7, 101.5]], chiquitin: [[-38.4, 100.6], [-38.7, 103.6]], peluche: [[-38.4, 100.6], [-38.6, 102.6], [-39.6, 105.6], [-39.2, 107.5], [-37.8, 108.3]], peque: [[-31.2, 101.8], [-30.8, 103.6]] },
      salida: { guia: [[-26.4, 104], [-32.4, 100.8], [-33.9, 100.8]], camisita: [[-25.8, 103.8], [-29.6, 103.2]], chiquitin: [[-26.4, 103.7], [-32.4, 101], [-37.4, 99.8], [-38.4, 100.6], [-38.7, 103.6]], peluche: [[-25, 104.6], [-27.5, 107], [-29.6, 107.7], [-31.4, 108.4], [-34.4, 108.5]], peque: [[-26.4, 103.5], [-30, 103.4]] },
    },
    desde: { siesta: { directo: 'sin salida', antes: { peluche: 0.5 }, tarda: { chiquitin: 3.6 }, fila: ['camisita', 'guia', 'chiquitin'], entra: { guia: [[-28.4, 102.3], [-33.6, 101.7]], camisita: [[-32.4, 107.4], [-31.4, 104.8]], chiquitin: [[-37, 104.6]], peluche: [], peque: [[-36, 110], [-32.8, 108.8]] } } },
    hacia: { cartero: { directo: 'sin salida', antes: { peque: 7, peluche: 4 }, entra: { guia: [[-33.9, 104.1]], camisita: [], chiquitin: [[-38.1, 108], [-37.2, 109.7], [-32.4, 109.8]], peluche: [[-33, 109.8], [-30, 109.45]], peque: [[-29.1, 109.8]] } } } },
  // De dos en dos, o de tres en tres: cada quien con lo suyo, a unos pasos.
  patita: { en: { camisita: [-39.5, 106.7, 1.5], peluche: [-37.26, 106.53, -1.3], peque: [-34.4, 106.3, -1.2], guia: [-31.9, 103.4, 1.1], chiquitin: [-28.1, 104.8, -1.25] }, fila: ['camisita', 'guia', 'chiquitin'],
    lados: {
      comen: { guia: [], camisita: [[-36.3, 101.6], [-39.2, 105.2]], chiquitin: [[-34.4, 99.8], [-30.6, 101.2], [-29.4, 102.2]], peluche: [[-36.4, 101]], peque: [] },
      salida: { guia: [[-26, 103.7], [-28.2, 102.4]], camisita: [[-26, 103.7], [-31.4, 100.6], [-33, 100.8], [-39, 105]], chiquitin: [], peluche: [[-24.6, 104.4], [-25.8, 105], [-27.8, 107], [-35, 108.2]], peque: [[-24.6, 104.4], [-25.8, 105], [-27.6, 106.8]] },
    } },
  arrullo: { en: { guia: [-36.2, 103.7, 0.05], peluche: [-36.2, 105.4, 0.05], chiquitin: [-32.6, 106.3, -1.35], camisita: [-38.9, 105.9, 0.8], peque: [-33.6, 104, -0.7] }, fila: ['guia', 'camisita', 'chiquitin'],
    lados: {
      comen: { guia: [[-36.1, 100.8]], camisita: [[-38.5, 100.4], [-39, 103.4]], chiquitin: [[-31.8, 102.8], [-31.6, 104.6]], peluche: [[-38.4, 100.6], [-38.2, 103.4], [-37.3, 105]], peque: [[-33.8, 102.6]] },
      salida: { guia: [[-26.4, 104], [-32.8, 101.5], [-34.8, 101.7]], camisita: [[-26.4, 103.8], [-37.2, 99.8], [-38.5, 100.4], [-39, 103.4]], chiquitin: [], peluche: [[-26.4, 103.5], [-36.2, 101.6], [-38, 102.6], [-37.8, 104.4]], peque: [[-26.4, 103.5]] },
    },
    // Después de la lección ya están ahí: cada quien da unos pasos.
    desde: { patita: { directo: 'sin salida', entra: { guia: [], camisita: [], chiquitin: [], peque: [], peluche: [] } } } },
  serenata: { en: { guia: [-40.7, 103.9, 0.32], camisita: [-33.2, 103.8, -0.3], chiquitin: [-41.8, 107, 0.5], peque: [-31, 106.4, -0.5], peluche: [-38.3, 106.9, 0.1] }, fila: ['chiquitin', 'guia', 'camisita'],
    lados: {
      comen: { guia: [[-38.3, 100.1], [-39.3, 101.4]], camisita: [[-33.7, 101.4]], chiquitin: [[-38.5, 100.6], [-38.2, 104.2], [-40, 106.2]], peluche: [[-38.4, 100.6]], peque: [[-31.4, 102.2]] },
      salida: { guia: [[-26, 104.1], [-28.2, 102.2], [-33.4, 99.75], [-36.2, 99.1], [-38.2, 100], [-39.3, 101.4]], camisita: [[-26, 103.8], [-29, 101.8]], chiquitin: [[-25.4, 104.7], [-28.8, 106.6], [-30.4, 108.4], [-38.8, 109]], peluche: [[-25.4, 104.7], [-29, 106.8], [-30.6, 108.4]], peque: [[-25.4, 104.8], [-28.3, 106.2]] },
    },
    desde: { siesta: { directo: 'sin salida', entra: { guia: [[-28.2, 102.4], [-33.4, 99.75], [-36.2, 99.1], [-38.2, 100], [-39.2, 101.2]], camisita: [[-34.2, 105.8]], chiquitin: [[-39.4, 104], [-41.4, 105.2]], peluche: [], peque: [[-35, 109]] } } },
    hacia: { cartero: { directo: 'sin salida', antes: { peque: 7, peluche: 4 }, entra: { guia: [[-38.4, 104.9], [-34.5, 105.3], [-33.2, 105.9]], camisita: [], chiquitin: [[-39.6, 108.9], [-32.6, 109.8]], peluche: [[-36.8, 108.4], [-33.2, 109.8], [-30, 109.45]], peque: [[-29.4, 108.7]] } } } },
};
/** El cartero mira desde la izquierda de la fuente, y el músico se corre hacia ella para que no le tape la cara ni la guitarra. */
const A_LA_IZQUIERDA = [-50.5, 107.3, 0.95], JUNTO_A_LA_FUENTE = [-49.1, 101.9, 0.4], DEL_OTRO_LADO = { osezna: [-44.4, 108.3, 0.75], osezno: [-46.9, 108.6, 0.8] };
/** Los vecinos que se corren o se acercan a ver, y dónde: [x, z, hacia dónde mira]. Quien no está aquí sigue en su lugar de siempre. */
const VECINOS = {
  flota: { osezna: [-38.4, 106.9, -1.05], osezno: [-34.6, 110.5, -1.2], cartero: [-29.5, 105.1, -1.15] },
  rayuela: { osezna: [-25.9, 108.2, -1.1], osezno: [-23.4, 107.4, -1], cartero: A_LA_IZQUIERDA, musico: JUNTO_A_LA_FUENTE },
  tina: { abuela: [-40.8, 102.2, 0.75], osezna: [-29.2, 105.7, -0.9], osezno: [-40.6, 108.6, 1.2], cartero: A_LA_IZQUIERDA, musico: JUNTO_A_LA_FUENTE },
  patita: { osezna: [-42.3, 107.8, 1], osezno: [-44.9, 108.5, 1], cartero: A_LA_IZQUIERDA, musico: JUNTO_A_LA_FUENTE },
  arrullo: { osezna: [-30.3, 107.9, -0.95], osezno: [-28.2, 108.8, -0.95], cartero: A_LA_IZQUIERDA, musico: JUNTO_A_LA_FUENTE },
  serenata: { musico: [-36.1, 101.5, 0.02], abuela: [-39.3, 98, 0.1], osezna: [-27.6, 107.9, -0.6], osezno: [-25.2, 108.3, -0.7], cartero: A_LA_IZQUIERDA },
};
/** Del 1 de diciembre al 6 de enero está el portal donde se ponen los oseznos en la rayuela y en la serenata: miran desde el otro lado, por delante de la fuente. Y con los barquitos, el cartero le deja su lugar al guía, que esos días duerme ahí la siesta. */
const CON_EL_PORTAL = { rayuela: DEL_OTRO_LADO, serenata: DEL_OTRO_LADO, flota: { cartero: [-27.6, 105.8, -1.15] } };
/** @param {string} r @param {string} [hoy] AAAA-MM-DD @returns {Record<string, number[]> | null} */
export function vecinosEn(r, hoy = '') {
  const d = hoy.slice(5), l = VECINOS[r];
  return l ? { ...l, ...(d >= '12-01' || (d && d <= '01-06') ? CON_EL_PORTAL[r] : {}) } : null;
}
