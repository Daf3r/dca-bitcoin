// (610) Los animales sueltos, en escena: quién está, cuándo se va y cuándo entra el siguiente. Por dónde anda cada uno lo dicen sus guiones
// (rutas.js); aquí se viste el modelo con lo que está haciendo y se le pone su sombra. El claro lleva uno de estos y la plaza, otro.
import * as T from 'three';
import { andante } from './andanzas.js';
import { TROPA } from './rutas.js';
import { altura } from './terreno.js';

const P = new T.Vector3();
/** @param {(k: string, alto: number, fase: number) => any} dame hace un modelo o devuelve el que ya hizo */
export function sueltos(dame) {
  const hechas = new Map();
  let lugar = null, encuadre = 'ancho', cual = '', quiere = '', tropa = [], quieto = null;
  /** Los de esta visita, con su recorrido en este encuadre. */
  const arma = (k) => {
    if (!TROPA[k]) return [];
    const c = `${k},${encuadre}`;
    if (!hechas.has(c)) hechas.set(c, TROPA[k](encuadre, lugar).map((q) => ({ ...q, sigue: (q.recs ?? [q.rec]).map(andante), modelos: q.modelos.map(([m, alto, fase = 0.7]) => dame(m, alto * (q.crece === false ? 1 : lugar[2]), fase)) })));
    return hechas.get(c);
  };
  const esconde = () => { for (const q of tropa) for (const a of q.modelos) a.obj.visible = false; };
  const entran = (t, yaEsta) => { esconde(); cual = quiere; tropa = arma(cual); for (const q of tropa) for (const s of q.sigue) s.entra(t, yaEsta); };
  const nadie = () => tropa.every((q) => q.sigue.every((s) => s.libre));
  const echa = (t, yaEsta) => { for (const q of tropa) for (const s of q.sigue) s.vete(t, yaEsta); };
  return {
    /** El encuadre y su claro: [x, z, tamaño]. */
    ponLugar(e, l, t) { if (e === encuadre && lugar) return; echa(t, true); esconde(); encuadre = e; lugar = l; cual = ''; tropa = []; entran(t, true); },
    /** Quién toca. `yaEsta`: sin verlo entrar ni salir; `foto`: quieto en su sitio, a lo suyo (los segundos de una familia o verdadero). */
    pon(k, t, yaEsta = false, foto = null) {
      quiere = k; quieto = foto;
      if (yaEsta && (quiere !== cual || nadie())) { echa(t, true); entran(t, true); }
    },
    get cual() { return cual; },
    /** A la vista ahora: cada uno, con su estado. */
    get aqui() { return tropa.flatMap((q) => q.sigue.filter((s) => !s.o.fuera).map((s) => ({ ...s.o, alto: q.modelos[0].alto, sombra: q.sombra }))); },
    /** Dónde estaría cada uno a los `t` segundos, sin mover nada (para las pruebas). */
    en: (k, t) => arma(k).flatMap((q) => q.sigue.map((s) => ({ ...s.rec.en(t, { ...s.o }) }))),
    modelos: () => [...hechas.values()].flatMap((l) => l.flatMap((q) => q.modelos.map((m) => m.obj))),
    ciclo: (k) => { const r = arma(k)[0]?.sigue[0].rec; return r ? [r.ciclo, r.cuantos] : null; },
    mueve(t, sombra) {
      if (quiere !== cual) { if (cual) echa(t); if (!cual || nadie()) entran(t); }
      for (const q of tropa) {
        const S = q.sigue.map((s) => (quieto === null ? s.mueve(t) : s.rec.luce(t, s.o, quieto)));
        const i = q.elige ? q.elige(S[0], t) : 0, a = q.modelos[i];
        q.modelos.forEach((m, j) => { m.obj.visible = j === i && S.some((o) => !o.fuera); });
        if (!a.obj.visible) continue;
        if (q.junta) { a.obj.position.set(0, 0, 0); a.anima(t, q.junta(S, a.alto / 100, t)); }
        else {
          const o = S[0], l = 0.3 * a.alto, s = sin(o.ry) * l, c = cos(o.ry) * l;
          a.obj.position.set(o.x, o.y, o.z);
          // A pie sigue la cuesta; por el aire, se inclina hacia donde va.
          const cuesta = o.vuela || o.rama ? 0 : -Math.atan2(suave(o.x + s, o.z + c) - suave(o.x - s, o.z - c), 2 * l) * (o.y - suave(o.x, o.z) < 0.35 ? 1 : 0);
          a.obj.rotation.set(o.rx + cuesta, o.ry, o.rz, 'YXZ');
          a.anima(t, q.pose ? q.pose(o, t) : o);
        }
        for (const o of S) {
          if (o.fuera || !q.sombra) continue;
          // La sombra se queda en el suelo y se deshace con la altura.
          const y = q.piso ? q.piso(o) : Math.max(altura(o.x, o.z), o.vuela < 0.5 && !o.salto && !o.rama ? o.y : -9), k = 1 - Math.min(1, Math.max(0, o.y - y) / 5);
          if (k > 0.05) sombra({ position: P.set(o.x, y, o.z) }, q.sombra * (q.crece === false ? 1 : lugar[2]) * (0.45 + 0.55 * k) * Math.sqrt(k));
        }
      }
    },
  };
}
const { sin, cos } = Math;
/** El suelo sin escalones: el borde de la plaza no inclina a nadie. */
const suave = (x, z) => altura(x, z);
