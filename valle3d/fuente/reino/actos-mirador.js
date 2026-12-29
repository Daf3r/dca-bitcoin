// Las funciones del mirador, en metros desde el centro de la tarima.
// La cámara está en +Z. Cada reloj se puede consultar también en una foto.
import * as T from 'three';
import { arma, enCapa, R } from './enseres.js';
import { AGARRE, TOMA as V } from './gestos.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, atan2, acos, hypot } = Math,
  TAU = PI * 2;
const { oro, oroC, crema, roble, robleC, hierro, piedra, piedraO } = R;
const azul = '#20467e',
  jade = '#147f80',
  cobre = '#bc6134',
  vino = '#952f36',
  agua = '#36b9cf',
  espuma = '#c0fbf4';
const pulso = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t));
const onda = (t, a, b) => sin(PI * tope((t - a) / (b - a))) ** 2;
const giro = (n, f) => {
  for (let i = 0; i < n; i++) f((TAU * i) / n, i);
};
const ejeY = new T.Vector3(0, 1, 0);
const quieta = { en: [34, 24, 12], dedos: [0.32, -0.83, 0.32], palma: [-0.48, -0.18, -0.88], polo: [37, 27, 0] };
const ofrece = { en: [36, 42, 24], dedos: [0.45, 0.1, 1], palma: [-0.31, 0.97, 0.13], polo: [41, 26, 5] };
const enAlto = { en: [47, 64, 14], dedos: [0.67, 0.65, 0.21], palma: [-0.41, 0.49, 0.84], polo: [48, 42, 0] };

/** Una llamada para la madera y la piedra, otra para todas las piezas
 * articuladas y, solo en el farol, una para las luces. Cada pieza rígida
 * se dibuja alrededor de su eje, sin volver a montar geometría al moverla. */
