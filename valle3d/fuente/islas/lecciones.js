// Una lección cabe en una vuelta y una devolución en los siete segundos
// de tomar aire. El mismo objeto sale de una palma, vuela, se queda en
// la otra y vuelve. Los pies siguen siempre a los juegos del Libro.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { capas, entre, pisoAbajo } from './tres-lugares.js';
import { mezcla, Modelo, paso, tope } from './util.js';
import { rasguea } from './oficios-de-mar.js';

const { cos, sin, PI } = Math;
const RECIBE = { en: [47, 54, 24], dedos: [.53, .36, .75], palma: [-.37, .87, -.24], polo: [46, 30, -1] };
const PUPPY = { ...RECIBE, en: [52, 49, 20] };
const INICIO = { en: [42, 63, 23], dedos: [.07, .58, .83], palma: [-.65, .21, .76], polo: [44, 33, -4] };
const AZUL = '#087994', SOL = '#efb53f', SAL = '#fff2ce', LACRE = '#d44136', CAFE = '#784231';
// Las dos alturas son centímetros desde el agarre hasta el origen de cada
// pieza. Cuentan el aro y el badajo, el pliegue del avión o la pezuña de Tobi.
const FIJAS = {
  lucho: ['guia', 'avion', V.senala, 8, 9], jiro: ['camisita', 'aro', V.vara, 20, 14],
  marina: ['chiquitin', 'brujula', V.chispa, 9, 6], santi: ['peque', 'fruta', V.brindis, 9.5, 6],
  tobi: ['peluche', 'fruta', V.panza, -1, 4.5], runa: ['guia', 'avion', V.caja, 7.75, 9],
  ferran: ['camisita', 'brujula', V.reposa, 13.5, 6], bruno: ['chiquitin', 'campana', V.junta, 4, 7.25],
  zeno: ['peque', 'aro', V.abre, 18, 12.5], ulises: ['peluche', 'avion', V.senala, 7.5, 1.35],
  coral: ['guia', 'corcho', V.vara, 6, 8.5], simon: ['peque', 'parche', V.caja, 10.5, 8.5],
  dalia: ['camisita', 'avion', V.senala, 1.25, 8], nilo: ['peluche', 'campana', V.junta, 7, 9.4],
};
export function recuerdos(tipo, de) {
  const m = new Modelo();
  if (tipo === 'aro') {
    for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(.27, .087, 7, 5, PI / 4), i % 2 ? SAL : LACRE, { y: .31, rz: i * PI / 4 });
    m.pon(new T.TorusGeometry(.365, .019, 5, 23), CAFE, { y: .31 });
  } else if (tipo === 'fruta') {
    m.esfera(.246, ['#c25316', '#ffca38'], { y: .23, sy: .92, n: 15 })
      .esfera(.115, '#438752', { x: .09, y: .49, sy: .4, rz: .43, n: 8 });
  } else if (tipo === 'brujula') {
    m.cil(.277, .264, .114, SOL, { y: .28, rx: PI / 2, n: 18 })
      .cil(.22, .224, .021, SAL, { y: .28, rx: PI / 2, z: .056, n: 18 });
    for (const l of [-1, 1]) m.cil(.008, .069, .19, l > 0 ? LACRE : AZUL, { x: l * .064, y: .28 + l * .074, z: .072, rz: -.72 + (l < 0 ? PI : 0), n: 5 });
  } else if (tipo === 'campana') {
    m.torno([[.29, .04], [.31, .1], [.235, .16], [.17, .41], [.077, .45], [0, .45]], SOL, { n: 16 });
    m.esfera(.074, CAFE, { y: .025, n: 8 })
      .cil(.231, .246, .043, AZUL, { y: .158, n: 14 })
      .pon(new T.TorusGeometry(.08, .032, 5, 12), CAFE, { y: .49 });
  } else if (tipo === 'corcho') {
    m.torno([[0,0],[.14,.041],[.228,.16],[.23,.32],[.12,.47],[0,.49]], SAL, { n: 14 });
    m.cil(.243, .244, .107, LACRE, { y: .25, n: 14 }).cil(.075, .079, .12, CAFE, { y: .49, n: 8 });
  } else if (tipo === 'parche') {
    m.bloque(.51, .49, .08, AZUL, { y: .244, r: .03 });
    for (let i = 0; i < 4; i++) m.en({ y: .244, rz: i * PI / 2 }, () => {
      for (const j of [-1, 0, 1]) m.caja(.084, .026, .099, SAL, { x: j * .132, y: .2 });
    });
    m.esfera(.127, SOL, { y: .244, sz: .5, n: 8 });
  } else {
    // El morro y los pliegues de la carta de bitácora.
    for (const l of [-1, 1]) {
      const ala = new T.Shape([new T.Vector2(-.51, 0), new T.Vector2(.36, .043), new T.Vector2(.45, .41)]);
      m.pon(new T.ExtrudeGeometry(ala, { depth: .029, bevelEnabled: false }), l > 0 ? SAL : '#c9e2f5', { y: .2, rx: l * 1.29, de });
    }
    m.bloque(.57, .17, .056, LACRE, { x: .047, y: .13, r: .016, de });
  }
  const o = enCapa(arma(m));
  o.name = 'Lección · ' + tipo;
  return o;
}

