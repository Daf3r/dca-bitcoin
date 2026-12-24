// (511) Quien sube con «Tú»: un perro que lo sigue por el sendero y se sienta a su lado, un gato que va en la mochila, o un búho que llega de noche y se
// posa en la vara. De diez a cinco, el perro y el gato duermen: junto a «Tú» o, si esa noche se acampa, delante de la carpa.
import * as T from 'three';
import { animal } from './animales.js';
import { altura, enLargo } from './terreno.js';
import { mezcla, paso, tope } from './util.js';
import { sombras } from './vida.js';

/** Otro pelo que los de la plaza, para que nadie los confunda. */
export const PELO = { perro: { '#b8703c': '#4a4d5e', '#7c4326': '#2d2f3d', '#d8432f': '#2b7f86' }, gato: { '#ec8f3f': '#a3a9b8', '#bf5f28': '#6d7488', '#1d8f92': '#d8432f' } };
/** Lo que miden al lado de «Tú», a cuántos metros de camino lo sigue el perro, y lo que da en un paso. */
const ALTO = 4.3, DETRAS = 4.5, ZANCADA = 2.7;
PELO.gatoAsoma = PELO.gato;
export const NOMBRES = { perro: 'El perro', gato: 'El gato', buho: 'El búho' };

/** El punto del camino a `s` metros; antes de la salida sigue derecho por el prado. */
function enSenda(s) {
  if (s >= 0) return enLargo(s);
  const q = enLargo(0), p = q.p.clone().addScaledVector(q.t, s);
  p.y = altura(p.x, p.z) + 0.1;
  return { p, t: q.t };
}

