// Las señales del mirador nacen de las piezas en movimiento. Se puede
// retroceder hasta cualquier instante sin dejar una estela del cuadro anterior.
import * as T from 'three';
import { Modelo, paso, tope } from './util.js';
import { puppyConAsta } from './puppy-con-asta.js';

const { sin, cos, PI } = Math,
  vuelta = 2 * PI;
const pulso = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t));
const oro = '#ffd169',
  rojo = '#ed473b',
  oscuro = '#291c4c',
  lila = '#b36bed';
const espuma = '#ebfff5',
  turquesa = '#43dce4',
  hoja = '#51f693',
  perla = '#fff2c1';

// Los destellos, las agujas del reloj y los trazos de magia se mandan a la
// tarjeta en una sola llamada. El grosor varía con el pulso de cada gesto.
export function trazos(radio = 6.4) {
  const pos = new T.Vector3(),
    giro = new T.Quaternion(),
    escala = new T.Vector3(),
    arriba = new T.Vector3(0, 1, 0);
  const matriz = new T.Matrix4(),
    color = new T.Color();
  const malla = new T.InstancedMesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial(), 128);
  malla.name = 'Los hechizos';
  malla.instanceMatrix.setUsage(T.DynamicDrawUsage);
  malla.setColorAt(0, color);
  malla.instanceColor.setUsage(T.DynamicDrawUsage);
  malla.boundingSphere = new T.Sphere(new T.Vector3(0, 2.45, 0), radio);
  function rayo(x, y, z, u, v, w, r, c) {
    if (r < 0.001) return;
    pos.set(x, y, z);
    const d = escala.set(u, v, w).length();
    if (d < 0.001) return;
    pos.addScaledVector(escala, 0.5);
    giro.setFromUnitVectors(arriba, escala.multiplyScalar(1 / d));
    matriz.compose(pos, giro, escala.set(r, d * 0.65, r));
    malla.setMatrixAt(malla.count, matriz);
    malla.setColorAt(malla.count++, color.set(c));
  }
  function chispa(x, y, z, r, c) {
    rayo(x, y - r, z, 0, 2 * r, 0, r * 0.53, c);
    rayo(x - 0.62 * r, y, z, 1.24 * r, 0, 0, r * 0.22, c);
  }
  function aro(x, y, z, r, alto, espesor, c, ang = 0, tramos = 22) {
    const paso = vuelta / tramos;
    let u = r * cos(ang),
      v = alto * sin(ang);
    for (let k = 1; k <= tramos; k++) {
      const a = ang + paso * k,
        p = r * cos(a),
        q = alto * sin(a);
      rayo(x + u, y + v, z, p - u, q - v, 0, espesor, c);
      u = p;
      v = q;
    }
  }
  function envia() {
    malla.visible = !!malla.count;
    if (malla.count) {
      malla.instanceMatrix.needsUpdate = true;
      malla.instanceColor.needsUpdate = true;
    }
  }
  return { malla, rayo, chispa, aro, envia };
}

// Grimorio abierto sobre el viento, con páginas verdes y herrajes de oro.
function grimorio() {
  const m = new Modelo(),
    verde = ['#0d824f', '#53f196'];
  m.cil(0.071, 0.071, 0.765, verde, { n: 8 });
  for (const l of [-1, 1])
    m.en({ ry: -l * 0.39 }, () => {
      m.caja(0.61, 0.774, 0.069, verde, { x: 0.305 * l, z: -0.052 });
      m.caja(0.56, 0.708, 0.07, '#b6ffc2', { x: l * 0.281, z: 0.013 });
      m.caja(0.54, 0.689, 0.02, ['#22bd6e', '#78ffa2'], { x: 0.276 * l, z: 0.055 });
      for (const j of [-1, 1]) {
        m.caja(0.116, 0.064, 0.083, oro, { x: 0.561 * l, y: j * 0.352, z: -0.052 });
        m.caja(0.47, 0.022, 0.017, perla, { x: l * 0.277, y: j * 0.305, z: 0.068 });
      }
      for (let j = 0; j < 5; j++) m.caja(0.29 + 0.079 * sin(3.5 * j + l), 0.021, 0.014, '#137556', { x: l * 0.266, y: 0.22 - j * 0.069, z: 0.069 });
      for (let j = 0; j < 3; j++)
        m.en({ x: 0.277 * l, y: -0.193, z: 0.075, rz: (j * vuelta) / 3 }, () => {
          m.esfera(0.043, perla, { y: 0.059, sy: 1.47, sz: 0.34, n: 6 });
        });
    });
  const g = new T.Mesh(m.geometria(0), new T.MeshBasicMaterial({ vertexColors: true }));
  g.name = 'El libro del viento';
  return g;
}

