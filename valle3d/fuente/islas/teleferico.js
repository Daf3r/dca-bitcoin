// Dos globos amarrados. Tienen los mismos turnos, tiempos de viaje, pasajeros y bisagras que el teleférico,
// pero el cabo se abraza por debajo de la canasta y las dos guías se separan para el cruce de las envolturas.
import * as T from 'three';
import { halos } from './camino.js';
import { alIslote, CAE, estacion } from './estacion-cable.js';
import { ALTO_ABAJO, ALTO_ANDEN, CABLE_ARRIBA as ARRIBA } from './mundo.js';
import { altura } from './terreno.js';
import { LADO } from './torre-cable.js';
import { mezcla, Modelo } from './util.js';
import { ASIENTO, cabina, pasajeros, PUERTA, ROLDANA } from './barquilla.js';
import { M } from './paleta.js';
import { fibra, matePuerto } from './veta-puerto.js';

export { ASIENTO, cabina, CABINA, FOCO, PASAMANOS, PUERTA } from './barquilla.js';
export { estacion } from './estacion-cable.js';
export { torre } from './torre-cable.js';

const ABAJO = [51.2, 64.6],
  DX = ABAJO[0] - ARRIBA[0],
  DZ = ABAJO[1] - ARRIBA[1],
  LARGO = Math.hypot(DX, DZ),
  RUMBO = Math.atan2(DX, DZ);
/** Del pie (0) a lo alto (1), con `l` metros hacia un lado. */
const enLinea = (u, l = 0) => [ABAJO[0] - DX * u + (DZ / LARGO) * l, ABAJO[1] - DZ * u - (DX / LARGO) * l];
/** Distancia en planta al cable: ahí no crece nada alto. */
export const alCable = (x, z) => {
  const u = Math.min(1.1, Math.max(-0.1, ((ABAJO[0] - x) * DX + (ABAJO[1] - z) * DZ) / LARGO ** 2)),
    [a, b] = enLinea(u);
  return Math.hypot(x - a, z - b);
};

/** ¿Estorba ahí algo de `r` metros de radio y `alto` de alto? Lo de debajo del cable y lo que taparía una estación desde la portada. */
export function estorba(x, _y, z, r, alto) {
  if (alCable(x, z) < (alto > 1.6 ? 2.9 : 0) + r) return true;
  const frente = alto > 1.6 ? 1.2 : 0.4;
  return [
    [ABAJO, 9],
    [ARRIBA, 10],
  ].some(([[a, b], delante]) => {
    const d = z - b;
    return (
      d > (alto > 1.6 ? -11 : -4.5) &&
      d < delante &&
      Math.abs(x - a * (1 - d / 190)) < 4.4 + r * frente &&
      Math.hypot(x - a, d) < (alto > 1.6 ? delante + 2 : 4.6) + r
    );
  });
}

const PISO_A = altura(...ABAJO) + ALTO_ABAJO,
  PISO_B = ALTO_ANDEN;
const INI = 2 / LARGO,
  FIN = 1 - INI,
  TOPE = 3.65 / LARGO;

