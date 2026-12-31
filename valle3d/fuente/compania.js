// (761) Los que acompañan a los tres hermanos: Puppy, en el almuerzo (peluche-almuerzo.js), y el más chico, todo el día (peque-dia.js). Van con la cuenta del reloj que llevan ellos (tres.js: `suma`) y no cambian nada de sus planes. Aquí se
// dibujan: sus cuerpos, sus sombras, la charola y las pupusas.
import * as T from 'three';
import { charola } from './chef.js';
import { enElTablado } from './en-el-tablado.js';
import { JUNTOS, prestados } from './con-ellos.js';
import { TOMA as V } from './gestos.js';
import { oso } from './osos.js';
import { abierta, AFUERA, donde, EN_LA_CENA, planDe, RITMO as RITMO_PEQUE, TALLA, visitas } from './peque-dia.js';
import { A_LA_BOCA, enElPlato, leSirven, PLATOS, puppy, RITMO, TIRO } from './peluche-almuerzo.js';
import { MIDE } from './peluche-lugares.js';
import { capas, entre, hecho } from './peluche-manos.js';
import { abreDeNoche, conCampo, deNoche } from './peluche-noche.js';
import { bocado, dentroDe, enLaAcera, HOLA, MESA, MUERDE, RATOS } from './tres-lugares.js';
import { pupusa } from './tres-utiles.js';
import { mezcla, paso, tope } from './util.js';
import { NOMBRE, sombras } from './vida.js';

const { PI, atan2, exp, floor, max, round, sin } = Math;
/** La charola en sus manos, en el regazo y en la mesa: en medidas de oso, y ya en la mesa, en metros, [x, y, z, giro]. */
const CHAROLA = { p: [0, 31, 38], s: 1.18, regazo: [0, 23, 39], mesa: [MESA.x - 3.2, MESA.tabla + 0.075, MESA.z + 0.02, 1.3] };
const BORDE = { en: [28.8, 28.6, 33.5], dedos: [-0.15, 0.05, 1], palma: [-0.5, 0.86, 0], polo: [42, 16, 0] }, EN_REGAZO = { ...BORDE, en: BORDE.en.map((v, k) => v + CHAROLA.regazo[k] - CHAROLA.p[k]) }, EMPUJA = { ...BORDE, en: [24, 33, 39] };
/** Dónde van en la charola las cuatro que reparte, dos y dos, del lado de la mesa: [x, y, z], en medidas de oso. */
const EN_CHAROLA = { guia: [-15.4, 5.4, 1], peque: [-7.4, 5.4, -7.2], chiquitin: [-15.4, 2, 1], camisita: [-7.4, 2, -7.2] }, CHICA = 0.56;
const SUAVES = ['saluda', 'baja', 'gira', 'ladea', 'mece', 'cielo'], corto = (a) => a - 2 * PI * round(a / (2 * PI));
/** Cuándo empieza cada quien una pupusa, [cada cuánto, desde dónde se cuenta]: los de tres-utiles.js. El guía solo comía pan: la suya, con la otra patita, en el rato en que no le dan. */
const COMEN = { camisita: [21, 13], chiquitin: [17, 6], peque: RITMO_PEQUE, guia: [78, 62.6] }, VOLTEAN = { camisita: 0.3, chiquitin: 0.32, guia: 0.28 };

