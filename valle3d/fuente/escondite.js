// (600) ¿Dónde está el gato? Cada día amanece en otro sitio, y ahí se queda: en un tejado, en la barca, dormido en el toldo de la fruta. Qué
// escondite toca lo dice la app (`gato.js: dondeEstaElGato`); los días de banca lo mueve mascotas.js, como siempre. Si lo tocan, brinca o,
// si duerme, abre los ojos y levanta la cabeza.
import * as T from 'three';
import { ESCONDITES } from '../../app/static/gato.js';
import { animal } from './animales.js';
import { PISO } from './pueblo.js';
import { paso } from './util.js';

const ALTO = 1.75, DURA = 1.9;
/** @param {{ barca: import('three').Object3D }} donde lo que se mueve y lo lleva encima */
export function escondite({ barca }) {
  const G = new T.Group(), hechos = new Map(), cabeza = new T.Vector3();
  let id = 'banca', quiere = 'banca', k = 1, toque = -99, a = null, se = false, salto = 0, golpe = true;
  const dame = (pose) => {
    const cual = pose === 'duerme' ? 'gatoDuerme' : 'gato';
    if (!hechos.has(cual)) hechos.set(cual, animal(cual, { alto: pose ? ALTO * 0.94 : ALTO, fase: 0.4 }));
    return hechos.get(cual);
  };
  const muda = () => {
    if (a) { a.obj.removeFromParent(); a = null; }
    id = quiere;
    const s = ESCONDITES[id];
    if (!s?.en) return;
    a = dame(s.pose);
    const [x, y, z, ry] = s.en;
    a.obj.visible = false;
    a.obj.position.set(x, y, z);
    a.obj.rotation.set(s.inclina ?? 0, ry, 0);
    (s.sobre ? barca : G).add(a.obj);
  };
  return {
    grupo: G,
    /** @param {string} [cual] el escondite de hoy; sin él, la banca. `deUna`: sin verlo irse ni llegar. */
    pon(cual = 'banca', deUna = false) {
      quiere = ESCONDITES[cual] ? cual : 'banca';
      if (deUna) { muda(); golpe = true; }
    },
    /** `claro`: está de visita allá. `lluvia`: si llueve, no se queda donde se moja. `banca`: por dónde anda, los días que no se esconde. */
    mueve(t, dt, { claro, lluvia, banca }, sombra) {
      const u = (t - toque) / DURA, vivo = u >= 0 && u < 1, s = ESCONDITES[id];
      salto = vivo && !s?.pose ? 0.42 * Math.sin(Math.PI * Math.min(1, u / 0.3)) : 0;
      const irse = quiere !== id || claro || (lluvia > 0.05 && !s?.techo);
      k = Math.min(1, Math.max(0, k + (irse ? -1.6 : 1.2) * dt));
      if (golpe) { k = irse ? 0 : 1; golpe = false; }
      if (k === 0 && quiere !== id) { muda(); return; }
      se = a ? k > 0.01 : Boolean(banca);
      if (!a) { if (se) cabeza.set(banca.x, PISO + banca.y + salto + 1.25, banca.z); return; }
      a.obj.visible = se;
      if (!se) return;
      a.obj.scale.setScalar((a.alto / 100) * Math.max(0.01, paso(0, 1, k)));
      a.obj.position.y = s.en[1] + salto;
      a.anima(t, { despierta: vivo ? paso(0, 0.18, u) * (1 - paso(0.8, 1, u)) : 0 });
      a.obj.updateWorldMatrix(true, false);
      a.obj.localToWorld(cabeza.set(...(s.pose ? [17, 34, 18] : [0, 72, 6])));
      if (!s.pose && !s.sobre) sombra({ position: { x: s.en[0], y: s.en[1], z: s.en[2] } }, 1.2 * k * (1 - 0.8 * salto));
    },
    toca(t) { toque = t; },
    get salto() { return salto; },
    /** Dónde tiene la cabeza, o nulo si ahora no se ve. */
    get cabeza() { return se ? cabeza : null; },
    get cual() { return id; },
  };
}
