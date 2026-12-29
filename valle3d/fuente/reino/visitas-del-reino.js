// El prado tiene sus propios intérpretes. Cuando vienen los del mirador
// buscamos sus palmas en la fila que acaba de jugar. Si alguien ya se fue,
// el descanso sigue su curso. Las coordenadas de este taller son relativas
// al centro del prado, con +z hacia la cámara.
import * as T from 'three';
import { oso } from './osos.js';
import { pisoAbajo } from './tres-lugares.js';
import { mezcla, paso, tabla } from './util.js';
import { empunadura, espadaNegra, palma, papel, taller } from './actos-mirador.js';
import { trazos } from './encantos.js';
import { aplaude, reacciona } from './retos-prado.js';

const { sin, cos, PI } = Math;
const vuelta = PI * 2,
  Z = 106;
const oro = '#ffbc46',
  crema = '#fff2cb',
  noche = '#192649',
  mar = '#20c7e5',
  hoja = '#4be49e',
  cereza = '#cb3449';
const FILA = ['peluche', 'camisita', 'peque', 'guia', 'chiquitin'];
const BRISA = [-1.19, 0, 0.15, 0.09, 0.6],
  REGRESO = [-1.32, 0.25, -0.2, 0, 0];
// El lado de cada visitante coincide con la mirada de la fila (retos-prado).
const VISITAS = [
  ['El eco de la campana', 'Asta marca el ritmo. El más chico y Puppy se contestan con dos campanitas.', 'asta'],
  ['El farol que se perdió', 'Yami busca la segunda luz. El de la camisita se la pasa al chiquitín y juntos encienden el camino.', null, 'yami'],
  ['Un segundo de trébol', 'Julius deja una gota en cada par de manos. Cuando los hermanos las sueltan, florece el trébol.', null, 'julius'],
  ['El viento prestado', 'Yuno levanta el barrilete. El guía le pasa el hilo al de la camisita y el más chico lo devuelve al cielo.', null, 'yuno'],
  ['El correo de papel', 'Noelle lleva un mensaje de los hermanos por una ola. Al otro extremo del prado lo espera Yami.', 'noelle', 'yami'],
  [
    'El desempate',
    'Dos banderas, dos jueces. El guía da la salida a Asta y el de la camisita a Yuno. Las dos banderas suben juntas.',
    'asta',
    'yuno',
  ],
];
const pulso = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t));
const toque = (t, a, tiempo = 0.5) => pulso(t, a - tiempo, a - 0.05, a + 0.05, a + tiempo);
const muestra = { en: [36, 49, 27], dedos: [0.2, 0.7, 0.68], palma: [-0.41, 0.9, 0.16], polo: [41, 31, 7] };
const arriba = { en: [46, 60, 23], dedos: [0.56, 0.78, 0.23], palma: [-0.43, 0.12, 0.91], polo: [49, 32, 2] };
const abre = { ...aplaude, en: [19, 35, 29] };
const quieta = { en: [33, 24, 11], dedos: [0.24, -0.91, 0.3], palma: [-0.59, 0, 0.81], polo: [40, 24, 3] };
const tallas = { asta: 2.41, yuno: 2.52, yami: 2.74, julius: 2.71, noelle: 2.56 };

