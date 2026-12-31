// (667, 834) «Tú», detenido en una parada que trae algo que hacer. Hay un solo «Tú» en la orilla y aquí se le presta al lugar: sale de su metro, hace lo suyo (`gesto`) y, si tiene que irse porque alguien viene a saludar, se
// acampa o entró una compra, vuelve andando a donde estaba. En el puente de cierre no hay reloj: lo que hace depende de por dónde va (`alPaso`).
import * as T from 'three';
import { gira, suela } from './pasos-parada.js';
import { COMPRA } from './tu-motor.js';
import { mezcla, paso } from './util.js';

const { abs, atan2, hypot, max, min, PI, sign, sin } = Math, M = new T.Matrix4(), M2 = new T.Matrix4(), ESCALA = new T.Vector3(1, 1, 1);
/** Por dónde toma la aguja, en las medidas del oso, y la altura del hueso del que va (osos.js: FALDA). */
const AGARRE = [28.2, 32.6, 18.6], AGUJA = 17;
/** Desde cuántos metros a un lado del centro va hasta allá; cuánto espera antes de empezar, y antes de repetir lo que se acaba solo. */
const CERCA = 5, ESPERA = 0.9, OTRA = 26;
/** Cuánto más aprisa acaba lo que hace si ya lo esperan. */
const PRISA = 0.9;

/**
 * @param {{ yo: any, vivos: Map<any, boolean>, foto: boolean, en: (x: number) => any, senda: (x: number) => number, vuelve: () => void, cosas?: any }} o
 * `cosas` (834): cómo deja en el suelo lo que lleva, si no lo guarda en la mano: `viste(g, pose, q, de)` da la postura con lo suyo ya en su sitio, y `recoge(dt, falta)`, si aún le queda algo por recoger.
 * Un lugar puede medir su propio tiempo: sin `va`, `gesto` recibe los segundos tal cual y `dura(de)` dice cuánto tarda desde ese metro. `termina(w, de)`: ya no se puede devolver, así que acaba lo que hace, más aprisa.
 */