/** @param {{ tarde?: boolean }} [op] `tarde`: el archivo llegó con el valle ya a la vista */
export function compania({ tarde = false } = {}) {
  const G = new T.Group(), S = sombras(2), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0), A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), palmas = new Map();
  G.name = 'compania';
  const uno = (quien, cuerpo, alto, fase) => { const s = oso(cuerpo, { alto, fase }); s.obj.visible = false; G.add(s.obj); return Object.assign(s, { quien, nombre: NOMBRE[quien], toque: -9, mirado: -9, suave: {} }); };
  const p1 = uno('peluche', 'peluche', MIDE.abajo, 2.2), k1 = uno('peque', 'pequePie', TALLA.arriba, 4.3), todos = [p1, k1];
  const uniforme = ['chef-mandil', 'chef-gorro'].map((q) => p1.viste(q));
  const presta = prestados();
  presta(EN_LA_CENA, 'oso', () => k1);
  const bandeja = hecho(charola), una = () => { const o = hecho(pupusa); o.visible = false; G.add(o); return o; }, reparte = Object.fromEntries(Object.keys(PLATOS).map((q) => [q, una()])), muerden = { peque: una(), peluche: una(), guia: una() };
  G.add(bandeja, S);
  bandeja.visible = false;
  let desde = tarde ? null : 0, plan1 = null, plan0 = null, abrigo = null, ahora = 0;

  /** Entre las dos patitas de `s`, o en una sola (`i`). */
  const palma = (s, i, toma) => { const k = `${s.quien} ${i} ${toma === MUERDE ? 1 : 0}`; if (!palmas.has(k)) palmas.set(k, s.da(i, new T.Object3D(), toma)); return palmas.get(k); };
  const entreLasDos = (s, v) => { palma(s, 0, A_LA_BOCA).getWorldPosition(v); return v.add(palma(s, 1, A_LA_BOCA).getWorldPosition(D)).multiplyScalar(0.5); };
  /** Una pupusa que se come: de donde está servida, `de`, a las patitas y a la boca, mordida a mordida. */
  function come(o, s, { sube, queda }, de, en, r = 0.8) {
    o.visible = queda > 0.02;
    if (!o.visible) return;
    en(A);
    o.position.copy(de).lerp(A, sube); o.position.y += 0.1 * s.alto * sin(PI * sube);
    o.rotation.set(0.95 * paso(0.3, 1, sube), s.obj.rotation.y, 0);
    o.scale.setScalar(max(0.01, r * paso(0, 0.5, queda) * mezcla(0.42, 1, queda)));
  }
  /** Lo pone donde le toca y lo mueve: saluda si lo tocan, voltea si le dejan el ratón encima y celebra una meta. */
  function vive(s, x, t, { dt, salta, alegria = 0, ojo, quieto, ocupado = false }) {
    const { p, L, H } = x, e = L / 100, i0 = s === k1 ? 1 : 0, w = t - s.toque, v = t - s.mirado;
    s.alto = L;
    s.obj.visible = true;
    s.obj.scale.setScalar(e); s.obj.position.set(p[0], p[1], p[2]); s.obj.rotation.set(x.rx ?? 0, p[3], x.rz ?? 0, 'YXZ');
    const k = (H.anda ?? 0) > 0.05 ? 0 : paso(0, 1, alegria);
    if (k) { for (const n of ['baja', 'gira', 'duerme', 'ladea', 'saluda']) H[n] = (H[n] ?? 0) * (1 - k); H.cielo = mezcla(H.cielo ?? 0, 0.4, k); H.mece = (H.mece ?? 0) * (1 - k) + 0.45 * k * sin(t * 2.4 + 2); H.cola = max(H.cola ?? 0, k); if (H.sienta) H.patalea = mezcla(H.patalea ?? 0, 1, k); if (!ocupado) H.manos = [0, 1].map((i) => ({ capas: [...(H.manos[i]?.capas ?? []).map(([a, n]) => [a, n * (1 - k)]), [V.sube, k * (0.8 + 0.2 * sin(t * 5.2 + i * 1.4))]] })); }
    if (w >= 0 && w < 2.6 && !quieto && !(H.anda > 0.3)) { const h = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w)); H.cola = max(H.cola ?? 0, h); H.cielo = max(H.cielo ?? 0, 0.3 * h); if (!ocupado && !H.duerme && h > (H.saluda ?? 0)) { H.saluda = h; H.brazo = -1; } }
    if (ojo && v >= 0 && v < 4 && !quieto && !H.duerme) { const h = paso(0, 0.55, v) * (1 - paso(3.3, 4, v)); H.gira = (H.gira ?? 0) * (1 - h) + tope(corto(atan2(ojo.x - p[0], ojo.z - p[2]) - p[3]), -1.05, 1.05) * h; H.cielo = mezcla(H.cielo ?? 0, 0.3, h); H.cola = max(H.cola ?? 0, h); }
    for (const n of SUAVES) H[n] = s.suave[n] = (s.suave[n] ?? 0) + ((H[n] ?? 0) - (s.suave[n] ?? 0)) * (salta || !s.antes ? 1 : 1 - exp(-dt * (n === 'saluda' ? 3.2 : 9)));
    if (H.anda !== undefined || s.anda > 0.001) H.anda = s.anda = (s.anda ?? 0) + ((H.anda ?? 0) - (s.anda ?? 0)) * (salta || !s.antes ? 1 : 1 - exp(-dt * 14));
    s.antes = true;
    if (H.saluda > 0.001) { const i = (H.brazo ?? -1) > 0 ? 1 : 0, quita = 1 - paso(0, 1, H.saluda); H.manos[i] = { capas: [...(H.manos[i]?.capas ?? []).map(([a, n]) => [a, n * quita]), [AFUERA, 2.6 * H.saluda * (1 - H.saluda)], [[...HOLA, 0.5 + 0.5 * sin(t * 8.4)], H.saluda]] }; H.saluda = 0; }
    s.anima(t, { ...H, mira: [0, 0] });
    enLaAcera?.(s);
    const r = L * 0.78 * (1 - paso(0, 0.8, x.hunde ?? 0)), y = x.piso ?? p[1] + 0.115 * L * (H.sienta ?? 0);
    S.setMatrixAt(i0, M.makeScale(r, 1, r * 0.92).setPosition(p[0] + 0.42 * L * (x.echado ?? 0), y + 0.04, p[2] + L * 0.04));
  }
  /** A los tres, que lo ven llegar: voltean cuando le toca a cada quien, y el guía, que solo comía pan, se come su pupusa. Lo suyo sigue igual. */
  presta.acada(RATOS.comen, (q, hace) => (c, dura) => {
    const h = hace(c, dura), w = plan1?.comen ? leSirven(plan1.L, q, c) : null, v = w === null ? 0 : entre(-1.6, -0.7, 1.9, 2.8, w), g = q === 'guia' && plan1?.comen ? mordida(c, dura) : null;
    if (v) { h.gira = mezcla(h.gira ?? 0, VOLTEAN[q], v); h.baja = (h.baja ?? 0) * (1 - v) + 0.12 * v; h.mece = (h.mece ?? 0) + 0.35 * entre(1.9, 2.3, 3, 3.6, w) * sin(c * 7); }
    if (g?.k) { h.manos = [capas([V.reposa, 0.8 * (1 - g.k)], [MUERDE, g.k]), h.manos[1]]; h.baja = (h.baja ?? 0) * (1 - g.k) + 0.14 * g.k; }
    return h;
  });
  /** La pupusa del guía: con la otra patita, en el rato en que no le están dando pan. */
  const mordida = (c, dura) => { const [cada, sale] = COMEN.guia, n = floor((c + sale) / cada), c0 = n * cada - sale; return c0 < 0 || c0 + 12 > dura || !plan1.L.some((v) => v.sirve.guia + TIRO.cae < c0) ? null : bocado(c - c0, cada, cada - 1); };

  /** El plan del más chico a esta hora. Al empezar otro día, el archivo ya estaba desde el principio. */
  const alDia = (plan, s) => { if (s < ahora - 3600) desde = 0; ahora = s; return (plan1 = JUNTOS.hoy = planDe(plan, desde ??= max(1, s))); };
  conCampo(() => (desde === null || !plan0 ? null : [ahora, desde, plan0]), presta);

  return {
    grupo: G, todos,
    /** El valle se apaga: se lleva lo suyo. (812) */
    retira() { presta.retira(); if (JUNTOS.hoy === plan1) JUNTOS.hoy = null; },
    /** A qué segundos del día sube el más chico con los de arriba. Lo usan las pruebas. */
    get visitas() { return plan0 ? visitas(plan0) : []; },
    /** Cuánto abre cada puerta, de 0 a 1. */
    abre: (plan, s, cual) => (cual === 'trampilla' ? max(abierta(alDia(plan, s), s), abreDeNoche(s, desde)) : 0),
    /** El gorro y la bufanda de Navidad del más chico. Devuelve si hay algo nuevo que vestir. */
    abriga(si) {
      if (!si && !abrigo) return false;
      const nuevo = !abrigo;
      abrigo ??= k1.viste('bufanda', '#2fb3bb', '#fff1dc');
      abrigo.visible = Boolean(si);
      return nuevo;
    },
    mueve(t, { plan, seg, tres, ...op }) {
      G.visible = Boolean(plan);
      if (!plan) return;
      alDia(plan, seg); plan0 = plan;
      const con = op.conTu, r = plan1.comen, c = r ? seg - r.c0 : -1e6, L = plan1.L, k = con?.peque ?? donde(plan1, plan, seg, dentroDe), y = L.length && !con ? puppy(L, c, dentroDe) : null, de = Object.fromEntries(tres.map((o) => [o.quien, o])), n = y ? null : con?.peluche ?? deNoche(plan, seg, desde) ?? plan1.puppy?.(seg);
      for (const o of uniforme) o.visible = !n; // de noche ya se lo quitó
      for (const [i, s, x] of [[0, p1, y ?? n], [1, k1, k]]) if (!x) { s.obj.visible = s.antes = false; S.setMatrixAt(i, NADA); }
      // Puppy, con su charola: la lleva por las dos orillas, la patita del lado de la mesa va echando las pupusas, y ya sentado la deja en la mesa.
      bandeja.visible = Boolean(y);
      if (y) {
        const { w, m, H } = y, lleva = 1 - m, suelta = paso(0.75, 1, m), e = y.L / 100;
        H.manos = [0, 1].map((i) => ({ capas: [...(H.manos[i]?.capas ?? []), [BORDE, 1 - suelta], [EN_REGAZO, w * (1 - paso(0, 0.6, m)) * (1 - suelta)], [EMPUJA, paso(0, 0.6, m) * (1 - suelta)], ...(!i && y.manos ? y.manos : [])].filter(([, n]) => n > 0.001) }));
        if (m >= 1) H.manos = H.manos.map((h) => (h.capas.length ? h : null));
        vive(p1, y, t, { ...op, ocupado: lleva > 0.02 });
        p1.obj.updateMatrixWorld(true);
        const [x0, y0, z0, r0] = CHAROLA.mesa, en = p1.huesos[1].localToWorld(A.set(...[0, 1, 2].map((j) => mezcla(CHAROLA.p[j], CHAROLA.regazo[j], w) - (j === 1 ? 12 : 0))));
        bandeja.position.copy(en).lerp(B.set(x0, y0, z0), m); bandeja.position.y += 0.22 * sin(PI * m);
        bandeja.rotation.y = p1.obj.rotation.y + corto(r0 - p1.obj.rotation.y) * m;
        bandeja.scale.setScalar(CHAROLA.s * e);
        bandeja.updateMatrixWorld(true);
        const ry = bandeja.rotation.y;
        for (const q in reparte) {
          const o = reparte[q], u = c - y.v.sirve[q], [a, b, d] = EN_CHAROLA[q], enMano = paso(TIRO.toma - 0.1, TIRO.toma + 0.25, u), va = tope((u - TIRO.suelta) / (TIRO.cae - TIRO.suelta));
          if (u >= TIRO.cae) continue;
          o.visible = true;
          bandeja.localToWorld(o.position.set(a, b, d));
          if (enMano) { palma(p1, 0, MUERDE).getWorldPosition(A); A.y += 0.03; o.position.lerp(A, enMano); }
          if (va) { const k0 = o.parte ??= new T.Vector3(); if (va < 0.08 || !o.va) k0.copy(o.position); o.position.copy(k0).lerp(A.set(...PLATOS[q]), va); o.position.y += 4 * 0.42 * va * (1 - va); }
          o.va = va > 0;
          o.scale.setScalar(mezcla(CHICA, 0.8, va)); o.rotation.set(0, ry, 2 * PI * va);
        }
        const c1 = y.comen;
        if (c1 && m >= 1) come(muerden.peluche, p1, bocado(c1.u, c1.dura, RITMO), bandeja.localToWorld(B.set(0, 5.4, 6.4)), (v) => entreLasDos(p1, v), 0.62); else muerden.peluche.visible = false;
      } else muerden.peluche.visible = false;
      if (!op.quieto && !con) { // (809) con «Tú» van a lo suyo
        enElTablado(k, n, seg, plan);
        plan1.salud?.(k, n, seg);
      }
      if (n) vive(p1, n, t, op);
      // Las que ya están servidas, hasta que cada quien se la come.
      for (const q in reparte) if (!y || c - y.v.sirve[q] >= TIRO.cae) { const n = enElPlato(L, q, c, COMEN[q]); reparte[q].visible = n > 0; if (n) { reparte[q].position.set(...PLATOS[q]); reparte[q].rotation.set(0, 0, 0); reparte[q].scale.setScalar(0.8 * n); } }
      const g = L.length && c > 0 && c < r.dura ? mordida(c, r.dura) : null;
      if (g && de.guia) { de.guia.obj.updateMatrixWorld(true); come(muerden.guia, de.guia, g, B.set(...PLATOS.guia), (v) => palma(de.guia, 0, MUERDE).getWorldPosition(v)); } else muerden.guia.visible = false;
      // El más chico.
      if (k) {
        vive(k1, k, t, { ...op, ocupado: k.carga || k.H.manos.some((m) => m?.capas?.some(([a, n]) => a === A_LA_BOCA && n > 0.05)) });
        k1.obj.updateMatrixWorld(true);
        const x = k.come;
        if (x) come(muerden.peque, k1, bocado(x.c, x.dura, x.n), B.set(...PLATOS.peque), (v) => entreLasDos(k1, v)); else muerden.peque.visible = false;
      } else muerden.peque.visible = false;
      S.instanceMatrix.needsUpdate = true;
    },
    /** Para las pruebas y la cámara: dónde está cada uno. */
    /** Dónde estarán en el segundo `s` del día. */
    iran: (s) => (plan0 ? [[p1, deNoche(plan0, s, desde) ?? plan1.puppy?.(s)], [k1, donde(plan1, plan0, s, dentroDe)]].flatMap(([o, d]) => (d?.p?.[1] < 4 ? [[d.p[0], d.p[2], o.alto]] : [])) : []),
    get sitios() { return Object.fromEntries(todos.filter((s) => s.obj.visible).map((s) => [s.quien, { p: s.obj.position.toArray(), alto: s.alto, dentro: false, rato: s === p1 && uniforme[0].visible ? 'comen' : 'peque' }])); },
    /** Para movimiento.mjs. */
    revisa: () => (bandeja.visible ? [{ que: 'la charola del almuerzo', p: bandeja.position }] : []),
  };
}
