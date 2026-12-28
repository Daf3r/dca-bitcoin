// (772) Un vano a plomo con el pasillo de la plaza y una rampa entre la banca y los pendones.
// Las cotas del suelo, de la luz y de la llegada son las mismas que se usan al levantar la malla.
import * as T from 'three';
import { tope } from './util.js';

export const BANCA = -40.88, ALERO = 0.65, FAROL = 1.49, TARIMA = 0.16;
const X = -44.2, Z = 96.6, LARGO = 1.3, MITAD = 0.95, BORDE = (2.15 + 0.36) * Math.cos(Math.PI / 8), PIE = Z + BORDE + LARGO;
// Se ata al capitel exterior. Si se ancla en el tejado el primer foco queda dentro de las tejas.
export const gancho = (lado, y = 0) => [X + lado * (2.15 * Math.cos(Math.PI / 8) + 0.15), y + 3.52 + ALERO, Z + 2.15 * Math.sin(Math.PI / 8)];
export const PUESTOS = { osezna: [X, Z, 0.1], osezno: [-43.49, 95.98, -0.1], heraldo: [-45.18, 97.09, -0.32] };
export const poste = (i) => ((i + 1) * Math.PI) / 4 + (i === 1 ? -0.4 : i === 2 ? 0.4 : 0);
export const medioArco = (i) => (poste(i + 1) - poste(i)) / 2;

export function tarima(m, r) {
  // El frente del octágono coincide con la arista alta de la rampa incluso con detalle reducido.
  m.pon(new T.CylinderGeometry(r + 0.2, r + 0.25, TARIMA - 0.08, 8), '#e8cfa0', { y: (TARIMA - 0.09) / 2 });
  m.pon(new T.CylinderGeometry(r + 0.36, r + 0.36, 0.1, 8), '#fff1d6', { y: TARIMA - 0.05 });
  const g = new T.BoxGeometry(2 * MITAD, 1, LARGO, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const d = p.getZ(i) + LARGO / 2;
    p.setXYZ(i, p.getX(i), p.getY(i) > 0 ? TARIMA * (1 - d / LARGO) : -0.04, BORDE + d);
  }
  g.computeVertexNormals();
  m.pon(g, '#e8cfa0', { ry: -Math.PI / 8 });
}

export function alAbrigo(piso, quien) {
  // El heraldo entra de espaldas para que el banderín gire fuera del arco.
  const heraldo = quien === 'heraldo', vano = {
    via: [[X + (heraldo ? -0.06 : 0.06), Z + 1.29], [X, Z + BORDE], [X, PIE], [X + 0.12, PIE + 0.29]],
    radio: PIE - Z, mira: heraldo ? -0.53 : null,
    altura: (z) => piso + TARIMA * tope((PIE - z) / LARGO),
  };
  return { y: piso + TARIMA, sube: [X + 0.17, PIE + 0.55], vano };
}

// La rampa puede quedar bajo la punta de un zapato antes de que el centro del oso la pise.
// Tomamos una sola vez el contorno de cada calzado, en las coordenadas de su hueso.
const suelas = new WeakMap(), local = new T.Matrix4(), v = new T.Vector3();
function calzado(piel, hueso) {
  const g = piel.geometry, { position, skinIndex } = g.attributes;
  const puntos = [], indices = new Map(), aristas = [];
  local.multiplyMatrices(piel.skeleton.boneInverses[hueso], piel.bindMatrix);
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== hueso) continue;
    indices.set(i, puntos.length);
    v.fromBufferAttribute(position, i).applyMatrix4(local).toArray(puntos, puntos.length);
  }
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i++) {
    const a = indices.get(ix[i]), b = indices.get(ix[i % 3 === 2 ? i - 2 : i + 1]);
    if (a !== undefined && b !== undefined) aristas.push(a, b);
  }
  return { puntos: new Float32Array(puntos), ahora: new Float64Array(puntos.length), aristas: new Uint32Array(aristas) };
}

const pendiente = (z) => TARIMA * tope((PIE - z) / LARGO);
function libre(x, y, z) {
  const a = Math.abs(x - X), b = Math.abs(z - Z);
  if (Math.max(a, b, (a + b) * Math.SQRT1_2) <= BORDE) return y - TARIMA;
  if (a <= MITAD && z >= Z + BORDE) return y - pendiente(z);
  return y;
}

function asientaPie(pie, { puntos: a, ahora: p, aristas }, piso) {
  pie.updateWorldMatrix(true, false);
  const m = pie.matrixWorld.elements;
  let d = 0.0002, z0 = Infinity, z1 = -Infinity, x0 = Infinity, x1 = -Infinity;
  for (let i = 0; i < a.length; i += 3) {
    const x = a[i], y = a[i + 1], z = a[i + 2];
    const u = p[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
    const h = p[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13] - piso;
    const w = p[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    d = Math.min(d, libre(u, h, w));
    z0 = Math.min(z0, w); z1 = Math.max(z1, w);
    x0 = Math.min(x0, u); x1 = Math.max(x1, u);
  }
  // Si cruza el quiebre de la pendiente o uno de sus costados, puede tocar antes una arista
  // de la suela que sus dos extremos. La pendiente queda entre los dos postes delanteros.
  const alto = Z + BORDE, lado = x0 < X - MITAD ? X - MITAD : X + MITAD;
  if (z1 > alto && z0 < PIE && (z0 < alto || (x0 < lado && x1 > lado))) {
    for (let i = 0; i < aristas.length; i += 2) {
      const j = aristas[i], k = aristas[i + 1];
      const x = p[j], y = p[j + 1], z = p[j + 2], dx = p[k] - x, dy = p[k + 1] - y, dz = p[k + 2] - z;
      const s = (alto - z) / dz;
      if (s > 0 && s < 1 && Math.abs(x + dx * s - X) <= MITAD) d = Math.min(d, y + dy * s - TARIMA);
      const t = (lado - x) / dx;
      if (t > 0 && t < 1 && z + dz * t >= alto) d = Math.min(d, y + dy * t - pendiente(z + dz * t));
    }
  }
  if (d >= 0.0002) return;
  // Solo se levanta la cadera. La otra pierna mantiene la fase de su paso y el cuerpo su estatura.
  const pierna = pie.parent;
  local.copy(pierna.parent.matrixWorld).invert();
  pierna.position.addScaledVector(v.setFromMatrixColumn(local, 1), 0.0002 - d);
}

export function asienta(de, piso) {
  for (const quien of ['heraldo', 'osezno', 'osezna']) {
    const s = de[quien], o = s?.obj;
    if (!o?.visible || Math.hypot(o.position.x - X, o.position.z - Z) >= 7) continue;
    const h = o.children.find((q) => q.isSkinnedMesh && q.geometry.attributes.color);
    if (!h) continue;
    if (!suelas.has(h.geometry)) suelas.set(h.geometry, [calzado(h, 13), calzado(h, 14)]);
    const [izq, der] = suelas.get(h.geometry);
    asientaPie(s.huesos[13], izq, piso);
    asientaPie(s.huesos[14], der, piso);
  }
}
