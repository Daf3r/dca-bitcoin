// (680) Lo que el valle pone de más cuando es la tele de la sala: el letrero del prado (letrero-tele.js), el cartero que le cuelga la carta (cartero-tele.js) y el vuelo hasta «Tú» al entrar una compra (vuelo-tele.js).
// Nada de esto existe hasta que se entra en ella: la portada, el Modo ambiental y las visitas no lo ven ni les pesa.
import * as T from 'three';
import { carteroTele } from './cartero-tele.js';
import { letreroTele } from './letrero-tele.js';
import { U } from './materiales.js';
import { TELE } from './mundo.js';
import { mezcla, paso } from './util.js';
import { DE_PIE, haciaTu } from './vuelo-tele.js';

/** Cuánto baja la mirada de la portada, en partes del alto de la pantalla: el letrero acaba así por encima del 5 % que recortan muchas teles. */
const BAJA = 82 / 1080, FRENTE = 0.26;
/** (710) El paseo se mira de más lejos que el Modo ambiental, que tiene la pantalla para él solo: aquí la placa del saldo va arriba y el cartel abajo, los dos a la izquierda, y quien
 * importa queda en medio o al otro lado. [cuántas veces más abarca, metros que sube la mirada, metros que va a la derecha]; cada mapa corre las suyas (mundo.js: `TELE`). @type {Record<string, number[]>} */
const PASEO = { plaza: [1.18, 0.5, 0], cumbre: [1.18, 0, 0], cena: [1.24, 0, -3.1], tu: [1.18, 0, 0], laguna: [1.18, 0, 0], milpa: [1.18, 0, 0], escuela: [1.35, -0.4, -4.5], playa: [1.18, 0, 0], tren: [1.18, 0, 0], estrellas: [1.18, 0.6, -5] };
/** Los ratos de la plaza que se miran desde otro sitio y piden otra cosa: al que se mide lo acompaña la abuela, a la izquierda; y la pantalla del cine empieza donde acaba la placa. @type {Record<string, number[]>} */
const RATO = { mide: [1.35, 0, -3.2], cine: [1.18, -0.8, -2] }, IGUAL = [1, 0, 0];

/** (711) Cómo se acomoda la mirada para que nadie salga cortado por el borde: [cuántas veces más abarca, metros a la derecha], primero lo que menos se nota. */
const CABIDAS = [1, 1.05, 1.1, 1.16, 1.22, 1.3, 1.38, 1.46].flatMap((k) => [0, 0.6, 1.2, 1.8, 2.4, -0.6, -1.2, -1.8].map((lado) => [k, lado])).sort((a, b) => (a[0] - b[0]) * 12 + Math.abs(a[1]) - Math.abs(b[1]));
/** (810) A un lugar fijo se vuelve muchas veces al día. Cada visita lo mira desde otro lado, para que no sea siempre la misma foto: cuánto se le da la vuelta, en radianes. La primera, de frente. */
const VUELTAS = { cumbre: [0, 0.5, -0.4], tu: [0, 0.7, -0.45], laguna: [0, -0.42, 0.3], plaza: [0, 0.24, -0.22], milpa: [0, 0.35], escuela: [0, -0.3, 0.3] };
/** Lo que se corre de lado mientras se mira un lugar fijo, en radianes. */
const ANDA = 0.1;
/** De Navidad al 6 de enero los Reyes vienen por el frente de la plaza, desde la izquierda, un trecho cada día (momentos.js). En la vista desde `p` hacia `o`, con `tan` de media abertura a lo ancho,
 * cada uno sale entero o no sale. Con su capa y su regalo, no llegan a metro y medio a cada lado. @param {{ x: number, y: number, z: number }[]} gente */
export const cabida = (p, o, tan, gente) => CABIDAS.find(([k, lado]) => {
  const F = o.clone().sub(p), R = new T.Vector3(-F.z, 0, F.x).normalize(), q = new T.Vector3();
  F.addScaledVector(R, lado).normalize();
  R.set(-F.z, 0, F.x).normalize();
  return gente.every((g) => { q.set(g.x, g.y + 1.1, g.z).sub(p); const c = q.dot(R), borde = q.dot(F) * tan * k; return c + 1.25 < -borde || c - 1.25 > -borde; });
}) ?? CABIDAS[0];

/** @param {{ e: any, sinEspejo: (...l: any[]) => void, osos: any, vecinas: number[][], hermanos: (s: number) => number[][], plaza: any, cosas: () => number[][], gorro: () => number, globo: () => any[] }} valle `vecinas`: las caras de quienes viven quietos en la montaña; `hermanos`: las de los tres, con «Tú» en ese metro (tres.js: `caras`); `plaza`: lo que el cartero mira para no toparse con nada (cartero-tele.js); `cosas`: los letreros del camino, que cambian con cada libro; `gorro`: lo que mide «Tú»; `globo`: dónde estará en cada uno de los segundos que siguen, si anda en el aire
 * con lo que hoy lleva en la cabeza */
