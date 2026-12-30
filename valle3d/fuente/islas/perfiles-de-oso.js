// Una sola piel y un juego de huesos. Para verla de lejos, la cuadrícula
// de cada pieza redonda da otra lista de triángulos, sobre los mismos
// puntos. Dos prendas o dos mechones nunca comparten un vértice.
const PERFIL = Symbol.for('islas.perfilDeOso');
const corta = (n, k, minimo) => Math.min(n, Math.max(minimo, Math.round(n * k)));

function red(g) {
  const p = g.parameters;
  if (!p) return;
  switch (g.type) {
    case 'SphereGeometry': {
      const { widthSegments: u, heightSegments: v } = p;
      return [u, v, corta(u, .66, 5), corta(v, .68, 4)];
    }
    case 'TubeGeometry': {
      const { radialSegments: u, tubularSegments: v } = p;
      return [u, v, corta(u, .68, 4), corta(v, .66, 2)];
    }
    case 'TorusGeometry': {
      const { tubularSegments: u, radialSegments: v } = p;
      return [u, v, corta(u, .68, 7), corta(v, .68, 4)];
    }
    case 'LatheGeometry': {
      // Conservar todas las alturas de la prenda, incluidos los dobladillos.
      const u = p.points.length - 1, v = p.segments;
      return [u, v, u, corta(v, .71, 6)];
    }
  }
}
const acerca = (i, n, k) => Math.round(Math.round(i * k / n) * n / k);

function anota(g, partes, redes) {
  const n = g.attributes.position.count;
  const a = new (n > 65535 ? Uint32Array : Uint16Array)(n);
  let j = 0;
  for (const pieza of partes) {
    const m = pieza.attributes.position.count, r = redes.get(pieza);
    if (r && (r[0] + 1) * (r[1] + 1) === m) {
      const [u, v, w, h] = r, inicio = j;
      for (let y = 0; y <= v; y++) {
        const fila = inicio + acerca(y, v, h) * (u + 1);
        for (let x = 0; x <= u; x++) a[j++] = fila + acerca(x, u, w);
      }
    } else {
      for (let i = 0; i < m; i++, j++) a[j] = j;
    }
  }
  // No va en userData: al reagrupar la piel no se deben copiar estos datos.
  if (j === n) g[PERFIL] = a;
}

/** Anota solo este molde. No cambia Modelo ni las recetas de las demás escenas. */
export function deViaje(vestir) {
  if (vestir[PERFIL]) return vestir;
  const prepara = (m, ...args) => {
    const pon = m.pon, arma = m.geometria, redes = new WeakMap();
    m.pon = (pieza, ...op) => {
      const r = red(pieza), resultado = pon.call(m, pieza, ...op);
      if (r) redes.set(m.partes.at(-1), r);
      return resultado;
    };
    try { vestir(m, ...args); } finally { m.pon = pon; }
    m.geometria = (...op) => {
      const partes = m.partes, g = arma.call(m, ...op);
      anota(g, partes, redes);
      return g;
    };
  };
  prepara[PERFIL] = true;
  return prepara;
}

// Misma orientación que cada cara original. Las que han quedado con dos
// esquinas en el mismo punto ya no hacen falta. Lo grande sigue delante
// para que las sombras no repitan el trabajo de botones y remaches.
function acercaIndices(g, mapa) {
  const ix = g.index.array, grandes = g.userData.grandes ?? ix.length;
  if (!mapa) return [ix, grandes];
  const lista = new ix.constructor(ix.length);
  let n = 0, sombra = 0;
  for (let i = 0; i < ix.length; i += 3) {
    const a = mapa[ix[i]], b = mapa[ix[i + 1]], c = mapa[ix[i + 2]];
    if (a === b || a === c || b === c) continue;
    lista[n++] = a;
    lista[n++] = b;
    lista[n++] = c;
    if (i < grandes) sombra = n;
  }
  return [lista.slice(0, n), sombra];
}

export function indicesLejanos(s) {
  const [a, b] = s.partes ?? s.obj.children.filter(o => o.isSkinnedMesh);
  const mapa = a.geometry[PERFIL];
  const [piel, grandes] = acercaIndices(a.geometry, mapa);
  const [borde] = acercaIndices(b.geometry, mapa);
  return { piel, borde, grandes };
}

/** A dieciséis tallas de cámara ya se ven detalles pequeños. El margen al
 * alejarse evita cambiar una y otra vez al mecerse o dar un solo paso. */
export function deCerca(s, ojo, eraCerca = false) {
  if (!ojo) return true;
  const d = (s.alto ?? 3.55) * (eraCerca ? 19 : 16);
  return s.obj.position.distanceToSquared(ojo) < d * d;
}
