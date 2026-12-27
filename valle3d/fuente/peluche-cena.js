// (731) La cena de los tres hermanos, de 18:50 a 19:20. El puppy chef sale de detrás de las casas con la charola, entra en la bodega, sube por la trampilla y se para en la almohada del chiquitín, que ya le hicieron lugar. Los tazones pasan
// de mano en mano: de la charola al chiquitín, de él al guía y del guía al de la camisita. Comen los cuatro, le devuelven los tazones por el mismo camino y baja. Todo sale del reloj; el final es el principio al revés, menos la vuelta que da
// para bajar de frente. Si el archivo llega con la cena empezada, sube en ese momento.
import * as T from 'three';
import { entre as funde } from './camina.js';
import { charola, SITIOS } from './chef.js';
import { TOMA as V } from './gestos.js';
import { oso } from './osos.js';
import { CENA, MIDE, SALE } from './peluche-lugares.js';
import { ABRAZA, agarra, alComer, BASE, capas, conCuchara, cucharada, desdeEl, entre, hacia, hecho, nivel, seno, TROMPA, vajilla } from './peluche-manos.js';
import { caminoDe, dentroDe, enPuerta, porDetras, RATOS, rodea, TALLA } from './tres-lugares.js';
import { anda, enTramo } from './tres-plan.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, cos, hypot, max, sin } = Math, FUERA = 1e9;

// ── Los tiempos, en segundos desde que empieza ──
/** Se arriman, uno detrás de otro; se abre la trampilla; sube; se para en la almohada; se sienta. `MAS`: lo que tarda de más donde la trampilla queda más lejos. */
const ARRIMA = { camisita: 1.6, guia: 1.95, chiquitin: 2.3 }, LARGO = hypot(CENA.puff[0] - CENA.sube[2][0], CENA.puff[2] - CENA.sube[2][2]), MAS = 0.75 * max(0, LARGO - 2.1), ABRE = [3.2, 3.9, 9.6 + MAS, 10.3 + MAS], SUBE = [3.9, 7.7], PISA = [7.7, 9.4 + MAS], SIENTA = [10.4 + MAS, 11.6 + MAS], SUYO = [23.6 + MAS, 24.6 + MAS];
/** Cuándo suelta el cachorrito cada tazón, y cuánto lo tiene cada uno antes de pasarlo. */
const DA = { camisita: 13.6 + MAS, guia: 17.2 + MAS, chiquitin: 20.8 + MAS }, PASO = 2.6, FILA = ['chiquitin', 'guia', 'camisita'];
/** Desde cuándo comen; y lo menos que debe quedar de cena para que valga la pena subir. */
const COMEN = 27.4 + MAS, POCO = 90;
/** Lo que mide cada tazón, en metros de radio, ya en sus manos. En la charola van más chicos: crecen un poquito cada vez que cambian de patita. */
const TAZON = { guia: 0.5, camisita: 0.42, chiquitin: 0.37, peluche: 0.33 };
/** En qué momentos recibe y pasa cada quien, y de quién es ese tazón. */
const TURNOS = Object.fromEntries(FILA.map((q, i) => [q, FILA.slice(i).map((d) => ({ de: d, toma: DA[d] + PASO * i, pasa: d === q ? FUERA : DA[d] + PASO * (i + 1) })).sort((a, b) => a.toma - b.toma)]));

