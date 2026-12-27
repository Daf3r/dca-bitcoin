// Los ratos de los diez del reino: a qué hora sale cada uno. Va en la portada (el archivo de los diez baja después). La app vuelve a mirar cada media hora y al cambiar de turno: todos
// los límites caen en punto o a la media, y una fiesta, una visita o una fecha llegan con otro nombre de turno y ganan solas.
const RATOS = ['abrepuertas', 'leccion', 'vidrio', 'anuncio', 'feria', 'domingo', 'guardia', 'almuerzo', 'siestareal', 'sobremesa', 'malabares', 'vuelo', 'aguacero', 'libros', 'comal', 'velada', 'villancico', 'cenareal', 'misareal', 'docereal'];
export const MOMENTO_MUNDO = Object.fromEntries(RATOS.map((k) => [k, k]));
const MANDAN = new Set(['pupusas', 'tp-lluvia', 'posada', 'nb-cena', 'nb-misa', 'nb-doce']); // también le ganan al ánimo del precio, como siempre
export function ratoMundo({ turno = '', hora: h = 12, hoy = '2026-12-24', animo = '', escuela = true, gala = '' }) {
  if (MOMENTO_MUNDO[turno]) return turno; // lo pide una herramienta por su nombre
  if (gala === 'calla' || gala === 'difuntos') return ''; // Jueves y Viernes Santo, 1 y 2 de noviembre: ese día, lo de siempre
  if (animo && !MANDAN.has(turno)) return '';
  const dia = new Date(`${hoy}T12:00:00Z`).getUTCDay(), finde = dia === 0 || dia === 6;
  switch (turno) {
    case 'alba': case 'amanece': return 'abrepuertas';
    case 'manana': return h < 9 ? 'leccion' : h < 10.5 ? 'vidrio' : 'anuncio';
    case 'mananaLibre': return h < 9 ? 'domingo' : h < 10.5 ? 'vidrio' : 'anuncio';
    case 'mercado': return 'feria';
    case 'misa': return 'domingo';
    case 'tortillas': case 'salida': return 'guardia';
    case 'siesta': return 'siestareal';
    // Cuando los tres hermanos andan por la plaza (tres-plaza.js), el turno llega con su nombre: ellos hacen lo suyo y los del reino los acompañan.
    case 'arribaCartas': return 'guardia';
    case 'comen': return 'almuerzo';
    case 'siestaTres': return 'sobremesa';
    case 'tarde': return finde ? 'vuelo' : 'malabares';
    case 'tp-lluvia': return 'aguacero';
    case 'vuelta': return h < 17 ? 'libros' : finde ? 'malabares' : 'vuelo';
    case 'pupusas': return 'comal';
    case 'fresca': return 'velada';
    case 'posada': return 'villancico';
    case 'nb-cena': return 'cenareal';
    case 'nb-misa': return 'misareal';
    case 'nb-doce': return 'docereal';
    default: return void escuela, '';
  }
}
/** De noche descansan: de 22:00 a 4:00 no hace falta bajarlos, salvo que haya fiesta. */
export const losEspera = ({ hora: h = 12, meta = '', turno = '' }) => Boolean(meta) || /^nb-/.test(turno) || (h >= 4 && h < 22);
/** En el reino nadie vigila la montaña a toda hora: es lo del mundo remendado (montar.js lo pide desde los guardianes). */
export const VIGILAN = '';
