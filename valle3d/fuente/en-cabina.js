// (561) Súbete al teleférico: la vista desde dentro de la cabina amarilla, la misma que va y viene todo el día, con el vecino que ya iba en
// ella. Mientras nadie se sube es de una pieza y él, una estatua; al subirse se cambia por una hueca y él se mueve. La cámara está de pie
// junto a él, y la vista la decide el tramo: a quien va al lado en las estaciones, el pueblo y la laguna por la ventana en el camino.
import * as T from 'three';
import { TOMA } from './gestos.js';
import { oso } from './osos.js';
import { ASIENTO, CABINA, FOCO, LLENA, PASAMANOS, SITIO, TALLA } from './teleferico.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, exp, hypot, max, min, sin, tan } = Math;
/** Donde se está de pie, en la cabina: al subir, en la esquina; en el cruce, en medio; para ver el valle, arrimado a su ventana (-x). */
const SITIOS = [[0.74, 1.46, 0.66], [0.02, 1.49, 0.46], [-0.26, 1.5, 0.34]], PISO_C = CABINA.y0 + 0.13;
/** En vertical cabe menos a los lados: la esquina, más al fondo, y la vista más abierta mientras se le ve a él. */
const ESQUINA = [0.93, 1.44, 0.85];
/** Por dónde se puede entrar o salir: hacia el valle, por la puerta (cuesta abajo) y por el lado de afuera. */
const BOCAS = [[-17, 2.6, 2], [-15, 2.4, 8], [-17, 2.6, -4], [-0.4, -0.6, 17], [-0.8, -3.5, 17], [-4, 0.6, 17], [5.4, 1.6, 17], [6.5, -1.5, 16], [16, 3, 5], [16, 3, -3], [-16, 4.4, 3], [-9, 1, 15]];
/** Lo que se mira, en el valle. */
const PUEBLO = new T.Vector3(-34, 3, 100), LAGO = new T.Vector3(29, 0, 98);
/** Las patitas en el pasamanos, y la que señala por la ventana. */
const u = (y) => (y - 0.13) / (TALLA / 100);
const BARRA = { en: [13, u(PASAMANOS) + 3.6, 28], dedos: [-0.12, -0.28, 1], palma: [0, -1, -0.25], polo: [38, 28, 2] };
const ALLA = { en: [19, 57, 42], dedos: [0.05, 0.08, 1], palma: [-0.15, -1, 0], polo: [42, 40, 8] };
/** (819) Por aquí pasa la patita al ir del pasamanos a la ventana y al volver: por encima del borde, no a través de la tabla. */
const SOBRE = { en: [17, 62, 27], dedos: [0, 0.35, 1], palma: [-0.1, -1, -0.1], polo: [42, 38, 4] };
/** Con la palma abierta, contando algo; y la del astrónomo, que señala el cielo. */
const CUENTA = { en: [25, 61, 29], dedos: [0.25, 0.35, 0.9], palma: [-0.25, 0.9, -0.3], polo: [40, 26, 4] }, CIELO = { en: [28, 76, 30], dedos: [0.05, 0.75, 0.65], palma: [-0.2, -0.65, 0.7], polo: [46, 48, 8] };