export function encantos(i, utileria, osos) {
  const grupo = new T.Group(),
    { malla, rayo, aro, chispa, envia } = trazos();
  grupo.name = 'Magia del mirador';
  grupo.add(malla);
  const busca = nombre => utileria.getObjectByName(nombre);
  const campana = i === 0 && busca('Yugo'),
    boca = new T.Vector3();
  const puntaCorta = i === 0 && busca('Punta corta').position;
  const guarda = i === 0 && busca('Guarda antigua').position;
  const puppy = i === 0 ? puppyConAsta() : null;
  if (puppy) grupo.add(puppy.grupo);
  const faroles = i === 1 && [busca('Farol izquierdo'), busca('Farol derecho')];
  const gotas = i === 2 && Array.from({ length: 6 }, (_, j) => busca('Gota ' + (j + 1)));
  const molino = i === 3 && busca('Aspas'),
    libro = i === 3 && grimorio();
  if (libro) grupo.add(libro);
  const barco = i === 4 && busca('Barco');
  const filo = i === 5 && busca('Filo').position;
  const punta = i === 5 && busca('Punta').position;
  const vientoMano = i === 5 && busca('Viento').position,
    palma = new T.Vector3();
  const delante = new T.Vector3(-0.32, 0.02, 0.36);
  const centro = i === 5 && busca('Encuentro').position;

  function rompe(t) {
    puppy.mueve(t);
    // El listón de la espada corta sigue el arco de la muñeca. En el
    // contragolpe vuelve por el otro lado y se recoge en la guarda.
    const brillo = pulso(t, 12.25, 12.74, 15.04, 15.51);
    if (brillo) {
      const regreso = paso(13.62, 14.04, t);
      const arco = Math.sin(PI * paso(12.86, 13.82, t)) - Math.sin(PI * paso(13.82, 14.83, t));
      const a = Math.atan2(puntaCorta.y - guarda.y, puntaCorta.x - guarda.x);
      const largo = Math.hypot(puntaCorta.x - guarda.x, puntaCorta.y - guarda.y);
      const z = puntaCorta.z + 0.13;
      chispa(puntaCorta.x, puntaCorta.y, z, 0.144 * brillo, perla);
      for (let j = 0; j < 13; j++) {
        const u = j / 13,
          v = 1 - u,
          ang = a - 0.64 * arco * u;
        const x = guarda.x + largo * cos(ang),
          y = guarda.y + largo * sin(ang);
        rayo(
          x,
          y,
          z + 0.12 * u,
          0.066 * arco * sin(ang),
          -0.066 * arco * cos(ang),
          0.01,
          brillo * v * 0.073 * Math.abs(arco),
          j % 4 === 3 ? oro : regreso > 0.5 ? rojo : oscuro
        );
      }
    }
    // La onda sale de la boca real de la campana al tocar el badajo.
    boca.set(0, -1.77, 0).applyQuaternion(campana.quaternion).add(campana.position);
    for (const golpe of [4.4, 10, 16.4]) {
      const u = tope((t - golpe) / 2),
        p = pulso(t - golpe, -1, -0.27, 1.15, 2);
      if (!p) continue;
      const r = 0.8 + 1.58 * (1 - (1 - u) ** 2);
      aro(boca.x, boca.y - 0.28 * u, 1.12, r, 0.42 * r, 0.047 * p, oscuro, u);
      for (let k = 0; k < 12; k++) {
        const a = (k * vuelta) / 12 + 0.14 * t;
        const x = boca.x + r * cos(a),
          y = boca.y - 0.28 * u + r * 0.42 * sin(a);
        const c = k % 3 ? rojo : oro;
        rayo(x, y, 1.17, 0.55 * p * cos(a), 0.38 * p * sin(a), 0.08, 0.06 * p, c);
        if (k % 2 === 0) chispa(x + 0.54 * p * cos(a), y + 0.38 * p * sin(a), 1.25, 0.152 * p, perla);
      }
    }
  }
  function umbral(t, segunda) {
    const juntos = pulso(t, 14.4, 16.7, 19.38, 21.72);
    for (let j = 0; j < 2; j++) {
      const { x, y, z } = faroles[j].position,
        luz = j ? pulso(t, 8, 9.74, 11.49, 12.95) : pulso(t, 1.9, 3.7, 5.5, 7.06);
      const p = luz + juntos;
      if (!p) continue;
      aro(x, y, z + 0.96, 0.82 * p, 1.06 * p, 0.087 * p, oscuro, t, segunda ? 12 : 18);
      aro(x, y, z + 0.99, 0.73 * p, 0.98 * p, 0.028 * p, lila, -t * 0.68, segunda ? 10 : 18);
      for (let k = 0; k < 6; k++) {
        const a = (k * PI) / 3 + t * (j ? 1 : -1);
        chispa(x + 0.9 * p * cos(a), y + 1.14 * p * sin(a), z + 0.97, p * 0.114, k % 2 ? lila : perla);
      }
    }
    if (juntos) {
      // El arco se cierra por debajo de las caras y deja abiertas las dos luces.
      for (let k = 0; k < 15; k++) {
        const a = (k / 15 + 0.31 * t) % 1;
        rayo(
          5 * a - 2.5,
          0.65 + 1.22 * (2 * a - 1) ** 2,
          1.26,
          0.37,
          (a - 0.5) * 0.55,
          0.0,
          juntos * 0.069 * pulso(a, 0, 0.1, 0.9, 1),
          k % 3 ? oscuro : lila
        );
      }
    }
  }
  function tiempo(t, segunda) {
    if (segunda) return;
    const p = pulso(t, 3.69, 4.7, 8.6, 9.56) + pulso(t, 14.18, 15.2, 18.1, 19.45);
    if (!p) return;
    // La aguja se detiene exactamente durante las dos pausas de la fuente.
    const a = 1.92 * (paso(3.69, 4.7, t) + paso(8.6, 9.56, t) - paso(14.18, 15.2, t) - paso(18.1, 19.45, t));
    const x = 0,
      y = 1.29,
      z = 2.83;
    aro(x, y, z - 0.025, 1.87, 0.81, 0.087 * p, oscuro, 0, 36);
    aro(x, y, z + 0.06, 1.87, 0.81, 0.045 * p, oro, 0, 36);
    for (let j = 0; j < 12; j++) {
      const q = (j * PI) / 6,
        c = j % 3 ? oro : espuma;
      rayo(1.8 * sin(q), y + 0.79 * cos(q), z, 0.24 * sin(q), 0.15 * cos(q), 0, (j % 3 ? 0.04 : 0.071) * p, c);
    }
    for (const [j, ang] of [a, a * 0.24].entries()) {
      const dx = (j ? 0.73 : 1.57) * sin(ang),
        dy = (j ? 0.34 : 0.69) * cos(ang);
      rayo(0, y, z + 0.07, dx, dy, 0, 0.095 * p, oscuro);
      rayo(0, y, z + 0.16, dx, dy, 0, 0.054 * p, j ? oro : lila);
    }
    for (const gota of gotas) {
      const { x, y, z } = gota.position;
      chispa(x + 0.185, y + 0.12, z + 0.03, 0.103 * p, perla);
    }
  }
  function viento(t, segunda) {
    const p = pulso(t, 1.65, 3.9, 20.2, 22.76),
      fase = t * 0.83;
    libro.visible = p > 0.001;
    if (!libro.visible) return;
    libro.position.set(-0.35 + 0.21 * sin(fase), 3.96 + 0.18 * cos(fase), 0.83);
    libro.scale.setScalar(p);
    libro.rotation.set(-0.33, -0.43 + 0.17 * sin(fase), 0.11 * sin(t * 1.56));
    const { x, y, z } = molino.position;
    // En el regreso, el remolino se frena y se invierte con las aspas.
    const giro = 3.23 * (segunda ? Math.hypot(t - 6.1, 0.29) - Math.hypot(6.1, 0.29) : -t);
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 20; j++) {
        const u = j / 19,
          a = (k * vuelta) / 3 + giro + u * 3.17;
        const r = 0.82 + 0.42 * u;
        const dx = cos(a) * r,
          dy = sin(a) * r;
        rayo(
          x + dx,
          y + 0.26 + dy,
          z + 1.67 + 0.38 * sin(a),
          -0.22 * dy,
          0.22 * dx,
          0.09 * cos(a),
          p * (0.019 + 0.036 * u),
          k === 0 ? hoja : k === 1 ? espuma : turquesa
        );
        if (j === 19) chispa(x + dx, y + 0.26 + dy, z + 1.66 + 0.38 * sin(a), 0.126 * p, perla);
      }
    }
  }
  function agua(t) {
    const p = pulso(t, 2.78, 5.19, 10.86, 12.36) + pulso(t, 12.76, 14.3, 20.36, 22.67);
    if (!p) return;
    const { x, y, z } = barco.position;
    // Cada perla sigue la parábola, por encima de la vela de papel.
    for (let j = 0; j < 11; j++) {
      const f = (j / 11 + t * 0.27) % 1,
        a = PI * f;
      const u = -1.6 * cos(a),
        v = 0.91 + 1.84 * sin(a),
        w = 1.39 - 0.68 * cos(a);
      const k = p * pulso(f, 0, 0.08, 0.92, 1);
      chispa(u, v + 0.23, w, 0.096 * k * (0.65 + sin(a)), j % 3 ? espuma : turquesa);
      rayo(u, v + 0.22, w, 0.16 * sin(a), 0.16 * cos(a), 0.06 * sin(a), 0.035 * k, turquesa);
    }
    for (const l of [-1, 1])
      for (let j = 0; j < 9; j++) {
        const u = j / 8;
        rayo(x * 0.8 + l * (0.19 + 0.4 * u), y + 0.046 + 0.12 * u, z + 0.22, 0.1 * l, 0.065 * cos(t * 4 + u * 3), 0.02, 0.052 * p * (1 - u), espuma);
      }
  }
  // Una ráfaga recorre una curva entre dos anclajes de la escena. La
  // cola llega después, incluso al saltar a un instante concreto del duelo.
  function rafaga(u, a, b, alto, verde) {
    if (u <= 0 || u >= 1.33) return;
    const c = verde ? hoja : rojo;
    for (let j = 0; j < 15; j++) {
      const v = j / 15,
        s = u - 0.33 * v;
      if (s < 0 || s > 1) continue;
      const w = 1 - v,
        h = PI * s,
        ang = v * 5.25 + u * 4;
      const x = a.x + (b.x - a.x) * s,
        y = a.y + (b.y - a.y) * s + alto * sin(h);
      const z = a.z + (b.z - a.z) * s + 0.16 + 0.36 * sin(h);
      // La cinta clara y el nervio de color giran en torno al mismo eje.
      const p = (b.x - a.x) * 0.032,
        q = (b.y - a.y + alto * PI * cos(h)) * 0.032,
        r = (b.z - a.z + 0.36 * PI * cos(h)) * 0.032;
      rayo(x, y, z, p, q, r, 0.097 * w, verde ? turquesa : oscuro);
      rayo(x, y + 0.13 * w * cos(ang), z + 0.13 * w * sin(ang), p, q, r, 0.064 * w, c);
      if (!j) chispa(x, y, z + 0.1, 0.168, verde ? espuma : oro);
    }
  }
  function choque(u, p, r, c) {
    if (u < 0 || u >= 1) return;
    const t = 1 - (1 - u) ** 3,
      s = 1 - u,
      h = p.z + 0.31;
    chispa(p.x, p.y, h, r * 0.36 * s, perla);
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6 + 0.36 * t,
        v = cos(a),
        w = sin(a),
        l = r * t * (j % 2 ? 0.73 : 1);
      rayo(p.x + l * v, p.y + l * w, h + 0.29 * t * sin(3 * a), 0.43 * s * v, 0.43 * s * w, 0.22 * s, 0.096 * s, j % 2 ? c : oro);
      if (j % 3 === 0) chispa(p.x + l * v, p.y + l * w, h + 0.3, 0.128 * s, espuma);
    }
  }
  const desvio = new T.Vector3(0.52, 5.14, 1.78);
  // La primera ráfaga recoge el aire bajo las botas. La segunda se
  // abre sobre la tarima al aterrizar, aunque se salte al instante exacto.
  function remolino(t) {
    const k = pulso(t, 12.12, 12.67, 13.38, 14.07);
    if (!k || !osos) return;
    const { x, y, z } = osos[1].obj.position;
    const cae = paso(13.03, 13.93, t);
    for (let j = 0; j < 2; j++) {
      const r = 0.86 + 0.36 * j + 0.42 * cae,
        c = j ? espuma : hoja;
      for (let l = 0; l < 14; l++) {
        const u = l / 14,
          a = 5.6 * t - 3.8 * u + j * PI;
        const h = 0.09 + 0.19 * k * u + 0.32 * y * (1 - u) - 0.034 * cae;
        rayo(x + r * cos(a), h, z + r * sin(a), 0.26 * r * sin(a), 0.012, -0.26 * r * cos(a), (0.012 + 0.056 * (1 - u)) * k, c);
        if (l === 0) chispa(x + r * cos(a), h + 0.08, z + r * sin(a), 0.087 * k, oro);
      }
    }
  }
  function duelo(t) {
    palma.copy(vientoMano).add(delante);
    // Primera parada, respuesta y choque final. El viento dobla hacia
    // arriba al encontrar el filo, lejos de los ojos de los dos amigos.
    const verde = pulso(t, 3.6, 5.3, 5.55, 5.97) + pulso(t, 11.8, 12.72, 13, 14) + pulso(t, 16.55, 17.96, 18.25, 18.65);
    const carga = pulso(t, 9.36, 10.71, 11.2, 11.67) + pulso(t, 16.62, 17.85, 18.25, 18.69);
    if (verde) {
      const { x, y, z } = palma;
      aro(x, y, z + 0.28, 0.32 * verde, 0.4 * verde, 0.043 * verde, hoja, t * 2, 16);
      chispa(x, y, z + 0.35, 0.226 * verde, espuma);
    }
    if (carga) {
      const { x, y, z } = punta;
      rayo(filo.x, filo.y, filo.z + 0.14, x - filo.x, y - filo.y, z - filo.z, 0.059 * carga, rojo);
      chispa(x, y, z + 0.18, 0.192 * carga, oro);
    }
    rafaga((t - 5.5) / 1.6, palma, filo, 0.44, true);
    choque((t - 7.1) / 0.79, filo, 0.59, hoja);
    rafaga((t - 7.1) / 1.33, filo, desvio, 0.52, true);
    rafaga((t - 11.2) / 1.7, punta, palma, -0.51, false);
    remolino(t);
    choque((t - 12.9) / 0.93, palma, 0.62, hoja);
    const u = (t - 18.2) / 1.02;
    rafaga(u, punta, centro, 0.31, false);
    rafaga(u, palma, centro, -0.29, true);
    const v = (t - 19.22) / 1.68;
    choque(v, centro, 1.31, rojo);
    if (v >= 0 && v < 1) {
      const r = 1.47 * (1 - (1 - v) ** 3),
        s = 1 - v;
      aro(centro.x, centro.y, centro.z + 0.69, r, r * 0.84, 0.081 * s, hoja, v * 2, 24);
      aro(centro.x, centro.y, centro.z + 0.63, r * 1.05, r * 0.88, 0.047 * s, oscuro, v * 2, 24);
    }
  }
  const representa = [rompe, umbral, tiempo, viento, agua, duelo][i];
  let regreso;
  function mueve(t, segunda = false) {
    malla.count = 0;
    representa(t, segunda);
    if (segunda && i < 5) {
      regreso ??= segundoPase(malla, rayo, aro, chispa, boca, libro)[i];
      regreso(t);
    }
    envia();
  }
  return { grupo, mueve, puppy };
}