const GIRO = Math.PI * 2;
const apoyos = new WeakMap();
function palma(s, i, p, cm) {
  // La pieza vive en la escena y conserva su tamaño. Solo su punto
  // de apoyo pertenece a la mano y sigue al cuerpo al cambiar la talla.
  let l = apoyos.get(s);
  if (!l) { l = []; apoyos.set(s, l); }
  const g = l[i] ??= s.da(i, new T.Object3D(), RECIBE);
  g.getWorldPosition(p);
  p.y += cm / 100;
}
const A = new T.Vector3(), B = new T.Vector3();
function devuelve(o, s, chico, u) {
  if (!chico?.obj.visible) return;
  const [, , , sale, llega] = FIJAS[s.quien];
  palma(s, 0, A, sale);
  palma(chico, 1, B, llega);
  // Puppy recibe las alas y el badajo sobre la punta de la patita.
  if (s.quien === 'ulises' || s.quien === 'nilo') B.x += .11;
  const ida = tope((u - .84) / 1.92), vuelta = tope((u - 3.64) / 1.94);
  const a = ida - vuelta, k = 4 * a * (1 - a);
  o.position.lerpVectors(A, B, a);
  o.position.y += k * (1.12 + .14 * A.distanceTo(B));
  o.position.z += 1.35 * k;
  // El avión gira antes de llegar a Dalia o Puppy para librar el hocico.
  const giro = s.quien === 'ulises' ? a : s.quien === 'dalia' ? 1 - a : 0;
  o.rotation.set(.21 * k, GIRO * a + PI / 2 * paso(.54, .96, giro), .29 * sin(GIRO * a));
  o.scale.setScalar(entre(.02, .48, 5.86, 6.34, u));
  o.visible = true;
}

// (902) En los juegos cortos y en el suyo se acercan al empezar. En los
// que dan la vuelta al prado esperan a la derecha, fuera de la pista, y
// se acercan cuando los cinco ya se juntan: así no le tapan la cara a
// quien pasa corriendo por detrás. Se van sin rozar el árbol seco.
const ESPERA = [[7.96, .32], [7.53, -.26]];
/** Dónde va el invitado (o su amigo, el segundo) en el segundo `t` de esa vuelta. La revisa tests/islas_del_cielo.mjs. */
export function vaElInvitado({ T, r }, t, segundo) {
  const vuelta = t > T + 6.37, cerca = r === 'senales' || T === 22;
  const llega = cerca ? entre(2.1, 6.8, T + 6.37, T + 11.07, t) : entre(T - 6.4, T - .5, T + 6.37, T + 11.07, t);
  const [dx, dz] = cerca || vuelta ? [4.82, 1.6] : ESPERA[segundo ? 1 : 0];
  return { x: 11.74 + (segundo ? 3.03 : 0) + dx * (1 - llega), z: 105.28 - (segundo ? .12 : 0) + dz * (1 - llega), dx, dz, llega, vuelta, espera: !cerca && !vuelta };
}
function coloca(s, turno, t, segundo, k) {
  const { x, z, dx, dz, llega, vuelta, espera } = vaElInvitado(turno, t, segundo);
  const anda = 4 * llega * (1 - llega), mirada = segundo ? -.59 : -.49;
  const giro = Math.atan2(-dx, -dz) + (vuelta ? PI : 0);
  const ry = mezcla(espera ? mezcla(mirada, giro, paso(0, .12, llega)) : giro, mirada, paso(.71, 1, llega));
  const zanco = Math.hypot(dx, dz) * (vuelta ? 1 - llega : llega) / (.577 * s.alto);
  s.obj.position.set(x, pisoAbajo(x, z), z);
  s.obj.rotation.set(0, ry, 0);
  s.obj.scale.setScalar(k * s.alto / 100);
  s.obj.visible = k > 0; s.k = k;
  return { anda: .76 * anda, zanco };
}

// Si sigue en el prado, este cuadro se anima aquí. Animar antes el oficio
// y después una segunda postura en el mismo instante falsearía la velocidad
// de las dos manos. Un salto del Libro cancela la reserva por sí solo.
export function enTierra(s, ahora) {
  const dt = ahora.t - s.enPrado;
  s.enPrado = undefined;
  return ahora.libre && dt >= 0 && dt < .2;
}