export function enLaTele({ e, sinEspejo, osos, vecinas, hermanos, plaza, cosas, gorro, globo }) {
  /** @type {any} */
  let letrero = null, cartero = null, lado = null, frente = FRENTE, si = false, encoge = [0, 0], visita = { k: '', giro: 0, t: 0 };
  /** @type {Record<string, number>} */
  const van = {};
  return {
    /** A qué altitud va «Tú» con esta compra. @type {number | undefined} */
    meta: undefined,
    /** Cuánto baja la mirada. */
    get baja() { return si ? BAJA : 0; },
    /** (710) Lo menos que abarca la portada. */
    get alto() { return si ? TELE.alto : 0; },
    /** (710) Cómo se abre la vista `k` en el paseo, en el rato `m`. De pie, como en todas partes: el cartel va arriba. */
    abre: (k, m, as) => (!si || as < 1.2 ? IGUAL : (k === 'plaza' && RATO[m]) || TELE.paseo[k] || PASEO[k] || IGUAL),
    /** (810) La cámara va a `k`: se escoge desde qué lado, el primero que sirva. */
    visita(k, as, t, sirve) {
      const l = !si || as < 1.2 ? null : VUELTAS[k], n = l ? (van[k] = (van[k] ?? -1) + 1) : 0;
      visita = { k, t, giro: l ? l.map((_, i) => l[(n + i) % l.length]).find((g) => !g || sirve(g)) ?? 0 : 0 };
    },
    /** Cuánto se le da la vuelta a `k` en esta visita. Mientras se mira, la vuelta sigue muy despacio: así la pantalla nunca se queda quieta. */
    giro: (k, t) => (si && visita.k === k && VUELTAS[k] ? visita.giro + ANDA * paso(0, 1, (t - visita.t) / 70) : 0),
    /** (819) Una vista que va de una mirada a otra mientras se está en ella: la cena. Cada tramo arranca y frena suave. Fuera de la tele y de pie, la de siempre. */
    recorre(v, k, as, t) {
      if (!v.tele || !si || as < 1.2 || visita.k !== k) return v;
      const l = v.tele, s = t - visita.t, i = Math.max(1, l.findIndex((x) => x[0] > s)), [a, b] = s >= l[l.length - 1][0] ? [l[l.length - 1], l[l.length - 1]] : [l[i - 1], l[i]], c = a === b ? 1 : paso(a[0], b[0], s), va = (x, y) => x.map((n, j) => mezcla(n, y[j], c));
      return { p: va(a[1], b[1]), o: va(a[2], b[2]), fov: mezcla(a[3], b[3], c), sola: true };
    },
    /** (711) Los magueyes que estorban se encogen al entrar y vuelven a crecer al salir (vegetacion.js: `sinMagueyes`). (809) También los del frente de la plaza: la cámara baja a verla y tapaban a quien estuviera detrás. */
    despeja(dt, deUna, pon) {
      const va = [si, si].map(Number);
      if (va.every((v, i) => v === encoge[i])) return;
      encoge = encoge.map((v, i) => (deUna ? va[i] : v + Math.sign(va[i] - v) * Math.min(dt / 0.7, Math.abs(va[i] - v))));
      pon(...encoge.map((v) => paso(0, 1, v)));
    },
    /** Hacia dónde se queda mirando «Tú»: a la plaza o, cuando la cámara viene a verlo, a ella. */
    get frente() { return frente; },
    get letrero() { return letrero; },
    get cartero() { return cartero; },
    /** Entra o sale; devuelve si cambió. */
    pon(va) {
      if (va === si) return false;
      si = va;
      U.uTele.value = si ? 1 : 0;
      if (si && !letrero) { letrero = letreroTele(); cartero = carteroTele({ osos, letrero, ...plaza }); sinEspejo(letrero.grupo); e.add(letrero.grupo); }
      if (!si) { cartero.quita(); letrero.ve(null, true); }
      return true;
    },
    /** La cámara de la compra, con «Tú» en ese punto del camino. */
    toma(tu, as) {
      const caras = osos.todos.filter((s) => s.quien !== 'tu' && s.obj.visible && s.obj.position.distanceTo(tu.p) < 260).map((s) => [...osos.cabeza(s, 0.76).toArray(), s.alto * 0.33, 3.3, 2.5]);
      lado = haciaTu(tu.p, tu.s, as, cosas(), gorro(), [...caras, ...hermanos(tu.s), ...vecinas.filter(([x, y, z]) => Math.hypot(x - tu.p.x, y - tu.p.y, z - tu.p.z) < 70)], globo());
      return lado;
    },
    /** Dónde queda la cifra: `lado`, 1 si «Tú» está a la derecha; `cielo`, si detrás de ella no hay montaña; `libre`, cuánto de la pantalla hay hasta él, de 0 a 1. */
    get donde() { return lado && { lado: lado.lado, cielo: lado.cielo, libre: lado.libre }; },
    /** Los letreros del camino que se guardan mientras tanto. */
    get guarda() { return lado?.guarda ?? []; },
    /** `cerca`, de 0 a 1: cuánto ha llegado la cámara a «Tú». Devuelve si hay que volver a ponerlo. */
    mueve(dt, { deUna, cerca }) {
      letrero?.mueve(dt, deUna);
      const g = cerca && lado ? mezcla(FRENTE, FRENTE + (lado.giro - DE_PIE.giro) * 0.85, cerca) : FRENTE;
      if (g === frente) return false;
      frente = g;
      return true;
    },
  };
}
