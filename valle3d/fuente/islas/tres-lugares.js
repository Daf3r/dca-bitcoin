// Su manta sigue siendo la de casa. Se corre al islote con su libro, sus
// asientos y el peldaño bajo donde se duermen el más pequeño y Puppy.
import { JUNTOS } from './con-ellos.js';
import { GRADAS_BODEGA } from './tres-cosas.js';
import { mezcla, paso } from './util.js';
import { deNoche } from './tres-noche.js';
import * as VALLE from '../tres-lugares.js';
export * from '../tres-lugares.js';

// Las terrazas del puerto cambian la siembra. Abrir solo los pasos a la
// laguna, el prado y el recodo del circo mientras está aquí la familia.
export const TALA = [
  ...VALLE.TALA, [-3.6, 90.08, .37], [-2.14, 94.8, .44], [-2.48, 100.46, .38],
  [24.57, 115.83, .49], [26.15, 113.03, .47], [29.54, 110.57, .37],
  [27.19, 106.04, .42], [27.97, 104.69, .3], [33.39, 103.48, .37],
  [31.72, 100.91, .73], [33.66, 101.71, .74], [35.53, 102.11, .33],
  [37.61, 102.31, .64], [39.26, 102.04, .34],
  [47.76, 95.56, .39], [49.07, 96.53, .46], [50.64, 97.06, .4],
];
// El correo incluye la respuesta de Runa a la izquierda y al pequeño
// con Puppy a la derecha, sin mover el buzón ni el paso a la librería.
export const MIRAS = { ...VALLE.MIRAS, cartero: [[-34, 13, 128.75], [-33.1, 2.4, 107.85], 31.8] };
export const NIDO = 30.1;
const DX = 48.5, DZ = -26.25;
const alIslote = ([x, z, ...r]) => [x + DX, z + DZ, ...r];
const sentado = ([x, y, z, ...r]) => [x + DX, NIDO + (y - VALLE.NIDO), z + DZ, ...r];
const todos = (o, f) => Object.fromEntries(Object.entries(o).map(([q, v]) => [q, Array.isArray(v) ? f(v) : v]));

// El guía se echa hacia atrás al reír. Retrasamos el pie sobre el tablón
// de atrás y ampliamos la lona para seguir tapando la manta.
const paraguas = sentado(VALLE.PUESTOS.paraguas);
paraguas[2] -= 1.18;
export const PUESTOS = {
  ...todos(VALLE.PUESTOS, sentado), paraguas,
  bodega: VALLE.PUESTOS.bodega, postigo: VALLE.PUESTOS.postigo,
};
// Las botas pisan cada huella en su centro. Entre dos huellas el peso
// pasa de la una a la siguiente, sin saltar de golpe los 46 cm de alto.
const [bx, by, bz, br] = PUESTOS.bodega, sx = Math.sin(br), sz = Math.cos(br);
export function pisoAbajo(x, z) {
  const dx = x - bx, dz = z - bz;
  if (Math.abs(dx) < 4 && Math.abs(dz) < 4) {
    const frente = dx * sx + dz * sz, lado = dx * sz - dz * sx;
    if (lado > -1.9 && lado < 1.6) {
      for (let i = 0; i < GRADAS_BODEGA.length - 1; i++) {
        const [, borde, y] = GRADAS_BODEGA[i];
        if (Math.abs(frente - borde) < .34) return by + mezcla(y, GRADAS_BODEGA[i + 1][2], paso(borde - .34, borde + .34, frente));
      }
    }
  }
  return VALLE.pisoAbajo(x, z);
}

export const TABLADO = { ...VALLE.TABLADO, x: VALLE.TABLADO.x + DX, z: VALLE.TABLADO.z + DZ, pata: [2.95, -3, -2.8] };
export const ATAJO = { ...VALLE.ATAJO, trampa: alIslote(VALLE.ATAJO.trampa), frente: alIslote(VALLE.ATAJO.frente) };
export const RODEOS = todos(VALLE.RODEOS, l => l.map(alIslote));
export const HOMBROS = todos(VALLE.HOMBROS, alIslote);
export const A_UN_LADO = todos(VALLE.A_UN_LADO, ([t, ...p]) => [t, ...alIslote(p)]);

// La ruta de Tú no toca su islote. Le hacen señas desde el embarcadero,
// sin tomar el atajo ni lanzarse hacia una escalera que no está aquí.
export const separa = () => null;
const arriba = { ...VALLE.RATOS.arriba, estan: todos(VALLE.RATOS.arriba.estan, alIslote) };
const saludan = { ...VALLE.RATOS.saludan, estan: arriba.estan };
export const saludar = () => saludan;

const { cuento, cuerda } = VALLE.RATOS;
export const RATOS = {
  ...VALLE.RATOS, arriba, saludan,
  ...deNoche({
    estan: todos(cuento.estan, alIslote), asiento: todos(cuento.asiento, sentado), cama: sentado(cuento.cama),
    ronda: { camisita: [alIslote([15.9, 15.15, .35])], chiquitin: [[25.8, 13.4], [25.9, 12.5, 1.1]].map(alIslote) },
    piso: () => NIDO,
  }),
  senales: {
    ...cuerda, va: (q, c, dura) => JUNTOS.va?.('senales', q, c, dura),
    hace: Object.fromEntries(Object.keys(cuerda.estan).map(q => [q, (c, dura) => JUNTOS.hace?.('senales', q, c, dura) ?? cuerda.hace[q](c, dura)])),
  },
};

export const llegada = (de, a, R = RATOS) => VALLE.llegada(de, a, R);
export const caminoDe = (de, a, q) => VALLE.caminoEntre(RATOS, de, a, q);