function invitado(nombre, lado) {
  const alto = tallas[nombre],
    s = oso(nombre, { alto, fase: lado * 0.83 });
  const x = nombre === 'asta' ? -7.1 : lado < 0 ? -6.5 : 6.25,
    z = 3.35,
    y = pisoAbajo(x, z + Z);
  s.obj.position.set(x, y, z);
  const mano = palma(s, lado < 0 ? 1 : 0);
  const sombra = new T.Mesh(
    new T.CircleGeometry(0.68, 24),
    new T.MeshBasicMaterial({ color: '#33401b', transparent: true, opacity: 0.26, depthWrite: false })
  );
  sombra.position.set(x, y + 0.029, z);
  sombra.rotation.x = -PI / 2;
  function anima(t, i, magia, acero) {
    const k = pulso(t, 0.52, 2.51, 23.57, 25.42);
    const luz = pulso(t, 0, 0.77, 1.94, 3.1) + pulso(t, 22.94, 23.94, 25.36, 26);
    s.obj.visible = sombra.visible = k > 0.001;
    if (luz) {
      for (let j = 0; j < 16; j++) {
        const a = (vuelta * j) / 16 + 2.1 * t * lado,
          r = 0.99 + 0.21 * cos(3 * a);
        const f = (j / 16 + t * 0.39) % 1;
        magia.rayo(x + r * cos(a), y + 0.04, z + r * sin(a), -0.4 * sin(a), 0, 0.4 * cos(a), 0.061 * luz, j % 2 ? oro : crema);
        magia.chispa(x + r * cos(a), y + 0.23 + 2.72 * f, z + r * sin(a), 0.121 * luz * sin(PI * f), j % 2 ? hoja : oro);
      }
    }
    if (!s.obj.visible) return;
    s.obj.scale.setScalar((k * alto) / 100);
    sombra.scale.set(k, 0.63 * k, 1);
    s.obj.rotation.y = -lado * (1.04 - 0.54 * (1 - k));
    const ofrece = pulso(t, 2.91, 4.17, 7.18, 8.32);
    const recoge = pulso(t, 8.1, 9.32, 13.55, 14.47);
    const logra = pulso(t, 14.32, 15.58, 17.43, 18.97);
    const celebra = pulso(t, 18.4, 19.58, 21.16, 22.17);
    const hasta = pulso(t, 22, 22.88, 23.64, 24.6);
    const fuerza = i === 5 ? toque(t, lado < 0 ? 9.6 : 12.1, 1.14) : i === 0 ? toque(t, 4.62) + toque(t, 6.02) : 0;
    const palmas = [
      [aplaude, celebra],
      [abre, celebra * (0.5 + 0.5 * sin(9 * t + 0.22 * lado))],
    ];
    const invita = {
      capas: [
        [quieta, 1],
        [muestra, ofrece + recoge * 0.82],
        [arriba, logra],
      ],
    };
    if (acero && nombre === 'asta') {
      const f = i === 5 ? toque(t, 9.6, 1.09) + toque(t, 15.31, 1.52) : fuerza;
      invita.capas.push([acero.guardia, pulso(t, 2, 3.07, 18.6, 19.38)], [acero.golpe, f]);
    } else invita.capas.push([muestra, fuerza]);
    invita.capas.push(...palmas, [arriba, hasta]);
    const otra = { capas: [[quieta, 1], [muestra, 0.67 * ofrece], [arriba, 0.72 * logra], ...palmas] };
    s.anima(t, {
      propio: true,
      apoya: 0,
      manos: lado < 0 ? [otra, invita] : [invita, otra],
      cielo: 0.13 * ofrece + 0.42 * logra + 0.064 * sin(4 * t) * recoge + 0.26 * hasta,
      gira: -lado * (0.31 * recoge + 0.15 * ofrece - 0.31 * hasta),
      ladea: lado * (0.12 * recoge + 0.08 * sin(4 * t) * celebra),
      baja: 0.46 * fuerza + 0.23 * celebra,
      mece: 0.28 * sin(t * 2) + 0.22 * logra,
    });
  }
  return { s, sombra, mano, anima };
}

// El mismo aro de latón sirve de asa. La campana tiene falda y badajo,
// el farol un difusor facetado que asoma por entre seis varillas.
function bronce(m, farol) {
  if (farol) {
    m.cil(0.28, 0.28, 0.56, ['#ed7021', '#ffefa3'], { n: 6 });
    for (const l of [-1, 1]) m.cil(l < 0 ? 0.32 : 0.13, l < 0 ? 0.13 : 0.32, 0.19, noche, { n: 6, y: 0.365 * l });
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      m.cil(0.022, 0.022, 0.65, oro, { x: 0.28 * sin(a), z: 0.28 * cos(a), n: 6 });
    }
    m.esfera(0.091, oro, { y: -0.486, n: 8, sy: 1.36 });
  } else {
    m.torno(
      [
        [0.035, 0.28],
        [0.144, 0.263],
        [0.212, 0.16],
        [0.248, -0.094],
        [0.333, -0.21],
        [0.32, -0.248],
        [0.285, -0.245],
        [0.219, -0.122],
      ],
      ['#b3611f', '#ffd464'],
      { n: 16 }
    );
    m.esfera(0.082, noche, { y: -0.249, n: 8 });
    m.cil(0.239, 0.244, 0.051, cereza, { y: -0.037, n: 16 });
  }
  m.tubo(
    [
      [-0.077, 0.24, 0],
      [-0.118, 0.471, 0],
      [0, 0.586, 0],
      [0.118, 0.471, 0],
      [0.077, 0.24, 0],
    ],
    0.03,
    oro,
    { n: 6, tramos: 10 }
  );
}

