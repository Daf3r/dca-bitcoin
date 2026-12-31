// (831) A qué hora sale cada rato de los diez del arrecife. Baja con ellos, después de pintar. La app vuelve a mirar cada media hora y al cambiar de turno: todos los límites caen en punto o a la media, y una
// fiesta, una visita o una fecha llegan con otro nombre de turno y ganan solas.
const RATOS = ['nidos', 'marea', 'vivero', 'equilibrio', 'cocofrio', 'hamaca', 'cepillada', 'tendedero', 'plancha', 'frascos', 'conchatecho', 'lanchas', 'misadeplaya', 'correo', 'almuerzoplaya', 'siestaplaya', 'cantomar', 'cenamar', 'misamar', 'docemar'];
export const MOMENTO_MUNDO = Object.fromEntries(RATOS.map((k) => [k, k]));
const MANDAN = new Set(['pupusas', 'tp-lluvia', 'posada', 'nb-cena', 'nb-misa', 'nb-doce']); // también le ganan al ánimo del precio, como siempre
const POR_TURNO = {
  alba: 'nidos', amanece: 'nidos', manana: 'marea', mercado: 'lanchas', misa: 'misadeplaya', tortillas: 'cocofrio', salida: 'equilibrio', siesta: 'hamaca', tarde: 'cepillada', 'tp-lluvia': 'conchatecho', vuelta: 'tendedero', pupusas: 'plancha', fresca: 'frascos',
  // Cuando los tres hermanos andan por la plaza (tres-plaza.js), el turno llega con su nombre: ellos hacen lo suyo y los de aquí los acompañan.
  reparten: 'correo', comen: 'almuerzoplaya', siestaTres: 'siestaplaya', posada: 'cantomar', 'nb-cena': 'cenamar', 'nb-misa': 'misamar', 'nb-doce': 'docemar',
};
export function ratoMundo({ turno = '', hora: h = 12, animo = '', gala = '' }) {
  if (MOMENTO_MUNDO[turno]) return turno; // lo pide una herramienta por su nombre
  if (gala === 'calla' || gala === 'difuntos') return ''; // Jueves y Viernes Santo, 1 y 2 de noviembre: ese día, lo de siempre
  if (animo && !MANDAN.has(turno)) return '';
  if (turno === 'mananaLibre') return h < 9.5 ? 'equilibrio' : 'vivero'; // sin escuela, la clase de tabla es temprano, con la arena fresca
  if (turno === 'tarde' && h < 15) return 'hamaca'; // la siesta la ocupan casi siempre los tres hermanos: la hamaca sigue cuando ellos ya se fueron a jugar
  return POR_TURNO[turno] ?? '';
}
