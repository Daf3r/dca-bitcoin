// (562) La vista desde la canasta del globo: la cámara va de pie junto a la aeronauta y el chiquitín, y mira lo que toca en cada tramo. Al subir
// entra por un lado libre de la canasta y al bajar sale por otro, sin rozar la tela, los postes ni el borde. También decide si hoy hay globo.
import * as T from 'three';
import { CANASTA, radioDeLaTela, TALLA, TIERRA, VUELTA } from './globo.js';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, hypot, sin } = Math;
/**
 * Dónde se está de pie, en la canasta: al llegar, en el borde de atrás, para ver entera a quien saluda; después, junto al borde de adelante: así
 * la aeronauta queda fuera de la vista, y no media nuca en la orilla, y del mimbre se ve solo un poco abajo.
 */
const LLEGA = [0.24, 1.78, -0.86], SITIO = [-0.52, 1.78, -0.36];
/** Ya bajando, ella se voltea y saluda otra vez: en esos segundos de la vuelta uno da unos pasos atrás, la mira entera y vuelve al borde. */
const VOLTEA = [303, 315], ATRAS = [303.5, 307.5], MIRALA = [305.5, 313], VUELVE = [313.5, 318];
/** Por qué lados se entra o se sale: entre poste y poste, con más o menos vuelo por si la cámara viene del otro lado. */
const BOCAS = [15, 24, 34].flatMap((l) => [PI, -PI / 2, PI / 2, PI - 0.3, PI + 0.3, -PI / 2 - 0.2, PI / 2 + 0.2].flatMap((a) => [0.2, 0.08, 0.34, 0.02].map((y) => [l * sin(a), l * y, l * cos(a)])));
/**
 * Con alguien dentro la canasta gira con la mirada, como giran los globos de verdad: así siempre se mira por el claro que hay entre dos postes, y
 * la mirada no se aparta de él más de `SUELTA`, para que nadie se cruce por delante. `CLARO`: ese lado, visto desde la canasta.
 */
const CLARO = -1.43, SUELTA = 0.22;
/** Lo que se mira en cada tramo de la vuelta, en metros del valle: [segundo, x, y, z]. La cumbre se pone al armar. */
const C = 'cumbre', MIRA = [
  [[0, -26, 5, 96], [58, -26, 5, 96], [80, -14, 9, 66], [112, -8, 13, 52], [140, -14, 9, 62], [166, -32, 5, 90], [205, -34, 4, 92], [234, -14, 14, 50], [254, C], [276, C], [292, -25, 5, 95], [VUELTA, -26, 5, 96]],
  [[0, -26, 5, 96], [58, -26, 5, 96], [80, -14, 9, 66], [112, -10, 13, 50], [160, -8, 15, 44], [196, C], [266, C], [286, -25, 5, 95], [VUELTA, -26, 5, 96]],
];

