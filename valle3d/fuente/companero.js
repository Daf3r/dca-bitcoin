// (511) Quien sube con «Tú»: un perro que lo sigue por el sendero y se sienta a su lado, un gato que va en la mochila, o un búho que llega de noche y se
// posa en la vara. De diez a cinco, el perro y el gato duermen: junto a «Tú» o, si esa noche se acampa, delante de la carpa. Va también a la orilla.
import * as T from 'three';
import { animal } from './animales.js';
import { PISA } from './mundo.js';
import { altura, enLargo, rumbo } from './terreno.js';
import { posaTu } from './tu-mapa.js';
import { mezcla, paso, tope, volteador } from './util.js';
import { sombras } from './vida.js';

/** Otro pelo que los de la plaza, para que nadie los confunda. */
export const PELO = { perro: { '#b8703c': '#4a4d5e', '#7c4326': '#2d2f3d', '#d8432f': '#2b7f86' }, gato: { '#ec8f3f': '#a3a9b8', '#bf5f28': '#6d7488', '#1d8f92': '#d8432f' } };
PELO.gatoAsoma = PELO.gato;
export const NOMBRES = { perro: 'El perro', gato: 'El gato', buho: 'El búho' };

/** El punto del camino a `s` metros; antes de la salida sigue derecho por el prado. */
function enSenda(s) {
  const r = rumbo(Math.max(0, s)), t = new T.Vector3(Math.sin(r), 0, Math.cos(r));
  if (s >= 0) { const { p } = enLargo(s); p.y += PISA(s); return { p, t }; }
  const q = enLargo(0), p = q.p.clone().addScaledVector(q.t, s);
  p.y = altura(p.x, p.z) + 0.1;
  return { p, t };
}

