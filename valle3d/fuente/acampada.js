// (512) La noche en la parada: el día que se llega a una meta se acampa ahí. A las seis y media se arma la carpa junto a «Tú», se enciende un fueguito en
// el sendero y los tres de la cumbre bajan sentados, como en un tobogán. A las diez vuelven a su sitio a brincos, «Tú» entra a dormir y la carpa
// queda encendida hasta que amanece.
import * as T from 'three';
import { carpa } from './parada.js';
import { arma } from './enseres.js';
import { fuego } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { halos } from './camino.js';
import { enLargo, largos } from './terreno.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const L = largos.at(-1), { sin, PI, abs, sign, min } = Math;
/** Quiénes bajan, lo que ocupa cada uno a cada lado, en metros, lo que tardan en bajar y en subir, y cuánto sale uno después de otro, en segundos. */
const TRES = ['guia', 'chiquitin', 'camisita'], ANCHO = [2.6, 1.8, 2.1], BAJA = 8, SUBE = 13, TURNO = 1.1;
/** A cuántos metros de «Tú» caben, por orden de gusto; el fuego va al primero. */
const FOGON = 4.8, SITIOS = Array.from({ length: 34 }, (_, i) => (8.8 + (i >> 1)) * (i % 2 ? 1 : -1));

/** Un fueguito de camino: sus piedras, tres leños y la olla del chocolate a un lado. */
function fogon({ p }, lado) {
  const m = new Modelo(), v = new Modelo(), G = new T.Group();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; m.esfera(0.2 + 0.05 * (i % 3), ['#8b8f98', '#a3a6ad', '#777c87'][i % 3], { x: sin(a) * 0.82, y: 0.12, z: Math.cos(a) * 0.72, sy: 0.75, n: 9 }); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; m.tubo([[sin(a) * 0.55, 0.1, Math.cos(a) * 0.5], [sin(a) * 0.05, 0.78, Math.cos(a) * 0.05]], 0.1, i % 2 ? '#6b4022' : '#7f5130', { n: 7, tramos: 2 }); }
  for (let i = 0; i < 8; i++) v.esfera(0.11, i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(i * 2.4) * 0.28, y: 0.14, z: Math.cos(i * 2.4) * 0.26, n: 7 });
  m.en({ x: 1.35 * lado, y: 0.02, z: 0.45 }, () => m.torno([[0, 0.05], [0.3, 0.05], [0.4, 0.2], [0.38, 0.5], [0.42, 0.54], [0.36, 0.56], [0.33, 0.44], [0, 0.42]], '#4c5a68', { n: 18 }).torno([[0, 0.45], [0.34, 0.45]], '#6b3a22', { n: 18 }).tubo([[-0.38, 0.5, 0], [0, 0.82, 0], [0.38, 0.5, 0]], 0.03, '#2c3743', { n: 5, tramos: 10 }));
  G.add(arma(m, v), fuego(0, 0.14, 0, 1.15), halos([[0, 1.1, 0.4, 3]], '#ff8a3a', 0.65));
  G.position.set(p.x, p.y + 0.18, p.z);
  G.traverse((o) => o.layers.set(1));

  return G;
}

/**
 * @param {{ todos: any[] }} osos el pueblo (vida.js)
 * @param {(tamano: number) => { sitio: any, s: number } | null} busca dónde cabe una carpa cerca de «Tú» (montar.js)
 * @param {(p: T.Vector3, ancho: number, otros: { p: T.Vector3, w: number }[]) => boolean} cabe si algo de ese ancho no tapa ahí a nadie, visto desde la portada
 */
