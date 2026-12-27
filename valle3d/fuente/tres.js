// (670) Los tres hermanos andan por el valle: el guía, el de la camisita y el chiquitín bajan de la cumbre, hacen su día con los vecinos y vuelven a dormir a su nieve. Van aparte del pueblo de siempre: tienen sus
// cuerpos de pie, sus sombras y sus cosas, y mientras mandan ellos los tres sentados de `vida.js` no se ven. Dónde está cada uno lo dice el reloj (tres-plan.js); qué hace ahí, su rato (tres-lugares.js).
import * as T from 'three';
import { entre as funde, gira } from './camina.js';
import { halos } from './camino.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { oso, pielTocada } from './osos.js';
import { casa, CON_ELLOS, cosasDeRato, PUERTAS } from './tres-casa.js';
import { ARCO, bisagra, hoja, HUECO, NIEVE, penumbra, porton } from './tres-cosas.js';
import { largos } from './terreno.js';
import { A_UN_LADO, ANDAN, ARRIBA, BAJADA, conCirco, conPortal, cuestaArriba, dentroDe, ESCALERA, HOLA, HOMBROS, LLEVA, NIDO, PUESTOS, RATOS, pisoAbajo, saludar, separa, TALA, TALLA } from './tres-lugares.js';
import { abierta, aHombros, alaCasa, cargando, conCarta, donde, entornada, planDelDia, porVoltear, ratoEn } from './tres-plan.js';
import { utiles } from './tres-utiles.js';
import { Modelo, mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, exp, max, min, sin } = Math;
const CUERPO = { guia: 'guiaPie', camisita: 'camisitaPie', chiquitin: 'andariego' }, FASE = { guia: 0.4, camisita: 1.8, chiquitin: 3.1 };
/** Al caer al hoyo, las dos manos juntas por encima de la cabeza: así caben. */
const ZAMBULLE = { en: [13, 91, 9], dedos: [-0.2, 1, 0.05], palma: [-0.9, 0, 0.3], polo: [40, 62, 0] };
/** Lo que no salta de un valor a otro: si a medio gesto toca hacer otra cosa, lo de antes se va y lo nuevo entra. */
const SUAVES = ['saluda', 'baja', 'gira', 'ladea', 'mece', 'cielo'], MAS = ['sienta', 'patalea', 'rumbo', 'acuesta', 'vuelca', 'inclina'], NUMEROS = [...SUAVES, ...MAS];
const corto = (a) => a - 2 * PI * Math.round(a / (2 * PI));
const pone = (o, [x, y, z, ry = 0]) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
/** Un gesto a medias: `k`, cuánto de él. */
const aMedias = (h, k) => {
  if (k >= 1) return h;
  const r = { ...h, brinca: k > 0.98 ? h.brinca : 0 };
  for (const n of NUMEROS) if (h[n]) r[n] = h[n] * k;
  if (h.manos) r.manos = h.manos.map((m) => m && { capas: (m.capas ?? [[m, 1]]).map(([p, w]) => [p, w * k]) });
  return r;
};

/** De un gesto a otro sin levantarse: el de `camina.js`, con lo que solo hacen ellos. */
const cambia = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const h = funde(a, b, k); for (const n of MAS) if (a[n] || b[n]) h[n] = mezcla(a[n] ?? 0, b[n] ?? 0, k); return h; };

/**
 * La nieve que traen encima al salir del atajo (671). Mientras la llevan va pegada a su hueso; al sacudirse se suelta por pedazos, cae al suelo y ahí se deshace.
 */
function nieveEncima(s) {
  const l = NIEVE.map((q) => { const m = new Modelo(), o = arma(m, (q.hace(m), null)), malla = o.children[0]; malla.matrixAutoUpdate = false; malla.visible = false; s.obj.add(malla); return { ...q, malla, de: new T.Matrix4() }; }), M = new T.Matrix4(), I = new T.Matrix4();
  const encima = (q) => { s.obj.updateMatrixWorld(true); return M.copy(I.copy(s.obj.matrixWorld).invert()).multiply(s.huesos[q.en].matrixWorld).multiply(I.makeTranslation(...q.p)); };
  /** `si`: la trae puesta o se la está sacudiendo; `w`: los segundos que lleva sacudiéndose. */
  return (si, w, L) => {
    for (const q of l) {
      const u = w - q.sale, y0 = q.en === 2 ? 49 + q.p[1] : 44, cae = Math.sqrt((2 * y0 * L) / 981) + 0.02, v = u / cae, queda = 1 - paso(1, 1.9, v);
      q.malla.visible = si && queda > 0.01;
      if (!q.malla.visible) continue;
      if (u <= 0) q.malla.matrix.copy(q.de.copy(encima(q)));
      else {
        const k = min(1, v), e = q.malla.matrix.copy(q.de).elements;
        e[12] += q.va[0] * k * 0.55; e[13] += q.va[1] * k * (1 - k) - y0 * k * k; e[14] += q.va[2] * k;
        q.malla.matrix.multiply(I.makeScale(mezcla(1, 1.35, paso(1, 1.3, v)) * queda, mezcla(1, 0.35, paso(1, 1.2, v)) * queda, mezcla(1, 1.35, paso(1, 1.3, v)) * queda));
      }
      q.malla.matrixWorldNeedsUpdate = true;
    }
  };
}