/** @param {{ glo: ReturnType<typeof import('./globo.js').globo>, arboles: number[][], cumbre: T.Vector3 }} de `arboles`: [x, y, z, tamaño] */
export function enGlobo({ glo, arboles, cumbre }) {
  const pose = { p: new T.Vector3(), o: new T.Vector3(), fov: 54, aire: 0.15, cerca: 0.08, pisa: 0.3, boca: new T.Vector3(...BOCAS[0]) };
  const v = new T.Vector3(), w = new T.Vector3(), EJE = new T.Vector3(0, 1, 0), boca = new T.Vector3(...BOCAS[0]), mira = { y: 0, p: 0, vy: 0, vp: 0 };
  let fase = 'no', t0 = 0, llega = 0, fin = 0, desde = 0, cuanto = 0, centro = 0, ahora = 0, hay = false, giro = null, vg = 0;
  let cerca = arboles, roces = 0;
  const RUTAS = MIRA.map((M) => M.map(([t, x, y, z]) => [t, x === C ? cumbre.clone().add(w.set(0, 3, 0)) : new T.Vector3(x, y, z)]));
  /** Hacia dónde queda un punto, desde la cámara: [lado, alto], en el valle. */
  const hacia = (q) => { v.copy(q).sub(pose.p); return [atan2(v.x, v.z), atan2(v.y, hypot(v.x, v.z))]; };
  /** Recién llegado, la aeronauta se voltea y saluda: se la mira un momento, sin perder de vista el valle. */
  const saluda = () => ahora > llega - 0.3 && ahora < llega + 5.6;
  const otraVez = () => fase === 'va' && ahora > llega + 9, laMira = () => saluda() || (otraVez() && glo.s > MIRALA[0] && glo.s < MIRALA[1]);
  /** Hacia dónde queda lo que toca mirar del valle. */
  let rumbo = 0;
  const aElla = () => {
      const [y, p] = hacia(w.set(-0.52, 1.34, 0.9).multiplyScalar(TALLA).applyAxisAngle(EJE, glo.grupo.rotation.y).add(glo.grupo.position));
      return [y - (pose.fov > 60 ? 0 : 0.3), p + 0.04];
  };
  function toca() {
    const R = RUTAS[Number(glo.corto)], s = glo.s;
    let i = 1;
    while (i < R.length - 1 && R[i][0] < s) i++;
    const [y, p] = hacia(w.copy(R[i - 1][1]).lerp(R[i][1], paso(R[i - 1][0], R[i][0], s)));
    rumbo = y;
    if (laMira()) return aElla();
    return [y, tope(p, -0.17, 0.3)]; // más abajo solo se vería el mimbre
  }
  /** Si a la cámara, en `q`, le estorba algo del globo (que está en `g`, girado `ry`), un árbol o el suelo. */
  function choca(q, g, ry) {
    if (q.y < altura(q.x, q.z) + 1 || (q.y < 9.5 && q.x > -62 && q.x < -10 && q.z > 82 && q.z < 103) || (q.y < 19 && hypot(q.x + 55, q.z - 93) < 5) || cerca.some(([x, y, z, s]) => q.y < y + 4.6 * s && hypot(q.x - x, q.z - z) < 0.4 + 1.6 * s)) return true;
    const p = v.copy(q).sub(g).applyAxisAngle(EJE, -ry).divideScalar(TALLA), r = hypot(p.x, p.z), a = atan2(p.x, p.z);
    if (p.y > CANASTA.boca - 0.4 && p.y < CANASTA.boca + 10.8 && r < radioDeLaTela(tope(p.y - CANASTA.boca, 0, 10)) + 0.8) return true;
    if (r > 1.3 && r < 1.95 && p.y < CANASTA.borde + 0.3 && p.y > -0.3) return true;
    if (p.y > 0 && p.y < CANASTA.quemador + 0.2 && r > 0.6 && r < 1.85 && abs(sin(2 * a)) > 0.86) return true;
    if (p.y > CANASTA.quemador - 0.3 && p.y < CANASTA.boca && r < 1.45) return true;
    return p.y < 1.95 && p.y > 0 && (hypot(p.x + 0.52, p.z - 0.9) < 0.68 || hypot(p.x - 0.54, p.z - 0.95) < 0.6);
  }
  /** Hacia dónde va vuelta la canasta a los `x` (0 a 1) del vuelo de subida: ya se pone de cara a lo que se va a mirar. */
  const giroEn = (x) => desde + cuanto * paso(0, 1, x);
  /** Por dónde entrar o salir: la primera boca con el camino libre; si ninguna lo está, el vuelo dura un poco más. Devuelve lo que durará. */
  function escoge(fuera, dura, entra) {
    let mejor = BOCAS[0], menos = Infinity, tarda = dura;
    const sitio = LLEGA.map((q, i) => mezcla(q, SITIO[i], centro)), g0 = glo.grupo.position;
    // Solo los árboles que quedan de camino.
    cerca = arboles.filter(([x, , z]) => x > Math.min(fuera.x, g0.x) - 26 && x < Math.max(fuera.x, g0.x) + 26 && z > Math.min(fuera.z, g0.z) - 26 && z < Math.max(fuera.z, g0.z) + 26);
    const q = new T.Vector3(), g = new T.Vector3();
    prueba: for (const mas of dura < 0.5 ? [1] : [1, 1.3, 1.7, 2.1]) for (const c of BOCAS) {
      let n = 0;
      for (let i = 1; i < 200 && n < menos; i++) {
        const x = i / 200, e = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, k = entra ? e : 1 - e, r = 1 - k, ry = entra ? giroEn(x) : giro;
        glo.estara(x * dura * mas, g);
        const a = r ** 3 + 3 * r * r * k, m = 3 * r * k * k;
        w.set(...sitio).multiplyScalar(TALLA).applyAxisAngle(EJE, ry).add(g).multiplyScalar(m + k ** 3);
        q.copy(fuera).multiplyScalar(a).add(w).addScaledVector(v.set(...c).applyAxisAngle(EJE, ry), m);
        if (choca(q, g, ry)) n++;
      }
      if (n < menos) { menos = n; mejor = c; tarda = dura * mas; if (!n) break prueba; }
    }
    boca.set(...mejor);
    roces = menos;
    return tarda;
  }
  function coloca(raton, m = 1) {
    const ry = glo.grupo.rotation.y;
    // La cámara va con la canasta, pero no se mece con ella: el horizonte quieto es lo que no marea.
    pose.p.set(...LLEGA.map((q, i) => mezcla(q, SITIO[i], centro))).multiplyScalar(TALLA).applyAxisAngle(EJE, ry).add(glo.grupo.position);
    const y = mira.y - (raton ? raton.x * 0.6 * m : 0), p = tope(mira.p + (raton ? raton.y * 0.25 * m : 0), -0.9, 0.7);
    pose.o.set(sin(y) * cos(p), sin(p), cos(y) * cos(p)).multiplyScalar(14).add(pose.p);
    pose.boca.copy(boca).applyAxisAngle(EJE, ry);
  }
  return {
    pose,
    get fase() { return fase; },
    get dentro() { return fase === 'va'; },
    /** Si ahora mismo se puede subir: ya está inflado, en tierra o en el aire. */
    get hay() { return hay; },
    /** Por dónde va la vuelta, para el cartel. */
    get tramo() { const s = glo.s, c = glo.corto; return s < TIERRA ? 'tierra' : s < (c ? 128 : 160) ? 'pueblo' : s < (c ? 190 : 236) ? 'vuelta' : s < 290 ? 'montana' : 'baja'; },
    get s() { return glo.s; },
    /** Para las pruebas: lo que rozaría la cámara en el último vuelo. */
    get roces() { return roces; },
    empieza(t, fuera, dura = 3) {
      fase = 'va';
      t0 = ahora = t;
      desde = giro = glo.grupo.rotation.y;
      vg = centro = 0;
      llega = Infinity;
      coloca();
      [mira.y, mira.p] = toca();
      mira.vy = mira.vp = 0;
      const falta = mira.y - CLARO - giro;
      cuanto = tope(atan2(sin(falta), cos(falta)), -2, 2);
      const tarda = fuera ? escoge(fuera, dura, true) : dura;
      llega = t + tarda;
      coloca();
      return tarda;
    },
    acaba(fuera, dura = 3) {
      if (fase !== 'va') return dura;
      fase = 'seVa';
      vg = 0;
      const tarda = fuera ? escoge(fuera, dura, false) : dura;
      fin = ahora + tarda + 1;
      coloca();
      return tarda;
    },
    /** @param {{ hoy: { infla: number, sale: number, vuelve: number, guarda: number, s?: number } | null, doce: number, seg: number, alto: number, raton: T.Vector2, deUna: boolean, ojo?: T.Vector3 | null }} de `ojo`: la cámara, si está quieta en un lugar que no es la portada */
    mueve(t, dt, { hoy, doce, seg, alto, raton, deUna, ojo = null }) {
      ahora = t;
      if (fase === 'seVa' && t > fin) fase = 'no';
      // Con alguien dentro sigue dando vueltas, aunque ya fuera hora de recogerlo.
      const con = fase !== 'no', va = con || Boolean(hoy && doce >= hoy.infla && doce < hoy.guarda), quieto = deUna || !(dt > 0 && dt < 0.2);
      hay = con || Boolean(hoy && doce >= hoy.sale && doce < hoy.vuelve);
      if (!va) { glo.mueve(t, dt, 0, { va: false, lleno: 0 }); return; }
      // Se infla y se guarda parejo, en lo que dura una vuelta.
      const lleno = con || hay || !hoy ? 1 : doce < hoy.sale ? paso(hoy.infla + 20, hoy.sale - 12, doce) : 1 - paso(hoy.vuelve + 12, hoy.guarda - 20, doce);
      const s = ((hoy?.s ?? seg) % VUELTA + VUELTA) % VUELTA;
      const quiere = !con ? glo.cara() : fase === 'va' && t > llega + 5.6 ? (laMira() ? rumbo : mira.y) - CLARO : giro;
      if (fase === 'va' && t < llega && !quieto) giro = giroEn((t - t0) / (llega - t0));
      else if (giro !== null) {
        const falta = atan2(sin(quiere - giro), cos(quiere - giro));
        if (quieto) giro += falta;
        else {
          vg += tope(tope(falta * 0.8, -0.4, 0.4) - vg, -dt * 0.3, dt * 0.3);
          giro += vg * dt;
        }
        if (!con && abs(falta) < 0.004) giro = null; // ya quedó como estaba: vuelve a ir sola
      }
      if (!con) {
        glo.mueve(t, dt, s, { va, lleno, ry: giro ?? undefined, ojo });
        coloca(); // para saber desde ya cuánto dura el vuelo, si alguien sube
        return;
      }
      const hace = t - llega, bis = otraVez() && s > VOLTEA[0] && s < VOLTEA[1], recien = fase === 'va' && (saluda() || s < TIERRA - 8 || bis);
      const hola = hace > 0 && hace < 6 ? paso(1.2, 1.8, hace) * (1 - paso(4.4, 5, hace)) : bis ? paso(307, 307.8, s) * (1 - paso(311.8, 312.6, s)) : s < TIERRA || s > 290 ? 0 : undefined;
      glo.mueve(t, dt, s, { va, lleno: 1, ry: giro, ojo: fase === 'va' && t < llega ? false : null, mira: recien ? PI - 0.31 : undefined, brazo: recien ? 1 : -1, hola });
      if (fase === 'va') centro = Math.min(quieto ? 1 : paso(llega + 5, llega + 9, t), 1 - paso(...ATRAS, s) * (1 - paso(...VUELVE, s)));
      pose.fov = alto < 1 ? 68 : alto < 1.5 ? 58 : 54;
      coloca(quieto ? undefined : raton);
      const [y, p] = toca(), corre = !quieto;
      for (const [k, vk, meta] of [['y', 'vy', y], ['p', 'vp', p]]) {
        // Por el lado más corto, y como si la cabeza pesara: nunca a más de medio giro lento por segundo.
        // Fuera de los saludos, la mirada va con la canasta: siempre por el claro.
        const lado = (q) => atan2(sin(q - mira.y), cos(q - mira.y)), libre = laMira() || fase !== 'va' || quieto, claro = giro + CLARO;
        const falta = k === 'p' ? meta - mira.p : libre ? lado(meta) : lado(claro + tope(atan2(sin(meta - claro), cos(meta - claro)), -SUELTA, SUELTA));
        if (!corre) { mira[k] += falta; mira[vk] = 0; continue; }
        mira[vk] += tope(tope(falta * 0.9, -0.42, 0.42) - mira[vk], -dt * 0.5, dt * 0.5);
        mira[k] += mira[vk] * dt;
      }
      coloca(quieto ? undefined : raton);
    },
  };
}
