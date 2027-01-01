// (807) La tele va a donde pasa algo. Este archivo no sabe de nombres ni de sitios: mira a todos los osos que hay en el valle, dice quién está haciendo algo, desde cuándo y hasta cuándo,
// y busca desde dónde se le ve entero. Quien se añada mañana entra solo, porque es un oso más (osos.js: HECHOS). Quien además lleve la cuenta de lo suyo puede decirlo con `anota`: así la
// cámara llega cuando empieza y se queda hasta que termina. A dónde se va cada vez lo decide la app (director-tele.js).
import * as T from 'three';
import { JUNTOS as LOS_CINCO } from './con-ellos.js';
import { acompana } from './acompana.js';
import { POSTES } from './luces.js';
import { HECHOS } from './osos.js';
import { altura } from './terreno.js';
import { aRatos, sondea } from './tapado.js';
import { deVisita } from './de-visita.js';
import { CIELO, EN_EL_CIELO } from './tomas-cielo.js';
import { madruga } from './madruga.js';
import { GUION } from './tomas-guion.js';
import { aparta, encima } from './aparta.js';
import { compone, derecho, rueda } from './tomas.js';
import { deFrente, ventanasVivas } from './ventanas-vivas.js';
import { RATOS as RATO } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan, atan2, cos, exp, hypot, max, min, PI, sin, tan } = Math;
/** Los huesos que dicen si alguien hace algo (osos.js). */
const CABEZA = 2, MANOS = [11, 12];
/** Cada cuánto se mira a cada quien, y cuánto pesa lo de antes. */
const CADA = 0.25, RECUERDA = 3.2;
/** Por dónde ha andado: un punto cada tantos segundos, y cuántos. Un gesto empieza cuando se mueve tanto después de estar tan quieto, por tantos segundos. */
const HUELLA = 1, HUELLAS = 20, MIRAS = 28, SUBE = 0.24, BAJA = 0.11, CALMA = 1.2;
/** Un grupo: hasta dónde se juntan (metros, para un oso de 3.5), cuánto puede medir, hasta dónde se busca a los suyos y desde dónde les habla quien los tiene enfrente. */
const JUNTOS = 4.8, ANCHO = 13, CERCANOS = 20, DE_FRENTE = 15;
/** El plano: cuántas veces abarca a lo alto lo que mide un oso. Abierto: «la tele no debe sentirse con un acercamiento» (710). */
const ABARCA = 5.8, FOV = 30, GIROS = [0, 0.2, -0.2, 0.4, -0.4, 0.62, -0.62, 0.85, -0.85], ALZAS = [0.17, 0.24, 0.12, 0.33], ABRE = [1, 1.18, 1.36], LADOS = [0.1, 0, 0.2, -0.1, 0.3];
/** Metros que la cámara se corre de lado mientras mira: apenas se nota, y la pantalla no se queda quieta. */
const CORRE = 1.3;
/** Los que se turnan en «Un rato con un hermano». */
const CUATRO = ['guia', 'chiquitin', 'camisita', 'peque'];
/** Desde qué altura están en su nieve. Ahí, sentados, ya se les ve en la vista de la cumbre: solo se acompaña a quien sirve o va de un lado a otro. */
const EN_SU_NIEVE = 24;
/** Lo que dura un rato: con quien anda, con dos que no se mueven y con uno solo. Lo que se espera, cuando mucho, a que empiece el gesto; y a qué distancia se pasa de uno a otro. */
const DURA = 48, DURA_DOS = 44, DURA_UNO = 32, DURA_SUYO = 38, ESPERA = 11, AL_LADO = 13;
/** Más cerca que esto, en metros, quien no es el que se mira estorba. El globo, si va a despegar en tan pocos segundos o ya vuela, y aún no viene de regreso. */
const PEGADO = 9, PRONTO = 20, DE_VUELTA = -230;

/**
 * Lo que pasa: `lleva` y `falta`, en segundos (negativo, si aún no empieza; `Infinity`, si no se sabe); `viveza`, de 0 a 1.
 * @typedef {{ id: string, clase: string, viveza: number, lleva: number, falta: number, lugar?: string, recien?: number, plano?: any, lejos?: number, con?: string[], gente?: any[], quienes?: any[], sigue?: any, rato?: string, vuelve?: number }} Acto
 * `lugar`: la vista que ya tiene (montar.js: VISTAS); `plano`: su cámara, si es suya; sin ninguna de las dos, se le busca.
 */
/** @type {Map<string, (v: any) => { actos?: Acto[], de?: string, son?: any[] } | null>} */
const FUENTES = new Map();
/** Quien lleva su propia cuenta la dice aquí: `f(v)` devuelve sus `actos` y, si son de alguna clase, quiénes `son` y de cuál (`de`). */
export const anota = (/** @type {string} */ nombre, /** @type {any} */ f) => { FUENTES.set(nombre, f); return () => FUENTES.delete(nombre); };

/** (941) Lo de los cinco en la plaza dura casi media hora y cada quien tiene su turno: se vuelve a verlo antes que lo demás, en segundos. */
const OTRO_TURNO = 330;
/** (809) En el prado corren de un lado a otro y, con todo adentro, quedaban chicos y con mucho pasto vacío. La tele se acerca y voltea con ellos, como con los demás; en sus otros ratos, su vista de siempre. */
const enSuPrado = (/** @type {any} */ v, /** @type {string} */ r) => (RATO[r]?.prado && v.as >= 1.2 ? { prado: true } : { lugar: 'tres' });
/** De dónde se les mira en el prado, [x, y, z], a qué altura y a qué fondo, cuánto abarca y, de lado, de dónde se escoge. */
const PRADO = { p: [4.4, 8.4, 131], o: [3.9, 104.6], fov: 26.5, lados: [0, 3, -3, 6, 9, -6] };