/** De parejo a cuesta en tres metros, sin esquina: si no, la barquilla daba un tirón al dejar cada andén. */
const DOBLA = 1.6 / (LARGO - 7.3);
const asoma = (w) => (w > DOBLA ? w : (Math.max(0, w + DOBLA) ** 2) / (4 * DOBLA));
/** El anclaje queda quieto sobre el andén. La panza del cabo y la abertura se anulan suavemente al llegar. */
function carro(u, lado, p = new T.Vector3()) {
  const w = (u - TOPE) / (1 - 2 * TOPE),
    t = w < 0.5 ? asoma(w) : 1 - asoma(1 - w);
  const a = Math.sin(Math.PI * t);
  const [x, z] = enLinea(u, lado * (1 + 0.59 * a * a));
  return p.set(x, mezcla(PISO_A, PISO_B, t) + CAE + 0.245 - 1.4 * t * (1 - t), z);
}
function cabo(l) {
  return Array.from({ length: 73 }, (_, i) => {
    const p = carro(mezcla(1.42 / LARGO, 1 - 1.42 / LARGO, i / 72), l);
    return [p.x, p.y + ROLDANA, p.z];
  });
}
/** (561) La estación de abajo, para quien anda por ella: de sus medidas (x a lo ancho, z hacia el valle) al valle; la altura de las tablas y cuánto está girada. */
export const ANDEN = {
  y: PISO_A + 0.06,
  ry: RUMBO,
  x: -LADO,
  en: (a, b) => [ABAJO[0] + a * Math.cos(RUMBO) + b * Math.sin(RUMBO), ABAJO[1] - a * Math.sin(RUMBO) + b * Math.cos(RUMBO)],
};
export const ESTACION = new T.Vector3(ARRIBA[0], PISO_B, ARRIBA[1]);
/** Un punto del cable: 0 abajo, 1 arriba. `lado`: 0, el del medio; -1 y 1, los que llevan cabina. */
export const enElCable = (u, lado = 0) => carro(u, lado * LADO);

const MAD = '#a9683a',
  CREMA = '#fff4de';
/** Espera en la estación, tarda en llegar, y las dos cosas dos veces: la vuelta entera cabe justo en una hora, y así el minuto en punto la encuentra siempre donde mismo. */
const ESPERA = 6,
  VIAJE = 34,
  CICLO = 2 * (ESPERA + VIAJE);
/** Cuánto del camino lleva a los `x` segundos: arranca y frena en tres, sin tirón. */
function camino(x) {
  const a = 3,
    k = Math.min(VIAJE, Math.max(0, x)),
    v = 1 / (VIAJE - a),
    sube = (q) => v * a * (q ** 3 - q ** 4 / 2);
  return k < a ? sube(k / a) : k > VIAJE - a ? 1 - sube((VIAJE - k) / a) : v * (k - a / 2);
}
/** Los tres de la roja: [x, z, alto, giro, los colores de su bufanda], sentados en alto para que se asomen; ninguno toca a otro. */
export const LLENA = [
  [-0.582, 0.214, 1.66, 0.048, ['#d9382f', CREMA]],
  [0.582, 0.244, 1.62, -0.052, ['#2f8f5b', CREMA]],
  [-0.067, -0.655, 1.69, 0, ['#f0a23a', CREMA]],
];
/** Dónde va el vecino en la amarilla, y su alto. */
export const SITIO = [-0.39, -0.315],
  TALLA = 2.1;