/** @param {any} yo el oso de «Tú» (vida.js) @param {{ k?: number, senda?: (s: number) => { p: T.Vector3, t: T.Vector3 } }} [op] en la orilla: su talla y su sendero */
export function companero(yo, { k: talla0 = 1, senda = enSenda } = {}) {
  const ALTO = 4.3 * talla0, DETRAS = 4.5 * talla0, ZANCADA = 2.7 * talla0, G = new T.Group(), S = sombras(1), M = new T.Matrix4(), cabeza = new T.Vector3(), voltea = volteador();
  G.add(S);
  let cual = '', piezas = {}, alforja = null, va = 0, sienta = 1, zanco = 0, asoma = 0, enSitio = false, cambia = 0, toque = -9, primero = true, alto = 0.72;
  const nuevo = (que, op) => { const a = animal(que, { fase: 2.3, ...op }); a.obj.visible = false; return a; };
  function arma() {
    if (cual === 'perro') piezas = { sentado: nuevo('perro', { alto: ALTO, pelo: PELO.perro }), anda: nuevo('perroAnda', { alto: ALTO, pelo: PELO.perro }), duerme: nuevo('perroDuerme', { alto: ALTO, pelo: PELO.perro }) };
    if (cual === 'gato') piezas = { mochila: nuevo('gatoAsoma', { alto: 45, pelo: PELO.gato }), duerme: nuevo('gatoDuerme', { alto: ALTO * 0.82, pelo: PELO.gato }) };
    if (cual === 'buho') piezas = { posado: nuevo('buho', { alto: 27 }) };
    for (const [k, a] of Object.entries(piezas)) (k === 'mochila' ? yo.huesos[1] : k === 'posado' ? yo.huesos[yo.anima.cargando >= 0 ? 18 + yo.anima.cargando : 17] : G).add(a.obj);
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
     * `s`: los metros de camino de «Tú»; `h`, la hora; `sitio`, dónde echarse si no es en el sendero (delante de la carpa); `dentro`, si «Tú» ya duerme en ella;
     * `saluda`, cuánto levanta «Tú» la patita: el gato se agacha para que no le dé.
     */
    mueve(t, dt, { s, h, sitio = null, dentro = false, saluda = 0, deUna }) {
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
        a.obj.position.set(posaTu[0] + 60 * (1 - k), posaTu[1] + 90 * (1 - k) + brinca * 6, posaTu[2] - 30 * (1 - k));
        a.obj.scale.setScalar(0.27 * mezcla(0.5, 1, k));
        a.obj.rotation.y = -0.22;
        a.anima(t);
        a.obj.updateWorldMatrix(true, false);
        cabeza.set(0, 78, 0).applyMatrix4(a.obj.matrixWorld);
        return;
      }
      // Fuera del sendero, donde le digan: sentado mientras hay visita y dormido después. Entre un sitio y otro, se encoge.
      const alli = Boolean(sitio && cual === 'perro');
      if (alli !== enSitio) { cambia += dt / 0.35; if (cambia >= 1 || deUna || primero) { enSitio = alli; cambia = deUna || primero ? 0 : 1; va = s - DETRAS; sienta = 1; } } else cambia = Math.max(0, cambia - dt / 0.35);
      const talla = Math.max(0.02, 1 - paso(0, 1, cambia));
      if (enSitio && sitio && !noche) {
        const a = ve('sentado');
        a.obj.position.set(sitio.x, sitio.y + brinca, sitio.z);
        a.obj.rotation.y = 0.35;
        a.anima(t, { anda: 0, zanco: 0, sienta: 1 });
        a.obj.scale.setScalar((ALTO / 100) * talla);
        cabeza.copy(a.obj.position).y += ALTO * alto;
        S.setMatrixAt(0, M.makeScale(ALTO * 0.75, 1, ALTO * 0.75).setPosition(sitio.x, sitio.y + 0.03, sitio.z));
        primero = false;
        return;
      }
      const quieto = senda(s - DETRAS), lado = Math.sign(quieto.t.x) || 1;
      if (noche && (sitio || Math.abs(s - DETRAS - va) < 0.4 || deUna || primero)) {
        const a = ve('duerme'), e = a.alto;
        if (sitio) a.obj.position.set(sitio.x, sitio.y + 0.02, sitio.z);
        else a.obj.position.set(quieto.p.x, quieto.p.y + 0.18, quieto.p.z);
        a.obj.scale.setScalar((e / 100) * talla);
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
        a.obj.position.set(-32 + 2 * baja, 15.6 - 8 * baja + brinca * 4, -24.5);
        a.obj.rotation.set(0, -0.16, 0.07);
        a.anima(t, { saluda, baja });
        a.obj.updateWorldMatrix(true, false);
        cabeza.set(0, 78, 0).applyMatrix4(a.obj.matrixWorld);
        primero = false;
        return;
      }
      // El perro: va detrás, a su paso, y cuando «Tú» se para se sienta a su lado.
      const meta = s - DETRAS, falta = meta - va;
      let v = 0;
      if (deUna || primero || Math.abs(falta) > 14 * talla0) { va = meta; sienta = 1; primero = false; }
      else if (Math.abs(falta) > 0.02) { v = tope(falta * 3.2, -8, 8); va += Math.sign(v) * Math.min(Math.abs(v * dt), Math.abs(falta)); }
      const anda = paso(0.25, 1.6, Math.abs(v));
      zanco += (Math.abs(v) * dt) / ZANCADA;
      sienta = tope(sienta + (anda > 0.02 ? -3.2 : 1.8) * dt, 0, 1);
      const { p, t: d } = senda(va), a = ve(sienta > 0.985 ? 'sentado' : 'anda');
      a.obj.position.set(p.x, p.y + 0.2 + brinca * 1.1, p.z);
      // Andando mira por donde va; sentado, a quien mira, un poco vuelto hacia «Tú».
      a.obj.rotation.y = voltea(Math.atan2(d.x, d.z) + (v < 0 ? Math.PI : 0), 1 - paso(0, 0.6, sienta), 0.3 * lado);
      a.anima(t, { anda, zanco, sienta: paso(0, 1, sienta) });
      a.obj.scale.setScalar((ALTO / 100) * talla);
      cabeza.set(p.x, p.y + ALTO * alto, p.z);
      S.setMatrixAt(0, M.makeScale(ALTO * 0.75, 1, ALTO * 0.75).setPosition(p.x, p.y + 0.24, p.z));
    },
  };
}