// Los hermanos: un rato entero en un sitio (tres-plan.js). Cuando no andan fuera están en su nieve, y ahí también hacen algo: cocinan, cenan, cuentan.
anota('hermanos', (v) => {
  const { her } = v, a = her.anda, son = [...her.todos, ...Object.values(her.visitas).flatMap((/** @type {any} */ x) => x.todos)], l = [];
  if (a?.fuera || !a) {
    const r = a && her.ratos[a.rato];
    if (a?.fuera && !a.van && a.mira) l.push({ id: `tres:${a.rato}`, clase: 'hermanos', ...enSuPrado(v, a.rato), ...(RATO[a.rato]?.plaza && { vuelve: OTRO_TURNO }),  viveza: a.rato === 'siesta' ? 0.45 : 0.95, lleva: r ? v.segundos - r.c0 : 60, falta: r ? r.c0 + r.dura - v.segundos : Infinity });
  } else if (!a.van) l.push({ id: `cumbre:${a.rato}`, clase: 'hermanos', lugar: 'cumbre', viveza: { duermen: 0.12, descansan: 0.5, despiertan: 0.4 }[a.rato] ?? 0.9, lleva: 60, falta: Infinity });
  // Lo que viene: con el vuelo contado, se llega justo.
  const sigue = her.viajes.find((/** @type {any} */ [, b, r]) => b > v.segundos && her.ratos[r]);
  if (sigue && sigue[1] - v.segundos < 40) { const [, b, r] = sigue; l.push({ id: `tres:${r}`, clase: 'hermanos', ...enSuPrado(v, r), viveza: 0.95, lleva: v.segundos - b, falta: b + her.ratos[r].dura - v.segundos }); }
  return { actos: l, de: 'hermanos', son };
});
// Lo que pasa en el cielo del reino y quienes bajan de ahí al prado (reino/tomas-cielo.js).
for (const [k, f] of Object.entries(EN_EL_CIELO)) anota(k, f);

// «Tú», en la montaña, ya tiene su vista (`tu`): no se le busca otra.
anota('caminante', (v) => ({ de: 'caminante', son: v.osos.todos.filter((/** @type {any} */ s) => s.quien === 'tu') }));

/** Todos los osos que se ven ahora en este valle. */
export function presentes(/** @type {any} */ e) {
  const l = [];
  for (let i = HECHOS.length - 1; i >= 0; i--) {
    const s = HECHOS[i].deref();
    if (!s) { HECHOS.splice(i, 1); continue; }
    let o = s.obj;
    while (o && o.visible) { if (o === e) break; o = o.parent; }
    if (o === e && o.visible) l.push(s);
  }
  return l;
}

