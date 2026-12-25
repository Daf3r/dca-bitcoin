// (622) Hasta dónde llega la plaza por el poniente. Antes acababa en un corte recto a los noventa metros, que desde la portada no se ve y desde el globo o la maqueta, sí. Ahora se
// redondea y se angosta en una calle con su bordillo, que cruza el prado y baja a la orilla del lago. La maqueta la corta en su borde.
import * as T from 'three';
import { AGUA, altura } from './terreno.js';
import { mezcla, paso, ruido } from './util.js';
import { PISO, PLAZA } from './pueblo.js';

// Hasta los setenta y cinco metros, los dos filos van rectos: es lo que se alcanza a ver desde la portada, y ahí no cambia nada.
const NORTE = [[-104, 102.2], [-95, 101.9], [-89.5, 100.4], [-84.5, 97.6], [-80, 95.0], [-75, 93.9286], [-74, 93.9238], [-48, 93.8]], SUR = [[-60, 115.8], [-74, 115.8933], [-75, 115.9], [-80, 114.6], [-84.5, 111.7], [-89.5, 108.6], [-95, 107.0], [-104, 106.7]];
/** Por dónde sigue la calle, por su centro, hasta la arena. */
const PRADO = [[-94, 104.45], [-104, 104.45], [-113, 105.6], [-121, 109.8], [-126.5, 117], [-129.5, 126], [-131, 136], [-131.5, 146], [-132, 157]];
const EMPIEZA = -104, FIN_BORDILLO = -100.7, EMPIEZA_BORDILLO = -73;
const curva = (l, n) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getPoints(n);

/** El filo de la plaza que da al prado y al lago. */
export const orillaDePlaza = () => curva(PLAZA.slice(2, -1), 60);

/** El suelo de adoquines, con las medidas del dibujo en metros. `hasta`: dónde se corta; sin él, con la calle entera. */
export function losaDePlaza(hasta = null) {
  const lado = [...curva(NORTE, 40), ...orillaDePlaza().slice(1), ...curva(SUR, 40).slice(1)].filter((p) => hasta === null || p.x > hasta);
  const g = new T.ShapeGeometry(new T.Shape(lado.map((p) => new T.Vector2(p.x, -p.z)))).rotateX(-Math.PI / 2).translate(0, PISO, 0);
  if (hasta === null) {
    // La calle va sobre el prado, así que sube y baja con él; al llegar a la arena se deshace.
    const p = Array.from(g.attributes.position.array), n = Array.from(g.attributes.normal.array), ix = Array.from(g.index.array), c = new T.CatmullRomCurve3(PRADO.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), N = 70, t = new T.Vector3();
    // Empieza justo en las dos esquinas donde acaba la losa, para que no asome el prado entre las dos.
    let base = p.length / 3;
    for (const z of [106.7, 102.2]) { p.push(EMPIEZA, PISO, z); n.push(0, 1, 0); }
    for (let i = 0; i <= N; i++) {
      const q = c.getPointAt(i / N);
      c.getTangentAt(i / N, t);
      if (q.x > EMPIEZA - 0.5 || altura(q.x, q.z) < AGUA + 0.5) continue;
      const w = mezcla(2.25, 1.35, paso(EMPIEZA, -124, q.x)) + (ruido(i * 0.7, 3) - 0.5) * 0.3 * paso(EMPIEZA, -112, q.x), a = p.length / 3;
      for (const s of [-1, 1]) {
        const x = q.x - t.z * w * s, z = q.z + t.x * w * s;
        p.push(x, Math.max(altura(x, z), altura(q.x, q.z)) + 0.06, z);
        n.push(0, 1, 0);
      }
      ix.push(base, base + 1, a, base + 1, a + 1, a);
      base = a;
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    g.setIndex(ix);
  }
  const u = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 6.4, -p.getZ(i) / 5.6);
  return g;
}

/** El bordillo de la boca de la calle, piedra a piedra. Acaba donde se corta la maqueta: más allá es un camino del prado. */
export function bordilloDeCalle(m) {
  for (const l of [NORTE, SUR]) {
    const q = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal').getSpacedPoints(46);
    for (let i = 0; i < 46; i++) {
      const a = q[i], b = q[i + 1];
      if (Math.min(a.x, b.x) < FIN_BORDILLO || Math.max(a.x, b.x) > EMPIEZA_BORDILLO) continue;
      m.bloque(a.distanceTo(b) + 0.02, 0.5, 0.5, i % 3 ? '#cdbb98' : '#b9a684', { x: (a.x + b.x) / 2, y: PISO - 0.12 + ruido(i * 3.1, 2) * 0.05, z: (a.z + b.z) / 2, ry: Math.atan2(a.z - b.z, b.x - a.x), r: 0.1 });
    }
  }
}
