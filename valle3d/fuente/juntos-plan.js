// (766) Puppy y el más chico, detrás de los tres hermanos: por dónde van de un rato a otro, cuándo salen y cuándo llegan. Los tres no cambian por ellos: se lee su plan (tres-plan.js) y se acomodan, sin pisarle los talones a nadie. El guía va
// adelante; Puppy va y viene entre ellos; el más chico se queda atrás y da carreritas para alcanzarlos. Aquí no se dibuja nada.
import { abs, ceil, floor, hypot, max, min, round } from './juegos-base.js';
import { paseo } from './camina.js';
import { enJuego, L, pasos, va as enSuJuego } from './juegos.js';
import { caminoSuyo, R, SITIO } from './juntos-lugares.js';
import { ATAJO, dentroDe, DETRAS, enPuerta, entre, llegada, pisoAbajo, POR, porDetras, RATOS, rodea } from './tres-lugares.js';
import { donde } from './tres-plan.js';
import { mezcla, paso, tope } from './util.js';

export const TRES = ['guia', 'camisita', 'chiquitin'];
const H = 3600;
/** Cada cuánto se mira si se topa con alguien, y cada cuánto se apunta por dónde va. */
const CADA = 0.3, PASITO = 0.1;
/** Lo más que corren, y cuánto después que los tres quieren llegar. */
const CORRE = 2.05, LUEGO = { peluche: 0.8, peque: 2.2 };

/** Cuánto lleva andado de `D` metros cada décima de segundo, si tarda `T`: el más chico se atrasa y corre; Puppy se adelanta, se para a ver y se regresa por su amigo. */
function ritmo(q, D, T) {
  const n = max(2, ceil(T / PASITO)), prisa = paso(1.45, 1.8, D / T), l = [0], veces = T > 40 ? [0.27, 0.62] : T > 17 ? [0.42] : [];
  for (let i = 1; i <= n; i++) {
    const u = (i - 0.5) * PASITO, orilla = paso(0, 0.7, u) * paso(0, 0.9, T - u);
    let v = 1;
    if (q === 'peque') v = mezcla(0.6 + 1.25 * entre(5, 5.7, 7.8, 8.6, (u + 2) % 8.6), 1, prisa);
    else for (const a of veces) { const w = u - a * T; v += 0.75 * entre(0, 0.5, 2.4, 2.9, w) - 1 * entre(2.5, 3, 6.6, 7.2, w) - 0.95 * entre(3.9, 4.4, 5.6, 6, w) + 0.5 * entre(6.9, 7.5, 9.5, 10.5, w); }
    // Si ya va al trote, acorta la vuelta que da Puppy para buscar al pequeño.
    if (q === 'peluche') v = mezcla(v, 1, 0.4 * prisa);
    l.push(l[i - 1] + v * orilla);
  }
  const k = D / l[n];
  return l.map((v) => v * k);
}
const enLista = (l, u) => { const f = tope(u / PASITO, 0, l.length - 1.001), i = floor(f); return mezcla(l[i], l[i + 1], f - i); };

