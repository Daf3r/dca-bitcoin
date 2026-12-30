// (661) La ficha del mundo remendado. Qué es cada cosa, en ../mundo.js.
import { DE_PASO } from '../../../app/static/gato.js';
import { trae } from './cocido.js';
import { mezcla } from './util.js';
import { HILADO } from './lumbres.js';
import { LUNA_APAGADA } from './luna-apagada.js';
import { PRADO } from './prado-cosido.js';
import { DE_QUE, TELA } from './tela.js';

export const DE_CUENTO = false;
export const ARBOLES_LIBRERIA = null;
// (783) Las dos copas, la hierba y una flor dejan paso en el recodo entre la torre y la obra.
export const SEPARA_RAICES = [
  [-17.6, 74, 145, 40, .05], [-17.692, 75.725, -35, 141, .05], [-20.391, 75.097, 124, 261, .03],
  [-21.28, 81.186, -40, 25, .015],
  [25.16, 83.654, -3, -1], [40.154, 80.242, 5, 11], [26.296, 82.758, 2, 5], [136.969, 24.734, 45, 10],
];
export const prepara = () => trae('remiendo');
/** A un lado de la peña de lava: más adentro, media estación quedaba metida en ella. */
export const CABLE_ARRIBA = [72.8, 29.8];
/** La falda de la capa sube más que la ladera de siempre: las torres levantan más el cable, y el andén de arriba va sobre sus patas. Con la segunda más alta el cable hacía un pico y la cabina daba un tirón (los_paseos.mjs). */
export const POSTES = [[0.41, 9.1], [0.73, 9]], ALTO_ANDEN = 5.2, ALTO_ABAJO = 3;
export const ROTULOS = { c100k: [5.4, 7.2], c1M: [-0.9, 13.1], b1M: [0, 3], cima: [-4.4, 5.4] };
/** 1M, encima de su bandera, que a los lados están la mano y «Tú»; 100k, a la derecha de la suya. El tercero dice por dónde se toma la cifra, para que una larga («100 BTC») no pise la bandera. En un teléfono, la cumbre va cerca de su bandera. */
export const acomodaRotulo = (k, q, an, en) => {
  if (k === 'c1M' && (an < 380 || (an > 640 && an < 1000))) { const [x, y] = en(2.2, 12.2); return [Math.min(an - 40, x + (an < 380 ? 11 : 3)), y, '0%']; } // a la derecha: en lo más angosto, que encima no deja sitio a «Tú»; con el teléfono acostado, que ahí está uno de los guardianes (669)
  if (k === 'c1M') { const [x, y] = en(-0.9, 13.1); return [Math.min(an - 26, x), y - 9, '-50%']; }
  if (k === 'c100k') { const [x, y] = en(an < 600 ? 5.4 : 8.3, 7.2); return [x + 7, y, '0%']; }
  return an < 600 && k === 'cima' ? en(-3.4, 6.4) : q;
};
/** La máscara y los tres: ahí no va la cifra de la próxima etapa. */
export const NO_TAPA = Array.from({ length: 120 }, (_, i) => [12 + (i % 12) * 2, 39 + Math.floor(i / 12) * 1.6, 8]);
export const LETREROS = { entre: 9, cerca: 6, lejos: 6, lados: [1.5, 1.9, 2.4], junto: [1.5, 2, 2.5, 3.1], aire: 1.42, cae: (d) => Math.max(0, d - 0.35) * 6,
  // (663) Desde los 72 m el camino va sobre la tela o un puente: cada letrero tiene ahí su sitio. Que pise firme, se vea entero y no tape a nadie lo comprueba tests/la_subida.mjs.
  cuida: true, raiz: 0.3, // la pata llega solo hasta lo que pisa: por debajo de una pasarela se vería colgando
  sobre: [
    [71.2, -3.3, -0.91], [77.5, 1.6, 0.22], [83.1, 1.5, 0.25], [85.9, -1.6, 0.11], [90.1, 1.7, 0.13], [92.9, -2.1, -1.08], [100.6, -2.8, 0.05], [104.8, 3.3, 0.51], [107.6, -2.8, 0.14],
    [123.7, -2.8, 0.01], [133.5, -3.3, -0.13], [138.1, -1.45, 0.12], [150, -1.5, 0.24], [158.4, -1.8, 0.09], [167.1, -2.8, 0.19], [170.3, -2.8, -0.13], [174.8, -1.5, 0.29], [184.3, -1.7, 0.03], [187.1, 1.5, 0.12], [198.3, -1.5, 0.24],
    [201.8, 1.5, 0.12], [208.8, 1.5, 0.09], [213.7, -1.8, -0.01], [251.1, -1.9, -0.17], [257.4, -1.45, 0.12], [265.5, -1.4, 0.11], [271.4, -1.4, 0.11], [277, -2.4, 0.78], [280.2, 1.5, 0.12], [286.5, -1.6, 0.3], [293.8, 1.9, -0.26], [306.5, 2.1, 0.02], [312.4, 1.5, -0.23], [315.6, -1.9, 0],
    [319.4, -1.5, 0.13], [322.9, -1.5, -0.26],
  ],
};
export const FAROLITO = 1.12, PATAS_CUELGAN = true;
/** Los tres están abajo de la capucha: se miran desde el frente, con la bandera arriba y la máscara al lado. */
export { ALZA, PISA } from '../mundo.js';
/** El rey pesa: del espejo del agua se quita lo que apenas se nota en él. */
export const AHORRA = true, CEDE_EL_PASO = false;
/** La ciudad de la falda sube hasta 23 m: el globo pasa por delante de ella, sobre el lago y las colinas. */
export const RUTA_GLOBO = [[-7, 102.4], [-8.5, 107], [-14, 111], [-27, 112], [-41, 108], [-46, 96], [-46, 80], [-47, 65], [-41, 54], [-29, 50], [-16, 52], [-5, 62], [3, 75], [3, 90], [-3, 98.6]];
/** El rey es más alto que la montaña de siempre: un poco más de cielo, para que su bandera no quede cortada (en 1920 × 1080, con la barra de abajo). */
export const ENCUADRE = 924;
/** Y en la tele, más: la estrella, la bandera y el guardián dorado llegan más alto que ninguna otra montaña. En la cumbre los tres están a la izquierda, entre la placa del saldo y el cartel. */
export const TELE = { alto: 1116, paseo: { cumbre: [1.3, -0.6, -0.8], cena: [1.24, 0, -4], escuela: [1.42, 0, 2.2] } };
/** (711) La del velero de la maqueta: más atrás que en el valle, que aquí el cerro sale más al naciente. */
export const VUELTA_VELERO = [89, -52, 7, 28];
/** (666) Cuánto más tardan los tres en bajar y subir en las Gemínidas: aquí el camino mide 331 m, contra 178 del valle. */
export const BAJADA = 1.86;
export const CUMBRE = { p: [21.7, 51.5, 76], o: [23.3, 51.3, 8], fov: 27 };
export const GIRO = (L) => [[0, -0.12], [60, -0.1], [120, 0.1], [180, 0.2], [L, -0.1]], PRISA = 1.5;
export const VISTAS = {
  // (783) Mirar por el costado del circo, con los cuatro botones del retazo a la vista.
  milpa: { p: [29.4, 19.8, 103.4], o: [19.6, 2.5, 92.1], fov: 31 },
  escuela: { p: [13.6, 11, 107.4], o: [12.9, 7.5, 77], fov: 26.6 }, plaza: { p: [-32.2, 12.2, 131.5], o: [-37, 2.7, 100], fov: 34 } };