/** @param {{ alCambiar?: (o: T.Object3D) => void, viejos: () => any[], vecino: (q: string) => any }} op `viejos`: los tres de siempre, que se esconden mientras andan estos; `vecino`: uno del pueblo por su nombre */
export function tres({ alCambiar, viejos, vecino }) {
  const G = new T.Group(), todos = [];
  let util = null, visita = null;
  G.visible = false;
  G.name = 'hermanos';
  /** Dónde toca el chiquitín al guía cuando va a hombros, y cuánto se marca (osos.js: `pielTocada`). */
  const toca = { value: Array.from({ length: 10 }, () => new T.Vector4()) }, pega = { value: 0 };
  let hoy = null, plan = null, c = null, antes = -99, abre = 0, seg = 0, mandan = false, moja = 0; // `abre`: el segundo del día en que se abrió la página

  function levanta() {
    const m = new Modelo(), v = new Modelo(), suelta = (f, ...x) => { const n = new Modelo(); f(n, ...x); return arma(n); };
    const brillan = casa(m, v);
    /** Una puerta de abajo, con lo oscuro de adentro. */
    const puerta = ([cual, { sitio, lejos, arco = ARCO, tintes }]) => { const pone = (o) => { o.position.set(...sitio.slice(0, 3)); o.rotation.y = sitio[3]; return o; }, oscuro = pone(penumbra(arco)), quicio = pone(new T.Group()), [bx, bz] = bisagra(arco); return { cual, lejos, oscuro, quicio, hojas: [-1, 1].map((l) => { const h = suelta(porton, l, arco, tintes); h.position.set(l * bx, 0.1, bz); quicio.add(h); return h; }) }; };
    const fijo = arma(m, v), puertas = Object.entries(PUERTAS).map(puerta), hojas = [-1, 1].map((l) => { const h = new T.Group(); h.add(suelta(hoja, l)); h.position.set(PUESTOS.trampilla[0] + l * HUECO, PUESTOS.trampilla[1] + 0.2, PUESTOS.trampilla[2]); return h; });
    const agua = arma(new Modelo().esfera(0.01, '#ffffff', { n: 5 })).children[0].material;
    c = { hojas, puertas, sueltas: cosasDeRato?.(suelta, agua), con: [] };
    G.add(fijo, ...puertas.flatMap((p) => [p.oscuro, p.quicio]), ...hojas, ...(c.sueltas?.piezas ?? []), halos(brillan, '#ffb04a', 0.5));
    for (const q of ['guia', 'camisita', 'chiquitin']) {
      const s = oso(CUERPO[q], { alto: TALLA.arriba[q], fase: FASE[q] }), viejo = viejos().find((o) => o.quien === q);
      Object.assign(s, { quien: q, nombre: viejo?.nombre ?? q, toque: -9, mirado: -9, crecio: 1, suave: {}, nieve: nieveEncima(s), pisa: { x: 0, y: 0, z: 0, r: 0 } });
      if (viejo) viejo.suplente = s; // su sombra de los pies es la del de siempre (vida.js): un dibujo menos
      if (q === 'guia') s.obj.children[1].material = pielTocada(toca, pega);
      s.obj.visible = false;
      G.add(s.obj);
      todos.push(s);
    }
    util = utiles((q) => todos.find((s) => s.quien === q), vecino);
    G.add(util.grupo);
    // Quien anda con ellos a ratos y no es del pueblo (en el reino, el guardia de la ronda y el cartero).
    for (const { quien, alto, hace } of CON_ELLOS) { const s = oso(quien, { alto, fase: 3.1 }); s.obj.visible = false; G.add(s.obj); c.con.push({ s, hace }); }
  }
  /** El torso, las patas y los brazos del chiquitín, como los ve la piel del guía: [hueso, dónde, radio], de dos en dos, en medidas de oso. */
  const PIEZAS = [[1, 8, 21], [1, 24, 22], [5, 0, 7.5], [13, -1, 8.5], [6, 0, 7.5], [14, -1, 8.5], [9, 0, 6], [11, 0, 7.5], [10, 0, 6], [12, 0, 7.5]], sitio1 = new T.Vector3();
  function marcaToque(s, k) {
    pega.value = paso(0.3, 0.9, k);
    if (!pega.value) return;
    s.obj.updateMatrixWorld(true);
    PIEZAS.forEach(([i, y, r], j) => { s.huesos[i].localToWorld(sitio1.set(0, y, 0)); toca.value[j].set(sitio1.x, sitio1.y, sitio1.z, (r * s.alto) / 100); });
  }
  /** El guía, para quien va en sus hombros: dónde quedó y cuánto se mueve su cuello con lo que está haciendo. */
  const cuello = new T.Vector3();
  function enHombros(g, s0) {
    const G1 = todos[0], p = G1.obj.position, L = G1.alto, d = aHombros(g, { x: p.x, y: p.y, z: p.z, ry: G1.obj.rotation.y }, s0, g.talla), k = d.monta;
    G1.obj.updateMatrixWorld(true);
    G1.huesos[1].localToWorld(cuello.set(0, HOMBROS.alto * 100 - 12, 0));
    d.x += (cuello.x - p.x) * k; d.y += (cuello.y - p.y - HOMBROS.alto * L) * k; d.z += (cuello.z - p.z) * k;
    return d;
  }
  /** Lo que hace en este momento: { h: el gesto, x, y, z, ry }. */
  function gesto(s, s0, t) {
    const q = s.quien, a1 = donde(plan, q, s0), { g, u, queda, sig } = a1, d = a1.d && (g.clase === 'monta' || g.clase === 'trepa') ? enHombros(g, s0) : a1.d;
    if (!d) return null;
    const H = { manos: [null, null] }, p = { x: d.x, y: d.y, z: d.z, ry: d.ry }, L = TALLA[g.talla][q];
    if (d.monta !== undefined) Object.assign(H, { monta: d.monta, abierto: 1, prepara: d.prepara ?? 0, manos: [0, 1].map(() => ({ capas: [[V.sube, (d.vuela ?? 0) * (1 - d.monta)], [V.agarra, d.monta]].filter(([, k]) => k > 0.01) })) });
    if (g.clase === 'anda' || g.clase === 'gira') {
      Object.assign(H, { anda: d.anda, zanco: d.dist / (0.577 * L), gira: 0.26 * sin(s0 * 0.41 + FASE[q] * 2) * paso(0.4, 1, d.anda) });
      if (q === 'camisita') H.mece = 0.3 * sin(s0 * 2.4) * d.anda;
    } else if (g.clase === 'brinca') {
      H.prepara = d.prepara;
      H.manos = [0, 1].map(() => ({ capas: [[V.sube, d.vuela * (1 - d.hunde)], [ZAMBULLE, d.vuela * d.hunde]] }));
      H.cielo = 0.3 * d.vuela;
    } else if (g.clase !== 'trepa') {
      const r = g.rato && ratoEn(g.rato, planTu, planLejos), k = min(g.t0 > 0 && !g.previo ? paso(0.1, 1.3, u) : 1, sig && !g.pegado ? paso(0, 1.1, queda) : 1);
      if (r) {
        const cc = s0 - g.c0, fin = r.fin?.[g.sigue]?.[q], hace = (u1) => ({ ...r.hace[q](u1, g.dura), ...(fin && g.dura - u1 < 12 ? fin.hace(g.dura - u1) : {}) }), h = g.previo && u < 1.6 ? cambia(ratoEn(g.previo.rato, planTu, planLejos).hace[q](g.previo.dura, g.previo.dura), hace(cc), paso(0, 1.6, u)) : hace(cc), a = r.asiento?.[q];
        const M = H.manos;
        Object.assign(H, aMedias(h, k));
        if (fin && queda < 9) H.rumbo = h.rumbo; // se va desde donde quedó volteado
        H.manos = [0, 1].map((i) => H.manos?.[i] ?? M[i]);
        if (r.en && q !== 'chiquitin' && corrido) {
          // Va subiendo con «Tú»: si es un paso o dos, sin dejar de mirarlo; si es más, se voltea y camina.
          const e = saludar(corrido.va, corrido.lejos), [x, z] = e.estan[q], { v, d: anduvo } = corrido.pasos[q], va = paso(0.5, 1.5, abs(v));
          Object.assign(p, { x, y: e.altos[q], z, ry: gira(e.estan[q][2], cuestaArriba(e.en[q], corrido.lejos.casa) + (v < 0 ? PI : 0), va) });
          Object.assign(H, { anda: tope(abs(v) / 1.6), zanco: anduvo / (0.577 * L), saluda: (H.saluda ?? 0) * (1 - va), brinca: va > 0.02 ? 0 : H.brinca, prepara: (H.prepara ?? 0) * (1 - va) });
        }
        // Saluda con la patita que le queda lejos de la cara: la del otro lado de hacia donde mira.
        if (r.en) H.brazo = p.ry > 0 ? -1 : 1;
        p.ry += H.rumbo ?? 0;
        // Un rato en que se anda: dónde va y a qué paso lo dice el rato.
        const e = r.va?.(q, cc, g.dura, abre - g.c0);
        if (e) { Object.assign(p, { x: e.x, z: e.z, y: pisoAbajo(e.x, e.z), ry: e.ry }); H.anda = e.anda; H.zanco = e.dist / (0.577 * L); }
        // Se voltea dando pasitos.
        if (h.rumbo !== undefined && !h.sienta) { const v = abs((hace(cc + 0.12).rumbo ?? 0) - (hace(cc - 0.12).rumbo ?? 0)) / 0.24; H.anda = 0.42 * tope(v / 1.1); H.zanco = (h.rumbo * 0.55) / (0.577 * L) * 1.6; }
        if (a) { const w = H.sienta ?? 0; p.x = mezcla(p.x, a[0], w); p.z = mezcla(p.z, a[2], w); p.y = mezcla(p.y, a[1] - 0.115 * L, w) + 4 * (r.brinca ?? 0) * w * (1 - w); H.anda = 1.6 * w * (1 - w) * (w < 1 && !h.acuesta ? 1 : 0); H.zanco = w * 1.5; }
        if (h.corre) { p.x += h.corre[0]; p.y += h.corre[1]; p.z += h.corre[2]; p.ry += h.corre[3]; } // se arrima en su sitio
        // Se trepa a los hombros del guía ya sentado, y se baja antes de que se levante.
        if (r.hombros === q && h.hombros > 0) {
          const e = enHombros({ clase: h.hombros < 1 ? 'trepa' : 'monta', talla: g.talla, t0: 0, t1: 1, de: [p.x, p.z, p.ry], piso: p.y }, h.hombros), M = H.manos;
          Object.assign(p, { x: e.x, y: e.y, z: e.z, ry: gira(p.ry, e.ry, e.monta) });
          Object.assign(H, { monta: e.monta, abierto: 1, prepara: e.prepara ?? 0 });
          H.manos = [0, 1].map((i) => ({ capas: [[V.sube, (e.vuela ?? 0) * (1 - e.monta)], [V.agarra, e.monta * (1 - tope(M[i]?.capas?.reduce((n, [, w]) => n + w, 0) ?? 0))], ...(M[i]?.capas ?? [])].filter(([, w]) => w > 0.01) }));
        }
        // Se acuesta de lado, con la cabeza hacia la derecha: rueda sobre la cadera hasta que el costado toca la manta.
        if (h.acuesta) { const w = h.acuesta * k, [x, y, z] = r.cama, v = p.rz = -(PI / 2 - 0.05) * w; p.x = mezcla(p.x, x, w); p.z = mezcla(p.z, z, w); p.y = mezcla(p.y, y, w) - 0.215 * L * sin(v); p.echado = w; }
        else if (H.vuelca) { p.rz = H.vuelca; p.y += abs(H.vuelca) * 0.06 * L; }
      }
      // Recién salido del atajo se sacude la nieve, de la cabeza a los pies.
      if (g.sacude !== undefined) { const w = u, e = paso(0.1, 0.3, w) * (1 - paso(0.9, 1.25, w)); H.ladea = (H.ladea ?? 0) + 0.2 * e * sin(w * 21); H.mece = (H.mece ?? 0) + 1.5 * e * sin(w * 21 + 0.7); H.baja = 0.5 * e; H.manos = [0, 1].map(() => ({ capas: [[V.alas, 0.55 * e]] })); }
      // Antes de irse mira por dónde va.
      if (sig?.P) H.gira = (H.gira ?? 0) * paso(0, 1, queda) + tope(porVoltear(g, sig), -0.6, 0.6) * (1 - paso(0.1, 0.9, queda));
    }
    /** Lo que lleva en esa mano manda sobre lo que estuviera haciendo con ella. */
    const ocupa = (i, toma, k) => { const m = H.manos[i]; if (k > 0.01) H.manos[i] = { capas: [...(m?.capas ?? (m ? [[m, 1]] : [])).map(([n, w]) => [n, w * (1 - k)]), [toma, k]].filter(([, w]) => w > 0.01) }; };
    if (q === 'guia') { const k = cargando(plan, s0); ocupa(0, V.sube, k); ocupa(1, V.sube, k); }
    if (q === 'camisita') ocupa(0, LLEVA, conCarta(plan, s0));
    // La nieve: la trae puesta al salir y se le cae al sacudirse.
    const nieve = g.sacude !== undefined ? u : g.talla === 'abajo' && g.clase === 'anda' && sig?.sacude !== undefined ? -1 : null;
    return { h: H, p, g, L, nieve };
  }
  /** (681) Sentados en la manta, cuando alguien sube a mirar con ellos se corren de un brinquito, y al irse vuelven a su sitio. Regresan antes de que les toque otra cosa. `si`: hay quien los acompaña. */
  const DURA = 0.42, corridos = { guia: 0, camisita: 0, chiquitin: 0 };
  function hazSitio(o, { p, g }, si, dt, salta) {
    const [sale, x, z, mira] = A_UN_LADO[o.quien], junto = g.rato === 'descansan' && g.t1 - g.t0 > 12, va = si && junto && seg > g.t0 + 2.5 && seg < g.t1 - 4, fin = sale + DURA;
    const v = corridos[o.quien] = salta ? (va ? fin : 0) : va ? min(fin, corridos[o.quien] + dt * 0.8) : max(0, min(corridos[o.quien], DURA + sale) - dt * 0.8);
    const f = tope((v - sale) / DURA), w = paso(0.16, 0.84, f);
    if (!junto || !f) return 0;
    p.x = mezcla(p.x, x, w); p.z = mezcla(p.z, z, w); p.ry = mezcla(p.ry, mira, w);
    if (f === 1) return 0;
    p.y += 0.55 * sin(PI * w);
    return 0.05 * (paso(0, 0.14, f) - paso(0.14, 0.3, f) + paso(0.7, 0.86, f) - paso(0.86, 1, f));
  }
  // ── La fiesta de una meta ──
  /** Cuánto celebran, de 0 a 1, y desde cuándo. La fiesta dura de 6 a 24 segundos: no les da tiempo de volver a su nieve, y la celebran donde estén. */
  let alegria = 0, brincan = -1;
  function celebra(o, H, g, t, sigue) {
    const k = paso(0, 1, alegria), i = todos.indexOf(o), carga = H.carga || H.manos.some((m) => m?.capas?.some(([p, w]) => (p === V.caja || p === LLEVA) && w > 0.05));
    if (!g.rato && g.clase !== 'monta') return; // quien va de camino, sigue
    H.cielo = mezcla(H.cielo ?? 0, 0.4, k); H.baja = (H.baja ?? 0) * (1 - k); H.gira = (H.gira ?? 0) * (1 - k); H.saluda = (H.saluda ?? 0) * (1 - k); H.duerme = (H.duerme ?? 0) * (1 - k); H.ladea = (H.ladea ?? 0) * (1 - k); H.mece = (H.mece ?? 0) * (1 - k) + 0.45 * k * sin(t * 2.4 + i * 2);
    if (H.sienta) H.patalea = mezcla(H.patalea ?? 0, 1, k);
    if (!carga && !(o.quien === 'guia' && cargando(plan, seg) > 0)) H.manos = H.manos.map((m, j) => m?.capas?.some(([p, w]) => p === V.vara && w > 0.05) ? m : ({ capas: [...(m?.capas ?? (m ? [[m, 1]] : [])).map(([p, w]) => [p, w * (1 - k)]), [V.sube, k * (0.8 + 0.2 * sin(t * 5.2 + j * 1.4 + i))]].filter(([, w]) => w > 0.01) }));
    // Brincos enteros: el que ya va en el aire cae, aunque la fiesta se acabe.
    if (H.sienta > 0.02 || H.monta || carga || H.anda > 0.05) { o.brinco = 0; return; }
    const n = (t - brincan - 0.5) * 1.6 + i * 0.31, u = n - Math.floor(n);
    if (sigue && n > 0 && u < 0.12 && Math.floor(n + i) % 3) o.brinco = 1;
    else if (u < (o.va ?? 0)) o.brinco = 0;
    o.va = u;
    H.brinca = o.brinco ? u : k > 0.02 ? 0 : H.brinca;
  }
  // ── «Tú» se mueve ──
  /** Con qué metro de «Tú» se hizo el plan de hoy. Si él sube con una compra mientras lo están saludando, van subiendo delante de él (`corrido`); si no, el plan se vuelve a hacer cuando nadie va de camino hacia él. */
  let planTu = 0, planLejos, corrido = null, tuAntes = NaN, estrena = true, corte = null;
  /** El plan, con «Tú» en el metro `tu`. */
  const delDia = (tu, lejos) => planDelDia(corte?.f === hoy.f ? corte.ratos : hoy.ratos, tu, lejos);
  let otro = null;
  const replantea = (tu, lejos) => { planTu = tu; planLejos = lejos; corrido = otro = null; plan = delDia(tu, lejos); };
  /** (686) ¿Con «Tú» en el metro `tu` estarían ahora mismo donde ya están? Donde estaba no cabían y donde paró sí: a media hora de saludar aparecerían de golpe a su lado. */
  const daIgual = (tu) => { if (otro?.tu !== tu) otro = { tu, plan: delDia(tu) }; return Object.keys(plan.tramos).every((q) => { const a = donde(plan, q, seg).d, b = donde(otro.plan, q, seg).d; return !a || !b ? a === b : (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 < 0.1; }); };
  const ADELANTE = 5;
  /** Corriendo a su casa: a cuánto van, a cuánto llegan a la escalera y a cuánto la suben, en metros por segundo; y lo que se separan para no rozarse en ella. */
  const CORREN = { va: 16, llega: 2.4, casa: 6, aparte: 5.4 };
  /** (685) A cuánto corren si les faltan `falta` metros: en un camino largo, más de prisa. Y lo más que corre «Tú» con ellos delante, para que no los alcance. */
  const corren = (falta) => max(CORREN.va, falta / 7), DELANTE = 55;
  /** ¿«Tú» va a pasar de su escalera mientras lo saludan? Más arriba no caben los cuatro. (686) Tampoco si allá solo caben detrás de él y por delante se les acaba el camino. */
  const pasaDeLargo = (antes, sube) => { if (antes.guia < 0) return false; const alla = separa(sube); return alla ? alla.guia < 0 && sube + antes.guia > largos.at(-1) : sube + antes.guia > BAJADA - 4; };
  /** Cuánto les falta para meterse por su escalera, si «Tú» va por el metro `tu`. */
  const faltaParaCasa = (tu, lejos) => ARRIBA() - CORREN.aparte - tu - lejos.camisita;
  function sigueATu(tu, sube, dt, salta) {
    const van = plan.viajes.find(([, , r]) => r === 'saludan'), vuelven = van && plan.viajes[plan.viajes.indexOf(van) + 1], ahi = van && seg >= van[1] && seg < (vuelven?.[0] ?? 0) - 1, ocupados = van && seg > van[0] - 2 && seg < (vuelven?.[1] ?? 0);
    const para = abs(tu - tuAntes) < 1e-4, brinco = abs(tu - tuAntes) > 12, suyo = brinco || !dt ? 0 : tu - (tuAntes || tu);
    tuAntes = tu;
    // Al abrir la app, «Tú» puede venir llegando a su sitio. Y si cambia de sitio sin caminar (una foto, otro libro), ellos también.
    if (salta || brinco || (estrena && !ahi)) { if (tu !== planTu || corrido) replantea(tu); estrena = !para; return; }
    estrena = false;
    if (abs(tu - planTu) < 0.05 && !corrido) return;
    // Quien ya va de camino termina de llegar: cambiarle la ruta a medio paso sería un salto.
    if (!ocupados) { if (para && !plan.viajes.some(([a, b]) => seg > a - 1 && seg < b + 1) && daIgual(tu)) replantea(tu); return; }
    if (!ahi) return;
    const antes = planLejos ?? separa(planTu);
    if (!antes) return;
    // Va a pasar de su escalera: suben corriendo delante de él, se meten por ella y lo saludan desde su nieve.
    const huyen = corrido?.lejos.casa || pasaDeLargo(antes, sube);
    // Donde ya no caben sin taparse, siguen a la distancia que llevaban.
    let lejos = separa(sube);
    if (!lejos || lejos.guia * antes.guia < 0) lejos = antes;
    corrido ??= { va: planTu, v: 0, lejos: { ...antes }, pasos: { camisita: { v: 0, d: 0, va: 0 }, guia: { v: 0, d: 0, va: 0 } } };
    if (huyen) {
      // A su paso, sin esperar a que «Tú» los alcance, y frenando al llegar.
      corrido.lejos.casa = CORREN.casa;
      const falta = faltaParaCasa(corrido.va, corrido.lejos), v = min(corrido.corre ??= corren(falta), Math.sqrt(CORREN.llega ** 2 + 44 * max(0, falta))), e = corrido.pasos;
      corrido.v += tope(v - corrido.v, -90 * dt, 26 * dt);
      const anduvo = min(max(corrido.v * dt, tu - corrido.va), max(0, falta)), antes1 = corrido.lejos.guia;
      corrido.va += anduvo;
      // El guía entra primero, y el de la camisita llega ya detrás de él aunque saliera de más lejos.
      corrido.de ??= { falta: max(0.1, falta), hueco: antes1 - corrido.lejos.camisita };
      const w = tope((falta - anduvo) / corrido.de.falta);
      corrido.lejos.guia = corrido.lejos.camisita + mezcla(CORREN.aparte, corrido.de.hueco, w) + 2.2 * sin(PI * w); // en las curvas se juntan: ahí le saca más
      if (dt) { e.camisita.v = anduvo / dt; e.guia.v = max(0, anduvo + corrido.lejos.guia - antes1) / dt; }
      for (const q of ['camisita', 'guia']) e[q].d += e[q].v * dt;
      if (falta < 0.05) { corte = { f: hoy.f, ratos: alaCasa(hoy.ratos, seg) }; replantea(corrido.va, { ...corrido.lejos }); }
      return;
    }
    // Van un poco adelante de él mientras sube, para que nunca los alcance.
    // (685) A su mismo paso, más lo que haga falta para acercarse a su sitio, que se va acabando al llegar: así ni se quedan atrás ni se pasan.
    // (686) Si van detrás, al revés: subiendo no se le acercan, y bajando le sacan ventaja.
    const paso1 = dt ? suyo / dt : 0, saca = ADELANTE + min(8, abs(paso1) * 0.12), falta = tu + (lejos.camisita > 0 ? tope(sube - tu, -ADELANTE, saca) : tope(sube - tu, -saca, 0)) - corrido.va - suyo, quiere = Math.sign(falta) * min(abs(falta) * 8, Math.sqrt(120 * abs(falta))), acerca = corrido.v += tope(quiere - corrido.v, -90 * dt, 90 * dt), va = paso1 + acerca;
    corrido.va += suyo + acerca * dt;
    // Cada uno se acomoda, a su paso, a la distancia que toca más arriba: arranca y frena poco a poco.
    let faltan = 0;
    for (const q of ['camisita', 'guia']) {
      const f = lejos[q] - corrido.lejos[q], e = corrido.pasos[q], suave = 1 - exp(-dt * 5);
      e.va += (tope(f * 1.6, -2.6, 2.6) - e.va) * suave;
      corrido.lejos[q] += e.va * dt;
      e.v += (va + e.va - e.v) * suave;
      e.d += abs(va + e.va) * dt;
      faltan = max(faltan, abs(f), abs(e.v) * 0.3);
    }
    if (para && faltan < 0.02 && abs(tu - corrido.va) < 0.02) replantea(tu, lejos === antes ? antes : undefined);
  }
  /** Los de siempre, que son de una pieza y están sentados, los relevan para lo que ya sabían hacer: bajar al prado la noche de las Gemínidas. Salen de donde estos están sentados en la manta y con el gesto en que quedaron, para que el cambio no se note. */
  const eran = new Map();
  let abrigo = null;
  function prestan(si = true) {
    for (const o of viejos()) {
      if (si && !eran.has(o)) eran.set(o, { ...o.casa, p: o.casa.p.clone() });
      const e = eran.get(o), R = RATOS.descansan, yo = () => todos.find((s) => s.quien === o.quien)?.ultimo;
      if (si) { o.casa.p.set(...R.asiento[o.quien]); o.casa.ry = R.estan[o.quien][2]; o.casa.hace = () => ({ ...yo(), sienta: 0, patalea: 0 }); } else if (e) { o.casa.p.copy(e.p); o.casa.ry = e.ry; o.casa.hace = e.hace; }
      o.obj.position.copy(o.casa.p);
      o.obj.rotation.set(0, o.casa.ry, 0);
      o.hace = o.casa.hace;
    }
  }
  return {
    grupo: G, todos,
    /**
     * Cuántos segundos tiene que tardar «Tú» en subir del metro `de` al `a` para que no los alcance: si pasa por su escalera, que ya se hayan metido por ella; si no, que puedan ir delante. 0, si no le estorban.
     * `metro(u)`: por qué metro va cuando ha pasado la parte `u` de ese tiempo (en un camino largo no sube parejo).
     */
    alMenos(de, a, metro) {
      const van = plan?.viajes.find(([, , r]) => r === 'saludan'), vuelven = van && plan.viajes[plan.viajes.indexOf(van) + 1], lejos = mandan && van && seg >= van[1] && seg < (vuelven?.[0] ?? 0) - 1 ? planLejos ?? separa(planTu) : null;
      if (!lejos) return 0;
      let u = 0, corre = 0;
      const casa = pasaDeLargo(lejos, a);
      for (let i = 1, antes = de; i <= 60; i++) { const s = metro(i / 60); if (casa && s >= BAJADA - 6) break; u = i / 60; corre = max(corre, (s - antes) * 60); antes = s; }
      if (!casa) return lejos.guia > 0 ? min(8, corre / DELANTE) : 0;
      // Lo que corren, lo que frenan y la escalera; y a qué parte de su camino va él cuando le quedan seis metros para llegar a ella.
      const falta = max(0, faltaParaCasa(de, lejos));
      return min(14, (1.1 + falta / corren(falta) + 1.7) / max(0.05, u));
    },
    /** La ropa de Navidad, la misma que llevan los de siempre (vida.js: `abriga`). Devuelve si hay algo nuevo que vestir. */
    abriga(si) {
      if (!todos.length || (!si && !abrigo)) return false;
      const nuevo = !abrigo;
      abrigo ??= todos.map((o) => (o.quien === 'guia' ? o.viste('gorro') : o.quien === 'camisita' ? o.viste('bufanda', '#d9382f', '#fff1dc') : o.viste('bufanda', '#2f8f5b', '#fff1dc')));
      abrigo.forEach((p) => { p.visible = Boolean(si); });
      return nuevo;
    },
    /** Si hoy mandan ellos: entonces los tres de siempre no se ven. Al entrar en la película se quedan sin plan antes de que llegue el cuadro siguiente. */
    get activo() { return mandan && Boolean(plan); },
    /** Lo sembrado que estorba. */
    estorba: (x, z, r) => Boolean(hoy) && TALA.some(([a, b, k]) => (x - a) ** 2 + (z - b) ** 2 < (k + r * 0.4) ** 2),
    /** Lo de hoy (dia-3d.js: `hermanos`: la fecha y sus ratos), o nada. Devuelve si hay algo nuevo que vestir. */
    pon(dia) {
      if (!dia || !ANDAN) { if (hoy) { hoy = plan = null; G.visible = false; prestan(false); } return false; }
      if (!hoy) prestan();
      hoy = dia;
      conCirco(dia.circo);
      conPortal(dia.portal);
      replantea(planTu, planLejos);
      if (todos.length) return false;
      levanta();
      alCambiar?.(G);
      return true;
    },
    /** @param {number} t el reloj de la escena @param {{ s: number, tu?: number, sube?: number, fiesta?: boolean, cohetes?: boolean, cede?: boolean, llueve?: boolean, deUna: boolean, mira: number[], quieto: boolean, ojo?: T.Vector3 }} op `s`, los segundos del día; `tu`, por qué metro va «Tú», y `sube`, hasta cuál va a subir; `fiesta`, si se celebra una meta; `cede`, si los de siempre están en lo suyo (la acampada, las Gemínidas); `llueve`, si hace falta el paraguas; `sube1`, si alguien subió a sentarse con ellos */
    mueve(t, { s, tu = 0, sube = tu, fiesta = false, cohetes = false, cede = false, llueve = false, sube1 = false, deUna, mira, quieto: calma, ojo }) {
      const era = mandan;
      mandan = Boolean(plan) && !cede;
      G.visible = Boolean(plan);
      if (mandan !== era) for (const o of viejos()) o.obj.visible = !mandan;
      else if (mandan) for (const o of viejos()) o.obj.visible = false;
      if (!plan) return;
      const dt = max(0, t - antes), salta = deUna || t < antes - 0.5 || dt > 1;
      seg = ((s % 86400) + 86400) % 86400;
      if (deUna || antes < -90) abre = seg;
      antes = t;
      sigueATu(tu, sube, salta ? 0 : dt, salta);
      moja = salta ? Number(llueve) : tope(moja + (llueve ? dt : -dt) / 2.4);
      // La trampilla se abre para que pasen y se cierra sola.
      const k = max(abierta(plan, seg), visita?.abre(plan, seg, 'trampilla') ?? 0);
      c.hojas.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * 2.05 * k; });
      // Las dos puertas de la bodega, igual: cerradas mientras no pasa nadie. La del mar no se dibuja desde el pueblo, que la montaña la tapa.
      for (const p of c.puertas) {
        const e = max(entornada(plan, seg, p.cual), visita?.abre(plan, seg, p.cual) ?? 0);
        p.oscuro.visible = e > 0;
        p.quicio.visible = !p.lejos || !ojo || ojo.z < 60;
        p.hojas.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * 1.95 * e; });
      }
      let cosas = null;
      // Los cohetes de Nochebuena y de fin de año duran un buen rato: los celebran por ratitos, y entre uno y otro siguen en lo suyo.
      fiesta ||= cohetes && t % 17 < 6;
      alegria = tope(alegria + (fiesta ? dt : -dt) / 0.7);
      if (!fiesta && !alegria) brincan = -1; else if (brincan < 0) brincan = t;
      for (const o of todos) {
        const x = mandan ? gesto(o, seg, t) : null;
        o.obj.visible = Boolean(x);
        o.pisa.r = 0;
        if (!x) continue;
        const { h: H, p, g, L } = x;
        if (g.rato && RATOS[g.rato].cosas) cosas ??= RATOS[g.rato].cosas(seg - g.c0, g.dura);
        o.alto = L;
        const encoge = hazSitio(o, x, sube1, dt, salta), e = L / 100;
        o.obj.scale.set(e * (1 + encoge * 0.6), e * (1 - encoge), e * (1 + encoge * 0.6));
        o.obj.position.set(p.x, p.y, p.z);
        o.obj.rotation.set(0, p.ry, p.rz ?? 0);
        if (alegria > 0) celebra(o, H, g, t, fiesta);
        const w = t - o.toque, v = t - o.mirado;
        if (w >= 0 && w < 2.6 && !calma && !(H.anda > 0.3) && g.clase !== 'brinca') { const q = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w)); if (!(H.saluda > q)) { H.saluda = q; H.brazo = -1; } }
        if (ojo && v >= 0 && v < 4 && !calma && g.clase !== 'brinca') { const q = paso(0, 0.55, v) * (1 - paso(3.3, 4, v)), a = corto(atan2(ojo.x - p.x, ojo.z - p.z) - p.ry); H.gira = (H.gira ?? 0) * (1 - q) + tope(a, -1.05, 1.05) * q; H.cielo = mezcla(H.cielo ?? 0, 0.3, q); }
        for (const q of SUAVES) H[q] = o.suave[q] = (o.suave[q] ?? 0) + ((H[q] ?? 0) - (o.suave[q] ?? 0)) * (salta ? 1 : 1 - exp(-dt * 9));
        o.saluda = H.saluda;
        // Saluda con la patita al lado de la cabeza: es una postura más, encima de lo que tenga en esa mano.
        if (H.saluda > 0.001) {
          const i = (H.brazo ?? -1) > 0 ? 1 : 0, m = H.manos[i], quita = 1 - paso(0, 0.6, H.saluda);
          H.manos[i] = { capas: [...(m?.capas ?? (m ? [[m, 1]] : [])).map(([p1, w1]) => [p1, w1 * quita]), [[...HOLA, 0.5 + 0.5 * sin(t * 8.4)], H.saluda]] };
          H.ladea = (H.ladea ?? 0) - 0.08 * H.saluda * (i ? 1 : -1);
          H.saluda = 0;
        }
        o.anima(t, o.ultimo = { ...H, brazo: H.brazo ?? -1, mira });
        if (H.inclina) o.huesos[1].rotation.x += H.inclina; // la reverencia, desde la cadera
        if (o.quien === 'chiquitin') marcaToque(o, H.monta ?? 0);
        o.nieve(x.nieve !== null, x.nieve ?? -1, L);
        // La sombra de los pies se queda en el suelo aunque brinque; quien cae al hoyo no la tiene.
        const alto = g.clase === 'brinca' ? NIDO : p.y + 0.115 * L * (H.sienta ?? 0), r = (H.monta > 0.05 ? 0 : 1) * L * 0.78 * (g.clase === 'brinca' ? 1 - paso(0.2, 0.9, 1 - (p.z - PUESTOS.trampilla[2]) / 4.2) : 1);
        Object.assign(o.pisa, { x: p.x + 0.42 * L * (p.echado ?? 0), y: (p.echado ? NIDO + 0.06 : alto) + 0.04, z: p.z + L * 0.04, r: r > 0.02 ? r : 0 });
      }
      // El lápiz, el paquete y lo que comen.
      const reparto = mandan ? plan.repartos.find((r) => seg > r.desde && seg < r.hasta) ?? null : null;
      util.mueve((q) => { if (!mandan) return null; const { g } = donde(plan, q, seg); return g.rato ? { rato: g.rato, c: seg - g.c0, dura: g.dura } : null; }, { seg, moja, carta: mandan ? plan.carta : null, reparto });
      for (const { s: o, hace } of c.con) {
        const e = hace((r) => { const x = mandan ? plan.ratos[r] : null; return x ? { c: seg - x.c0, dura: x.dura } : null; }, t);
        o.obj.visible = Boolean(e);
        if (!e) continue;
        const { h: H } = e, S = o.suave ??= {};
        o.obj.position.set(e.x, e.y, e.z);
        o.obj.rotation.set(0, e.ry, 0);
        for (const q of SUAVES) H[q] = S[q] = (S[q] ?? 0) + ((H[q] ?? 0) - (S[q] ?? 0)) * (salta ? 1 : 1 - exp(-dt * 9));
        o.anima(t, { ...H, mira });
      }
      c.sueltas?.mueve(cosas, (q) => todos.find((s) => s.quien === q));
      visita?.mueve(t, { plan: mandan ? plan : null, seg, tu, tres: todos });
    },
    /** (731) Alguien que los visita con su propia cuenta del reloj (peluche-cena.js): `abre`, cuánto abre cada puerta; `mueve`, lo que hace en cada cuadro, ya con los tres en su sitio. */
    suma(v) { visita = v; G.add(v.grupo); alCambiar?.(v.grupo); },
    get visita() { return visita; },
    /** Para las pruebas: dónde está cada uno, de qué tamaño y en qué anda (`dentro`: ya cayendo al hoyo o en lo oscuro de la bodega). */
    get sitios() { return Object.fromEntries(todos.filter((o) => o.obj.visible).map((o) => { const { g, d } = donde(plan, o.quien, seg), p = o.obj.position; return [o.quien, { p: p.toArray(), alto: o.alto, rato: g.rato ?? g.clase, montado: (d?.monta ?? -1) >= 0, dentro: d?.hunde > 0.2 || (g.talla === 'abajo' && dentroDe(p.x, p.z)) }]; })); },
    /** (673) Lo que ocupan junto a «Tú» mientras lo saludan, desde que salen hacia él: [dónde se paran, cuánto miden]. Sus letreros no les caen encima. */
    get junto() {
      const i = mandan ? plan.viajes.findIndex(([, , r]) => r === 'saludan') : -1;
      if (i < 0 || seg < plan.viajes[i][0] || seg > (plan.viajes[i + 1]?.[0] ?? 0) + 2) return [];
      const r = saludar(corrido?.va ?? planTu, corrido?.lejos ?? planLejos ?? undefined);
      return r ? [['camisita', TALLA.arriba.camisita], ['guia', 9.7]].map(([q, m]) => [new T.Vector3(r.estan[q][0], r.altos[q], r.estan[q][1]), m]) : [];
    },
    /** (681) Las caras que «Tú» va a tener cerca cuando llegue al metro `s`: [x, y, z, radio]. Quien lo saluda anda con él; si va a pasar de su casa, ya estarán arriba. Con esto la tele escoge desde dónde mirarlo. */
    caras(s) {
      if (!mandan) return [];
      const van = plan.viajes.findIndex(([, , r]) => r === 'saludan'), vuelven = van >= 0 && plan.viajes[van + 1];
      if (vuelven?.[2] === 'arriba' && seg > vuelven[0] - 8 && seg < vuelven[1] + 2) return viejos().map((o) => [o.obj.position.x, o.obj.position.y + o.alto * 0.76, o.obj.position.z, o.alto * 0.33]); // ya se van a su nieve: cuando llegue la cámara estarán ahí
      const antes = this.junto.length ? planLejos ?? separa(planTu) : null, mas = antes && separa(s), lejos = mas && mas.guia * antes.guia > 0 ? mas : antes, r = lejos && saludar(s, lejos); // como en `sigueATu`
      if (!r) return todos.filter((o) => o.obj.visible).map((o) => [o.obj.position.x, o.obj.position.y + o.alto * 0.76, o.obj.position.z, o.alto * 0.33]);
      if (pasaDeLargo(antes, s)) return viejos().map((o) => [o.obj.position.x, o.obj.position.y + o.alto * 0.76, o.obj.position.z, o.alto * 0.33]); // donde se sientan siempre
      const { camisita: c, guia: g } = r.estan, { arriba: A } = TALLA, cara = ([x, z], y, m) => [x, y + m * 0.76, z, m * 0.33];
      return [cara(c, r.altos.camisita, A.camisita), cara(g, r.altos.guia, A.guia), cara([g[0] - Math.sin(g[2]) * HOMBROS.atras, g[1] - Math.cos(g[2]) * HOMBROS.atras], r.altos.guia + A.guia * HOMBROS.alto, A.chiquitin)];
    },
    /** La última carta de hoy (tres-plan.js), para el cartero y la maestra. */
    get carta() { return mandan ? plan.carta : null; },
    /** (677) Cuándo es hoy cada rato, para los vecinos que lo pasan con ellos: { c0: en qué segundo empieza, dura }. */
    get ratos() { return mandan ? plan.ratos : {}; },
    /** (681) En qué andan los tres ahora: `rato`, a qué van o qué hacen; `van`, si todavía van de camino; `fuera`, si no están en su nieve; `mira`, el rato que se ve desde fuera: al irse a otro lado, primero el que dejan. `null` si hoy no andan. */
    get anda() {
      if (!mandan) return null;
      const l = plan.viajes, i = l.findLastIndex(([a]) => a <= seg), rato = l[i]?.[2] ?? 'despiertan', van = i >= 0 && seg < l[i][1], mira = van && i > 0 && seg < l[i][0] + (l[i][1] - l[i][0]) * 0.35 ? l[i - 1][2] : rato, sale = (r) => RATOS[r].talla === 'abajo' || r === 'saludan';
      return { rato, van, fuera: sale(rato), mira: sale(mira) ? mira : '' };
    },
    /** Los viajes de hoy: [cuándo sale el primero, cuándo llega el último, a qué]. */
    get viajes() { return plan?.viajes ?? []; },
  };
}
