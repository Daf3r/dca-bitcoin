// (802) Lo que la tele enseña en vivo, sin salir del valle: «La cámara del tiempo». Aquí se dice qué día y con qué datos; cómo se ve lo lleva valle3d/fuente/tele-viva.js. Lo pide tele-3d.js la primera vez que toca.
import { $, R } from './estado.js';
import { otroDia } from './dia-3d.js';
import { hoyISO } from './lib.js';
import { alDia, hoyDelValle } from './paisaje-3d.js';
import { caminoDesde, saldoAtras } from './tele-atras.js';
import { farolesDe } from './tele-recuerdos.js';
import { tele } from './tresd.js';

const raiz = document.documentElement;

/** La hora del valle aquel día: la de la mañana en que los hermanos salen al camino a saludar a «Tú». A qué hora se compró no se sabe, y no se inventa. */
const MANANA = 7.6;
/** Ese día no llueve y ellos están en el camino, pasara lo que pasara en la plaza. */
const CALMA = { lluvia: 0, gris: 0, viento: 0.08, charcos: 0, arco: 0, doble: 0, mar: 0, frente: 0 }, SALUDAN = [['descansan', 0, 7.1], ['saludan', 7.5, 8], ['descansan', 8.4, 24]];
const diaYMes = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'long', timeZone: 'UTC' });

/**
 * Lleva el valle al recuerdo `i` de `lista` y vuelve. Devuelve la escena, con `corta(ya)` por si llega algo más importante y `pasa(n)` para ir al de antes o al de después, o null si no pudo. `como`: 'saldo', la cifra vuelve
 * atrás con él; 'letrero', lo dice el letrero del prado y la cifra no se mueve. `seguidos`: de uno se va al que sigue, hasta hoy.
 * @param {any} valle @param {import('./tele-recuerdos.js').Recuerdo[]} lista @param {number} i @param {{ libro: boolean, como?: string, seguidos?: boolean, alFin: () => void }} op
 */
export async function alRecuerdo(valle, lista, i, { libro, como = 'saldo', seguidos = false, alFin }) {
  const letrero = como === 'letrero' && Boolean(valle.tele.letrero?.sitio), nombre = (/** @type {import('./tele-recuerdos.js').Recuerdo} */ r) => (libro ? r.titulo : r.tuyo);
  /** @type {ReturnType<typeof saldoAtras> | null} */
  let cifra = null;
  /** A cuál se pidió ir, mientras la mirada sube. @type {number | null} */
  let quiere = null;
  const hoy = () => { tele.pasado = null; cifra?.pon('fin', 1); };
  /** Todo lo de un recuerdo. @param {number} n */
  function el(n) {
    const r = lista[n], sigue = seguidos ? lista[n + 1] : undefined, camino = caminoDesde(r.fecha, r.alt, sigue?.fecha), dice = `${r.cuando} · ${nombre(r)}`;
    i = n;
    quiere = null;
    if (!letrero) { if (cifra) cifra.cambia(camino, dice); else cifra = saldoAtras(camino, dice); }
    return {
      alts: camino.alts, secas: camino.secas, bandera: r.campo < 2 ? r.campo : -1, semanas: farolesDe(R.items, r.fecha), luegoSemanas: sigue ? farolesDe(R.items, sigue.fecha) : null, cuenta: (/** @type {string} */ que, /** @type {number} */ u) => cifra?.pon(que, u),
      otro: sigue ? () => el(n + 1) : null, placa,
      enLetrero: letrero ? [diaYMes.format(new Date(`${r.fecha}T12:00:00Z`)), r.fecha.slice(0, 4), nombre(r)] : null,
      aAquel() {
        const de = performance.now(), segundos = () => MANANA * 3600 + (performance.now() - de) / 1000;
        const dia = () => { const d = otroDia(r.fecha, segundos() / 3600); return { ...d, meta: '', tiempo: CALMA, hermanos: d.hermanos && { ...d.hermanos, ratos: SALUDAN } }; };
        tele.pasado = { doce: segundos, dia };
        return dia();
      },
      aHoy() { tele.pasado = null; return hoyDelValle(); },
      alFin() { hoy(); alFin(); alDia(); },
    };
  }
  const escena = await valle.tele.enVivo('recuerdo', el(i));
  if (!escena) return null;
  if (letrero) raiz.toggleAttribute('data-tv-pasea', true);
  return {
    corta: (/** @type {() => void} */ ya, deUna = false) => escena.corta(() => { hoy(); ya(); alDia(); }, deUna),
    /** Al de antes o al de después. Antes del primero no hay nada; después del último está hoy, y entonces devuelve false. */
    pasa(/** @type {number} */ n) {
      const a = Math.max(0, (quiere ?? i) + n);
      if (a >= lista.length) return false;
      if (a === i && quiere === null) return true;
      quiere = a;
      escena.salta(() => el(quiere ?? i));
      return true;
    },
  };
}

/** Hasta dónde llega la placa de la cifra: su orilla derecha y la de abajo, en la pantalla de -1 a 1. Nadie se queda debajo. */
function placa() {
  const saldo = /** @type {HTMLElement} */ ($('s-saldo-v').closest('.saldo')), { left, bottom } = saldo.getBoundingClientRect(), ancho = Number.parseFloat(/** @type {HTMLElement} */ ($('montana').parentElement).style.getPropertyValue('--tv-placa')) || saldo.offsetWidth;
  return [((left + ancho + 24) / innerWidth) * 2 - 1, 1 - ((bottom + 14) / innerHeight) * 2];
}
/** Las escenas que no salen de hoy: `cuestaAbajo` y `luzPorSemana` (valle3d/fuente/tele-ideas.js). @param {any} valle @param {string} cual @param {{ alFin: () => void }} op */
export async function enEscena(valle, cual, { alFin }) {
  const semanas = farolesDe(R.items, hoyISO()).filter(Boolean).length;
  if (cual === 'luzPorSemana' && !semanas) return null;
  return valle.tele.enVivo(cual, { semanas, alFin });
}
