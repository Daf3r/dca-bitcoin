// Cada gesto sale de la misma señal de la cofa. Los que tienen ambas
// manos ocupadas asienten sin soltar lo que llevan. El timón, la hoja y
// el catalejo marcan el paso de los brazos, incluso con viento en calma.
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { capas, entre } from './tres-lugares.js';
import { paso } from './util.js';

const { sin, cos, PI, max } = Math;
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
export function toca(s, i, p, dedos, palma, k, sale = 5.8, largo = 4.6) {
  // El relevo mezcla la postura antes de resolver el brazo. Al soltar
  // la herramienta también cede el contacto, sin un segundo paso de huesos.
  k *= 1 - (s.anima.retira ?? 0);
  if (!k) return;
  const b = s.anima.brazos[i], torso = s.huesos[1], e = s.obj.scale.x;
  F.fromArray(dedos).normalize();
  N.fromArray(palma).normalize();
  C.copy(p).addScaledVector(F, -largo * e).addScaledVector(N, -sale * e);
  torso.worldToLocal(C);
  C.y += 12;
  b.meta.lerp(C, k);
  torso.getWorldQuaternion(Q).invert();
  b.pone.slerp(s.anima.giroVivo(i, F.applyQuaternion(Q).toArray(), N.applyQuaternion(Q).toArray()), k);
  s.anima.llega(b);
}

function timonel(s, t, { rueda }, { contesta, mira }) {
  rueda?.userData.gira?.(rueda, t);
  const a = rueda?.rotation.z ?? 0;
  s.anima(t, {
    gira: .19 * sin(t * .41) + .25 * contesta, baja: .16 * mira, ladea: -.033 * sin(a),
    manos: [V.vara, ESPERA],
  });
  if (!rueda) return;
  // Ocho mangos. La izquierda cambia de mango en mitad del recorrido
  // de la derecha. El pulgar se retira antes de buscar el siguiente.
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, fase = l * a * 4 / PI - .75;
    const u = fase - Math.floor(fase), cambia = paso(.27, .73, u);
    const r = (.75 + u - cambia) * PI / 4;
    // La palma cae oblicua sobre la empuñadura. El pulgar se queda
    // detrás del aro en vez de atravesarlo al volver a agarrar.
    const p = C.set(l * 1.12 * cos(r), 1.12 * sin(r), -.204 - .264 * sin(PI * cambia)).applyAxisAngle(Z, -a);
    rueda.localToWorld(p);
    toca(s, i, p, [-l * sin(r), cos(r), 0], [-.531 * l * cos(r), -.531 * sin(r), .847], 1);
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
    // La pata libre queda recogida detrás del canto del mostrador.
    manos: [capas([DESCANSA, 1], [LEVANTA, contesta * (1 - plato)]), capas([OFRECE, presenta])],
  });
  toca(s, 1, C.set(50.19 + .15 * sirve, 43.89 - .09 * sirve, -2.96 + .46 * sirve),
    [.36, .08, .91], [0, 1, -.13], presenta);
}