/** @param {any} yo el oso de «Tú» (vida.js) */
export function companero(yo) {
  const G = new T.Group(), S = sombras(1), M = new T.Matrix4(), cabeza = new T.Vector3();
  G.add(S);
  let cual = '', piezas = {}, alforja = null, va = 0, sienta = 1, zanco = 0, asoma = 0, enCarpa = false, cambia = 0, toque = -9, primero = true, alto = 0.72;
  const nuevo = (que, op) => { const a = animal(que, { fase: 2.3, ...op }); a.obj.visible = false; return a; };
  function arma() {
    if (cual === 'perro') piezas = { sentado: nuevo('perro', { alto: ALTO, pelo: PELO.perro }), anda: nuevo('perroAnda', { alto: ALTO, pelo: PELO.perro }), duerme: nuevo('perroDuerme', { alto: ALTO, pelo: PELO.perro }) };
    if (cual === 'gato') piezas = { mochila: nuevo('gatoAsoma', { alto: 45, pelo: PELO.gato }), duerme: nuevo('gatoDuerme', { alto: ALTO * 0.82, pelo: PELO.gato }) };
    if (cual === 'buho') piezas = { posado: nuevo('buho', { alto: 27 }) };
    for (const [k, a] of Object.entries(piezas)) (k === 'mochila' ? yo.huesos[1] : k === 'posado' ? yo.huesos[0] : G).add(a.obj);
    if (cual === 'gato') { if (alforja) alforja.visible = true; else alforja = yo.viste('alforja'); }
  }
  function quita() {
    for (const a of Object.values(piezas)) { a.obj.removeFromParent(); a.obj.traverse((o) => o.geometry?.dispose()); }
    piezas = {};
    if (alforja) alforja.visible = false;
  }
  const ve = (k) => { for (const [n, a] of Object.entries(piezas)) a.obj.visible = n === k; return piezas[k]; };
  return {
    grupo: G,
    get cual() { return cual; },
    /** Cambia de compañero; vacío, sube solo. */
    pon(quien = '') {
      if (quien === cual || (quien && !NOMBRES[quien])) return;
      quita();
      cual = quien;
      primero = true;
      arma();
    },
    /** Lo tocaron: se alegra. */
    toca(t) { toque = t; },
    /** Dónde tiene la cabeza, si se ve. */
    get cabeza() { return Object.values(piezas).some((a) => a.obj.visible) ? cabeza : null; },
    /**
     * `s`: los metros de camino de «Tú»; `h`, la hora; `carpa`, dónde se acampa esta noche ({ x, y, z, s }) o nulo, y `acampa`, si toca; `dentro`, si «Tú» ya duerme en ella;
     * `saluda`, cuánto levanta «Tú» la patita: el gato se agacha para que no le dé.
     */
    mueve(t, dt, { s, h, carpa, dentro, saluda = 0, deUna, acampa }) {
      S.setMatrixAt(0, M.makeScale(0, 0, 0));
      S.instanceMatrix.needsUpdate = true;
      if (!cual) return;
      const noche = h >= 22 || h < 5, w = t - toque, brinca = w >= 0 && w < 1.2 ? Math.abs(Math.sin(w * 5.2)) * (1 - w / 1.2) : 0;
      if (cual === 'buho') {
        const quiere = (h >= 18 || h < 5.5) && !dentro ? 1 : 0;
        asoma = deUna || primero ? quiere : asoma + Math.sign(quiere - asoma) * Math.min(dt / 0.9, Math.abs(quiere - asoma));
        primero = false;
        const a = ve(asoma > 0.01 ? 'posado' : '');
        if (!a) return;
        // Llega volando desde arriba y se posa.
        const k = paso(0, 1, asoma);
        a.obj.position.set(35.2 + 60 * (1 - k), 69.5 + 90 * (1 - k) + brinca * 6, 22.9 - 30 * (1 - k));
        a.obj.scale.setScalar(0.27 * mezcla(0.5, 1, k));
        a.obj.rotation.y = -0.22;
        a.anima(t);
        a.obj.updateWorldMatrix(true, false);
        cabeza.set(0, 78, 0).applyMatrix4(a.obj.matrixWorld);
        return;
      }
      // Esa noche cuida la carpa: sentado mientras hay visita (donde se sienta siempre va el fuego) y dormido después. Entre un sitio y otro, se encoge.
      const alli = Boolean(carpa && (acampa || dentro) && cual === 'perro');
      if (alli !== enCarpa) { cambia += dt / 0.35; if (cambia >= 1 || deUna || primero) { enCarpa = alli; cambia = deUna || primero ? 0 : 1; va = s - DETRAS; sienta = 1; } } else cambia = Math.max(0, cambia - dt / 0.35);
      const talla = Math.max(0.02, 1 - paso(0, 1, cambia));
      if (enCarpa && carpa && !noche) {
        const a = ve('sentado'), k = 0.6 * carpa.s;
        a.obj.position.set(carpa.x - 1.6 * carpa.s, carpa.y + 0.16 * carpa.s + brinca, carpa.z + 2.3 * carpa.s);
        a.obj.rotation.y = -0.12;
        a.anima(t, { anda: 0, zanco: 0, sienta: 1 });
        a.obj.scale.setScalar((ALTO / 100) * k * talla);
        cabeza.copy(a.obj.position).y += ALTO * alto * k;
        primero = false;
        return;
      }
      const quieto = enSenda(s - DETRAS), lado = Math.sign(quieto.t.x) || 1;
      if (noche && (carpa || Math.abs(s - DETRAS - va) < 0.4 || deUna || primero)) {
        const a = ve('duerme'), e = a.alto;
        if (carpa) a.obj.position.set(carpa.x - 1.5 * carpa.s, carpa.y + 0.16 * carpa.s, carpa.z + 2.5 * carpa.s);
        else a.obj.position.set(quieto.p.x, quieto.p.y + 0.18, quieto.p.z);
        a.obj.scale.setScalar((e / 100) * (carpa ? 0.7 * carpa.s : 1) * talla);
        a.obj.rotation.y = 0.1;
        a.anima(t);
        const p = a.obj.position;
        cabeza.set(p.x + 0.7, p.y + e * 0.3, p.z);
        S.setMatrixAt(0, M.makeScale(e * 0.95, 1, e * 0.75).setPosition(p.x, p.y + 0.03, p.z));
        va = s - DETRAS;
        sienta = 1;
        primero = false;
        return;
      }
      if (cual === 'gato') {
        const a = ve('mochila'), baja = Math.max(paso(0.05, 0.5, saluda), 0);
        a.obj.position.set(-32, 15.6 - 15 * baja + brinca * 4, -24.5);
        a.obj.rotation.set(0, -0.16, 0.07);
        a.anima(t);
        a.obj.updateWorldMatrix(true, false);
        cabeza.set(0, 78, 0).applyMatrix4(a.obj.matrixWorld);
        primero = false;
        return;
      }
      // El perro: va detrás, a su paso, y cuando «Tú» se para se sienta a su lado.
      const meta = s - DETRAS, falta = meta - va;
      let v = 0;
      if (deUna || primero || Math.abs(falta) > 14) { va = meta; sienta = 1; primero = false; }
      else if (Math.abs(falta) > 0.02) { v = tope(falta * 3.2, -8, 8); va += Math.sign(v) * Math.min(Math.abs(v * dt), Math.abs(falta)); }
      const anda = paso(0.25, 1.6, Math.abs(v));
      zanco += (Math.abs(v) * dt) / ZANCADA;
      sienta = tope(sienta + (anda > 0.02 ? -3.2 : 1.8) * dt, 0, 1);
      const { p, t: d } = enSenda(va), a = ve(sienta > 0.985 ? 'sentado' : 'anda'), rumbo = Math.atan2(d.x, d.z) + (v < 0 ? Math.PI : 0), r = Math.atan2(Math.sin(rumbo), Math.cos(rumbo));
      a.obj.position.set(p.x, p.y + 0.2 + brinca * 1.1, p.z);
      // Andando mira por donde va; sentado, a quien mira, un poco vuelto hacia «Tú».
      a.obj.rotation.y = mezcla(tope(r, -1.9, 1.9), 0.3 * lado, paso(0, 0.6, sienta));
      a.anima(t, { anda, zanco, sienta: paso(0, 1, sienta) });
      a.obj.scale.setScalar((ALTO / 100) * talla);
      cabeza.set(p.x, p.y + ALTO * alto, p.z);
      S.setMatrixAt(0, M.makeScale(ALTO * 0.75, 1, ALTO * 0.75).setPosition(p.x, p.y + 0.24, p.z));
    },
  };
}
