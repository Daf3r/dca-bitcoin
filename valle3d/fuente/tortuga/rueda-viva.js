// (836) Lo que se escapa cuesta abajo, en la tortuga: un coco seco. Baja dando tumbos por todo el camino; al llegar se queda quieto, tiembla, se abre como un cofre… y adentro venía un cangrejito, que saluda.
// Toma el lugar de ../rueda-viva.js, con las mismas manos.
import * as T from 'three';
import { arma } from './enseres.js';
import { cangrejo } from './playa-abajo.js';
import { rodando } from './rueda-comun.js';
import { mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';

const { abs, atan2, cos, exp, PI, sin } = Math, R = 2.05, GRUESO = 0.86, PELO = ['#6b4327', '#8a5a34', '#a8743f'], CARNE = '#fff6e4';
/** Media cáscara, con la boca hacia arriba (`l` = 1, la de abajo) o hacia abajo: por fuera, su pelo; por dentro, la carne blanca. */
function media(/** @type {number} */ l) {
  const m = new Modelo(), az = semilla(l > 0 ? 7 : 8), fuera = new T.SphereGeometry(1, 48, 18, 0, PI * 2, l > 0 ? PI / 2 : 0, PI / 2), dentro = new T.SphereGeometry(GRUESO, 40, 14, 0, PI * 2, l > 0 ? PI / 2 : 0, PI / 2);
  { const p = fuera.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.045 * (ruido(atan2(z, x) * 5 + 20, y * 1.4) - 0.5) * (1 - paso(0.12, 0, abs(y))); p.setXYZ(i, x * k, y * 1.06 * k, z * k); } fuera.computeVertexNormals(); }
  // El pelo va de polo a polo, a mechones.
  m.pon(fuera, (x, y, z) => { const q = ruido(atan2(z, x) * 9 + 30, y * 1.1 + 4); return q > 0.62 ? PELO[2] : q > 0.4 ? PELO[1] : PELO[0]; });
  dentro.scale(1, 1.06, 1); dentro.index.array.reverse(); dentro.computeVertexNormals();
  m.pon(dentro, (_x, y) => (abs(y) > 0.5 ? '#f3e4c8' : CARNE));
  m.pon(new T.RingGeometry(GRUESO, 0.995, 44, 1).rotateX(l > 0 ? -PI / 2 : PI / 2), (x, _y, z) => (Math.hypot(x, z) > 0.95 ? PELO[1] : CARNE));
  for (let i = 0; i < 26; i++) { const a = az() * 2 * PI, y0 = l * -(0.12 + 0.5 * az()), pt = (/** @type {number} */ y) => { const c = Math.sqrt(1 - y * y) * 1.02; return [c * cos(a + y * 0.2), y * 1.075, c * sin(a + y * 0.2)]; }; m.tubo([pt(y0), pt(y0 - l * 0.12), pt(y0 - l * 0.25)], (t) => 0.02 - 0.012 * t, i % 2 ? '#c39257' : PELO[0], { n: 4, tramos: 3 }); }
  // Los tres ojitos del coco, en la de arriba: así se ve que rueda.
  if (l < 0) for (const [a, b] of [[0.0, 0.34], [2.2, 0.34], [4.2, 0.30]]) { const n = [sin(b) * cos(a), cos(b) * 1.065, sin(b) * sin(a)]; m.en({ x: n[0], y: n[1], z: n[2], rz: -n[0] * 1.05, rx: n[2] * 1.05 }, () => m.cil(0.10, 0.12, 0.03, '#3a2214', { n: 14 })); }
  return arma(m);
}
export function rueda() {
  const G = new T.Group(), coco = new T.Group(), bisagra = new T.Group(), abajo = media(1), tapa = media(-1), Y = new T.Vector3(0, 1, 0), pie = new T.Quaternion(), de = new T.Quaternion();
  bisagra.position.z = -1; tapa.position.z = 1; bisagra.add(tapa); coco.add(abajo, bisagra); coco.scale.setScalar(R); G.add(coco);
  /** @type {any} */
  let c = null, llego = false;
  return {
    piso: 0.3, grupo: G, polvo: '#f0dcae', salta: 0.95, texto: 'coco',
    radio: () => R * 1.03,
    alista() { if (!c) { const m = new Modelo(); cangrejo(m, { alza: 1.5 }); c = arma(m); } c.visible = false; if (!c.parent) G.add(c); return [coco, c]; },
    rueda(/** @type {T.Vector3} */ p, /** @type {number} */ rumbo, /** @type {number} */ d) { coco.visible = true; llego = false; bisagra.rotation.x = 0; coco.position.copy(p); rodando(coco, rumbo, d, R); },
    remata(/** @type {number} */ w, /** @type {T.Vector3} */ p, /** @type {number} */ y, /** @type {number} */ mira) {
      if (!llego) { llego = true; de.copy(coco.quaternion); }
      // Se mece hasta quedar derecho, con la bisagra atrás; tiembla dos veces, da un tironcito que apenas lo entreabre, y se abre en casi un segundo.
      const queda = paso(0, 1.25, w), tiembla = sin(w * 30) * 0.085 * (paso(1.3, 1.4, w) * (1 - paso(1.6, 1.7, w)) + paso(1.95, 2.05, w) * (1 - paso(2.35, 2.45, w))), u = w - 2.95;
      coco.visible = true;
      coco.quaternion.copy(de).slerp(pie.setFromAxisAngle(Y, mira), queda);
      coco.rotateZ(tiembla + 0.10 * sin(w * 5.2) * (1 - paso(0.6, 1.5, w)) * queda);
      coco.position.set(p.x, y + R * 1.03, p.z);
      const tiron = 0.075 * paso(2.5, 2.62, w) * (1 - paso(2.68, 2.86, w)), k = tope(u / 0.9), e = k * k * k * (10 - 15 * k + 6 * k * k) + (u > 0.9 ? 0.045 * exp(-4.2 * (u - 0.9)) * sin(7 * (u - 0.9)) : 0); // la tapa arranca y frena suave, se pasa un poquito y vuelve
      bisagra.rotation.x = -1.95 * (e + tiron);
      c.visible = u > 0.42;
      if (!c.visible) return;
      const s = u - 0.42, sale = paso(0, 0.95, s) + (s > 0.95 ? 0.05 * exp(-4 * (s - 0.95)) * sin(7 * (s - 0.95)) : 0), hola = paso(1.05, 1.5, s) * (1 - paso(4.6, 5.4, s));
      c.scale.setScalar(1.95 * tope(0.45 + 0.55 * sale, 0.1, 1.1));
      c.position.set(p.x + sin(mira) * 0.1, y + R * mezcla(0.3, 1.0, tope(sale, 0, 1.1)) + 0.08 * abs(sin(s * 6)) * hola, p.z + cos(mira) * 0.1);
      c.rotation.set(0, mira + 0.22 * sin(s * 3.1) * hola, 0.10 * sin(s * 6.2) * hola);
    },
    quita() { coco.visible = false; llego = false; if (c) c.visible = false; },
  };
}
