// (670) Los tres hermanos andan por el valle: el guía, el de la camisita y el chiquitín bajan de la cumbre, hacen su día con los vecinos y vuelven a dormir a su nieve. Van aparte del pueblo de siempre: tienen sus
// cuerpos de pie, sus sombras y sus cosas, y mientras mandan ellos los tres sentados de `vida.js` no se ven. Dónde está cada uno lo dice el reloj (tres-plan.js); qué hace ahí, su rato (tres-lugares.js).
import * as T from 'three';
import { halos } from './camino.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { oso } from './osos.js';
import { alero, BISAGRA, bodega, hoja, HUECO, manta, NIEVE, nieveDeEscalera, osoDeNieve, penumbra, pescado, porton, salpicadura, tablita, tazas, trampilla } from './tres-cosas.js';
import { ANDAN, dentroDe, ESCALERA, NIDO, PUESTOS, RATOS, TALA, TALLA } from './tres-lugares.js';
import { abierta, donde, entornada, planDelDia, porVoltear, sola } from './tres-plan.js';
import { Modelo, mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, exp, max, min, sin } = Math;
const CUERPO = { guia: 'guiaPie', camisita: 'camisitaPie', chiquitin: 'andariego' }, FASE = { guia: 0.4, camisita: 1.8, chiquitin: 3.1 };
/** Al caer al hoyo, las dos manos juntas por encima de la cabeza: así caben. */
const ZAMBULLE = { en: [13, 91, 9], dedos: [-0.2, 1, 0.05], palma: [-0.9, 0, 0.3], polo: [40, 62, 0] };
/** Lo que no salta de un valor a otro: si a medio gesto toca hacer otra cosa, lo de antes se va y lo nuevo entra. */
const SUAVES = ['saluda', 'baja', 'gira', 'ladea', 'mece', 'cielo'], NUMEROS = [...SUAVES, 'sienta', 'patalea', 'rumbo'];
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

