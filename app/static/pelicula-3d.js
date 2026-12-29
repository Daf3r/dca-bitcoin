// (484) La película del ascenso con el valle de verdad: la cámara empieza en la plaza el día de la primera compra, sube al lado de «Tú» y se abre
// hasta ver la montaña entera, hoy y a la hora de ahora. Pelicula.js lleva la historia (el día, el saldo, los botones) y la pide solo si el
// valle en 3D está puesto; el reloj está en pelicula-3d-cuentas.js, y la cámara, en valle3d/fuente/pelicula.js.
import { R } from './estado.js';
import { altitud, escalaMontana } from './lib.js';
import { otroDia } from './dia-3d.js';
import { puebloDePelicula } from './el-pueblo.js';
import { hoyDelValle, mudar } from './paisaje-3d.js';
import { pista } from './pelicula-3d-cuentas.js';

const CALMA = { lluvia: 0, gris: 0, viento: 0.08, charcos: 0, arco: 0, doble: 0, mar: 0, frente: 0 };
/** Cuánto espera «Tú» al pie del camino, en la plaza. */
const SALIDA = 2_600;
/** Lo que se nota al pasar los meses: las flores, las fiestas de la montaña, la milpa y la nieve de la cumbre. El tiempo de cada día no: cambiaría cada segundo. */
function temporada(f) {
  const { gala, navidad, flor, temporada: t, luna, invierno } = otroDia(f, 12), { nevada } = invierno();
  return { pueblo: puebloDePelicula(f), hoy: f, gala, navidad, flor, luna, regalos: false, cohetes: false, tren: false, reyes: null, temporada: { ...t, faena: '', azacuanes: '' }, invierno: () => ({ nevada, luces: { faroles: 1, ventanas: 1, maestra: 1, horno: 0, humo: 0, sale: false } }) };
}
// En el remendado se muda el hilo de Navidad el 31 y el primero.
const clave = (t) => [t.gala, t.hoy.endsWith('12-31'), t.hoy.endsWith('01-01'), t.navidad, t.flor, t.temporada.milpa, t.invierno().nevada, t.pueblo?.n, t.pueblo?.obras, t.pueblo?.arbol].join();

/**
 * Muda el valle a la película. Devuelve `null` si no está.
 * @param {{ P: { desde: string, dias: number }, marco: HTMLElement, margen: () => [number, number], pie: () => number, alApagar: () => void }} op
 */
export function rodar({ P, marco, margen, pie, alApagar }) {
  const esc = escalaMontana(R.sats, 3), reloj = pista(P.dias, window.libroCielo.hora());
  // El primer día, la plaza está en lo suyo de esa fecha y se queda así hasta que se abre la cámara: subiendo no se ve.
  // ponDia mezcla con el estado anterior. Hace falta la mañana completa, incluso el cero de obra y la carpa ausente.
  const plaza = { ...otroDia(P.desde, 9), hermanos: null, capsula: undefined, cumbre: false, animo: '', meta: '', fauna: '', animal: '', tiempo: CALMA };
  let datos = { ...plaza, ...temporada(P.desde) }, puesta = clave(datos), vista = P.desde, hoy = false, cambio = 0, v = null;
  // (684) Pasan años en un minuto: los tres hermanos se quedan en su cumbre toda la película, también al final, para que no cambien de sitio a la vista. Al cerrar ya están en lo de hoy.
  const deHoy = () => ({ ...hoyDelValle(), hermanos: null });
  const mide = new ResizeObserver(() => v?.mide());
  v = mudar({ marco, pie, margen, dia: () => (hoy ? deHoy() : datos), alApagar: () => { mide.disconnect(); v = null; alApagar(); } });
  if (!v) return null;
  mide.observe(marco);
  // La Navidad y lo de la plaza se arman ahora, y no a mitad de camino.
  if (P.dias > 25 || datos.navidad) v.ponDia({ navidad: true, gala: datos.gala, deUna: true });
  v.ponDia({ ...datos, deUna: true });
  /** Va a los `ms` de la película, en el día `x`. `prisa`: se llegó con el deslizador; `deUna`: es el primer cuadro. */
  function pon(ms, x, { prisa = false, deUna = false } = {}) {
    if (!v) return;
    const abre = reloj.abreEn(ms), acaba = ms >= reloj.ms;
    // El primer día empieza al pie: la primera compra lo echa a andar.
    v.rueda({ alto: ms < SALIDA ? 0 : altitud(x.sats, esc), luz: acaba ? null : reloj.luzEn(ms), plaza: reloj.plazaEn(ms), abre, deprisa: prisa }, deUna);
    // Al abrirse la cámara, la plaza de abajo ya es la de hoy. Mientras se sube, lo del mes: se mira dos veces por segundo.
    const ya = abre > 0.02, t = performance.now();
    if (ya === hoy && (ya || x.fecha === vista || (!prisa && t - cambio < 500))) return;
    vista = x.fecha;
    cambio = t;
    const mes = temporada(x.fecha), c = clave(mes);
    if (ya === hoy && c === puesta) return;
    hoy = ya;
    puesta = c;
    datos = { ...plaza, ...mes };
    // Si «Tú» sigue cerca del pueblo, los vecinos se ven: van andando a lo que toca hoy.
    v.ponDia({ ...(hoy ? deHoy() : datos), deUna: altitud(x.sats, esc) > 0.3 });
  }
  return {
    ms: reloj.ms, diaEn: reloj.diaEn, msDe: reloj.msDe, pon,
    /** El valle vuelve a la portada, en hoy. */
    cierra() {
      mide.disconnect();
      if (!v) return;
      const de = v;
      v = null;
      de.rueda(null);
      de.ponDia({ ...hoyDelValle(), deUna: true });
      mudar(null);
    },
  };
}