/** Dónde están los tres cada `CADA` segundos, de `a` a `b`; nada, si no se ven o son de la otra talla. */
function losTres(plan, a, b) {
  const n = ceil((b - a) / CADA), S = TRES.map((q) => Array.from({ length: n + 1 }, (_, i) => { const { g, d } = donde(plan, q, a + i * CADA); return !d || g.talla !== 'abajo' || dentroDe(d.x, d.z) ? null : [d.x, d.z]; }));
  return S.map((l, i) => ({ q: TRES[i], en: (s) => l[tope(round((s - a) / CADA), 0, n)] }));
}
/** Ese camino, sin pasarle encima a quien ya está parado en `sitios`, [x, z, cuánto aire]: por donde queda más cerca se abre, y sigue. */
function esquiva(P, sitios) {
  const l = P.slice(1).reduce((q, b, i) => { const a = P[i], n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.5)); for (let k = 1; k <= n; k++) q.push([mezcla(a[0], b[0], k / n), mezcla(a[1], b[1], k / n)]); return q; }, [P[0]]), fin = l.at(-1);
  for (const [x, z, a0] of sitios) {
    const a = min(a0, hypot(fin[0] - x, fin[1] - z) - 0.02), i = l.reduce((m, p, j) => (hypot(p[0] - x, p[1] - z) < hypot(l[m][0] - x, l[m][1] - z) ? j : m), 0);
    if (hypot(l[i][0] - x, l[i][1] - z) >= a) continue;
    const p = l[max(0, i - 1)], q = l[min(l.length - 1, i + 1)], d = hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, nz = (q[0] - p[0]) / d, lado = (l[i][0] - x) * nx + (l[i][1] - z) * nz < 0 ? -1 : 1;
    for (let j = 1; j < l.length - 1; j++) { const [u, v] = [l[j][0] - x, l[j][1] - z], n = u * nx + v * nz, w = u * nz - v * nx; if (w * w + n * n < a * a || (abs(w) < a && n * lado < 0 && abs(n) < a)) { const m = lado * Math.sqrt(max(0, a * a - w * w)) - n; l[j] = [l[j][0] + nx * m, l[j][1] + nz * m]; } }
  }
  return l;
}
/** De un sitio a otro. `puntos`: el camino; `r0` y `r1`: hacia dónde mira al salir y al llegar; `sale`: lo más pronto; `llega`: cuándo querría llegar; `otros`: con quién no se puede topar; `espera`: cuánto puede tardarse en salir. */
function camina(q, puntos, { r0, r1, sale, llega, otros, tu, estan = [], espera = 45, ya }) {
  const P = paseo(esquiva(rodea(puntos, tu), estan), 1), D = P.largo, dentro = ([x, z]) => dentroDe(x, z);
  let mejor = null;
  // Si falta mucho, no se van solos adelante: esperan a que pasen los tres. (`ya`: el que les queda en el camino se quita antes.)
  const t1 = ya !== undefined ? sale : max(sale, llega - D / 1.15);
  for (let t0 = t1; t0 < t1 + espera; t0 += 0.4) {
    const T = tope(llega - t0, D / CORRE, D / 0.85) || 1, l = ritmo(q, D, T);
    let falta = 0;
    for (let u = 0; u <= T + 1 && falta < (mejor?.falta ?? 99); u += CADA) {
      const p = P.punto(enLista(l, u));
      if (dentro(p)) continue;
      for (const o of otros) {
        const e = o.en(t0 + u);
        if (!e) continue;
        const aire = 0.45 * (L[q] + L[o.q]), cabe = min(r0 !== undefined && u < 1.5 ? hypot(puntos[0][0] - e[0], puntos[0][1] - e[1]) - 0.05 : 99, r1 !== undefined && u > T - 1.5 ? hypot(puntos.at(-1)[0] - e[0], puntos.at(-1)[1] - e[1]) - 0.05 : 99);
        falta = max(falta, min(aire, cabe) - hypot(p[0] - e[0], p[1] - e[1]));
      }
    }
    if (!mejor || falta < mejor.falta - 0.02) mejor = { t0, T, l, falta };
    if (mejor.falta <= 0.03) break;
  }
  const { t0, T, l } = mejor, antes = r0 === undefined ? 0 : 0.5, luego = r1 === undefined ? 0 : 0.9;
  let V = null, puerta = '', abre = null;
  for (let u = 0; u < T; u += CADA) { const c = enPuerta(...P.punto(enLista(l, u))); if (c) { puerta = c; abre ??= t0 + antes + u - 1; } else if (abre && !V) V = t0 + antes + u; }
  const portones = puerta ? [[puerta, abre, V ?? t0 + antes + T]] : [];
  V = null;
  return {
    q, t0, t1: t0 + antes + T + luego, falta: mejor.falta, portones, largo: D, T,
    /** Solo el punto, para que el que sigue no se le encime. */
    en: (s) => { const p = P.punto(enLista(l, s - t0 - antes)); return dentro(p) ? null : p; },
    /** Todo lo demás se apunta la primera vez que se le ve. */
    ve(s) {
      V ??= pasos((u) => [...P.punto(enLista(l, u - antes)), u < antes + T / 2 ? r0 ?? 0 : r1 ?? 0], antes + T + luego, L[q], false);
      const u = s - t0, d = V.en(u);
      if (dentroDe(d.x, d.z)) return null;
      let y = 0;
      for (let j = -3; j <= 3; j++) { const e = V.en(u + (j * 0.06 * 1.3) / max(0.6, D / T)); y += pisoAbajo(e.x, e.z) / 7; }
      return { ...d, y };
    },
  };
}

