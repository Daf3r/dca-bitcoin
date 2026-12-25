// (563) En la franja de una pestaña, cada quien sale entero o no sale: ni media cara tras el borde de la página ni un brazo cortado a un lado.
// La cámara mira a quién tiene delante y corre un poco la mirada, o la abre, hasta que quepan. Solo cuenta a quien está quieto: quien pasa, pasa.

/** De ancho, media figura (la cabeza y las orejas); de alto, con lo que lleve puesto. En partes de lo que mide. */
const MEDIO = 0.37, ARRIBA = 1.1;
/** Cuánto se puede correr a los lados, cuánto hacia arriba o abajo (metros) y cuánto abrir. */
const LADOS = 8, ALTURAS = [0, -0.5, 0.5, -1, 1, -1.5, 1.5, -2, 2, -2.5, 2.5, 3], ABRE = [1, 1.08, 1.16, 1.25, 1.35, 1.46, 1.58, 1.7];
/** Segundos que se queda quieta después de acomodarse, y los que tiene que llevar alguien en su sitio para que cuente. */
const CALMA = 9, PLANTADO = 6;
const { abs, hypot, max, min } = Math;

/**
 * Lo que sale mal en una toma: cuánto se corta a quienes se ven, cuántos quedan fuera y cuántos dentro.
 * @param {{ p: { x: number, y: number, z: number }, o: { x: number, y: number, z: number }, f: number }} toma @param {any[][]} gente [x, y, z, alto, cuánto importa]
 * @param {{ an: number, medio: number, techo: number, hoja: number }} marco en píxeles: el ancho, el centro de la lente y entre qué alturas se ve
 */
function falla({ p, o, f }, gente, { an, medio, techo, hoja }) {
  const dx = o.x - p.x, dy = o.y - p.y, dz = o.z - p.z, d = hypot(dx, dy, dz), h = hypot(dx, dz), F = [dx / d, dy / d, dz / d], R = [-dz / h, 0, dx / h], U = [-F[1] * R[2], F[0] * R[2] - F[2] * R[0], F[1] * R[0]];
  const aire = 2 + an * 0.003; // lo que mece el vaivén de la cámara
  let corta = 0, fuera = 0, dentro = 0;
  for (const [x, y, z, alto, pesa = 1] of gente) {
    const a = x - p.x, c = z - p.z, en = (/** @type {number} */ m) => { const b = y + m - p.y, l = a * F[0] + b * F[1] + c * F[2]; return [an / 2 + (f * (a * R[0] + c * R[2])) / l, medio - (f * (a * U[0] + b * U[1] + c * U[2])) / l, l]; };
    // Con la lente abierta, quien está cerca del borde se ve inclinado: la cabeza no cae sobre los pies.
    const [sx, pies, lejos] = en(0), arriba = en(alto * ARRIBA)[1], w = (MEDIO * alto * f) / lejos, mide = pies - arriba, cx = en(alto * 0.7)[0];
    const izq = min(cx - w, sx - w * 0.6) - aire, der = max(cx + w, sx + w * 0.6) + aire;
    if (lejos < 1 || pies < techo + 3) continue; // detrás, o arriba en la montaña
    if (der < 0 || izq > an || arriba > hoja) { fuera += pesa; continue; }
    dentro += pesa;
    const lado = max(-izq, der - an) / (der - izq), abajo = (pies - hoja) / mide, sube = (techo - arriba) / mide;
    if (lado > 0.02) corta += pesa * (1 + min(lado, 1 - lado) * 2);
    if (abajo > 0.04) corta += pesa * (0.6 + abajo * 3);
    if (sube > 0.04) corta += pesa * (0.6 + sube * 3);
  }
  return { corta, fuera, dentro };
}

/** Dónde se para cada quien en el próximo minuto, según lo que esté haciendo. */
const sabidos = new WeakMap();
/**
 * Se pregunta a su gesto, sin moverlo de donde está (como momentos.js: `sitioEn`): así la cámara conoce desde que llega las paradas de quien da
 * vueltas a la fuente o corre de un lado a otro, y se acomoda una sola vez. Quien baila en un mismo redondel cuenta en el centro; quien nunca se para, no cuenta.
 */