// ── Las posturas ──
/** La charola, por las dos orillas: de pie, delante de la barriga; sentado, en el regazo. */
const CHAROLA = { p: [0, 31, 38], s: 1.18, regazo: [0, 21.5, 38.5] };
const BORDE = { en: [28.8, 28.6, 33.5], dedos: [-0.15, 0.05, 1], palma: [-0.5, 0.86, 0], polo: [42, 16, 0] }, EN_REGAZO = { ...BORDE, en: BORDE.en.map((v, k) => v + CHAROLA.regazo[k] - CHAROLA.p[k]), polo: [44, 12, -4] };
/** Dónde está sentado cada quien durante la cena. */
const PARADO = Object.fromEntries(FILA.map((q) => { const [x, z, r] = CENA.sitio[q], L = TALLA.arriba[q]; return [q, { p: [x, RATOS.cenan.asiento[q][1] - 0.115 * L, z, r], L }]; }));
PARADO.peluche = { p: CENA.puff, L: MIDE.arriba };
/** Las posturas con que se pasan los tazones: la patita de adentro de quien lo da y la de quien lo recibe, palmas arriba, dedos con dedos. */
const POSES = {};
FILA.forEach((q, i) => {
  const de = i ? FILA[i - 1] : 'peluche', M = CENA.pasan[q], a = PARADO[de], b = PARADO[q], dx = b.p[0] - a.p[0], dz = 0.35 * (b.p[2] - a.p[2]), n = hypot(dx, dz), d = [dx / n, dz / n], junto = 0.028 * (a.L + b.L);
  const pone = (o, lado, sig) => agarra(desdeEl(o.p, o.L, [M[0] + sig * d[0] * junto, M[1] + 0.012 * o.L, M[2] + sig * d[1] * junto], lado), hacia(o.p[3], [-sig * d[0], -sig * d[1]], lado), [0, 1, 0.12], [40, 18, 4]);
  (POSES[de] ??= {}).da = pone(a, -1, -0.5);
  (POSES[q] ??= {}).toma = pone(b, 1, 0.5);
});
/** De la charola: la patita izquierda lo toma de lado y lo levanta por encima de los demás. */
const COGE = Object.fromEntries(FILA.map((q) => {
  const [x, y, z, r] = SITIOS[q], k = CHAROLA.s, [, ty, tz] = CHAROLA.regazo, R = r * k, g = [-x * k + 0.85 * R, ty + y * k + 0.42 * R, tz + z * k];
  return [q, { coge: agarra(g, [-0.5, 0, 0.85], [-1, 0.1, -0.5], [40, 26, 0]), alza: agarra([g[0] + 5, g[1] + 9, g[2] + 3], [-0.35, 0.05, 0.9], [-0.9, 0.45, -0.2], [42, 24, 0]) }];
}));
for (const q in PARADO) Object.assign(POSES[q] ??= {}, conCuchara(TAZON[q], PARADO[q].L, q === 'peluche' ? TROMPA : 0));

