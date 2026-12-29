// (784) «Ahora tú». El más chico y Puppy juegan a contestarse en los dos
// cojines. El turno sale del reloj de la villa, también al abrir a mitad.
import { TOMA as V } from './gestos.js';
import { AFUERA } from './peque-dia.js';
import { entre } from './peluche-manos.js';
import { SUELO } from './peluche-paso.js';
import { mezcla, paso } from './util.js';

const { floor, max, min, sin } = Math,
  VUELTA = 36;
// Solo salen del cojín si queda tiempo para completar el aterrizaje.
// El margen se mide en el despegue, aunque la escena se abra en el aire.
const salto = (v, desde, hasta) => (v > 0 && v < 0.72 && desde - v >= 3 && hasta + v >= 3.72 ? v / 0.72 : 0);

/** Ponen los pies en el centro del cojín antes de brincar. Hay poco
 * espacio entre ellos. Levantan la pata de fuera y guardan la de dentro. */
function contesta(x, u, primero, cachorro, desde, hasta, ve) {
  const h = x.H,
    lado = cachorro ? -1 : 1,
    turno = primero ? 0 : 1.35;
  const t = u - turno,
    avisa = entre(0.1, 1.16, 1.55, 2.61, t),
    pie = entre(3.4, 4.45, 15, 16.2, t);
  const solo = t - 5.15,
    doble = t - 8.35,
    losDos = u - 12.1;
  const brinca = salto(solo, desde, hasta) || salto(doble, desde, hasta) || salto(doble - 0.83, desde, hasta) || salto(losDos, desde, hasta);
  const prepara = v => entre(-0.43, -0.14, -0.09, 0.07, v);
  const impulso = max(prepara(solo), prepara(doble), prepara(losDos));
  const agacha = entre(13.2, 13.8, 14.2, 14.8, t),
    toca = entre(18.8, 19.3, 21.2, 21.8, t);
  // Tras saltar, buscan a los otros tres y los saludan desde la baranda.
  const lejos = entre(23, 24.7, 31, 33.5, t),
    hola = entre(27, 28.3, 30.1, 31.4, t);
  // La segunda respuesta enlaza con el salto a dúo. No cambia el sentido de
  // la muñeca de golpe cuando una seña alcanza a la anterior.
  const dos = entre(7.36, 8.4, 9.66, 10.7, t),
    ambos = entre(11.08, 12.16, 12.66, 13.7, u);
  const alza = max(hola, avisa, entre(4.2, 5.24, 5.66, 6.7, t), dos + ambos - dos * ambos);
  const mira = max(entre(0, 0.7, 3.3, 4, u), entre(6, 6.6, 7.25, 7.9, u), entre(16.5, 17.3, 22, 23, u));
  const k = paso(1.5, 3, min(desde, hasta)),
    miraJuego = k * (1 - ve),
    dePie = pie * k;
  if (!k) return;
  x.p[1] += 0.115 * x.L * dePie + 0.05 * dePie + 0.5 * dePie * (1 - dePie);
  x.p[2] -= 0.3 * dePie;
  h.sienta = 1 - dePie;
  h.patalea = mezcla(h.patalea ?? 0, 0.35 + toca * 0.65, k);
  h.prepara = max(h.prepara ?? 0, k * max(impulso, 0.62 * agacha));
  if (brinca) h.brinca = brinca;
  // Si un hermano se asoma por la baranda, le devuelven la mirada.
  h.saluda = (h.saluda ?? 0) * (1 - k);
  h.gira = mezcla(h.gira ?? 0, lado * (0.62 * mira + 0.42 * lejos * sin(1.2 * t)), miraJuego);
  // Al saludar al que se asoma, deja sitio al hocico de Puppy junto a su oreja.
  if (cachorro) h.gira *= 1 - k * alza;
  h.ladea = mezcla(h.ladea ?? 0, lado * (0.14 * avisa - 0.12 * toca), miraJuego);
  h.baja = mezcla(h.baja ?? 0, 0.47 * agacha + 0.11 * toca + 0.2 * lejos, miraJuego);
  h.cielo = mezcla(h.cielo ?? 0, 0.21 * alza, miraJuego);
  h.mece = mezcla(h.mece ?? 0, lado * (0.54 * toca * sin(7 * t) + 0.31 * sin(2.8 * t)), k);
  if (cachorro) h.cola = max(h.cola ?? 0, k * (0.38 + 0.62 * max(mira, alza, toca, ve)));
  h.manos = [0, 1].map(i => {
    const afuera = i === Number(cachorro);
    const arriba = afuera ? alza : 0,
      a = afuera ? toca * (0.5 + 0.48 * sin(t * 7)) : 1;
    // La muñeca pasa por fuera de la mejilla antes de subir. También al
    // volver a la postura que ya traían o al retomar el gesto de saludo.
    const vuelta = afuera ? k * (1 - k) : 0;
    return {
      capas: [
        ...(h.manos[i]?.capas ?? []).map(([p, w]) => [p, w * (1 - k)]),
        [V.reposa, k * (1 - a)],
        [V.panza, k * a],
        [AFUERA, k * arriba * (2 - arriba) + 2 * vuelta * (1 - arriba)],
        [V.sube, k * arriba * arriba],
      ],
    };
  });
}

/** Solo mientras los dos están en casa. Los paseos, la cena, las visitas,
 * las cobijas y la hora del cuento conservan el turno completo. */
export function enElTablado(k, n, s, plan) {
  if (k?.g?.en !== 'casa' || n?.piso !== SUELO || n.H.sienta !== 1 || k.H.sienta !== 1 || s < 5.5 * 3600 || s >= 22 * 3600) return;
  const g = plan.tramos.guia.find(x => s < x.t1);
  if (!g || ['duermen', 'despiertan', 'cuento', 'cenan'].includes(g.rato)) return;
  const a = s % VUELTA,
    vaPrimero = floor(s / VUELTA) % 2 === 0;
  const desde = min(s - k.g.t0, s - g.t0, n.desde),
    hasta = min(k.g.t1 - s, g.t1 - s, n.hasta);
  if (min(desde, hasta) <= 1.5) return;
  contesta(k, a, vaPrimero, false, desde, hasta, k.ve);
  contesta(n, a, !vaPrimero, true, desde, hasta, k.ve);
}