function cometa(m) {
  const puntos = [
    [0, 0.75],
    [0.61, 0.12],
    [0, -0.87],
    [-0.61, 0.12],
    [0, 0.75],
  ];
  for (let j = 0; j < 4; j++) {
    const f = new T.Shape();
    f.moveTo(0, 0.12);
    f.lineTo(...puntos[j]);
    f.lineTo(...puntos[j + 1]);
    f.closePath();
    m.placa(f, 0.045, [hoja, crema, mar, cereza][j], { z: -0.0225 });
    m.tubo(
      [
        [...puntos[j], 0.011],
        [...puntos[j + 1], 0.011],
      ],
      0.019,
      noche,
      { n: 6, tramos: 1 }
    );
  }
  m.caja(1.24, 0.034, 0.083, noche, { y: 0.12 });
  m.caja(0.034, 1.63, 0.082, noche, { y: -0.06 });
  m.esfera(0.097, oro, { y: 0.12, n: 8 });
}

function banderin(m, lado) {
  m.cil(0.035, 0.037, 1.01, noche, { y: 0.37, n: 8 });
  m.esfera(0.073, oro, { y: 0.91, n: 8 });
  const f = new T.Shape();
  f.moveTo(0, 0.85);
  f.lineTo(0.73 * lado, 0.72);
  f.lineTo(0.55 * lado, 0.6);
  f.lineTo(0.73 * lado, 0.46);
  f.lineTo(0, 0.415);
  f.closePath();
  m.placa(f, 0.036, lado < 0 ? cereza : '#148550', { z: -0.018 });
  for (const l of [-1, 1]) m.caja(0.141, 0.141, 0.022, crema, { x: 0.24 * lado, y: 0.59, z: 0.021 * l, rz: PI / 4 });
}