/** Por qué puerta entra y sale quien va al rato `r`: la de ese rato, la bodega o, si viene de la cocina o «Tú» está ahí mismo, detrás de las casas: [desde qué cruce sigue el camino, los puntos de adentro hacia afuera]. */
const puerta = (r, tu, cocina) => { const p = POR[RATOS[r]?.por]; return p ? ['', [p.dentro, ...p.puerta, ...p.via]] : cocina || porDetras(tu) ? ['detras', [DETRAS]] : ['bodega', [ATAJO.dentro, ...ATAJO.puerta]]; };
const entrada = (r, tu, q, cocina) => { const [cruce, P] = puerta(r, tu, cocina); return [...P, ...(cruce ? caminoSuyo(cruce, r, q) : R[r].entra[q]), R[r].estan[q]]; };
const salida = (r, tu, q) => { const [cruce, P] = puerta(r, tu); return [R[r].estan[q], ...(cruce ? caminoSuyo(r, cruce, q) : R[r].sale[q]), ...P.reverse()]; };
/** A dónde van ellos cuando los tres van a `r`: a lo mismo, si ahí tienen sitio; a la cocina, detrás de las casas, si ya es hora de almorzar; si no, a su tablado. */
const destino = (r, q) => (SITIO[r]?.en[q] ? r : r === 'comen' ? 'cocina' : 'casa');
/** Cuando los tres suben, ellos se les adelantan estos segundos, primero el más chico: arriba no caben todos a la vez por la trampilla. */
const ADELANTE = { peluche: -28, peque: -44 };
/** (768) Puppy, cuando lo suyo es otra cosa: cuántos segundos antes de cocinar en la plaza baja de su tablado, y cuántos después de recoger vuelve; cuánto antes de la cena baja por la charola, y cuánto después de guardarla sube. En medio, menos de un minuto sin verlo. */
const ANTES = 32, LUEGO_SUBE = 40, POR_LA_CENA = 78, GUARDA = 58, FIN = 24 * H + 99;
/** (768) Los viajes de los tres y, además, el paso de un juego al que sigue: como no se mueven de la ronda, su plan no lo apunta. */
const conJuegos = ({ viajes, ratos }) => { const l = Object.keys(ratos).filter((r) => RATOS[r].prado), pega = l.flatMap((b) => { const { c0 } = ratos[b], a = l.find((r) => abs(ratos[r].c0 + ratos[r].dura - c0) < 1); return a ? [[c0, c0, b, a, []]] : []; }); return [...viajes, ...pega].sort((x, y) => x[0] - y[0]); };

/**
 * El día de uno de los dos: [{ en, t0, t1 }…]. `en`: `casa`, en el tablado; `baja` y `sube`, por la trampilla; `mesa`, el almuerzo; `anda`, de camino (`w`); y `rato`, en su sitio de ese rato (`r`). En lo que falta no se le ve.
 * `desde`: el segundo en que llegó el archivo, si el valle ya estaba a la vista; `otro`: el día del otro, para no topárselo; `baja`, `sube`: lo que tarda por la trampilla; `mesa`: [cuándo sale a almorzar, cuándo acaba].
 */