/** @param {{ tel: T.Group, arboles: number[][], alPoner?: (o: T.Object3D) => void }} de `arboles`: [x, y, z, tamaño] */
export function enCabina({ tel, arboles, alPoner }) {
  const cerca = arboles.filter(([x, , z]) => x > 14 && x < 66 && z > 20 && z < 112);
  const D = tel.userData, [roja, mia] = D.cabinas, pose = { p: new T.Vector3(), o: new T.Vector3(), fov: 56, aire: 0, cerca: 0.08, pisa: 0.3, boca: new T.Vector3() };
  const v = new T.Vector3(), w = new T.Vector3(), gira = new T.Vector3(0, 1, 0);
  let fase = 'no', t0 = 0, fin = 0, hueca = null, con = null, suyos = [], antes = [], ahora = 0, alta = false, porFuera = 0;
  /** Hacia dónde se mira, desde la ventana del valle: `y` hacia la montaña y `p` hacia arriba, con lo que lleva de velocidad. `cerca`: cuánto se arrimó a la ventana. */
  const mira = { y: 0.62, p: -0.06, vy: 0, vp: 0 }, a = { cerca: 0, vc: 0, ry: 0.72, vuelta: 0 };

  const claro = (o) => o.traverse((h) => { h.receiveShadow = false; });
  const boca = new T.Vector3(-17, 3, 2);
  /** Dónde se está ahora, en la cabina. */
  const en = (i) => { const [A1, B, C] = SITIOS, A = alta ? ESQUINA : A1; return mezcla(mezcla(A[i], B[i], tope(a.cerca)), C[i], tope(a.cerca - 1)); };
  /** La cabina hueca y los osos que se mueven: se hacen la primera vez que alguien se sube. */
  function arma() {
    if (!hueca) {
      hueca = D.hueca();
      mia.add(hueca);
      hueca.position.set(0, 0, 0);
      suyos = LLENA.map(([x, z, alto, ry, tono], i) => {
        const s = oso('chiquitin', { alto, fase: 1.3 + i * 2.1 });
        s.viste('bufanda', ...tono);
        s.obj.position.set(x, CABINA.y0 + ASIENTO, z);
        s.obj.rotation.y = s.ry = ry;
        s.obj.visible = false;
        roja.add(s.obj);
        return s;
      });
      // Dentro no llega la sombra del techo: así se ve claro, como con el sol entrando por las cuatro ventanas.
      claro(hueca);
      alPoner?.(hueca);
      for (const s of suyos) alPoner?.(s.obj);
    }
    if (con?.quien !== D.quien) {
      if (con) mia.remove(con.obj);
      con = oso(D.quien, { alto: TALLA, fase: 0.7 });
      con.obj.position.set(SITIO[0], PISO_C, SITIO[1]);
      claro(con.obj);
      mia.add(con.obj);
      alPoner?.(con.obj);
    }
  }
  /** Cambia lo de una pieza por lo que se mueve, o al revés. */
  function cambia(dentro) {
    if (dentro) antes = mia.children.filter((o) => o !== hueca && o !== con.obj);
    for (const o of antes) o.visible = !dentro;
    hueca.visible = con.obj.visible = dentro;
    if (!dentro) cruza(false);
  }
  function cruza(si) {
    if (suyos[0].obj.visible === si) return;
    for (const s of suyos) s.obj.visible = si;
    for (const o of roja.children.slice(2, 4)) o.visible = !si;
  }
  /**
   * Por qué ventana se entra o se sale, según por dónde vaya la cabina: se prueban varias y se toma la primera con el camino libre de
   * cables, torres, estaciones y de la otra cabina. `fuera`, el otro extremo del vuelo; `dura`, lo que tarda; `entra`, de ida o de vuelta.
   * Si ninguna está libre (recién salida de una estación), el vuelo dura un poco más y la cabina ya pasó. Devuelve lo que durará.
   */
  function escoge(fuera, dura, entra) {
    const sitio = entra ? (alta ? ESQUINA : SITIOS[0]) : [en(0), en(1), en(2)], g = mia.rotation.y;
    let mejor = BOCAS[0], menos = Infinity, tarda = dura;
    prueba: for (const mas of dura < 0.5 ? [1] : [1, 1.25, 1.5, 1.8, 2.1]) for (const c of BOCAS) {
      let n = 0;
      for (let i = 1; i < 90; i++) {
        const u = i / 90, e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, k = entra ? e : 1 - e, q = 1 - k, tau = u * dura * mas;
        D.estara(1, tau, w);
        w.y += CABINA.y0;
        v.set(...sitio).applyAxisAngle(gira, g).add(w);
        const cx = v.x, cy = v.y, cz = v.z;
        v.set(...c).applyAxisAngle(gira, g);
        // La misma curva de montar.js (entrePoses): 1 - (1 - k)³ del camino lo pone el sitio, y la boca lo tuerce.
        const a = q ** 3 + 3 * q * q * k, b = 3 * q * k * k + k ** 3, m = 3 * q * k * k;
        v.set(fuera.x * a + cx * b + v.x * m, fuera.y * a + cy * b + v.y * m, fuera.z * a + cz * b + v.z * m);
        if (D.choca(v, tau) || cerca.some(([x, y, z, s]) => v.y < y + 4.6 * s && hypot(v.x - x, v.z - z) < 0.3 + 1.6 * s)) n += 2;
        // Al cruzar la pared: por el vano de una ventana, sin tocar los postes ni a quien va al lado.
        v.sub(w).applyAxisAngle(gira, -g);
        const x = abs(v.x), z = abs(v.z), pared = (x > 1.08 && x < 1.62 && z < 1.5) || (z > 0.98 && z < 1.5 && x < 1.62);
        if (pared && (v.y < 1.14 || v.y > 1.84 || (x > 0.98 && x < 1.34 && z > 0.88 && z < 1.24))) n += 2;
        if (hypot(v.x - SITIO[0], v.z - SITIO[1]) < 0.66 && v.y < 2) n++;
      }
      if (n < menos) { menos = n; mejor = c; tarda = dura * mas; if (!n) break prueba; }
    }
    boca.set(...mejor);
    return tarda;
  }
  /** Hacia dónde queda un punto del valle, desde la cámara: [lado, alto]. */
  const hacia = (q) => { v.copy(q).sub(pose.p).applyAxisAngle(gira, -mia.rotation.y); return [atan2(-v.z, -v.x), atan2(v.y, hypot(v.x, v.z))]; };

  /** Lo que toca mirar: [lado, alto], y cuánto se está en la ventana. */
  function toca(t) {
    const { en, u: k } = D.viaje, va = t - t0;
    // Recién subido se saluda a quien va al lado, aunque la cabina ya vaya andando.
    if (va < 6.2) return [alta ? 0.73 : 0.77, -0.08, 0];
    if (en === 'arriba' || en === 'abajo') return [0.78, -0.09, 0];
    const sube = en === 'sube', [ya, pa] = hacia(sube === k < 0.5 ? LAGO : PUEBLO), cruce = paso(0.33, 0.42, k) * (1 - paso(0.56, 0.66, k));
    // Antes de llegar se vuelve a la esquina, y hasta estar ahí no se voltea a verlo: así en la estación se le ve entero, y no pasa cortado por la orilla.
    const vuelve = conEl(D.viaje), voltea = vuelve ? paso(1.15, 0.35, a.cerca) : 0;
    return [mezcla(mezcla(tope(ya, -0.34, 0.5), sube ? 0.12 : -0.05, cruce), 0.78, voltea), mezcla(mezcla(tope(pa, -0.24, 0.1), -0.08, cruce), -0.09, voltea), vuelve ? 0 : 2 - cruce];
  }

  /** Dónde va parado y hacia dónde se asoma, en la cabina: a la ventana del valle o, si la cámara va por fuera (815), a la que ella diga. */
  const DEL_VALLE = [...SITIO, 0.1 - PI / 2], ponlo = (/** @type {number[]} */ q) => { asoma = q; con.obj.position.set(q[0], PISO_C, q[1]); };
  let asoma = DEL_VALLE;
  /** En las estaciones, y desde un poco antes de llegar, se está con él. */
  const conEl = ({ en, u: k }) => en === 'arriba' || en === 'abajo' || k > 0.81;
  function mueveOsos(t, dt) {
    const { en, u: k } = D.viaje, va = t - t0, sinti = porFuera > 0, parada = !sinti && conEl(D.viaje), quieta = en === 'arriba' || en === 'abajo', recien = va < 6.2;
    // De cara a quien subió, o a la ventana: se voltea con pasitos. Si va solo y la cámara lo mira desde fuera (815), siempre a la ventana.
    const quiere = !sinti && (recien || parada) ? 0.72 : asoma[2], falta = quiere - a.ry, paso0 = tope(falta * 2.2, -1.5, 1.5);
    a.vel = dt > 0 && dt < 0.2 ? mezcla(a.vel ?? 0, paso0, 1 - exp(-dt * 6)) : 0;
    a.ry = dt > 0 && dt < 0.2 ? a.ry + a.vel * dt : quiere;
    a.vuelta += abs(a.vel) * dt * 0.42;
    con.obj.rotation.y = a.ry;
    const anda = 0.4 * min(1, abs(a.vel) / 0.9), saluda = recien ? paso(1.9, 2.5, va) * (1 - paso(4.9, 5.5, va)) : 0;
    const asido = (1 - paso(0.1, 0.5, abs(a.ry - asoma[2]))) * (recien || parada ? 0 : 1);
    a.asido = dt > 0 && dt < 0.2 ? mezcla(a.asido ?? 0, asido, 1 - exp(-dt * 3.2)) : asido;
    // Señala el pueblo un rato, y saluda a los de la otra cabina al cruzarse.
    const señala = (/** @type {number} */ q) => (quieta ? 0 : paso(0.16 + q, 0.19 + q, k) * (1 - paso(0.29 - q, 0.32 - q, k)) + paso(0.67 + q, 0.7 + q, k) * (1 - paso(0.77 - q, 0.8 - q, k)));
    const d = roja.position.distanceTo(mia.position), cerca = parada ? 0 : 1 - paso(7, 9.5, d), hola = cerca * a.asido, con0 = sinti ? asoma[3] ?? 1 : 1, agarra = (sinti && asoma[4]) || [BARRA, BARRA], asida = (/** @type {number} */ l) => a.asido * (l === con0 ? 1 - hola : 1); // en la tele, con la patita que no tapa el poste; la otra no suelta el pasamanos (819)
    // En la estación cuenta algo, con la palma abierta.
    const dice = quieta && !recien ? paso(0.18, 0.32, k) * (1 - paso(0.72, 0.86, k)) * (1 - a.asido) : 0;
    const manos = saluda > 0.001 ? undefined : dice > 0.001 ? [null, { capas: [[CUENTA, dice * (0.94 + 0.06 * sin(t * 5.2))]] }] : [{ capas: [[agarra[0], asida(-1)]] }, { capas: [[agarra[1], asida(1)], [SOBRE, señala(0) * a.asido * (1 - hola)], [D.quien === 'astronomo' ? CIELO : ALLA, señala(0.02) * a.asido * (1 - hola)]] }];
    con.anima(t, { anda, zanco: a.vuelta, saluda: max(saluda, hola), brazo: saluda > 0.001 ? -1 : con0, manos, gira: !recien && !parada ? 0.5 * paso(0.3, 0.33, k % 0.5) * (1 - paso(0.4, 0.43, k % 0.5)) * (1 - cerca) : 0 });
    cruza(d < 15 && !parada);
    if (suyos[0].obj.visible) suyos.forEach((s, i) => {
      // Se van volteando hacia la amarilla al pasar, cada uno a su tiempo.
      const vuelta = 1 - paso(8 - i * 0.4, 12.5 - i * 0.4, d);
      s.obj.rotation.y = mezcla(s.ry, 1.15, vuelta);
      s.anima(t + i * 0.4, { saluda: 1 - paso(6.6 - i * 0.5, 8.6 - i * 0.5, d), brazo: i === 1 ? 1 : -1 });
    });
  }

  const cabi = {
    pose,
    get fase() { return fase; },
    /** Si hay que seguir andando aunque ya no toque: alguien va dentro. */
    get dentro() { return fase === 'va'; },
    get quien() { return D.quien; },
    /** Si la tele la puede acompañar: nadie se subió. (815) */
    get sola() { return fase === 'no' || porFuera > 0; },
    /** El foco del techo, si ya se está dentro: lo pone en `l` (dónde y hasta dónde alumbra). */
    luz(l) {
      const va = ahora - t0;
      if (fase !== 'va' || va < 1.2) return false;
      v.set(0, CABINA.y2 - 0.3, FOCO).applyEuler(mia.rotation).add(mia.position);
      l.set(v.x, v.y, v.z, 0.01 + 3.6 * paso(1.2, 2.6, va));
      return true;
    },
    /** Para las pruebas: la cámara y el vecino, en las medidas de la cabina. */
    get va() { return { ...D.viaje, camara: mia.worldToLocal(v.copy(pose.p)).toArray(), vecino: con && mia.worldToLocal(con.huesos[7].getWorldPosition(w)).toArray(), manos: con ? [11, 12].map((i) => { mia.worldToLocal(con.huesos[i].getWorldPosition(w)); return [w.x, w.y - CABINA.y0, w.z]; }) : [], roja: roja.position.distanceTo(mia.position), mira: [mira.y, mira.p], gira: a.ry }; },
    empieza(t, fuera, dura = 3) {
      arma();
      if (fase === 'no') cambia(true);
      fase = 'va'; porFuera = 0; ponlo(DEL_VALLE);
      t0 = ahora = t;
      Object.assign(mira, { y: 0.77, p: -0.08, vy: 0, vp: 0 });
      Object.assign(a, { cerca: 0, vc: 0, ry: 0.72, vel: 0, asido: 0 });
      const tarda = fuera ? escoge(fuera, dura, true) : dura;
      coloca(0);
      return tarda;
    },
    /** (815) La cámara de la tele va a su lado, por el lado de afuera del cable, donde ni las torres ni la otra cabina se le cruzan. Quien viaja se asoma hacia ella (`q`: dónde va parado y a dónde mira), y se mueve y saluda igual que cuando alguien se sube con él. Se pide en cada
     * cuadro; si deja de pedirse, vuelve a ser una estatua cuando ya nadie está cerca. */
    acompana(t, q) { if (fase === 'no') { cabi.empieza(t); porFuera = t; ponlo(q); a.ry = q[2]; } else if (porFuera) { fase = 'va'; porFuera = t; } },
    /** Se baja: la cabina sigue hueca hasta que la cámara salió por la ventana y va lejos. */
    acaba(fuera, dura = 3) {
      if (fase !== 'va') return dura;
      fase = 'seVa';
      const tarda = fuera ? escoge(fuera, dura, false) : dura;
      fin = ahora + tarda + 2;
      coloca(0);
      return tarda;
    },
    /** @param {{ alto: number, raton: T.Vector2, deUna: boolean }} de `alto`, ancho entre alto de la pantalla */
    mueve(t, dt, { alto, raton, deUna }) {
      ahora = t;
      alta = alto < 1;
      if (fase === 'no') return;
      if (porFuera && fase === 'va' && t - porFuera > 0.5) { fase = 'seVa'; fin = t + 3; }
      if (fase === 'seVa' && t > fin) { fase = 'no'; porFuera = 0; cambia(false); return; }
      if (deUna && t - t0 < 7) t0 = t - 20; // sin movimiento no hay saludo: se llega y ya se está mirando
      const [y, p, cerca] = toca(t), corre = dt > 0 && dt < 0.2 && !deUna;
      if (corre) {
        const paso1 = tope((cerca - a.cerca) * 1.2, -0.42, 0.42);
      a.vc += tope(paso1 - a.vc, -dt * 0.5, dt * 0.5);
      a.cerca += a.vc * dt;
        // La cabeza gira como si pesara: nunca a más de medio giro lento por segundo.
        for (const [k, vk, meta] of [['y', 'vy', y], ['p', 'vp', p]]) {
          const quiere = tope((meta - mira[k]) * 1.1, -0.42, 0.42);
          mira[vk] += tope(quiere - mira[vk], -dt * 0.55, dt * 0.55);
          mira[k] += mira[vk] * dt;
        }
      } else { a.cerca = cerca; a.vc = 0; mira.y = y; mira.p = p; mira.vy = mira.vp = 0; }
      pose.fov = alto < 1 ? mezcla(82, 62, paso(0, 1, a.cerca)) : alto < 1.5 ? 56 : 50;
      mueveOsos(t, dt);
      coloca(deUna ? 0 : 1, raton);
    },
  };
  function coloca(m, raton) {
    const s = mia.position, g = mia.rotation.y;
    // La cámara va con la cabina, pero no se ladea con ella: el horizonte quieto es lo que no marea.
    pose.p.set(en(0), CABINA.y0 + en(1), en(2)).applyEuler(mia.rotation).add(s);
    // Con el ratón se puede mirar alrededor.
    const y = mira.y - (raton ? raton.x * 0.55 * m : 0), p = mira.p + (raton ? raton.y * 0.2 * m : 0);
    v.set(-cos(y), tan(p), -sin(y)).applyAxisAngle(gira, g);
    pose.o.copy(pose.p).addScaledVector(v, 14);
    pose.boca.copy(boca).applyAxisAngle(gira, g);
  }
  return cabi;
}
