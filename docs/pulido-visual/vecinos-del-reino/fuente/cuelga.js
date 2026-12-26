// Las cubetas de la aguadora: cada una cuelga de la punta del balancín, a plomo aunque el cuerpo se incline, y se mece con el paso.
import * as T from 'three';

const { sin, PI } = Math, PUNTAS = [[-43.4, 50, -0.7], [43.4, 50, -0.7]];
/** Le da a un oso ya hecho los dos huesos de sus cubetas (18 y 19) y los mueve después de cada cuadro. Todo sale del reloj y del paso: no guarda nada. */
export function cuelga(o) {
  if (o.cubetas) return o;
  const mallas = [], cu = o.huesos[1], q = new T.Quaternion(), va = new T.Quaternion(), e = new T.Euler();
  o.obj.traverse((h) => { if (h.isSkinnedMesh) mallas.push(h); });
  const antes = mallas[0].skeleton;
  o.cubetas = PUNTAS.map(([x, y, z]) => { const h = new T.Bone(); h.position.set(x, y - 12, z); cu.add(h); return h; });
  const esq = new T.Skeleton([...antes.bones, ...o.cubetas], [...antes.boneInverses, ...PUNTAS.map(([x, y, z]) => new T.Matrix4().makeTranslation(-x, -y, -z))]);
  for (const m of mallas) m.skeleton = esq;
  const mueve = o.anima;
  o.anima = (t, h = {}, ...mas) => {
    const sale = mueve(t, h, ...mas), anda = h.anda ?? 0, z = (h.zanco ?? 0) * 2 * PI;
    q.copy(cu.parent.quaternion).multiply(cu.quaternion).invert();
    // Una va un poco detrás de la otra, y las dos detrás del paso.
    for (const [i, c] of o.cubetas.entries()) c.quaternion.copy(q).multiply(va.setFromEuler(e.set(0.1 * anda * sin(z - 0.9 - i * 0.5) + 0.014 * sin(t * 1.15 + i * 1.7), 0, 0.035 * anda * sin(z * 2 - 0.6 + i) + 0.01 * sin(t * 0.8 + i * 2.2))));
    return sale;
  };
  o.anima(0);
  return o;
}