/** @param {{ alCambiar?: (o: T.Object3D) => void, viejos: () => any[] }} op `viejos`: los tres de siempre, que se esconden mientras andan estos */
export function tres({ alCambiar, viejos }) {
  const G = new T.Group(), todos = [];
  G.visible = false;
  G.name = 'hermanos';
  let hoy = null, plan = null, c = null, antes = -99, seg = 0, mandan = false;

  function levanta() {
    const m = new Modelo(), v = new Modelo(), en = (donde1, f) => m.en({ x: donde1[0], y: donde1[1], z: donde1[2], ry: donde1[3] }, f), suelta = (f, ...x) => { const n = new Modelo(); f(n, ...x); return arma(n); };
    en(PUESTOS.alero, () => alero(m));
    nieveDeEscalera(m, ESCALERA);
    en(PUESTOS.trampilla, () => trampilla(m));
    en(PUESTOS.manta, () => manta(m));
    en(PUESTOS.tablita, () => tablita(m));
    const [bx, by, bz, br] = PUESTOS.bodega;
    m.en({ x: bx, y: by, z: bz, ry: br }, () => v.en({ x: bx, y: by, z: bz, ry: br }, () => bodega(m, v)));
    const fijo = arma(m, v), oscuro = pone(penumbra(), PUESTOS.bodega), quicio = pone(new T.Group(), PUESTOS.bodega), puertas = [-1, 1].map((l) => { const h = suelta(porton, l); h.position.set(l * BISAGRA[0], 0.1, BISAGRA[1]); quicio.add(h); return h; }), hojas = [-1, 1].map((l) => { const h = new T.Group(); h.add(suelta(hoja, l)); h.position.set(PUESTOS.trampilla[0] + l * HUECO, PUESTOS.trampilla[1] + 0.2, PUESTOS.trampilla[2]); return h; });
    const agua = arma(new Modelo().esfera(0.01, '#ffffff', { n: 5 })).children[0].material;
    c = { hojas, puertas, oscuro, solas: [pone(suelta(tazas), PUESTOS.tazas), pone(suelta(osoDeNieve), PUESTOS.osoDeNieve)], pescado: suelta(pescado), salpica: salpicadura(0.8, agua) };
    c.salpica.malla.geometry.addGroup(0, Infinity, 0); // así nadie la simplifica ni la junta con otras: cambia en cada cuadro
    c.pescado.visible = false;
    G.add(fijo, oscuro, quicio, ...hojas, ...c.solas, c.pescado, c.salpica.malla, halos([[bx + sin(br) * 1.05, by + 3.7, bz + Math.cos(br) * 1.05, 2.6]], '#ffb04a', 0.5));
    for (const q of ['guia', 'camisita', 'chiquitin']) {
      const s = oso(CUERPO[q], { alto: TALLA.arriba[q], fase: FASE[q] }), viejo = viejos().find((o) => o.quien === q);
      Object.assign(s, { quien: q, nombre: viejo?.nombre ?? q, toque: -9, mirado: -9, crecio: 1, suave: {}, nieve: nieveEncima(s), pisa: { x: 0, y: 0, z: 0, r: 0 } });
      if (viejo) viejo.suplente = s; // su sombra de los pies es la del de siempre (vida.js): un dibujo menos
      s.obj.visible = false;
      G.add(s.obj);
      todos.push(s);
    }
  }
  /** Lo que hace en este momento: { h: el gesto, x, y, z, ry }. */
  function gesto(s, s0, t) {
    const q = s.quien, { g, d, u, queda, sig } = donde(plan, q, s0);
    if (!d) return null;
    const H = { manos: [null, null] }, p = { x: d.x, y: d.y, z: d.z, ry: d.ry }, L = TALLA[g.talla][q];
    if (g.clase === 'anda') {
      Object.assign(H, { anda: d.anda, zanco: d.dist / (0.577 * L), gira: 0.26 * sin(s0 * 0.41 + FASE[q] * 2) * paso(0.4, 1, d.anda) });
      if (q === 'camisita') H.mece = 0.3 * sin(s0 * 2.4) * d.anda;
    } else if (g.clase === 'brinca') {
      H.prepara = d.prepara;
      H.manos = [0, 1].map(() => ({ capas: [[V.sube, d.vuela * (1 - d.hunde)], [ZAMBULLE, d.vuela * d.hunde]] }));
      H.cielo = 0.3 * d.vuela;
    } else {
      const r = RATOS[g.rato], k = min(g.t0 > 0 ? paso(0.1, 1.3, u) : 1, sig ? paso(0, 1.1, queda) : 1);
      if (r) {
        const cc = s0 - g.c0, h = r.hace[q](cc, g.dura), a = r.asiento?.[q];
        Object.assign(H, aMedias(h, k));
        H.manos = H.manos ?? [null, null];
        p.ry += H.rumbo ?? 0;
        // Se voltea dando pasitos.
        if (h.rumbo !== undefined && !h.sienta) { const v = abs((r.hace[q](cc + 0.12, g.dura).rumbo ?? 0) - (r.hace[q](cc - 0.12, g.dura).rumbo ?? 0)) / 0.24; H.anda = 0.42 * tope(v / 1.1); H.zanco = (h.rumbo * 0.55) / (0.577 * L) * 1.6; }
        if (a) { const w = H.sienta ?? 0; p.x = mezcla(p.x, a[0], w); p.z = mezcla(p.z, a[2], w); p.y = mezcla(p.y, a[1] - 0.115 * L, w); H.anda = 1.6 * w * (1 - w) * (w < 1 ? 1 : 0); H.zanco = w * 1.5; }
      }
      // Recién salido del atajo se sacude la nieve, de la cabeza a los pies.
      if (g.sacude !== undefined) { const w = u, e = paso(0.1, 0.3, w) * (1 - paso(0.9, 1.25, w)); H.ladea = (H.ladea ?? 0) + 0.2 * e * sin(w * 21); H.mece = (H.mece ?? 0) + 1.5 * e * sin(w * 21 + 0.7); H.baja = 0.5 * e; H.manos = [0, 1].map(() => ({ capas: [[V.alas, 0.55 * e]] })); }
      // Antes de irse mira por dónde va.
      if (sig?.P) H.gira = (H.gira ?? 0) * paso(0, 1, queda) + tope(porVoltear(g, sig), -0.6, 0.6) * (1 - paso(0.1, 0.9, queda));
    }
    // La nieve: la trae puesta al salir y se le cae al sacudirse.
    const nieve = g.sacude !== undefined ? u : g.talla === 'abajo' && g.clase === 'anda' && sig?.sacude !== undefined ? -1 : null;
    return { h: H, p, g, L, nieve };
  }
  return {
    grupo: G, todos,
    /** Si hoy mandan ellos: entonces los tres de siempre no se ven. */
    get activo() { return mandan; },
    /** Lo sembrado que estorba. */
    estorba: (x, z, r) => Boolean(hoy) && TALA.some(([a, b, k]) => (x - a) ** 2 + (z - b) ** 2 < (k + r * 0.4) ** 2),
    /** Lo de hoy (dia-3d.js: `hermanos`), o nada. Devuelve si hay algo nuevo que vestir. */
    pon(dia) {
      if (!dia || !ANDAN) { if (hoy) { hoy = plan = null; G.visible = false; } return false; }
      hoy = dia;
      plan = planDelDia(dia.ratos);
      if (todos.length) return false;
      levanta();
      alCambiar?.(G);
      return true;
    },
    /** @param {number} t el reloj de la escena @param {{ s: number, cede?: boolean, deUna: boolean, mira: number[], quieto: boolean, ojo?: T.Vector3 }} op `s`, los segundos del día; `cede`, si los de siempre están en lo suyo (la acampada, las Gemínidas) */
    mueve(t, { s, cede = false, deUna, mira, quieto: calma, ojo }) {
      const era = mandan;
      mandan = Boolean(plan) && !cede;
      G.visible = Boolean(plan);
      if (mandan !== era) for (const o of viejos()) o.obj.visible = !mandan;
      else if (mandan) for (const o of viejos()) o.obj.visible = false;
      if (!plan) return;
      const dt = t - antes, salta = deUna || dt < 0 || dt > 1;
      antes = t;
      seg = ((s % 86400) + 86400) % 86400;
      // La trampilla se abre para que pasen y se cierra sola; cuando ya no queda nadie, salen las tazas y el oso de nieve.
      const k = abierta(plan, seg), sola1 = sola(plan, seg);
      c.hojas.forEach((h, i) => { h.rotation.z = (i ? -1 : 1) * 2.05 * k; });
      // La puerta de la bodega, igual: cerrada mientras no pasa nadie.
      const e = entornada(plan, seg);
      c.oscuro.visible = e > 0;
      c.puertas.forEach((h, i) => { h.rotation.y = (i ? 1 : -1) * 1.95 * e; });
      c.solas.forEach((o, i) => { const w = paso(0, 1, tope(sola1 * 1.35 - i * 0.35)), f = w * (1 + 0.5 * w * (1 - w)); o.visible = w > 0.001; o.scale.setScalar(max(0.001, f)); });
      let cosas = null;
      for (const o of todos) {
        const x = mandan ? gesto(o, seg, t) : null;
        o.obj.visible = Boolean(x);
        o.pisa.r = 0;
        if (!x) continue;
        const { h: H, p, g, L } = x;
        if (g.rato && RATOS[g.rato].cosas) cosas ??= RATOS[g.rato].cosas(seg - g.c0, g.dura);
        o.alto = L;
        o.obj.scale.setScalar(L / 100);
        o.obj.position.set(p.x, p.y, p.z);
        o.obj.rotation.y = p.ry;
        const w = t - o.toque, v = t - o.mirado;
        if (w >= 0 && w < 2.6 && !calma && !(H.anda > 0.3) && g.clase !== 'brinca') { const q = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w)); if (!(H.saluda > q)) { H.saluda = q; H.brazo = -1; } }
        if (ojo && v >= 0 && v < 4 && !calma && g.clase !== 'brinca') { const q = paso(0, 0.55, v) * (1 - paso(3.3, 4, v)), a = corto(atan2(ojo.x - p.x, ojo.z - p.z) - p.ry); H.gira = (H.gira ?? 0) * (1 - q) + tope(a, -1.05, 1.05) * q; H.cielo = mezcla(H.cielo ?? 0, 0.3, q); }
        for (const q of SUAVES) H[q] = o.suave[q] = (o.suave[q] ?? 0) + ((H[q] ?? 0) - (o.suave[q] ?? 0)) * (salta ? 1 : 1 - exp(-dt * 9));
        o.saluda = H.saluda;
        o.anima(t, { ...H, brazo: H.brazo ?? -1, mira });
        o.nieve(x.nieve !== null, x.nieve ?? -1, L);
        // La sombra de los pies se queda en el suelo aunque brinque; quien cae al hoyo no la tiene.
        const alto = g.clase === 'brinca' ? NIDO : p.y + 0.115 * L * (H.sienta ?? 0), r = L * 0.78 * (g.clase === 'brinca' ? 1 - paso(0.2, 0.9, 1 - (p.z - PUESTOS.trampilla[2]) / 4.2) : 1);
        Object.assign(o.pisa, { x: p.x, y: alto + 0.04, z: p.z + L * 0.04, r: r > 0.02 ? r : 0 });
      }
      const pz = cosas?.pescado, sa = cosas?.salpica;
      c.pescado.visible = Boolean(pz);
      if (pz) { c.pescado.position.set(...pz.p); c.pescado.rotation.set(...pz.r); c.pescado.scale.setScalar(pz.s); }
      if (sa) c.salpica.malla.position.set(...sa.p);
      c.salpica.mueve(sa?.k ?? 0);
    },
    /** Para las pruebas: dónde está cada uno, de qué tamaño y en qué anda (`dentro`: ya cayendo al hoyo o en lo oscuro de la bodega). */
    get sitios() { return Object.fromEntries(todos.filter((o) => o.obj.visible).map((o) => { const { g, d } = donde(plan, o.quien, seg), p = o.obj.position; return [o.quien, { p: p.toArray(), alto: o.alto, rato: g.rato ?? g.clase, dentro: d?.hunde > 0.2 || (g.talla === 'abajo' && dentroDe(p.x, p.z)) }]; })); },
    /** Los viajes de hoy: [cuándo sale el primero, cuándo llega el último, a qué]. */
    get viajes() { return plan?.viajes ?? []; },
  };
}