// ── Comer ──
/** Cada quien a su paso: cada cuánto se lleva una cucharada, y desde cuándo. */
const RITMO = { guia: [7.4, 0.6], camisita: [5.6, 1.9], chiquitin: [4.7, 0], peluche: [6.3, 2.8] };
/** @param {{ tarde?: boolean }} [op] `tarde`: el archivo llegó con el valle ya a la vista */
export function cena({ tarde = false } = {}) {
  const G = new T.Group(), R = RATOS.cenan, antes = RATOS.descansan.hace, ORDEN = ['peluche', ...FILA];
  G.name = 'cena';
  const s = oso('peluche', { alto: MIDE.arriba, fase: 2.2 });
  Object.assign(s, { quien: 'peluche', nombre: 'Puppy', toque: -9, mirado: -9 });
  const ropa = [s.viste('chef-mandil'), s.viste('chef-gorro')];
  const bandeja = hecho(charola), loza = vajilla(G, ORDEN), { va: lleva, enLaPatita, enElCuerpo } = loza;
  G.add(s.obj, bandeja);
  G.visible = false;
  let desde = tarde ? null : 0, viaje = null;

  /** En qué va la cena: `u`, los segundos desde que empezó o, al final, los que faltan; `fin`, si ya va de vuelta. Nada si no hay. */
  const va = (c, dura) => { const d = desde ?? FUERA; return c < d || dura - d < POCO ? null : c - d < dura - c ? { u: c - d, fin: false, come: c - d - COMEN, queda: dura - c - COMEN } : { u: dura - c, fin: true, come: c - d - COMEN, queda: dura - c - COMEN }; };

  // ── Los tres ──
  /** Las dos patitas de uno de los tres. */
  function patitas(q, u, e, gracias) {
    const P = POSES[q], I = [[V.reposa, 0.85]], D = [[V.reposa, 0.85]];
    for (const { toma, pasa } of TURNOS[q]) {
      const abraza = paso(toma + 0.55, toma + 1.3, u), suelta = paso(pasa - 0.95, pasa - 0.1, u);
      D.push([P.toma, u < toma + 1.3 ? paso(toma - 0.95, toma - 0.1, u) : 0], [ABRAZA, abraza * (1 - suelta)]);
      I.push([ABRAZA, u < pasa ? abraza : 0], [P.da, suelta * (1 - paso(pasa + 0.6, pasa + 1.35, u))]);
    }
    alComer(I, D, P, e);
    I.push([V.panza, gracias]); // el guía da las gracias con la patita en la panza: si saluda, le da al chiquitín
    return [capas(...I), capas(...D)];
  }
  const come = (q, v) => cucharada(RITMO[q], v.come, v.queda);
  /** A quién miran mientras les van pasando los tazones: hacia la derecha (1) o hacia la izquierda (−1). */
  function atento(q, u) {
    let k = 0;
    for (const { toma, pasa } of TURNOS[q]) k += entre(toma - 1.3, toma - 0.5, toma + 0.5, toma + 1.2, u) - entre(pasa - 1.1, pasa - 0.4, pasa + 0.5, pasa + 1.3, u);
    return k;
  }
  const hace = (q) => (c, dura) => {
    const v = va(c, dura), d = antes[q](c, dura);
    if (!v) return d;
    const { u } = v, e = come(q, v), a = paso(ARRIMA[q], ARRIMA[q] + 0.55, u), sube = entre(3.4, 4.2, 11 + MAS, 12.2 + MAS, u), i = FILA.indexOf(q), ojos = atento(q, u), R0 = RATOS.cenan, [x, z, r] = CENA.sitio[q], A = R0.asiento[q], LADO = [0.72, 0.62, 0.7][i];
    const platica = v.come > 0 && v.queda > 0 ? platican(q, v.come) : { gira: 0, rie: 0 }, adios = v.fin ? entre(2.4, 3.6, 8.2, 9.4, u) : 0, comiendo = e.w1;
    const mira = sube * (v.fin ? 0.75 : 0.62) * (1 - abs(ojos)) + (ojos < 0 ? 0.7 * LADO : q === 'chiquitin' ? 0.42 : 0.6) * ojos;
    const h = {
      sienta: 1, patalea: [0.75, 0.1, 0.55][i] * (1 - 0.4 * comiendo) + 0.3 * platica.rie,
      gira: mira * (1 - comiendo) + platica.gira * (1 - e.e), baja: 0.2 * abs(ojos) + (i === 1 ? 0.5 * adios * seno(3, 8.6, u) : 0) + comiendo * (0.34 * (1 - e.e) * (1 - abs(platica.gira)) + 0.12 * e.e), cielo: sube * 0.12 * (1 - abs(ojos)) + 0.1 * e.mastica,
      ladea: 0.05 * sin(c * 0.5 + i) + 0.05 * e.mastica * sin(c * 5.2), mece: 0.22 * sin(c * 0.8 + i * 2) * (1 - 0.5 * comiendo) + 0.45 * platica.rie * sin(c * 7.4),
      saluda: i === 1 ? 0 : adios, brazo: -1, manos: patitas(q, u, e, i === 1 ? adios : 0), carga: u > TURNOS[q][0].toma - 1,
      corre: [(x - A[0]) * a, 0.34 * seno(0, 1, a) + 0, (z - A[2]) * a, (r - R0.estan[q][2]) * a],
    };
    const k = paso(0, 1.6, u);
    return k < 1 ? { ...funde(d, h, k), sienta: 1, corre: h.corre } : h;
  };
  /** Entre cucharada y cucharada platican: cada rato uno voltea a ver al de al lado y se ríen. */
  function platican(q, c) {
    const N = 26, n = Math.floor(c / N), w = c - n * N, par = n % 3, rie = entre(15.6, 16.4, 19, 20, w), P = { chiquitin: [0.75, -0.6, 0.2], guia: [0.5, 0.62, -0.62], camisita: [0.6, 0.55, 0.62], peluche: [-0.6, -0.7, -0.5] }[q][par], b = { chiquitin: 0, guia: 0.5, camisita: 0.9, peluche: 0.3 }[q];
    return { gira: P * entre(13.4 + b, 14.4 + b, 20 + b, 21.2 + b, w), rie: rie * (q === 'guia' ? 0.8 : 1) };
  }
  R.hace = Object.fromEntries(FILA.map((q) => [q, hace(q)]));

  // ── Él ──
  /** Un punto de un camino de tres, sin esquinas. */
  const porLasGradas = ([a, b, c], k) => { const i = 1 - k; return [0, 1, 2].map((j) => i * i * a[j] + 2 * i * k * (2 * b[j] - 0.5 * a[j] - 0.5 * c[j]) + k * k * c[j]); };
  function arriba(v, t) {
    const { u, fin } = v, H = { manos: [null, null] }, L = MIDE.arriba, [px, py, pz, pr] = CENA.puff, gradas = fin ? CENA.baja : CENA.sube, r0 = fin ? PI : 0.1;
    let p = null;
    if (u < SUBE[0]) return null;
    if (u < SUBE[1]) { const k = (u - SUBE[0]) / (SUBE[1] - SUBE[0]), q = k * (1.6 - 0.6 * k); p = [...porLasGradas(gradas, q), r0]; H.anda = 0.75 * (1 - paso(0.9, 1, k) * 0.3); H.zanco = (q * 5.2) / (0.577 * L); }
    else if (u < PISA[1]) {
      const k = (u - PISA[0]) / (PISA[1] - PISA[0]), q = paso(0, 1, k), a = gradas[2], sube = paso(-1.28, -0.34, u - PISA[1]);
      p = [mezcla(a[0], px, q), mezcla(a[1], py, sube) + 0.12 * sin(PI * k), mezcla(a[2], pz, q), fin ? mezcla(PI, pr, paso(0.45, 1, k)) : mezcla(r0, pr, q)];
      H.anda = 0.7 * paso(0, 0.12, k) * (1 - paso(0.8, 1, k)) + 0.5 * (1 - paso(0, 0.12, k)); H.zanco = (5.2 + q * (LARGO + 0.3)) / (0.577 * L);
    } else p = [px, py, pz, pr];
    const w = paso(SIENTA[0], SIENTA[1], u), e = come('peluche', v), suyo = paso(SUYO[0], SUYO[1], u), platica = v.come > 0 && v.queda > 0 ? platican('peluche', v.come) : { gira: 0, rie: 0 };
    p[1] -= 0.115 * L * w;
    Object.assign(H, { sienta: w, patalea: 0.8 * w });
    // Las patitas: la derecha detiene la charola; la izquierda va sacando los tazones.
    const I = [[BORDE, 1], [EN_REGAZO, w]], D = [[BORDE, 1], [EN_REGAZO, w]];
    let lado = 0, abajo = 0;
    for (const q of FILA.toReversed()) {
      const d = DA[q], C = COGE[q];
      I.push([C.coge, u < d + 1.4 ? paso(d - 2, d - 1.3, u) : 0], [C.alza, u < d + 1.4 ? paso(d - 1.25, d - 0.65, u) : 0], [POSES.peluche.da, paso(d - 0.95, d - 0.1, u) * (1 - (q === 'chiquitin' ? paso(d + 0.6, d + 1.4, u) : 0))]);
      lado += entre(d - 0.9, d - 0.2, d + 0.6, d + 1.3, u); abajo += entre(d - 2, d - 1.4, d - 0.9, d - 0.3, u);
    }
    I.push([ABRAZA, suyo]); D.push([ABRAZA, suyo]);
    alComer(I, D, POSES.peluche, e);
    H.manos = [capas(...I), capas(...D)];
    Object.assign(H, {
      cola: max(entre(9 + MAS, 9.6 + MAS, 21 + MAS, 24 + MAS, u), platica.rie, entre(24 + MAS, 25 + MAS, 30 + MAS, 34 + MAS, u)), gira: -0.5 * lado - 0.18 * abajo + (platica.gira - 0.22) * (1 - paso(0, 0.6, e.e)) * e.w1, baja: 0.5 * abajo + 0.2 * lado + e.w1 * 0.08 * (1 - e.e), // (con el hocico que tiene, si agacha más la cara topa con su patita)
      ladea: 0.06 * sin(t * 0.7) + 0.05 * e.mastica * sin(t * 5.4), mece: 0.15 * sin(t * 0.9) + 0.45 * platica.rie * sin(t * 7.6), cielo: 0.1 * e.mastica,
    });
    return { p, H, L, regazo: w };
  }
  /** Abajo, a pie con su charola: de detrás de las casas a la bodega, y de regreso. Se calcula una vez, y no cambia mientras va de camino. */
  function camino(c0, dura, tu, seg) {
    if (viaje && (viaje.tu === tu || (viaje.c0 === c0 && viaje.dura === dura && ((seg > viaje.ida.t0 - 1 && seg < viaje.ida.t1 + 1) || (seg > viaje.vuelta.t0 - 1 && seg < viaje.vuelta.t1 + 1)))) && viaje.c0 === c0 && viaje.dura === dura) return viaje;
    const P = [SALE.de, ...caminoDe(...SALE.cruce).slice(1), ...SALE.entra.flatMap((x) => (Array.isArray(x[0]) ? x : [x]))], l = rodea(P, tu), tramo = (Q, t0) => anda(t0, 'abajo', [...Q[0], 0], Q.slice(1, -1), [...Q.at(-1), 0], { vel: 1.5, sin1: true, sin2: true });
    const largo = tramo(l, 0).t1, ida = tramo(l, c0 + 1.2 - largo), vuelta = tramo([...l].reverse(), c0 + dura + 2);
    for (const g of [ida, vuelta]) { g.puerta = null; for (let t = 0; t < largo; t += 0.1) if (enPuerta(...g.P.donde(t)) === SALE.puerta) { g.puerta ??= [g.t0 + t - 1, 0]; g.puerta[1] = g.t0 + t + 0.1; } }
    return (viaje = { c0, dura, tu, ida, vuelta, oculto: porDetras(tu) });
  }
  function abajo(c0, dura, tu, seg) {
    const v = camino(c0, dura, tu, seg), g = v.oculto || desde !== 0 ? null : seg > v.ida.t0 && seg < v.ida.t1 ? v.ida : seg > v.vuelta.t0 && seg < v.vuelta.t1 ? v.vuelta : null, d = g && enTramo(g, seg);
    if (!d || dentroDe(d.x, d.z)) return null;
    // Tiene las patitas cortas: una grada o un bordillo lo sube en un paso, y no de golpe.
    const alto = [-0.15, -0.075, 0.075, 0.15].reduce((y, e) => y + (enTramo(g, tope(seg + e, g.t0 + 0.01, g.t1 - 0.01))?.y ?? d.y), d.y) / 5;
    return { p: [d.x, alto, d.z, d.ry], L: MIDE.abajo, regazo: 0, H: { anda: d.anda, zanco: d.dist / (0.577 * MIDE.abajo), cola: 1, manos: [capas([BORDE, 1]), capas([BORDE, 1])] } };
  }

  // ── Las cosas ──
  const enCharola = (q, v) => { const [x, y, z] = SITIOS[q], k = bandeja.scale.x, r = bandeja.rotation.y; return v.set(bandeja.position.x + (x * cos(r) + z * sin(r)) * k, bandeja.position.y + y * k, bandeja.position.z + (z * cos(r) - x * sin(r)) * k); };
  /** Pone el tazón de `q`: de la charola a las patitas por las que va pasando. */
  function ponTazon(q, v, de) {
    const o = loza.C[q], r0 = SITIOS[q][3] * bandeja.scale.x, u = v?.u ?? -1, yo = de.peluche, va = (...x) => lleva(o, ...x);
    enCharola(q, o.p); o.ry = yo.obj.rotation.y; o.r = r0;
    if (q === 'peluche') { va(paso(SUYO[0], SUYO[1], u), (a) => enElCuerpo(yo, BASE, a), TAZON[q], yo.obj.rotation.y, 0.12); return; }
    const d = DA[q], fila = FILA.slice(0, FILA.indexOf(q) + 1), n = fila.length, crece = (i) => mezcla(r0, TAZON[q], i / n);
    va(paso(d - 1.5, d - 1.2, u), (a) => enLaPatita(yo, 0, o.r, a), r0, yo.obj.rotation.y);
    fila.forEach((w, i) => {
      const s1 = de[w], t = d + PASO * i, r = crece(i + 1), ry = s1.obj.rotation.y;
      va(paso(t, t + 0.6, u), (a) => enLaPatita(s1, 1, o.r, a), mezcla(crece(i), r, 0.5), ry, 0.08);
      va(paso(t + 0.55, t + 1.3, u), (a) => enElCuerpo(s1, BASE, a), r, ry, 0.05);
      if (w !== q) va(paso(t + PASO - 0.95, t + PASO - 0.1, u), (a) => enLaPatita(s1, 0, o.r, a), r, ry, 0.05);
    });
  }
  return {
    grupo: G, todos: [s], ropa,
    /** Cuánto abre cada puerta, de 0 a 1. */
    abre(plan, seg, cual) {
      const r = plan?.ratos.cenan, v = r && va(seg - r.c0, r.dura);
      if (!r) return 0;
      if (cual === 'trampilla') return v ? entre(ABRE[0], ABRE[1], ABRE[2], ABRE[3], v.u) : 0;
      if (cual !== SALE.puerta || !viaje || viaje.oculto || desde !== 0) return 0;
      return [viaje.ida, viaje.vuelta].reduce((k, g) => max(k, g.puerta ? entre(g.puerta[0], g.puerta[0] + 0.7, g.puerta[1], g.puerta[1] + 0.7, seg) : 0), 0);
    },
    mueve(t, { plan, seg, tu, tres }) {
      const r = plan?.ratos.cenan, c = r ? seg - r.c0 : 0;
      if (r && desde === null && seg > 0) desde = max(0, c + 0.6);
      const v = r ? va(c, r.dura) : null, x = !r ? null : v ? arriba(v, t) ?? abajo(r.c0, r.dura, tu, seg) : abajo(r.c0, r.dura, tu, seg);
      G.visible = s.obj.visible = Boolean(x);
      if (!x) return;
      const { p, H, L } = x, e = L / 100;
      s.alto = L;
      s.obj.scale.setScalar(e); s.obj.position.set(p[0], p[1], p[2]); s.obj.rotation.y = p[3];
      // Si alguien lo toca o le deja el ratón encima, levanta la vista y mueve la cola: tiene las patitas ocupadas.
      const w1 = t - max(s.toque, s.mirado), hola = paso(0, 0.35, w1) * (1 - paso(2.2, 2.8, w1));
      s.anima(t, { ...H, cola: max(H.cola ?? 0, hola), cielo: (H.cielo ?? 0) + 0.32 * hola, ladea: (H.ladea ?? 0) + 0.12 * hola * sin(t * 5), mira: [0, 0] });
      const de = { peluche: s, ...Object.fromEntries(tres.map((o) => [o.quien, o])) };
      for (const o of Object.values(de)) o.obj.updateMatrixWorld(true);
      const w = paso(SIENTA[0], SIENTA[1], v?.u ?? 0);
      bandeja.scale.setScalar(CHAROLA.s * e); bandeja.rotation.y = p[3];
      enElCuerpo(s, [0, 1, 2].map((k) => mezcla(CHAROLA.p[k], CHAROLA.regazo[k], w)), bandeja.position);
      for (const q of ORDEN) { ponTazon(q, x.L === MIDE.arriba ? v : null, de); loza.sirve(q, !v || x.L !== MIDE.arriba ? 1 : v.fin ? 0 : nivel(RITMO[q], v.come, v.queda), v && x.L === MIDE.arriba ? come(q, v) : null, de[q]); }
    },
    /** Para las pruebas y la cámara: dónde está. */
    get sitio() { return G.visible ? { p: s.obj.position.toArray(), alto: s.alto } : null; },
    /** Para movimiento.mjs: dónde va cada cosa. */
    revisa: () => [{ que: 'la charola', p: bandeja.position }, ...loza.revisa()],
  };
}
