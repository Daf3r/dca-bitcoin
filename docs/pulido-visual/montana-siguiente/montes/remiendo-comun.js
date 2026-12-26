// ── El mundo remendado: los pedazos. Se cose en terreno.js, detrás de cuerpo-comun.js. La misma cuenta la hace el sombreador (remiendo-piezas.js): si cambia aquí, cambia allá. ──
/** Lo alto en la pantalla, más o menos: así los pedazos se ven grandes y con buena forma desde el valle. */
const altoVisto = (y, z) => y - 0.36 * Math.abs(z + 6);
