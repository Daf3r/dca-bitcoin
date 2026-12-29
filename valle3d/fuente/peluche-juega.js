// (733) Cuando no cocina, el cachorrito juega: corre con los oseznos alrededor de la fuente y, cada tres carreras, se sube de un brinquito a la orilla, se sienta a verlos dar dos vueltas, los saluda cuando pasan y vuelve a la fila
// justo donde la dejó. Va sin uniforme. Es de felpa: ellos crecen con los años y él no.
import { gira } from './camina.js';
import { JUEGA, MIDE } from './peluche-lugares.js';
import { entre, seno } from './peluche-manos.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';

const { PI, atan2, hypot, sin } = Math;
/** Cada cuántas carreras se repite, y en cuál le toca pararse frente a su lugar. */
const CARRERAS = 6, VIENDO = 3;
/** Sus segundos, desde que se para: va a la orilla, se voltea, brinca y se sienta. Y antes de la carrera, al revés. */
const VA = [0.5, 2.1], VOLTEA = [1.7, 2.5], SUBE = [2.75, 3.45], BAJA = [0, 0.75], REGRESA = [0.8, 2.3], YA = 2.6;

/** Lo suyo de todos los días. @param {any} ronda la vuelta a la fuente (vida.js) @param {any} otro el osezno, al que sigue con la vista */
export function juega(ronda, otro) {
  const corre = ronda({ zancada: 1.75, desde: 7.6, brinca: true, delante: -7.4 }), L = MIDE.abajo, [CX, CZ, RX, RZ] = JUEGA.fuente, [sx, sy, sz, sr] = JUEGA.orilla, [px, pz] = JUEGA.pie, { ciclo, pausa, anda } = corre.en(0), DE = VIENDO * ciclo;
  let sale = null;
  /** Dónde se para él en la carrera: siempre el mismo sitio. */
  const enFila = () => { if (!sale) { let n = 0; while (((corre.en(n).k - JUEGA.toca) % CARRERAS + CARRERAS) % CARRERAS || corre.en(n).u < anda + 0.1 || corre.en(n).u > anda + 1) n += 0.5; sale = corre.donde(n); } return sale; };
  // Las patas de felpa apoyan menos rato y los brazos acompañan con un
  // arco menor. El paso sigue midiendo lo mismo sobre la vuelta a la fuente.
  const trota = (h) => { h.apoyoCorto = true; h.anda *= 0.68; return h; };
  const hace = (t, s) => {
    const { k, u } = corre.en(t), j = (((k - JUEGA.toca) % CARRERAS) + CARRERAS) % CARRERAS, x = j * ciclo + u - anda, h = corre(t, s), o = s.obj;
    // En la parada en que se va a sentar y en la que vuelve no se pone a brincar ni a saludar: ya va a lo suyo.
    if (!j || j === VIENDO) h.saluda = h.brinca = 0;
    else {
      // Cabe el quinto brinco entero antes de girar hacia la siguiente vuelta.
      const salto = u - anda - 0.4;
      h.brinca = salto > 0 && salto < 5 * 0.62 ? (salto % 0.62) / 0.62 : 0;
    }
    if (j > VIENDO || x < VA[0] || x > DE + YA) return trota(h);
    const r0 = o.rotation.y, F = enFila(), y = x - DE, w = y > 0 ? 1 - paso(BAJA[0], BAJA[1], y) : paso(SUBE[0], SUBE[1], x), anduvo = y > 0 ? 1 - paso(REGRESA[0], REGRESA[1], y) : paso(VA[0], VA[1], x), aire = y > 0 ? tope((y - BAJA[0]) / (BAJA[1] - BAJA[0])) : tope((x - SUBE[0]) / (SUBE[1] - SUBE[0]));
    const rumbo = atan2(px - F.x, pz - F.z), largo = hypot(px - F.x, pz - F.z), va = 4 * anduvo * (1 - anduvo), sentado = paso(0.55, 1, w);
    o.position.set(mezcla(mezcla(F.x, px, anduvo), sx, w), mezcla(PISO, sy - 0.115 * L * sentado, w) + 0.2 * sin(PI * aire) * (aire < 1 ? 1 : 0), mezcla(mezcla(F.z, pz, anduvo), sz, w));
    // Va de frente a la orilla, se voltea y sube de espaldas; al bajar ya mira hacia afuera.
    const g = y > 0 ? paso(REGRESA[0] - 0.1, REGRESA[0] + 0.5, y) * (1 - paso(REGRESA[1] - 0.45, REGRESA[1] + 0.15, y)) : 0;
    o.rotation.y = y > 0 ? gira(gira(sr, rumbo + PI, g), r0, paso(REGRESA[1] - 0.3, REGRESA[1] + 0.3, y)) : gira(gira(r0, rumbo, paso(VA[0], VA[0] + 0.8, x)), sr, paso(VOLTEA[0], VOLTEA[1], x));
    // Sigue con la vista al osezno mientras le pasa por delante; si se para ahí enfrente a saludar, él le contesta.
    const q = otro.casa.hace.donde?.(t), a = q ? atan2((q.z - CZ) / RZ, (q.x - CX) / RX) : -1, ve = q ? paso(-0.1, 0.5, a) * (1 - paso(2.5, 3.1, a)) * sentado : 0, hacia = q ? tope(gira(0, atan2(q.x - sx, q.z - sz) - sr, 1), -0.95, 0.95) : 0, e = q && otro.casa.hace.en(t), v = e ? e.u - e.anda : 0, enfrente = Math.hypot((q?.x ?? 99) - px, (q?.z ?? 99) - pz) < 2.6;
    const pasitos = y > 0 ? 4 * g * (1 - g) : seno(VOLTEA[0], VOLTEA[1], x);
    const suyo = y > 0 ? 1 - paso(REGRESA[1] - 0.2, YA, y) : paso(VA[0], VA[0] + 0.8, x), queda = 1 - suyo;
    return trota({
      anda: Math.max(queda * h.anda, va, 0.5 * pasitos), zanco: h.zanco + (anduvo * largo) / (0.577 * L), prepara: queda * h.prepara + (y > -1 ? seno(BAJA[0] - 0.4, BAJA[0] + 0.15, y) : seno(SUBE[0] - 0.4, SUBE[0] + 0.12, x)),
      sienta: sentado, patalea: sentado, cola: suyo * (0.35 + 0.65 * ve), gira: queda * h.gira + ve * hacia, saluda: enfrente ? sentado * entre(1, 1.5, 2.9, 3.5, v) : 0, brazo: 1, cielo: 0.12 * sentado, mece: sentado * (0.18 * sin(t * 1.3) + 0.3 * ve * sin(t * 6)), ladea: 0.06 * sentado * sin(t * 0.8),
    });
  };
  hace.donde = corre.donde;
  return hace;
}