export function teleferico() {
  const G = new T.Group(),
    m = new Modelo('teleferico'),
    v = new Modelo(),
    focos = [];
  for (const [u, y, giro, piedra] of [
    [0, PISO_A, RUMBO, true],
    [1, PISO_B, RUMBO + Math.PI, false],
  ]) {
    const [x, z] = enLinea(u),
      c = Math.cos(giro),
      s = Math.sin(giro),
      alMundo = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    let f;
    m.en({ x, y, z, ry: giro }, () =>
      v.en({ x, y, z, ry: giro }, () => {
        f = estacion(m, v, (a, b) => altura(...alMundo(a, b)) - y, piedra, giro);
      }),
    );
    const [fx, fz] = alMundo(f[0], f[2]);
    focos.push([fx, y + f[1], fz]);
  }
  // La escalera de la estación de abajo, hasta el suelo.
  m.en({ x: ABAJO[0], y: PISO_A, z: ABAJO[1], ry: RUMBO }, () => {
    const c = Math.cos(RUMBO),
      s = Math.sin(RUMBO),
      suelo = (a, b) => altura(ABAJO[0] + a * c + b * s, ABAJO[1] - a * s + b * c) - PISO_A;
    for (let i = 0; i < 18; i++) {
      const z = 2.98 + i * 0.36,
        y = -0.12 - i * 0.24,
        abajo = Math.min(suelo(-2.4, z), suelo(-0.6, z)) - 0.2;
      if (y < abajo) break;
      m.bloque(1.9, y - abajo, 0.42, i % 2 ? '#b9c0b8' : '#a5b0b0', { x: -1.5, y: (y + abajo) / 2, z, r: 0.05 });
    }
    // El andén va en alto: por enfrente también lleva baranda, menos donde está la escalera.
    for (const [a, b] of [
      [-0.45, 3.1],
      [-3.1, -2.55],
    ]) {
      const n = Math.max(1, Math.round((b - a) / 1.1));
      for (let i = 0; i <= n; i++) m.bloque(0.13, 0.95, 0.13, MAD, { x: mezcla(a, b, i / n), y: 0.48, z: 2.6, r: 0.03 });
      for (const y of [0.52, 0.94]) m.bloque(b - a + 0.1, 0.09, 0.12, MAD, { x: (a + b) / 2, y, z: 2.6, r: 0.03 });
    }
  });
  alIslote(m, PISO_B);
  for (const l of [-LADO, LADO]) m.tubo(cabo(l), 0.089, '#e9c98b', { n: 6, tramos: 108, tapas: false });
  fibra(v, M.luz, 0);
  m.partes.push(...v.partes);
  const quieto = new T.Mesh(m.geometria(2.1), matePuerto());
  quieto.castShadow = quieto.receiveShadow = true;
  const AMARILLO = ['#3fa9a5', '#2f7f86'],
    ROJA = ['#e2735a', '#a7564a'];
  // La roja va llena; en la amarilla va un vecino, y ahí es donde uno se sube (561).
  const cab = [cabina(...ROJA, LLENA, false, ASIENTO), cabina(...AMARILLO, [])],
    tres = cab[0].children.slice(2);
  G.add(
    quieto,
    ...cab,
    halos(
      focos.map((f) => [...f, 3]),
      '#ffb04a',
      0.6,
    ),
  );
  const P = new T.Vector3(),
    Q = new T.Vector3();
  const tramo = (x) => (x < ESPERA + VIAJE ? camino(x - ESPERA) : 1 - camino(x - 2 * ESPERA - VIAJE));
  let s = 0,
    anda = false,
    sola = null,
    conQuien = '',
    va = 0,
    llena = true;
  const pon = (u, t) =>
    cab.forEach((c, i) => {
      // Una sube por un cable mientras la otra baja por el suyo.
      const q = mezcla(INI, FIN, i ? 1 - u : u),
        mueve = Math.min(1, Math.min(u, 1 - u) * 12);
      c.position.copy(carro(q, i ? LADO : -LADO, P));
      // La sujeción no baila. Todo el conjunto pivota por la roldana.
      c.rotation.set(0.035 * Math.sin(t * 1.1 + i) * mueve, RUMBO, 0.03 * Math.sin(t * 0.9 + i * 2) * mueve);
      c.position.sub(Q.set(0, ROLDANA, 0).applyEuler(c.rotation)).add(Q.set(0, ROLDANA, 0));
    });
  Object.defineProperties(
    G.userData,
    Object.getOwnPropertyDescriptors({
      focos,
      cabinas: cab,
      /** La misma cabina amarilla, hueca, para ir dentro. */
      hueca: () => cabina(...AMARILLO, [], true),
      /** La roja (0) o la amarilla (1), hueca y con puerta que se abre, para subir y bajar a pie (ultimo-viaje.js). */
      conPuerta: (i) => cabina(...(i ? AMARILLO : ROJA), [], true, ASIENTO, PUERTA),
      /** Quién se ve sentado en cada una, y si llevan la luz encendida. Cuando el teleférico para van vacías y a oscuras. */
      ocupa(roja, amarilla, luz = true) {
        for (const o of tres) o.visible = roja;
        for (const o of sola ?? []) o.visible = amarilla;
        llena = amarilla;
        for (const c of cab) c.children[1].visible = luz;
      },
      /** Si se ve a alguien sentado en la roja y en la amarilla. */
      get sentados() {
        return [tres.some((o) => o.visible), Boolean(sola?.some((o) => o.visible))];
      },
      /** En qué va la amarilla: `sube`, `baja`, `abajo` o `arriba`; cuánto lleva de ese tramo (0 a 1) y cuántos segundos le faltan. */
      get viaje() {
        const m = CICLO / 2,
          k = s % m,
          arriba = s < m;
        if (k < ESPERA) return { en: arriba ? 'arriba' : 'abajo', u: k / ESPERA, falta: anda ? ESPERA - k : Infinity };
        return { en: arriba ? 'baja' : 'sube', u: (k - ESPERA) / VIAJE, falta: m - k };
      },
      get anda() {
        return anda;
      },
      /** Dónde estará una cabina dentro de `tau` segundos (0, la roja; 1, la amarilla). */
      estara(i, tau, p) {
        const x = anda ? (s + tau) % CICLO : s,
          u = tramo(x);
        return carro(mezcla(INI, FIN, i ? 1 - u : u), i ? LADO : -LADO, p);
      },
      /** ¿Hay algo del teleférico en el punto `p` dentro de `tau` segundos? Los cables, las torres, las estaciones y la otra cabina. */
      choca(p, tau) {
        const a = ((ABAJO[0] - p.x) * DX + (ABAJO[1] - p.z) * DZ) / LARGO,
          u = a / LARGO;
        const l = ((p.x - ABAJO[0]) * DZ - (p.z - ABAJO[1]) * DX) / LARGO;
        if (u > INI && u < FIN)
          for (const lado of [-LADO, LADO]) {
            carro(u, lado, Q);
            if (Math.abs(Q.y + ROLDANA - p.y) < 0.35 && Math.hypot(Q.x - p.x, Q.z - p.z) < 0.35) return true;
          }
        for (const [abajo, piso, d] of [
          [true, PISO_A, -a],
          [false, PISO_B, a - LARGO],
        ]) {
          if (d < -3.9 || d > 3.1 || Math.abs(l) > 3.62) continue;
          const y = p.y - piso;
          if (y < 0.24 && y > -1) return true;
          if (Math.abs(l) > 2.84 && y < 1.28) return true;
          if (Math.hypot(Math.abs(l) - (abajo ? 2.96 : LADO), d - (abajo ? 0.97 : 1.28)) < 0.47 && y < CAE + 1.3) return true;
          if (Math.abs(l) < 1.51 && Math.abs(d - (abajo ? 2.27 : 1.28)) < 0.85 && y < 1.84) return true;
        }
        this.estara(0, tau, Q);
        const alto = p.y - Q.y,
          r = Math.hypot(Q.x - p.x, Q.z - p.z);
        return alto > -4.36 && alto < 7.3 && r < (alto < 1 ? 1.91 : 2.61);
      },
      get quien() {
        return conQuien;
      },
      /** Quién va en la amarilla: el mismo que te acompaña si te subes. */
      lleva(quien) {
        if (!quien || quien === conQuien) return null;
        conQuien = quien;
        const viajeros = pasajeros([[...SITIO, TALLA, -0.12, quien]], 0.13);
        sola?.forEach((o) => {
          cab[1].remove(o);
          o.traverse((p) => p.geometry?.dispose());
        });
        sola = viajeros;
        for (const o of sola) o.visible = llena;
        cab[1].add(...sola);
        return sola;
      },
      /** `viaja` lo dice el director; si no toca, termina el viaje y espera en la estación. `seg`, los segundos de la hora: todos ven las cabinas en el mismo sitio. */
      mueve(t, dt, viaja, seg = t) {
        const ahora = ((seg % CICLO) + CICLO) % CICLO,
          espera = ahora < ESPERA;
        if (dt === 0 || !va) {
          anda = Boolean(viaja);
          s = anda ? ahora : 0;
          va = dt === 0 ? 0 : 1;
        } else if (anda) {
          s = ahora;
          if (!viaja && espera) {
            anda = false;
            s = 0;
          }
        } else if (viaja && espera) {
          anda = true;
          s = ahora;
        }
        pon(tramo(s), t);
      },
    }),
  );
  G.userData.mueve(0, 0, false);
  return G;
}