/** (866) Por el hombro del poniente: del otro lado, la cámara quedaba dentro de la capucha. */
export const ASIENTO = [-0.6, -2, 10.6, -13.2, 0.06, 0.34, 0.1, 0.27, 0.35, 79, 63];
/** El cielo que se rompe: de día, más hondo arriba. A la derecha viene el otro mundo y tapa al sol; la luna y el claro de la lluvia pasan a lo alto del medio. */
export { CAMINO } from '../mundo.js';
export { AIRE } from './aire.js';
/** Los cúmulos de delante, sobre el mar de nubes (cielo.js: `B`). */
export const CUMULOS = [[-23.5, 390, 600, 66, 8, 32], [-14, 384, 650, 92, 9, 33], [-4.6, 389, 610, 58, 7, 34], [15.4, 386, 640, 84, 8, 36], [24.6, 390, 600, 60, 8, 37], [34, 385, 650, 100, 9, 38], [46, 389, 610, 76, 8, 39]];
/** (661) El agua: se acaba en el borde del mundo, donde se despeina en espuma y cae; y la laguna lleva un pespunte de luz a lo largo de su orilla y luces en el fondo. */
export const MAR = {
  luna: LUNA_APAGADA,
  cabeza: HILADO,
  borde: 'float ori = 215. - length(vec2(P.x/1.5, min(P.z - 60., 0.))) + 5.*sin(P.x*.041 + 1.) + 2.4*sin(P.x*.13 + 2.) + 1.2*sin(P.x*.31); if (ori < 0.) discard;',
  fondo: `{ float lg = smoothstep(33., 27., abs(P.x - 34.))*smoothstep(76., 82., P.z)*smoothstep(110., 103., P.z), an = atan(P.z - 95., (P.x - 34.)*.6), pu = smoothstep(.085, .045, abs(hondo - .42 + o.x*.06))*smoothstep(.16, .24, abs(fract(an*7.) - .5))*lg; c = mix(c, hilado(vec3(.30,1.,.66), an*3.5, 0.), pu*mix(.72, .95, uNoche)); c += vec3(.03,.22,.14)*smoothstep(.55, .0, abs(hondo - .42))*lg*uNoche;
            vec2 e = P.xz*1.7 + o*.25, k = floor(e); float a = azar1(k); c += vec3(.75,.92,1.)*lg*uNoche*step(.55, a)*smoothstep(.13*a, 0., length(fract(e) - .5 - (azar2(k) - .5)*.7))*smoothstep(.6, 1.1, hondo)*(.6 + .4*sin(t*(.5 + a) + a*30.)); }`,
  // De lejos, la orilla se pierde en bruma: la espuma, desde ahí, era una raya blanca y dentada.
  espuma: 'float lej = smoothstep(90., 210., d); c = mix(c, mix(vec3(1.), vec3(.55,.70,1.), uNoche)*.96, (1. - lej)*max(smoothstep(9., 1., ori + (ruido(vec2(P.x*.3, P.z*.08 - t*.5)) - .5)*9.)*.92, smoothstep(34., 4., ori)*smoothstep(.52, .70, ruido(vec2(P.x*.42, P.z*.05 + t*.55)))*.5)); c = mix(c, uNiebla, lej*smoothstep(52., 2., ori + (ruido(vec2(P.x*.045 + t*.05, P.z*.06)) - .5)*40.)*.94);',
};
/** El gato: en la azotea de la panadería, que el horno ocupa el otro lado; en el andén de arriba del teleférico, y encima del taller de costura, que es la primera puerta de la montaña. */
export const GATO = {
  tejado: { en: [-33.4, 5.98, 92.1, 0.05], baja: [[-32.4, 5.98, 90.7], [-31.1, 3.97, 89.8], [-30.35, 0.42, 87.6]], via: [] },
  estacion: { en: [71.31, 14.28, 27.93, 0.3], baja: [[72.2, 14.28, 26.5], [71.2, 12.05, 24]], via: [] }, // al fondo, donde no llegan las cabinas
  barca: { en: [-0.86, 0.02, 0, 0.25], baja: [[30, 0.27, 98], [26.9, 0.24, 101.6]], via: [[26.3, 103], [21.6, 106], [19.6, 109.4], [22.4, 111.3], [25.6, 110.9]], v: 3.2 },
  carrete: { en: DE_PASO.carrete.en, baja: [[10.6, 3.4, 96.7], [11.2, 1.5, 95.8]], via: [] }, // (686) el de arriba del telar, mientras los tres lo buscan
  cabana: { en: [25.4, 29.2, 6.05, 0.08], baja: [[24.7, 28.5, 4.9]], via: [[22.4, 4.4], [20.6, 3.7], [19.1, 2.9], [17.7, 1.8], [16.4, 0.7], [14.6, 0.2]], llano: 28.5, v: 3 }, // (692) encima de la hebilla; se va por arriba del cinturón y dobla detrás de la mano
};
export { enCampo } from '../mundo.js';
export const EN_LA_COPA = { pericos: [10.6, 10.54, 10.12], frente: 96.4 }, ALMENDRO = { en: [-15.4, 95.6], pericos: [[-15.25, 6.96, 96.58], [-16.05, 7.12, 96.1], [-14.6, 7.02, 96.1]], libre: [[-15.4, 95.6, 3.4]] };
export const CABANA = false, OTRA_DETRAS = false, COPOS = false;
/** Los farolitos de una meta suben por el cielo libre de la izquierda. */
export const SUBEN = (i, w, t) => [mezcla(-37 + i * 2.2, -43 + i * 2.6, w ** 1.25) + 0.9 * Math.sin(t * 0.8 + i * 2), mezcla(4.5, 30 + (i % 3) * 2.6, w), mezcla(101, 30, w)];
/** El ruedo de la capa: la misma tela de la malla (tela.js), con su ribete de luz donde se acaba. Y la nieve no llega al suelo. */
export const SUELO = {
  nieve: 99, roca: '0.', lascas: 'vZona.y < -.15', cabeza: `${TELA}\n${DE_QUE}\n${PRADO.cabeza}`,
  senda: 'float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9); c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis);',
  claro: '.7*pis',
  // Al atardecer, el prado de este lado se iba al café y casi al negro: guarda su verde.
  encima: `{ float ta = smoothstep(.62, .95, 4.*uNoche*(1. - uNoche)); c *= mix(vec3(1.), vec3(1.45,1.92,1.18), ta*(1. - max(roca, nieve))*(1. - .8*claro)); }
      float ru = ruedo(P), en = smoothstep(-.15, .15, ru)*step(1., P.y), hiR = 0., tipoR = 0.; vec3 luR = vec3(0.);
      if (en > .01) { Tela te = remiendo(P, nm); float ag = smoothstep(.19, .25, max(-vZona.y, 0.)), fw = max(fwidth(P.x) + fwidth(P.z), .02)*.5, or = max(smoothstep(.10 + fw, .10 - fw*.4, abs(ru - .9 - (hf - .5)*.2)), 0.); en *= 1. - ag; tipoR = te.tipo; hiR = max(te.hilo, or)*en; te.c *= 1. - .55*smoothstep(1.2, .1, abs(ru - .9))*(1. - or); vec3 cr = mix(te.c, mix(vec3(.46,.82,.60), HILO, uNoche), max(te.hilo, or)*mix(.75, .95, uNoche)); c = mix(c, mix(c, cr, 1. - smoothstep(.45, 1.1, sen)*.75), en); claro = max(claro, en); luR = HILO*(hiR*(.05 + 1.05*uNoche) + max(te.luz, exp(-abs(ru - .9)*.5)*.6)*en*(.03 + .42*uNoche)) + te.brasa*en*(1. - or); }
      else { float fu = smoothstep(-5., 0., ru); c *= 1. - .22*fu; }
      ${PRADO.encima}`,
  capa: 'if (en > .5) capaS = deQue(tipoR);', // (869)
  brillo: 'outgoingLight += luR; ',
};
/** El huerto de la abuela, en el prado de este lado del camino: en el sitio de siempre pasa la calle. Y por dónde se llega a él desde la plaza (camina.js). */
export const HUERTO = { x: -2.2, z: 97.2, ry: 0.04, an: 6, al: 4.8, claro: 4 }, MIRADOR_HUERTO = { p: [3, 9, 120], o: [-2.4, 2, 98], fov: 27 };
export const A_HUERTO = { es: (x, z) => x > -6.6 && x < 3 && z > 93 && z < 102, x: -16, z: 105.9, sigue: [[-10, 106], [-4.4, 104.8], [-0.1, 103.2]] };
/** Quién de los de falda se sienta en el suelo en este mundo: lleva un hueso más, el del regazo (huesos-de-mas.js). */
export const SE_SIENTAN = ['osezna'], SOMBRAS = 49;
/** (668) Desde la calle, un gemelo quedaba a medias en la rendija entre dos torres: los dos se juntan un poco. Y a la florista, en el teléfono, la tapaba el globo de los caballitos. */
export const VECINDAD = { gemelo: -37.8, gemela: -35.7, florista: 0.35 };

/** (777) Lugar que ocupa el instrumento junto al agua, medido desde el centro de la parada. */
export const TALLER_ORILLA = null;
/** El vuelo de la repisa o la base del teatrillo, también para quien lleva capa. */
export const PUESTOS_PLAZA = [];
/** El farol del arranque del sendero: dónde va y, si no está en la plaza, a qué altura. */
export const FAROL_SENDA = [-19.2, 105.4];
/** (844) A dónde mira la portada del teléfono, en [x, z]. Aquí, a donde siempre. */
export const MIRA_DE_PIE = null;
/** Y dónde se paran ahí las visitas del prado, en [x, z]. Aquí, donde siempre. */
export const CLARO_DE_PIE = [-28.6, 116];
/** (851) Lo que cambia en ese prado, si no es el de siempre: lo que no se puede pisar, el palo seco y la mata de la derecha (prado.js, paseo.js). */
export const PRADO_DE_PIE = null;
