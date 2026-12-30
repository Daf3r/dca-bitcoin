// Cada gesto sale de la misma señal de la cofa. Los que tienen ambas
// manos ocupadas asienten sin soltar lo que llevan. El timón, la hoja y
// el catalejo marcan el paso de los brazos, incluso con viento en calma.
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { capas, entre } from './tres-lugares.js';
import { paso } from './util.js';

const { abs, sin, cos, PI, max } = Math;
const Y = new T.Vector3(0, 1, 0), X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1);
const C = new T.Vector3(), Q = new T.Quaternion(), F = new T.Vector3(), N = new T.Vector3();
const RECTO = new T.Quaternion();
const POSA = { en: [22, 34, 30], dedos: [-.24, -.25, .9], palma: [0, -1, -.3], polo: [39, 25, 3] };
const OFRECE = { en: [32, 47, 34], dedos: [.3, .12, 1], palma: [0, 1, -.15], polo: [43, 25, 6] };
const LEVANTA = { en: [38, 60, 14], dedos: [0, .8, .42], palma: [-.92, 0, .22], polo: [49, 34, -4] };
const ESPERA = { en: [24, 51, 24], dedos: [-.22, .27, .9], palma: [-.97, .16, -.19], polo: [41, 27, 4] };
const DESCANSA = { en: [25, 33, 15], dedos: [-.22, -.31, .94], palma: [-.9, -.21, -.1], polo: [35, 23, 1] };
const PAGINA = { en: [30, 47, 9], dedos: [-.15, .65, .5], palma: [-1, 0, 0], polo: [36, 30, -1] };
const ALETA = { en: [48, 51, 13], dedos: [.7, .2, .65], palma: [-.2, .4, .7], polo: [46, 27, 3] };

export function sobre(s, apoyo = s.ancla) {
  if (apoyo) {
    apoyo.getWorldPosition(s.obj.position);
    apoyo.getWorldQuaternion(s.obj.quaternion);
  } else {
    const p = s.puesto;
    s.obj.position.set(p.x, p.y, p.z);
    s.obj.quaternion.setFromAxisAngle(Y, p.ry);
  }
  if (s.puesto.postura === 'sentado') s.obj.translateY(.045);
}

// p marca el contacto de las almohadillas. El motor resuelve el codo y
// el límite de extensión. Para un apoyo vivo nunca se cachea el giro.
export function toca(s, i, p, dedos, palma, k, sale = 5.8) {
  if (!k) return;
  const b = s.anima.brazos[i], torso = s.huesos[1], e = s.obj.scale.x;
  F.fromArray(dedos).normalize();
  N.fromArray(palma).normalize();
  C.copy(p).addScaledVector(F, -4.6 * e).addScaledVector(N, -sale * e);
  torso.worldToLocal(C);
  C.y += 12;
  b.meta.lerp(C, k);
  torso.getWorldQuaternion(Q).invert();
  b.pone.slerp(s.anima.giroVivo(i, F.applyQuaternion(Q).toArray(), N.applyQuaternion(Q).toArray()), k);
  s.anima.llega(b);
}

function timonel(s, t, { rueda }, { contesta, mira }) {
  s.obj.translateZ(.13);
  const a = rueda?.rotation.z ?? 0;
  s.anima(t, {
    gira: .19 * sin(t * .41) + .25 * contesta, baja: .16 * mira, ladea: -.033 * sin(a),
    inclina: .076, manos: [V.vara, ESPERA],
  });
  if (!rueda) return;
  // Ocho mangos. La izquierda cambia de mango en mitad del recorrido
  // de la derecha. El pulgar se retira antes de buscar el siguiente.
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, centro = i ? .869 : .43;
    const fase = (l * a - centro) * 4 / PI, pasoHoy = fase - Math.round(fase);
    const r = centro + pasoHoy * PI / 4, k = 1 - paso(.3, .493, abs(pasoHoy));
    const p = C.set(l * 1.16 * cos(r), 1.16 * sin(r), i ? -.10 : -.106).applyAxisAngle(Z, -a);
    rueda.localToWorld(p);
    toca(s, i, p, [-l * sin(r), cos(r), 0], [0, 0, 1], k);
  }
}

function cartas(s, t, proa, { c, contesta, mira }) {
  const sigue = entre(1.2, 2.4, 10.4, 11.2, c), n = paso(2.4, 9.4, c), traza = sigue * mira;
  const alza = max(contesta, entre(11.7, 12.4, 15.4, 16.4, c));
  s.anima(t, {
    baja: .33 * traza, gira: .14 * traza + .16 * sin(t * .61) - .57 * alza,
    mece: .12 * sin(t * .85), inclina: .08 * traza,
    manos: [null, capas([ESPERA, 1 - alza], [V.senala, alza])],
  });
  toca(s, 1, C.set(36.89 + .42 * n, 46.357, -13.78 + .13 * sin(n * 5.2)), [.94, -.2, -.06], [-.15, -1, 0], traza);
}

