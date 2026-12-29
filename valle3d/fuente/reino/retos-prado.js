// Las visitas a la fila. Se carga con el mirador. La familia conserva
// sus pasos y su postura de descanso al empezar y al terminar cada prueba.
import { TOMA as V } from './gestos.js';
import { mezcla, paso } from './util.js';

const { sin } = Math;
const FILA = ['peluche', 'camisita', 'peque', 'guia', 'chiquitin'];
const ofrece = { en: [17, 43, 34], dedos: [0.18, 0.14, 1], palma: [-0.3, 1, 0], polo: [38, 28, 5] };
const recoge = { ...ofrece, en: [14, 34, 33], polo: [39, 23, 3] };
const cuenco = { ...recoge, en: [13, 24, 35], polo: [37, 19, 3] };
const suelta = { en: [34, 24, 13], dedos: [0.32, -0.83, 0.32], palma: [-0.48, -0.18, -0.88], polo: [37, 27, 0] };
const celebra = { en: [41, 59, 26], dedos: [0.15, 0.72, 0.7], palma: [-0.35, 0.46, 0.89], polo: [47, 32, 4] };
const delante = { ...celebra, en: [27, 47, 35], polo: [38, 26, 5] };
export const aplaude = { ...V.junta, en: [9, 32, 32] };
const repica = { ...V.vara, en: [32, 56, 31], polo: [45, 30, 7] };
const bandera = { ...V.vara, en: [43, 54, 24], polo: [47, 32, 3] };
const eleva = { ...V.vara, en: [49, 61, 26], polo: [52, 30, 0] };
const pulso = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t));
const toque = (t, cuando, ancho = 0.68) => pulso(t, cuando - ancho, cuando - 0.05, cuando + 0.05, cuando + ancho);

/** El tiempo local va de 0 a 26 s. Todas las poses se mezclan sobre el
 * descanso del juego que acaban de terminar. También sirve al saltar de hora. */
export function reacciona(i, t, q, h) {
  const j = FILA.indexOf(q),
    turno = j * 0.14;
  const ve = pulso(t, 0.17 + turno, 2.56 + turno, 23.6, 25.65);
  if (j < 0 || !ve) return h;
  const rival = i === 5,
    juez = rival && (q === 'guia' || q === 'camisita');
  const lado = i === 0 || i === 4 ? -1 : 1;
  const reto = pulso(t, 3.2, 4.5, 6.8, 8.2),
    logro = pulso(t, 14.4, 15.6, 17.37, 18.6);
  const fiesta = pulso(t, 18.3 + turno, 19.2 + turno, 21.4, 22.4),
    adios = pulso(t, 22.7, 23.5, 24.4, 25.6);
  const manos = [0, 1].map(m => ({ capas: [...(h.manos?.[m]?.capas ?? [])] }));
  // El guía está justo al lado del más chico. Lleva la izquierda hacia
  // delante del pecho para dejarle espacio a las orejas de su vecino.
  const mano = (m, pose, k) => {
    if (k > 0) manos[m].capas.push([q === 'guia' && m === 0 && pose === celebra ? delante : pose, k]);
  };
  const ambas = (pose, k) => {
    mano(0, pose, k);
    mano(1, pose, k);
  };
  ambas(suelta, pulso(t, 0.17 + turno, 1.34, 24.69, 25.64));
  let mira = lado * 0.57,
    arriba = 0.17 * reto,
    inclina = 0,
    asiente = 0,
    salpica = 0;
  if (i === 0) {
    // Asta marca dos golpes. El pequeño y Puppy se devuelven los ecos.
    const puppy = q === 'peluche',
      primero = puppy ? 10.7 : 9.4;
    const golpe = toque(t, primero) + toque(t, primero + 2.7);
    if (puppy || q === 'peque') {
      mano(1, repica, pulso(t, 7.4, 8.62, 13.73, 14.6));
      mano(1, V.vara, golpe);
      asiente = 0.73 * golpe;
    } else {
      mano(0, ofrece, 0.85 * reto);
      inclina = 0.21 * (toque(t, 9.4) - toque(t, 10.7) + toque(t, 12.1) - toque(t, 13.4));
    }
  } else if (i === 1) {
    // La primera luz cruza la fila y la segunda vuelve a encender las dos.
    const a = toque(t, 9.6, 1.14),
      b = toque(t, 11.4, 1.14),
      juntas = toque(t, 13.3, 1.1);
    mano(0, celebra, a * (q === 'camisita' ? 1 : 0.37) + juntas);
    mano(1, celebra, b * (q === 'chiquitin' ? 1 : 0.37) + juntas);
    mira -= 1.11 * a;
    arriba += 0.46 * (a + b + juntas);
  } else if (i === 2) {
    // Julius para las gotas sobre las palmas y deja que caigan todas a la vez.
    const recibe = pulso(t, 8.9, 10.5, 12.6, 14);
    ambas(cuenco, recibe);
    mira -= 0.61 * recibe;
    asiente = 0.29 * recibe;
    arriba += 0.44 * toque(t, 8.84, 1.22);
  } else if (i === 3) {
    const cometa = pulso(t, 7.7, 9, 13.6, 15),
      toma = { guia: 9, camisita: 11, peque: 13 }[q];
    if (toma) mano(1, celebra, toque(t, toma, 1.17));
    arriba += 0.81 * cometa;
    mira -= 0.97 * cometa * paso(9, 11, t);
  } else if (i === 4) {
    const ola = toque(t, 9 + j, 1.26);
    ambas(ofrece, pulso(t, 7.8, 8.58, 13.35, 14.66));
    ambas(celebra, ola);
    salpica = ola;
    inclina = 0.12 * ola;
    mira += 1.13 * pulso(t, 8, 13.8, 21.5, 23);
  } else if (rival) {
    mira = 0.61 - 1.14 * pulso(t, 8.9, 10.1, 12, 13.2) - 0.54 * logro;
    if (juez) {
      const guia = q === 'guia',
        marca = toque(t, guia ? 9.6 : 12.1, 0.95);
      mano(guia ? 1 : 0, bandera, pulso(t, 6.8, 7.95, 22, 22.68));
      mano(guia ? 1 : 0, eleva, marca + logro + fiesta * (0.57 + 0.38 * sin(5 * t)));
    } else {
      ambas(recoge, pulso(t, 8.3, 9.36, 13.12, 14.4));
      asiente = 0.28 * (toque(t, 9.6) + toque(t, 12.1));
    }
  }
  if (!juez) {
    ambas(celebra, 0.88 * logro);
    ambas(aplaude, fiesta);
    ambas(ofrece, 0.68 * fiesta * (0.5 + 0.5 * sin(9 * t - turno)));
  }
  mano(lado < 0 ? 0 : 1, q === 'peluche' ? delante : celebra, adios);
  const vaiven = 0.18 * sin(t * 5.3 - turno) * (fiesta + adios);
  // Si levantan las dos manos siguen la luz por encima de sus cabezas.
  const alza = logro + adios + salpica + (i === 1 ? toque(t, 13.3, 1.1) : 0);
  return {
    ...h,
    manos,
    gira: mezcla(h.gira ?? 0, (mira + (2 - j) * 0.077) * (1 - 0.57 * alza), ve),
    ladea: (inclina + vaiven) * ve,
    cielo: mezcla(h.cielo ?? 0, arriba + 0.49 * alza, ve),
    baja: mezcla(h.baja ?? 0, asiente, ve),
    mece: mezcla(h.mece ?? 0, 1.43 * vaiven, ve),
    prepara: mezcla(h.prepara ?? 0, 0.23 * asiente, ve),
  };
}
