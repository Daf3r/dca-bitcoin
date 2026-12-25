// ── Las islas del cielo: lo que comparten sus dos composiciones. Se cose en terreno.js, después de lo esculpido. Un pedazo de montaña se soltó; abajo quedó su hueco, con agua, y las islas están amarradas. ──
const RAD = Math.PI / 180;
/** Una isla: `c`, su centro; `r`, medio ancho y medio hondo del filo; `y`, a qué altura va el filo; `sube`, lo que se levanta encima; `hondo`, lo que cuelga; `llano`, qué parte de arriba es plana. */
function isla({ c: [cx, cz], r: [rx, rz], y, sube, hondo, s, llano = 0.5, punta = 1, forma = 0.9, ladea = 0 }) {
  const borde = (a) => 1 + 0.08 * Math.sin(2 * a + s) + 0.06 * Math.sin(3 * a + s * 2.1) + 0.045 * Math.sin(5 * a + s * 3.3), q = (x, z) => { const u = (x - cx) / rx, v = (z - cz) / rz; return Math.hypot(u, v) / borde(Math.atan2(v, u)); };
  const alto = (k) => y + sube * tope((1 - k) / (1 - llano)) ** forma, bajo = (k) => y - 1.1 - hondo * Math.max(0, 1 - k ** punta) ** 0.85, chico = Math.min(rx, rz);
  /** Un punto de la ladera a `g` grados (180, a la izquierda; 90, a quien mira) y a la altura `h`; `sale`, metros hacia afuera. */
  const en = (g, h, sale = 0.5) => { const a = g * RAD, k = 1 - (1 - llano) * tope((h - y) / sube) ** (1 / forma), b = borde(a) * k; const x = cx + Math.cos(a) * (rx * b + sale); return [x, cz + Math.sin(a) * (rz * b + sale), h + (x - cx) * ladea, 'rama']; };
  const d = (x, h0, z) => { const k = q(x, z), h = h0 - (x - cx) * ladea; if (k > 2.2) return (k - 1) * chico * 0.6; const n = ruido3(x, h, z, 0.16) * 2.6 + ruido3(x, h, z, 0.42) * 1; return Math.max((h - alto(Math.min(k, 1))) * 0.62 + n * 0.45, (bajo(Math.min(k, 1)) - h) * 0.6 + n * 0.9, (k - 1) * chico * 0.8 + n * 0.55); };
  return { d, en, q, alto, bajo, ladea, c: [cx, cz], r: [rx, rz], y, sube, hondo, s, llano };
}
/** El hueco que dejó: un lago con el borde roto. Alrededor, el suelo sube en gradas anchas, y ahí van los campos de flores. */
function hueco({ c: [cx, cz], r: [rx, rz], agua = 8.2, sale = 84 }) {
  const q = (x, z) => { const u = (x - cx) / rx, v = (z - cz) / rz, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.05 * Math.sin(3 * a + 1) + 0.04 * Math.sin(5 * a + 2) + 0.03 * Math.sin(9 * a)); };
  /** Lo alto del borde: bajo y abierto hacia quien mira; atrás, el corte de la montaña que se fue. */
  const filo = (x, z) => { const g = Math.atan2((z - cz) / rz, (x - cx) / rx) / RAD, f = (g + 360) % 360, atras = paso(150, 215, f) * paso(395, 330, f < 90 ? f + 360 : f), lado = Math.max(paso(118, 165, f) * paso(260, 200, f), f < 90 ? paso(52, 18, f) : paso(300, 345, f)); return 9.1 + lado * 2.4 + atras * 2 + (ruido(f * 0.09, 3) - 0.5) * 4 * Math.max(atras, lado * 0.7) - 1.6 * paso(9, 3, Math.abs(f - sale)); };
  const suelo = (x, z, hoy) => {
    // Gradas anchas de prado, cada 2.2 m; la de la escuela, a su altura.
    let h = -suave(-hoy, -9.6, 2.2); const f = h / 2.2, e = (Math.floor(f) + paso(0.66, 0.96, f - Math.floor(f))) * 2.2, w = paso(1.2, 3.4, h) * paso(24, 40, z); h = mezcla(h, e, w * 0.9); h = mezcla(6.66, h, paso(9, 15, Math.hypot((x - 18.6) / 1.25, z - 75)));
    const k = q(x, z); if (k > 1.6) return h; const b = filo(x, z);
    return k < 1 ? mezcla(agua - 3, b, paso(0.86, 0.985, k)) : mezcla(b, h, paso(1.02, 1.5, k));
  };
  return { q, filo, suelo, c: [cx, cz], r: [rx, rz], agua };
}
/** El agua que sale del hueco, y la que sigue hasta la laguna. */
const RIOS = { rioAlto: [[27.4, 36.4], [27.6, 39.6], [27.8, 43.2], [27.2, 47], [26.4, 50.4]], rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]] };
/** Del pueblo al borde del hueco: una sola curva grande entre las flores. */
const SALIDA_CIELO = [[-17.8, 102.9], [-9.6, 95.8], [-2, 89.6], [3.4, 82.6], [3.8, 74.6], [-0.6, 67], [-7.6, 60.4], [-13.6, 53.6], [-17.6, 46.4], [-19.4, 39.4]];