function cocina(s, t, proa, { c, contesta }) {
  // Lleva la tapadera a la parte libre del mostrador, a la derecha de
  // las hortalizas. Levanta primero la bandeja antes de adelantarla.
  const presenta = entre(.1, 1.3, 9.1, 10.3, c), sirve = entre(2, 3.2, 7.6, 8.8, c);
  const plato = entre(1.2, 1.9, 6.7, 7.4, c), mira = entre(8.2, 9.1, 13, 14, c);
  s.anima(t, {
    gira: .31 * presenta - .22 * mira, baja: .29 * plato, cielo: .14 * mira,
    manos: [capas([POSA, .7 * plato], [LEVANTA, contesta * (1 - plato)]), capas([OFRECE, presenta])],
  });
  toca(s, 1, C.set(50.19 + .15 * sirve, 43.89 - .09 * sirve, -2.96 + .46 * sirve),
    [.36, .08, .91], [0, 1, -.13], presenta);
}

function lectura(s, t, { hoja }, { contesta, mira }) {
  const r = hoja?.rotation.z ?? 0, lee = paso(.22, 1.12, r), miraLibro = mira * (1 - contesta);
  s.anima(t, {
    asienta: 1, patalea: .16 * miraLibro, baja: .27 * miraLibro, gira: .18 * (1 - 2 * lee) * miraLibro + .52 * contesta,
    ladea: -.045 * sin(.84 * t), manos: [capas([DESCANSA, .84]), capas([PAGINA, .65 + .35 * mira])],
  });
  if (hoja) {
    const k = entre(.22, .73, 1.55, 2.2, r) * miraLibro;
    toca(s, 1, hoja.localToWorld(C.set(.431, -.06, -.565)), [-.28, .23, .93], [-.85, -.27, -.36], k, 8.6);
  }
}

function huerto(s, t, proa, { c, contesta, mira }) {
  // Dos pasos cortos hacia el asa y de vuelta. El árbol queda siempre
  // detrás de las astas, aun cuando se agacha a comprobar el nivel.
  const va = entre(.9, 2.3, 10.4, 11.8, c), miraAgua = entre(2.7, 3.7, 8.9, 10, c);
  const baja = miraAgua * mira, anda = 4 * va * (1 - va), rie = contesta * (1 - miraAgua);
  s.obj.translateZ(.39 * va);
  s.anima(t, {
    anda: .36 * anda, zanco: .29 * va, gira: .22 * sin(c * .7), baja: .3 * baja, prepara: .73 * baja,
    ladea: .11 * baja, manos: [capas([V.panza, .88 * baja], [LEVANTA, rie]), capas([POSA, baja])],
  });
  toca(s, 1, C.set(37, 41.16, 5.66), [.9, -.3, 0], [-.26, -.75, -.43], baja);
}

function ejercicios(s, t, proa, { c, contesta, mira }) {
  const serie = entre(.6, 1.6, 12.4, 13.4, c), n = .5 + .5 * cos(c * 2.36);
  const sube = serie * n * mira, flexiona = serie * (1 - n) * mira, saludo = contesta * (1 - serie);
  const brazo = capas([POSA, flexiona], [LEVANTA, sube], [V.junta, saludo]);
  s.anima(t, {
    mece: .12 * sin(t * 1.2), prepara: .86 * flexiona, baja: .13 * flexiona + .2 * saludo, cielo: .1 * sube,
    manos: [brazo, brazo],
  });
}

// El mástil de la guitarra gira con el torso. La otra mano recorre las
// cuerdas siguiendo la misma síncopa a la que contestan en el prado.
export function rasguea(s, k, ritmo) {
  const [izq, der] = s.anima.brazos;
  izq.meta.lerp(C.set(-16.2 - ritmo * 1.7, 27.1 + ritmo * 3.46, 33.8), k);
  der.meta.lerp(C.set(17.92 - ritmo * 1.8, 34.7 - ritmo * .7, 21), k);
  s.anima.llega(izq);
  s.anima.llega(der);
}
function hamaca(s, t, proa, { c, contesta, noche, ritmo }) {
  const canta = entre(.3, 1, 10.8, 11.7, c), sueno = noche ? 1 - canta : entre(13, 14, 15.7, 16.6, c);
  s.obj.translateZ(.52 * s.alto).translateY(.303 * s.alto);
  s.obj.rotateOnAxis(X, -1.42);
  s.anima(t, {
    baja: .12 + .07 * sueno, gira: -.23 - .15 * canta + .15 * contesta, duerme: sueno,
    ladea: .057 * canta * ritmo, mece: .086 * sin(t * .74),
  });
  rasguea(s, canta, ritmo);
}