function utiles(i, actores, magia) {
  const { movil: m, eje, termina } = taller('Los encargos del mirador', 11);
  const { chispa, aro, rayo } = magia;
  const arma = (nombre, forma) => {
    const o = eje(nombre);
    forma(m);
    return o;
  };
  const pareja = f => [-1, 1].map(f);
  const espada = (i === 0 || i === 5) && arma('Acero de Asta', v => espadaNegra(v, i === 0));
  let acero;
  if (espada) {
    // El visitante se usa en dos pruebas. La entrada y salida hacen que
    // gire, pero siempre recibe la espada mirando al centro de la fila.
    const { s } = actores[0];
    s.obj.rotation.y = 1.04;
    const { agarre, sigue } = empunadura(s, 1, espada);
    acero = { guardia: agarre([35, 40, 27], 0.42), golpe: agarre([39, 36, 23], 1.06), sigue };
  }
  const luces = (i === 0 || i === 1) && pareja(l => arma((i ? 'Farol ' : 'Campanita ') + l, v => bronce(v, i === 1)));
  const gotas =
    i === 2 &&
    FILA.map(q =>
      arma('Gota de ' + q, v => {
        v.torno(
          [
            [0.012, -0.201],
            [0.139, -0.167],
            [0.2, -0.073],
            [0.184, 0.066],
            [0.09, 0.22],
            [0.008, 0.357],
          ],
          ['#2189be', '#93ffeb'],
          { n: 10 }
        );
        v.esfera(0.057, crema, { x: -0.061, y: 0.052, z: 0.162, sy: 1.4, n: 8 });
      })
    );
  const rombo = i === 3 && arma('Barrilete de cuatro colores', cometa);
  const barco = i === 4 && arma('Barco de las cartas', papel);
  const jueces = i === 5 && pareja(l => arma('Banderín ' + l, v => banderin(v, l)));
  const manos = new Map(),
    medio = new T.Vector3(),
    pos = new T.Vector3();
  // La referencia de la muñeca se conserva al doblar el codo. La mano de
  // la familia viene en el espacio del mundo, la del invitado ya es local.
  const toca = (s, n) => {
    if (!manos.has(s)) manos.set(s, [palma(s, 0), palma(s, 1)]);
    const v = manos.get(s)[n]();
    v.z -= Z;
    return v;
  };
  function germina(t) {
    // Las cinco gotas se detienen antes de separarse. Tres se redondean en
    // hojas, la cuarta es el centro y la última, la punta del tallo.
    const alza = paso(12.64, 15.3, t),
      pausa = pulso(t, 9.94, 10.55, 12.62, 13.14);
    const abierto = pulso(t, 14.2, 15.42, 18.32, 19.7);
    const luz = pulso(t, 3.72, 4.83, 18.76, 20.31);
    // Una brisa aparta cada gota de los ojos al bajar y otra las recoge.
    // Ambas se extinguen en la palma y al terminar de abrirse el trébol.
    const cae = sin(PI * paso(7.9, 10.35, t)),
      sube = sin(PI * alza);
    gotas.forEach((gota, j) => {
      const s = familia(FILA[j]),
        u = paso(5.08 + 0.42 * j, 10.35, t);
      const { x, y, z } = medio.copy(toca(s, 0)).lerp(toca(s, 1), 0.5);
      // Salen y vuelven en el orden de la fila. En el trébol corresponden
      // a las hojas izquierda, alta, centro, tallo y hoja derecha.
      const l = [2, 0, 3, 4, 1][j],
        a = (l * vuelta) / 3;
      const p = gota.position.set(
        mezcla(3.05 + j * 0.46, x, u),
        mezcla(4.1 + 0.31 * sin(j), y + 0.18, u) + 2.68 * sin(PI * u),
        mezcla(2.97, z + 0.46, u)
      );
      p.x = mezcla(p.x, -1.2 + (l < 3 ? 0.76 * sin(a) : l === 4 ? 0.18 : 0), alza);
      p.y = mezcla(p.y, 5.68 + (l < 3 ? 0.76 * cos(a) : l === 4 ? -1.02 : 0), alza);
      p.z = mezcla(p.z, 1.44, alza);
      p.x += cae * BRISA[j] + sube * REGRESO[j];
      if (j === 4) p.y += 1.05 * sube;
      gota.rotation.z = -alza * (l < 3 ? a : l === 4 ? 2.9 : 0);
      // Las gotas caben entre las dos palmas. Recuperan su volumen al
      // soltar el tiempo y abrirse las hojas por encima de los hermanos.
      gota.scale.setScalar(Math.max(0.001, luz * mezcla(1 - 0.36 * u, l === 3 ? 1 : 1.56, alza)));
      if (pausa) chispa(p.x + 0.19, p.y + 0.04, p.z + 0.08, 0.078 * pausa, crema);
      if (l < 3 && abierto) aro(p.x, p.y, p.z - 0.18, 0.53, 0.53, 0.058 * abierto, hoja, t, 16);
    });
    if (abierto) rayo(-1.2, 5.68, 1.41, 0.18, -1.02, 0, 0.093 * abierto, hoja);
    if (pausa) {
      aro(-1.2, 5.68, 1.13, 0.92, 0.92, 0.06 * pausa, oro);
      rayo(-1.2, 5.68, 1.15, 0.58, 0.31, 0, 0.08 * pausa, noche);
      rayo(-1.2, 5.68, 1.15, 0, 0.79, 0, 0.08 * pausa, oro);
    }
  }
  function repican(t) {
    luces.forEach((o, j) => {
      const p = toca(familia(j ? 'peluche' : 'peque'), 1),
        u = paso(5.4 + j, 8.42, t);
      const t0 = j ? 10.7 : 9.4,
        golpe = toque(t, t0) + toque(t, t0 + 2.7);
      const k = pulso(t, 4.24 + 0.48 * j, 5.49 + 0.47 * j, 15.96, 17.35);
      o.position.set(mezcla(-4.79 + j * 0.75, p.x - 0.09 * j, u), mezcla(4.34, p.y + 1.86, u) + sin(u * PI) * 1.37, p.z + 0.32);
      o.rotation.z = 0.54 * golpe * (j ? -1 : 1);
      o.scale.setScalar(0.001 + k);
      for (const de of [t0, t0 + 2.7]) {
        const f = paso(de - 0.07, de + 0.86, t),
          r = 0.22 + 0.77 * f;
        if (f > 0 && f < 1) aro(o.position.x, o.position.y - 0.16, o.position.z + 0.27, r, 0.49 * r, 0.06 * (1 - f), oro);
      }
    });
  }
  function encendidas(t) {
    const v = paso(8.81, 10.03, t) - paso(10.22, 11.52, t);
    const juntas = paso(11.57, 13.31, t);
    luces.forEach((o, j) => {
      const p = toca(familia(j ? 'chiquitin' : 'camisita'), j);
      const va = j ? paso(10.4, 13.3, t) : paso(5.48, 9.63, t);
      const k = pulso(t, j ? 10.26 : 3.3, j ? 11.4 : 4.45, 18.4 + j * 0.3, 20.8);
      const x = mezcla(j ? -2.97 : 4.74, p.x, va);
      const y = mezcla(4.01, 4.54, va) + 1.26 * sin(va * PI) + 0.21 * v;
      o.position.set(x, y, p.z + 1.21);
      o.rotation.z = 0.2 * sin(t * 2.47 + j);
      o.scale.setScalar(k + 0.001);
      if (k) {
        aro(x, y, o.position.z - 0.22, 0.56, 0.72, 0.059 * k, noche, t, 18);
        chispa(x - 0.42, y + 0.52, o.position.z + 0.24, 0.16 * k, oro);
      }
    });
    const k = pulso(t, 11.05, 13.72, 17.82, 19.42);
    if (k)
      for (let n = 0; n < 20; n++) {
        const u = (n / 20 + t * 0.48) % 1;
        const a = luces[0].position,
          b = luces[1].position;
        rayo(
          mezcla(a.x, b.x, u),
          4.46 + 0.83 * juntas * sin(PI * u),
          mezcla(a.z, b.z, u) + 0.26,
          0.38,
          0.124 * cos(PI * u),
          0,
          0.078 * k * sin(PI * u),
          n % 2 ? '#ac6edb' : noche
        );
      }
  }
  function vuelo(t) {
    // El punto de amarre recorre las tres palmas. El hilo se comba con
    // el viento y la cola continúa por detrás de la punta inferior.
    const f = paso(5.17, 9, t),
      k = pulso(t, 3.53, 4.77, 18.73, 20.84);
    const suelta = paso(13, 17.4, t);
    const a = pos
      .copy(actores[0].mano())
      .lerp(toca(familia('guia'), 1), f)
      .lerp(toca(familia('camisita'), 1), paso(9, 11, t))
      .lerp(toca(familia('peque'), 1), paso(11, 13, t));
    const x = mezcla(3.84, a.x + 0.86 * sin(2.17 * t), f) + suelta * 2.4;
    const y = 5.99 + f * 0.29 + 0.29 * sin(t * 2) + 1.34 * suelta;
    rombo.position.set(x, y, 1.73);
    rombo.rotation.set(-0.17, 0.32 * sin(0.8 * t), 0.24 * sin(t * 1.52));
    rombo.scale.setScalar(k + 0.001);
    if (!k) return;
    const hilo = k * (1 - paso(13.8, 15.3, t));
    if (hilo) {
      // Al cambiar de manos se lanza el cabo por encima de la fila.
      // El nudo se ilumina solo en vuelo. Vuelve a cada palma a los 9, 11 y 13 s.
      const alto = 3.1 * sin(PI * f) + 3.35 * pulso(t, 9, 9.59, 10.06, 11) + 2.25 * sin(PI * paso(11, 13, t));
      const cabo = a.z + 0.17;
      a.y += alto;
      let u = a.x,
        v = a.y,
        w = cabo;
      for (let j = 1; j <= 16; j++) {
        const l = j / 16,
          curva = sin(l * PI);
        const p = mezcla(a.x, x, l) - 0.1 * curva,
          q = mezcla(a.y, y, l) - 0.36 * curva,
          r = mezcla(cabo, 1.84, l) + 0.47 * curva;
        rayo(u, v, w, p - u, q - v, r - w, 0.026 * hilo, noche);
        u = p;
        v = q;
        w = r;
      }
      if (alto > 0.01) chispa(a.x, a.y, cabo, 0.14 * paso(0, 0.8, alto), oro);
    }
    const b = medio
      .set(0, -0.87 * k, 0)
      .applyQuaternion(rombo.quaternion)
      .add(rombo.position);
    let u = b.x,
      v = b.y;
    for (let j = 0; j < 14; j++) {
      const f = j / 14,
        h = t * 5 - 5.6 * f;
      const p = b.x + k * f * (1.29 + 0.46 * sin(h)),
        q = b.y - k * f * (0.82 - 0.25 * cos(h));
      rayo(u, v, b.z, p - u, q - v, 0, k * (0.077 - 0.034 * f), j % 3 ? hoja : oro);
      u = p;
      v = q;
    }
  }
  const canal = tabla([
    [5, -5.12],
    [8, -5.09],
    [9, -5],
    [10, -3.49],
    [11, -1.29],
    [12, 1.29],
    [13, 4.06],
    [15, 4.87],
  ]);
  function correo(t) {
    const k = pulso(t, 4, 5.72, 17.1, 19.34),
      x = canal(Math.min(t, 15));
    const y = 1.13 + 0.19 * sin(1.41 * t) + 0.48 * paso(13.4, 15.2, t);
    barco.position.set(x, y, 1.61);
    barco.rotation.set(0.1 * sin(2 * t), 0.14, 0.12 * cos(t * 1.41));
    barco.scale.setScalar(0.001 + k);
    if (!k) return;
    for (let j = 0; j < 38; j++) {
      const u = j / 38,
        v = u * 10.3 - 5.15,
        d = x - v;
      const h = 0.93 + 0.19 * sin(1.41 * t - 0.82 * d) + 0.48 * paso(13.4, 15.2, t);
      rayo(v, h, 1.65, 0.37, 0.11 * cos(1.41 * t - 0.82 * d), 0, k * 0.129, j % 3 ? mar : '#95f3ed');
      if (j % 4 === 0) chispa(v, h + 0.32, 1.97, k * (0.07 + 0.08 * toque(d, 0, 1.28)), crema);
    }
  }
  function desempate(t) {
    const k = pulso(t, 8, 8.84, 21.28, 22);
    jueces.forEach((o, j) => {
      const p = toca(familia(j ? 'guia' : 'camisita'), j);
      o.position.copy(p);
      o.rotation.set(0.18 * sin(t * 2), -0.2 + 0.21 * j, (j ? -0.21 : 0.21) + 0.13 * sin(t * 3.2 + j));
      // El palo conserva su largo al desplegar la tela por el costado.
      o.scale.set(k + 0.001, 1, k + 0.001);
    });
    // Cada señal recorre la fila por el cielo. Al empatar se abren las
    // dos ráfagas por encima del guía, lejos de los banderines.
    for (const lado of [-1, 1]) {
      const a = lado < 0 ? 8.43 : 10.91;
      const juntos = paso(13.31, 15.31, t);
      const p = paso(a, a + 1.5, t);
      const luz = pulso(t, a - 0.14, a + 0.28, a + 1.24, a + 1.71) + pulso(t, 13.28, 13.9, 15.32, 16.32);
      if (!luz) continue;
      for (let j = 0; j < 19; j++) {
        const u = j / 19,
          v = mezcla(p, juntos * 0.5, paso(12.87, 13.28, t)) - 0.17 * u;
        const x = lado * (5.2 - 10.4 * v),
          y = 3.92 + 1.62 * sin(PI * v);
        rayo(x, y, 2.14, -0.175 * lado, 0.09 * cos(PI * v), 0, luz * (0.128 - 0.104 * u), lado < 0 ? noche : hoja);
        if (j === 0) chispa(x, y, 2.31, luz * 0.246, lado < 0 ? cereza : crema);
      }
    }
    const gana = pulso(t, 15.13, 15.63, 17.66, 18.53);
    if (gana)
      for (let l = 0; l < 3; l++) {
        const a = (vuelta * l) / 3;
        aro(0.48 * sin(a), 5.52 + 0.48 * cos(a), 2.44, 0.39, 0.39, gana * 0.061, oro, t, 16);
      }
  }
  const actua = [repican, encendidas, germina, vuelo, correo, desempate][i];
  let familia;
  const funcion = termina((t, quien) => {
    familia = quien;
    if (espada) {
      const k = 0.001 + 0.999 * pulso(t, 3.16, 4.08, 17.59, 18.55);
      acero.sigue();
      espada.scale.setScalar(k * 0.78);
      espada.translateY(0.483 * 0.78 * (1 - k));
    }
    actua(t);
  });
  return { ...funcion, acero };
}

