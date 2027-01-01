// (601) La rockola de la plaza: qué canciones tiene, cuánto duran y cuándo puede sonar. Lo leen el valle en 3D (`valle3d/fuente/rockola.js`,
// los bailes), la música (`rockola-musica.js`) y la hoja donde se elige (`rockola-hoja.js`). Las cuatro son del valle: música propia.

/**
 * `bpm`: golpes por minuto; `por`, golpes de cada compás; `compases`, cuántos tiene. El músico rasguea 49.7 veces por minuto (gestos.js), así
 * que todas van a un múltiplo de eso y la mano cae con el compás.
 * @type {Record<string, { nombre: string, dice: string, bpm: number, por: number, compases: number }>}
 */
export const CANCIONES = {
  cumbia: { nombre: 'Cumbia del cafetal', dice: 'Frente a frente, con vuelta', bpm: 99.3, por: 4, compases: 24 },
  vals: { nombre: 'Vals de la laguna', dice: 'En pareja y despacio', bpm: 149, por: 3, compases: 48 },
  tren: { nombre: 'El tren de la tarde', dice: 'Todos en fila', bpm: 99.3, por: 4, compases: 24 },
  ronda: { nombre: 'Ronda de la ceiba', dice: 'Los pequeños giran, los demás palmean', bpm: 99.3, por: 2, compases: 48 },
};
/** Lo que dura una canción, en segundos. */
export const duraCancion = (id) => { const c = CANCIONES[id]; return c ? (c.compases * c.por * 60) / c.bpm : 0; };

/** Los ratos de la plaza que ceden el paso al baile. En los demás (una misa, una boda, la fiesta de una meta) la plaza ya tiene lo suyo. */
export const DE_DIARIO = new Set([
  'calleValle', 'calleReino', 'calleRemiendo', 'calleLunes', 'calleMartes', 'calleMiercoles', 'calleJueves', 'calleViernes', 'calleSabado', 'calleDomingo',
  'dosCinco', 'dosFlor', 'dosBalon', 'dosAbrazo', ...Array.from({ length: 12 }, (_, i) => 'retablo' + (i + 1)),
  '', 'rockola', 'amanece', 'clases', 'mercado', 'sombra', 'siesta', 'trompo', 'fresca', 'voceador', 'mejenga', 'atolada', 'pupusas', 'cocina', 'charcos', 'fresco', 'abrigo', 'aire', 'plaza', 'compras', 'tamales', 'estrena', 'recalentado',
  'limpia', 'guarda', 'almuerzo', 'adorna', 'elotes', 'baile', 'patria', 'mangos', 'paletero', 'globos', 'genesis', 'abuelos', 'cafe', 'amistad', 'lectura', 'pizza', 'arbol', 'maestro', 'moneda', 'cartas', 'musicos',
  'primercafe', 'ciencias', 'travesura', 'paso', 'torres', 'poda', 'trono', 'rasgadura', 'faroles', 'martillo', 'trueno', // los del mundo remendado [666]
  'abrepuertas', 'leccion', 'vidrio', 'anuncio', 'feria', 'domingoreal', 'guardia', 'comereal', 'siestareal', 'sobremesa', 'malabares', 'vuelo', 'aguacero', 'libros', 'comal', 'velada', // los del reino [720]
  'nidos', 'marea', 'vivero', 'equilibrio', 'cocofrio', 'hamaca', 'cepillada', 'tendedero', 'plancha', 'frascos', 'conchatecho', 'lanchas', // los de la montaña tortuga [831]
  'reglaDelMuelle', 'panDeTurno', 'cuentoDeBruma']); // y las visitas de la tripulación, en las islas [901]
/** Por qué no puede sonar ahora, o vacío si puede. @param {{ momento?: string, h: number, santo?: boolean, lluvia?: number }} d */
export function rockolaCalla({ momento = '', h, santo = false, lluvia = 0 }) {
  if (santo) return 'Hoy la rockola guarda silencio. El sábado vuelve a sonar.';
  if (h >= 22 || h < 4.5) return 'De noche el pueblo duerme. La rockola vuelve con el pan de la mañana.';
  if (lluvia > 0.02) return 'Con lluvia nadie baila. Cuando escampe, vuelve a sonar.';
  return DE_DIARIO.has(momento) ? '' : 'La plaza está ahora en otra cosa. La rockola suena cuando termine.';
}
