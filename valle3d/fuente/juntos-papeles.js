// (767) El papel de Puppy en los ratos en que nadie corre: cada uno hace algo suyo, y es de felpa. Todo sale del segundo del rato, así que nada se guarda. No se dibuja nada.
// `c`, el segundo del rato; `dura`, lo que dura; `u`, hace cuánto llegó él; `q`, cuánto falta para que se vaya. Devuelven lo mismo que un gesto de los tres (tres-lugares.js), y `en`, si además camina.
import { L, pasos, tramo } from './juegos-base.js';
import { TOMA as V } from './gestos.js';
import { SITIO } from './juntos-lugares.js';
import { capas, entre, pez } from './tres-lugares.js';
import { mezcla, paso } from './util.js';

/** Señala con el bracito bien abierto: sus orejas tapan lo que va pegado a la cabeza. Con la de la izquierda, que es la que se ve cuando está de espaldas. */
const AHI = { en: [48, 68, 14], dedos: [0.75, 0.6, 0.3], palma: [-0.4, -0.3, 0.6], polo: [46, 40, 0] };
const { max, sin } = Math, dos = (...l) => [capas(...l), capas(...l)];
/** `n` brinquitos desde el segundo `a`. */
export const brinquitos = (a, n, w) => (w > a && w < a + 0.62 * n ? ((w - a) % 0.62) / 0.62 : 0);
/** Por la orilla, detrás del pescado: de su sitio hasta donde cayó, y de regreso. */
const ORILLA = [35.6, 101.3, 2.3], HASTA = [37.5, 101.9], CORRE = pasos((w) => { const k = tramo(0, 1, 8.5, 10.2, w) - tramo(0, 1, 17, 19.6, w); return [mezcla(ORILLA[0], HASTA[0], k), mezcla(ORILLA[1], HASTA[1], k), ORILLA[2]]; }, 30, L.peluche);

/** Junto a ellos, si no hay nada mejor que hacer: los mira a uno y a otro moviendo la cola, olfatea, y de contento brinca. */
export function acompana(c) {
  const u = c % 26, mira = entre(1.5, 2.6, 7, 8.2, u), otro = entre(8, 9.2, 12, 13.2, u), huele = entre(14, 15, 18.6, 19.6, u), si = entre(20.4, 21, 23.6, 24.4, u);
  return { cola: 0.45 + 0.55 * max(mira, si), gira: 0.6 * mira - 0.55 * otro + 0.25 * huele * sin(u * 2.2), baja: 0.42 * huele + 0.06 * sin(u * 9) * huele, cielo: 0.14 * max(mira, si), ladea: 0.12 * otro + 0.05 * sin(c * 0.7), mece: 0.2 * sin(c * 0.9) + 0.45 * si * sin(c * 7), prepara: 0.5 * entre(20.6, 20.9, 21, 21.3, u), brinca: brinquitos(21.05, 3, u), manos: dos([V.panza, 0.7 * otro], [V.sube, 0.85 * si]) };
}

/** «¡Salud!». El pequeño se vuelve al estornudo de Puppy, que le contesta
 * con la otra pata. Al inclinar la cabeza los dos se ponen de acuerdo.
 * La pareja termina cada vuelta antes de llevar la carta a la escuela. */
export function salud(chico, puppy, s, inicio) {
  if (chico?.g?.r !== 'cartero' || puppy?.g?.r !== 'cartero') return;
  const u = (s - inicio) % 25;
  if (u < 8 || u > 24 || s - u + 7 < max(chico.g.t0, puppy.g.t0) || s - u + 25 > Math.min(chico.g.t1, puppy.g.t1)) return;
  const responde = ({ p, H, L }, lado, tarda, giro, saludo) => {
    // Girar con pasos cortos. La pata de fuera no se cruza con la cara de su amigo.
    const mira = (t) => entre(8.1 + tarda, 9.6 + tarda, 21.6, 23.5, t);
    const k = mira(u), dice = entre(saludo - 1, saludo, saludo + 0.8, saludo + 1.8, u);
    const si = entre(18.2, 19, 20.4, 21.2, u);
    p[3] += giro * k;
    H.zanco = 1.525 * giro * k / L;
    H.anda = Math.abs(mira(u + 0.12) - mira(u - 0.12)) * 1.65;
    H.gira = mezcla(H.gira ?? 0, lado * 0.64, k);
    H.ladea = mezcla(H.ladea ?? 0, lado * (0.16 - 0.14 * dice), k);
    H.baja = mezcla(H.baja ?? 0, 0.08 + si * (0.1 + 0.1 * sin(6 * u)), k);
    H.saluda = max(H.saluda ?? 0, dice);
    H.brazo = -lado;
  };
  responde(chico, -1, 0, -0.74, 11.4);
  responde(puppy, 1, 2.5, 1.05, 15.2);
}