export function acampada(osos, busca, cabe) {
  const G = new T.Group(), tres = TRES.map((q) => osos.todos.find((s) => s.quien === q)), yo = osos.todos.find((s) => s.quien === 'tu');
  let hace = '', campo = null, u = [0, 0, 0], va = 0, crece = 0, entra = 0;
  /** Se arma alrededor de donde está «Tú», a `s` metros. */
  function planta(s) {
    recoge();
    const de = enLargo(s), otros = [{ p: de.p, w: 2.6 }], asientos = [], lugar = busca();
    // En lo alto no hay a dónde bajar: ya están ahí.
    const puesto = (o) => { const x = s + o; return x > 3 && x < L - 5 ? enLargo(x) : null; };
    if (lugar) otros.push({ p: new T.Vector3(lugar.sitio.x, lugar.sitio.y, lugar.sitio.z), w: 2.4 * lugar.s });
    const fogones = [-FOGON, FOGON, -6, 6, -7.5, 7.5].map(puesto).filter(Boolean), fg = fogones.find((q) => cabe(q.p, 1, otros)) ?? fogones[0] ?? null;
    if (fg) otros.push({ p: fg.p, w: 1.2 });
    for (const o of SITIOS) {
      const q = puesto(o);
      if (asientos.length < 3 && q && L - s > 16 && cabe(q.p, ANCHO[asientos.length], otros)) { otros.push({ p: q.p, w: ANCHO[asientos.length] }); asientos.push(q); }
    }
    const lona = lugar && carpa(lugar.sitio, lugar.s, true), hoguera = fg && fogon(fg, sign(fg.t.x) || 1);
    if (lona) {
      // Crece desde su base al armarse.
      const { x, y, z } = lugar.sitio;
      lona.children.forEach((c) => c.position.set(-x, -y, -z));
      const eje = new T.Group();
      eje.position.set(x, y, z);
      eje.add(lona);
      lona.userData.eje = eje;
      G.add(eje);
    }
    if (hoguera) G.add(hoguera);
    campo = { s, asientos, lugar, eje: lona?.userData.eje, hoguera, fg };
  }
  function recoge() {
    if (!campo) return;
    for (const o of [campo.eje, campo.hoguera]) if (o) { G.remove(o); o.traverse((h) => { h.geometry?.dispose(); h.material?.dispose?.(); }); }
    campo = null;
  }
  /** Por dónde va uno: `v`, de 0 (en la cumbre) a 1 (en su asiento). */
  function lleva(s, asiento, v, baja) {
    const { p: casa } = s.casa, fin = L - 1.5, o = s.obj;
    if (v < 0.14) {
      // De su sitio al camino, de un salto.
      const k = v / 0.14, q = enLargo(fin).p;
      o.position.set(mezcla(casa.x, q.x, k), mezcla(casa.y, q.y + 0.2, k) + 2.4 * sin(PI * k), mezcla(casa.z, q.z, k));
      o.rotation.y = s.casa.ry;
      return;
    }
    const k = (v - 0.14) / 0.86, e = baja ? k ** 1.35 * (1.35 - 0.35 * k) : k, q = enLargo(mezcla(fin, asiento.s, tope(e))), rumbo = Math.atan2(q.t.x, q.t.z) + (baja ? PI : 0), r = Math.atan2(sin(rumbo), Math.cos(rumbo)), gira = paso(0.86, 1, k);
    o.position.set(q.p.x, q.p.y + 0.2 + (baja ? 0.16 * abs(sin(k * 40)) * (1 - gira) : 1.5 * abs(sin(k * PI * 13)) * min(1, (1 - k) * 12)), q.p.z);
    o.rotation.y = mezcla(tope(r, -1.7, 1.7), 0.05, gira);
  }
  const calienta = [{ capas: [[TOMA.calienta, 1]] }, { capas: [[TOMA.calienta, 1]] }];
  return {
    grupo: G,
    /** Dónde está la carpa de esta noche, o nulo. */
    get carpa() { return campo?.lugar && crece > 0.5 ? { ...campo.lugar.sitio, s: campo.lugar.s } : null; },
    get dentro() { return entra > 0.5; },
    /** Si los de la cumbre no están arriba. */
    get abajo() { return u.some((v) => v > 0); },
    get fase() { return hace; },
    /** La luz de la noche: el fuego mientras hay visita; después, la carpa. Nulo, la de siempre. */
    luz(en) {
      if (!campo || crece < 0.5) return false;
      const { sitio, s } = campo.lugar ?? {}, f = campo.fg?.p;
      if (hace === 'visita' && f) en.set(f.x, f.y + 2.1, f.z + 2.2, 12);
      else if (sitio) en.set(sitio.x + 0.8 * s, sitio.y + 2 * s, sitio.z + 2.9 * s, 9.5 * s);
      else return false;
      return true;
    },
    /** Un punto encima de la carpa: por ahí salen las zetas y ahí va el rótulo de «Tú» cuando duerme. */
    get techo() { const c = campo?.lugar; return c ? new T.Vector3(c.sitio.x, c.sitio.y + 1.2 * c.s, c.sitio.z) : null; },
    /** `quiere`: 'visita', 'duerme' o vacío. `s`: dónde está «Tú». */
    mueve(t, dt, quiere, s, deUna) {
      if (quiere !== hace) hace = quiere;
      if (quiere && (!campo || abs(campo.s - s) > 0.5)) { planta(s); if (!deUna) { u = u.map(() => 0); va = 0; } }
      if (!campo) return;
      const acerca = (v, meta, tarda) => (deUna ? meta : v + sign(meta - v) * min(dt / tarda, abs(meta - v)));
      crece = acerca(crece, quiere ? 1 : 0, 0.9);
      const e = Math.max(0.001, crece === 1 ? 1 : paso(0, 1, crece) + 0.12 * sin(PI * crece));
      campo.eje?.scale.setScalar(e);
      if (campo.hoguera) { campo.hoguera.scale.setScalar(Math.max(0.001, quiere === 'visita' ? e : campo.hoguera.scale.x - dt)); campo.hoguera.visible = campo.hoguera.scale.x > 0.02 && (quiere === 'visita' || !deUna); }
      // Bajan uno tras otro, y suben igual.
      const abajo = quiere === 'visita' ? 1 : 0;
      va = deUna ? 99 : u.every((v) => v === abajo) ? 0 : va + dt;
      tres.forEach((o, i) => {
        const a = campo.asientos[i];
        if (!a) return;
        const antes = u[i];
        if (deUna) u[i] = abajo; else if (va > i * TURNO) u[i] = acerca(u[i], abajo, abajo ? BAJA : SUBE);
        if (u[i] === 0) { if (antes || o.hace !== o.casa.hace) { o.obj.position.copy(o.casa.p); o.obj.rotation.y = o.casa.ry; o.hace = o.casa.hace; } return; }
        lleva(o, a, u[i], abajo);
        const v = u[i], haciaFuego = sign(campo.fg.p.x - a.p.x) * 0.55, w = (((t + i * 4.7) % 14) + 14) % 14, hola = paso(0, 0.4, w) * (1 - paso(2.4, 3, w));
        o.hace = () => (v < 1 ? (abajo ? { saluda: paso(0.02, 0.12, v), brazo: 0, mece: 0.6 * sin(t * 7) } : { mece: 0.4 * sin(t * 6), saluda: 0 })
          : i === 1 && hola > 0.01 ? { saluda: hola, brazo: 1, gira: haciaFuego * 0.5 } : { manos: calienta, gira: haciaFuego * (0.7 + 0.3 * sin(t * 0.4 + i)), mece: 0.22 * sin(t * 1.1 + i), baja: 0.15 });
      });
      // «Tú» entra a dormir cuando la visita ya va de regreso.
      entra = acerca(entra, quiere === 'duerme' && campo.lugar && u.every((v) => v < 0.8) ? 1 : 0, 0.8);
      yo.obj.visible = entra < 0.98;
      yo.obj.scale.setScalar((yo.alto / 100) * Math.max(0.02, 1 - paso(0, 1, entra)));
      if (!quiere && crece === 0 && u.every((v) => v === 0) && entra === 0) recoge();
    },
  };
}

/** Las zetas de quien duerme: tres letras que suben, crecen y se van. */
export function zetas() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  x.font = '700 52px Fraunces, Georgia, serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 7; x.strokeStyle = '#2b3350'; x.strokeText('z', 32, 30);
  x.fillStyle = '#fff3d8'; x.fillText('z', 32, 30);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  const G = new T.Group(), l = [0, 1, 2].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); s.renderOrder = 28; s.layers.set(1); G.add(s); return s; });
  G.visible = false;
  return Object.assign(G, {
    mueve(t, p) {
      G.visible = Boolean(p);
      if (!p) return;
      l.forEach((s, i) => {
        const u = (((t / 5.4 + i / 3) % 1) + 1) % 1;
        s.position.set(p.x + 0.9 + 2.1 * u + 0.3 * sin(t * 1.3 + i * 2), p.y + 2.6 + 4.2 * u, p.z + 1);
        s.scale.setScalar(0.7 + 1.5 * u);
        s.material.opacity = paso(0, 0.15, u) * (1 - paso(0.65, 1, u));
      });
    },
  });
}
