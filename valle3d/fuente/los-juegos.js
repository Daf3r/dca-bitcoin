// (766) El día de Puppy y del más chico con los tres hermanos: van con ellos a sus ratos y juegan en el prado. Es un archivo aparte: se pide de día, con el del cachorrito (peluche.js), y si no llega los tres siguen en lo suyo y ellos dos como antes.
// Quién va a qué hora, en juntos-plan.js; los juegos, en juegos.js; dónde se ponen, en juntos-lugares.js. Aquí está lo que hacen parados junto a ellos, y la pelota.
import * as T from 'three';
import { hay } from './aparte.js';
import { JUNTOS, prestados } from './con-ellos.js';
import { cosasDelBarrilete } from './barrilete.js';
import { TOMA as V } from './gestos.js';
import { SUYAS } from './juego-propio.js';
import { enJuego, hace, L, pelota, RADIO, sumaPlaza, sumaRondas, va, visitasPrado } from './juegos.js';
import { bola, charola, pieza } from './juegos-cosas.js';
import { bandeja, COMO, hombros } from './juegos-mas.js';
import { R, SITIO } from './juntos-lugares.js';
import { acompana, salud, SUYO } from './juntos-papeles.js';
import { diaDe, tramoDe } from './juntos-plan.js';
import { donde as deLosTres } from './tres-plan.js';
import { capas, entre, pisoAbajo, RATOS } from './tres-lugares.js';
import { paso } from './util.js';
import { sombras } from './vida.js';

const { max, min, sin } = Math, esJuego = (r) => Boolean(RATOS[r].prado || RATOS[r].plaza), TRES = ['guia', 'camisita', 'chiquitin'];
/** Cuánto después que sus hermanos hace las cosas el más chico. */
const COMPAS = 1.3, NUMEROS = ['gira', 'baja', 'cielo', 'ladea', 'mece', 'saluda', 'brinca', 'prepara'], DE_PUPPY = [...NUMEROS, 'sienta', 'duerme'];

/** El más chico, junto a uno de sus hermanos: lo mismo que él, un compás después. Lo que el otro lleva en las manos, no. */
function copia(r, c, dura) {
  const h = RATOS[r].hace[SITIO[r].como](max(0, c - COMPAS), dura), H = { mece: 0.2 * sin(c * 1.1) };
  for (const n of NUMEROS) if (h[n]) H[n] = h[n];
  if (h.sienta) H.brinca = 0;
  const lleva = (m) => m?.capas?.some(([p, k]) => k > 0.05 && (p === V.vara || p === V.caja || p === V.reposa));
  H.manos = [0, 1].map((i) => { const m = h.manos?.[i]; return !m || lleva(m) ? null : m.capas ? { capas: [...m.capas] } : { capas: [[m, 1]] }; });
  return H;
}
/** En las manos del guía (el avioncito): se mece con su cuerpo, que camina, y se acuesta hacia delante conforme lo levanta. `k`: cuánto lo lleva ya. Devuelve lo que se inclina. */
const pecho = new T.Vector3(), rumbo = new T.Euler(0, 0, 0, 'YXZ');
function enSusBrazos(p, k, ola) {
  const G = JUNTOS.tres?.[0], l = L.peque / 100, y = p[1];
  if (!G) return {};
  G.obj.updateMatrixWorld(true);
  const cuerpo = G.huesos[1], [rx, ry, rz] = rumbo.setFromQuaternion(cuerpo.getWorldQuaternion(giro)).toArray(), t = 1.25 * paso(0.15, 1, k) + 0.5 * rx * k, kk = paso(0, 1, k);
  cuerpo.localToWorld(pecho.set(0, 24 + ola, 62)); // su panza, entre las dos manos
  pecho.y -= 50 * l * Math.cos(t); pecho.x -= 50 * l * sin(t) * sin(ry); pecho.z -= 50 * l * sin(t) * Math.cos(ry);
  p[0] += (pecho.x - p[0]) * kk; p[1] += (pecho.y - y) * kk; p[2] += (pecho.z - p[2]) * kk; p[3] += Math.atan2(sin(ry - p[3]), Math.cos(ry - p[3])) * kk;
  return { rx: t, rz: rz * kk };
}

