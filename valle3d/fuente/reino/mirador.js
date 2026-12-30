// El reino invita a los cinco por turnos después de pintar la portada.
// El disco gira hacia la plaza en vertical. En el recorrido la cámara usa
// ese mismo centro y la misma orientación para que ambas manos queden a la vista.
import * as T from 'three';
import { oso } from './osos.js';
import { mate } from './materiales.js';
import { PROPIOS } from './lumbres.js';
import { paso } from './util.js';
import { balcon } from './balcon.js';
import { ACTOS } from './actos-mirador.js';
import { encantos } from './encantos.js';
import { visitasDelReino } from './visitas-del-reino.js';

export { visten } from './vestuario-mirador.js';

const ALTOS = { asta: 3.3, yami: 4.25, julius: 4, yuno: 3.45, noelle: 3.6 };
const HISTORIAS = [
  ['Asta y la campana del alba', 'Puppy cuenta los golpes. Asta dibuja el tercero con la espada y le ofrece la mano.'],
  ['Yami y las dos luces', 'Yami alza los faroles por turnos. Cuando los dos brillan, un camino de sombra los une.'],
  ['Julius y el reloj de las gotas', 'Seis gotas quedan suspendidas en el aire. Cuando vuelve a andar el reloj, la lluvia cambia de orden.'],
  ['El molino de las hojas', 'Yuno abre el libro del viento. Asta recoge las hojas y las devuelve al molino.'],
  ['El puente de agua', 'Noelle levanta un arco de agua y Yami guía la barquita de papel hasta el otro lado.'],
  ['Asta contra Yuno', '¿Puede una espada cortar el viento? Asta desvía la ráfaga de Yuno. Al tercer cruce, los dos se inclinan.'],
];
const REGRESO = [
  ['La constelación de Puppy', 'Cada campanada deja una estrella. Asta saluda a Puppy y, sobre sus cabezas, las estrellas dibujan una huella.'],
  ['El gato de las sombras', 'Yami enciende dos faroles. Algo diminuto corre entre ellos y, cuando el capitán baja la vista, le devuelve la mirada.'],
  ['El reloj de arena', 'Julius da la vuelta al reloj. Los granos dorados caen hacia arriba y las gotas cambian de turno.'],
  ['Las mariposas del libro', 'Del libro de Yuno escapan tres mariposas. Asta les abre paso y el molino empieza a girar al revés.'],
  ['El pez que quería volar', 'Tres peces saltan junto al barco de Noelle. Yami sigue al más pequeño hasta que se pierde entre las estrellas.'],
];
const NOCHE = ['El mirador del Reino', 'Los cinco descansan. Las funciones van de las 5:30 de la mañana a las 10 de la noche.'];
const entre = 2,
  pausa = [13.68, 17.3, 5.71, 9.1, 7.94, 19.49];
const pausaRegreso = [20.67, 17.59, 16.47, 10.18, 16.9];
// Los amigos se retan una vez cada dos rondas. El botón del duelo lleva
// al mismo instante que el reloj normal y después continúa la cartelera.
const duelo = 5,
  programa = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4, duelo];
const inicios = [0];
for (const i of programa) inicios.push(inicios.at(-1) + ACTOS[i].duracion + entre);
const ciclo = inicios.at(-1);