export const SUYO = {
  /** La siesta: bosteza, se sienta en el pasto junto a los chicos y se duerme. Sueña que cocina: se le mueve la cola. */
  siesta(c, _dura, u, q) {
    const s = paso(5.2, 6.8, u) * paso(1.8, 3.4, q), ya = paso(11, 15, u) * paso(9, 13, q), bosteza = max(entre(2, 3, 4.2, 5, u), entre(5, 6, 7.4, 8.4, q)), ve = entre(7, 8, 9.6, 10.8, u);
    return { sienta: s, duerme: max(ya, 0.86 * bosteza), baja: ya * (0.36 + 0.045 * sin(c * 1.15)), ladea: 0.2 * ya, cielo: 0.25 * bosteza, gira: 0.5 * ve, cola: 0.45 * (1 - ya) + 0.4 * ve + 0.5 * ya * entre(61, 62, 66, 67.5, c % 90), mece: 0.05 * sin(c * 1.15), manos: dos([V.panza, ya], [V.sube, 0.8 * entre(5.6, 6.6, 7.6, 8.6, q)]) };
  },
  /** El gato: olfatea, lo encuentra antes que nadie, mueve la cola y lo enseña. Nadie le hace caso, hasta que el chiquitín también lo ve. */
  gato(c, dura) {
    const v = c < dura - 4 ? c % 44 : 0, huele = max(entre(0.8, 1.8, 7.4, 8.4, v), entre(35.6, 36.6, 41, 42, v)), ve = entre(8.6, 10.4, 16, 17.8, v), dice = entre(18, 18.8, 21, 21.8, v), nada = entre(22, 22.8, 24.4, 25.2, v), si = entre(25.4, 26.2, 33, 34, v);
    return { rumbo: SITIO.gato.mira * ve, cielo: 0.7 * ve + 0.12 * si, baja: 0.42 * huele + 0.06 * huele * sin(v * 9), gira: 0.5 * huele * sin(v * 1.5) + 0.12 * ve - 0.7 * dice + 0.3 * nada * sin(v * 6), ladea: 0.16 * nada, cola: 0.35 + 0.65 * max(ve, si), mece: 0.45 * si * sin(v * 7), prepara: 0.5 * max(entre(11, 11.4, 11.5, 11.8, v), entre(26.2, 26.6, 26.7, 27, v)), brinca: brinquitos(11.5, 3, v) + brinquitos(26.7, 4, v),
      manos: [capas([AHI, entre(12.6, 13.4, 15.4, 16.2, v) + 0.9 * dice], [V.sube, 0.85 * si], [V.abre, 0.9 * nada]), capas([V.panza, 0.6 * dice], [V.sube, 0.85 * si], [V.abre, 0.9 * nada])] };
  },
  /** La pesca: cuando el pescado salta de la cubeta, corre por la orilla a ver dónde cayó, brinca y lo enseña. */
  pesca(c, dura) {
    const { w, toca } = pez(c, dura), n = acompana(c);
    if (!toca) return n;
    const k = paso(7.4, 8.2, w) * (1 - paso(20, 21, w)), ve = entre(8.1, 8.5, 15.4, 16.4, w), ahi = entre(12.8, 13.5, 15.4, 16.2, w), H = {};
    const h = { cola: 1, cielo: 0.1 * ve, gira: 0.35 * entre(10.2, 10.8, 15.4, 16.4, w), mece: 0.4 * entre(10.4, 10.8, 12.4, 12.8, w) * sin(w * 8), prepara: 0.5 * entre(10.3, 10.6, 10.7, 11, w), brinca: brinquitos(10.7, 3, w), baja: 0.4 * entre(16, 16.8, 19, 20, w), ladea: 0, manos: null };
    for (const x in h) if (x !== 'manos') H[x] = mezcla(n[x] ?? 0, h[x], k);
    H.brinca = k < 1 ? 0 : h.brinca;
    H.manos = [0, 1].map((i) => capas(...(n.manos[i]?.capas ?? []).map(([p, x]) => [p, x * (1 - k)]), [V.sube, 0.9 * entre(10.4, 10.9, 12.3, 12.8, w)], [i ? V.panza : AHI, (i ? 0.6 : 1) * ahi]));
    H.en = CORRE.en(w);
    return H;
  },
  /** La escuela: él también se mide. Se pone la patita al ras, muy derechito… y sale lo mismo que ayer, que es de felpa. Le da igual. */
  escuela(c) {
    const v = c % 24, mide = entre(1, 1.9, 7.4, 8.2, v), igual = entre(8.4, 9.2, 12, 13, v), feliz = entre(13.4, 14, 17, 17.8, v), ve = entre(18.4, 19.4, 22.4, 23.4, v);
    return { cola: 0.3 + 0.7 * max(feliz, ve), cielo: 0.1 * mide + 0.14 * feliz, baja: 0.14 * igual, ladea: 0.2 * igual, gira: 0.22 * igual * sin(v * 2.4) - 0.8 * ve, mece: 0.2 * sin(c * 0.9) * (1 - mide) + 0.45 * feliz * sin(v * 7), prepara: 0.5 * entre(13.5, 13.9, 14, 14.3, v), brinca: brinquitos(14, 4, v), manos: [capas([V.abre, 0.85 * igual], [V.sube, 0.85 * feliz]), capas([V.asombra, mide], [V.abre, 0.85 * igual], [V.sube, 0.85 * feliz])] };
  },
  /** El paquete: lo huele de lejos, le pica la nariz y estornuda. Se sacude y queda feliz. */
  cartero(c) {
    const v = c % 25, huele = entre(1, 2, 5, 5.8, v), pica = entre(5.4, 7.6, 7.7, 7.95, v), achis = entre(7.7, 8, 8.2, 9, v), sacude = entre(8.8, 9.4, 10.6, 11.4, v), feliz = entre(12, 12.8, 17, 18, v);
    return { cola: 0.35 + 0.65 * max(huele, feliz), cielo: 0.5 * pica + 0.12 * feliz, baja: 0.36 * huele + 0.05 * huele * sin(v * 9) + 0.5 * achis, duerme: 0.7 * pica + 0.95 * achis, gira: -0.45 * huele + 0.3 * sacude * sin(v * 8) - 0.5 * entre(12.4, 13.2, 15, 16, v), ladea: 0.05 * sin(c * 0.7), mece: 0.2 * sin(c * 0.9), prepara: 0.6 * achis, brinca: 0.5 * brinquitos(8, 1, v), manos: dos([V.boca, 0.8 * max(pica, achis)], [V.panza, 0.7 * feliz]) };
  },
};
