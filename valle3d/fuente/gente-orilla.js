// (521) Quién más hay en la orilla. Cuando una compra pasa por una parada, los tres de la cumbre bajan a saludar, una vez, sea una parada o sean tres. Y la
// noche del día en que se llegó (512) se acampa ahí mismo, junto al lugar: a las seis y media se arma la carpa y se enciende un fueguito, a las diez los
// tres vuelven a la cumbre y «Tú» duerme, y al amanecer se recoge. Va también quien sube con «Tú» (companero.js).
import * as T from 'three';
import { halos } from './camino.js';
import { companero } from './companero.js';
import { fuego } from './enseres-ano.js';
import { arma } from './enseres.js';
import { TOMA } from './gestos.js';
import { CAMPO } from './orilla-campo.js';
import { oso } from './osos.js';
import { carpa } from './parada.js';
import { arranca, mezcla, Modelo, paso, rampa } from './util.js';
import { sombras } from './vida.js';

const { abs, atan2, cos, hypot, max, min, PI, sign, sin } = Math;
/** Los tres, lo que miden junto a «Tú» y su abrigo de Navidad. */
const TRES = [['guia', 2.9, 'gorro'], ['camisita', 2.35, 'bufanda'], ['chiquitin', 1.95, 'bufanda']];
/** Dónde se para cada uno para saludar y dónde se queda de noche: metros a un lado de «Tú» y delante del sendero, y hacia dónde mira. Nadie tapa a nadie, y van
 * en el orden en que llegan (`FILA`): así nadie tiene que pasar por encima de otro. De noche, los que se quedan a la derecha de «Tú»
 * pasan entre él y el fuego (`CARRIL`, a cuánto del sendero) y ya después van a su sitio: `cola`, en cuántos metros. */
const SALUDAN = [[-5.45, 0.1, 0.42], [-1.75, 1.4, 0.2], [-3.45, 0.2, 0.34]], FILA = [2, 0, 1];
const SE_SIENTAN = [[-2.4, 0.1, 0.42], [2.45, 0.1, -0.5, 2.2], [1.1, 3.6, -0.85, 1.05]], CARRIL = 1.8;
/** Por dónde va «Tú» a la carpa: metros a un lado de donde estaba y delante del sendero. Rodea el fuego, llega a la puerta y entra. Y cuánto espera a que salgan los demás, y cuánto anda. */
const A_LA_CARPA = [[0, 0], [-1.45, 0.3], [-2.4, 1.7], [-2.6, 3.7], [-3.3, 5.5], [-4.35, 5.95], [-4.9, 5.0], [-4.9, 3.5]], AGUARDA = 2.3, ANDA = 3.6;
/** Lo que mide aquí quien sube con «Tú», junto a lo que mide en la montaña, y la talla de la carpa. */
const TALLA = 3.3 / 7.6, LONA = 0.9;

/** Un fueguito de camino: sus piedras, sus leños y la olla del chocolate a un lado. */
function fogon() {
  const m = new Modelo(), G = new T.Group();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; m.esfera(0.16 + 0.04 * (i % 3), ['#8b8f98', '#a3a6ad', '#777c87'][i % 3], { x: sin(a) * 0.62, y: 0.09, z: cos(a) * 0.55, sy: 0.75, n: 9 }); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; m.tubo([[sin(a) * 0.42, 0.08, cos(a) * 0.38], [sin(a) * 0.04, 0.58, cos(a) * 0.04]], 0.075, i % 2 ? '#6b4022' : '#7f5130', { n: 7, tramos: 2 }); }
  for (let i = 0; i < 8; i++) m.esfera(0.085, i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(i * 2.4) * 0.21, y: 0.1, z: cos(i * 2.4) * 0.2, n: 7 });
  m.en({ x: -0.98, y: 0.02, z: 0.42, s: 0.72 }, () => m.torno([[0, 0.05], [0.3, 0.05], [0.4, 0.2], [0.38, 0.5], [0.42, 0.54], [0.36, 0.56], [0.33, 0.44], [0, 0.42]], '#4c5a68', { n: 18 }).torno([[0, 0.45], [0.34, 0.45]], '#6b3a22', { n: 18 }).tubo([[-0.38, 0.5, 0], [0, 0.82, 0], [0.38, 0.5, 0]], 0.03, '#2c3743', { n: 5, tramos: 10 }));
  G.add(arma(m, null, null, false), fuego(0, 0.1, 0, 0.84), halos([[0, 0.85, 0.3, 2.3]], '#ff8a3a', 0.65));
  return G;
}
/** Las zetas de quien duerme: tres letras que suben, crecen y se van. */
function zetas() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.font = '700 52px Fraunces, Georgia, serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 7; x.strokeStyle = '#2b3350'; x.strokeText('z', 32, 30);
  x.fillStyle = '#fff3d8'; x.fillText('z', 32, 30);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const G = new T.Group(), l = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = 28; G.add(s); return s; });
  return Object.assign(G, {
    mueve(t) {
      l.forEach((s, i) => {
        const u = (((t / 5.4 + i / 3) % 1) + 1) % 1;
        s.position.set(0.5 + 1.1 * u + 0.17 * sin(t * 1.3 + i * 2), 3.1 + 2.3 * u, 0.6);
        s.scale.setScalar(0.42 + 0.85 * u);
        s.material.opacity = paso(0, 0.15, u) * (1 - paso(0.65, 1, u));
      });
    },
  });
}