export function taller(nombre, radio = 6) {
  const grupo = new T.Group(),
    base = new Modelo(),
    movil = new Modelo(),
    luz = new Modelo(),
    ejes = [];
  grupo.name = nombre;
  function eje(n, padre = grupo, m = movil) {
    const b = new T.Bone();
    b.name = n;
    m.hueso = ejes.length;
    ejes.push(b);
    padre.add(b);
    return b;
  }
  function termina(mueve) {
    if (base.partes.length) grupo.add(arma(base));
    const esqueleto = new T.Skeleton(
      ejes,
      ejes.map(() => new T.Matrix4())
    );
    for (const m of [movil, luz]) {
      if (!m.partes.length) continue;
      const { geometry: g, material } = (m === luz ? arma(null, m) : arma(m)).children[0];
      const h = g.attributes.hueso,
        indices = new Uint8Array(h.count * 4),
        pesos = new Uint8Array(h.count * 4);
      for (let i = 0; i < h.count; i++) {
        indices[4 * i] = h.getX(i);
        pesos[4 * i] = 255;
      }
      g.deleteAttribute('hueso');
      g.setAttribute('skinIndex', new T.BufferAttribute(indices, 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(pesos, 4, true));
      const o = new T.SkinnedMesh(g, material);
      o.bind(esqueleto, new T.Matrix4());
      o.boundingSphere = new T.Sphere(new T.Vector3(0, 2.4, 0), radio);
      o.castShadow = o.receiveShadow = m === movil;
      grupo.add(o);
    }
    return { grupo: enCapa(grupo), mueve };
  }
  return { base, movil, luz, eje, termina };
}

/** El oso apoya las plantas siempre en la tarima. Las respiraciones cierran
 * el compás y la cara sigue a la pieza, independiente del giro del torso. */
function actor(s, x, z, rumbo, segundos) {
  s.obj.position.set(x, 0, z);
  s.obj.rotation.y = rumbo;
  const respiraciones = Math.round((1.9 * segundos) / TAU);
  return (t, izq, der, mira, alza, ladea = 0, peso = 0) => {
    const u = (TAU * t) / segundos;
    s.anima((u * respiraciones) / 1.9, { manos: [izq, der], propio: true, apoya: 0 });
    // El balanceo en reposo tiene otro período que la respiración. Aquí
    // completa dos vueltas, para enlazar la pausa con el principio.
    const torso = s.huesos[1],
      balance = sin(2 * u + rumbo);
    torso.position.x = 0.55 * balance;
    torso.rotation.z = 0.014 * balance + 0.05 * peso;
    // La tela conserva la inercia del balanceo nativo. Al enlazar la
    // función vuelve a caer a plomo sin arrastrar la inclinación anterior.
    const tela = s.huesos[17];
    if (tela?.userData.tela) {
      const k = pulso(t, 0, 0.6, segundos - 0.6, segundos),
        { x, y, z } = tela.rotation;
      if (k < 1) tela.rotation.set(k * x, k * y, k * z);
    }
    s.huesos[2].rotation.set(-alza + 0.013 * sin(3 * u), mira - rumbo, ladea);
  };
}

/** El centro de la palma con el pulgar cerrado, en el sistema de la tarima.
 * Se miden los huesos ya animados, aunque el mirador esté en otra escala. */
export function palma(s, lado) {
  const agarre = new T.Vector3(...AGARRE).applyQuaternion(s.anima.giroVivo(lado, [0, 1, 0], [0, 0, 1]).invert());
  const punto = new T.Vector3();
  return () => {
    punto.copy(agarre);
    for (let p = s.huesos[11 + lado]; p !== s.obj.parent; p = p.parent) {
      p.updateMatrix();
      punto.applyMatrix4(p.matrix);
    }
    return punto;
  };
}

function flor(m, x, y, z, r, color) {
  m.en({ x, y, z, s: r }, () => {
    giro(6, a => m.esfera(1, color, { x: 0.58 * cos(a), y: 0.58 * sin(a), sx: 0.43, sy: 0.22, sz: 0.15, rz: a, n: 7, m: 4 }));
    m.esfera(0.31, oroC, { z: 0.093, sz: 0.6, n: 8 });
  });
}

function pie(m, x, z) {
  m.bloque(0.88, 0.16, 0.85, piedraO, { x, y: 0.08, z, r: 0.05 })
    .bloque(0.72, 0.32, 0.69, piedra, { x, y: 0.3, z, r: 0.045 })
    .bloque(0.77, 0.1, 0.74, oro, { x, y: 0.5, z });
}

// Asta tira del brazo largo del yugo. La cuerda conserva su longitud al
// inclinarse la campana, el badajo llega al borde y rebota por su cuenta.
function campana([asta]) {
  const { base: m, movil: v, eje, termina } = taller('La campana del alba');
  const toca = actor(asta, -2.36, 0.27, 0.41, 24),
    mano = palma(asta, 1);
  const x = 1.04,
    y = 3.75,
    z = 0.04,
    brazo = 2.02;
  pie(m, 3.18, -0.39);
  m.bloque(0.46, 3.7, 0.44, roble, { x: 3.18, y: 2.35, z: -0.39, r: 0.05 })
    .bloque(2.87, 0.37, 0.39, robleC, { x: 2.13, y, z: -0.39, r: 0.06 })
    .bloque(0.24, 2.12, 0.27, roble, { x: 2.51, y: 3.04, z: -0.39, rz: 0.79 })
    .cil(0.24, 0.24, 0.93, hierro, { x, y, z: -0.11, rx: PI / 2 })
    .bloque(0.62, 0.14, 0.59, oro, { x: 3.18, y: 4.17, z: -0.39 })
    .esfera(0.19, jade, { x: 3.18, y: 4.4, z: -0.39 });
  for (const h of [0.72, 2.19, 3.55, 3.97]) m.bloque(0.49, 0.105, 0.47, azul, { x: 3.18, y: h, z: -0.39 });
  flor(m, 3.18, 1.52, -0.154, 0.21, oroC);
  const yugo = eje('Yugo');
  yugo.position.set(x, y, z);
  v.bloque(brazo + 0.66, 0.21, 0.31, vino, { x: 0.25 - brazo / 2, z: 0.18, r: 0.05 })
    .cil(0.16, 0.16, 0.16, oroC, { z: 0.36, rx: PI / 2 })
    .esfera(0.108, oro, { x: -brazo, z: 0.3 })
    .cil(0.19, 0.15, 0.37, cobre, { y: -0.23 });
  v.torno(
    [
      [0.87, -1.85],
      [0.96, -1.81],
      [0.96, -1.72],
      [0.77, -1.58],
      [0.63, -1.24],
      [0.58, -0.71],
      [0.49, -0.46],
      [0.27, -0.34],
      [0.05, -0.32],
      [0.05, -0.43],
      [0.37, -0.53],
      [0.48, -0.77],
      [0.53, -1.26],
      [0.67, -1.62],
      [0.8, -1.77],
      [0.87, -1.85],
    ],
    [cobre, oroC],
    { n: 28 }
  );
  v.torno(
    [
      [0.731, -1.5],
      [0.744, -1.45],
      [0.673, -1.34],
      [0.66, -1.35],
    ],
    jade
  );
  v.torno(
    [
      [0.58, -0.77],
      [0.61, -0.74],
      [0.594, -0.685],
      [0.576, -0.665],
    ],
    oroC
  );
  giro(12, a => v.esfera(0.068, crema, { x: 0.695 * cos(a), y: -1.407, z: 0.695 * sin(a), n: 7 }));
  flor(v, 0, -1.04, 0.601, 0.23, azul);
  const mazo = eje('Badajo', yugo);
  mazo.position.y = -0.37;
  v.cil(0.052, 0.052, 1.64, hierro, { y: -0.81, n: 9 }).esfera(0.203, hierro, { y: -1.64, n: 14 });
  const cuerda = eje('Cuerda del yugo'),
    nudo = new T.Vector3(),
    ejeCuerda = new T.Vector3();
  v.cil(0.039, 0.039, 1, crema, { y: 0.5, n: 7 }).cil(0.061, 0.061, 0.092, vino, { y: 0.04, n: 7 });
  const arriba = { en: [38, 59, 23], dedos: [0.65, 0.49, 0.86], palma: [-1, 0, 0.29], polo: [45, 40, 3] };
  const abajo = { ...arriba, en: [35, 34, 23] };
  const golpes = [4.4, 10, 16.4];
  // Con 17 caras en el bronce del teléfono, el interior queda 3 mm más cerca.
  const borde = v.redondo(28) < 28 ? 0.3923 : 0.394436;
  const espada = eje('Espada corta');
  espadaNegra(v, true);
  const punta = eje('Punta corta'),
    guarda = eje('Guarda antigua');
  const { agarre, sigue } = empunadura(asta, 0, espada);
  const muestra = secuencia([
    [0, quieta],
    [10.93, quieta],
    [12.54, agarre([40, 47, 17], 0.17)],
    [12.86, agarre([40, 48, 16], 0.19)],
    [13.82, agarre([39, 60, 16], 1.02)],
    [14.83, agarre([42, 57, 15], 0.36)],
    [15.07, agarre([42, 57, 15], 0.36)],
    [16.14, agarre([37, 36, 19], 0.56)],
    [17.25, quieta],
  ]);
  return termina((t, segunda = false) => {
    let tira = 0,
      golpe = 0;
    for (const a of golpes) {
      tira += pulso(t, a - 1.47, a - 0.15, a + 0.06, a + 1.67);
      golpe += -borde * onda(t, a - 0.86, a + 0.86) + 0.21 * onda(t, a + 0.86, a + 2.09) - 0.09 * onda(t, a + 2.09, a + 3.23);
    }
    const saludo = pulso(t, 18.8, 19.66, 20.9, 22.64),
      mira = pulso(t, 11.1, 12.66, 15.21, 16.28);
    const alza = 0.19 - 0.34 * tira - 0.47 * saludo - 0.22 * mira + 0.215 * onda(t, 13.84, 15.43);
    // Las dos palmas conservan su encuentro. Después del saludo Asta
    // vuelve la vista hacia las tres estrellas de la campana.
    const huella = segunda ? onda(t, 20.92, 23.67) : 0;
    toca(
      t,
      t < 18 ? muestra(t) : [quieta, V.abre, saludo],
      [arriba, abajo, tira],
      0.64 - 1.19 * saludo - 1.14 * mira - 0.35 * huella,
      alza + 0.37 * huella,
      0.09 * golpe + 0.127 * saludo + 0.147 * mira,
      -0.82 * tira
    );
    const k = 0.001 + 0.999 * pulso(t, 11.74, 12.54, 15.07, 15.93);
    sigue();
    espada.scale.setScalar(k);
    // La hoja nace en la guarda, siempre del lado de fuera de los dedos.
    guarda.position.set(0, 0.483 * (1 - k), 0).applyQuaternion(espada.quaternion);
    espada.position.add(guarda.position);
    punta.position
      .set(0, CORTA * k, 0)
      .applyQuaternion(espada.quaternion)
      .add(espada.position);
    guarda.position
      .set(0, 0.483 * k, 0)
      .applyQuaternion(espada.quaternion)
      .add(espada.position);
    const p = mano(),
      dx = x - p.x,
      dy = y - p.y,
      dz = z + 0.3 - p.z;
    const a = atan2(dy, dx) - acos(tope((dx * dx + dy * dy + dz * dz + brazo * brazo - 1.76 ** 2) / (2 * brazo * hypot(dx, dy)), -1, 1));
    yugo.rotation.z = a;
    mazo.rotation.z = golpe;
    nudo.set(x - brazo * cos(a), y - brazo * sin(a), z + 0.3);
    cuerda.position.copy(p);
    ejeCuerda.subVectors(nudo, p);
    cuerda.scale.y = ejeCuerda.length();
    cuerda.quaternion.setFromUnitVectors(ejeY, ejeCuerda.normalize());
  });
}

// Yami da la señal con una palma. El cabo se recoge, la
// linterna se balancea al detenerse y el vidrio se enciende de abajo arriba.
function luces([yami]) {
  const { base: m, movil: v, luz, eje, termina } = taller('Las dos luces');
  const manda = actor(yami, 0, -0.24, 0, 24);
  const faroles = [-1, 1].map(l => {
    const x = 2.96 * l,
      z = 0.21,
      p = 3.84 * l,
      nombre = l < 0 ? 'izquierdo' : 'derecho';
    pie(m, p, z);
    m.cil(0.13, 0.108, 3.83, azul, { x: p, y: 2.43, z, n: 10 });
    for (const y of [0.82, 0.98, 3.38, 4.12]) m.cil(0.152, 0.152, 0.08, oro, { x: p, y, z, n: 12 });
    m.tubo(
      [
        [p, 4.23, z],
        [3.68 * l, 4.56, z],
        [3.34 * l, 4.69, z],
        [3.06 * l, 4.55, z],
        [x, 4.34, z],
      ],
      0.076,
      oro,
      { n: 7, tramos: 14 }
    );
    m.tubo(
      [
        [p, 3.47, z],
        [3.69 * l, 3.91, z],
        [3.35 * l, 4.11, z],
        [3.26 * l, 4.5, z],
        [3.4 * l, 4.67, z],
      ],
      0.053,
      roble,
      { n: 6, tramos: 10 }
    );
    m.esfera(0.118, hierro, { x, y: 4.34, z, n: 9 });
    flor(m, 3.42 * l, 4.28, z + 0.051, 0.19, l < 0 ? cobre : jade);
    const cabo = eje('Cabo ' + nombre);
    v.cil(0.028, 0.028, 1, roble, { y: 0.5, n: 6 });
    const farol = eje('Farol ' + nombre);
    // El remate cuelga de la cuerda. El vidrio, las seis aristas y el
    // colgante comparten el mismo vaivén.
    const esmalte = l < 0 ? vino : jade;
    for (const s of [-1, 1]) {
      v.cil(0.445, 0.445, 0.066, oroC, { y: s * 0.45, n: 6 });
      v.cil(0.49, 0.16, 0.208, esmalte, { y: s * 0.568, rx: s < 0 ? PI : 0, n: 6 });
      v.cil(0.12, 0.12, 0.125, oro, { y: s * 0.711, n: 9 });
    }
    giro(6, a => v.cil(0.036, 0.036, 0.89, roble, { x: 0.419 * sin(a), z: 0.419 * cos(a), n: 6 }));
    v.esfera(0.108, oroC, { y: -0.835, sy: 1.52, n: 9 });
    v.cil(0.15, 0.045, 0.205, cobre, { y: -0.32, n: 9 });
    const vidrio = eje('Lumbre ' + nombre, farol, luz);
    luz.torno(
      [
        [0.03, 0],
        [0.285, 0.044],
        [0.384, 0.196],
        [0.362, 0.53],
        [0.197, 0.665],
        [0.022, 0.768],
      ],
      [l < 0 ? '#ff9137' : '#48dbc9', '#fff5c8'],
      { n: 12 }
    );
    vidrio.position.y = -0.356;
    return (t, alza, fuego) => {
      const balance = 0.07 * sin(t * 3.3 + l) * alza,
        y = 1.58 + 1.59 * alza;
      const dx = 0.768 * sin(balance),
        dy = 0.768 * cos(balance);
      farol.rotation.z = balance;
      farol.position.set(x + dx, y, z);
      cabo.position.set(x, y + dy, z);
      cabo.scale.y = 4.34 - y - dy;
      vidrio.scale.set(0.14 + 0.86 * fuego, 0.22 + 0.78 * fuego, 0.14 + 0.86 * fuego);
    };
  });
  return termina((t, segunda = false) => {
    const izq = pulso(t, 1.1, 3.87, 5.42, 7.42),
      der = pulso(t, 7.23, 9.8, 11.46, 13.53);
    const juntos = pulso(t, 13.61, 16.2, 18.95, 21.88),
      luzDos = pulso(t, 14.5, 15.79, 19.5, 20.8);
    const a = izq + juntos,
      b = der + juntos;
    faroles[0](t, a, pulso(t, 2.3, 3.68, 5.41, 6.5) + luzDos);
    faroles[1](t, b, pulso(t, 8.3, 9.68, 11.34, 12.6) + luzDos);
    const gato = segunda ? pulso(t, 13.48, 16.64, 19.18, 21.43) : 0;
    const sigue = gato * (0.76 * paso(14.3, 16.82, t) - 0.49);
    manda(
      t,
      [quieta, enAlto, a],
      [quieta, enAlto, b],
      0.47 * (der - izq) + sigue,
      0.18 * (izq + der) + 0.26 * juntos - 0.56 * gato,
      0.094 * (izq - der) - 0.087 * gato,
      0.69 * (der - izq)
    );
  });
}

function ondaDeAgua(m) {
  m.pon(new T.TorusGeometry(0.145, 0.017, 5, 15), espuma, { rx: PI / 2 });
}

function sube(t, salida, cae) {
  return 1 - (1 - tope((t - salida) / 1.86)) ** 2 - tope((t - cae) / 1.4) ** 2;
}

// Julius alza seis cuentas de agua. El tiempo se detiene de verdad durante
// dos pausas. Tras la primera lluvia, la segunda sube en el orden contrario.
function reloj([julius]) {
  const { base: m, movil: v, eje, termina } = taller('El reloj de las gotas');
  const ordena = actor(julius, 0, -0.72, 0, 24),
    z = 1.54,
    y = 0.845;
  m.en({ z, sz: 0.47 }, () => {
    m.cil(1.68, 1.55, 0.19, piedraO, { y: 0.095, n: 30 })
      .cil(1.44, 1.89, 0.35, jade, { y: 0.347, n: 32 })
      .cil(1.87, 1.935, 0.088, oro, { y: 0.51, n: 32 })
      .torno(
        [
          [1.84, 0.51],
          [2.055, 0.71],
          [2.07, 0.85],
          [2.01, 0.889],
          [1.86, 0.889],
          [1.81, 0.76],
          [1.71, 0.54],
        ],
        piedra,
        { n: 36 }
      )
      .cil(1.89, 1.855, 0.074, agua, { y: y - 0.037, n: 36 });
    giro(24, (a, j) => m.caja(j % 2 ? 0.064 : 0.098, 0.07, 0.137, j % 2 ? jade : oro, { x: 1.936 * sin(a), y: 0.876, z: 1.936 * cos(a), ry: a }));
  });
  m.cil(0.232, 0.232, 0.127, oro, { y: 0.583, z: z + 0.916, rx: PI / 2, n: 18 });
  flor(m, 0, 0.583, z + 0.987, 0.24, azul);
  const gotas = Array.from({ length: 6 }, (_, i) => {
    const d = i - 2.5,
      x = d * 0.543,
      f = z + 0.056 * cos(i * 1.2);
    m.cil(0.103, 0.085, 0.111, oroC, { x, y, z: f, n: 9 });
    const gota = eje('Gota ' + (i + 1));
    v.torno(
      [
        [0.01, -0.204],
        [0.109, -0.176],
        [0.166, -0.106],
        [0.18, -0.022],
        [0.152, 0.077],
        [0.091, 0.178],
        [0.006, 0.316],
      ],
      ['#158aca', '#84ecf3'],
      { n: 12 }
    );
    v.esfera(0.042, espuma, { x: -0.075, y: 0.031, z: 0.137, sy: 1.67, rz: -0.38, n: 7 });
    const anillo = eje('Onda ' + (i + 1));
    ondaDeAgua(v);
    anillo.position.set(x, y, f);
    const a = i * 0.224,
      b = (5 - i) * 0.224,
      centro = [4, 2, 0, 1, 3, 5][i] * 0.224;
    return (t, segunda) => {
      // Tras dar la vuelta al reloj salen primero las gotas del centro.
      // La onda vuelve a nacer cuando esa misma gota toca la pila.
      const orden = segunda ? centro : b;
      const cae = segunda ? 5 * 0.224 - orden : a;
      const vuelve = sube(t, 12.18 + orden, 18.1 + cae);
      const altura = sube(t, 1.62 + a, 8.6 + b) + vuelve;
      // El hueco del centro deja ver su hocico al cambiar de mano.
      const h = altura * (0.89 + Math.abs(d) * 0.457) + (segunda ? vuelve * (Math.abs(d) - 0.5) * 0.03 : 0);
      const k = paso(0, 0.31, h);
      gota.position.set(x + d * 0.063 * altura, y + 0.051 + h, f);
      gota.scale.setScalar(0.001 + k * 0.999);
      // La onda se pierde en la superficie antes de rearmarse bajo el agua.
      const edad = t - (t < 14 ? 9.87 + b : 19.37 + cae);
      const radio = 0.66 + 1.03 * pulso(edad, 0, 0.95, 1, 1.65);
      anillo.scale.set(radio, 1, radio);
      anillo.position.y = y - 0.029 + 0.037 * pulso(edad, 0, 0.15, 0.71, 0.95);
    };
  });
  const mano = (sube, giro) => ({
    capas: [
      [quieta, 1],
      [enAlto, sube],
      [ofrece, giro],
    ],
  });
  return termina((t, segunda = false) => {
    for (const actualiza of gotas) actualiza(t, segunda);
    const a = pulso(t, 1.1, 3.42, 8.8, 10.95) + pulso(t, 12.72, 15.12, 17.95, 20.37);
    const b = pulso(t, 2.02, 4.58, 8.2, 10.12) + pulso(t, 11.75, 13.98, 18.79, 21.24);
    const cuenta = pulso(t, 1, 3.52, 8.4, 10.9) - pulso(t, 11.6, 14.2, 17.9, 21.4);
    const vuelta = segunda ? onda(t, 9.31, 12.21) : 0;
    ordena(
      t,
      segunda ? mano(a, onda(t, 8.82, 11.6)) : [quieta, enAlto, a],
      segunda ? mano(b, onda(t, 9.83, 12.59)) : [quieta, enAlto, b],
      0.43 * (b - a) + 0.27 * sin(t * 1.36) * cuenta,
      -0.23 + 0.136 * (a + b) - 0.13 * vuelta,
      -0.111 * cuenta + 0.122 * vuelta,
      (a - b) * 0.65
    );
  });
}

// Cuatro aspas de hojalata doblada y una cesta de mimbre delante. Las
// hojas nacen dentro de la cesta y el mismo remolino vuelve a caer en ella.
function molino([yuno, asta]) {
  const { base: m, movil: v, eje, termina } = taller('El molino de las hojas');
  const viento = actor(yuno, -2.65, 0, 0.45, 28),
    recibe = actor(asta, 2.65, 0, -0.45, 28);
  const da = palma(yuno, 1),
    toma = palma(asta, 0);
  pie(m, 0, -1.04);
  m.cil(0.158, 0.126, 1.34, robleC, { z: -1.04, y: 1.185, n: 10 })
    .cil(0.166, 0.135, 0.56, oro, { y: 1.86, z: -0.88, rx: PI / 2, n: 12 })
    .cil(0.174, 0.174, 0.112, jade, { y: 0.81, z: -1.04, n: 12 });
  m.en({ z: 0.92, sz: 0.68 }, () => {
    m.cil(0.48, 0.825, 0.605, robleC, { y: 0.3025, n: 18 });
    for (let i = 0; i < 4; i++) m.cil(0.566 + 0.09 * i, 0.595 + 0.09 * i, 0.055, i % 2 ? oro : roble, { y: 0.111 + 0.157 * i, n: 18 });
    m.cil(0.86, 0.86, 0.1, jade, { y: 0.64, n: 20 });
    m.cil(0.758, 0.74, 0.04, '#6e4325', { y: 0.69, n: 18 });
    giro(16, a => m.cil(0.029, 0.029, 0.649, crema, { x: 0.656 * sin(a), y: 0.334, z: 0.656 * cos(a), ry: a, rx: 0.51, n: 5 }));
  });
  flor(m, 0, 0.388, 1.419, 0.204, vino);
  const rotor = eje('Aspas');
  rotor.position.set(0, 1.86, -0.582);
  const aspa = new T.Shape();
  aspa.moveTo(0.03, 0.07);
  aspa.bezierCurveTo(-0.1, 0.42, -0.12, 0.695, -0.4, 0.79);
  aspa.quadraticCurveTo(-0.085, 1.086, 0.346, 0.84);
  aspa.lineTo(0.096, 0.058);
  aspa.closePath();
  giro(4, (a, i) =>
    v.en({ rz: a }, () => {
      v.placa(aspa, 0.066, i % 2 ? jade : vino, { curva: 5 });
      v.tubo(
        [
          [0, 0.08, 0.068],
          [-0.066, 0.506, 0.076],
          [-0.245, 0.828, 0.079],
        ],
        0.024,
        oroC,
        { n: 5, tramos: 8 }
      );
      v.esfera(0.079, crema, { x: 0.115, y: 0.756, z: 0.068, sz: 0.5, n: 8 });
    })
  );
  v.cil(0.186, 0.178, 0.21, oro, { rx: PI / 2, n: 16 }).esfera(0.103, azul, { z: 0.117, n: 10 });
  const tonos = ['#b53f25', '#72a433', '#ffbe31', '#22805a'];
  const hojas = Array.from({ length: 12 }, (_, i) => {
    const h = eje('Hoja ' + (i + 1));
    v.torno(
      [
        [0.003, -0.154],
        [0.079, -0.079],
        [0.099, 0.02],
        [0.067, 0.095],
        [0.002, 0.184],
      ],
      tonos[i % 4],
      { sz: 0.38, n: 7 }
    );
    v.cil(0.01, 0.006, 0.245, oroC, { y: -0.059, z: 0.032, n: 5 });
    return h;
  });
  return termina((t, segunda = false) => {
    const entrega = paso(5, 11, t) - paso(13.5, 20, t);
    const sale = pulso(t, 2.22, 4.91, 20, 22.5),
      vuela = 4 * entrega * (1 - entrega);
    const a = pulso(t, 0.93, 3.11, 6.12, 8.9) + pulso(t, 16.61, 19.07, 20.62, 23.36);
    const b = pulso(t, 6.76, 9.78, 14.34, 17.24);
    const aire = pulso(t, 1.26, 3.44, 20.12, 22.75);
    const asombro = onda(t, 8.62, 13.47),
      aliento = onda(t, 12.47, 16.82);
    const alas = segunda ? pulso(t, 6.56, 8.79, 13.19, 15.62) : 0;
    const mirada = -0.215 + 0.19 * sale + 0.257 * vuela + 0.25 * alas;
    viento(t, [quieta, V.abre, asombro], [quieta, ofrece, a], 0.61 + 0.38 * entrega, mirada, 0.15 * asombro, -0.7 * aire);
    recibe(t, [quieta, ofrece, b], [quieta, V.abre, Math.max(aliento, alas)], -0.98 + 0.34 * entrega, mirada, -0.15 * aliento, 0.58 * b);
    const arranca = paso(1.23, 6.1, t),
      regresa = paso(6.1, 22.92, t);
    rotor.rotation.z = segunda ? TAU * (6 * regresa - arranca) : -TAU * 7 * paso(1.23, 22.92, t);
    const giroHojas = segunda ? TAU * (4 * regresa - arranca) : (rotor.rotation.z * 4) / 7;
    const p = da().lerp(toma(), entrega);
    // Primero sube por delante de la mano de Yuno, después se posa sobre ella.
    const soplo = 4 * sale * (1 - sale);
    const x = p.x * sale,
      y = mezcla(0.672, p.y + 0.632 + 1.698 * vuela, sale) + 0.725 * soplo;
    const z = mezcla(0.92, p.z + 0.42, sale) + 0.19 * soplo;
    const abre = paso(0, 0.203, sale);
    hojas.forEach((h, i) => {
      const lado = i < 6 ? -1 : 1;
      const ang = (TAU * i) / 6 + lado * 0.263 + giroHojas;
      const radio = 0.338 + 0.158 * vuela;
      h.position.set(x + radio * sin(ang), y + abre * 0.198 * lado + sale * 0.061 * sin(ang), z + radio * cos(ang));
      h.rotation.set(0.35 * sin(2 * ang), ang, lado * 0.6 + 0.42 * sin(ang));
      h.scale.setScalar(0.001 + 0.999 * abre);
    });
  });
}

export function papel(m) {
  // Un pliegue de papel a cada banda. El centro blanco es la propia hoja
  // doblada, y la quilla se hunde unos centímetros bajo la línea del canal.
  const casco = new T.Shape();
  casco.moveTo(-0.515, 0.258);
  casco.lineTo(0, 0.116);
  casco.lineTo(0.515, 0.258);
  casco.lineTo(0.278, -0.067);
  casco.lineTo(-0.278, -0.067);
  casco.closePath();
  const vela = new T.Shape();
  vela.moveTo(-0.363, 0.052);
  vela.lineTo(0, 0.686);
  vela.lineTo(0.363, 0.052);
  vela.closePath();
  m.placa(vela, 0.072, crema, { z: -0.036 });
  for (const l of [-1, 1]) {
    m.placa(casco, 0.038, l > 0 ? vino : cobre, { rx: l * 0.31, z: l * 0.119 - 0.019 });
    m.tubo(
      [
        [-0.518, 0.249, 0.196 * l],
        [0, 0.114, 0.154 * l],
        [0.518, 0.249, 0.196 * l],
      ],
      0.016,
      oroC,
      { n: 5, tramos: 8 }
    );
  }
  m.bloque(0.592, 0.126, 0.22, cobre, { r: 0.01 });
  m.tubo(
    [
      [0, 0.064, 0.041],
      [0, 0.637, 0.041],
    ],
    0.012,
    oro,
    { n: 5, tramos: 1 }
  );
}

// La barca cruza en diagonal respecto al arco. Así pasa por debajo de la
// clave, con las dos bocas libres, también cuando vuelve al primer muelle.
function puente([noelle, yami]) {
  const { base: m, movil: v, eje, termina } = taller('El puente de agua');
  const navega = actor(noelle, -2.65, -0.65, 0.467, 28),
    guia = actor(yami, 2.65, -0.65, -0.467, 28);
  const z = 1.39,
    y = 0.727;
  m.bloque(4.04, 0.168, 1.876, piedraO, { y: 0.084, z, r: 0.056 });
  m.bloque(3.88, 0.481, 1.717, azul, { y: 0.402, z, r: 0.1 });
  m.bloque(3.82, 0.15, 1.706, agua, { y: y - 0.075, z, r: 0.053 });
  for (const l of [-1, 1]) {
    m.bloque(4.1, 0.272, 0.16, piedra, { y: 0.65, z: z + 0.916 * l, r: 0.053 }).bloque(0.16, 0.272, 1.73, piedra, {
      x: 1.98 * l,
      y: 0.65,
      z,
      r: 0.052,
    });
    for (const h of [0.24, 0.482]) m.bloque(3.9, 0.065, 0.063, oro, { y: h, z: z + 0.862 * l });
    for (const x of [-1.56, -0.78, 0, 0.78, 1.56]) m.caja(0.164, 0.164, 0.05, x ? jade : oroC, { x, y: 0.36, z: z + 0.867 * l, rz: PI / 4 });
  }
  const chorros = [-1, 1].map(l => {
    const x = 1.637 * l,
      f = z + 0.627 * l,
      h = y + 0.084;
    m.cil(0.211, 0.184, 0.173, jade, { x, z: f, y: y + 0.028, n: 14 }).cil(0.16, 0.166, 0.058, oroC, { x, z: f, y: y + 0.116, n: 14 });
    const arco = eje(l < 0 ? 'Chorro izquierdo' : 'Chorro derecho');
    arco.position.set(x, h, f);
    const punto = (p, u) => p.set(-x * u, 1.738 * u * (2 - u), -0.627 * l * u);
    const muestra = new T.Vector3();
    const curva = Array.from({ length: 15 }, (_, i) => punto(muestra, i / 14).toArray());
    v.tubo(curva, 0.091, agua, { n: 9, tramos: 24, tapas: false });
    v.esfera(l < 0 ? 0.093 : 0.097, agua, { x: -x, y: 1.738, z: -0.627 * l, n: 10 });
    const hilo = curva.map(([a, b, c]) => [a, b + 0.031, c + 0.077]);
    v.tubo(hilo, 0.018, espuma, { n: 5, tramos: 22, tapas: false });
    const cuentas = Array.from({ length: 4 }, (_, i) => {
      const gota = eje('Perla ' + l + ' ' + i, arco);
      v.esfera(0.119, espuma, { n: 9, sy: 0.9 });
      return gota;
    });
    return (t, k) => {
      arco.scale.setScalar(0.001 + 0.999 * k);
      cuentas.forEach((gota, i) => {
        // Cada perla vuelve por dentro del agua antes de salir de nuevo.
        const fase = ((12 * t) / 28 + i / 4) % 1;
        punto(gota.position, 0.5 - 0.5 * cos(TAU * fase));
        gota.scale.setScalar(0.01 + 0.99 * pulso(fase, 0, 0.077, 0.397, 0.5));
      });
    };
  });
  const barco = eje('Barco');
  papel(v);
  return termina((t, segunda = false) => {
    const pasoBarco = paso(4.8, 11.2, t) - paso(14.2, 20.6, t);
    const a = pulso(t, 0.8, 3.93, 21.7, 24.7),
      b = pulso(t, 1.63, 4.5, 21.01, 23.97);
    const alza = pulso(t, 2.17, 4.49, 21.11, 23.89);
    const cruza = 4 * pasoBarco * (1 - pasoBarco),
      brisa = onda(t, 4.46, 11.79) + onda(t, 13.88, 21.01);
    const saltan = segunda ? onda(t, 5.24, 8.26) + onda(t, 9.23, 12.35) : 0;
    const pez = segunda ? pulso(t, 14.86, 16.9, 20.48, 22.78) : 0;
    navega(
      t,
      [quieta, V.abre, cruza],
      [quieta, enAlto, a],
      0.55 + 0.419 * pasoBarco + 0.12 * pez,
      0.16 * cruza - 0.24 + 0.24 * saltan + 0.46 * pez,
      0.112 * pasoBarco,
      -0.59 * a
    );
    guia(
      t,
      [quieta, enAlto, b],
      [quieta, V.abre, cruza],
      -0.96 + 0.41 * pasoBarco + 0.13 * pez,
      0.163 * cruza - 0.24 + 0.21 * saltan + 0.52 * pez,
      -0.132 * (1 - pasoBarco),
      0.61 * b
    );
    chorros[0](t, alza);
    chorros[1](t, alza);
    barco.position.set(1.187 * (2 * pasoBarco - 1), y + 0.019 * sin(5.1 * t) * brisa, z + 0.048 * sin(2.59 * t) * brisa);
    barco.rotation.set(0.081 * sin(3 * t) * brisa, 0.088 * sin(t * 1.97) * brisa, 0.084 * sin(t * 4.13) * brisa);
  });
}

// Avance y costado se miden en los ejes propios del oso. El pie del lado
// del desplazamiento abre el paso y el otro recupera la guardia. Mientras
// el cuerpo viaja, cada suela tiene un destino fijo sobre la tarima.
function esgrima(s, x, z, rumbo, pasos) {
  const posa = actor(s, x, z, rumbo, 28),
    escala = 100 / s.alto;
  const abajo = new T.Vector3(0, -1, 0),
    eje = new T.Vector3();
  const pies = [0, 1].map(i => {
    const pierna = s.huesos[5 + i],
      pie = s.huesos[13 + i],
      origen = pierna.position.clone();
    const largo = -pie.position.y;
    return (dx, dz, alza, punta = 0) => {
      eje.set(dx, alza - largo, dz);
      pierna.position.copy(origen).add(eje);
      pierna.position.addScaledVector(eje.normalize(), -largo);
      pierna.quaternion.setFromUnitVectors(abajo, eje);
      pie.quaternion.copy(pierna.quaternion).invert();
      if (punta) pie.rotateX(punta);
    };
  });
  return (t, izq, der, mira, alza, ladea, peso, inclina, flexiona) => {
    s.obj.position.set(x, 0, z);
    posa(t, izq, der, mira, alza, ladea, peso);
    let avance = 0,
      costado = 0,
      alto = 0;
    for (const [a, b, d, l, salta] of pasos) {
      if (t < a) break;
      if (t >= b) {
        avance += d;
        costado += l;
        continue;
      }
      const u = (t - a) / (b - a),
        centro = salta ? u : paso(0, 1, u);
      if (salta) {
        // La ráfaga de Yuno lo lleva de costado. Velocidad horizontal
        // constante, ápice al interceptar la réplica y caída a plomo.
        alto = 4.905 * (t - a) * (b - t);
        const k = onda(u, 0, 1);
        pies[0](-1.9 * k, 4.6 * k, 3.9 * k, 0.12 * k);
        pies[1](1.2 * k, -3.4 * k, 2.1 * k, 0.27 * k);
      } else {
        const primero = l > 0 ? 1 : 0;
        for (let i = 0; i < 2; i++) {
          const q = 2 * u - (i === primero ? 0 : 1),
            k = 3.8 * onda(q, 0, 1);
          const delta = escala * (paso(0.06, 0.94, q) - centro);
          pies[i](l * delta, d * delta, k);
          s.huesos[1].position.y -= 0.29 * k;
        }
      }
      avance += d * centro;
      costado += l * centro;
      break;
    }
    s.obj.position.set(x + avance * sin(rumbo) + costado * cos(rumbo), alto, z + avance * cos(rumbo) - costado * sin(rumbo));
    s.huesos[1].position.y -= flexiona;
    s.huesos[1].rotation.x += inclina;
  };
}

// Los dos aceros son negros. Los planos biselados reciben un reflejo frío
// y delgado. La hoja ligera acaba en gavilanes curvos. El mandoble conserva
// el lomo ancho y los hombros recortados incluso cuando se ve de perfil.
const CORTA = 1.61,
  MANDOBLE = 2.18;
export function espadaNegra(v, corta = false) {
  const negro = '#0b0b12',
    cuero = '#19161d',
    canto = '#414351',
    bisel = '#2a2b39';
  const largo = corta ? CORTA : MANDOBLE;
  v.cil(0.054, 0.054, 0.759, cuero, { y: 0.129, n: 9 });
  for (let j = 0; j < 6; j++) v.cil(0.058, 0.058, 0.021, negro, { y: j * 0.086 - 0.143, n: 9, rz: 0.12 });
  v.cil(0.071, 0.055, 0.081, bisel, { y: -0.212, n: 8 });
  v.esfera(0.093, negro, { y: -0.264, sy: 1.32, n: 8 });
  v.bloque(0.207, 0.192, 0.166, negro, { y: 0.483, rz: PI / 4, r: 0.038 });
  if (corta) {
    for (const l of [-1, 1]) {
      v.tubo(
        [
          [0, 0.483, 0],
          [0.163 * l, 0.451, 0],
          [0.323 * l, 0.52, 0],
          [0.294 * l, 0.677, 0],
        ],
        0.048,
        negro,
        { n: 7, tramos: 10, tapas: false }
      );
      v.esfera(0.053, bisel, { x: 0.294 * l, y: 0.677, sy: 1.43, n: 8 });
    }
  } else {
    v.bloque(0.92, 0.127, 0.153, negro, { y: 0.47, r: 0.024 });
    for (const l of [-1, 1]) {
      v.bloque(0.118, 0.203, 0.167, cuero, { x: 0.45 * l, y: 0.487, rz: 0.15 * l, r: 0.038 });
      v.caja(0.2, 0.023, 0.166, bisel, { x: 0.297 * l, y: 0.471 });
    }
  }
  const puntos = corta
    ? [
        [0.078, 0.55],
        [0.15, 0.74],
        [0.118, 1.33],
        [0.02, largo - 0.034],
      ]
    : [
        [0.18, 0.53],
        [0.211, 0.658],
        [0.339, 0.707],
        [0.312, 1.786],
        [0.039, largo - 0.04],
      ];
  const silueta = menos => {
    const f = new T.Shape();
    f.moveTo(0, 0.53);
    for (const [x, y] of puntos) f.lineTo(-x * menos, y);
    f.quadraticCurveTo(0, largo + 0.002, puntos.at(-1)[0] * menos, largo - (corta ? 0.034 : 0.04));
    for (let j = puntos.length - 2; j >= 0; j--) f.lineTo(puntos[j][0] * menos, puntos[j][1]);
    f.closePath();
    return f;
  };
  v.placa(silueta(1), 0.058, canto, { z: -0.029, bisel: 0.017, curva: 3 });
  v.placa(silueta(corta ? 0.81 : 0.875), 0.106, negro, { z: -0.053, bisel: 0.013, curva: 3 });
  for (const l of [-1, 1]) {
    const z = 0.067 * l;
    v.caja(corta ? 0.022 : 0.037, largo - 0.9, 0.018, cuero, { y: (largo + 0.45) / 2, z });
    v.caja(0.092, 0.092, 0.025, bisel, { y: 0.488, z: l * 0.091, rz: PI / 4 });
    if (!corta) {
      v.caja(0.082, 0.082, 0.017, bisel, { y: 0.792, z, rz: PI / 4 });
      v.caja(0.128, 0.128, 0.017, cuero, { y: 0.993, z, rz: PI / 4 });
    }
  }
}

/** La palma y los dedos abrazan el puño en ejes perpendiculares. Cada arma
 * hereda la orientación real de su muñeca, también entre dos poses. */
export function empunadura(s, lado, espada) {
  const toma = palma(s, lado),
    l = lado ? 1 : -1;
  let base;
  function agarre(en, angulo) {
    const q = new T.Quaternion().setFromEuler(new T.Euler(0, -s.obj.rotation.y - l * 0.37, -l * angulo, 'YXZ'));
    const orienta = (x, z) => {
      const v = new T.Vector3(x, 0, z).applyQuaternion(q);
      return [l * v.x, v.y, v.z];
    };
    const pose = { en, dedos: orienta(l, 0), palma: orienta(0, 1), polo: [43, 29, 1] };
    base ??= s.anima.giroDe(lado, pose).clone().invert().multiply(q);
    return pose;
  }
  function sigue() {
    espada.position.copy(toma());
    espada.quaternion.copy(base);
    for (let p = s.huesos[11 + lado]; p !== s.obj.parent; p = p.parent) espada.quaternion.premultiply(p.quaternion);
  }
  return { agarre, sigue };
}

/** La pose se puede consultar en cualquier punto del entrenamiento. Dos
 * claves iguales mantienen la guardia hasta que toca cambiar de postura. */
function secuencia(claves) {
  return t => {
    for (let i = 1; i < claves.length; i++) {
      const [b, q] = claves[i];
      if (b < t) continue;
      const [a, p] = claves[i - 1];
      return p === q ? p : [p, q, paso(a, b, t)];
    }
    return claves.at(-1)[1];
  };
}

function duelo([asta, yuno]) {
  const { movil, eje, termina } = taller('Duelo en el mirador');
  const rumbo = 0.79;
  const reto = esgrima(asta, -2.95, 0.34, rumbo, [
    [1.24, 2.24, 0.24, 0.17],
    [2.68, 3.64, 0.14, -0.19],
    [4.06, 4.94, -0.26, -0.27],
    [5.68, 6.78, 0.31, 0.31],
    [7.14, 8.19, -0.33, -0.36],
    [8.56, 9.52, -0.24, 0.29],
    [9.86, 10.51, 0.29, 0.14],
    [10.59, 11.24, 0.32, -0.06],
    [12.01, 12.93, -0.27, 0.23],
    [13.41, 14.34, -0.27, -0.34],
    [15.01, 16, 0.28, -0.24],
    [16.74, 17.88, 0.22, 0.32],
    [20, 21.02, -0.3, -0.23],
    [21.11, 22.07, -0.13, 0.23],
  ]);
  const rival = esgrima(yuno, 2.83, 0.02, -0.8, [
    [0.85, 1.72, -0.17, 0.29],
    [2.19, 3.16, 0.35, -0.26],
    [4.12, 5.28, 0.39, -0.18],
    [7.67, 8.64, -0.31, 0.29],
    [9.35, 10.49, 0.32, 0.39],
    [11.1, 12.03, 0.22, -0.31],
    [12.57, 13.23, -0.63, 0.65, true],
    [14.22, 15.14, -0.18, -0.33],
    [15.61, 16.6, 0.29, -0.31],
    [16.98, 17.99, 0.18, -0.23],
    [20, 20.86, -0.34, 0.23],
    [21.04, 21.94, -0.12, -0.23],
  ]);
  const espada = eje('Mandoble');
  espadaNegra(movil);
  const filo = eje('Filo'),
    punta = eje('Punta'),
    viento = eje('Viento'),
    encuentro = eje('Encuentro');
  encuentro.position.set(0, 2.27, 1.32);
  const { agarre, sigue } = empunadura(asta, 1, espada),
    lanza = palma(yuno, 0);
  const guardia = agarre([35, 36, 26], 0.32),
    amaga = agarre([40, 42, 22], 0.91);
  const para = agarre([35, 51, 28], 0.16),
    aparta = agarre([31, 56, 34], 0.83);
  const carga = agarre([38, 48, 26], 0.09),
    responde = agarre([35, 34, 23], 0.61);
  const remata = agarre([30, 31, 22], 0.56);
  const baja = agarre([40, 28, 18], 1.42);
  const mano = secuencia([
    [0, guardia],
    [2.1, guardia],
    [2.98, amaga],
    [3.94, guardia],
    [5.18, guardia],
    [6.82, para],
    [7.1, para],
    [8.03, aparta],
    [8.71, aparta],
    [10.36, carga],
    [11.2, responde],
    [11.71, responde],
    [13.53, guardia],
    [14.42, amaga],
    [15.57, guardia],
    [17.27, carga],
    [18.2, remata],
    [19.83, remata],
    [21.31, guardia],
    [22.83, baja],
    [25.48, baja],
    [27.26, guardia],
  ]);
  const sopla = { en: [34, 45, 34], dedos: [0.16, 0.95, -0.12], palma: [0.55, 0.18, 0.83], polo: [45, 31, 1] };
  const recoge = { ...ofrece, en: [28, 36, 32], polo: [39, 25, 3] };
  const corta = { ...sopla, en: [44, 53, 25], polo: [46, 32, 4] };
  const equilibra = { ...V.abre, en: [49, 51, 4], polo: [41, 33, -6] };
  const aire = secuencia([
    [0, quieta],
    [1.93, ofrece],
    [3.04, sopla],
    [4.45, enAlto],
    [5.5, sopla],
    [6.8, sopla],
    [8.93, ofrece],
    [10.44, ofrece],
    [12.29, recoge],
    [12.9, corta],
    [13.53, enAlto],
    [15.49, ofrece],
    [17.14, enAlto],
    [18.2, sopla],
    [19.83, sopla],
    [21.3, ofrece],
    [22.69, quieta],
  ]);
  return termina(t => {
    const finta = onda(t, 1.85, 4.52),
      giro = onda(t, 6.31, 9.43);
    const golpe = onda(t, 10.04, 12.11),
      desvia = onda(t, 11.7, 14.45);
    const juntos = pulso(t, 16.6, 18.21, 19.92, 21.52),
      mira = onda(t, 18.1, 20.76);
    const saludo = onda(t, 22.74, 26.26),
      abre = pulso(t, 21.87, 23.05, 25.45, 26.98);
    const bloqueo = onda(t, 6.71, 7.61),
      vuela = onda(t, 12.57, 13.23);
    const flexiona = onda(t, 11.82, 12.74) + onda(t, 13.09, 13.9);
    reto(
      t,
      [quieta, V.abre, abre + giro + juntos],
      mano(t),
      1.12 - 0.32 * mira - 0.22 * saludo,
      0.13 * giro - 0.28 * saludo + 0.07 * vuela,
      0.15 * giro - 0.09 * finta,
      0.77 * giro - golpe,
      0.105 * golpe + 0.166 * saludo - 0.115 * bloqueo,
      2.24 * bloqueo + 1.48 * golpe
    );
    const atras = {
      capas: [
        [quieta, 1],
        [V.abre, abre + desvia + juntos],
        [equilibra, vuela],
      ],
    };
    rival(
      t,
      aire(t),
      atras,
      -1.11 + 0.33 * mira + 0.19 * saludo,
      0.12 * desvia - 0.27 * saludo - 0.16 * vuela,
      -0.136 * desvia + 0.124 * finta,
      -0.74 * desvia + 0.65 * finta - 0.87 * vuela,
      0.112 * onda(t, 4.36, 6.8) + 0.147 * saludo + 0.15 * flexiona - 0.108 * vuela,
      2.31 * flexiona
    );
    sigue();
    filo.position.set(0, 1.29, 0).applyQuaternion(espada.quaternion).add(espada.position);
    punta.position.set(0, MANDOBLE, 0).applyQuaternion(espada.quaternion).add(espada.position);
    viento.position.copy(lanza());
  });
}

export const ACTOS = [
  { reparto: ['asta'], duracion: 24, crea: campana },
  { reparto: ['yami'], duracion: 24, crea: luces },
  { reparto: ['julius'], duracion: 24, crea: reloj },
  { reparto: ['yuno', 'asta'], duracion: 28, crea: molino },
  { reparto: ['noelle', 'yami'], duracion: 28, crea: puente },
  { reparto: ['asta', 'yuno'], duracion: 28, crea: duelo },
];
