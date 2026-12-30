// Primer plano del prado. Todas las plantas nacen en un triángulo real
// del terreno. El suelo, el hilo y la vegetación comparten la misma curva.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { siembra } from './borde-del-prado.js';
import { mate } from './materiales.js';
import { SE_QUEDA } from './pasto-bajo.js';
import { Modelo, semilla } from './util.js';

// (792) El letrero de la tele se planta en medio del jardín. Mientras está
// fuera, las plantas de su tramo se guardan bajo el pasto; al irse, vuelven.
/** Cuánto baja una planta guardada: más de lo que mide la más alta. */
export const HONDO = 3.4;
/** Cuánto se guardan, de 0 a 1: el tramo de la izquierda y el de la derecha. */
export const guarda = { value: new T.Vector2() };
/** Dónde empieza el primer tramo, dónde sigue el otro y dónde acaba. */
export const tramos = { value: new T.Vector3() };
export const GUARDA = `uniform vec2 uGuarda; uniform vec3 uTramos;
  float guardado(float x) { return x < uTramos.x || x > uTramos.z ? 0. : x < uTramos.y ? uGuarda.x : uGuarda.y; }`;

// Un tramo se corta en un claro entre dos matas, el más cercano a donde
// conviene: así ninguna queda partida, mitad fuera y mitad guardada. Cada
// uno dice hacia qué lados se puede correr; los de las puntas, hacia fuera.
function cortes(g, ideales) {
  const p = g.attributes.position,
    ix = g.index.array,
    raiz = g.attributes.raiz,
    hay = new Int32Array(1202);
  const casilla = (x) => Math.min(1200, Math.max(0, Math.floor((x + 60) * 10)));
  for (let i = 0; i < ix.length; i += 3) {
    if (raiz.getX(ix[i]) > SE_QUEDA) continue; // lo bajito no se guarda: no cuenta
    const [a, b, c] = [p.getX(ix[i]), p.getX(ix[i + 1]), p.getX(ix[i + 2])];
    hay[casilla(Math.min(a, b, c))]++;
    hay[casilla(Math.max(a, b, c)) + 1]--;
  }
  for (let i = 1; i < hay.length; i++) hay[i] += hay[i - 1];
  return ideales.map(([x, izq, der]) => {
    const c = casilla(x);
    for (let d = 0; d < 200; d++) for (const s of [c + d * der, c - d * izq]) if (!hay[s]) return s / 10 - 59.95;
    return x;
  });
}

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
  // (874) Ocho caras con la luz suave: a su tamaño se ve la misma hoja, y hay cientos.
  const g = new T.OctahedronGeometry(1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    if (petalo) p.setXYZ(i, x * (1 + 0.55 * z), 0.65 * y + 0.91 * x * x + 0.41 * z * z, z);
    else p.setXYZ(i, x * (1 - 0.45 * y), y, z * 0.55 + 0.72 * y * y);
  }
  return suave(g);
}
/** Sin aristas: cada esquina mira a un solo lado. */
function suave(g) {
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  const liso = mergeVertices(g);
  liso.computeVertexNormals();
  return liso.toNonIndexed();
}

export function bordeDelPrado(piso, raices) {
  const m = new Modelo(),
    az = semilla(794);
  const gema = new T.OctahedronGeometry(1),
    roca = new T.IcosahedronGeometry(1, m.detalle < 1 ? 0 : 1);
  const grano = suave(new T.OctahedronGeometry(1)),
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
    planta(x, z, () => m.pon(roca, c, { sx: s, sy: s * 0.65, sz: s * 0.79, y: -s * 0.06, rx: az() * 0.52, de: 'piedra' }), 0, s * 1.53);
  }
  guarda.value.set(0, 0);
  const nombre = siembra({ m, az, piso, libre, curva: curvaDelPrado, mata, piedra, planta, gema, roca, grano, hoja, marca });
  const g = m.geometria(0);
  g.setAttribute('raiz', g.getAttribute('hueso'));
  g.deleteAttribute('hueso');
  tramos.value.set(...cortes(g, [[-12.6, 1, 0], [9.2, 1, 1], [20.6, 0, 1]]));
  if (raices) {
    raices.value = mancha.mapa;
    g.addEventListener('dispose', () => mancha.mapa.dispose());
  }
  const pieza = new T.Mesh(
    g,
    mate(
      { uniforms: { uGuarda: guarda, uTramos: tramos } },
      {
        cabezaV: `attribute float raiz; varying float vEncanto; ${GUARDA}`,
        vertice: `vEncanto = raiz > 5. ? 0. : raiz;
      bool queda = raiz > ${SE_QUEDA.toFixed(1)}; // el pasto bajo (pasto-bajo.js)
      if (raiz > 5.) {
        float h = max(0.,transformed.y - (queda ? raiz-${(SE_QUEDA + 10).toFixed(1)} : raiz-10.));
        transformed.x += .066*h*h*sin(uTiempo*1.28+transformed.z*.37+transformed.x*.67);
      }
      transformed.y -= queda ? 0. : ${HONDO.toFixed(1)}*guardado(position.x);`,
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