function lugares(/** @type {any} */ s, /** @type {number} */ t) {
  const ya = sabidos.get(s.hace), o = s.obj;
  if (ya && t >= ya.t && t < ya.t + 60) return ya.l;
  const p = o.position.clone(), r = o.rotation.clone(), P = [], /** @type {number[][]} */ l = [];
  for (let u = 0; u <= 60; u += 1.5) { s.hace(t + u, s); P.push([o.position.x, o.position.y, o.position.z]); }
  o.position.copy(p);
  o.rotation.copy(r);
  for (let i = 1; i < P.length; i++) if (hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]) < 0.3 && !l.some((q) => hypot(q[0] - P[i][0], q[2] - P[i][2]) < 0.8)) l.push(P[i]);
  const medio = [0, 1, 2].map((j) => P.reduce((n, q) => n + q[j], 0) / P.length);
  if (P.every((q) => hypot(q[0] - medio[0], q[2] - medio[2]) < 1.6)) l.splice(0, l.length, medio);
  sabidos.set(s.hace, { t, l });
  return l;
}
/** A quién hay que encajar: [x, y, z, alto, cuánto importa, quién]. `osos`, los del pueblo; `mascotas`, por nombre; `t`, el reloj del valle; en `grupo` van los tres reyes, camino del portal. */
export const aLaVista = (/** @type {any[]} */ osos, /** @type {Record<string, any>} */ mascotas, /** @type {number} */ t, /** @type {any} */ grupo) => [
  ...osos.filter((s) => s.obj.visible && s.obj.parent && s.obj.position.z > 60).flatMap((s) => lugares(s, t).map((/** @type {number[]} */ q, /** @type {number} */ i, /** @type {any[]} */ l) => [...q, s.alto, l.length > 1 ? 0.6 : 1, s.quien + i])),
  ...Object.entries(mascotas).map(([quien, s]) => [s.x, s.y, s.z, 1.3, 0.25, quien]),
  ...(grupo?.getObjectsByProperty('name', 'rey') ?? []).filter((/** @type {any} */ o) => o.visible).map((/** @type {any} */ o, /** @type {number} */ i) => [o.position.x, o.position.y, o.position.z, 2.3, 0.4, 'rey' + i]),
];

/** @typedef {{ x: number, y: number, k: number }} Ajuste */
export function encaja() {
  /** @type {Ajuste} */
  let hoy = { x: 0, y: 0, k: 1 }, falta = 0, va = 0, van = new Map(), antes = '';
  /** Quien está de paso no cuenta, ni quien solo se detuvo un momento a medio camino. Al llegar cuentan todos, y se deja de contar a quien se mueva. */
  const quietos = (/** @type {any[]} */ todos, /** @type {boolean} */ deNuevo) => {
    if (deNuevo) van.clear();
    return todos.filter(([x, , z, , , quien]) => {
      const q = van.get(quien);
      if (q && hypot(q.x - x, q.z - z) < 0.5) return va - q.desde >= PLANTADO;
      van.set(quien, { x, z, desde: deNuevo ? va - PLANTADO : va });
      return deNuevo;
    });
  };
  return {
    get ajuste() { return hoy; },
    /**
     * Busca la mejor mirada. `toma(a)`: la toma con ese ajuste; `todos`: a quién hay (`aLaVista`). `deNuevo`: al llegar; si no, cada medio
     * segundo, y solo se mueve si alguien quedó cortado. Devuelve si cambió.
     */
    mira(/** @type {number} */ dt, /** @type {(a: Ajuste) => any} */ toma, /** @type {() => any[][]} */ todos, /** @type {any} */ marco, deNuevo = false) {
      falta -= dt;
      va += dt;
      if (!deNuevo && falta > 0) return false;
      falta = 0.5;
      const gente = quietos(todos(), deNuevo), firma = gente.map((q) => q.slice(0, 4).map((n) => n.toFixed(1)).join()).join(' ') + marco.an + marco.hoja;
      if (!deNuevo && firma === antes) return false;
      antes = firma;
      // Nunca a costa de dejar fuera a casi todos.
      const pocos = falla(toma({ x: 0, y: 0, k: 1 }), gente, marco).dentro * 0.6;
      const nota = (/** @type {Ajuste} */ a) => { const m = falla(toma(a), gente, marco); return { corta: m.corta, n: (m.dentro < pocos ? 9 : 0) + m.corta * 3 + (a.k - 1) * 3 + m.fuera * 0.3 + abs(a.x) * 0.06 + abs(a.y) * 0.12 }; };
      const ya = nota(deNuevo ? { x: 0, y: 0, k: 1 } : hoy);
      let mejor = deNuevo ? { x: 0, y: 0, k: 1 } : hoy, n = ya.n;
      if (deNuevo || ya.corta > 0) for (const k of ABRE) for (const y of ALTURAS) for (let x = 0; x <= LADOS; x += 0.5) for (const s of x ? [1, -1] : [1]) {
        if ((k - 1) * 3 + x * 0.06 >= n) break; // abrir o correr más ya no puede salir mejor
        const a = { x: x * s, y, k }, m = nota(a);
        if (m.n < n - 1e-6) { n = m.n; mejor = a; }
      }
      if (!deNuevo && ya.n - n < 0.5) return false;
      const cambia = mejor.x !== hoy.x || mejor.y !== hoy.y || mejor.k !== hoy.k;
      hoy = mejor;
      if (cambia) falta = CALMA;
      return cambia;
    },
  };
}