function muestra(s, turno, t, ahora, segundo) {
  const u = t - turno.T;
  if (t < 1.07 || u >= 13.93) {
    const k = 1 - entre(0, 1.07, 13.93, 15, t < 1.07 ? t : u);
    s.obj.scale.multiplyScalar(k);
    s.k *= k;
    return;
  }
  if (u < 12.88) s.enPrado = ahora.t;
  const k = entre(1.73, 2.43, turno.T + 10.99, turno.T + 11.71, t) * ahora.entra(0);
  const pasos = coloca(s, turno, t, segundo, k);
  if (!s.obj.visible) return;
  const propia = turno.r === 'senales', guia = !segundo && entre(-.62, .12, 5.72, 6.38, u);
  const oficio = FIJAS[s.quien][2], ritmo = ahora.ritmo, musica = ['bruno', 'nilo'].includes(s.quien);
  const c = (t + (segundo ? 1.7 : 0)) % (propia ? 18.9 : 11);
  const deja = turno.r === 'senales' || turno.T === 22 ? 0 : 6.2;
  const anima = entre(6.35, 7.1, turno.T - .9 - deja, turno.T - .1 - deja, t);
  const inicia = anima * entre(propia ? 6.9 : .5, propia ? 7.7 : 1.1, propia ? 11.1 : 4.5, propia ? 12 : 5.3, c);
  const replica = anima * entre(propia ? 12.8 : 5.5, propia ? 13.4 : 6.2, propia ? 16 : 8.5, propia ? 16.8 : 9.2, c);
  const toca = s.quien === 'bruno' ? anima * (1 - guia) : 0;
  s.suelta(toca);
  const juntas = musica ? [V.junta, V.abre, .16 * (1 + ritmo)] : oficio;
  const antes = propia ? INICIO : juntas;
  s.anima(ahora.t, {
    ...pasos, gira: -.42 * anima + .08 * cos(t) - .48 * guia, ladea: .068 * inicia,
    mece: (.15 * sin(t) + (musica ? .47 : .35) * replica * ritmo) * anima,
    prepara: .32 * replica + .17 * guia * (1 - cos(u * 3.32)),
    cielo: .15 * guia + .19 * sin(PI * tope((u - .65) / 2.16)),
    manos: [capas([antes, inicia], [juntas, replica], [RECIBE, guia]), capas([juntas, replica], [V.abre, guia * .62])],
  });
  if (toca) rasguea(s, toca, ritmo);
}

function escucha(q, h, u, pupilo) {
  const k = entre(0, .55, 5.74, 6.34, u);
  if (!k) return h;
  const elige = q === pupilo, festeja = .21 * (1 + sin(8.9 * u));
  const celebra = entre(2.1, 2.7, 4.3, 4.9, u);
  const mezclaMano = (m, i) => {
    const palma = elige && i ? (q === 'peluche' ? PUPPY : RECIBE) : [V.junta, V.abre, festeja];
    const pesa = elige ? (i ? k : k * .54) : k * celebra;
    return capas(...(m?.capas ?? (m ? [[m, 1]] : [])).map(([p, a]) => [p, a * (1 - pesa)]), [palma, pesa]);
  };
  return {
    ...h, gira: mezcla(h.gira ?? 0, .67, k), baja: (h.baja ?? 0) * (1 - k),
    cielo: mezcla(h.cielo ?? 0, .3 * (1 - celebra), k), mece: mezcla(h.mece ?? 0, .32 * sin(7 * u), k),
    prepara: mezcla(h.prepara ?? 0, elige ? .38 * celebra : .09, k), manos: [0, 1].map(i => mezclaMano(h.manos?.[i], i)),
  };
}

export function lecciones(grupo, ellos, nuevo, colocaLote) {
  let ahora, guia, amigo, alumno, objeto;
  const piezas = {};
  return {
    prepara(data, vecino) {
      ahora = data;
      guia = null;
      if (objeto) objeto.visible = false;
      amigo = vecino;
    },
    reacciona(turno, t, q, h) {
      if (!ahora?.libre) return h;
      const i = (turno.n + ahora.dia) % ellos.length;
      guia = amigo ?? ellos[i];
      alumno = FIJAS[guia.quien][0];
      return escucha(q, h, t - turno.T, alumno);
    },
    mueve(turno, t, quien) {
      if (!ahora?.libre || !guia || turno === -1) return;
      const u = t - turno.T;
      muestra(guia, turno, t, ahora, false);
      if (amigo) muestra(ellos.find(s => s.quien === amigo.amigo), turno, t, ahora, true);
      // Los hermanos se mueven después de la guardia. Al bajar a tierra
      // hay que volver a incluir al invitado en el encuadre de su malla.
      colocaLote(ahora.ojo);
      if (u > .02 && u < 6.34) {
        const tipo = FIJAS[guia.quien][1];
        if (!piezas[tipo]) {
          piezas[tipo] = recuerdos(tipo);
          grupo.add(piezas[tipo]);
          nuevo();
        }
        objeto = piezas[tipo];
        devuelve(objeto, guia, quien(alumno), u);
      }
    },
  };
}
