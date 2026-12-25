// (613) La mamá pata y sus tres patitos. Cada tres minutos dan la vuelta a la barca y se van de paseo: bordean la punta del muelle, van por detrás hasta
// el fondo de la laguna y vuelven por donde cae el río. De camino se paran: ella mete la cabeza en el agua, con la cola al aire, y ellos se le ponen
// alrededor. Van por metros, así que en las curvas no se aprietan. Todo sale del reloj; solo se adelantan si hay que despejar el agua (los barquitos).
import * as T from 'three';
import { mezcla, paso } from './util.js';

const { sin, cos, atan2, max, min, abs, PI, floor, hypot } = Math;
/** Lo que dura todo, a cuántos metros de su mamá va cada uno, su tamaño y dónde se le ponen cuando come: [adelante, a un lado]. */
const CICLO = 180, DETRAS = [0, 1.1, 1.92, 2.74], MIDE = [1.05, 0.62, 0.62, 0.62], RUEDA = [null, [0.45, 1.12], [0.3, -1.12], [-1.28, 0.18]];
/** El paseo, desde que deja la vuelta de la barca hasta que la vuelve a tomar: [x, z]. */
const PASEO = [[34.2, 94.9], [35.6, 94.25], [37.6, 93.55], [40.2, 93.45], [42.5, 93.42], [43.3, 93.12], [43.45, 92.55], [42.8, 92.15], [40.4, 92.1], [37.2, 92.4], [34.6, 92.6], [32.6, 92.95], [31, 93.6], [29.95, 94.5], [30.05, 95.35]];
const corto = (r) => r - 2 * PI * Math.round(r / (2 * PI));

/** Cuánto lleva andado en cada instante quien va parejo y se para en `paradas`: [en qué segundo, cuánto, si hay sitio para hacer corro]. */
function marcha(paradas) {
  const N = CICLO * 5, D = [0], pon = (l) => (u) => l.reduce((m, [a, d]) => max(m, paso(a, a + 2.8, u) * (1 - paso(a + d - 2.8, a + d, u))), 0), quieto = pon(paradas);
  for (let i = 1; i <= N; i++) D.push(D[i - 1] + 1 - quieto((i - 0.5) / 5));
  return { quieto, corro: (u) => paradas.reduce((m, [a, d, si]) => max(m, si ? paso(a + 0.8, a + 6.4, u) * (1 - paso(a + d - 6.6, a + d - 1.2, u)) : 0), 0), va: (u) => { const k = min(N - 1e-6, max(0, u * 5)), i = floor(k); return mezcla(D[i], D[i + 1], k - i) / D[N]; } };
}