/** Dónde está `q` y qué hace en el segundo `s`, si anda abajo: { p, L, H, piso }. Nada si no se le ve. */
function donde(d, s) {
  const g = tramoDe(d, s), { q } = d;
  if (g?.w) {
    const w = g.w.ve(s);
    if (!w) return null;
    const v = w.anda, feliz = 0.5 + 0.5 * sin(s * 0.9);
    return { p: [w.x, w.y, w.z, w.ry], L: L[q], piso: w.y, g, H: { anda: v, zanco: w.zanco, mece: 0.35 * sin(s * 2.6) * v, gira: 0.3 * sin(s * 0.55 + (q === 'peque' ? 1 : 3)) * v, cielo: 0.08 * v, cola: 1, manos: [null, null].map((_, i) => capas([V.sube, 0.35 * feliz * paso(0.75, 1, v) * (0.6 + 0.4 * sin(s * 5 + i * 2))])) } };
  }
  if (!g?.r) return null;
  const { r } = g, u = s - g.t0, k = min(paso(0, 1, u), paso(0, 0.9, g.t1 - s)), { c0, dura } = JUNTOS.hoy.plan.ratos[r], c = s - c0, [x, z, ry] = R[r].estan[q];
  if (esJuego(r)) {
    const e = va(r, q, c, dura, JUNTOS.hoy.llegan[r]), y = pisoAbajo(e.x, e.z), h = JUNTOS.hace(r, q, c, dura), aun = paso(0, 0.6, g.t1 - s), H = { ...h, anda: e.anda, zanco: e.zanco, manos: (h.manos ?? []).map((m) => m && { capas: m.capas.map(([p, n]) => [p, n * aun]) }) }, p = [e.x, e.y ?? y, e.z, e.ry];
    for (const n of NUMEROS) if (H[n]) H[n] *= aun;
    if (e.vuela) H.vuela = e.vuela;
    return { p, L: L[q], piso: y, g, H, ...(e.vuela && enSusBrazos(p, e.vuela, e.ola)), ...e.carga?.(p, JUNTOS.tres?.[0]) };
  }
  const papel = q === 'peluche' && SUYO[r], hace1 = (s) => papel(s - c0, dura, s - g.t0, g.t1 - s), h = papel ? hace1(s) : q === 'peque' ? copia(r, c, dura) : acompana(u), e = h.en ?? { x, z, ry }, y = pisoAbajo(e.x, e.z), H = { cola: h.cola };
  for (const n of papel ? DE_PUPPY : NUMEROS) if (h[n]) H[n] = h[n] * (n === 'brinca' && k < 1 ? 0 : k);
  H.manos = h.manos.map((m) => m && { capas: m.capas.map(([p, n]) => [p, n * k]) });
  // Para voltearse da pasitos, como los tres (tres.js); y sentado queda en el pasto.
  if (h.rumbo) { H.anda = 0.42 * min(1, Math.abs(hace1(s + 0.12).rumbo - hace1(s - 0.12).rumbo) / 0.264); H.zanco = (1.525 * h.rumbo) / L[q]; } else if (h.en) { H.anda = e.anda; H.zanco = e.zanco; }
  return { p: [e.x, y - 0.115 * L[q] * (H.sienta ?? 0), e.z, e.ry + (h.rumbo ?? 0) * k], L: L[q], piso: y, g, H };
}

/**
 * El plan de los dos: lo llama peque-dia.js al hacer el suyo (`p`), con lo que ya sabe hacer él: estarse en su tablado (`casa`), tirarse al hoyo (`baja`), volver (`vuelve`) y almorzar (`mesa`). `desde`: el segundo en que llegaron los archivos.
 */
