// Primer plano del prado. Todas las plantas nacen en un triángulo real
// del terreno. El suelo, el hilo y la vegetación comparten la misma curva.
import * as T from 'three';
import { siembra } from './borde-del-prado.js';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

export const curvaDelPrado = x => 125.9 + 1.85 * Math.cos(x * 0.22) + 2.35 * Math.sin(x * 0.094);

// Sombra de contacto en el suelo real, sin otro plano que pueda parpadear
// al mirarlo de lado. Un único canal de 56 KiB para todo el jardín.
function sombra() {
  const w = 448,
    h = 128,
    p = new Uint8Array(w * h);
  function marca(x, z, radio = 1, fuerza = 0.72) {
    const a = 4 * (x + 56) - 0.5,
      b = 4 * (z - 112) - 0.5,
      r = 4 * radio;
    for (let v = Math.max(0, Math.floor(b - r)); v <= Math.min(h - 1, b + r); v++) {
      for (let u = Math.max(0, Math.floor(a - r)); u <= Math.min(w - 1, a + r); u++) {
        const d = 1 - ((u - a) ** 2 + (v - b) ** 2) / (r * r);
        if (d <= 0) continue;
        const i = v * w + u;
        p[i] += (255 - p[i]) * d * d * fuerza;
      }
    }
  }
  const mapa = new T.DataTexture(p, w, h, T.RedFormat);
  mapa.magFilter = mapa.minFilter = T.LinearFilter;
  mapa.needsUpdate = true;
  return { mapa, marca };
}

// La punta se dobla hacia fuera en las hojas y se ahueca en los pétalos.
// Se modelan una vez por jardín y luego se orientan alrededor de cada tallo.
function lamina(petalo) {
  const g = new T.IcosahedronGeometry(1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    if (petalo) p.setXYZ(i, x * (1 + 0.55 * z), 0.65 * y + 0.91 * x * x + 0.41 * z * z, z);
    else p.setXYZ(i, x * (1 - 0.45 * y), y, z * 0.55 + 0.72 * y * y);
  }
  g.computeVertexNormals();
  return g;
}

export function bordeDelPrado(piso, raices) {
  const m = new Modelo(),
    az = semilla(794);
  const gema = new T.OctahedronGeometry(1),
    roca = new T.IcosahedronGeometry(1, m.detalle < 1 ? 0 : 1);
  const grano = new T.IcosahedronGeometry(1),
    petalo = lamina(true),
    hoja = lamina(false);
  const mancha = raices ? sombra() : null;
  const marca = (...valores) => mancha?.marca(...valores);
  // Hay dos pasos libres. Por el primero sale la cría en vertical. El
  // segundo deja a la vista el pie de las tablillas, aun desde la orilla.
  const libre = (x, z) => z > 121.3 && (z > 130 || x < -36 || x > -12) && (x < 20 || x > 39 || z > 135) && z < 141;
  function planta(x, z, f, efecto = 0, r = 0.61, giro) {
    if (!libre(x, z)) return;
    const y = piso(x, z);
    marca(x, z, r, efecto < 0 ? 0.53 : 0.86);
    m.hueso = efecto < 0 ? 10 + y : efecto;
    m.en({ x, y, z, ry: giro ?? az() * 6.28 }, f);
    m.hueso = 0;
  }
  const verde = ['#1e512c', '#9dc449'];
  function mata(x, z, h, color, espiga = false) {
    planta(
      x,
      z,
      () => {
        m.en({ s: h }, () => {
          m.cil(0.032, 0.018, 1.1, verde, { y: 0.45, n: 5, abierto: true });
          for (let i = 0; i < 3; i++)
            m.en({ ry: i * 2.26 }, () => {
              m.pon(hoja, verde, { sx: 0.135, sy: 0.35, sz: 0.059, y: 0.224 + i * 0.053, z: 0.143, rx: 0.61 + i * 0.09 });
            });
          if (espiga) {
            for (let i = 0; i < 7; i++)
              m.en({ ry: i * 2.41 }, () => {
                m.pon(grano, color, { z: 0.101 - i * 0.014, y: 0.616 + i * 0.084, s: 0.141 - i * 0.009, sy: 0.155, rx: 0.59 });
              });
          } else {
            for (let k = 0; k < 5; k++)
              m.en({ ry: k * 1.2566 }, () => {
                m.pon(petalo, color, { y: 1, z: 0.154, sx: 0.159, sy: 0.056, sz: 0.209, rx: -0.18 - 0.1 * (k % 2) });
              });
            m.pon(grano, ['#ae4e14', '#ffdb5e'], { y: 1.045, s: 0.135, sy: 0.097 });
          }
        });
      },
      -1,
      Math.max(0.48, 0.65 * h)
    );
  }
  function piedra(x, z, s, c) {
    planta(x, z, () => m.pon(roca, c, { sx: s, sy: s * 0.65, sz: s * 0.79, y: -s * 0.06, rx: az() * 0.52 }), 0, s * 1.53);
  }
  const nombre = siembra({ m, az, piso, libre, curva: curvaDelPrado, mata, piedra, planta, gema, roca, grano, hoja, marca });
  const g = m.geometria(0);
  g.setAttribute('raiz', g.getAttribute('hueso'));
  g.deleteAttribute('hueso');
  if (raices) {
    raices.value = mancha.mapa;
    g.addEventListener('dispose', () => mancha.mapa.dispose());
  }
  const pieza = new T.Mesh(
    g,
    mate(
      {},
      {
        cabezaV: 'attribute float raiz; varying float vEncanto;',
        vertice: `vEncanto = raiz > 5. ? 0. : raiz;
      if (raiz > 5.) {
        float h = max(0.,transformed.y - (raiz-10.));
        transformed.x += .066*h*h*sin(uTiempo*1.28+transformed.z*.37+transformed.x*.67);
      }`,
        cabeza: 'varying float vEncanto;',
        brillo: `if (vEncanto > .1) {
      float paso = .5+.5*sin(vMundo.x*.41 - uTiempo*1.36);
      outgoingLight += diffuseColor.rgb*min(vEncanto,1.)*(.12 + .58*uNoche)*(.6+.7*paso*paso);
      if(vEncanto>1.5) {
        float brillo=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight+=vec3(.35,.48,.52)*brillo*(.27+.73*paso);
      }
    }`,
      }
    )
  );
  pieza.name = nombre;
  pieza.receiveShadow = true;
  g.computeBoundingSphere();
  g.boundingSphere.radius += 0.3;
  return pieza;
}