/**
 * @param {any} ori la orilla (orilla.js) @param {{ todos: any[] }} osos los de la montaña (vida.js): mientras los tres están aquí, allá no se ven
 * @param {(o: T.Object3D) => void} alCambiar algo que da sombra apareció o se fue
 */
export function gente(ori, osos, alCambiar) {
  const G = new T.Group(), S = sombras(3), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0);
  G.add(S);
  ori.grupo.add(G);
  const arriba = TRES.map(([q]) => osos.todos.find((s) => s.quien === q));
  let tres = null, nav = false, compa = null, quien = '', campo = null, z = null;
  /** Lo que pasa ahora: '', 'saluda', 'visita' o 'duerme'; el metro donde se acampa y junto al que están; cuánto ha crecido la carpa y cuánto entró «Tú»; desde cuándo saluda. */
  let hace = '', en = 0, junto = 0, crece = 0, entra = 0, toque = -99, saluda = false, estaba = false, giro = 0, entraba = false;
  /** «Tú», cuando deja su metro para ir a la carpa o vuelve: { de, a, t, dura }. */
  let va = null;

  /** A qué altura pisan: en el sendero, sus tablas o su piedra; fuera, la hierba. Del uno a la otra se baja caminando. */
  const suela = (x, y) => { const d = abs(y - ori.senda(x)); return d < 0.75 ? ori.piso(x) + 0.07 : mezcla(ori.piso(x) + 0.07, ori.suelo(x, y) + 0.02, paso(0.75, 1.6, d)); };
  function haceTres(conAbrigo) {
    if (tres && nav === conAbrigo) return;
    for (const b of tres ?? []) { b.s.obj.removeFromParent(); b.s.obj.traverse((o) => { o.skeleton?.dispose(); }); }
    nav = conAbrigo;
    tres = TRES.map(([q, alto, prenda], i) => {
      const s = oso(q, { alto, fase: i * 1.7, con: nav ? [prenda] : null });
      // Cada pieza y cada sombra se dibuja en todos los cuadros, y este es el que más lleva: ellos dejan solo la suya, redonda, en el suelo.
      s.obj.traverse((o) => { o.layers.set(1); o.castShadow = false; });
      s.obj.visible = false;
      G.add(s.obj);
      return { q, s, alto, x: 0, z: 0, ry: 0, esta: false, zanco: 0, anda: 0, sube: 0, calor: 0, desde: -99, v: null };
    });
  }
  /** Manda a uno a un sitio: en `dura` segundos, después de esperar `espera`; sin `dura`, ya está ahí. */
  function manda(b, [x, zz, ry, cola], dura = 0, espera = 0, seVa = false) {
    if (!dura) { Object.assign(b, { x, z: zz, ry, cola, eje: junto, esta: !seVa, anda: 0, sube: 0, v: null, desde: -99 }); return; }
    // Quien va a un sitio del otro lado de «Tú», o vuelve de ahí, pasa por el carril.
    b.v = { x0: b.x, z0: b.z, r0: b.ry, x, z: zz, ry, t: 0, dura, espera, seVa, sale: b.cola ? 2.5 : 0, cola: cola ?? 0, eje0: b.eje, eje: junto };
    b.cola = cola;
    b.eje = junto;
    if (b.anda < 0.01) b.zanco = 0; // el primer brinquito, desde el suelo
  }
  const sitiosDe = (l, base) => l.map(([dx, dz, ry, cola]) => [base + dx, ori.senda(base + dx) + dz, ry, cola]);
  /** Vienen corriendo desde `x0`, por el sendero, y llegan uno tras otro en `dura` segundos. */
  function vienen(l, x0, dura, seCorren) {
    tres.forEach((b, i) => {
      const luego = b.esta && !seCorren ? FILA[i] * 0.4 : 0; // si ya estaban ahí, uno tras otro; si «Tú» también camina, todos con él
      if (!b.esta) { const x = x0 - FILA[i] * 1.9; Object.assign(b, { x, z: ori.senda(x), cola: undefined, esta: true, desde: -99 }); }
      manda(b, l[i], dura + FILA[i] * 0.28, luego);
    });
  }
  /** Cuánto se aparta del sendero quien pasa entre «Tú» y el fuego: sale de su sitio al carril y, en cuanto los deja atrás, vuelve al sendero; al venir, al revés.
   * (649) El carril es solo ese tramo: si no, cruzaban el arroyo del molino por el agua y no por el puente. Y todo sale de lo que ha andado, sin quiebres. */
  const junta = (eje, x) => (eje === undefined ? 0 : 1 - paso(1.8, 5.4, eje - x));
  const porElCarril = (v, x, u, f0, f1, va, queda) => {
    const todo = abs(v.x - v.x0) / 2, l = CARRIL * (1 - (1 - junta(v.sale ? v.eje0 : undefined, x)) * (1 - junta(v.cola ? v.eje : undefined, x)));
    return mezcla(f1, mezcla(f0, l, 1 - (1 - paso(0, min(todo, v.sale || 2), va)) * (1 - paso(0, 0.3, u))), paso(0, min(0.8 * todo, v.cola || 4), queda));
  };
  function mueveA(b, t, dt) {
    const o = b.s.obj;
    if (b.v && (b.v.espera -= dt) <= 0) {
      const v = b.v, x0 = b.x, z0 = b.z;
      v.t = min(1, v.t + dt / v.dura);
      const u = v.t, e = arranca(u, 0.2, 0.24);
      b.x = mezcla(v.x0, v.x, e);
      // Por el sendero, y al final a su sitio. Quien sale de delante o llega ahí rodea a los demás: deja el sendero antes y vuelve a él después de pasarlos.
      const f0 = v.z0 - ori.senda(v.x0), f1 = v.z - ori.senda(v.x), va = abs(b.x - v.x0), queda = abs(v.x - b.x), rodea = (f, m) => (f > 1 ? paso(1.8, 8.5, m) : paso(0, 2.4, m));
      b.z = ori.senda(b.x) + (v.sale || v.cola ? porElCarril(v, b.x, u, f0, f1, va, queda) : (f0 > 1 && f1 > 1) || abs(v.x - v.x0) < 6 ? mezcla(f0, f1, paso(0, 0.8, u)) : f0 * (1 - rodea(f0, va)) + f1 * (1 - rodea(f1, queda)));
      const dx = b.x - x0, d = abs(dx) + abs(b.z - z0);
      b.zanco += min(d / (1.25 * b.alto), dt * 2.3);
      b.anda = brio(u, v.dura);
      // Con las patitas tan cortas, el sendero se hace a brinquitos: uno por zancada, más altos cuanto más corren y casi sin alzarse al pasar junto a «Tú».
      b.sube = 0.075 * b.alto * b.anda * paso(1.2, 2.8, hypot(b.x - ori.tu.x, b.z - ori.senda(ori.tu.x))) * sin(PI * min(1, (b.zanco % 1) / 0.76)) ** 2;
      // Sale volteándose en los primeros pasos y llega volteándose hacia quien lo mira.
      b.ry = mezcla(mezcla(v.r0, atan2(sign(v.x - v.x0), 0.25), paso(0, min(0.3, 0.6 / v.dura), u)), v.ry, paso(0.8, 1, u));
      // (645) Si llega a medio brinco, primero cae: el motor lo termina (gestos.js) y después celebra.
      if (u === 1) { b.v = null; b.anda = b.sube = 0; b.desde = t + 0.6 * (1 - (b.zanco % 1)); if (v.seVa) b.esta = false; }
    }
    o.visible = b.esta;
    if (!b.esta) return;
    o.position.set(b.x, rampa((x) => suela(x, b.z), b.x, b.anda) + b.sube, b.z);
    o.rotation.y = b.ry;
  }
  function pose(b, i, t, dt) {
    // Las patitas al fuego: se acercan y se quitan en un momento, también al echar a andar.
    b.calor = acerca(b.calor, Number(hace === 'visita' && b.anda < 0.5), dt, 0.5);
    const manos = b.calor > 0 ? [0, 1].map(() => ({ capas: [[TOMA.calienta, paso(0, 1, b.calor)]] })) : undefined;
    if (b.anda > 0.01) return { anda: 0.45 * b.anda, zanco: b.zanco, manos, brinca: b.zanco % 1 };
    const w = t - b.desde;
    if (w < 0 && w > -1) return { manos };
    if (hace === 'visita') {
      const c = (((t + i * 4.7) % 14) + 14) % 14, hola = paso(0, 0.4, c) * (1 - paso(2.4, 3, c));
      return i === 2 && hola > 0.01 ? { manos, saluda: hola, brazo: 1 } : { manos, gira: 0.12 * sin(t * 0.4 + i), mece: 0.22 * sin(t * 1.1 + i), baja: 0.15 };
    }
    // Al llegar brinca con los brazos arriba; después saluda de cuando en cuando.
    if (w >= 0 && w < 3) return { manos, saluda: paso(0, 0.25, w) * (1 - paso(2.5, 3, w)), brazo: 0, brinca: w < 1.8 ? (w % 0.6) / 0.6 : 0, mece: 0.5 * sin(t * 6) };
    const c = (((t + i * 3.1) % 11) + 11) % 11;
    return { manos, saluda: paso(0, 0.35, c) * (1 - paso(1.8, 2.3, c)), brazo: i === 2 ? 1 : -1 };
  }

  // ── La carpa y el fuego ──
  function armaCampo() {
    if (campo) return;
    const eje = carpa({ x: 0, y: 0, z: 0, firme: 1 }, LONA, true), f = fogon();
    z = zetas();
    campo = { eje, f };
    G.add(eje, f, z);
    for (const o of [f, z]) o.traverse((h) => h.layers.set(1));
    eje.traverse((h) => h.layers.set(1));
    eje.children[0].castShadow = false; // le basta con la de la lona
  }
  /** Por dónde entra «Tú» a la carpa, y lo que mide ese camino. @type {T.CatmullRomCurve3 | null} */
  let senda = null;
  function plantaCampo(x) {
    armaCampo();
    en = x;
    senda = new T.CatmullRomCurve3(A_LA_CARPA.map(([dx, dz]) => new T.Vector3(x + dx, 0, ori.senda(x) + dz)), false, 'centripetal');
    const [cx, cz] = [x + CAMPO.carpa[0], CAMPO.carpa[1]], [fx, fz] = [x + CAMPO.fuego[0], CAMPO.fuego[1]];
    campo.eje.position.set(cx, max(ori.suelo(cx - 1.5, cz), ori.suelo(cx + 1.5, cz), ori.suelo(cx, cz + 1.4)) - 0.04, cz);
    campo.f.position.set(fx, ori.suelo(fx, fz) - 0.02, fz);
    z.position.copy(campo.eje.position);
  }

  /** Cuánto se mueven brazos y pies al caminar: medio segundo para soltarse y otro medio para parar. */
  const brio = (u, dura) => { const k = min(0.4, 0.45 / dura); return paso(0, k, u) * (1 - paso(1 - k, 1, u)); };
  const P = new T.Vector3(), D = new T.Vector3();
  /** De noche, «Tú» se va a dormir: espera a que salgan los demás, rodea el fuego y entra por la puerta, agachándose; al amanecer sale por donde entró. `u`, de 0 (en su sitio) a 1 (dentro). */
  function vaALaCarpa(u, despierta) {
    const yo = ori.tu, { obj, alto } = yo.oso, k = min(1, max(0, (u * (AGUARDA + ANDA) - AGUARDA) / ANDA)), e = arranca(k, 0.12, 0.1), anda = brio(k, ANDA), lado = despierta ? -1 : 1;
    senda.getPointAt(e, P);
    senda.getTangentAt(e, D).multiplyScalar(lado);
    obj.position.set(P.x, suela(P.x, P.z) + 0.02, P.z);
    const va = atan2(D.x, D.z);
    obj.rotation.y = mezcla(0.55, va > 2.6 ? va - 2 * PI * (lado > 0 ? 1 : 0) : va, anda);
    obj.scale.setScalar((alto / 100) * mezcla(1, 0.42, paso(0.84, 1, e)));
    obj.visible = e < 0.995;
    yo.sombra.setMatrixAt(0, M.makeScale(alto * 0.8, 1, alto * 0.62).setPosition(P.x, obj.position.y + 0.05, P.z));
    yo.sombra.instanceMatrix.needsUpdate = true;
    yo.sombra.visible = obj.visible;
    return { anda, zanco: (e * senda.getLength()) / 1.9 };
  }
  const acerca = (v, meta, dt, tarda) => v + sign(meta - v) * min(dt / tarda, abs(meta - v));
  /** Dónde se pone «Tú» según lo que pasa: en su metro o, de noche, junto a la carpa. */
  const base = () => (hace === 'visita' || hace === 'duerme' ? en : ori.tu.en);
  /** Nada de esto se refleja en el lago, como lo demás de la orilla. */
  const alFrente = () => { for (const g of [compa?.grupo, ori.tu.oso?.obj]) g?.traverse((o) => { o.layers.set(1); if (g === compa?.grupo) o.castShadow = false; }); };
  /** Pasa a otra cosa. `ve`: quien mira está ahí, así que se ve ir y venir; `borde`: por dónde entran y salen. */
  function pasaA(que, x, t, ve, borde = 0, camina = null) {
    const antes = hace, acampado = (q) => q === 'visita' || q === 'duerme', de = va ? ori.tu.x : base();
    hace = que;
    if (acampado(que) && !(acampado(antes) && en === x)) plantaCampo(x);
    // El letrero se arrima a la carpa si ya duerme; si se le ve irse a dormir, se queda donde estaba y no le tapa.
    ori.acampa(que === 'visita' || (que === 'duerme' && ve) ? [x, 6] : que === 'duerme' ? [x, 2.6] : null);
    if (que) haceTres(nav);
    const a = junto = camina ?? base();
    va = ve && camina === null && abs(a - de) > 0.3 ? { de, a, t: 0, dura: min(5, 0.9 + abs(a - de) / 4.4) } : null;
    if (!tres) return;
    const luego = va?.dura ?? 0;
    if (que === 'visita' || que === 'saluda') {
      const l = sitiosDe(que === 'visita' ? SE_SIENTAN : ori.saludan(a) ?? SALUDAN, a);
      if (ve) vienen(l, borde, max(1.8, luego, abs(a - borde) / 6), a < de - 1); else tres.forEach((b, i) => manda(b, l[i]));
    } else if (ve && tres.some((b) => b.esta)) [...tres].sort((b, c) => b.x - c.x).forEach((b, i) => { // se van en fila, primero el que está más cerca de la salida
      const x = borde - 2 - (2 - i) * 1.9;
      if (b.esta) manda(b, [x, ori.senda(x), -PI / 2], max(2, abs(b.x - x) / 5), i * 0.45, true);
    });
    else for (const b of tres) manda(b, [0, 0, 0], 0, 0, true);
    if (que === 'saluda' && !ve) toque = t - 1.1;
  }

  return {
    grupo: G,
    /** Quién sube con «Tú»: 'perro', 'gato', 'buho' o nadie. */
    ponCompanero(q) { quien = q || ''; compa?.pon(quien); alFrente(); },
    abriga(si) { if (tres) haceTres(Boolean(si)); else nav = Boolean(si); },
    /** Los tiene listos antes de que hagan falta. Devuelve lo que se acaba de armar. */
    prepara(acampa) { haceTres(nav); if (acampa) armaCampo(); return G; },
    /** Pasó una parada: vienen a saludar. */
    saludan() { saluda = true; },
    /** «Tú» acaba de llegar: brinca y saluda. */
    llego(t) { toque = t; },
    /** Lo que pasa, a qué metro mirar y si los tres están aquí. */
    get hace() { return hace; }, get base() { return base(); }, get dentro() { return entra > 0.99; }, get abajo() { return Boolean(tres?.some((b) => b.esta)); },
    /** La carpa: su metro, su `z` y su talla, o nulo si no está armada. */
    get carpa() { return campo && crece > 0.5 ? { x: campo.eje.position.x, z: campo.eje.position.z, s: LONA } : null; },
    /** Los tres, si están: { quien, x, z, alto }. Lo usan las pruebas y las cajas. */
    get tres() { return (tres ?? []).filter((b) => b.esta).map(({ q, x, z: zz, alto, anda }) => ({ quien: q, x, z: zz, alto, anda })); },
    /** Los osos mismos, para medir cómo se mueven (movimiento.mjs). */
    get osos() { return (tres ?? []).filter((b) => b.esta).map((b) => b.s); },
    /**
     * `acampa`: 'visita', 'duerme' o vacío; `x`, el metro donde se acampa; `ve`, si la orilla está en pantalla, y `lejos`, si ya se dejó atrás la montaña; `borde`, por dónde se
     * entra al cuadro; `h`, la hora; `camina`, hasta qué metro anda «Tú» con una compra, o nulo. Devuelve los segundos que tarda «Tú» en ir a su nuevo sitio, o -1 si nada cambió.
     * @param {number} t @param {number} dt @param {{ acampa: string, x: number, ve: boolean, lejos: boolean, borde: number, h: number, camina: number | null, deUna: boolean }} op
     */
    mueve(t, dt, { acampa, x, ve, lejos, borde, h, camina, deUna }) {
      if (!ve) {
        if (estaba) { estaba = saluda = false; toque = -99; pasaA('', 0, t, false); crece = entra = 0; va = null; for (const o of arriba) o.obj.visible = true; }
        return -1;
      }
      const recien = !estaba || deUna;
      estaba = true;
      // Primero se saluda; después, si es la noche de acampar, se van todos a la carpa.
      const espera = !recien && t - toque < (saluda ? 7 : 3), quiere = camina !== null ? (saluda ? 'saluda' : hace) : saluda && (!acampa || recien || espera) ? 'saluda' : espera && hace !== acampa ? hace : acampa;
      let cambia = -1;
      if (quiere !== hace || (acampa && quiere === acampa && abs(en - x) > 0.01) || (hace === 'saluda' && camina === null && abs(junto - ori.tu.en) > 0.3)) {
        pasaA(quiere, x, t, !recien, borde, camina);
        if (quiere !== 'saluda' && camina === null) saluda = false;
        cambia = va?.dura ?? 0;
      }
      const acampado = hace === 'visita' || hace === 'duerme', c0 = crece;
      if (campo) {
        crece = recien ? Number(acampado) : acerca(crece, Number(acampado), dt, 0.9);
        entra = recien ? Number(hace === 'duerme') : acerca(entra, Number(hace === 'duerme' && !va), dt, AGUARDA + ANDA);
        campo.eje.visible = crece > 0;
        campo.eje.scale.setScalar(max(0.001, crece === 1 ? 1 : paso(0, 1, crece) + 0.12 * sin(PI * crece)));
        const f = campo.f, k = recien ? Number(hace === 'visita') : acerca(f.scale.x > 0.01 ? f.scale.x : 0, Number(hace === 'visita'), dt, 0.9);
        f.scale.setScalar(max(0.001, k));
        f.visible = k > 0;
        z.visible = entra > 0.99;
        if (z.visible) z.mueve(t);
        if ((c0 === 1) !== (crece === 1)) alCambiar(G);
      }
      // «Tú»: de su metro a la carpa y de vuelta.
      const { oso: yo } = ori.tu;
      if (va && (ori.ocupado || (entra > 0 && hace !== 'duerme'))) { /* primero sale de la carpa, o vuelve de lo que hacía */ } else if (va) {
        va.t = min(1, va.t + dt / va.dura);
        const u = va.t, e = arranca(u, 0.14, 0.2);
        ori.ponTu(mezcla(va.de, va.a, e), brio(u, va.dura), sign(va.a - va.de));
        if (u === 1) va = null;
      } else if (camina === null && (cambia >= 0 || abs(ori.tu.x - base()) > 0.01)) ori.ponTu(base());
      if (yo) {
        const anda = entra > 0 ? vaALaCarpa(entra, hace !== 'duerme') : null;
        if (!anda && entraba) { yo.obj.visible = ori.tu.sombra.visible = true; yo.obj.scale.setScalar(yo.alto / 100); ori.ponTu(ori.tu.x); }
        entraba = Boolean(anda);
        const w = t - toque, alza = w >= 0 && w < 2.8 ? paso(0, 0.3, w) * (1 - paso(2.2, 2.8, w)) : 0;
        giro = alza;
        ori.tu.pose = alza || anda ? () => ({ ...anda, saluda: alza, brazo: -1, brinca: w < 1.2 ? (w % 0.6) / 0.6 : 0 }) : null;
        const luz = !acampado || crece < 0.5 ? null : hace === 'visita' ? [campo.f.position.x, campo.f.position.y + 1.5, campo.f.position.z + 1.4, 8.5] : [campo.eje.position.x + 0.5, campo.eje.position.y + 1.4, campo.eje.position.z + 2.2, 6.5];
        if (String(luz) !== String(ori.tu.luz)) { ori.tu.luz = luz; ori.alumbra(); }
      }
      if (tres) tres.forEach((b, i) => {
        mueveA(b, t, dt);
        if (b.esta) b.s.anima(t, pose(b, i, t, recien ? 9 : dt));
        S.setMatrixAt(i, b.esta ? M.makeScale(b.alto * 0.8, 1, b.alto * 0.62).setPosition(b.x, b.s.obj.position.y - b.sube + 0.05, b.z) : NADA);
      });
      S.visible = Boolean(tres?.some((b) => b.esta));
      S.instanceMatrix.needsUpdate = true;
      arriba.forEach((o, i) => { o.obj.visible = !(lejos && tres?.[i].esta); });
      // Quien sube con «Tú»: al saludar y al acampar deja el sendero a los demás.
      if (quien && yo && !compa) {
        compa = companero(yo, { k: TALLA, senda: (s) => ({ p: new T.Vector3(s, ori.piso(s) - 0.14, ori.senda(s)), t: new T.Vector3(1, 0, (ori.senda(s + 0.3) - ori.senda(s - 0.3)) / 0.6).normalize() }) });
        compa.pon(quien);
        G.add(compa.grupo);
        alFrente();
      }
      if (compa) {
        const p = hace === 'saluda' ? [ori.tu.x + 1.5, ori.senda(ori.tu.x + 1.5) + 1.2] : acampado && crece > 0.5 ? [en + CAMPO.carpa[0] + (entra > 0 ? -1.35 : 1.9), CAMPO.carpa[1] + 2.6] : null; // cuando «Tú» se va a dormir, se adelanta y le deja la puerta libre
        compa.mueve(t, dt, { s: ori.tu.x, h, sitio: p && { x: p[0], y: ori.suelo(...p), z: p[1] }, dentro: entra > 0.99 || Boolean(ori.tu.libre), saluda: max(giro, ori.tu.hace?.agacha ?? ori.tu.hace?.saluda ?? 0), deUna: recien });
      }
      return cambia;
    },
    destruye() { z?.traverse((/** @type {any} */ s) => { s.material?.map?.dispose(); s.material?.dispose(); }); for (const b of tres ?? []) b.s.obj.traverse((o) => o.skeleton?.dispose()); },
  };
}