// Las figuras de las segundas funciones usan la misma geometría facetada
// y el mismo material de los hechizos. Solo se prepara el pase solicitado.
function segundoPase(malla, rayo, aro, chispa, boca, libro) {
  const pos = new T.Vector3(),
    escala = new T.Vector3(),
    q = new T.Quaternion();
  const matriz = new T.Matrix4(),
    angulo = new T.Euler(),
    color = new T.Color();
  const luna = '#fff0b7',
    tinta = '#161530',
    malva = '#53487e',
    coral = '#ff8261';
  const mezcla = (a, b, k) => a + (b - a) * k;
  function gema(x, y, z, rx, ry, rz, c, giro = 0, aleteo = 0) {
    if (Math.min(rx, ry, rz) < 0.001) return;
    matriz.compose(pos.set(x, y, z), q.setFromEuler(angulo.set(0, aleteo, giro, 'ZYX')), escala.set(rx, ry, rz));
    malla.setMatrixAt(malla.count, matriz);
    malla.setColorAt(malla.count++, color.set(c));
  }

  // Cada estrella nace en la boca de la campana y ocupa un dedo de la
  // huella. Las tres quedan en arco antes de que Asta y Puppy se saluden.
  function huella(t) {
    const abre = pulso(t, 18.23, 19.86, 21.86, 23.49),
      z = 1.31;
    for (const [j, golpe] of [4.4, 10, 16.4].entries()) {
      const u = paso(golpe, golpe + 2.41, t),
        k = pulso(t, golpe, golpe + 0.32, 21.86, 23.49);
      if (!k) continue;
      const l = j - 1,
        x = mezcla(boca.x, -2.47 + 0.76 * l, paso(0.12, 1, u));
      const y = mezcla(boca.y, 5.27 + 0.31 * (1 - l * l), u) + 1.28 * sin(PI * u);
      const r = k * (0.188 + 0.116 * abre + 0.023 * cos(t * 3 + j));
      gema(x, y, z, 0.87 * r, 1.21 * r, 0.61 * r, oro, -0.36 * l);
      chispa(x, y, z + 0.19, r * 0.82, perla);
      if (abre) aro(x, y, z, 0.307, 0.396, abre * 0.046, luna, t * 0.24, 10);
    }
    if (!abre) return;
    const x = -2.47,
      y = 4.58;
    for (const l of [-1, 1]) {
      gema(x + 0.24 * l, y, z, 0.38 * abre, 0.295 * abre, 0.16 * abre, oro, -0.34 * l);
      rayo(x + 0.43 * l, y + 0.08, z, 0.31 * l, 0.62, 0, 0.027 * abre, luna);
    }
    gema(x, y + 0.126, z, 0.42 * abre, 0.43 * abre, 0.215 * abre, oro);
    rayo(x, y + 0.24, z, 0, 0.56, 0, 0.027 * abre, luna);
    chispa(x, y + 0.09, z + 0.222, 0.24 * abre, perla);
  }

  // El gato se apoya en el camino que une los dos faroles. Al sentarse
  // recoge las patas de atrás, alza los ojos y contesta al capitán.
  function gato(t) {
    const k = pulso(t, 13.98, 14.79, 20.3, 21.29);
    if (!k) return;
    const mira = pulso(t, 16.48, 17.23, 18.61, 19.39),
      corre = 1 - mira;
    const x = -2.31 + 3.44 * paso(14.13, 16.84, t) + 1.25 * paso(18.9, 21.22, t);
    const y = 0.66 + 1.22 * (x / 2.5) ** 2 + 0.072 * corre * (1 + cos(12 * t)),
      z = 1.87;
    const cara = 0.27 - 0.29 * mira,
      alto = 0.734 + 0.16 * mira;
    // Cada parte se forma desde la misma base al entrar y al partir.
    const trazo = (a, b, c, d, g, color = tinta, f = 0) => rayo(x + k * a, y + k * b, z + k * f, k * (c - a), k * (d - b), 0, k * g, color);
    const pelo = (a, b, c, r, s, h, color, giro) => gema(x + a * k, y + b * k, z + c * k, k * r, k * s, k * h, color, giro);
    // Cola curvada, con la punta clara.
    let a = -0.28,
      b = 0.34;
    for (let j = 1; j <= 6; j++) {
      const u = j / 6,
        p = -0.28 - 0.56 * sin(u * 2.14),
        v = 0.34 + 0.63 * u + 0.137 * sin(u * 4 + t * 4.1) * u;
      trazo(a, b, p, v, 0.095 - 0.027 * u);
      a = p;
      b = v;
    }
    pelo(a, b, 0, 0.069, 0.108, 0.069, lila, 0.31);
    for (const lado of [-1, 1])
      for (const par of [-1, 1]) {
        const u = t * 12 + par * 1.5 + lado * 1.56,
          dx = 0.195 * par;
        const p = dx + 0.149 * corre * sin(u),
          v = 0.049 + 0.105 * corre * Math.max(0, cos(u));
        trazo(dx, 0.35, p, v, 0.087);
        pelo(p, v, 0.067 * lado, 0.126, 0.058, 0.073, lado < 0 ? malva : tinta);
      }
    pelo(-0.08, 0.362, 0, 0.53, 0.321, 0.258, tinta, 0.24 * mira);
    pelo(0.114, 0.506, 0, 0.267, 0.364, 0.237, tinta, -0.32 * corre);
    pelo(cara * 0.47, 0.408, 0.197, 0.165, 0.192, 0.096, malva);
    pelo(cara, alto, 0, 0.428, 0.334, 0.31, tinta);
    pelo(cara, alto, 0, 0.391, 0.341, 0.301, tinta, PI / 4);
    trazo(cara * 0.65 - 0.196, alto - 0.29, cara * 0.65 + 0.193, alto - 0.298, 0.049, lila, 0.24);
    pelo(cara * 0.65, alto - 0.351, 0.283, 0.061, 0.083, 0.047, oro);
    const parpado = 1 - 0.87 * pulso(t, 17.92, 18.04, 18.07, 18.2);
    for (const l of [-1, 1]) {
      pelo(cara + l * 0.208, alto + 0.216, 0, 0.136, 0.223, 0.132, tinta, -l * 0.28);
      pelo(cara + l * 0.222, alto + 0.244, 0.094, 0.068, 0.117, 0.051, lila, -l * 0.28);
      const xx = cara + 0.086 * corre + l * 0.127 - 0.044 * mira,
        yy = alto + 0.012 + 0.072 * mira;
      pelo(xx, yy, 0.254, 0.075, 0.092 * parpado, 0.042, luna);
      pelo(xx - 0.017 * mira, yy + 0.013 * mira, 0.294, 0.027, 0.057 * parpado, 0.018, tinta);
      for (const h of [-1, 1]) trazo(cara + 0.142 * l, alto - 0.064, cara + 0.378 * l, alto - 0.064 + 0.041 * h, 0.012, luna, 0.211);
    }
    pelo(cara + 0.068 * corre - 0.034 * mira, alto - 0.064 + 0.049 * mira, 0.32, 0.052, 0.037, 0.033, coral);
  }

  // Dos cazoletas de vidrio y un cuello común. Los granos siguen su
  // curso local al invertir el reloj y por eso ascienden en la segunda
  // tanda. El ángulo y las posiciones dependen solo del segundo de la obra.
  function arena(t) {
    const k = pulso(t, 3.21, 4.49, 19.79, 21.43);
    if (!k) return;
    const vuelta = paso(9.35, 12.07, t),
      a = PI * vuelta,
      C = cos(a),
      S = sin(a),
      y = 1.22,
      z = 2.88;
    const barra = (u, v, du, dv, r, c, d = 0) => rayo(C * u - S * v, y + S * u + C * v, z + d, C * du - S * dv, S * du + C * dv, 0, r * k, c);
    const grano = (u, v, rx, ry, c) => gema(C * u - S * v, y + S * u + C * v, z + 0.082, rx * k, ry * k, 0.089 * k, c, a);
    for (const l of [-1, 1]) {
      barra(-0.68, 0.779 * l, 1.36, 0, 0.094, oscuro);
      barra(-0.63, 0.763 * l, 1.26, 0, 0.061, oro, 0.068);
      barra(0.657 * l, -0.685, 0, 1.37, 0.077, oscuro);
      barra(0.657 * l, -0.685, 0, 1.37, 0.05, oro, 0.064);
      for (const h of [-1, 1]) {
        grano(0.66 * l, 0.753 * h, 0.098, 0.088, luna);
        barra(0.086 * h, 0.028 * l, 0.339 * h, 0.347 * l, 0.051, espuma);
        barra(0.425 * h, 0.375 * l, 0.105 * h, 0.292 * l, 0.054, turquesa);
      }
    }
    const avance = 0.19 * paso(3.3, 4.6, t) + 0.11 * paso(8.6, 9.37, t) + 0.7 * paso(12, 19.71, t);
    for (const l of [-1, 1]) {
      const lleno = l > 0 ? 1 - avance : avance;
      grano(0, l * (0.652 - 0.138 * lleno), 0.47 * Math.sqrt(lleno), 0.172 * lleno, oro);
      grano(0, l * (0.648 - 0.191 * lleno), 0.29 * Math.sqrt(lleno), 0.184 * lleno, luna);
    }
    for (let j = 0; j < 11; j++) {
      const u = (j / 11 + 3 * avance) % 1,
        v = 0.59 - 1.18 * u;
      const r = 0.058 * pulso(u, 0, 0.11, 0.89, 1);
      grano(v * 0.26 * cos(29 * u + j), v, r, 0.87 * r, j % 2 ? luna : oro);
    }
  }

  // Cada ala gira sobre el cuerpo y tiene un lóbulo delantero y otro
  // trasero. La pareja se pliega en profundidad al batir.
  function mariposas(t) {
    const { x, y, z } = libro.position;
    // Comparten deriva, pero al abrir las alas cada una ocupa una banda.
    const centro = mezcla(x, 0.43 + 0.45 * sin(t * 0.94), pulso(t, 5.94, 8.69, 17.99, 20.31));
    for (let i = 0; i < 3; i++) {
      const l = i - 1,
        salida = 5.11 + i * 0.66,
        vuelta = 18.01 + i * 0.56;
      const k = pulso(t, salida, salida + 0.79, vuelta + 1.03, vuelta + 2.26);
      if (!k) continue;
      const sale = pulso(t, salida, salida + 2.26, vuelta, vuelta + 2.26),
        h = 1.96 * t + i * 1.48;
      const a = centro + l * (0.33 + 0.88 * k) + 0.12 * sin(h) * sale;
      // Al desplegarse, las puntas inferiores libran el canto del libro.
      const b = mezcla(y + 0.569 + 0.202 * k, 5.21 + 0.26 * cos(h) + 0.3 * (1 - l * l), sale);
      const d = z + 0.381 + 0.24 * sale * sin(h),
        color = i === 0 ? hoja : i === 1 ? oro : coral;
      const pliega = 0.63 + 0.55 * cos(t * 9 + i * 2.34);
      gema(a, b, d, 0.051 * k, 0.214 * k, 0.066 * k, tinta);
      gema(a, b + 0.156 * k, d, 0.078 * k, 0.08 * k, 0.075 * k, tinta);
      for (const lado of [-1, 1]) {
        const dx = lado * k * cos(pliega),
          dz = k * sin(pliega);
        gema(a + 0.229 * dx, b + 0.117 * k, d + 0.229 * dz, 0.245 * k, 0.232 * k, 0.055 * k, color, -0.46 * lado, -lado * pliega);
        gema(a + 0.156 * dx, b - 0.113 * k, d + 0.156 * dz, 0.18 * k, 0.17 * k, 0.048 * k, i === 1 ? coral : lila, 0.38 * lado, -lado * pliega);
        gema(a + 0.285 * dx, b + 0.189 * k, d + 0.285 * dz + 0.053, 0.054 * k, 0.076 * k, 0.031 * k, perla);
        rayo(a, b + 0.173 * k, d, 0.098 * lado * k, 0.147 * k, 0.043 * k, 0.014 * k, tinta);
      }
    }
  }

  function peces(t) {
    // Dos saltos completos. El tercero conserva su silueta al pasar del
    // agua al cielo. El lomo sigue la tangente del arco de cada salto.
    for (const [j, desde] of [5.24, 9.23, 14.86].entries()) {
      const menor = j === 2,
        u = tope((t - desde) / (menor ? 4.08 : j ? 3.12 : 3.02));
      const k = pulso(u, 0, 0.106, menor ? 0.55 : 0.91, menor ? 0.784 : 1) * (1 - 0.124 * j);
      if (!k) continue;
      const l = j === 1 ? -1 : 1,
        h = menor ? 3.45 : 2.67;
      const x = l * 1.44 * (2 * u - 1),
        y = 0.81 + 4 * h * u * (1 - u),
        z = 1.99 + 0.81 * sin(PI * u);
      const a = l * Math.atan2(4 * h * (1 - 2 * u), 2.88),
        C = cos(a),
        S = sin(a);
      const color = j === 0 ? coral : j === 1 ? turquesa : oro;
      const pieza = (p, q, dx, dy, alto, r, c, g = 0) => {
        gema(x + k * (l * p * C - q * S), y + k * (q * C + l * p * S), z + k * alto, k * dx, k * dy, k * r, c, a + g * l);
      };
      pieza(0, 0, 0.44, 0.226, 0, 0.176, color);
      pieza(-0.083, 0.13, 0.15, 0.155, 0, 0.072, color, 0.56);
      pieza(-0.064, -0.126, 0.126, 0.132, 0.039, 0.077, luna, -0.54);
      const bate = 0.38 * sin(16 * t);
      for (const lado of [-1, 1]) pieza(-0.442, 0.081 * lado, 0.151, 0.114, 0.084 * bate, 0.041, color, -lado * 0.65 + bate);
      pieza(0.217, 0.044, 0.078, 0.078, 0.11, 0.046, perla);
      pieza(0.235, 0.045, 0.04, 0.041, 0.154, 0.024, tinta);
    }
    const k = pulso(t, 16.93, 18.42, 21.02, 23.11);
    if (!k) return;
    const a = paso(16.93, 19.11, t),
      x = 0.22 + 0.46 * a,
      y = 4.21 + 1.01 * a,
      z = 2.81 - 0.8 * a;
    const nudos = [
      [0.88, 0.12],
      [0.12, 0.566],
      [-0.53, 0],
      [-0.96, 0.42],
      [-0.96, -0.39],
      [-0.53, 0],
      [0.173, -0.342],
    ];
    nudos.forEach(([u, v], j) => {
      const [p, q] = nudos[(j + 1) % nudos.length];
      rayo(x + u * k, y + v * k, z, (p - u) * k, (q - v) * k, 0, 0.031 * k, oro);
      if (j !== 5) chispa(x + u * k, y + v * k, z + 0.05, 0.171 * k, j % 2 ? oro : perla);
    });
    gema(x + 0.388 * k, y + 0.147 * k, z + 0.072, 0.078 * k, 0.084 * k, 0.045 * k, luna);
  }

  return [huella, gato, arena, mariposas, peces];
}
