// Sierra e isla de la otra orilla. Se triangula el relieve, incluidas las
// dos márgenes de los arroyos. Las plantas se apoyan en esas mismas caras.
import * as T from 'three';
import Delaunator from 'delaunator';
import { pisoDe } from './piso-del-triangulo.js';
import { paso, semilla, tope } from './util.js';

export function macizo(m, { ancho, fondo, pasoMalla, cota, pinta, borde = [], base = -91 }) {
  const az = semilla(806),
    puntos = [...borde];
  for (let z = -fondo; z <= fondo; z += pasoMalla) {
    for (let x = -ancho; x <= ancho; x += pasoMalla) {
      const a = x + (az() - 0.5) * pasoMalla * 0.76,
        b = z + (az() - 0.5) * pasoMalla * 0.76;
      if ((a / ancho) ** 2 + (b / fondo) ** 2 < 0.99) puntos.push([a, b]);
    }
  }
  // La falda de cada orilla llega hasta una misma base cerrada.
  const n = 96,
    orilla = puntos.length;
  for (let j = 0; j < n; j++) puntos.push([ancho * Math.cos((j * 2 * Math.PI) / n), fondo * Math.sin((j * 2 * Math.PI) / n)]);
  const indices = Delaunator.from(puntos).triangles;
  const suelo = new T.BufferGeometry(),
    pos = new Float32Array(puntos.length * 3);
  const cuenca = new Float32Array(puntos.length),
    vecinos = new Uint16Array(puntos.length);
  puntos.forEach(([x, z], i) => pos.set([x, i < orilla ? Math.max(base + 5, cota(x, z)) : base, z], 3 * i));
  for (let j = 0; j < indices.length; j += 3) {
    for (let l = 0; l < 3; l++) {
      const i = indices[j + l],
        k = indices[j + ((l + 1) % 3)];
      const dx = pos[3 * i] - pos[3 * k],
        dz = pos[3 * i + 2] - pos[3 * k + 2],
        dy = pos[3 * k + 1] - pos[3 * i + 1];
      cuenca[i] += dy / Math.max(Math.hypot(dx, dy, dz), 0.001);
      vecinos[i]++;
    }
  }
  suelo.setAttribute('position', new T.BufferAttribute(pos, 3));
  suelo.setIndex(new T.BufferAttribute(indices, 1));
  suelo.computeVertexNormals();
  const cols = new Float32Array(pos.length),
    color = new T.Color(),
    normales = suelo.attributes.normal;
  puntos.forEach(([x, z], i) => {
    const y = pos[i * 3 + 1],
      pendiente = normales.getY(i);
    pinta(color, x, y, z, pendiente);
    // Menos luz en cada hondonada y bajo la cornisa, más en los filos.
    const sombra = tope(cuenca[i] / Math.max(1, vecinos[i]), -0.2, 0.44);
    color.multiplyScalar((1 - 0.73 * sombra) * (0.72 + 0.28 * paso(-85, -45, y)) * (0.94 + 0.09 * az())).toArray(cols, 3 * i);
  });
  suelo.setAttribute('color', new T.BufferAttribute(cols, 3));
  const plano = suelo.toNonIndexed();
  plano.computeVertexNormals();
  const caras = plano.attributes.normal;
  for (let j = 0; j < indices.length; j++) {
    const i = indices[j],
      k = 0.34 + 0.48 * paso(0.54, 0.93, normales.getY(i));
    for (let h = 0; h < 3; h++) caras.array[3 * j + h] = (1 - k) * caras.array[3 * j + h] + k * normales.array[i * 3 + h];
  }
  m.pon(plano, plano.attributes.color.array);
  const piso = pisoDe(suelo, pasoMalla);
  const tapa = new T.CircleGeometry(1, n).rotateX(Math.PI / 2);
  m.pon(tapa, '#193e52', { y: base, sx: ancho, sz: fondo });
  return piso;
}