export function detenido({ yo, vivos, foto, en, senda, vuelve, cosas = null }) {
  /** En qué lugar está ocupado, cuánto lleva, de dónde salió y, si ya se va, cómo. @type {any} */
  let q = null, w = 0, de = [0, 8.7], g = null, sale = null, espera = ESPERA, apuro = 0, y0 = 0, vara = 1, quiere = 1;
  const aqui = () => { const o = en(yo.x); return o?.p?.gesto && vivos.has(o) && abs(yo.x - o.x) < CERCA ? o : null; };
  /** Los segundos de `gesto`: si salió de más lejos, el primer tramo tarda más y lo demás pasa después. */
  const suyos = ([a, b, x, z]) => { const k = max(1, hypot(x - de[0], z - de[1]) / hypot(x, z - 8.7)), l = (b - a) * k; return w < a ? w : w < a + l ? a + (w - a) / k : w - l + b - a; };
  function empieza(o) {
    [q, w, apuro, sale, de] = [o, 0, 0, null, [yo.x - o.x, senda(yo.x)]];
    yo.oso.obj.rotation.order = 'YXZ';
    for (const d of q.da) d[3] = yo.oso.da(...d.slice(0, 3));
  }
  function deja() {
    espera = ESPERA;
    if (!q) return;
    for (const d of q.da) d[3]?.removeFromParent();
    Object.assign(q.tu, { w: 0, k: 0, g: q.p.gesto(0, q.c), oso: null });
    cosas?.nada();
    q = g = sale = null;
    yo.oso?.obj.rotation.set(0, yo.ry ?? 0.55, 0);
    if (!yo.anda) vuelve();
  }
  /** Lo pone donde dice `g`, con su sombra. */
  function pon({ x, z, y = suela(q.c, x, z), rx = 0, ry = 0.55, rz = 0, alza = 0 }) {
    const { obj, alto: a } = yo.oso, s = max(0.001, 1 - alza);
    obj.position.set(q.x + x, y0 = y, z);
    obj.rotation.set(rx, ry, rz);
    yo.sombra.setMatrixAt(0, M.makeScale(a * 0.8 * s, 1, a * 0.62 * s).setPosition(q.x + x, y + 0.05, z));
    yo.sombra.instanceMatrix.needsUpdate = true;
  }
  /** Lo que hacía se le va quitando: ninguna mano salta de donde estaba. */
  const suaviza = ({ manos, ...p }, k) => ({
    ...Object.fromEntries(Object.entries(p).map(([n, v]) => [n, typeof v === 'number' && n !== 'brazo' ? v * k : v])),
    manos: k > 0.001 ? manos?.map((m) => m && { ...m, capas: m.capas.map(([t, v]) => [t, v * k]) }) : undefined,
  });
  /** Sale de donde está hacia su metro. Donde hay que salir por una puerta (`salida`), primero desanda esos tramos. */
  function seRetira(s, l = q.p.salida?.(s) ?? []) {
    const largo = hypot(g.x - yo.x + q.x, g.z - senda(yo.x));
    if (g.pose.anda > 0.05) yo.zanco = g.pose.zanco;
    sale = { g, x: g.x, z: g.z, y: y0, u: 0, t: 0, largo, dura: 0.7 + largo / 3 };
    if (l.length) Object.assign(sale, { l, v: l[0][0] });
  }
  function desanda(dt) {
    const s = sale; s.t += dt;
    s.v += dt * mezcla(1, -1.15, paso(0, 0.5, s.t));
    if (s.v <= s.l[0][1]) { s.l.shift(); s.v = s.l[0]?.[0] ?? s.v; }
    const k = paso(0, 0.4, s.t), h = q.p.gesto(max(s.v, 0), q.c, de);
    g = { ...h, ry: gira(s.g.ry, h.ry + PI, k), pose: { ...suaviza(s.g.pose, 1 - k), anda: h.pose.anda * k, zanco: -h.pose.zanco } };
    pon(g); q.tu.g = g;
    const { pose } = g;
    if (!s.l.length) seRetira(0, []);
    return pose;
  }
  /** De donde estaba a su metro. Lo esperan para echar a andar o para acampar. */
  function seVa(dt) {
    const s = sale; s.u = min(1, s.u + dt / s.dura); s.t = s.u * s.dura;
    const e = paso(0, 1, s.u), bx = yo.x - q.x, bz = senda(yo.x), x = mezcla(s.x, bx, e), z = mezcla(s.z, bz, e), d = hypot(x - g.x, z - g.z), va = s.largo > 0.4 ? atan2(bx - s.x, bz - s.z) : s.g.ry, k = 1 - e, f = 1 - paso(0, 0.45, s.t);
    yo.zanco = (yo.zanco ?? 0) + d / 1.815;
    g = { ...s.g, x, z, y: mezcla(s.y, yo.y, e) + 0.12 * sin(PI * e) * (s.g.alza ?? 0), rx: (s.g.rx ?? 0) * f, rz: 0, alza: (s.g.alza ?? 0) * k, atras: (s.g.atras ?? 0) * f, hunde: (s.g.hunde ?? 0) * k,
      ry: gira(gira(s.g.ry, va, paso(0, 0.45, s.t)), yo.ry, paso(s.dura - 0.5, s.dura, s.t)), pose: { ...suaviza(s.g.pose, f), anda: max(f * (s.g.pose.anda ?? 0), s.largo > 0.4 ? paso(s.g.alza ? 0.42 : 0, s.g.alza ? 0.75 : 0.35, s.t) * (1 - paso(s.dura - 0.35, s.dura, s.t)) : 0), zanco: yo.zanco } };
    pon(g);
    Object.assign(q.tu, { k, g });
    const { pose } = g;
    const queda = cosas?.recoge(dt, s.dura - s.t), suya = cosas?.viste(null, pose) ?? pose;
    if (s.u === 1 && !queda) deja();
    return suya;
  }
  /** La aguja se guarda en la misma mano y de ahí vuelve a salir. Va derecha, como siempre, aunque él se incline. */
  function ponVara() {
    const b = yo.oso.huesos, h = b[AGUJA], y = (h.userData.y ??= h.position.y + b[1].position.y), k = max(1e-4, paso(0, 1, vara)), n = 1 - k;
    b[1].updateMatrix();
    M.copy(b[1].matrix).invert().multiply(yo.oso.anima.vara).multiply(M2.makeTranslation(AGARRE[0] * n, AGARRE[1] * n + y * k, AGARRE[2] * n)).decompose(h.position, h.quaternion, ESCALA);
    h.scale.setScalar(k);
  }
  return {
    deja,
    /** Con qué va a ese metro: con la aguja, que puede guardar, y donde se va a recostar, también con el sombrero suelto. */
    ropa: (x) => `-${en(x)?.p?.traje ?? 'suelta'}`,
    /** Si no lleva la aguja en la mano: el búho no tiene dónde posarse. */
    get libre() { return cosas ? cosas.libre : vara < 0.9; },
    /** Si está en lo suyo: hay que esperar a que vuelva. */
    get ocupado() { return Boolean(q) && !foto; },
    /** Un lugar se va a tirar. */
    suelta(o) { if (o === q) deja(); for (const d of o.da ?? []) d[1].traverse((h) => h.geometry?.dispose()); },
    /** Si puede empezar, y si puede seguir en lo suyo. Devuelve la postura, o nulo si está como siempre. @param {number} t @param {number} dt @param {{ puede?: boolean, sigue?: boolean }} op */
    mueve(t, dt, { puede = false, sigue = false }) {
      if (!yo.oso) return null;
      for (const o of vivos.keys()) o.tu.lx = yo.x - o.x;
      const o = aqui();
      if (q && q !== o && !sale && !vivos.has(q)) deja();
      if (foto) {
        // En una foto, `t` son los segundos desde que llegó.
        if (q !== o) deja();
        if (o && !q) empieza(o);
        if (!q) return paseando();
        w = t; g = q.p.gesto(t, q.c, de); pon(g); Object.assign(q.tu, { w, k: 1, g, oso: yo.oso, de });
        return cosas?.viste(g, g.pose, q, de) ?? g.pose;
      }
      if (!q) {
        if (!o || !puede || yo.anda || yo.pose) { espera = Math.max(espera, yo.anda ? COMPRA + 0.3 : ESPERA); return paseando(); }
        if ((espera -= dt) > 0 || (o.p.una && o.tu.ya)) return null;
        empieza(o); quiere = 1;
      }
      if (sale) return sale.l ? desanda(dt) : seVa(dt);
      const irse = !sigue || q !== o || yo.anda;
      apuro += (Number(Boolean(irse && q.p.termina)) - apuro) * (1 - Math.exp(-dt / 0.4));
      w += dt * (1 + PRISA * apuro);
      const s = q.p.va ? suyos(q.p.va) : w, dura = typeof q.p.dura === 'function' ? q.p.dura(de) : q.p.dura;
      if (dura && s >= dura) { q.tu.ya = true; deja(); espera = OTRA; return null; }
      g = q.p.gesto(s, q.c, de);
      pon(g);
      Object.assign(q.tu, { w: s, k: 1, g, oso: yo.oso, de });
      const pose = cosas?.viste(g, g.pose, q, de) ?? g.pose;
      if (irse && !q.p.termina?.(s, de)) seRetira(s);
      return pose;
    },
    /** Lo que se mueve solo de su ropa: el sombrero suelto. */
    arregla(dt) {
      const p = en(yo.va ?? yo.x)?.p; p?.lleva?.(yo.oso, q?.p === p ? g : null);
      const meta = q ? Number(sale?.u > 0.7) : quiere;
      vara = cosas ? 1 : foto || (!q && quiere < 1) ? meta : vara + sign(meta - vara) * min(abs(meta - vara), dt / 0.3);
      ponVara();
    },
  };
  /** Los lugares que no llevan reloj: según por dónde va y si está quieto. */
  function paseando() {
    const o = en(yo.x), sabe = o?.p?.alPaso && vivos.has(o);
    if (sabe && foto) o.tu.lleva = undefined;
    const s = sabe ? o.p.alPaso(yo.x - o.x, 1 - yo.anda, o.tu) : null;
    quiere = s?.vara ?? 1;
    if (!s?.k) return null;
    yo.oso.obj.rotation.y = gira(yo.ry, s.ry, s.k);
    return s.pose;
  }
}