function lectura(s, t, { hoja }, { c, contesta, mira }) {
  // Ambas patas coinciden un instante al alcanzar la vertical. Una
  // levanta la esquina, la otra guía el pliego hasta la página opuesta.
  const u = c < 9 ? c : 18 - c, lee = paso(1.65, 4.05, u), miraLibro = mira * (1 - contesta);
  s.anima(t, {
    asienta: 1, patalea: .16 * miraLibro, baja: .27 * miraLibro, gira: .18 * (1 - 2 * lee) * miraLibro + .52 * contesta,
    ladea: -.045 * sin(.84 * t), manos: [capas([DESCANSA, .84]), capas([PAGINA, .65 + .35 * mira])],
  });
  if (!hoja) return;
  const r = hoja.rotation.z = .114 + (PI - .228) * lee;
  const alza = sin(r);
  s.huesos[1].rotation.x -= .19 * alza;
  for (let i = 0; i < 2; i++) {
    const l = i ? 1 : -1, sale = max(0, -l * cos(r));
    hoja.localToWorld(C.set(.492, 0, i ? -.03 + .018 * alza : .265));
    C.x += l * .96 * sale;
    C.y += sale * (.097 - .39 * alza - l * .043);
    const k = s.anima.retira ?? 0;
    C.y += 1.31 * k * (1-k);
    C.z -= l * .211 * sale;
    const x = .57 + .27 * alza, y = Math.sqrt(1 - x*x);
    toca(s, i, C, [-.976*l*x, -.98*y+.043*l*x, .199*y+.214*l*x], [.218,.195,.956], 1, 4.12, 12.12);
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

function ejercicios(s, t, { pesas }, { c, contesta }) {
  // Cierra las patas antes del primer tirón. Entre repeticiones baja
  // hasta las rodillas y solo al final deja los barriles sobre la tabla.
  const serie = entre(.3, 1.5, 13.3, 14.5, c), saludo = contesta * (1 - serie);
  const recoge = entre(1.85, 3.14, 11.66, 12.95, c) * paso(.9, 1, s.k);
  const sube = recoge * (.51 + .49 * cos((c - 3.14) * PI / 1.42));
  const flexiona = serie - recoge;
  const brazo = capas([POSA, serie], [V.junta, saludo]);
  s.anima(t, {
    prepara: flexiona, baja: .33 * flexiona + .2 * saludo, cielo: .18 * sube,
    manos: [brazo, brazo],
  });
  if (!serie || !pesas) return;
  s.huesos[1].rotation.x += .37 * flexiona;
  s.huesos[1].position.y -= 3 * flexiona;
  for (let i = 0; i < 2; i++) {
    const pesa = pesas[i], l = i ? 1 : -1;
    if (!pesa) continue;
    pesa.position.y += .48 * recoge + 1.04 * sube;
    const a = pesa.rotation.y - PI / 2;
    toca(s, i, pesa.getWorldPosition(C), [cos(a)*l, 0, -sin(a)*l], [0,-1,0], serie, 4.8);
  }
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

function cofa(s, t, { tubo }, { c, contesta }) {
  const busca = entre(.4, 1.7, 10.1, 11.6, c) * paso(.7, 1, s.k);
  const canta = max(contesta, entre(12.6, 13.4, 15, 16, c)) * (1 - busca);
  const a = .58 + .43 * busca * sin(t * .67);
  s.obj.rotateY((.65 - a * .43) * busca);
  s.anima(t, {
    gira: -.28 * canta, cielo: .11 * canta, baja: .48 * busca, mece: .11 * sin(t * .77),
    manos: [capas([V.panza, 1 - canta], [LEVANTA, canta]), capas([V.chispa, busca])],
  });
  if (!tubo || !busca) return;
  // Sigue el ocular con el ojo derecho sin arrastrar las botas.
  const torso = s.huesos[1], cabeza = s.huesos[2];
  tubo.rotation.set(0, -a, .11 + .065 * busca * sin(t * .83));
  cabeza.rotation.y += (.18 - .57 * a - cabeza.rotation.y) * busca;
  cabeza.localToWorld(C.set(11.2, 24.2, 26.7));
  tubo.localToWorld(F.set(-.54, 0, 0));
  const desde = s.obj.worldToLocal(C).sub(torso.position).normalize();
  const hasta = s.obj.worldToLocal(F).sub(torso.position).normalize();
  Q.setFromUnitVectors(desde, hasta);
  torso.quaternion.premultiply(Q.slerp(RECTO, 1 - busca));
  // La abrazadera admite que el tubo deslice por ella. Su eje pasa
  // siempre por el pie y la goma queda tangente a la pupila.
  cabeza.localToWorld(C.set(11.2, 24.2, 24.654));
  F.subVectors(tubo.position, C).normalize();
  // Radio de la pupila elipsoidal proyectado sobre el eje del tubo.
  N.copy(F).applyQuaternion(cabeza.getWorldQuaternion(Q).invert()).applyAxisAngle(X, .06).applyAxisAngle(Y, -.4);
  const ojo = Math.hypot(N.x * 4.25, N.y * 5.3, N.z * 1.9) * s.obj.scale.x;
  tubo.quaternion.slerp(Q.setFromUnitVectors(X, F), busca);
  tubo.position.addScaledVector(F.copy(X).applyQuaternion(tubo.quaternion), (.462 + ojo - tubo.position.distanceTo(C)) * busca);
  toca(s, 1, tubo.localToWorld(C.set(-.36, -.152, 0)), F.copy(Z).applyQuaternion(tubo.quaternion).toArray(),
    N.copy(Y).applyQuaternion(tubo.quaternion).toArray(), busca, 6.9, 6.35);
}

function taller(s, t, { semana, mazo }, { c, contesta, mira }) {
  const revisa = entre(.5, 1.6, 7.6, 8.5, c) * mira, aprieta = entre(2, 3.1, 6.5, 7.4, c) * revisa;
  const cuenta = entre(10, 11, 14, 15, c), golpe = .5 + .5 * cos(t * 7.8);
  s.anima(t, {
    baja: .43 * revisa, prepara: .64 * revisa, mece: .2 * aprieta * sin(t * 7.8), gira: .32 * sin(.59 * t),
    manos: semana === 0 ? [0, 1].map(() => capas([V.caja, revisa], [V.abre, aprieta * (.69 + .31 * sin(2 * t))])) :
      [capas([ESPERA, 1], [LEVANTA, contesta * (1 - revisa)]), capas([POSA, revisa], [ALETA, cuenta])],
  });
  // La quinta cuaderna y luego la borda. Al golpear baja la cabeza
  // del mazo justo hasta la madera sin que la pata suelte el mango.
  if (semana === 0 || !mazo) return;
  const arco = 1 - aprieta * (1 - golpe), angulo = -.61 * arco;
  const z = semana === 1 ? 29.19 : 29.14;
  mazo.rotation.set(angulo, 0, 0);
  mazo.position.set(17.5233, 11.174 + .14 * arco, z - .55 - .08 * arco);
  toca(s, 1, mazo.getWorldPosition(C), [0,-cos(angulo),-sin(angulo)], [1,0,0], 1, 4.8);
  const mano = s.mazo ??= s.da(1, new T.Object3D(), POSA);
  mano.getWorldPosition(mazo.position);
  mazo.scale.setScalar(s.k);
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