function dia(p, plan, desde, { casa, baja, vuelve, mesa, visitas, CAMINO }) {
  const correo = plan.ratos.cartero;
  if (correo) p.salud = (chico, puppy, s) => salud(chico, puppy, s, correo.c0);
  const { l, abre } = p, dura = (f) => { const n = f(0); l.length = abre.length = 0; return n; }, almuerzo = mesa.length ? [mesa[0].t0, max(mesa.at(-1).t1, p.acaba)] : [0, 0];
  const pup = diaDe('peluche', plan, desde, null, { baja: CAMINO, sube: CAMINO, mesa: almuerzo }), chico = diaDe('peque', plan, desde, pup, { baja: dura(baja), sube: dura(vuelve), mesa: almuerzo });
  plan.visitas = visitas.filter((t) => !pup.some((g) => g.en === 'casa' && g.t0 < t + 40 && g.t1 > t - 5)); // con Puppy en el tablado se queda junto a él
  for (const g of chico) {
    if (g.en === 'casa') casa(g.t0, g.t1); else if (g.en === 'baja') baja(g.t0); else if (g.en === 'sube') vuelve(g.t0); else if (g.en === 'mesa') l.push(...mesa); else l.push({ t0: g.t0, t1: g.t1, pone: (s) => donde(chico, s) });
  }
  const llegan = {}, portones = [];
  for (const d of [pup, chico]) for (const g of d) { if (g.r) llegan[g.r] = max(llegan[g.r] ?? 0, g.t0 + 0.6 - plan.ratos[g.r].c0); if (g.w) portones.push(...g.w.portones); }
  Object.assign(p, { plan, llegan, portones, dias: [pup, chico], pasos: pup.filter((g) => g.en === 'baja' || g.en === 'sube').map((g) => [g.t0, g.en === 'baja']), puppy: (s) => donde(pup, s),
    /** (816) Dónde va a estar cada uno de los cinco en ese segundo y hacia dónde mirará, `[x, z, ry]`: la cámara de la tele se les adelanta. */
    estara: (q, s) => {
      if (q === 'peque' || q === 'peluche') { const d = donde(q === 'peque' ? chico : pup, s)?.p; return d ? [d[0], d[2], d[3]] : null; }
      if (!TRES.includes(q)) return null;
      const { g, d } = deLosTres(plan, q, s);
      if (!d) return null;
      const e = RATOS[g.rato]?.va?.(q, s - g.c0, g.dura, desde - g.c0) ?? d; // jugando corren: por dónde van lo dice el juego
      return [e.x, e.z, e.ry];
    } });
  p.retos = visitasPrado(p);
}

const eje = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), Q = new T.Quaternion(), giro = new T.Quaternion(), E = new T.Euler();
/** En el avioncito las palmas se encuentran después del vaivén del paso. El punto común
 * queda entre los dos, en proporción a la talla y un poco delante de los cuerpos. */