/** @param {{ (d: number): number[], largo: number }} ronda la vuelta a la barca, por metros: [x, z, hacia dónde mira] */
export function patos(ronda) {
  // De qué punto de la vuelta sale el paseo y a cuál vuelve: los dos, del lado del río, donde la vuelta ya va hacia el muelle.
  const L = ronda.largo, SALE = L * 0.83, ENTRA = L * 0.77, v3 = ([x, z]) => new T.Vector3(x, 0, z);
  const via = new T.CatmullRomCurve3([v3(ronda(SALE - 0.5)), v3(ronda(SALE)), ...PASEO.map(v3), v3(ronda(ENTRA - 0.5)), v3(ronda(ENTRA)), v3(ronda(ENTRA + 0.5))], false, 'centripetal');
  via.arcLengthDivisions = 600;
  const LV = via.getLength(), LP = LV - 1, p = new T.Vector3(), q = new T.Vector3();
  /** Lo que se anda en un ciclo con paseo: el paseo, lo que queda de vuelta y una vuelta más. Sin él, tres vueltas. */
  const CON = LP + (SALE - ENTRA) + L, SIN = 3 * L, IDA = marcha([[7, 19, 1], [93, 20, 1], [160, 12]]), GIRA = marcha([[52, 12], [128, 12]]);
  /** Dónde está quien lleva andados `d` metros del ciclo; menos de cero, el final del anterior, que siempre es la vuelta. */
  const en = (d, pasea) => {
    if (!pasea || d < 0 || d >= LP) return ronda(pasea && d >= LP ? ENTRA + d - LP : SALE + d);
    via.getPointAt((d + 0.5) / LV, p);
    via.getTangentAt((d + 0.5) / LV, q);
    return [p.x, p.z, atan2(-q.z, q.x)];
  };
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), S = new T.Vector3();
  const estan = DETRAS.map(() => [0, 0]);
  let antes = null, pasea = true, prisa = 0, ciclo = NaN;
  return {
    ciclo: CICLO,
    /**
     * `libre`: la laguna es suya. Si no, siguen con la vuelta de la barca, y si andaban de paseo se dan prisa en volver. Devuelve si van por la vuelta.
     * `pon(i, matriz, x, z, giro)` recibe a cada uno; `aparte(i)`, si lo hay, da [x, z, giro, cuánto]: el sitio al que lo llaman.
     */
    mueve(t, libre, y, pon, aparte) {
      const dt = antes === null ? 0 : min(0.1, max(0, t - antes)), n = floor((t + prisa) / CICLO), u = t + prisa - n * CICLO;
      if (n !== ciclo || antes === null) pasea = libre; else if (abs(t - antes) > 2 && !libre) { pasea = false; prisa = 0; }
      ciclo = n;
      antes = t;
      const va = pasea ? IDA : GIRA, d = va.va(u) * (pasea ? CON : SIN), enVuelta = !pasea || d > LP + DETRAS[3];
      if (!libre && !enVuelta) prisa += 2 * dt; else if (enVuelta) prisa = max(0, prisa - 0.4 * dt);
      const k = va.quieto(u), c = va.corro(u), mama = en(d, pasea), f = [cos(mama[2]), -sin(mama[2])];
      for (let i = 0; i < 4; i++) {
        // Al pararse, si hay sitio, los patitos dejan la fila y se le ponen alrededor, mirándola; y comen uno tras otro.
        const s = i ? en(d - DETRAS[i], pasea) : mama, junto = i ? paso(0.12 * i, 0.64 + 0.12 * i, c) : 0, fondo = i ? 0.8 * paso(0.35, 0.8, sin(t * 0.8 + i * 2.1)) * junto : paso(0.55, 1, k) * paso(-0.45, 0.15, sin(t * 0.95));
        let [x, z, g] = s;
        if (junto) {
          const [a, l] = RUEDA[i], jx = mama[0] + f[0] * a - f[1] * l, jz = mama[1] + f[1] * a + f[0] * l, mira = atan2(-(mama[1] + f[1] * 0.5 - jz), mama[0] + f[0] * 0.5 - jx);
          x = mezcla(x, jx, junto); z = mezcla(z, jz, junto); g += corto(mira - g) * junto;
        }
        const [ax, az, ag, w] = aparte?.(i) ?? [x, z, g, 0];
        x = mezcla(x, ax, w); z = mezcla(z, az, w); g += corto(ag - g) * w;
        E.set(sin(t * 2.2 + i) * 0.03, g, -1.12 * fondo * (1 - w) + 0.05 * sin(t * 9 + i) * fondo);
        M.compose(S.set(x, y + sin(t * 1.7 + i) * 0.025 - 0.05 * fondo * MIDE[i], z), Q.setFromEuler(E), p.setScalar(MIDE[i]));
        pon(i, M, x, z, g);
        estan[i] = [x, z];
      }
      return enVuelta;
    },
    /** De esos sitios de la laguna, cuál les queda más lejos: ahí puede saltar el pez. */
    lejos: (sitios) => { const d = sitios.map(([x, z]) => min(...estan.map(([a, b]) => hypot(a - x, b - z)))); return d.indexOf(max(...d)); },
    /** Los metros del paseo, para las pruebas. */
    get mide() { return { L, LP, CON, SIN }; },
    en: (u, i = 0, p2 = true) => en((p2 ? IDA.va(u) * CON : GIRA.va(u) * SIN) - DETRAS[i], p2),
    /** Los segundos del ciclo en que se paran. */
    quieto: (u) => IDA.quieto(u),
  };
}