/** @param {any} v lo que presta el valle (montar.js: `prestado`) */
export function actos(v) {
  /** @type {WeakMap<any, any>} */
  const visto = new WeakMap();
  /** @type {any[]} */
  let gente = [];
  const B = new T.Vector3(), tapa = sondea(v);
  let tMira = -9, arco = /** @type {T.Vector3 | null} */ (null), turno = 0, abre = NaN, buscando = false;
  /** El que se mira. @type {any} */
  let este = null;
  /** Los planos ya buscados, por su grupo. @type {Map<string, { t: number, plano: any, x: number, z: number }>} */
  const planos = new Map();

  /** (815) Dónde va a estar en `w` segundos: por su recorrido, si lo tiene escrito (el cartero, los niños, las caminatas de la plaza); si no, siguiendo derecho. */
  function sera(/** @type {any} */ s, /** @type {T.Vector3} */ p, /** @type {T.Vector3} */ rumbo, /** @type {number} */ g) {
    const reparte = s.casa?.hace?.donde, t = v.reloj, suDia = LOS_CINCO.hoy?.estara, j = suDia?.(s.quien, v.segundos);
    // (816) De los cinco se sabe hasta cuándo da la media vuelta. Se pregunta una vez por cada medio segundo.
    if (j && hypot(j[0] - p.x, j[1] - p.z) < 0.8) { const ya = [j], en = (/** @type {number} */ w) => (ya[Math.round(w * 2)] ??= suDia(s.quien, v.segundos + Math.round(w * 2) / 2) ?? j); return Object.assign((/** @type {number} */ w) => { const a = w * 2, i = a | 0, b = en(i / 2), c = en((i + 1) / 2); return [mezcla(b[0], c[0], a - i), mezcla(b[1], c[1], a - i)]; }, { mira: (/** @type {number} */ w) => en(w)[2] }); }
    for (const f of [(/** @type {number} */ w) => s.fiesta?.[3]?.luego?.(w), (/** @type {number} */ w) => reparte?.(t + w)]) {
      const a = f(0);
      // Hacia dónde va, por donde va; si se detiene, como estaba.
      if (a && hypot(a.x - p.x, a.z - p.z) < 0.6) return Object.assign((/** @type {number} */ w) => { const b = f(w); return [b.x, b.z]; }, { mira: (/** @type {number} */ w) => { const b = f(w), d = f(w + 0.5), x = d.x - b.x, z = d.z - b.z; return hypot(x, z) > 0.12 ? atan2(x, z) : g; } });
    }
    return (/** @type {number} */ w) => [p.x + rumbo.x * w, p.z + rumbo.z * w];
  }
  /** Cada cuarto de segundo: dónde está cada quien y cuánto mueve las patitas, sin importar por qué. */
  function mira() {
    const t = v.reloj, dt = t - tMira;
    if (dt >= 0 && dt < CADA) return;
    tMira = t;
    if (!(t >= abre)) abre = t;
    gente = [];
    for (const s of presentes(v.e)) {
      const o = s.obj;
      o.updateWorldMatrix(true, true);
      const m = o.matrixWorld, alto = m.getMaxScaleOnAxis() * 100, p = new T.Vector3().setFromMatrixPosition(m);
      if (alto < 1) continue; // aún está creciendo o ya se va
      const cara = new T.Vector3().setFromMatrixPosition(s.huesos[CABEZA].matrixWorld), manos = MANOS.map((i) => new T.Vector3().setFromMatrixPosition(s.huesos[i].matrixWorld).sub(p)), q = visto.get(s) ?? { mueve: 0.2, anda: 0, rumbo: new T.Vector3(), p, manos, cara, llego: t - abre > 60 ? t : -Infinity, gestos: [], calma: 0, huella: [], piso: -9, miras: [], miro: -9 };
      if (dt > 0 && dt < 2 && q.t === t - dt) {
        const k = 1 - exp(-dt / RECUERDA), va = p.distanceTo(q.p) / dt, mano = max(...manos.map((x, i) => x.distanceTo(q.manos[i]))) / alto / dt, voltea = cara.clone().sub(p).distanceTo(B.copy(q.cara).sub(q.p)) / alto / dt;
        q.anda += (va - q.anda) * k;
        q.rumbo.lerp(B.copy(p).sub(q.p).divideScalar(dt), 1 - exp(-dt / 0.8));
        q.mueve += (min(1.5, mano + voltea * 1.4) - q.mueve) * k;
        // (811) Cuándo empieza cada gesto: si se repiten parejo, se sabe cuándo viene el siguiente.
        if (mano > SUBE) { if (q.calma > CALMA) { q.gestos.push(t); if (q.gestos.length > 6) q.gestos.shift(); } q.calma = 0; } else if (mano < BAJA) q.calma += dt;
        if (!(t - q.piso < HUELLA)) { q.piso = t; q.huella.push(p); if (q.huella.length > HUELLAS) q.huella.shift(); }
      }
      visto.set(s, Object.assign(q, { t, p, manos, cara, alto }));
      const g = atan2(m.elements[8], m.elements[10]);
      // (816) Hacia dónde ha mirado en el último medio minuto: quien juega da media vuelta y vuelve, y así se sabe de qué lado se le ve la cara más tiempo.
      if (!(t - q.miro < 1)) { q.miro = t; q.miras.push(g); if (q.miras.length > MIRAS) q.miras.shift(); }
      gente.push({ s, quien: s.quien, recien: t - q.llego, x: p.x, y: p.y, z: p.z, alto, g, anda: q.anda, mueve: q.mueve, miras: q.miras, rumbo: q.rumbo, en: sera(s, p, q.rumbo, g), cara, vivo: tope(0.12 + q.mueve * 2.6 + (q.anda > 0.25 ? 0.12 : 0)) });
    }
  }
  const globo = () => v.globo?.position ?? null;
  /** Lo que se ve detrás de las ventanas, cuando una toma lo pide. @type {ReturnType<typeof ventanasVivas> | null} */
  let vidrios = null, visitas = null, tomada = [];
  const casas = madruga(v), delPueblo = (/** @type {Map<any, any>} */ c) => (/** @type {any} */ s) => (c.get(s) ?? 'vecinos') === 'vecinos';
  /** Quién es de quién. */
  const clases = () => { const c = new Map(), l = []; for (const f of FUENTES.values()) { const r = f(v); if (!r) continue; for (const s of r.son ?? []) c.set(s, r.de); l.push(...(r.actos ?? [])); } return { c, l }; };

  /** De 0 a 1, si va de un lugar a otro: cuánto se ha alejado, y qué tan derecho. Quien corre alrededor de la fuente no va a ningún lado. */
  function viaja(/** @type {any} */ s) {
    const { huella: h = [], p } = visto.get(s) ?? {};
    if (h.length < 3) return 0;
    const lejos = max(...h.map((/** @type {T.Vector3} */ x) => x.distanceTo(p))), andado = h.reduce((/** @type {number} */ a, /** @type {T.Vector3} */ x, /** @type {number} */ i) => a + x.distanceTo(h[i + 1] ?? p), 0);
    return lejos < 2 ? 0 : tope(lejos / 6) * tope((1.7 * lejos) / andado);
  }
  /** (816) Está parado, pero ya se sabe que se va a mover: con el juego por empezar, quien lo mira no lo da por quieto. */
  const yaSale = (/** @type {any} */ q) => Boolean(q.en?.mira) && [3, 6, 9, 12, 15, 18].some((w) => { const [x, z] = q.en(w); return hypot(x - q.x, z - q.z) > 1.2; });
  /** Cuántos segundos faltan para que empiece otra vez su gesto, si los repite parejo; si no se sabe, 0. */
  function empieza(/** @type {any} */ s) {
    const g = visto.get(s)?.gestos ?? [], d = g.slice(1).map((/** @type {number} */ x, /** @type {number} */ i) => x - g[i]), m = d.reduce((/** @type {number} */ a, /** @type {number} */ b) => a + b, 0) / (d.length || 1);
    if (d.length < 2 || m < 3 || max(...d) - min(...d) > 0.6 + m * 0.12) return 0;
    const falta = m - ((v.reloj - g[g.length - 1]) % m);
    return falta < ESPERA ? falta : 0;
  }

  /** Los que están juntos, empezando por el que más hace. */
  function grupos(/** @type {Map<any, string>} */ c) {
    const suelo = gente.filter((q) => c.get(q.s) !== 'caminante' && q.y - altura(q.x, q.z) < 2.4 && q.anda < 2.4), libres = new Set([...suelo].sort((a, b) => b.vivo - a.vivo)), l = [];
    for (const q of libres) {
      libres.delete(q);
      const g = [q], cabe = JUNTOS * max(1, q.alto / 3.5);
      for (const w of libres) if (abs(w.y - q.y) < 3 && (c.get(w.s) ?? '') === (c.get(q.s) ?? '') && g.some((h) => hypot(h.x - w.x, h.z - w.z) < cabe) && g.every((h) => hypot(h.x - w.x, h.z - w.z) < ANCHO * max(1, q.alto / 3.5))) { g.push(w); libres.delete(w); }
      // De los que siempre andan juntos no se va a ver a uno suelto mientras los suyos corren al lado: al llegar ya se habría ido con ellos.
      const k = c.get(q.s);
      if (k && gente.filter((h) => c.get(h.s) === k && !g.includes(h) && g.some((w) => hypot(w.x - h.x, w.z - h.z) < CERCANOS)).length >= g.length) continue;
      const vivos = g.map((h) => h.vivo).sort((a, b) => b - a);
      l.push({ g, clase: c.get(q.s) ?? 'vecinos', id: idDe(g), viveza: tope(vivos[0] * 0.62 + (vivos[1] ?? 0) * 0.28 + 0.06 * min(3, g.length - 1)) });
    }
    // Quien está de frente a una familia que se juntó a verlo (una visita que les enseña algo) es de ese grupo: se ve a todos, o no se entiende.
    for (const x of [...l]) {
      const h = x.g[0];
      if (c.has(h.s) || x.g.length > 1) continue;
      const cerca = suelo.filter((q) => c.has(q.s) && hypot(q.x - h.x, q.z - h.z) < DE_FRENTE), suyos = cerca.filter((q) => c.get(q.s) === c.get(cerca[0].s));
      if (suyos.length < 2 || cos(h.g - atan2(centro(suyos, 'x') - h.x, centro(suyos, 'z') - h.z)) < 0.4) continue;
      const g = [...suyos, h];
      for (let i = l.length - 1; i >= 0; i--) if (l[i] === x || l[i].g.some((/** @type {any} */ q) => suyos.includes(q))) l.splice(i, 1);
      l.push({ g, clase: c.get(suyos[0].s), id: idDe(g), viveza: tope(x.viveza + 0.25) });
    }
    return l.sort((a, b) => b.viveza - a.viveza);
  }

  // ── Desde dónde se mira ──
  /** Dónde cae cada quien en la pantalla de `F`, de −1 a 1: [izquierda, abajo, derecha, arriba, lejos]. */
  function enPantalla(/** @type {any} */ F, /** @type {number} */ as, /** @type {any} */ q) {
    const t = tan((F.fov * PI) / 360), a = q.x - F.p.x, c = q.z - F.p.z, en = (/** @type {number} */ y) => { const b = y - F.p.y, l = a * F.f.x + b * F.f.y + c * F.f.z; return [(a * F.d.x + c * F.d.z) / l / t / as, (a * F.u.x + b * F.u.y + c * F.u.z) / l / t, l]; };
    const [x, y0, l] = en(q.y), [, y1] = en(q.y + q.alto * 1.12), w = (0.4 * q.alto) / l / t / as;
    return [x - w, y0, x + w, y1, l];
  }
  const camara = (/** @type {T.Vector3} */ p, /** @type {T.Vector3} */ o, /** @type {number} */ fov) => { const f = o.clone().sub(p).normalize(), d = new T.Vector3(-f.z, 0, f.x).normalize(); return { p, o, fov, f, d, u: new T.Vector3().crossVectors(d, f) }; };
  /** Cuánto le tapa `w` la cara a quien cae en `[a, b, c, d, l]`, de 0 a 1. */
  const delante = (/** @type {any} */ F, /** @type {number} */ as, /** @type {any} */ w, /** @type {number[]} */ [a, b, c, d, l]) => { const [e, , h, i, l2] = enPantalla(F, as, w); return l2 > 0 && l2 < l - 0.4 && h > a + (c - a) * 0.2 && e < c - (c - a) * 0.2 && i > b + (d - b) * 0.62 ? tope((min(c, h) - max(a, e)) / (c - a)) : 0; };
  /** (810) El letrero del prado está hecho para leerse desde la portada: de cerca sale enorme y partido por el borde. */
  function delLetrero(/** @type {any} */ F, /** @type {number} */ as) {
    const l = v.letrero?.asoma && v.letrero.caja();
    if (!l) return 0;
    const [a, b] = l, y = (a.y + b.y) / 2, h = (b.y - a.y) / 2, t = tan((F.fov * PI) / 360), X = [], Y = [];
    for (const x of [a.x, b.x]) for (const k of [y - h, y + h]) {
      const p = x - F.p.x, q = k - F.p.y, r = a.z - F.p.z, lejos = p * F.f.x + q * F.f.y + r * F.f.z;
      if (lejos < 1) return 0;
      X.push((p * F.d.x + r * F.d.z) / lejos / t / as); Y.push((p * F.u.x + q * F.u.y + r * F.u.z) / lejos / t);
    }
    const x0 = min(...X), x1 = max(...X), y0 = min(...Y), y1 = max(...Y);
    if (x1 < -1 || x0 > 1 || y1 < -0.98 || y0 > 1) return 0;
    return (x0 < -1 || x1 > 1 || y0 < -1 ? 1.1 : 0) + (x1 - x0 > 0.42 ? 0.8 : 0);
  }
  /** (813) Un farol en medio de la pantalla, delante de lo que se mira: `hasta`, a cuántos metros está. */
  function deFaroles(/** @type {any} */ F, /** @type {number} */ as, hasta = 30) {
    const t = tan((F.fov * PI) / 360);
    let mal = 0;
    for (const [x, z] of POSTES) {
      const a = x - F.p.x, c = z - F.p.z, l = a * F.f.x + c * F.f.z, X = abs((a * F.d.x + c * F.d.z) / l / t / as);
      if (l > 1.5 && l < hasta * 0.93 && X < 0.9) mal += (X < 0.45 ? 0.9 : 0.4) * min(1.5, 11 / l);
    }
    return mal;
  }
  /** (819) A cuántos les cruza la cara un farol. De lejos es delgado, pero la cámara gira despacio y se queda delante dos o tres segundos. */
  const porCara = (/** @type {any} */ F, /** @type {number} */ as, /** @type {any[]} */ ve) => {
    const t = tan((F.fov * PI) / 360);
    return ve.reduce((n, w) => { const q = enPantalla(F, as, w), medio = (q[0] + q[2]) / 2, ancho = (q[2] - q[0]) * 0.36; return n + Number(POSTES.some(([x, z]) => { const a = x - F.p.x, c = z - F.p.z, l = a * F.f.x + c * F.f.z; return l > 1 && l < q[4] - 0.5 && abs((a * F.d.x + c * F.d.z) / l / t / as - medio) < ancho; })); }, 0);
  };
  /** (816) A cuántos de `ve` les queda alguien de `todos` delante de la cara. */
  const tapan = (/** @type {any} */ F, /** @type {number} */ as, /** @type {any[]} */ ve, /** @type {any[]} */ todos) => ve.reduce((n, w) => { const q = enPantalla(F, as, w); return n + max(0, ...todos.filter((x) => x.s !== w.s).map((x) => delante(F, as, x, q))); }, 0);
  /** Lo que tiene de malo un plano: caras tapadas y cuerpos partidos por el borde. */
  function nota(/** @type {any} */ F, /** @type {number} */ as, /** @type {any[]} */ g, todos = gente) {
    let mal = delLetrero(F, as);
    for (const q of todos) {
      const mio = g.includes(q), [a, b, c, d, l] = enPantalla(F, as, q);
      // (815) A menos de tres metros no se le puede medir: si cae en la pantalla, la llena.
      if (l < 3) { if (l > 0.3 && !mio && c > -1.2 && a < 1.2 && d > -1) mal += 3; continue; }
      const dentro = a > -0.97 && c < 0.97 && b > -0.95 && d < 0.95, asoma = c > -1.01 && a < 1.01 && d > -1.01 && b < 1.01;
      if (mio && !dentro) mal += 3;
      else if (asoma && !dentro && l < 95) mal += (q.anda > 0.3 ? 0.16 : 0.42) * min(1.4, 40 / l);
      // Alguien pegado a la cámara: una espalda o media cara que llena la pantalla.
      if (!mio && asoma && l < PEGADO) mal += (PEGADO - l) * 0.5;
      if (!mio) { if (dentro && l < 60) mal += 0.4 * max(0, ...g.map((w) => delante(F, as, w, [a, b, c, d, l]))); continue; }
      // Que se le vea la cara: de frente o de lado, no de espaldas.
      mal += 0.42 * (1 - cos(q.g - atan2(F.p.x - q.x, F.p.z - q.z))) * min(1, q.vivo + 0.3) / max(1, g.length * 0.6);
      // Nadie delante de su cara.
      for (const w of todos) if (w !== q) mal += 0.8 * delante(F, as, w, [a, b, c, d, l]);
    }
    return mal;
  }
  /** El mejor plano de un grupo, o `null` si de ningún lado se le ve bien. Se detiene en cada `yield` para que se busque por partes: de corrido son varias décimas de segundo en un aparato lento, y se notaba un tirón. (810)
   * @returns {Generator<void, any>} */
  function* busca(/** @type {any[]} */ g) {
    const todos = gente; // cómo estaban al empezar
    const as = max(1.2, v.as), n = g.length, alto = max(...g.map((q) => q.alto)), cx = g.reduce((s, q) => s + q.x, 0) / n, cz = g.reduce((s, q) => s + q.z, 0) / n, cy = g.reduce((s, q) => s + q.y, 0) / n + alto * 0.55, l = [];
    for (const giro of GIROS) {
      const dx = sin(giro), dz = cos(giro), lejos = g.map((q) => (q.x - cx) * dz - (q.z - cz) * dx), W = max(...lejos) - min(...lejos) + alto * 2.2;
      for (const alza of ALZAS) for (const abre of ABRE) {
        const H = max(ABARCA * alto, (W / as) * 1.3) * abre, d = H / 2 / tan((FOV * PI) / 360), p = new T.Vector3(cx + dx * d * cos(alza), cy + d * sin(alza), cz + dz * d * cos(alza));
        yield;
        if (!tapa.libre(p, 2.2)) continue;
        const ve = g.map((q) => tapa.ve(p, q)), peor = min(...ve), todo = ve.reduce((a, b) => a + b, 0) / n;
        if (peor < 0.5 || todo < 0.72) continue;
        const fijo = (1 - todo) * 5 + (1 - peor) * 2 + abs(giro) * 0.55 + abs(alza - 0.17) * 1.6 + (abre - 1) * 0.9;
        for (const lado of LADOS) {
          const o = new T.Vector3(cx - dz * lado * H * as * 0.5, cy + H * 0.09, cz + dx * lado * H * as * 0.5), F = camara(p, o, FOV);
          l.push({ F, mal: fijo + abs(lado - 0.1) * 0.6 + nota(F, as, g, todos) });
        }
      }
    }
    l.sort((a, b) => a.mal - b.mal);
    // De los mejores, el que no tenga algo grande delante ni lo encuentre al correrse de lado.
    let mejor = null, m = 2.6;
    for (const { F, mal } of l.slice(0, 9)) {
      yield;
      const corre = [-CORRE, CORRE].map((k) => camara(F.p.clone().addScaledVector(F.d, k), F.o.clone().addScaledVector(F.d, k * 0.45), FOV)), orillas = corre.map(({ p }) => tapa.libre(p, 1.6) ? min(...g.map((q) => tapa.ve(p, q))) : 0),
        // Los que parte el borde se cuentan también al principio y al final de su paso lento.
        parte = max(0, ...corre.map((C) => nota(C, as, g, todos) - nota(F, as, g, todos))), total = mal + parte + tapa.cerca(F, as) * 3.4 + (1 - min(...orillas)) * 2.4;
      if (total < m) [mejor, m] = [F, total];
    }
    return mejor && { ...mejor, mal: m };
  }
  /** El plano de ese grupo, si ya se buscó y sigue donde estaba. */
  function planoDe(/** @type {any} */ x) {
    const cx = centro(x.g, 'x'), cz = centro(x.g, 'z'), ya = planos.get(x.id);
    return ya && v.reloj - ya.t < 25 && v.reloj >= ya.t && hypot(ya.x - cx, ya.z - cz) < 1.2 ? ya : null;
  }
  /** Busca el plano de ese grupo, un ratito en cada cuadro. */
  function buscale(/** @type {any} */ x) {
    const va = busca(x.g), nuevo = { t: v.reloj, plano: null, x: centro(x.g, 'x'), z: centro(x.g, 'z') };
    buscando = true;
    aRatos(va, v).then((plano) => { nuevo.plano = plano; planos.set(x.id, nuevo); if (planos.size > 40) planos.delete(planos.keys().next().value); }).finally(() => { buscando = false; });
  }

  /** Los hermanos en su prado: la cámara, de donde nadie más quede partido por el borde. */
  /** Desde dónde se les miró en el prado, de lo más viejo a lo último. @type {number[]} */
  let enPrado = [];
  /** Con quién se probó el último rato y qué tan mal se le veía. Lo miran las pruebas. @type {[string, number][]} */
  let probados = [];
  function enElPrado() {
    const suyos = new Set([...v.her.todos, ...Object.values(v.her.visitas).flatMap((/** @type {any} */ x) => x.todos)]), g = gente.filter((q) => suyos.has(q.s)), as = max(1.2, v.as), { p: [x, y, z], o: [oy, oz], fov, lados } = PRADO;
    // Cada vez que se les va a ver, desde otro lado: los que ya se usaron van al final de la fila.
    const cx = tope(g.length ? centro(g, 'x') : x, x - 8, x + 8), l = lados.map((d) => { const F = camara(new T.Vector3(x + d, y, z), new T.Vector3(mezcla(x, cx, 0.8) + d * 0.3, oy, oz), fov); return { F, d, mal: abs(d) * 0.05 + nota(F, as, g) + (enPrado.includes(d) ? 0.5 * (1 + enPrado.indexOf(d)) : 0) }; });
    const { F, d } = l.reduce((a, b) => (b.mal < a.mal ? b : a));
    return { plano: { ...F, desde: d }, quienes: g.map((q) => q.s), con: g.map((q) => q.quien) };
  }
  const alSuelo = (/** @type {T.Vector3} */ p) => max(p.y, altura(p.x, p.z) + 1.5);
  const aire = aparta(tapa, () => gente, () => este.ras), deVuelo = aparta(tapa, () => gente), Q = new T.Vector3();
  let tAire = 0, ya = 9, tVuelo = 7, salva = 0, salvaV = 0, ojo = /** @type {any} */ (null);
  /** (816) Lo que se aparta el vuelo de `de` a `a`: por encima de las cosas y de quienes vayan a estar ahí cuando pase. */
  function elArco(/** @type {T.Vector3} */ de, /** @type {T.Vector3} */ a, /** @type {number} */ tarda) {
    /** @type {Map<number, any[]>} */
    const van = new Map(), cuando = (/** @type {number} */ u) => tarda * (u < 0.5 ? Math.cbrt(u / 4) : 1 - Math.cbrt(2 * (1 - u)) / 2);
    return tapa.arco(de, a, (/** @type {T.Vector3} */ p, /** @type {number} */ u) => {
      if (!van.has(u)) van.set(u, gente.map((q) => { const [x, z] = q.en(cuando(u)); return { ...q, x, z }; }));
      return encima(p, /** @type {any[]} */ (van.get(u)), 1.6) > 0;
    });
  }
  const cuadro = () => new Promise((ya) => { v.alCuadro(ya); });
  /** Hasta que se sepa qué estorba: recién abierta la tele tarda unos segundos, y pedirle algo entonces la dejaba en la portada. */
  async function sabe() { for (const de = v.reloj; !tapa.lista(v.momento); await cuadro()) if (v.apagado || v.reloj - de > 10) return false; return true; }
  /** (811) A quiénes de la familia se puede acompañar ahora: los que andan abajo, y el cachorrito también si cocina en la plaza, que ahí va con los vecinos. */
  const deLosSuyos = (/** @type {Map<any, string>} */ c, /** @type {string} */ de) => gente.filter((q) => (q.quien === 'peluche' && c.get(q.s) !== 'hermanos' && v.seVa(q.s) > DURA) || (!v.her.anda?.van && c.get(q.s) === 'hermanos' && (q.y < EN_SU_NIEVE || (de === 'peluche' && (q.anda > 0.2 || q.mueve > 0.3)))));
  return {
    /** Mira a todos: va en cada cuadro, y solo trabaja cuatro veces por segundo. */
    mira,
    /** Lo que pasa ahora y se puede ir a ver. Cada vez que se pregunta se empieza a buscar el plano de uno más. @returns {Acto[]} */
    lista() {
      mira();
      const { c, l } = clases(), gs = grupos(c).filter((x) => x.viveza > 0.24).slice(0, 7), falta = gs.filter((x) => !planoDe(x));
      if (falta.length && tapa.lista(v.momento) && !buscando) buscale(falta[turno++ % falta.length]);
      for (const x of gs) { const q = planoDe(x); if (q?.plano) l.push({ id: x.id, clase: x.clase, viveza: x.viveza * tope(1.25 - q.plano.mal * 0.3, 0.3, 1), lleva: 30, falta: Infinity, recien: min(...x.g.map((/** @type {any} */ q1) => q1.recien)), plano: q.plano, quienes: x.g.map((/** @type {any} */ q1) => q1.s), con: x.g.map((/** @type {any} */ q1) => q1.quien) }); }
      // (810) Y un rato con cada uno de la familia: todos juntos salen una vez cada diez minutos, y así se les ve más sin que se repita. El camino se busca al ir.
      for (const quien of [...CUATRO, 'peluche']) { const q = deLosSuyos(c, quien).find((x) => x.quien === quien); if (q) l.push({ id: `rato:${quien}`, clase: 'hermanos', rato: quien, viveza: 0.4 + 0.5 * min(1, q.mueve + q.anda), lleva: 30, falta: v.seVa(q.s), con: [quien] }); }
      for (const a of l) if (/** @type {any} */ (a).prado) Object.assign(a, enElPrado());
      for (const a of l) if (a.plano) a.lejos = a.plano.p.distanceTo(v.cam.position);
      return l;
    },
    /** La cámara va a ir con este: lo dice la app justo antes de volar (`ve('acto')`). */
    escoge(/** @type {Acto} */ a, dura = 50) {
      // Las que ya traen su camino: se arma al salir para allá, con lo que falte por ver.
      if (a.arma) { const { pasos, ...op } = a.arma(), sigue = rueda(v, { tapa, nota, camara, deFaroles, mira, gente: () => gente, pantalla: enPantalla, suyos: () => true, globo }, /** @type {any} */ (derecho(v, pasos)), op); a = { ...a, plano: sigue.toma, sigue }; }
      a.sigue?.arranca();
      const d = a.plano?.desde;
      if (d !== undefined) enPrado = [...enPrado.filter((x) => x !== d), d].slice(-4);
      este = { ...a, desde: v.reloj, dura, x: 0, gira: 0, t: v.reloj };
    },
    /** (811) «Un rato con…»: a quién se acompaña, y desde dónde. `de`: 'hermano', uno distinto cada día (`n`); 'peluche', el cachorrito; 'vecino', alguien del pueblo: primero quien va de un lugar a otro, después quien trabaja con las
     * manos y, si no hay nadie más, quien está parado. Si el cartero acaba de salir con su carta, es él, hasta que la cuelga y se va. Si los de la familia están sentados en su nieve, que ya se ve en su vista, se va con un vecino. Si a nadie se le ve bien, nada. `en`: los segundos que faltan para que empiece su gesto.
     * @param {string} de @param {number} n @param {boolean} [solo] con ese o con nadie @returns {Promise<(Acto & { dura: number, en: () => number }) | null>} */
    async rato(de, n, solo = false) {
      if (!(await sabe())) return null;
      mira();
      const { c } = clases(), suyos = deLosSuyos(c, de);
      const turno1 = (/** @type {any} */ q) => (CUATRO.indexOf(q.quien) + n) % 4;
      const enElGlobo = (/** @type {any} */ q) => { const b = globo(); return Boolean(b && hypot(b.x - q.x, b.z - q.z) < 2.5 && q.y > b.y - 1); };
      let l = suyos.filter((q) => (de === 'hermano' ? CUATRO.includes(q.quien) : q.quien === de)).sort((x, z) => turno1(x) - turno1(z));
      if (!l.length && solo) return null;
      if (!l.length) {
        const nivel = (/** @type {any} */ q) => (enElGlobo(q) && v.despega < PRONTO && v.despega > DE_VUELTA ? 3 : viaja(q.s) > 0.4 ? 2 : q.mueve > 0.2 ? 1 : 0), azar = (/** @type {any} */ q) => abs(sin((n + 1) * 12.9 + [...q.quien].reduce((h, x) => h * 7 + x.charCodeAt(0), 1) * 0.37));
        l = gente.filter((q) => !c.has(q.s) && v.seVa(q.s) > DURA + ESPERA).sort((x, z) => nivel(z) - nivel(x) || azar(x) - azar(z));
      }
      const carta = de === 'vecino' && v.cartero?.horas, reparte = carta && !carta.vuelve && carta.va - v.reloj > 34 && /* si ya casi llega, no da tiempo de ir con él */ gente.find((q) => q.quien === 'cartero' && c.get(q.s) === undefined);
      // Ya colgada, vuelve de espaldas por el prado: ese rato es de otro. (816)
      if (v.cartero?.horas) l = l.filter((q) => q.quien !== 'cartero');
      if (reparte) l = [reparte, ...l];
      probados = [];
      const deAlLado = (/** @type {any} */ s1, /** @type {string} */ clase, hasta = AL_LADO) => { const q = gente.find((w) => w.s === s1); if (!q) return []; const l = gente.filter((w) => w.s !== s1 && !(v.cartero?.horas && w.quien === 'cartero') && (c.get(w.s) ?? 'vecinos') === clase && abs(w.y - q.y) < 2.5 && v.seVa(w.s) > 20).map((w) => ({ w, d: hypot(w.x - q.x, w.z - q.z) })).filter((x) => x.d > 2), cerca = l.filter((x) => x.d < hasta); return (cerca.length ? cerca : l.filter((x) => x.d < 2 * hasta)).map((x) => x.w); }; // si al lado no hay nadie, el que quede más allá
      for (const q of l.slice(0, 6)) {
        const { s, quien } = q, clase = c.get(s) ?? 'vecinos', vuela = enElGlobo(q), lleva = q === reparte ? { llega: /** @type {any} */ (carta).llega, x: v.letrero.en.x, z: v.letrero.en.z, borde: v.letrero.caja()[0].x } : null, quieto = !vuela && !lleva && q.anda < 0.25 && viaja(s) < 0.4 && !yaSale(q);
        // Con quién se sigue: el que más hace de los que tiene al lado.
        // El rato del cachorrito es suyo hasta el final. (816)
        const suyo = quien === de && de === 'peluche';
        const luego = quieto && !suyo ? deAlLado(s, clase).filter((w) => w.anda < 0.4).sort((x, z) => z.mueve - x.mueve)[0] : null;
        const sigue = acompana(v, { tapa, nota, camara, deFaroles, pantalla: enPantalla, mira, gente: () => gente, suyos: (/** @type {any} */ x, /** @type {any} */ z) => (c.get(x) ?? '') === (c.get(z) ?? ''), globo, seVa: v.seVa, otros: (/** @type {any} */ s1) => (suyo ? [] : deAlLado(s1, clase, v.seVa(s1) < 30 ? 4 * AL_LADO : AL_LADO)).filter((w) => w.mueve > 0.2 || w.anda > 0.3) }, s, { luego: luego?.s, quieto, vuela, lleva });
        const mal = await aRatos(sigue.elige(), v);
        probados.push([quien, mal]);
        if (mal < (lleva ? 5 : 2.8)) return { id: `rato:${quien}`, clase, viveza: 1, lleva: 30, falta: Infinity, plano: sigue.toma, quienes: [s], con: [quien], sigue, dura: lleva ? /** @type {any} */ (carta).va - 2 - v.reloj : quieto ? (luego ? DURA_DOS : suyo ? DURA_SUYO : DURA_UNO) : DURA, en: () => (vuela ? max(0, v.despega - 5) : empieza(s)) };
      }
      return null;
    },
    /** (813) Falta poco para «Casa por casa»: la plaza, todavía casi vacía. */
    madruga() { mira(); casas.espera(gente, delPueblo(clases().c)); },
    /** (815) Las ventanas que dan a la calle, para las pruebas. */
    get ventanas() { return deFrente(); },
    /** (813) Una toma de las de tomas-guion.js, con su camino ya buscado; o nada, si ahora no hay qué contar o no se ve bien de ningún lado. @param {string} cual @param {number} [cuantas] cuál de las suyas, para las pruebas @param {number[]} [tonos] (819) el de cada semana del libro, para la manta @returns {Promise<(Acto & { dura: number, aparte: boolean, en: () => number }) | null>} `dura`, sin contar el vuelo (`aparte`) */
    async toma(cual, cuantas, tonos) {
      if (!(await sabe())) return null;
      // (818) Con el gato la cámara va entre la gente, y con la panadera y el cartero hay que saber quién está: si están cambiando de una cosa a otra y todos cruzan la plaza, se espera a que lleguen.
      for (const de = v.reloj; ['gato', 'hornada', 'reparto', 'telar'].includes(cual) && v.mom?.deCamino && v.reloj - de < 20; await cuadro()) if (v.apagado) return null;
      mira();
      const { c } = clases(), g = await (GUION[cual] ?? CIELO[cual])?.({ gente, tonos, hay: () => { tMira = -9; mira(); return gente; }, hermanos: new Set(gente.filter((q) => c.get(q.s) === 'hermanos').map((q) => q.s)), v, tapa, vidrios: (vidrios ??= ventanasVivas(v)), casas: { espera: () => casas.espera(gente, delPueblo(c)), salen: casas.salen }, visitas: (visitas ??= deVisita({ ...v.plaza, osos: v.osos, ahora: () => v.reloj })), manos: (q) => () => MANOS.map((i) => new T.Vector3().setFromMatrixPosition(q.s.huesos[i].matrixWorld)).reduce((a, b) => a.add(b)).multiplyScalar(0.5) }, cuantas);
      if (!g) return null;
      // La que sigue a alguien que no es del pueblo: con la cámara de «Un rato con…».
      if (g.propia) {
        const { s, q, como } = g.propia, busca = () => acompana(v, { tapa, nota, camara, deFaroles, pantalla: enPantalla, mira, gente: () => [...gente, q()], suyos: () => false, globo }, s, como);
        let va = busca(), mal = await aRatos(va.elige(), v);
        // Con alguien parado justo en su esquina no se le vería: se le da un momento a que se quite, y se vuelve a buscar.
        for (let k = 0; k < 3 && mal > 6; k++) { for (const de = v.reloj; v.reloj - de < 2.5; await cuadro()) if (v.apagado) return null; mira(); va = busca(); mal = await aRatos(va.elige(), v); }
        tomada = [[cual, mal]];
        if (mal > 6) return null;
        const sigue = Object.create(va, { pose: { value: (/** @type {number} */ t, /** @type {number} */ dt, /** @type {number} */ u) => { g.cada?.(0, dt); return va.pose(t, dt, u); } } });
        return { id: `toma:${cual}`, clase: 'vecinos', viveza: 1, lleva: 30, falta: Infinity, plano: sigue.toma, con: g.con, sigue, dura: g.dura, aparte: true, ras: true, en: () => 0 };
      }
      const busca = (/** @type {any[]} */ pasos) => aRatos(compone(v, { tapa, nota, tapan, porCara, camara, deFaroles, gente: g.gente ?? gente, viene: g.viene, pasan: gente.filter((q) => !q.s.visita && (visto.get(q.s)?.huella ?? []).length > 2 && q.anda > 0.25).flatMap((q) => visto.get(q.s).huella.filter((/** @type {any} */ _, /** @type {number} */ i) => i % 3 === 0).map((/** @type {T.Vector3} */ p) => ({ ...q, x: p.x, y: p.y, z: p.z }))) }, pasos), v);
      let via = await busca(g.pasos);
      // (819) Si por ahí no se puede, la otra manera de contarla que traiga la toma.
      if (g.otros && !(via && via.mal <= (g.tope ?? 4))) via = await busca(g.otros);
      tomada = [[cual, via?.mal ?? Infinity, via?.claves.map((/** @type {any} */ k) => [k.mal, k.viaje ?? 0].map((x) => +x.toFixed(1)).join(' + '))]];
      if (!via || via.mal > (g.tope ?? 4)) { visitas.suelta(); return null; }
      const sigue = rueda(v, { tapa, nota, camara, deFaroles, mira, gente: () => gente, pantalla: enPantalla, suyos: (/** @type {any} */ a, /** @type {any} */ b) => (c.get(a) ?? '') === (c.get(b) ?? ''), globo }, via.claves, { dura: g.dura, cada: g.cada, con: g.sigue });
      return { id: `toma:${cual}`, clase: 'vecinos', viveza: 1, lleva: 30, falta: Infinity, plano: sigue.toma, con: g.con, sigue, dura: g.dura, aparte: true, en: g.en ?? (() => 0) };
    },
    /** Cómo va el que se mira: si se fue o ya no hace nada, la app busca otro. */
    get este() {
      if (!este?.quienes) return este && { id: este.id, viveza: 1, cabe: !este.sigue?.listo, con: este.con ?? [], va: este.sigue?.va, ojo };
      const q = (este.sigue ? [este.sigue.quien, este.sigue.de] : este.quienes).map((/** @type {any} */ s) => gente.find((x) => x.s === s)).filter(Boolean);
      if (!q.length) return { id: este.id, viveza: 0, cabe: false };
      if (este.sigue) return { id: este.id, viveza: 1, cabe: !este.sigue.listo, quienes: q, con: q.map((/** @type {any} */ x) => x.quien), va: este.sigue.va, ojo };
      const { p, o, fov } = este.plano, F = camara(p, o.clone().sub(p).applyAxisAngle(Y, este.gira).add(p), fov), dentro = q.filter((/** @type {any} */ x) => { const [a, , c] = enPantalla(F, max(1.2, v.as), x); return a > -1 && c < 1; });
      return { id: este.id, viveza: max(...q.map((/** @type {any} */ x) => x.vivo)), cabe: dentro.length >= q.length * 0.5, quienes: q };
    },
    /** (816) De ida y de vuelta tampoco roza nada: el arco pasa por encima de lo grande, y de lo demás se hace a un lado; y al llegar no va rasando las flores del prado. `k`, cuánto lleva del vuelo. */
    alVolar(/** @type {T.Vector3} */ p, /** @type {number} */ dt, /** @type {number} */ k) { ya = k < 1 ? 0 : ya + dt; const f = k < 1 ? tope(6 * k) : 1 - paso(0, 1.6, ya); if (f > 0) p.lerp(deVuelo(Q.copy(p), dt, max(0, 1 - k) * tVuelo / 3), f); if (f > 0) p.y += f * 0.4 * Math.log1p(Math.exp((altura(p.x, p.z) + 3.4 - p.y) / 0.4));
      // Y lo bajo que haya en el camino, por arriba: al empezar y al acabar el vuelo se pasa rasando.
      const falta = f > 0 && dt ? tapa.encimaDe(p.x, p.y, p.z) : 0, h = tope(dt, 0, 0.25) / 5;
      for (let i = 0; i < 5; i++) { salvaV += (9 * (falta - salva) - 6 * salvaV) * h; salva += salvaV * h; }
      p.y += max(0, salva) * f;
    },
    /** Lo que se aparta el vuelo a medio camino, hacia arriba o hacia un lado, para no cruzar nada. */
    get arco() { return arco; },
    empieza(/** @type {number} */ _t, /** @type {T.Vector3} */ de, /** @type {number} */ tarda) { tVuelo = tarda; arco = elArco(de, este.plano.p, tarda); este.sigue?.llega?.(tarda); },
    acaba(/** @type {T.Vector3} */ a, tarda = 7) { tVuelo = tarda; arco = este ? elArco((este.sigue?.sale ?? este.plano).p, a, tarda) : null; },
    /** La cámara, en cada cuadro. (815) `cerca`, desde dónde se pinta: a cuatro metros, a quien pasa pegado se le corta la cara y se le ve por dentro; en lo que se mira de cerca empieza antes. */
    get pose() { const q = this.suPose, t = v.reloj; aire(q.p, tope(t - tAire, 0, 0.25)); tAire = t; ojo = q; return { ...q, cerca: min(q.cerca ?? 4, tope(q.p.distanceTo(q.o) * 0.1, 0.4, 4)) }; },
    /** Se corre apenas de lado y, si alguien del grupo se va a salir, voltea con él. */
    get suPose() {
      const { p, o, fov, lado } = este.plano, t = v.reloj, dt = tope(t - este.t, 0, 0.25), d = lado ?? camara(p, o, fov).d;
      este.t = t;
      if (este.sigue) return este.sigue.pose(t, dt, tope((t - este.desde) / este.dura));
      if (este.quienes && dt) {
        // Solo voltea si alguien del grupo se va a salir, y lo justo: con dos niños corriendo alrededor de la fuente la cámara se queda quieta, y no parte a los de la orilla.
        // Cuenta también dónde estará en segundo y medio: si no, quien cruza el prado corriendo llega al borde antes que ella.
        const eje = atan2(o.x - p.x, o.z - p.z), cabe = atan(tan((fov * PI) / 360) * max(1.2, v.as)) * 0.8;
        let de = Infinity, a = -Infinity;
        for (const s of este.quienes) {
          const w = visto.get(s);
          if (w) for (const ya of [0, 1.5]) { const x = w.p.x + w.rumbo.x * ya - p.x, z = w.p.z + w.rumbo.z * ya - p.z, g = corto(atan2(x, z) - eje), m = (0.45 * w.alto) / hypot(x, z); de = min(de, g - m); a = max(a, g + m); }
        }
        const sobra = a - cabe, resta = de + cabe, quiere = a < de ? este.gira : tope(sobra > 0 && resta < 0 ? (sobra + resta) / 2 : sobra > 0 ? sobra : resta < 0 ? resta : 0, -0.35, 0.35), falta = quiere - este.gira;
        if (t - este.desde < 0.5) este.gira = quiere; // al despegar no se nota: la cámara aún está en otro lado
        este.x += (falta * 0.6 - este.x) * (1 - exp(-dt * 1.1)); // arranca y frena suave
        este.gira += este.x * dt;
      }
      const u = tope((t - este.desde) / este.dura), k = mezcla(-CORRE, CORRE, u), pp = p.clone().addScaledVector(d, k), oo = o.clone().sub(p).applyAxisAngle(Y, este.gira).add(pp).addScaledVector(d, -k * 0.55);
      pp.y = alSuelo(pp);
      return { p: pp, o: oo, fov, aire: 0.22 };
    },
    /** Para las pruebas. */
    get gente() { mira(); return gente; }, get reloj() { return v.reloj; }, get buscando() { return buscando; }, get probados() { return probados; }, get tomada() { return tomada; }, get mirador() { return v.mirador; }, viaja: (/** @type {any} */ q) => viaja(q.s), encuadra(/** @type {any[]} */ g) { const va = busca(g); let q; do q = va.next(); while (!q.done); return q.value; }, grupos: () => { mira(); return grupos(clases().c); }, tapa,
  };
}
const centro = (/** @type {any[]} */ g, /** @type {'x' | 'z'} */ k) => g.reduce((s, q) => s + q[k], 0) / g.length, idDe = (/** @type {any[]} */ g) => `con:${g.map((h) => h.quien).sort().join('+')}`;
const Y = new T.Vector3(0, 1, 0), corto = (/** @type {number} */ a) => atan2(sin(a), cos(a));