function deLaMano(u, a, b) {
  const k = hombros.seDanLaMano(u);
  if (!k || !a?.obj.visible || !b?.obj.visible) return;
  A.subVectors(b.obj.position, a.obj.position).setY(0).normalize();
  B.copy(a.obj.position).lerp(b.obj.position, a.alto / (a.alto + b.alto));
  B.x -= 0.12 * A.z; B.z += 0.12 * A.x; B.y += 0.99 + 0.04 * sin(u * 3.2);
  for (const [s, i] of [[a, 1], [b, 0]]) {
    const brazo = s.anima.brazos[i], l = brazo.l, cu = s.huesos[1], e = s.obj.scale.x;
    // Desde la muñeca hasta el agarre van 4,6 unidades hacia los dedos y 6,28 hasta la piel de las almohadillas.
    C.copy(B).addScaledVector(A, -l * 6.28 * e);
    C.y -= l * 4.6 * e;
    cu.worldToLocal(C); C.y += 12;
    brazo.meta.lerp(C, k);
    cu.getWorldQuaternion(giro).invert();
    const dedos = C.set(0, l, 0).applyQuaternion(giro).toArray(), palma = C.copy(A).multiplyScalar(l).applyQuaternion(giro).toArray();
    brazo.pone.slerp(s.anima.giroVivo(i, dedos, palma), k);
    s.anima.llega(brazo);
  }
}
/** Lo que llevan y lo que hay en el pasto, un juego cada función: se arma la primera vez que se juega. Devuelve el grupo, lo que se mueve en el segundo `u` y lo que mira movimiento.mjs. `quien(q)`: ese oso; `palma(q, i, toma)`: su patita. */
const COSAS = {
  pelota() {
    const o = pieza(bola), antes = new T.Vector3();
    return { que: [o], sombra: [1], mueve(u, { salta, pisa, hay }) {
      o.scale.setScalar((RADIO / 10) * hay);
      // Mientras no empieza, y cuando ya acabó, está en el pasto, delante de quien la va a tomar. Rueda hacia donde va: gira sobre el eje que cruza su camino.
      const { p, de } = pelota(u);
      o.position.set(p[0], p[1] + pisoAbajo(p[0], p[2]), p[2]);
      eje.set(o.position.z - antes.z, 0, antes.x - o.position.x);
      const d = eje.length();
      if (!salta && d > 1e-4 && d < 1 && !de) o.quaternion.premultiply(giro.setFromAxisAngle(eje.multiplyScalar(1 / d), d / RADIO));
      antes.copy(o.position);
      pisa(0, p[0], p[2], RADIO * 2.6, p[1] - RADIO);
    } };
  },
  bandeja() {
    const que = ['peluche', 'peque'].map((q) => Object.assign(pieza(charola), { q })), PASTO = { peluche: [-4.55, 106.3], peque: [-1.35, 104.15] };
    return { que, sombra: [1, 1], mueve(u, { quien, palma, va: donde1, pisa, hay }) {
      que.forEach((o, i) => {
        const s = quien(o.q), l = L[o.q], e = l / 100, d = donde1(o.q), { en, ladea } = bandeja.lleva(o.q, u), k = paso(0, 1, en), alto = paso(0, 1, en - 1), [x, z] = PASTO[o.q];
        s.obj.updateMatrixWorld(true);
        palma(o.q, 0, COMO).getWorldPosition(A).add(palma(o.q, 1, COMO).getWorldPosition(B)).multiplyScalar(0.5);
        A.x += 0.05 * l * sin(d.ry); A.z += 0.05 * l * Math.cos(d.ry); A.y += 0.025 * l;
        s.huesos[2].localToWorld(B.set(0, 46, -1));
        C.set(x, pisoAbajo(x, z) + 0.03, z).lerp(A, k).lerp(B, alto);
        o.position.copy(C); o.position.y += 0.25 * l * sin(Math.PI * alto);
        s.huesos[2].getWorldQuaternion(giro);
        o.quaternion.setFromEuler(E.set(0, d.ry * Math.min(1, k), 0)).multiply(Q.setFromEuler(E.set(0, 0, -0.6 * ladea * k))).slerp(giro, 0.6 * alto);
        o.scale.setScalar(e * 0.95 * hay);
        pisa(i, C.x, C.z, 0.5 * l * (1 - k), 0);
      });
    } };
  },
  barrilete: cosasDelBarrilete,
  ...SUYAS,
};
/** Lo que se suma a los tres (tres.js: `suma`): lo que llevan a sus juegos y la puerta que se abre para ellos dos. Desde aquí el más chico y Puppy tienen su día entero. `visitas`: quién más anda con ellos (compania.js). */
export function juegos(visitas = {}) {
  const extra = hay('otras-rondas');
  sumaRondas(extra?.RONDAS);
  if (extra) Object.assign(COSAS, extra.objetos(pieza));
  // (941) Lo de la plaza se baja solo el día que toca. Si llega después (la página amaneció abierta), el plan se hace otra vez: cada actividad dura lo suyo.
  let elDia = dia;
  const conPlaza = (plaza) => { sumaPlaza(plaza?.ACTOS); if (plaza) Object.assign(COSAS, plaza.objetos(pieza)); };
  conPlaza(hay('en-la-plaza'));
  const presta = prestados();
  presta(JUNTOS, 'dia', () => elDia);
  presta(JUNTOS, 'enJuego', () => enJuego);
  presta(JUNTOS, 'va', () => (r, q, c, dura) => { const e = JUNTOS.hoy?.llegan && va(r, q, c, dura, JUNTOS.hoy.llegan[r] ?? 1e9); return e && { x: e.x, y: e.y, z: e.z, ry: e.ry, anda: e.anda, dist: e.zanco * 0.577 * L[q] }; });
  let invitados, omite, ultimo;
  // Al reducir el reloj al día (tres.js) puede perder unos picosegundos.
  const durante = (s) => JUNTOS.hoy?.retos?.find(p => p.inicio <= s + 1e-9 && s + 1e-9 < p.fin);
  const reto = (s) => { const p = invitados && durante(s); return p !== omite ? p : null; };
  presta(JUNTOS, 'hace', () => (r, q, c, dura) => {
    const d = JUNTOS.hoy;
    if (!d?.llegan) return;
    const h = hace(r, q, c, dura, d.llegan[r] ?? 1e9);
    if (!invitados) return h;
    const s = d.plan.ratos[r].c0 + c, p = reto(s);
    return p ? invitados.reacciona(p.turno, max(0, s - p.inicio), q, h) : h;
  });
  const G = new T.Group(), S = sombras(2), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0), hechas = {}, palmas = new Map();
  let suyas = null, ellos = null;
  G.name = 'juegos'; G.add(S);
  const pisa = (i, x, z, r, alto) => { const n = r * (1 + 0.25 * alto) * paso(6, 2, alto); S.setMatrixAt(i, M.makeScale(n, 1, n).setPosition(x, pisoAbajo(x, z) + 0.03, z)); };
  return {
    grupo: G, todos: [],
    /** El valle se apaga: se lleva lo suyo. (812) */
    retira() { presta.retira(); if (JUNTOS.tres === ellos) JUNTOS.tres = null; },
    // Una descarga a mitad del turno no debe hacer aparecer invitados
    // ni cambiar las manos de la familia hasta la próxima entrada.
    invita(x) { if (x !== invitados) { invitados = x; omite = durante(ultimo); } },
    /** (814) Las visitas de hoy, con su turno, y en qué segundo del día empiezan y acaban: la tele las va a ver. */
    get retos() { return invitados ? JUNTOS.hoy?.retos ?? [] : []; },
    plaza(x) { conPlaza(x); elDia = (...q) => dia(...q); },
    abre: (_plan, s, cual) => (JUNTOS.hoy?.portones ?? []).reduce((k, [q, a, b]) => (q === cual ? max(k, entre(a, a + 0.7, b, b + 0.7, s)) : k), 0),
    mueve(_t, { plan, seg, salta, tres }) {
      JUNTOS.tres = ellos = tres;
      ultimo = seg;
      const quien = (q) => tres.find(s => s.quien === q) ?? visitas.compania?.todos.find(s => s.quien === q);
      if (invitados) {
        if (omite && (seg < omite.inicio || seg >= omite.fin)) omite = null;
        const p = plan && JUNTOS.hoy?.plan === plan && reto(seg);
        invitados.mueve(p ? p.turno : -1, p ? max(0, seg - p.inicio) : 0, quien);
      }
      const r = JUNTOS.hoy?.llegan && plan && Object.keys(COSAS).find((n) => { const x = plan.ratos[n]; return x && seg > x.c0 && seg < x.c0 + x.dura; });
      G.visible = Boolean(r);
      if (suyas && suyas !== hechas[r]) for (const o of [...suyas.que, ...(suyas.suelto ?? [])]) o.visible = false;
      suyas = r ? (hechas[r] ??= (() => { const x = COSAS[r](); G.add(...x.que, ...(x.suelto ?? [])); return x; })()) : null;
      if (!r) {
        const p = plan?.ratos.hombros, desde = JUNTOS.hoy?.llegan?.hombros;
        if (p && desde != null && seg > p.c0 && seg < p.c0 + p.dura) deLaMano(enJuego('hombros', seg - p.c0, p.dura, desde).u, visitas.compania?.todos.find(s => s.quien === 'peque'), tres[1]);
        return;
      }
      const { c0, dura } = plan.ratos[r], c = seg - c0, desde = JUNTOS.hoy.llegan[r] ?? 1e9;
      for (const o of [...suyas.que, ...(suyas.suelto ?? [])]) o.visible = true;
      for (let i = 0; i < 2; i++) S.setMatrixAt(i, NADA);
      suyas.mueve(enJuego(r, c, dura, desde).u, { salta, quien, pisa, c, hay: max(1e-3, paso(0, 0.9, c) * (1 - paso(dura - 1, dura - 0.1, c))), va: (q) => va(r, q, c, dura, desde), palma: (q, i, toma) => { const k = `${q} ${i}`; if (!palmas.has(k)) palmas.set(k, quien(q).da(i, new T.Object3D(), toma)); return palmas.get(k); } });
      S.instanceMatrix.needsUpdate = true;
    },
    /** Para movimiento.mjs. */
    revisa: () => (G.visible ? suyas.que.map((o, i) => ({ que: `lo que llevan, ${i}`, p: o.position })) : []),
  };
}
