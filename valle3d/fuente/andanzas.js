// (610) Cómo anda un animal suelto. Su recorrido se escribe como un guion corto (vuela hasta, anda por, brinca por, se para a) y aquí se
// convierte en una función del reloj: a la misma hora, en todos los aparatos está en el mismo sitio y no se guarda nada. Cada vuelta empieza y
// termina escondida (detrás del monte o fuera del cielo que se ve) y dura lo justo para caber entera en la hora: por eso, al cambiar de
// visita, nadie tiene que encogerse ni aparecer de golpe. Los guiones están en rutas.js.
import * as T from 'three';
import { suelo } from './camina.js';
import { mezcla, paso, semilla, tope } from './util.js';

const { PI, abs, atan2, cos, hypot, max, min, round, sin, sqrt } = Math;
export const cerca = (a, b) => { const d = (a - b) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
const NADA = { x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, fuera: true, anda: 0, zanco: 0, salto: 0, vuela: 0, frena: 0, bate: 0, hace: '', k: 0, u: 0, rama: 0, v: 0 };
/** Cómo está un animal en un instante. `salto`, el brinco de 0 a 1; `bate`, cuánto aletea; `hace` y `k`, en qué está y con cuántas ganas; `u`, segundos que lleva. */
export const estado = () => ({ ...NADA });

/** Una línea suave y medida: dónde está y hacia dónde va a los `s` metros. */
function traza(P) {
  if (P.length === 2) { // casi todos los paseos son así: una recta, sin más cuentas
    const [p, q] = P.map((v) => new T.Vector3(...v)), L = max(0.01, p.distanceTo(q));
    return { L, en: (s, o) => o.lerpVectors(p, q, tope(s / L)), va: (_s, o) => o.subVectors(q, p) };
  }
  const c = new T.CatmullRomCurve3(P.map((p) => new T.Vector3(...p)), false, 'centripetal');
  c.arcLengthDivisions = max(80, P.length * 60);
  const L = max(0.01, c.getLength()), N = max(12, Math.ceil(L * 5)), Q = c.getSpacedPoints(N);
  const en = (s, o) => { const u = tope(s / L) * N, i = min(N - 1, Math.floor(u)); return o.lerpVectors(Q[i], Q[i + 1], u - i); };
  const a = new T.Vector3(), b = new T.Vector3();
  /** Hacia dónde va, mirando medio metro antes y después. */
  const va = (s, o, d = 0.35) => { en(max(0, s - d), a); en(min(L, s + d), b); return o.subVectors(b, a); };
  return { L, en, va };
}
/** Arranca, va parejo y frena: los metros que lleva a los `t` segundos. `v0` y `v1`, a qué paso empieza y termina. */
function marcha(L, v, a, b, v0 = 0, v1 = 0) {
  const top = min(v, sqrt(max(v0 * v0, v1 * v1, (2 * a * b * L + b * v0 * v0 + a * v1 * v1) / (a + b)))), ta = (top - v0) / a, tb = (top - v1) / b;
  const la = ((v0 + top) / 2) * ta, lb = ((v1 + top) / 2) * tb, tc = max(0, L - la - lb) / top, dura = ta + tc + tb;
  return { dura, top, s: (t) => (t < ta ? v0 * t + (a * t * t) / 2 : t < ta + tc ? la + top * (t - ta) : L - ((u) => v1 * u + (b * u * u) / 2)(max(0, dura - t))), v: (t) => (t < ta ? v0 + a * t : t < ta + tc ? top : v1 + b * max(0, dura - t)) };
}

/**
 * El guion de un recorrido. Cada paso es uno de estos:
 *  { nace: [x, y, z], ry }                                       dónde empieza, ya escondido
 *  { vuela: [x, y, z], ry, por: [[x, y, z]…], v, cielo }         llega mirando a `ry`; `cielo`: es un punto del aire y no frena
 *  { anda: [[x, z]…], v, llano }                                 a pie, por donde pisa; `llano`: a esa altura y no a la del terreno
 *  { brinca: [[x, z] o [x, y, z]…], largo, alto, aire, pausa }   a saltos
 *  { para: peso, hace, mira, fijo, muestra, oculto, ramo }       quieto; lo que dura sale de repartir el tiempo que sobra, o `fijo` segundos; `ramo`, lo que tarda en ponerse a ello
 *  { desliza: [x, y, z], dura }                                 despacio y sin volverse, para quien flota
 *  { hasta: segundo }                                           lo de antes se reparte para acabar justo en ese segundo: así tres salen a la vez
 * Cualquiera puede llevar `da`: lo que se le cuenta al modelo mientras dura. `flota`: vive en el aire (un colibrí, una abeja): no despega ni se posa.
 * `tope`: lo más que se queda en un sitio al que hubo que subirse (el tocón, una rama). `vaga` (paseo.js): quien anda por el suelo no se queda
 * clavado. Mientras una parada pase de `cada` segundos, o esté quieto más de la parte `quieto` del rato, la más larga se parte en dos y en medio va
 * a otro punto (`va(punto)`), a la distancia `radio` y donde esté `libre(de, a, y de ahí al paso que sigue)`, sin partir las de menos de `corto`; `luego`, lo que hace allí en vez de repetir. `rodea(de, a)`: por dónde se pasa para no atravesar nada.
 * `zancada`: lo que avanza en un ciclo de patas. `giro`: a cuánto gira parado (rad/s). `ciclo`: lo que tiene que durar todo, con `falta` segundos sin nadie al final.
 */
export function guion(pasos, op = {}) {
  const { vaga } = op, hechas = new Map();
  let l = pasos, g = arma(l, op, hechas);
  if (!vaga) return g;
  const { cada, quieto } = vaga, az = semilla(vaga.semi), ya = new Set(), vistos = [];
  for (let n = 0; n < 70; n++) {
    // Lo que se queda en cada sitio: una parada, o dos seguidas sin moverse entre una y otra.
    const P = g.paradas.filter((q) => q.suelo && !ya.has(l[q.i])), [p] = P.map((q) => { const s = P.find((r) => r.i === q.i + 1); return { ...q, dos: Boolean(s), dura: q.dura + (s?.dura ?? 0) }; }).sort((a, b) => b.dura - a.dura);
    if (!p || p.dura < (vaga.corto ?? 2.4) || (p.dura <= cada && g.quieto <= quieto)) break;
    const w = l.slice(p.i + (p.dos ? 2 : 1)).find((r) => !r.hasta), w0 = w?.anda?.[0] ?? w?.brinca?.[0], sig = w0?.length === 3 ? [w0[0], w0[2]] : w0, aqui = [p.x, p.z];
    // De los puntos a los que se puede ir, el que queda más lejos de donde ya estuvo. Si desde ninguno se puede seguir, va y vuelve.
    let a = null, vuelve = false;
    for (const s of [sig, null]) {
      let mejor = -1;
      for (let k = 0, van = 0; k < 160 && van < 7; k++) {
        const w1 = az() * 2 * PI, r = mezcla(...vaga.radio, az()), b = [p.x + sin(w1) * r, p.z + cos(w1) * r];
        if (!vaga.libre(aqui, b, s)) continue;
        const d = min(6, ...vistos.map((v) => hypot(v[0] - b[0], v[1] - b[1])));
        van++;
        if (d > mejor) { mejor = d; a = b; }
      }
      if (a || !sig) break;
      vuelve = true;
    }
    if (!a) { ya.add(l[p.i]); continue; }
    vistos.push(a);
    const regresa = vuelve ? [vaga.va(aqui)] : [];
    if (p.dos) l = [...l.slice(0, p.i + 1), vaga.va(a), l[p.i + 1], ...regresa, ...l.slice(p.i + 2)];
    else {
      const { muestra, ...q } = l[p.i], otra = vaga.luego?.[q.hace];
      q.para /= 2;
      l = [...l.slice(0, p.i), { ...q, muestra }, vaga.va(a), { ...q, ...(q.mira !== undefined && { mira: q.mira + (az() - 0.5) * 0.9 }), ...(otra && { hace: otra, mira: undefined }) }, ...regresa, ...l.slice(p.i + 1)];
    }
    g = arma(l, op, hechas);
  }
  return g;
}
function arma(pasos, { zancada = 1, giro = 4, ciclo = 150, falta = 5, acelera = 3, flota = false, tope: lomas = Infinity, vaga, rodea: evita = vaga?.rodea } = {}, hechas = new Map()) {
  /** La línea por unos puntos, hecha una sola vez aunque el guion se arme varias. */
  const linea = (P) => { const k = P.join(' '); if (!hechas.has(k)) hechas.set(k, traza(P)); return hechas.get(k); };
  /** El camino desde donde está, rodeando lo que haya en medio (paseo.js). Los saltos a lo alto van derechos. */
  const rodea = (via) => {
    if (!evita || via.some((w) => w.length > 2)) return via;
    const k = `r ${q.x},${q.z} ${via.join(' ')}`;
    if (!hechas.has(k)) { let de = [q.x, q.z]; hechas.set(k, via.flatMap((b) => { const r = evita(de, b); de = b; return r; })); }
    return hechas.get(k);
  };
  const inicio = Object.assign({}, ...pasos.map((p) => Object.fromEntries(Object.keys(p.da ?? {}).map((k) => [k, 0]))));
  const S = [], cortes = [], q = { x: 0, y: 0, z: 0, ry: 0 }, V = new T.Vector3(), D = new T.Vector3();
  let zanco = 0;
  let da = null;
  const pon = (s) => { s.zanco = zanco; s.da = da; S.push(s); };
  /** Se vuelve en el sitio, con pasitos. */
  const voltea = (ry, brinca) => {
    const de = q.ry, d = cerca(ry, de), { x, y, z } = q;
    if (abs(d) < 0.12) { q.ry = de + d; return; }
    if (flota) { const dura = max(0.25, abs(d) / giro); pon({ dura, en: (t, o) => { o.x = x; o.y = y; o.z = z; o.ry = de + d * paso(0, 1, t / dura); o.vuela = 1; } }); } else if (brinca) { // a brinquitos de menos de un cuarto de vuelta
      const n = Math.ceil(abs(d) / 1.1), T1 = 0.3, T2 = 0.14;
      pon({ parada: true, dura: n * (T1 + T2), en: (t, o) => { const i = min(n - 1, Math.floor(t / (T1 + T2))), u = tope((t - i * (T1 + T2)) / T1); o.x = x; o.z = z; o.salto = u < 1 ? u : 0; o.y = y + 0.14 * 4 * u * (1 - u); o.ry = de + (d * (i + paso(0, 1, u))) / n; } });
    } else {
      const dura = max(0.35, abs(d) / giro), pasos1 = max(1, round((abs(d) * 0.42) / zancada));
      pon({ parada: true, dura, en: (t, o) => { const u = tope(t / dura), k = paso(0, 1, u); o.x = x; o.y = y; o.z = z; o.ry = de + d * k; o.zanco += pasos1 * k; o.anda = 0.6 * sin(PI * u); } });
      zanco += pasos1;
    }
    q.ry = de + d;
  };
  for (const [i, p] of pasos.entries()) {
    da = p.da ?? null;
    if (p.nace) { [q.x, q.y, q.z] = p.nace; q.ry = p.ry ?? 0; q.v = p.v ?? 0; continue; }
    if (p.hasta !== undefined) { cortes.push([S.length, p.hasta]); continue; }
    if (p.para !== undefined || p.fijo !== undefined) {
      if (p.mira !== undefined) voltea(p.mira, p.brinca);
      const { x, y, z, ry } = q, { ramo = 0.7 } = p, sube = abs(y - suelo(x, z)) > 0.12, s = { i, x, z, suelo: !sube && p.para !== undefined, tope: p.tope ?? (sube ? lomas : Infinity), flexible: p.fijo === undefined ? p.para : 0, dura: p.fijo ?? 0, parada: true, oculto: p.oculto, muestra: p.muestra, en: null };
      if (!p.sigue) q.v = 0; // `sigue`: espera en el aire, escondido, y sale ya volando
      s.en = (t, o) => { o.x = x; o.y = y; o.z = z; o.ry = ry; o.fuera = Boolean(p.oculto); o.hace = p.hace ?? ''; o.k = paso(0, ramo, t) * (1 - paso(s.dura - ramo, s.dura, t)); o.u = t; o.rama = p.rama ?? 0; o.vuela = flota ? 1 : 0; };
      pon(s);
      continue;
    }
    const cerquita = flota && p.vuela && !p.por && hypot(p.vuela[0] - q.x, p.vuela[2] - q.z) < 3.2; // a la flor de al lado se va de costado
    if (p.desliza || cerquita) {
      const a = { ...q }, [x, y, z] = p.desliza ?? p.vuela, ry = p.ry ?? a.ry, gira = cerca(ry, a.ry), dura = p.dura ?? max(0.6, hypot(x - a.x, y - a.y, z - a.z) / 2.4, abs(gira) / 4);
      pon({ dura, en: (t, o) => { const k = paso(0, 1, t / dura); o.x = mezcla(a.x, x, k); o.y = mezcla(a.y, y, k) + (cerquita ? 0.35 * sin(PI * k) : 0); o.z = mezcla(a.z, z, k); o.ry = a.ry + gira * k; o.vuela = 1; } });
      Object.assign(q, { x, y, z, ry: a.ry + gira, v: 0 });
      continue;
    }
    if (p.vuela) {
      const [x, y, z] = p.vuela, a = [q.x, q.y, q.z], rumbo = p.por?.[0] ?? p.vuela, hacia = atan2(rumbo[0] - q.x, rumbo[2] - q.z);
      // Si le queda a la espalda, primero se vuelve.
      if (!q.v && abs(cerca(hacia, q.ry)) > (flota ? 0.3 : 1.15)) voltea(q.ry + cerca(hacia, q.ry) * (flota ? 1 : 0.8), true);
      const P = [a], ry = p.ry ?? atan2(x - (p.por?.at(-1)?.[0] ?? q.x), z - (p.por?.at(-1)?.[2] ?? q.z)), lejos = hypot(x - q.x, z - q.z), k = min(1, lejos / 9);
      if (!q.v && !flota) P.push([q.x + sin(q.ry) * 1.5 * k, q.y + 1.15 * k, q.z + cos(q.ry) * 1.5 * k]);
      P.push(...(p.por ?? []));
      if (!p.por && lejos > 8 && !flota) { const m = lejos * 0.13 + 1.2; P.push([(q.x + x) / 2, max(q.y, y) + m, (q.z + z) / 2]); } // sin más señas, un arco
      if (!p.cielo && !flota) P.push([x - sin(ry) * 2.3 * k, y + 1.05 * k, z - cos(ry) * 2.3 * k]);
      P.push([x, y, z]);
      const l = linea(P), v = p.v ?? 10, m = marcha(l.L, v, p.arranca ?? 9, p.frenada ?? 7, q.v, p.cielo ? v : 0), de = q.v, ry0 = q.ry;
      pon({
        dura: m.dura,
        en: (t, o) => {
          const s = m.s(t), queda = l.L - s;
          l.en(s, V);
          o.x = V.x; o.y = V.y; o.z = V.z;
          l.va(s, D, 0.6);
          const r = atan2(D.x, D.z), h = hypot(D.x, D.z), sube = atan2(D.y, h), empieza = de ? 1 : paso(0, 0.8, s), acaba = p.cielo ? 1 : paso(0, 1.1, queda);
          // Casi en vertical el rumbo no significa nada: manda el de salida o el de llegada.
          o.ry = empieza < 1 ? ry0 + cerca(r, ry0) * empieza : acaba < 1 ? ry + cerca(r, ry) * acaba : r;
          l.va(max(0, s - 2.2), D, 0.8); const r0 = atan2(D.x, D.z);
          l.va(min(l.L, s + 2.2), D, 0.8); const r1 = atan2(D.x, D.z);
          const va = min(1, m.v(t) / 6);
          o.rz = -tope(cerca(r1, r0) * 0.75, -0.75, 0.75) * va * min(empieza, acaba);
          o.frena = p.cielo ? 0 : 1 - paso(0.3, 3.4, queda);
          o.rx = -sube * 0.7 * va * (1 - o.frena);
          o.v = m.v(t);
          if (flota) { o.vuela = 1; o.frena = 0; o.rz *= 0.6; return; }
          o.vuela = min(empieza ? 1 : 0, paso(0, 0.35, s) || (de ? 1 : 0), p.cielo ? 1 : paso(0, 0.3, queda));
          // Aletea al subir, al arrancar y al frenar; en llano, a ratos.
          o.bate = tope(max(sube * 2.4, 1 - paso(2, 7, de ? 9 : s), o.frena * 1.2, 0.95 * paso(-0.2, 0.35, sin(s * 0.33 + 1)) * (1 - paso(0.1, 0.4, -sube))));
        },
      });
      Object.assign(q, { x, y, z, ry, v: p.cielo ? v : 0 });
      continue;
    }
    const via = rodea(p.anda ?? p.brinca), P = [[q.x, q.y, q.z], ...via.map((w) => (w.length === 3 ? w : [w[0], p.llano ?? suelo(w[0], w[1]), w[1]]))];
    const l = linea(P);
    q.v = 0;
    if (p.anda) {
      l.va(0, D);
      voltea(atan2(D.x, D.z));
      const m = marcha(l.L, p.v ?? 1.4, acelera, acelera * 1.2), n = max(1, round(l.L / zancada));
      pon({
        dura: m.dura,
        en: (t, o) => {
          const s = m.s(t), v = m.v(t);
          // Los escalones (el borde de la plaza, el fin del muelle) se suben en dos pasos y no de un tirón.
          let y = p.llano ?? 0;
          if (p.llano === undefined) for (const d of [-0.4, -0.2, 0, 0.2, 0.4]) { l.en(tope(s + d, 0, l.L), V); y += suelo(V.x, V.z) / 5; }
          l.en(s, V); l.va(s, D);
          o.x = V.x; o.z = V.z; o.y = y;
          o.ry = atan2(D.x, D.z);
          o.zanco += (n * s) / l.L; o.anda = paso(0, 0.45, v); o.v = v; o.k = paso(0, 0.3, t) * (1 - paso(m.dura - 0.3, m.dura, t));
        },
      });
      zanco += n;
    } else {
      const { largo = 1.2, aire = 0.32, pausa = 0.18, alto = 0.5 } = p, n = max(1, round(l.L / largo)), H = [], uno = aire + pausa;
      for (let i = 0; i <= n; i++) H.push(l.en((i / n) * l.L, new T.Vector3()).clone());
      const R = H.slice(1).map((h, i) => atan2(h.x - H[i].x, h.z - H[i].z)); // hacia dónde va cada brinco
      if (abs(cerca(R[0], q.ry)) > 1.2) voltea(R[0], true);
      const de = q.ry;
      // Los que suben o bajan de algo llevan su altura en el guion; los demás pisan el suelo.
      if (via.every((w) => w.length === 2)) H.forEach((h, i) => { if (i) h.y = suelo(h.x, h.z); });
      pon({
        dura: n * uno,
        en: (t, o) => {
          const i = min(n - 1, Math.floor(t / uno)), u = tope((t - i * uno) / aire), a = H[i], b = H[i + 1], r0 = i ? R[i - 1] : de, w = alto + max(0, abs(b.y - a.y) - 0.1) * 0.35;
          V.lerpVectors(a, b, u);
          o.x = V.x; o.z = V.z; o.y = V.y + w * 4 * u * (1 - u);
          o.ry = r0 + cerca(R[i], r0) * paso(0, 0.7, u); o.salto = u < 1 ? max(u, 1e-3) : 0; o.v = largo / uno; o.k = paso(0, 0.25, t) * (1 - paso(n * uno - 0.25, n * uno, t));
        },
      });
    }
    l.en(l.L, V); l.va(l.L, D);
    if (p.brinca) { const n = S.at(-1), o = estado(); n.en(n.dura, o); q.ry = o.ry; q.y = o.y; } else { q.ry = atan2(D.x, D.z); q.y = p.llano ?? suelo(V.x, V.z); }
    q.x = V.x; q.z = V.z;
  }
  // El tiempo que sobra se reparte entre las paradas, de un corte al siguiente.
  const F = S.filter((s) => s.flexible);
  let t0 = 0, desde = 0, sobra = 0;
  for (const [n, hasta] of [...cortes, [S.length, ciclo - falta]]) {
    const T1 = S.slice(desde, n), f = T1.filter((s) => s.flexible), llenas = new Set();
    sobra = hasta - t0 - T1.reduce((a, s) => a + s.dura, 0);
    // Las que tienen tope se quedan en él, y lo suyo se reparte entre las demás.
    for (let antes = -1; antes !== llenas.size;) {
      antes = llenas.size;
      const libres = f.filter((s) => !llenas.has(s)), pesos = libres.reduce((a, s) => a + s.flexible, 0), queda = sobra - [...llenas].reduce((a, s) => a + s.dura, 0);
      for (const s of libres) { s.dura = max(0.8, (s.flexible / pesos) * queda); if (s.dura > s.tope) { s.dura = s.tope; llenas.add(s); } }
    }
    for (const s of T1) { s.t0 = t0; t0 += s.dura; }
    desde = n;
  }
  const dura = t0, luce = S.find((s) => s.muestra) ?? S.find((s) => s.flexible);
  return {
    dura, ciclo, sobra, tramos: S, paradas: F,
    /** Qué parte del rato que se le ve está parado. */
    get quieto() { let q = 0, v = 0; for (const s of S) if (!s.oculto) { v += s.dura; if (s.parada) q += s.dura; } return q / v; },
    /** Dónde anda a los `t` segundos de empezar. */
    en(t, o) {
      Object.assign(o, NADA, inicio);
      const i = S.findIndex((s) => t < s.t0 + s.dura), s = S[max(0, i)];
      if (t < 0 || i < 0) return o;
      o.fuera = false; o.zanco = s.zanco;
      s.en(t - s.t0, o);
      if (s.da) Object.assign(o, s.da);
      return o;
    },
    /** Para una foto: el instante en que está a lo suyo, delante de todos. */
    luce: (t) => luce.t0 + min(luce.dura / 2, 1.5) + (((t % 6) + 6) % 6) * min(1, luce.dura / 12),
  };
}
/**
 * Los guiones de un animal, uno tras otro según el reloj. Se arman la primera vez que hacen falta. `huye(o, u, i)`: por dónde se va si hay que irse ya (cómo está, los segundos que lleva y en cuál de sus vueltas).
 * @param {(() => ReturnType<typeof guion>)[]} haz @param {(o: any) => ReturnType<typeof guion>} huye
 */
export function recorrido(haz, ciclo, huye) {
  const G = [], cual = (t) => ((Math.floor(t / ciclo) % haz.length) + haz.length) % haz.length;
  const dame = (i) => (G[i] ??= haz[i]());
  return { ciclo, cuantos: haz.length, guion: dame, cual, huye, u: (t) => ((t % ciclo) + ciclo) % ciclo, en(t, o) { return dame(cual(t)).en(this.u(t), o); }, luce: (t, o, foto) => dame(0).en(dame(0).luce(t, foto), o) };
}
/** Alguien que sigue su recorrido: entra y sale por donde debe, aunque lo llamen a media vuelta. */
export function andante(rec) {
  const o = estado();
  let modo = 'fuera', desde = 0, sale = null;
  return {
    o, rec,
    /** Le toca venir. `yaEsta`: sin verlo llegar (al abrir la app). Si el reloj va a media vuelta, empieza la suya ahora y a la siguiente ya va con el reloj. */
    entra(t, yaEsta) {
      if (modo === 'reloj' || modo === 'suyo') return;
      modo = yaEsta || rec.u(t) < 2.5 || rec.en(t, o).fuera ? 'reloj' : 'suyo';
      desde = t; sale = null;
    },
    /** Deja de tocarle: si está a la vista se va corriendo o volando; si no, ya no sale. */
    vete(t, yaEsta) {
      if (modo === 'fuera' || modo === 'sale') return;
      if (!yaEsta) this.mueve(t);
      if (yaEsta || o.fuera) { modo = 'fuera'; o.fuera = true; return; }
      sale = rec.huye({ ...o }, ...(modo === 'suyo' ? [t - desde, 0] : [rec.u(t), rec.cual(t)])); modo = 'sale'; desde = t;
    },
    mueve(t) {
      if (modo === 'reloj') return rec.en(t, o);
      if (modo === 'suyo') {
        const u = t - desde, g = rec.guion(0);
        if (u < g.dura) return g.en(u, o);
        // Terminó la suya: espera escondido a que el reloj también vaya por el final.
        if (rec.en(t, o).fuera || rec.u(t) < 1) modo = 'reloj'; else o.fuera = true;
        return o;
      }
      if (modo === 'sale') { sale.en(t - desde, o); if (o.fuera) modo = 'fuera'; return o; }
      o.fuera = true;
      return o;
    },
    get modo() { return modo; },
    /** Ya no está a la vista. */
    get libre() { return modo === 'fuera'; },
  };
}
/** Un camino corto de `a` a `b` que rodea lo redondo que haya en medio: [x, z, radio]. */
export function rodea(a, b, estorbos) {
  const via = [], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1, L = [];
  for (const [x, z, r] of estorbos) {
    const u = ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l), d = ((x - a[0]) * dz - (z - a[1]) * dx) / l;
    if (u <= 0.02 || u >= 0.98 || abs(d) > r) continue;
    const s = d > 0 ? -1 : 1, f = (r + 0.25) * s;
    L.push([u, x + (dz / l) * f, z - (dx / l) * f]);
  }
  for (const [, x, z] of L.sort((p, q) => p[0] - q[0])) via.push([x, z]);
  return [...via, b];
}
export { mezcla };
