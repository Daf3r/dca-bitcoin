// ── La cadena de volcanes del fondo (se cose en lejania.js) ──
/** Cada cono: dónde está, qué tan alto (menos es más alto), cuánto abre y lo ancho de su boca. Ninguno echa humo. */
const CONOS = [[-560, 268, 330, 26], [-210, 296, 260, 14], [112, 246, 300, 22], [392, 292, 210, 34], [640, 322, 190, 12], [1330, 318, 200, 20], [1560, 286, 230, 18], [1836, 252, 300, 30], [2140, 300, 230, 12], [2470, 270, 320, 24]];
/** El perfil: la falda de un volcán es muy tendida abajo y empinada arriba; la boca va mordida, un labio más alto que el otro. */
function conos(px) {
  let y = 346 + (fbm(px * 0.012, 2) - 0.5) * 22;
  for (const [x, alto, w, b] of CONOS) {
    const d = px - x, q = Math.abs(d), boca = q < b ? (1 - (q / b) ** 2) * b * 0.24 - d * 0.10 : 0, k = Math.max(0, q - b) / w;
    y = Math.min(y, alto + boca + (352 - alto) * (1 - Math.exp(-k * 2.5)) / (1 - Math.exp(-2.5)) * (k > 1 ? k : 1) + (k > 0 ? (fbm(px * 0.03 + x, 4, 2) - 0.5) * 9 * Math.min(1, k * 4) : 0));
  }
  return y;
}