// (878) Los pliegues van en la tela y no en la malla: con tres puntos por pliegue, cerrado era un tambor liso. Siguen a la hoja cuando se recoge, y con ella las estrellas bordadas.
const PANA = {
  liso: true, cabezaV: 'varying vec2 vTel;', vertice: 'vTel = uv;', cabeza: 'varying vec2 vTel;',
  color: `float oT = vTel.x*163.36 + .55*sin(vTel.y*4.6 + vTel.x*37.) + .35*sin(vTel.x*91.), hT = .5 + .5*cos(oT), finT = fract(sin(dot(floor(vTel*vec2(900., 170.)), vec2(12.9, 78.2)))*437.5);
    vec2 eT = vec2(vTel.x*26., vTel.y*7.); eT.x += .5*mod(floor(eT.y), 2.); vec2 lT = abs(fract(eT) - .5)*vec2(1.30, .89); float enT = step(.11, vTel.y)*step(vTel.y, .89), esT = smoothstep(.47, .43, sqrt(lT.x) + sqrt(lT.y))*enT;
    float orT = abs(vTel.y - .5), hiT = fwidth(vTel.y); diffuseColor.rgb = mix(mix(vec3(.018,.040,.120), vec3(.020,.090,.180), smoothstep(.45, .85, vTel.y)), vec3(.88,.45,.09), smoothstep(-hiT, hiT, orT - .40)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.11,.02), smoothstep(.007 + hiT, .007, abs(orT - .408))*.8); // la franja dorada, con su cordón
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.90,.62,.20), esT); diffuseColor.rgb *= mix(.40, 1.22, smoothstep(.02, .92, hT))*(.93 + .14*finT)*(.86 + .14*smoothstep(1., .55, vTel.y));`,
  normal: 'nm = normalize(nm + normalize(cross(vec3(0., 1., 0.), nm))*sin(oT)*.8);',
};
// Las dos hojas del telón se recogen a la espalda. Las caras miran hacia
// fuera incluso en los pliegues. El esqueleto del actor nunca cambia de escala.
function telon() {
  const g = new T.CylinderGeometry(1, 1, 6.22, 96, 5, true);
  const { position: p, uv } = g.attributes;
  const o = new T.Mesh(g, mate({ side: T.DoubleSide, vertexColors: false }, PANA));
  o.name = 'El telón azul';
  o.position.y = 3.1;
  g.boundingSphere = new T.Sphere(new T.Vector3(), 6.5);
  let antes = -1;
  function cierra(k) {
    o.visible = k > 0.001;
    if (!o.visible || k === antes) return;
    antes = k;
    for (let j = 0; j < p.count; j++) {
      const a = (uv.getX(j) * 2 - 1) * Math.PI;
      const r = 5.42 + 0.051 * Math.cos(32 * a);
      p.setX(j, -r * Math.sin(k * a));
      p.setZ(j, -r * Math.cos(k * a));
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  }
  return { o, cierra };
}

export function funcion(i) {
  const acto = ACTOS[i],
    grupo = new T.Group();
  const osos = acto.reparto.map((q, j) => oso(q, { alto: ALTOS[q], fase: j * 2.14 }));
  const cosas = acto.crea(osos),
    magia = encantos(i, cosas.grupo, osos);
  grupo.name = HISTORIAS[i][0];
  grupo.add(cosas.grupo, magia.grupo, ...osos.map(s => s.obj));
  const pies = new T.InstancedMesh(
    new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({
      color: '#613b14',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
    osos.length
  );
  grupo.add(pies);
  const sombra = new T.Matrix4(),
    escala = new T.Vector3();
  function apoya(t = 0) {
    osos.forEach((s, j) => {
      const { x, z } = s.obj.position;
      const alto = s.alto * (i === duelo && j === 1 ? 1 - 0.22 * paso(12.57, 12.9, t) * paso(13.23, 12.9, t) : 1);
      pies.setMatrixAt(
        j,
        sombra
          .makeRotationX(-Math.PI / 2)
          .scale(escala.set(0.27 * alto, 0.19 * alto, 1))
          .setPosition(x, 0.02, z)
      );
    });
    pies.instanceMatrix.needsUpdate = true;
  }
  cosas.mueve(0);
  apoya();
  if (i === duelo) pies.boundingSphere = new T.Sphere(new T.Vector3(), 5);
  function mueve(t, segunda = false) {
    cosas.mueve(t, segunda);
    if (i === duelo) apoya(t);
    magia.mueve(t, segunda);
  }
  const cartel = (segunda = false) => (segunda && i !== duelo ? REGRESO[i] : HISTORIAS[i]);
  return { grupo, osos, mueve, cartel, puppy: magia.puppy?.grupo, compañero: magia.puppy?.puppy };
}

export function mirador() {
  const grupo = balcon(),
    tela = telon(),
    turnos = [];
  const visitas = visitasDelReino();
  grupo.add(tela.o);
  const centro = grupo.position;
  let actual = -1,
    adelanto = 3,
    anterior = -1,
    reloj = 0,
    fija = null,
    turno = 0,
    salto = null,
    cierre = 0,
    pasa = null;
  function presenta(i) {
    let nuevo = false;
    if (actual !== i) {
      if (actual >= 0) turnos[actual].grupo.visible = false;
      if (i >= 0) {
        if (!turnos[i]) {
          turnos[i] = funcion(i);
          grupo.add(turnos[i].grupo);
          nuevo = true;
        }
        turnos[i].grupo.visible = true;
      }
      actual = i;
      anterior = -1;
    }
    return nuevo;
  }
  /** `escena`: su alto, en puntos de la pantalla, cuando el precio va arriba a la derecha (letrero.js: `ALTA`); si va en el letrero del prado, cero. */
  let escena = 0;
  function ubica(aspecto) {
    situa(aspecto);
    // (878) Con el precio en esa esquina, la tarima flota debajo de él. Un metro mide menos cuanto más bajita es la pantalla: baja más y se corre hacia la orilla.
    if (escena && aspecto > 1.1) {
      const c = Math.min(8.8, Math.max(0, 4.4 + (700 - escena) * 0.0115)), falta = Math.max(0, c - (48.6 - centro.y));
      centro.y -= falta;
      centro.x += 0.5 * Math.max(0, falta - 4.4);
    }
    PROPIOS.uTarima.value.set(centro.x, centro.y, centro.z, grupo.rotation.y); // sus faroles alumbran a quien actúa (lumbres.js)
  }
  function situa(aspecto) {
    // (792) A lo ancho flota a la derecha del castillo: a la izquierda va el
    // saldo, y con más cifras llegaría hasta ella. En vertical el saldo queda
    // arriba y su sitio es el de siempre. Los vuelos hasta «Tú» le pasan a
    // más de nueve metros. En lo más ancho, como un teléfono acostado, baja:
    // en esa esquina está el precio.
    if (aspecto > 1.1) {
      const b = paso(2.08, 2.25, aspecto);
      centro.set(50.5 + 5 * b, 48.6 - 7.1 * b, 62);
      grupo.rotation.y = -0.2;
      return;
    }
    // De pie, a la izquierda del rótulo de la cima.
    const a = paso(1.3, 0.85, aspecto);
    const c = paso(0.52, 0.565, aspecto) * a; // los teléfonos bajitos dejan más sitio
    centro.set(-13.2 - 25 * a - 7 * c, 46.55 + 4.1 * a, 58 - a);
    grupo.rotation.y = 0.17 - 0.6 * a;
  }
  function mueve(t, h, aspecto, reducido, cerca = true, enFamilia = false, conPrecio = 0) {
    escena = conPrecio;
    ubica(aspecto);
    reloj = t;
    if (h < 5.5 || h >= 22) {
      tela.cierra(0);
      presenta(-1);
      fija = salto = null;
      cierre = 0;
      return false;
    }
    if (salto) {
      const u = (t - salto.desde) / 0.82;
      if (!reducido && t < salto.abre && u >= 0) {
        cierre = salto.cierre + (1 - salto.cierre) * paso(0, 1, u);
        tela.cierra(cierre);
        if (u >= 1 && actual >= 0) turnos[actual].grupo.visible = false;
        return false;
      }
      adelanto = inicios[salto.turno] - (reducido ? salto.desde : salto.abre);
      fija = reducido ? salto.turno : null;
      salto = null;
    }
    const u = (((t + adelanto) % ciclo) + ciclo) % ciclo;
    const n = inicios.findIndex(x => x > u) - 1;
    if (reducido) fija ??= n;
    else fija = null;
    if (turno !== (fija ?? n)) anterior = -1;
    turno = fija ?? n;
    const i = programa[turno],
      duracion = ACTOS[i].duracion;
    const x = u - inicios[turno] - entre / 2;
    pasa = { lleva: x, falta: duracion - x };
    cierre = reducido ? 0 : paso(0, -0.89, x) + paso(duracion, duracion + 0.89, x);
    // En el plano general baja el telón cuando los artistas visitan el
    // prado. La función que se sigue de cerca se ve siempre completa.
    if (!cerca) cierre = Math.max(cierre, visitas.telon);
    tela.cierra(cierre);
    const nuevo = presenta(i),
      segunda = turno >= duelo && i !== duelo;
    const fase = reducido ? (segunda ? pausaRegreso : pausa)[i] : Math.max(0, Math.min(duracion, x));
    const f = turnos[i];
    f.grupo.visible = cierre < 1;
    if (f.puppy) f.puppy.visible = cerca || !enFamilia;
    if (f.grupo.visible && fase !== anterior) {
      f.mueve(fase, segunda);
      anterior = fase;
    }
    return nuevo;
  }
  function siguiente(reto = false) {
    if (actual < 0) return;
    const n = reto ? programa.indexOf(duelo) : ((salto?.turno ?? turno) + 1) % programa.length;
    salto = { turno: n, desde: reloj, cierre, abre: reloj + 0.82 };
  }
  /** (813) La tele viene a ver el turno `n` de la cartelera: cae el telón y se vuelve a abrir dentro de `falta` segundos, con la cámara ya enfrente. */
  function cita(n, falta) {
    salto = { turno: n % programa.length, desde: reloj, cierre, abre: reloj + Math.max(0.82, falta - entre / 2) };
  }
  function posicion(x, y, z) {
    return new T.Vector3(x, y, z).applyQuaternion(grupo.quaternion).add(centro);
  }
  function vista(aspecto, ancho, cartel) {
    ubica(aspecto);
    // El cartel queda sobre la escena en vertical y a su izquierda con el
    // teléfono acostado. Reservar sitio también al botón de pantalla completa.
    const lateral = cartel && aspecto >= 1.15;
    const izq = lateral ? Math.min(0.55, (cartel.derecha + 10) / ancho) : 0;
    const arriba = cartel ? Math.min(0.58, ((lateral ? cartel.mandos : cartel.abajo) + 8) * aspecto / ancho) : 0;
    const alto = Math.max(10.8 / (1 - arriba), 14.4 / (aspecto * (1 - izq)));
    // Trasladar el plano entero conserva la inclinación durante el vuelo.
    // En pantallas anchas se aprovecha el aire a ambos lados de la tarima.
    const x = -Math.max(0, (izq - 0.5) * alto * aspecto + 7.2);
    const y = cartel ? Math.min(arriba * alto / 2, Math.max(0, (arriba - 0.5) * alto + 5.4)) : (aspecto < 1 ? 0.078 * alto : 0);
    const distancia = Math.max(20, alto * 0.91);
    return {
      p: posicion(x, 5.25 + (cartel ? y : 0), distancia),
      o: posicion(x, 2.04 + y, 0),
      fov: (Math.atan(alto / (2 * distancia)) * 360) / Math.PI,
      aire: 0.3,
    };
  }
  function caras() {
    const l = visitas.caras();
    if (actual >= 0 && turnos[actual].grupo.visible) {
      const f = turnos[actual];
      for (const { obj, alto } of f.osos) l.push(posicion(obj.position.x, obj.position.y + 0.73 * alto, obj.position.z));
      if (f.puppy?.visible) l.push(f.compañero.huesos[2].getWorldPosition(new T.Vector3()));
    }
    return l;
  }
  function destruye() {
    const usados = new Set();
    for (const g of [grupo, visitas.grupo])
      g.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.skeleton && !usados.has(o.skeleton)) {
          usados.add(o.skeleton);
          o.skeleton.dispose();
        }
      });
  }
  return {
    grupo,
    visitas,
    mueve,
    vista,
    caras,
    siguiente,
    cita,
    programa,
    duraciones: ACTOS.map(a => a.duracion),
    /** (813) Hasta qué segundo la mira la tele de cerca: mientras, la función va entera y con todos, como al abrirla. */
    deCerca: -1,
    posicion,
    destruye,
    centro,
    get duelo() {
      return actual === duelo;
    },
    get cartel() {
      return actual < 0 ? NOCHE : turnos[actual].cartel(turno >= duelo);
    },
    get indice() {
      return actual;
    },
    /** En qué va la cartelera (`programa`). */
    get turno() {
      return turno;
    },
    /** (807) Los segundos que lleva la función y los que le faltan: la tele llega con el telón y no se va a medias. */
    get pasa() {
      return actual < 0 || salto ? null : pasa;
    },
  };
}