function cofa(s, t, { tubo }, { c, contesta, mira }) {
  const busca = entre(.4, 1.7, 10.1, 11.6, c) * mira, canta = max(contesta, entre(12.6, 13.4, 15, 16, c));
  const a = -(tubo?.rotation.y ?? 0);
  s.obj.rotateY((.65 - a * .43) * busca);
  s.anima(t, {
    gira: -.28 * canta, cielo: .11 * canta, baja: .48 * busca, mece: .11 * sin(t * .77),
    manos: [capas([V.panza, 1 - canta], [LEVANTA, canta]), capas([V.chispa, busca])],
  });
  if (!tubo || !busca) return;
  // Sigue el ocular con el ojo derecho sin arrastrar las botas.
  const torso = s.huesos[1], cabeza = s.huesos[2];
  cabeza.rotation.y += (.18 - .57 * a - cabeza.rotation.y) * busca;
  cabeza.localToWorld(C.set(11.2, 24.2, 26.7));
  tubo.localToWorld(F.set(-.63, 0, 0));
  const desde = s.obj.worldToLocal(C).sub(torso.position).normalize();
  const hasta = s.obj.worldToLocal(F).sub(torso.position).normalize();
  Q.setFromUnitVectors(desde, hasta);
  torso.quaternion.premultiply(Q.slerp(RECTO, 1 - busca));
  toca(s, 1, tubo.localToWorld(C.set(-.36, -.209, 0)), [0, .18, .9], [.36, .88, 0], busca);
}

function taller(s, t, { semana }, { c, contesta, mira }) {
  const revisa = entre(.5, 1.6, 7.6, 8.5, c) * mira, aprieta = entre(2, 3.1, 6.5, 7.4, c) * revisa;
  const cuenta = entre(10, 11, 14, 15, c), golpe = .5 + .5 * cos(t * 7.8);
  s.anima(t, {
    baja: .43 * revisa, prepara: .64 * revisa, mece: .2 * aprieta * sin(t * 7.8), gira: .32 * sin(.59 * t),
    manos: semana === 0 ? [0, 1].map(() => capas([V.caja, revisa], [V.abre, aprieta * (.69 + .31 * sin(2 * t))])) :
      [capas([DESCANSA, revisa], [LEVANTA, contesta * (1 - revisa)]), capas([POSA, revisa], [ALETA, cuenta])],
  });
  // Primero mide la eslora con las dos manos. Después asienta las
  // cuadernas y, desde la tercera semana, repasa la borda.
  if (semana === 0) return;
  const x = semana === 1 ? 16.91 : 17.15;
  toca(s, 1, C.set(x, 11.043 + .2 * golpe, semana === 1 ? 29.2 : 29.14), [.41, -.15, .82], [-.3, -.82, -.15], aprieta);
}

function capitan(s, t, proa, { c, contesta, mira }) {
  const ve = entre(5, 5.8, 10.9, 11.7, c) * mira, hola = max(contesta, entre(12.1, 13, 16, 16.8, c));
  s.anima(t, {
    gira: .23 * sin(t * .6) - .36 * ve, baja: .18 * ve,
    mece: .12 * sin(t * .96), ladea: .09 * cos(c * 1.21), saluda: hola, brazo: 1,
    manos: [capas([V.reposa, .53 + .38 * ve]), capas([V.reposa, .53 * (1 - hola)], [ALETA, .58 * ve])],
  });
}

const TRABAJO = {
  lucho: capitan, jiro: timonel, marina: cartas, santi: cocina, runa: lectura, tobi: huerto,
  zeno: ejercicios, bruno: hamaca, ulises: cofa, ferran: taller,
};
export function atiende(s, t, barco, ahora) {
  sobre(s);
  const { seg, noche, aviso, lluvia, ritmo, saludo } = ahora;
  const c = (seg + s.fase) % 18;
  const contesta = max(saludo, entre(0, .36, 1.5, 2.31, t - (s.toque ?? -99)), entre(0, .7, 2.6, 3.5, (aviso + 39 - s.demora) % 39));
  const mira = (1 - contesta * .64) * (1 - lluvia * .39);
  s.suelta(s.quien === 'ulises' || s.quien === 'runa' ? 0 : 1);
  TRABAJO[s.quien](s, t, barco, { c, contesta, mira, noche, ritmo });
}