// El grupo se construye al llegar la primera visita. Se reutilizan los
// mismos artistas y la misma malla de luz en las once entradas del ciclo.
export function visitasDelReino() {
  const grupo = new T.Group(),
    funciones = [],
    elenco = new Map();
  grupo.position.z = Z;
  grupo.name = 'Los retos del prado';
  grupo.visible = false;
  let indice = -1,
    seg = 0,
    magia,
    nuevo = false;
  function estrena(i) {
    if (!magia) {
      magia = trazos(11);
      grupo.add(magia.malla);
    }
    const artistas = [];
    VISITAS[i].slice(2).forEach((nombre, j) => {
      if (!nombre) return;
      if (!elenco.has(nombre)) {
        const actor = invitado(nombre, j ? 1 : -1);
        elenco.set(nombre, actor);
        grupo.add(actor.s.obj, actor.sombra);
      }
      artistas.push(elenco.get(nombre));
    });
    const cosas = utiles(i, artistas, magia);
    grupo.add(cosas.grupo);
    nuevo = true;
    return { artistas, cosas };
  }
  function mueve(i, t, quien) {
    if (i >= 0 && FILA.some(q => !quien(q)?.obj.visible)) i = -1;
    if (i !== indice) {
      if (indice >= 0) {
        const antes = funciones[indice];
        antes.cosas.grupo.visible = false;
        for (const a of antes.artistas) a.s.obj.visible = a.sombra.visible = false;
      }
      grupo.visible = i >= 0;
      if (i >= 0) (funciones[i] ??= estrena(i)).cosas.grupo.visible = true;
      indice = i;
    }
    if (i < 0) return;
    seg = t;
    magia.malla.count = 0;
    const f = funciones[i];
    for (const a of f.artistas) a.anima(t, i, magia, f.cosas.acero);
    f.cosas.mueve(t, quien);
    magia.envia();
  }
  function caras() {
    const l = [];
    if (indice >= 0)
      for (const { s } of funciones[indice].artistas)
        if (s.obj.visible) {
          const p = s.obj.position;
          l.push(new T.Vector3(p.x, p.y + 73 * s.obj.scale.y, p.z + Z));
        }
    return l;
  }
  return {
    grupo,
    reacciona,
    mueve,
    caras,
    get cartel() {
      return VISITAS[indice]?.slice(0, 2);
    },
    get indice() {
      return indice;
    },
    get telon() {
      return indice < 0 ? 0 : pulso(seg, 0, 0.66, 25.34, 26);
    },
    get vista() {
      return indice < 0 ? null : { p: [0, 11, 133], o: [0, 3.2, 104.8], fov: 31 };
    },
    estreno() {
      const salio = nuevo;
      nuevo = false;
      return salio;
    },
  };
}