export function diaDe(q, plan, desde, otro, { baja, sube, mesa }) {
  const V = conJuegos(plan), tu = plan.tu ?? 0, l = [], chico = q === 'peque', hora = (v, cual, n = 1) => { const e = v[4]?.filter(([x]) => cual.includes(x)); return v[0] + (n ? e?.at(-1)?.[2] : e?.[0]?.[1]) || v[0]; };
  /** De qué hora a qué hora lo pone la plaza o la cena, y no este plan. */
  const [fuego, apaga] = chico ? [] : (plan.fogon ?? []).map((h) => h * H), cena = !chico && plan.ratos.cenan, sirve = cena ? [cena.c0 - POR_LA_CENA, cena.c0 + cena.dura + GUARDA] : [FIN, 0], ocupado = (s) => (s > fuego - ANTES && s < apaga + LUEGO_SUBE) || (s > sirve[0] && s < sirve[1]);
  let en = 'cocina', t = desde, i = 0;
  const pon = (x) => { if (en !== 'cocina') l.at(-1).t1 = x.t0; l.push(x); t = x.t1; en = 'cocina'; }, queda = (r) => { l.push(SITIO[r] ? { en: 'rato', r, t0: t, t1: FIN } : { en: r, t0: t, t1: FIN }); en = r; };
  const anda = (v, puntos, op) => { const w = camina(q, puntos.map(([x, z]) => [x, z]), { ...op, tu, otros: [...(v.tres ??= losTres(plan, v[0] - 3, v[1] + 75)), ...(otro ? [{ q: otro.q, en: (s) => dondeVa(otro, s) }] : [])] }); pon({ en: 'anda', t0: w.t0, t1: w.t1, w }); };
  const porTrampilla = (cual, t0) => pon({ en: cual, t0, t1: t0 + (cual === 'baja' ? baja : sube) }), almuerza = () => { if (chico && mesa[1]) l.push({ en: 'mesa', t0: mesa[0], t1: mesa[1] }); t = max(t, mesa[1] + 2); };
  /** Por la trampilla no caben dos: cuándo la usa el otro en ese viaje. */
  const suyo = (cual, s) => otro?.find((g) => g.en === cual && g.t1 > s && g.t0 < s + 200);
  /** Arriba, el sitio del más chico está más allá que el de Puppy: sube él primero, y Puppy lo deja pasar. Si no le da tiempo, después, con Puppy ya sentado. */
  const subir = (s, puppy) => (!chico ? alAire(s, 24) + 11 : alAire(puppy && s > puppy - 5 ? max(s, puppy + 17) : s, 9));
  /** Cuando los tres acaban de llegar, el chiquitín de pie tapa el paso: suben antes que ellos o, si ya no da tiempo, cuando se sienten. */
  const alAire = (s, largo) => { const i = V.findLastIndex((v) => v[2] === 'arriba' && (v[4]?.find(([x]) => x === 'salta') ? v[0] + v[4].find(([x]) => x === 'salta')[1] : v[0]) < s + largo), v = V[i + 1]; return i >= 0 && v && s < v[1] + 6 ? v[1] + 6 : s; };
  /** Quién está ya en ese rato cuando él llega: los tres y, si es el más chico, Puppy. */
  const parados = (r) => [...TRES, ...(chico ? ['peluche'] : [])].flatMap((x) => { const p = x === 'peluche' ? R[r].estan[x] : RATOS[r].estan[x]; return p ? [[p[0], p[1], 0.45 * (L[q] + L[x]) + 0.12]] : []; });
  const mira = (r) => R[r].estan[q][2], por = (r) => R[r].por ?? '';
  if (desde > 0 && ocupado(desde)) i = V.length;
  else if (desde > 0) {
    // El valle ya estaba a la vista: llega por donde llegan todos, y no de golpe.
    i = V.findIndex((v) => v[0] > desde); if (i < 0) i = V.length;
    const v = V[i - 1], r = v?.[2], va = v ? destino(r, q) : 'casa';
    if (r === 'comen' && desde < mesa[1]) almuerza();
    else if (SITIO[va] && (V[i]?.[0] ?? FIN) - desde > 100) { anda(v, entrada(va, tu, q), { r1: mira(va), sale: desde + 1, llega: 0, estan: parados(va) }); queda(va); }
    else if (va === 'casa') { porTrampilla('sube', subir(desde + 1, suyo('sube', desde)?.t0)); queda('casa'); }
  } else queda('casa');
  for (; i < V.length; i++) {
    const v = V[i], [sale, llega, r] = v, va = destino(r, q), de = en, pronto = max(sale + (r === 'arriba' ? ADELANTE[q] : 0.6), t), aqui = SITIO[en] ? en : '';
    if (ocupado(sale)) break; // ya está con la cena
    if (va !== en) {
      if (aqui && SITIO[va] && R[aqui].estan[q] === R[va].estan[q]) { t = pronto; l.at(-1).t1 = t; queda(va); continue; } // de un juego a otro, sin moverse de la ronda
      if (aqui && SITIO[va] && por(aqui) === por(va)) { const ya = (llegada(aqui, va, R).antes ?? SITIO[aqui].seVa)?.[q], antes = ya ?? (chico ? 0 : SITIO[aqui].antes ?? 0); anda(v, [R[aqui].estan[q], ...caminoSuyo(aqui, va, q), R[va].estan[q]], { r0: mira(aqui), r1: mira(va), sale: pronto - antes, llega: llega + LUEGO[q] - (ya === undefined ? 1.5 : 3) * antes, estan: ya === undefined ? parados(va) : [], ya }); queda(va); continue; }
      const ya = va === 'cocina' ? SITIO[aqui]?.adelanta ?? 0 : 0;
      if (aqui) anda(v, va === 'cocina' && !por(aqui) ? [R[aqui].estan[q], ...caminoSuyo(aqui, 'detras', q)] : salida(aqui, tu, q), { r0: mira(aqui), sale: max(pronto - ya, l.at(-1).t0), llega: hora(v, ['entra']) - ya + (r === 'arriba' ? ADELANTE[q] + 2 : 1.5), estan: r === 'arriba' || ya ? parados(aqui) : [] });
      else if (en === 'casa') porTrampilla('baja', max(t, r === 'comen' ? mesa[0] - (chico ? 3 : 5) - baja : chico ? max(hora(v, ['hoyo']) + 1.6, (suyo('baja', sale)?.t1 ?? 0) + 1.2 - baja) : hora(v, ['hoyo']) - 1.5)); // cuando ya brincó el último de los tres; el más chico, después de Puppy
      if (SITIO[va]) { anda(v, entrada(va, tu, q, de === 'cocina'), { r1: mira(va), sale: max(t + 0.8, hora(v, ['sale', 'baja'], 0)), llega: llega + LUEGO[q] + (SITIO[va].tarda ?? 0), estan: parados(va) }); queda(va); }
      else if (va === 'casa') { porTrampilla('sube', subir(t + 2.5, suyo('sube', sale)?.t0)); queda('casa'); }
    }
    if (r === 'comen') almuerza();
  }
  const d = Object.assign(l, { q });
  if (!chico) {
    const baja1 = (s) => { porTrampilla('baja', max(t + 5, s)); }, sube1 = (s) => { porTrampilla('sube', max(t, s)); queda('casa'); };
    /** A media tarde, con el juego empezado: se va en un descanso, cuando ya no cabe otra vuelta antes de encender el fogón, y los demás siguen. (832) Si no es un juego, ellos ni se mueven: se va a su hora. */
    const seVa = () => {
      const r = en, J = RATOS[r], juega = J.prado || J.plaza, { c0, dura } = plan.ratos[r], desde1 = t + 0.6 - c0, u = (s) => enJuego(r, s - c0, dura, desde1).u;
      const P = [R[r].estan[q], ...(por(r) ? puerta(r, tu)[1].toReversed() : caminoSuyo(r, 'detras', q))], largo = P.reduce((n, p, i) => n + (i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
      let s = fuego - (juega ? 45 : max(45, largo / CORRE + 20));
      if (juega) {
        while (s > t && u(s) >= u(s - 0.5)) s -= 0.5; // aquí empieza la última vuelta: se va en el descanso de antes, que todos están en su sitio
        s = max(t + 1, s - 5.5);
      }
      anda({ 0: s, tres: [...TRES, 'peque'].map((q) => ({ q, en: juega ? (x) => { const e = enSuJuego(r, q, x - c0, dura, desde1); return [e.x, e.z]; } : () => { const [a, b] = (q === 'peque' ? R[r] : J).estan[q], [x = a, , z = b] = J.asiento?.[q] ?? []; return [x, z]; } })) }, P, { r0: mira(r), sale: s, llega: s + (juega ? 30 : largo / CORRE + 2), espera: 2, estan: [...parados(r), [...R[r].estan.peque.slice(0, 2), 2]] });
    };
    // Lo que sigue ya no depende de los tres: cocina en la plaza, si se le va a ver; vuelve con su amigo; baja por la charola, y al final sube a dormir.
    if (fuego && t < apaga) {
      if (en === 'casa') baja1(fuego - ANTES); else if (SITIO[en] && t < fuego) seVa();
      t = apaga + LUEGO_SUBE;
      if (sirve[0] - t > 300) sube1(t);
    }
    if (en === 'casa' && t < sirve[0] - 60) baja1(sirve[0]);
    if (en !== 'casa') sube1(t < sirve[1] ? sirve[1] : t);
  }
  return d;
}
/** El tramo en que está en el segundo `s`, o nada si no se le ve. */
export const tramoDe = (d, s) => { const x = d.find((g) => s < g.t1); return x && s >= x.t0 ? x : null; };
/** El punto en que anda, [x, z], o nada. */
const dondeVa = (d, s) => { const x = tramoDe(d, s); return x?.w ? x.w.en(s) : x?.r ? R[x.r].estan[d.q] : null; };
