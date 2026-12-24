// (521) Quién más hay en la orilla. Cuando una compra pasa por una parada, los tres de la cumbre bajan a saludar, una vez, sea una parada o sean tres. Y la
// noche del día en que se llegó (512) se acampa ahí mismo, junto al lugar: a las seis y media se arma la carpa y se enciende un fueguito, a las diez los
// tres vuelven a la cumbre y «Tú» duerme, y al amanecer se recoge. Va también quien sube con «Tú» (companero.js).
import * as T from 'three';
import { halos } from './camino.js';
import { companero } from './companero.js';
import { fuego } from './enseres-ano.js';
import { arma } from './enseres.js';
import { TOMA } from './gestos.js';
import { CAMPO } from './lago.js';
import { oso } from './osos.js';
import { carpa } from './parada.js';
import { mezcla, Modelo, paso } from './util.js';
import { sombras } from './vida.js';

const { abs, atan2, cos, max, min, PI, sign, sin } = Math;
/** Los tres, lo que miden junto a «Tú» y su abrigo de Navidad. */
const TRES = [['guia', 2.9, 'gorro'], ['camisita', 2.35, 'bufanda'], ['chiquitin', 1.95, 'bufanda']];
/** Dónde se para cada uno para saludar y dónde se sienta de noche: metros a un lado de «Tú» y delante del sendero, y hacia dónde mira. Nadie tapa a nadie. */
const SALUDAN = [[-2.65, 0.1, 0.3], [-4.95, 0.3, 0.42], [2, 0.9, -0.3]];
const SE_SIENTAN = [[-2.4, 0.1, 0.42], [2.45, 0.1, -0.5], [1, 3.5, -0.85]];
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
  let hace = '', en = 0, junto = 0, crece = 0, entra = 0, toque = -99, saluda = false, estaba = false, giro = 0;
  /** «Tú», cuando deja su metro para ir a la carpa o vuelve: { de, a, t, dura }. */
  let va = null;

  const suela = (x, y) => (abs(y - ori.senda(x)) < 1.05 ? ori.piso(x) + 0.07 : ori.suelo(x, y) + 0.02);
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
      return { q, s, alto, x: 0, z: 0, ry: 0, esta: false, zanco: 0, anda: 0, desde: -99, v: null };
    });
  }
  /** Manda a uno a un sitio: en `dura` segundos, después de esperar `espera`; sin `dura`, ya está ahí. */
  function manda(b, [x, zz, ry], dura = 0, espera = 0, seVa = false) {
    if (!dura) { Object.assign(b, { x, z: zz, ry, esta: !seVa, anda: 0, v: null, desde: -99 }); return; }
    b.v = { x0: b.x, z0: b.z, x, z: zz, ry, t: 0, dura, espera, seVa };
  }
  const sitiosDe = (l, base) => l.map(([dx, dz, ry]) => [base + dx, ori.senda(base + dx) + dz, ry]);
  /** Vienen corriendo desde `x0`, por el sendero, y llegan uno tras otro en `dura` segundos. */
  function vienen(l, x0, dura) {
    tres.forEach((b, i) => {
      if (!b.esta) { const x = x0 - i * 1.5; Object.assign(b, { x, z: ori.senda(x), esta: true, desde: -99 }); }
      manda(b, l[i], dura + i * 0.28);
    });
  }
  function mueveA(b, t, dt) {
    const o = b.s.obj;
    if (b.v && (b.v.espera -= dt) <= 0) {
      const v = b.v, x0 = b.x, z0 = b.z;
      v.t = min(1, v.t + dt / v.dura);
      const u = v.t, e = u < 0.1 ? (u * u) / 0.17 : u > 0.75 ? 1 - ((1 - u) ** 2) / 0.425 : (u - 0.05) / 0.85;
      b.x = mezcla(v.x0, v.x, e);
      // Por el sendero, y al final a su sitio.
      b.z = mezcla(mezcla(v.z0, ori.senda(b.x), paso(0, 0.12, u)), v.z, paso(0.72, 1, u));
      const dx = b.x - x0, d = abs(dx) + abs(b.z - z0);
      b.zanco += min(d / (0.55 * b.alto), dt * 3.4);
      b.anda = paso(0, 0.06, u) * (1 - paso(0.9, 1, u));
      b.ry = mezcla(atan2(sign(v.x - v.x0), 0.25), v.ry, paso(0.82, 1, u));
      if (u === 1) { b.v = null; b.anda = 0; b.desde = t; if (v.seVa) b.esta = false; }
    }
    o.visible = b.esta;
    if (!b.esta) return;
    o.position.set(b.x, suela(b.x, b.z), b.z);
    o.rotation.y = b.ry;
  }
  const calienta = [{ capas: [[TOMA.calienta, 1]] }, { capas: [[TOMA.calienta, 1]] }];
  function pose(b, i, t) {
    if (b.anda > 0.01) return { anda: b.anda, zanco: b.zanco };
    const w = t - b.desde;
    if (hace === 'visita') {
      const c = (((t + i * 4.7) % 14) + 14) % 14, hola = paso(0, 0.4, c) * (1 - paso(2.4, 3, c));
      return i === 2 && hola > 0.01 ? { saluda: hola, brazo: 1 } : { manos: calienta, gira: 0.12 * sin(t * 0.4 + i), mece: 0.22 * sin(t * 1.1 + i), baja: 0.15 };
    }
    // Al llegar brinca con los brazos arriba; después saluda de cuando en cuando.
    if (w >= 0 && w < 3) return { saluda: paso(0, 0.25, w) * (1 - paso(2.5, 3, w)), brazo: 0, brinca: w < 1.8 ? (w % 0.6) / 0.6 : 0, mece: 0.5 * sin(t * 6) };
    const c = (((t + i * 3.1) % 11) + 11) % 11;
    return { saluda: paso(0, 0.35, c) * (1 - paso(1.8, 2.3, c)), brazo: i === 2 ? 1 : -1 };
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
  function plantaCampo(x) {
    armaCampo();
    en = x;
    const [cx, cz] = [x + CAMPO.carpa[0], CAMPO.carpa[1]], [fx, fz] = [x + CAMPO.fuego[0], CAMPO.fuego[1]];
    campo.eje.position.set(cx, max(ori.suelo(cx - 1.5, cz), ori.suelo(cx + 1.5, cz), ori.suelo(cx, cz + 1.4)) - 0.04, cz);
    campo.f.position.set(fx, ori.suelo(fx, fz) - 0.02, fz);
    z.position.copy(campo.eje.position);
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
    ori.acampa(que === 'visita' ? [x, 6] : que === 'duerme' ? [x, 2.6] : null);
    if (que) haceTres(nav);
    const a = junto = camina ?? base();
    va = ve && camina === null && abs(a - de) > 0.3 ? { de, a, t: 0, dura: min(5, 0.9 + abs(a - de) / 4.4) } : null;
    if (!tres) return;
    const luego = va?.dura ?? 0;
    if (que === 'visita' || que === 'saluda') {
      const l = sitiosDe(que === 'visita' ? SE_SIENTAN : SALUDAN, a);
      if (ve) vienen(l, borde, max(1.5, luego)); else tres.forEach((b, i) => manda(b, l[i]));
    } else if (ve && tres.some((b) => b.esta)) tres.forEach((b, i) => { if (b.esta) manda(b, [borde - 2, ori.senda(borde - 2), -PI / 2], max(1.4, abs(b.x - borde) / 7.5), i * 0.3, true); });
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
    get hace() { return hace; }, get base() { return base(); }, get dentro() { return entra > 0.5; }, get abajo() { return Boolean(tres?.some((b) => b.esta)); },
    /** La carpa: su metro, su `z` y su talla, o nulo si no está armada. */
    get carpa() { return campo && crece > 0.5 ? { x: campo.eje.position.x, z: campo.eje.position.z, s: LONA } : null; },
    /** Los tres, si están: { quien, x, z, alto }. Lo usan las pruebas y las cajas. */
    get tres() { return (tres ?? []).filter((b) => b.esta).map(({ q, x, z: zz, alto, anda }) => ({ quien: q, x, z: zz, alto, anda })); },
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
        entra = recien ? Number(hace === 'duerme') : acerca(entra, Number(hace === 'duerme' && !va), dt, 0.8);
        campo.eje.visible = crece > 0;
        campo.eje.scale.setScalar(max(0.001, crece === 1 ? 1 : paso(0, 1, crece) + 0.12 * sin(PI * crece)));
        const f = campo.f, k = recien ? Number(hace === 'visita') : acerca(f.scale.x > 0.01 ? f.scale.x : 0, Number(hace === 'visita'), dt, 0.9);
        f.scale.setScalar(max(0.001, k));
        f.visible = k > 0;
        z.visible = entra > 0.5;
        if (z.visible) z.mueve(t);
        if ((c0 === 1) !== (crece === 1)) alCambiar(G);
      }
      // «Tú»: de su metro a la carpa y de vuelta.
      const { oso: yo } = ori.tu;
      if (va) {
        va.t = min(1, va.t + dt / va.dura);
        const u = va.t, e = u * u * (3 - 2 * u);
        ori.ponTu(mezcla(va.de, va.a, e), paso(0, 0.08, u) * (1 - paso(0.92, 1, u)), sign(va.a - va.de));
        if (u === 1) va = null;
      } else if (camina === null && (cambia >= 0 || abs(ori.tu.x - base()) > 0.01)) ori.ponTu(base());
      if (yo) {
        yo.obj.visible = entra < 0.98;
        yo.obj.scale.setScalar((yo.alto / 100) * max(0.02, 1 - paso(0, 1, entra)));
        const w = t - toque, alza = w >= 0 && w < 2.8 ? paso(0, 0.3, w) * (1 - paso(2.2, 2.8, w)) : 0;
        giro = alza;
        ori.tu.pose = alza || entra ? () => ({ saluda: alza, brazo: -1, brinca: w < 1.2 ? (w % 0.6) / 0.6 : 0 }) : null;
        const luz = !acampado || crece < 0.5 ? null : hace === 'visita' ? [campo.f.position.x, campo.f.position.y + 1.5, campo.f.position.z + 1.4, 8.5] : [campo.eje.position.x + 0.5, campo.eje.position.y + 1.4, campo.eje.position.z + 2.2, 6.5];
        if (String(luz) !== String(ori.tu.luz)) { ori.tu.luz = luz; ori.alumbra(); }
      }
      if (tres) tres.forEach((b, i) => {
        mueveA(b, t, dt);
        if (b.esta) b.s.anima(t, pose(b, i, t));
        S.setMatrixAt(i, b.esta ? M.makeScale(b.alto * 0.8, 1, b.alto * 0.62).setPosition(b.x, b.s.obj.position.y + 0.05, b.z) : NADA);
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
        const p = hace === 'saluda' ? [ori.tu.x - 1.35, ori.senda(ori.tu.x - 1.35) + 1.6] : acampado && crece > 0.5 ? [en + CAMPO.carpa[0] + 1.9, CAMPO.carpa[1] + 2.5] : null;
        compa.mueve(t, dt, { s: ori.tu.x, h, sitio: p && { x: p[0], y: ori.suelo(...p), z: p[1] }, dentro: entra > 0.5, saluda: giro, deUna: recien });
      }
      return cambia;
    },
    destruye() { z?.traverse((/** @type {any} */ s) => { s.material?.map?.dispose(); s.material?.dispose(); }); for (const b of tres ?? []) b.s.obj.traverse((o) => o.skeleton?.dispose()); },
  };
}
