// ── Hacia dónde camina «Tú». Se cose al final de terreno.js. ──
/** El rumbo a `s` metros de la salida, tomado de tres metros de camino: así no salta de un trocito al siguiente. */
export function rumbo(s, W = 1.6) {
  const L = largos.at(-1), a = enLargo(Math.min(Math.max(0, s - W), L - 2 * W)).p, b = enLargo(Math.max(Math.min(L, s + W), 2 * W)).p; return [b.x - a.x, b.z - a.z];
}
/** Al subir de espaldas se le ve un poco la cara: el giro se queda corto por los lados y se completa justo atrás, sin saltar. */
export const deEspaldas = (r) => { const q = Math.abs(r); return q < 1.4 ? r : Math.sign(r) * (q - 0.45 * Math.sin((Math.PI * (q - 1.4)) / (Math.PI - 1.4))); };
