// (517) La orilla: el camino de las paradas, al otro lado del lago, con el valle entero detrás. Es una franja larga hecha de lugares que encajan uno con
// otro: 18 metros cada parada y 36 cada etapa (app/static/orilla.js). La cámara no se mueve del sitio: la franja se desliza por debajo, y así la montaña
// queda siempre donde mejor se ve. Solo están armados los lugares que se alcanzan a ver; los demás se hacen a ratos, cuando hacen falta, y se quitan al
// quedar lejos. Los lugares están en `lago.js`; aquí van el suelo, el agua, el sendero, las plantas, los faroles y los letreros.
import * as T from 'three';
import { animal } from './animales.js';
import { barrido, brillo, halos } from './camino.js';
import { EPOCA } from './epoca.js';
import { formaBuzon } from './buzon.js';
import { banderin, cartel } from './carteles.js';
import { detenido } from './detenido.js';
import { CAMPO } from './orilla-campo.js';
import { LUGARES } from './orilla-lugares.js';
import { FOCOS, luces, ponNavidad, senda as sendero } from './lugares.js';
import { LAMPARAS, mate, NIEBLA, RUIDO, U } from './materiales.js';
import { AHORRA } from './mundo.js';
import { oso } from './osos.js';
import { GRUESO, P } from './plantas.js';
import { aguaViva, hojasMate } from './pueblo.js';
import { capucha, plantaDe } from './orilla-mundo.js';
import { TALLER_ORILLA } from './mundo.js';
import { SENDA } from './ribera.js';
import { tela, viste as conTintes } from './tinta.js';
import { fbm, mezcla, Modelo, paso, rampa, ruido, semilla, tabla, tope } from './util.js';
import { alLlegar, conCapote, luzTu } from './tu-mapa.js';
import { sombras } from './vida.js';

const { abs, cos, hypot, max, min, PI, sin } = Math;
/** Dónde queda la franja en el valle: lo que está en el centro del cuadro va en `X0`, y la orilla del agua, en `Z0`. */
export const X0 = 18, Z0 = 217;
/** Los lugares de una etapa miden el doble que los de una parada (app/static/orilla.js: HITO). */
const hito = (q) => q?.ancho > 18;
const AGUA = -0.3, ZA = -11, ZB = 34, K = 0.86; // el agua, hasta dónde va el suelo (hacia el lago y hacia la cámara) y lo ancho del sendero junto al de la montaña
const tonos = (...l) => l.map((c) => new T.Color(c));

/**
 * Las regiones. `V`: el prado; `tierra`: los ramales; `alto`: cuánto sube la orilla; `siembra`: lo que crece,
 * [planta, cuántas, desde y hasta qué z, tamaño menor y mayor, sitio, tonos].
 */
const REG = {
  lago: {
    alto: 0, V: tonos('#6f9f5c', '#8fb467', '#b7c67c', '#578a5c'), tierra: tonos('#e0b577', '#c08f55'), roca: tonos('#a8a698', '#7d8088'),
    siembra: [['pino', 3, -5.4, -1.5, 0.9, 1.4, 'borde'], ['arbol', 3, -4.5, 5, 0.72, 0.95, 'borde'], ['junco', 9, -7, -5.6, 0.7, 1.1, 'agua'], ['mata', 12, -5, 24, 0.6, 1.1], ['hierba', 90, -5.6, 26, 0.8, 1.4],
      ['flor', 14, -4.5, 24, 0.9, 1.5, '', '#ff7f6a'], ['flor', 14, -4.5, 24, 0.9, 1.5, '', '#fff4de'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#ffd05e'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#c79bea'], ['piedra', 12, -7, 22, 0.16, 0.42]],
  },
};
/** Una región que todavía no está hecha enseña el prado del lago. */
const region = (r) => REG[r] ?? REG.lago;
const PERFIL = tabla([[-14, -2.6], [-10, -1.5], [-7.4, -0.32], [-6.2, 0.18], [-3.5, 0.55], [0, 0.66], [4, 0.46], [7, 0.12], [8.6, 0.02], [10.5, 0.1], [16, 0.5], [34, 0.9]]);
const ARENA = new T.Color('#e9cf95'), FONDO = new T.Color('#3f8f8c'), S1 = new T.Color(), S2 = new T.Color(), ROCA = new T.Color(), TIERRA = new T.Color(), BORDE = new T.Color();
/** El agua de la orilla, de una poza o de un arroyo, y hasta qué metro llega la brasa del sendero. Lo comparten todos los lugares. */
const AG = { a: { value: new T.Color() }, b: { value: new T.Color() }, luz: { value: new T.Color() } }, uHasta = { value: 0 };

let MAT = null;
const materiales = () => (MAT ??= {
  obra: mate(), luz: brillo({ vertexColors: true, side: T.DoubleSide }), hojas: hojasMate({ side: T.DoubleSide, seco: -0.55 }), chorro: aguaViva(),
  // (530) El prado se seca con el del valle, por manchas; el sendero, la arena y las rocas no, y lo de junto al agua, menos.
  tierra: mate({}, {
    cabeza: `uniform float uPaseo;${RUIDO}\n${EPOCA}`,
    color: `vec3 co = diffuseColor.rgb; float se = smoothstep(.0, .05, co.g - co.r)*smoothstep(.02, .08, co.g - co.b)*mix(.4, 1., smoothstep(${Z0 - 6}., ${Z0 - 3}., vMundo.z));
      if (se*uSeca > .004) { vec2 q = vMundo.xz - vec2(uPaseo, 0.); diffuseColor.rgb = secado(co, clamp(ruido(q*.17 + 3.)*.62 + ruido(q*.62 + 9.)*.38, 0., 1.), se); }`,
  }),
  // Dos tonos, rayitas de luz y espuma donde toca tierra; `tinte`, el color de cada punto si el lugar lo pide.
  agua: new T.ShaderMaterial({
    uniforms: { ...U, ...AG }, vertexShader: 'attribute float hondo; attribute vec4 tinte; uniform float uPaseo; varying float vH; varying vec4 vT; varying vec3 vP; void main(){ vH = hondo; vT = tinte; vP = (modelMatrix*vec4(position, 1.)).xyz; vP.x -= uPaseo; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying float vH; varying vec4 vT; varying vec3 vP; uniform vec3 a, b, luz; uniform float uNoche, uTiempo; ${RUIDO}
      void main(){
        if (vH < .0) discard;
        vec3 c = mix(b, a, smoothstep(.1, 1.7, vH)); c = mix(c, vT.rgb*mix(vec3(1.), luz*1.05, .5)*mix(1., .42, uNoche), vT.a);
        float r = ruido(vP.xz*vec2(.5, 3.2) + vec2(uTiempo*.05, -uTiempo*.16)), q = ruido((vP.xz + vec2(0., 40.))*vec2(.9, 5.) - vec2(uTiempo*.07, uTiempo*.12));
        c += luz*(smoothstep(.72, .80, r)*.22 + smoothstep(.80, .86, q)*.25)*mix(1., .26, uNoche);
        c = mix(c, mix(luz, vec3(1.), .5), smoothstep(.20, .08, vH + (q - .5)*.10)*.75*mix(1., .5, uNoche));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }),
  // La brasa del sendero, la misma de la montaña, hasta donde va «Tú».
  brasa: new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { ...U, uHasta }, vertexShader: 'varying vec2 vS; varying vec3 vMundo; void main(){ vS = uv; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; uniform float uHasta; ${NIEBLA} void main(){ if (vS.y > uHasta + .3 - vS.x*vS.x*.7) discard; float s = abs(vS.x)/.68; vec3 c = mix(vec3(1.,.66,.20), vec3(1.,.30,.035), smoothstep(.12, 1., s)); c = mix(c, vec3(1.,.86,.52), smoothstep(.34, .02, s)*.8);
      float p = fract(vS.y*.022 - uTiempo*.09); c += vec3(.55,.34,.12)*exp(-pow((p - .5)*13., 2.))*(1. - s*.7);
      c *= mix(.98, 1.12, uFaroles); gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }),
});
const PASO = 0.4, CAMA = [[-1.2, -0.7], [-1.16, 0.06], [-1.02, 0.17], [-0.74, 0.17], [-0.7, 0.1], [0, 0.1], [0.7, 0.1], [0.74, 0.17], [1.02, 0.17], [1.16, 0.06], [1.2, -0.7]], E = (l) => l.map(([s, y]) => [s * K, y * K]);
const PIEDRA = tonos(SENDA.piso, SENDA.canto), RAYA = 0.82;
const LLEVA = { pescador: 'cana', osezno: 'palo', abuela: 'baston' };
/** En Navidad, gorro solo para quien va con la cabeza libre; con sombrero, gorra, flor o moño, bufanda. */
const ABRIGO = { osezno: 'gorro', astronomo: 'gorro', osezna: 'bufandaVerde', dama: 'bufandaVerde' };

/** @param {{ ligero?: boolean, foto?: boolean, alQuitar?: (o: T.Object3D) => void }} op `alQuitar`: se llama antes de tirar un lugar */
export function orilla({ ligero = false, foto = false, alQuitar } = {}) {
  const G = new T.Group(), fino = ligero ? 0.55 : 1, vivos = new Map();
  G.position.set(X0, 0, Z0);
  G.visible = false;
  /** Por dónde anda «Tú» y el metro que le toca (`en`, hasta donde llega la brasa), y lo que mira la cámara: el centro y cuánto cabe a cada lado, a la altura de los letreros. */
  const yo = { x: 0, en: 0, oso: null, anda: 0, pose: null, luz: null }, mira = { x: 0, cabe: 4 };
  let laHora = 10.17, sigue = null, lista = [], nav = false, foco = 0, meta = 0, obraEn = null, faltan = [], firma = '', banderas = null, deBanderas = '', brota = null;
  /** (521) El lugar al que se acaba de llegar, si se celebra; si los letreros se quedan donde están; y los metros que «Tú» va a andar. */
  let llegada = null, sujetos = false, tramo = null, campo = null;

  // ── El suelo ──
  let cerca1 = null;
  /** El lugar que manda en el metro `x`. */
  const en = (x) => {
    if (cerca1 && x >= cerca1.x0 && x < cerca1.x0 + cerca1.w) return cerca1;
    return (cerca1 = lista.find((q) => x < q.x0 + q.w) ?? lista[lista.length - 1]);
  };
  /** Las regiones que mandan en `x` y cuánto cada una: en los bordes se mezclan a lo largo de trece metros. */
  function regiones(x, z) {
    const q = en(x), a = lista[q.i - 1], b = lista[q.i + 1], d = 6.5;
    for (const [o, borde, s] of [[a, q.x0, 1], [b, q.x0 + q.w, -1]]) if (o && region(o.region) !== region(q.region)) {
      const t = paso(-d, d, s * (x - borde + (ruido(x * 0.12 + 4, z * 0.16) - 0.5) * 5));
      if (t < 1) return [[region(q.region), t], [region(o.region), 1 - t]];
    }
    return [[region(q.region), 1]];
  }
  /** Lo que sube la orilla en `x`: el paso de una región a otra es una cuesta larga. */
  function alto(x) {
    const q = en(x), a = lista[q.i - 1], b = lista[q.i + 1], d = 9, h = region(q.region).alto;
    if (a && x - q.x0 < d) return mezcla(region(a.region).alto, h, paso(-d, d, x - q.x0));
    if (b && q.x0 + q.w - x < d) return mezcla(h, region(b.region).alto, paso(-d, d, x - q.x0 - q.w));
    return h;
  }
  /** Por dónde va el sendero. Un lugar puede traer el suyo: en los bordes se junta con el de todos. */
  function senda(x) {
    const z = sendero(x + 9), q = en(x), lx = x - q.x;
    return q.p?.senda ? mezcla(q.p.senda(lx), z, paso(q.w / 2 - 5, q.w / 2 - 0.3, abs(lx))) : z;
  }
  /** Lo que en una columna del suelo no cambia: se calcula una vez. */
  const columna = (x) => { const q = en(x), lx = x - q.x; return { x, q, lx, H: alto(x), n: fbm(x * 0.12 + 5, 3, 3) - 0.5, s: senda(x), m: q.p?.suelo ? 1 - paso(q.w / 2 - 2.2, q.w / 2 - 0.1, abs(lx)) : 0 }; };
  function sueloEn({ x, q: { p }, lx, H, n, s, m }, z) {
    let y = PERFIL(z + n * 3.2 * paso(2, -4, z)) + (fbm(x * 0.23 + 9, z * 0.23 + 2, 3) - 0.5) * 0.5 * (1 - paso(6.2, 7.6, z) * paso(11, 9.8, z));
    y += H * paso(-9.4, -5.4, z + n * 2);
    y = mezcla(y, y - 0.1, 1 - paso(0.7, 1.35, abs(z - s)));
    // Junto al sendero manda el sendero, salvo donde lo cruza el agua.
    const k = m && (p.cruza ? m : m * (1 - paso(6, 7.5, z)));
    return k > 0 ? mezcla(y, p.suelo(lx, z, y, H), k) : y;
  }
  const suelo = (x, z) => sueloEn(columna(x), z);
  /** Por dónde se pisa el sendero: el suelo, o lo que ponga el lugar (un puente, unas piedras). */
  function piso(x) { const c = columna(x), y = sueloEn(c, c.s); return c.q.p?.piso ? c.q.p.piso(c.lx, y) : y; }

  function pinta(c, { x, q, lx, s: camino, H }, z, y, inclina) {
    const R = regiones(x, z), n = fbm(x * 0.32 + 21, z * 0.32 + 35, 3), g = fbm(x * 1.7 + 33, z * 1.7 + 56, 2), p = q.p;
    const junta = (a, f) => { a.setRGB(0, 0, 0); for (const [r, w] of R) { f(r, S2); a.r += S2.r * w; a.g += S2.g * w; a.b += S2.b * w; } return a; };
    c.copy(junta(S1, (r, o) => o.copy(r.V[0]).lerp(r.V[1], paso(0.32, 0.6, n)).lerp(r.V[2], paso(0.56, 0.78, n) * 0.75).lerp(r.V[3], paso(0.55, 0.8, g) * 0.3)));
    junta(ROCA, (r, o) => o.copy(g > 0.5 ? r.roca[0] : r.roca[1]));
    c.lerp(ROCA, paso(0.72, 1, inclina + (g - 0.5) * 0.4) * paso(-0.2, 0.4, y));
    c.lerp(ARENA, paso(0.34, 0.06, y + (g - 0.5) * 0.18) * paso(-3.4, -5, z));
    junta(TIERRA, (r, o) => o.copy(r.tierra[0]));
    junta(BORDE, (r, o) => o.copy(r.tierra[1]));
    const s = abs(z - camino) + (g - 0.5) * 0.24, d = min(s - 1.18, alRamal(p, lx, z) + (g - 0.5) * 0.2 - 0.52);
    c.lerp(BORDE, paso(0.2, 0.04, d) * 0.62).lerp(TIERRA, paso(0.05, -0.12, d)).lerp(BORDE, paso(0.62, 0.3, abs(s - 0.5)) * 0.18 * paso(0, -0.2, d));
    p?.tinte?.(c, lx, z, y, { g, n, H });
    const agua = p?.agua?.(lx, z) ?? AGUA;
    c.lerp(FONDO, paso(agua + 0.02, agua - 0.7, y) * 0.85);
  }
  /** Lo lejos que está del ramal: la vereda que va del sendero a la puerta del lugar. */
  function alRamal(p, lx, z) {
    const r = p?.ramal;
    if (!r || z < r[1] - 0.4 || z > 9) return 9;
    const t = tope((z - r[1]) / (8.4 - r[1]));
    return abs(lx - (r[0] + (r[2] ?? 1.2) * t * t + sin(t * 3.1) * 0.3)) - 0.12 * t;
  }

  // ── Un lugar ──
  /** Pone una malla de lo que hay en un modelo; vacío, nada. */
  function malla(o, m, material, sombra) {
    if (!m.partes.length) return;
    const h = new T.Mesh(m.geometria(), material);
    h.castShadow = h.receiveShadow = sombra;
    o.add(h);
  }
  /** Lo que se le da a cada lugar para que se arme: sus tres modelos (obra, luz y hojas), el suelo, y cómo poner a la gente. */
  function contexto(q, O) {
    const m = new Modelo(), v = new Modelo(), h = new Modelo(), y = (x, z) => suelo(q.x + x, z);
    return {
      m, v, h, y, az: semilla(q.azar), H: alto(q.x), G: O, nav, w: q.w, AGUA, senda: (x) => senda(q.x + x), piso: (x) => piso(q.x + x), chorro: materiales().chorro, obra: materiales().obra, hojas: materiales().hojas, brilla: materiales().luz,
      hal: (...a) => q.halos.push(a), lamp: (...a) => q.lamparas.push(a), extra: (o) => { O.add(o); return o; }, en: (o, f) => m.en(o, () => v.en(o, () => h.en(o, f))),
      luces: (pts, cae, cada, k) => luces(m, v, pts, cae, cada, k),
      /** Lo que se mueve: `f(t, dt)` en cada cuadro. */
      vive: (f) => q.vive.push(f),
      /** (667) «Tú» en este lugar: en qué metro va, del centro (`lx`) que está en `x0`, qué hace (`g`), hace cuánto (`w`) y qué tanto sigue en ello (`k`, de 1 a 0 al irse). `leDa` le pone algo en una patita mientras está. */
      tu: q.tu, hora: () => laHora, leDa: (...a) => { q.da.push(a); a[1].visible = false; },
      oso(quien, x, z, o = {}) {
        // Junto a un hito, los oseznos están en el hito: nadie sale dos veces.
        if (!hito(q) && /^osezn/.test(quien) && (hito(lista[q.i - 1]) || hito(lista[q.i + 1]))) return null;
        // La ropa y el abrigo de Navidad van cosidos: cada oso sigue siendo dos mallas.
        const con = [...(o.prendas ?? []), ...(LLEVA[quien] && !o.guarda ? [LLEVA[quien]] : []), ...(nav ? [ABRIGO[quien] ?? 'bufanda'] : [])];
        const s = oso(quien, { alto: o.alto ?? 2.7, fase: o.fase ?? x * 0.7 + z, con }), t0 = o.t ?? 2.3 + abs(x), pose = o.pose ?? {};
        s.obj.position.set(x, (o.y ?? y(x, z)) - 0.02, z);
        s.obj.rotation.y = o.ry ?? 0;
        if (o.guarda) s.guarda(true);
        O.add(s.obj);
        q.osos.push(s);
        q.vive.push((t) => s.anima(foto ? t0 : t + t0, typeof pose === 'function' ? pose(t) : pose));
        return s;
      },
      animal(cual, x, z, o = {}) {
        const s = animal(cual, { alto: o.alto ?? 1.2, fase: o.fase ?? x }), t0 = o.t ?? 1.4 + abs(x);
        s.obj.position.set(x, o.y ?? y(x, z), z);
        s.obj.rotation.y = o.ry ?? 0;
        O.add(s.obj);
        q.vive.push((t) => s.anima(foto ? t0 : t + t0));
        return s;
      },
    };
  }
  /** El último lugar al que se llegó. */
  const alcanzado = () => lista.filter((o) => o.nombre && o.hecho).at(-1);
  /** En qué metro se queda «Tú» la noche que acampa junto a ese lugar. */
  const campoDe = (q) => q.x + (q.p?.campo ?? 0);
  /** ¿Está libre ese punto? Ni sendero, ni ramal, ni lo que ocupa el lugar, ni delante de lo que se quiere ver. */
  function libre({ taller, p, x: X, w, i }, lx, z, r) {
    if (taller && hypot(lx - taller.x, z - taller.z) < taller.radio + r) return false;
    if (abs(z - senda(X + lx)) < 1.4 + r) return false;
    // Donde se acampa la noche en que se llega (gente-orilla.js), solo hierba baja.
    if (z > 9.6 && z < 15.2) for (const q of [lista[i - 1], lista[i], lista[i + 1]]) if (q) {
      const d = X + lx - campoDe(q);
      if ((r >= 0.2 && d > -7.6 && d < 2.6) || hypot(d - CAMPO.carpa[0], z - CAMPO.carpa[1]) < 2.1 + r || hypot(d - CAMPO.fuego[0], z - CAMPO.fuego[1]) < 0.9 + r) return false;
    }
    if (!p) return true;
    if (!p.suyo && r >= 0.3 && z > 2.2 && z < 7.2 && abs(lx) < w / 2 - 2.6) return false;
    if (alRamal(p, lx, z) < 0.75 + r || (p.estorba ?? []).some(([a, b, k]) => hypot(lx - a, z - b) < k + r)) return false;
    return !(p.vista && r > 0.55 && z < 6 && abs(lx - p.vista[0]) < p.vista[1] + r * 0.5);
  }
  /** Los faroles de un lugar, y dónde va su arbolito de Navidad. */
  const faroles = (q) => q.p?.faroles ?? [[-q.w / 2 + 3, 5.7], [q.w / 2 - 3, 5.7]], navidad = (q) => q.p?.arbol ?? [faroles(q)[0][0] - 1.1, faroles(q)[0][1] - 1.6];
  function siembra(q, c) {
    const planta = Object.fromEntries(region(q.region).siembra.map(([cual]) => [cual, plantaDe(q.id, cual) ?? P[cual]]));
    const az = semilla(q.azar + 77), puesto = [], medio = q.w / 2, { p } = q;
    for (const [cual, cuantas, z0, z1, s0, s1, donde = '', tono] of region(q.region).siembra) {
      const r = GRUESO[cual] ?? 0.08, n = Math.round(cuantas * (q.w / 18) * (r < 0.1 ? fino : 1) * (p?.menos?.[cual] ?? 1));
      for (let k = 0, t = 0; k < n && t < n * 40; t++) {
        const lx = (az() * 2 - 1) * (medio - 0.5), z = mezcla(z0, z1, az()), s = mezcla(s0, s1, az());
        if (donde === 'borde' && abs(lx) < medio * 0.66) continue;
        const y = c.y(lx, z);
        if (donde === 'agua' ? y > 0.15 || y < -0.62 : y < (p?.agua?.(lx, z) ?? AGUA) + 0.32) continue;
        // En los pasos de una región a otra, cada planta en la suya.
        const R = regiones(q.x + lx, z);
        if (R.length > 1 && R[0][1] < 0.5 + (az() - 0.5) * 0.5) continue;
        if (!libre(q, lx, z, r * s) || (r > 0.2 && puesto.some(([a, b, d]) => hypot(a - lx, b - z) < d + r * s))) continue;
        // (664) Los árboles que pone cada mundo abren más que el pino: el que quedaría metido en el arbolito de Navidad, esos días no sale.
        const [a, b] = navidad(q), topa = nav && !p?.sinArbol && plantaDe(q.id, cual) && hypot(a - lx, b - z) < 2.4;
        planta[cual](topa ? new Modelo() : cual === 'piedra' ? c.m : c.h, lx, y, z, s, az, tono);
        if (r > 0.2) puesto.push([lx, z, r * s]);
        k++;
      }
    }
    // Las piedras de la orilla del sendero.
    for (let x = -medio; x < medio; x += 0.95 + az() * 0.9) for (const l of [-1, 1]) if (az() < 0.62) {
      const lx = x + az() * 0.3, z = senda(q.x + lx) + l * (1.36 + az() * 0.1), y = c.y(lx, z);
      if (y > AGUA + 0.15 && abs(c.piso(lx) - y) < 0.5 && !(p?.estorba ?? []).some(([a, b, k]) => k > 0.4 && hypot(lx - a, z - b) < k)) P.piedra(c.m, lx, y - 0.02, z, 0.13 + az() * 0.1, az, ['#d6d0bd', '#b9b7a8']);
    }
  }
  /** Los faroles, a los lados, y en Navidad un arbolito de luces. */
  function alumbrado(q, c) {
    const { m, v, h } = c, F = tela('farolDeOrilla', '#2b3f4c'), pts = faroles(q);
    for (const [x, z] of pts) {
      const y = c.y(x, z);
      m.cil(0.13, 0.1, 0.18, F, { x, y: y + 0.06, z, n: 10 }).cil(0.055, 0.045, 2.1, F, { x, y: y + 1.05, z, n: 8 }).cil(0.13, 0.19, 0.05, F, { x, y: y + 2.12, z, n: 6 }); if (capucha) capucha(m, x, y, z); else m.cil(0.26, 0.06, 0.2, F, { x, y: y + 2.6, z, n: 6 }).esfera(0.055, '#ffce5a', { x, y: y + 2.74, z, n: 8 });
      v.cil(0.12, 0.19, 0.38, '#fff3d0', { x, y: y + 2.32, z, n: 6 });
      c.hal(x, y + 2.35, z, 1.5);
      c.lamp(x, y + 2.35, z + 0.3, 5.2);
    }
    if (!nav || q.p?.sinArbol) return;
    const [x, z] = navidad(q), y = c.y(x, z);
    P.pino(h, x, y, z, 1.05, () => 0.5);
    c.en({ x, y, z, s: 1.05 }, () => {
      for (let i = 0; i < 40; i++) { const t = i / 40, a = i * 0.92, b = 0.72 + t * 3, r = mezcla(0.98, 0.2, t) * (0.9 + 0.12 * (1 - (((b - 0.55) / 0.72) % 1))); v.esfera(0.085, FOCOS[i % 5], { x: cos(a) * r, y: b, z: sin(a) * r, n: 7 }); }
      const e = new T.Shape();
      for (let i = 0; i < 10; i++) { const a = i * 0.6283, k = i % 2 ? 0.12 : 0.28; e[i ? 'lineTo' : 'moveTo'](sin(a) * k, cos(a) * k); }
      v.placa(e, 0.07, '#ffd86a', { y: 4.4, z: -0.03, bisel: 0.03 });
    });
    c.hal(x, y + 4.5, z + 0.3, 1.1);
  }
  /** Su trozo de sendero: la cama de piedra con sus rayas y, encima, la brasa. */
  function camino(q, c, O) {
    const pts = [], n = Math.round(q.w / PASO), tramos = (sin) => { const l = []; let a = 0; for (let i = 0; i <= n + 1; i++) if (i > n || sin?.(pts[i].lx)) { if (i - a > 2) l.push([a, i - 1]); a = i + 1; } return l; };
    for (let i = 0; i <= n; i++) {
      const lx = i * PASO - q.w / 2, x = q.x + lx, t = new T.Vector3(1, 0, (senda(x + 0.2) - senda(x - 0.2)) / 0.4).normalize();
      pts.push({ lx, p: new T.Vector3(lx, piso(x) - 0.04, senda(x)), t, w: new T.Vector3(-t.z, 0, t.x), k: 0 });
    }
    // Donde el lugar pone su propio piso (tablas, piedras), la cama se interrumpe.
    for (const [a, b] of tramos(q.p?.sinCama)) {
      const cama = barrido(pts, E(CAMA), a, b, false), s = cama.attributes.uv, col = new Float32Array(s.count * 3);
      for (let i = 0; i < s.count; i++) PIEDRA[abs(s.getX(i)) > 0.72 * K && abs(s.getX(i)) < 1.1 * K ? 1 : 0].toArray(col, i * 3);
      c.m.pon(cama, col);
      if (SENDA.losas) { SENDA.losas(c.m, pts, a, b, q.x0, PASO, K); continue; }
      const raya = barrido(pts, E([[-0.09, 0.14], [0.09, 0.14]]), a, b, false), ix = raya.index.array, si = [];
      for (let i = 0; i < ix.length; i += 6) if ((((q.x0 + (a + i / 6) * PASO) % 1.6) + 1.6) % 1.6 < 0.95) si.push(...ix.slice(i, i + 6));
      raya.setIndex(si);
      if (SENDA.raya) SENDA.raya(c.v, raya); else c.m.pon(raya, new Float32Array(raya.attributes.position.count * 3).fill(RAYA));
    }
    const brasas = tramos(q.p?.sinBrasa).map(([a, b]) => {
      const g = barrido(pts, E([[-0.68, 0.13], [0, 0.17], [0.68, 0.13]]), a, b, false), u = g.attributes.uv;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / K, q.x0 + (a + Math.floor(i / 3)) * PASO);
      return g;
    });
    for (const g of brasas) { const o = new T.Mesh(g, materiales().brasa); q.brasas.push(o); O.add(o); }
    // De noche, su resplandor en el suelo.
    const luz = pts.filter((_, i) => i % 4 === 2 && !q.p?.sinBrasa?.(pts[i].lx)).map((o) => [o.p.x, o.p.y + 0.3, o.p.z, 1.9]);
    q.ascuas = luz.map(([x, y, z, r]) => [q.x + x, y, z, r]);
  }
  /** El suelo y su agua. Va por tiras, para no detener la pantalla. */
  function* tierra(q, O) {
    const { p, w } = q, fi = fino * (AHORRA && !ligero ? 0.8 : 1), nx = Math.round((w / 0.16) * fi), nz = Math.round(((ZB - ZA) / 0.17) * fi), n1 = nx + 3, dx = w / nx, dz = (ZB - ZA) / nz, cols = Array.from({ length: n1 }, (_, i) => columna(q.x - w / 2 + (i - 1) * dx));
    // En el borde, la columna es del lugar de al lado si su `x` ya cae en él: así las dos orillas coinciden.
    const A = new Float32Array(n1 * (nz + 3)), h = (i, j) => A[(j + 1) * n1 + i + 1];
    for (let j = -1; j <= nz + 1; j++) {
      for (let i = 0; i < n1; i++) A[(j + 1) * n1 + i] = sueloEn(cols[i], ZA + j * dz);
      if (j % 24 === 20) yield;
    }
    const N = (nx + 1) * (nz + 1), pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), ix = new (N > 65535 ? Uint32Array : Uint16Array)(nx * nz * 6), id = new Int32Array(N).fill(-1), wp = [], ho = [], ti = [], wi = [], c = new T.Color(), v = new T.Vector3();
    for (let j = 0, k = 0, u = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++, k++) {
        const lx = i * dx - w / 2, z = ZA + j * dz, y = h(i, j), gx = (h(i + 1, j) - h(i - 1, j)) / (2 * dx), gz = (h(i, j + 1) - h(i, j - 1)) / (2 * dz);
        pos.set([lx, y, z], k * 3);
        v.set(-gx, 1, -gz).normalize().toArray(nor, k * 3);
        pinta(c, { ...cols[i + 1], lx, q }, z, y, hypot(gx, gz));
        c.toArray(col, k * 3);
        if (i < nx && j < nz) { ix.set([k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2], u); u += 6; }
        const agua = p?.agua?.(lx, z) ?? AGUA, hondo = agua - y;
        if (hondo > -0.35 && (z > -7.9 || agua > AGUA + 0.05)) { id[k] = ho.length; wp.push(lx, agua, z); ho.push(hondo); const t = p?.tinteAgua?.(lx, z, hondo); ti.push(...(t ? [...S1.set(t[0]).toArray(), t[1]] : [0, 0, 0, 0])); }
      }
      if (j % 16 === 12) yield;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * (nx + 1) + i, l = [id[k], id[k + nx + 1], id[k + 1], id[k + nx + 2]];
      if (l.some((n) => n < 0) || !l.some((n) => ho[n] > 0)) continue;
      const ys = l.map((n) => wp[n * 3 + 1]);
      if (max(...ys) - min(...ys) < 0.06) wi.push(l[0], l[1], l[2], l[2], l[1], l[3]);
    }
    const g = new T.BufferGeometry();
    for (const [n, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(n, new T.BufferAttribute(a, 3));
    g.setIndex(new T.BufferAttribute(ix, 1));
    // No da sombra: son lomas suaves, y así no se dibuja dos veces.
    const o = new T.Mesh(g, materiales().tierra);
    o.receiveShadow = true;
    O.add(o);
    if (!wi.length) return;
    const a = new T.BufferGeometry();
    for (const [n, l, k] of [['position', wp, 3], ['hondo', ho, 1], ['tinte', ti, 4]]) a.setAttribute(n, new T.Float32BufferAttribute(l, k));
    a.setIndex(wi);
    O.add(new T.Mesh(a, materiales().agua));
  }
  /** Arma un lugar, por partes. Al terminar, aparece. */
  function* arma(q) {
    const O = new T.Group();
    Object.assign(q, { O, halos: [], ascuas: [], lamparas: [], osos: [], vive: [], brasas: [], cartel: null, da: [], tu: { x0: q.x, lx: yo.x - q.x, w: 0, k: 0, g: null, oso: null } });
    O.position.x = q.x;
    ponNavidad(nav);
    const c = q.c = contexto(q, O);
    q.tu.g = q.p?.gesto?.(0, c) ?? null;
    conTintes(q.id, [c.m, c.v, c.h], () => q.p?.haz?.(c));
    yield;
    siembra(q, c);
    yield;
    alumbrado(q, c);
    camino(q, c, O);
    yield;
    malla(O, c.m, materiales().obra, true);
    malla(O, c.v, materiales().luz, false);
    yield;
    malla(O, c.h, materiales().hojas, true);
    yield;
    yield* tierra(q, O);
    if (q.nombre) ponCartel(q);
    for (const f of q.vive) f(0, 0);
    // Nada de esto se refleja en el lago: en el agua ya se ve la montaña, y así no se dibuja dos veces.
    O.traverse((o) => { if (!o.isLight) o.layers.set(1); });
  }
  /**
   * Dónde va el letrero de un lugar. El de la parada que sigue acompaña a «Tú», siempre a su derecha; los de atrás quedan antes de su lugar, y los de
   * más adelante, en el centro. El del lugar que se está mirando cabe siempre en el cuadro. Recién llegado (521), el que acompaña es el de ese lugar.
   */
  function sitioDe(q) {
    let x = q.x - (q.hecho ? 5.6 : 0.45);
    const conTu = abs(mira.x - yo.x) < 9;
    // Con visita o de noche en la carpa, el del lugar al que se llegó queda a su derecha y deja ver a todos.
    const suyo = campo ? alcanzado() : llegada, ahi = campo ? campo[0] : yo.x;
    if (suyo && abs(mira.x - ahi) < 9) {
      const alli = min(ahi + (campo?.[1] ?? suyo.p?.alLado ?? 6), mira.x + mira.cabe); // `alLado`: si lo que «Tú» hace ahí es por la derecha, más allá (667)
      return q === suyo ? alli : q.x > suyo.x ? max(x, alli + 6.4) : x;
    }
    if (q === sigue && conTu) x = min(yo.x + 8.55, max(x, yo.x + 7.6));
    // (782) La vista de «Tú» mira hacia delante. Al volver con la flecha, el letrero elegido es el anterior:
    // acercar también el de la siguiente parada lo plantaba justo delante de «Tú» en el teléfono.
    const enCuadro = (conTu && mira.x > yo.x && q === sigue) || abs(q.x - mira.x) < 1;
    return enCuadro ? min(max(x, mira.x - mira.cabe), mira.x + mira.cabe) : x;
  }
  function ponCartel(q) {
    if (!q.cartel) { q.cartel = cartel(q, { px: ligero ? 120 : 200 }); q.O.add(q.cartel.G); q.planta = null; }
    q.cartel.escribe(q);
    if (sujetos && q.planta) return;
    const x = sitioDe(q);
    if (q.planta && abs(q.planta.x - x) < 0.3) return;
    q.planta = { x, t: q.planta && G.visible && !foto ? 0 : 1 };
    if (q.planta.t === 1) clava(q);
  }
  function clava(q) {
    const g = q.cartel.G, z = q.p?.letrero ?? 16.6;
    // Con un pie en el arroyo, lo sostiene la orilla.
    g.position.set(q.planta.x - q.x, max(...[-2, 0, 2].map((d) => suelo(q.planta.x + d, z))), z);
    g.rotation.y = -0.1;
    g.scale.setScalar(0.95);
  }
  /** Si cambia de sitio, el letrero baja donde estaba y sube en el nuevo. */
  function planta(q, dt) {
    const p = q.planta, antes = p.t;
    p.t = min(1, p.t + dt / 0.5);
    if (antes < 0.5 && p.t >= 0.5) clava(q);
    q.cartel.G.scale.y = 0.95 * max(0.001, abs(p.t * 2 - 1));
  }
  function tira(q) {
    if (!q.O) return;
    para?.suelta(q);
    q.O.removeFromParent();
    q.cartel?.destruye();
    const suyos = new Set(), deTodos = new Set(Object.values(materiales()));
    // La piel de los osos y la madera de los letreros son de todos: no se tiran.
    for (const s of q.osos) s.obj.traverse((o) => { suyos.add(o); o.skeleton?.dispose(); });
    q.cartel?.G.traverse((o) => suyos.add(o));
    alQuitar?.(q.O);
    q.O.traverse((o) => { if (suyos.has(o)) return; if (o.isInstancedMesh) o.dispose(); o.skeleton?.dispose(); o.geometry?.dispose(); if (o.material && !deTodos.has(o.material) && o.material.isShaderMaterial) o.material.dispose(); });
    q.O = q.cartel = q.planta = null;
    vivos.delete(q);
  }

  // ── Qué lugares hacen falta ──
  let alcance = 30, cuadro = (_z) => 40;
  const lejosDe = (q, x) => max(0, abs(q.x - x) - q.w / 2);
  /** Los que se ven desde donde se está o hacia donde se va, del más cercano al más lejano; de paso tira los que quedaron lejos. */
  function reparte() {
    const van = [foco, meta], enTramo = (q) => tramo && q.x + q.w / 2 > tramo[0] - alcance && q.x - q.w / 2 < tramo[1] + alcance, d = (q) => (enTramo(q) ? 0 : min(...van.map((x) => lejosDe(q, x))));
    for (const q of [...vivos.keys()]) if (d(q) > alcance + 26) tira(q);
    faltan = lista.filter((q) => !vivos.has(q) && q !== obraEn?.q && d(q) < alcance).sort((a, b) => lejosDe(a, meta) - lejosDe(b, meta));
    // Y, de reserva, el que sigue a cada lado.
    if (!faltan.length && !obraEn) faltan = lista.filter((q) => !vivos.has(q) && lejosDe(q, meta) < alcance + 18);
  }
  /** Sigue armando lo que falta durante `ms` milisegundos. Devuelve si ya está todo. */
  function prepara(ms = Infinity) {
    const hasta = performance.now() + ms;
    while (obraEn || faltan.length) {
      if (!obraEn) { const q = faltan.shift(); obraEn = { q, va: arma(q) }; }
      const { q, va } = obraEn;
      if (va.next().done) { obraEn = null; G.add(q.O); vivos.set(q, true); reparte(); junta(); lumbre(); }
      if (performance.now() >= hasta) return !obraEn && !faltan.length;
    }
    return true;
  }
  /** Lo que es una sola pieza para toda la orilla: los halos de los faroles, el resplandor de la brasa y las manchas de sombra al pie de cada quien. */
  let comunes = null;
  function junta() {
    if (comunes) { comunes.removeFromParent(); comunes.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); o.material?.dispose(); }); }
    comunes = new T.Group();
    G.add(comunes);
    const l = [...vivos.keys()], hal = l.flatMap((q) => q.halos.map(([x, y, z, r]) => [q.x + x, y, z, r])), asc = l.flatMap((q) => q.ascuas), pies = l.flatMap((q) => q.osos.map(({ obj: { position: p }, alto: a }) => [q.x + p.x, p.y, p.z, a]));
    if (hal.length) comunes.add(halos(hal, '#ffb04a', 0.75));
    if (asc.length) comunes.add(halos(asc, '#ff8a2c', 0.3, { uHasta }));
    if (!pies.length) return;
    const s = sombras(pies.length), M = new T.Matrix4();
    pies.forEach(([x, y, z, a], i) => s.setMatrixAt(i, M.makeScale(a * 0.78, 1, a * 0.6).setPosition(x, y + 0.05, z)));
    comunes.add(s);
  }
  /** Las doce lámparas de la orilla son las que quedan más cerca del centro. */
  function lumbre() {
    const l = [...vivos.keys()].flatMap((q) => q.lamparas.map(([a, b, z, r]) => [q.x + a - foco, b, z, r])).sort((a, b) => abs(a[0]) - abs(b[0]));
    for (let i = 0; i < 11; i++) LAMPARAS[17 + i].set(...(l[i] ? [l[i][0] + X0, l[i][1], l[i][2] + Z0, l[i][3]] : [0, -99, 0, 1]));
    const [a, b, c, d] = yo.luz ?? [yo.x + 0.6, piso(yo.x) + 1.6, senda(yo.x) + 1.7, 4.6];
    LAMPARAS[28].set(X0 + a - foco, b, Z0 + c, d);
  }
  function coloca(x) {
    foco = x;
    G.position.x = X0 - x;
    U.uPaseo.value = X0 - x;
    lumbre();
  }
  const pasos = { anda: 0, zanco: 0 };
  /** Lleva a «Tú» al metro `x`; `anda`, de 0 (parado, mirando a la cámara) a 1; `lado`, hacia dónde va; `tranco`, lo que avanza en una zancada, si corre. */
  function ponTu(x, anda = 0, lado = 1, tranco = 0) {
    yo.zanco = (yo.zanco ?? 0) + abs(x - yo.x) / max(tranco, 1.815);
    yo.x = x;
    yo.anda = anda;
    if (!yo.oso || !lista.length) return;
    const { obj, alto: a } = yo.oso, r = Math.atan2(lado, lado * (senda(x + 0.3) - senda(x - 0.3)) / 0.6), y = rampa(piso, x, anda);
    obj.position.set(x, yo.y = y + 0.08, senda(x));
    obj.rotation.y = yo.ry = mezcla(0.55, r, anda);
    pasos.anda = anda;
    pasos.zanco = yo.zanco;
    yo.sombra.setMatrixAt(0, new T.Matrix4().makeScale(a * 0.8, 1, a * 0.62).setPosition(x, y + 0.13, senda(x)));
    yo.sombra.instanceMatrix.needsUpdate = true;
  }
  /** Hasta dónde llega lo andado. */
  function brasa(x) { yo.en = x; uHasta.value = x; }
  /** «Tú», con el traje de su última parada. */
  function viste(traje) {
    const cual = `caminante-${traje}${para?.ropa(yo.va ?? yo.x) ?? ''}`;
    yo.traje = traje;
    if (yo.cual === cual && yo.oso) return;
    yo.cual = cual;
    if (yo.oso) { yo.oso.cambia(cual); return; }
    yo.oso = oso(cual, { alto: 3.3, fase: 0.4 });
    yo.sombra = sombras(1);
    if (luzTu) { const [h, p, ...c] = luzTu, s = yo.cual.endsWith('-suelta') || yo.cual.endsWith('-echado'); (yo.oso.huesos[s && h > 18 ? 17 : h]).add(halos([p.map((x, i) => (i < 3 ? x : x * 0.033))], ...c)); }
    yo.oso.obj.traverse((o) => o.layers.set(1));
    G.add(yo.oso.obj, yo.sombra);
    ponTu(yo.x, yo.anda);
  }
  /** (667) Lo que hace donde se detiene, si el mapa tiene de eso. */
  const para = detenido({ yo, vivos, foto, en, senda, vuelve: () => ponTu(yo.x) });
  const M1 = new T.Matrix4(), M2 = new T.Matrix4(), E1 = new T.Euler(0, 0.12, 0);
  const deBanderin = (x, k = 1) => { const z = senda(x) - 1.75, e = max(0.001, k < 1 ? k + 0.16 * sin(k * PI) : 1); return M1.makeRotationFromEuler(E1).multiply(M2.makeScale(e, e, e)).setPosition(x, suelo(x, z), z); };
  function brotaBanderin(dt) {
    if (!brota || !banderas) return;
    brota.k = min(1, brota.k + dt / 0.55);
    banderas.setMatrixAt(brota.i, deBanderin(brota.x, brota.k));
    banderas.instanceMatrix.needsUpdate = true;
    if (brota.k === 1) brota = null;
  }
  function ponBanderines(l) {
    const de = l?.map((x) => x.toFixed(2)).join() ?? '';
    if (de === deBanderas) return;
    deBanderas = de;
    if (banderas) { banderas.removeFromParent(); banderas.dispose(); banderas.geometry.dispose(); banderas = null; }
    if (!l?.length) return;
    banderas = new T.InstancedMesh(banderin(), materiales().obra, l.length);
    // El que se acaba de dejar crece desde el suelo.
    const nuevo = brota === null ? -1 : l.findIndex((x) => abs(x - brota.x) < 0.02);
    brota = nuevo < 0 ? null : { ...brota, i: nuevo };
    l.forEach((x, i) => banderas.setMatrixAt(i, deBanderin(x, i === nuevo ? brota.k : 1)));
    banderas.receiveShadow = true;
    banderas.layers.set(1);
    banderas.frustumCulled = false;
    G.add(banderas);
  }

  // ── (519) El buzón, junto al letrero que se mira de cerca ──
  const buz = { o: null, q: null, carta: -1, k: 0, va: 0 };
  function ponBuzon(q, carta = 0) {
    buz.va = q ? 1 : 0;
    if (!q) return;
    if (!buz.o) { buz.o = new T.Mesh(undefined, materiales().obra); buz.o.castShadow = buz.o.receiveShadow = true; buz.o.layers.set(1); G.add(buz.o); }
    if (buz.carta !== carta) { buz.o.geometry?.dispose(); buz.o.geometry = formaBuzon(carta); buz.carta = carta; }
    const x = q.planta.x - 3.95, z = (q.p?.letrero ?? 16.6) + 0.1;
    buz.o.position.set(x, suelo(x, z) - 0.05, z);
    buz.o.rotation.y = 0.32;
  }
  function creceBuzon(dt) {
    if (!buz.o || (buz.k === buz.va && buz.o.visible === buz.va > 0)) return;
    buz.k = buz.va > buz.k ? min(1, buz.k + dt / 0.45) : max(0, buz.k - dt / 0.3);
    buz.o.visible = buz.k > 0;
    // Sube de un salto, con un rebote chico.
    const u = buz.k, e = u < 1 ? 1 - (1 - u) ** 3 + sin(u * 3.1416) * 0.08 : 1;
    buz.o.scale.set(0.031, 0.031 * max(0.001, e), 0.031);
  }
  /** El lugar de la parada `m`. */
  const deLa = (m) => lista.find((q) => q.m === m) ?? null;

  return {
    grupo: G,
    /**
     * Lo que hay en la orilla: los lugares en orden, hasta qué metro va «Tú» y dónde quedó un banderín.
     * @param {{ lugares: any[], tu: number, traje?: string, banderines?: number[] }} d @param {boolean} navidad
     */
    pon(d, navidad = false) {
      const de = JSON.stringify([d.lugares.map((q) => [q.id, q.x, q.ancho, q.region]), navidad]);
      if (de !== firma) {
        firma = de;
        // Antes del primero y después del último, prado: para que la orilla no se acabe en la pantalla.
        const l = d.lugares, a = l[0], b = l[l.length - 1], campo = (x, r, n) => ({ id: 'prado', region: r, ancho: 18, x, vuelta: n });
        // (777) La siguiente vuelta del mismo lugar conserva su siembra.
        // Si cambia la primera parada, rearmamos solo los tramos afectados.
        const primera = TALLER_ORILLA && l.find((q) => q.id === TALLER_ORILLA.orilla);
        const nueva = [...[3, 2, 1].map((n) => campo(a.x - a.ancho / 2 - 18 * n + 9, a.region, n)), ...l, ...[1, 2, 3].map((n) => campo(b.x + b.ancho / 2 + 18 * n - 9, b.region, n + 3))].map((q, i, todos) => {
          const p = LUGARES[q.id] ?? null, azar = [...`${q.id}${q.vuelta ?? ''}`].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7);
          const taller = q === primera ? TALLER_ORILLA : null;
          return { ...q, i, p, taller, w: q.ancho, x0: q.x - q.ancho / 2, azar, igual: [q.id, q.x, q.ancho, azar, navidad, !!taller, ...[-1, 0, 1].map((k) => region(todos[i + k]?.region ?? q.region).alto + (todos[i + k]?.region ?? q.region)), hito(todos[i - 1]) || hito(todos[i + 1])].join() };
        });
        // Lo que ya está armado y no cambió, se queda: al llegar a una parada solo hay que hacer la que asoma.
        const quedan = new Map([...vivos.keys(), ...(obraEn ? [obraEn.q] : [])].map((q) => [q.igual, q]));
        lista = nueva.map((q) => { const ya = quedan.get(q.igual); if (!ya) return q; quedan.delete(q.igual); return Object.assign(ya, q); });
        for (const q of quedan.values()) tira(q);
        if (obraEn && !lista.includes(obraEn.q)) obraEn = null;
        nav = navidad;
        cerca1 = null;
        deBanderas = '';
        for (const q of vivos.keys()) if (q.nombre) ponCartel(q);
        junta();
      } else {
        const con = new Map(d.lugares.map((q) => [q.x, q]));
        for (const q of lista) { const n = con.get(q.x); if (n) { Object.assign(q, n); if (vivos.has(q)) ponCartel(q); } }
      }
      sigue = lista.find((q) => q.nombre && !q.hecho) ?? null;
      const junto = abs(yo.x - yo.en) < 0.01; // de noche puede estar junto a su carpa
      brasa(d.tu);
      if (junto || !yo.oso) ponTu(d.tu, yo.anda);
      if (d.traje) viste(d.traje);
      ponBanderines(d.banderines);
      reparte();
    },
    /** Los lugares, con lo que mide y dónde queda cada uno. */
    get lista() { return lista; },
    suelo, piso, senda, prepara, coloca, brasa,
    /** Las lámparas, otra vez: cambió la de «Tú». */
    alumbra: lumbre,
    /** (521) El lugar al que se acaba de llegar (su parada) o `null`: su letrero va junto a «Tú». */
    llego(m) { llegada = m == null ? null : deLa(m); },
    /** Esta noche se acampa: el metro de «Tú» y a cuántos de él va el letrero, o nulo. */
    acampa(c) { if (String(c) === String(campo)) return; campo = c; for (const q of vivos.keys()) if (q.nombre) ponCartel(q); },
    /** Los letreros se quedan donde están, aunque «Tú» se mueva. */
    sujeta(si) { sujetos = si; },
    /** Los metros que se van a recorrer: sus lugares se arman antes. `null`, ninguno. */
    recorre(t) { tramo = t; yo.va = t?.[1] ?? null; if (para && yo.traje) viste(yo.traje); reparte(); },
    /** «Tú» pasó por la parada `m`: su letrero dice lo nuevo. */
    pasa(m, cara) { const q = deLa(m); if (!q) return; Object.assign(q, cara); if (vivos.has(q)) ponCartel(q); },
    /** El banderín del metro `x` acaba de plantarse. */
    estrena(x) { brota = { x, k: 0 }; },
    /** (667) Dónde se paran los tres a saludar en el metro `x`, si el lugar pide otros sitios: sobre un puente, los de siempre caen al agua. */
    saludan: (x) => lista.find((q) => q.p?.saludan && abs(q.x - x) < 8)?.p.saludan,
    /** El último lugar al que se llegó, y en qué metro se acampa junto a él. */
    get alcanzado() { const q = alcanzado(); return q ? { m: q.m, x: campoDe(q) } : null; },
    get foco() { return foco; },
    ponTu, viste,
    get tu() { return yo; },
    /** (667) Si «Tú» no está en su metro porque hace algo en la parada. */
    get ocupado() { return para?.ocupado ?? false; },
    /** Lo que mira la cámara: con esto se ponen los letreros. `cabe`: cuánto cabe a cada lado del centro. */
    encuadra(x, cabe) { mira.x = x; mira.cabe = cabe; for (const q of vivos.keys()) if (q.nombre) ponCartel(q); },
    /** Pide lo que se ve alrededor del metro `x`, `r` metros a cada lado. `cabe(z)`: cuántos se ven a esa distancia de la cámara. */
    pide(x, r, cabe) { meta = x; if (r) alcance = r; if (cabe) cuadro = cabe; reparte(); },
    /** Si ya está lo que se ve alrededor de `x`. */
    listo: (x = meta) => lista.length > 0 && lista.every((q) => vivos.has(q) || lejosDe(q, x) >= alcance),
    /** Los colores del agua, según la hora. */
    luz(h) { AG.a.value.copy(h.agua); AG.b.value.copy(h.aguaBaja); AG.luz.value.copy(h.brillo); },
    /** Un punto de la orilla en el mundo: el metro `x`, `z` hacia la cámara y `y` metros sobre el suelo. */
    enMundo: (x, z = senda(x), y = 0) => new T.Vector3(X0 + x - foco, (z === undefined ? piso(x) : suelo(x, z)) + y, Z0 + z),
    alto,
    /** Mueve a la gente, la rueda y lo demás; solo de los lugares que caen en el cuadro. */
    mueve(t, dt, op = {}) {
      if (!G.visible) { para?.deja(); return; }
      laHora = op.hora ?? laHora;
      if (comunes) for (const o of comunes.children) if (!o.isInstancedMesh) o.visible = U.uFaroles.value > 0.01;
      creceBuzon(dt);
      brotaBanderin(dt);
      const hace = yo.hace = para?.mueve(t, dt, op);
      // Con lluvia, el capote; no cuando se sienta o se acuesta a hacer algo.
      if (yo.oso) { const deUna = foto || !yo.capote; yo.cubre = (yo.capote ??= conCapote((k) => yo.oso.viste('capote', k)))(Boolean(op.llueve) && !para?.ocupado, dt, deUna); }
      yo.oso?.anima(t, (yo.llegada ??= alLlegar())(t, pasos, { ...pasos, ...(yo.pose || hace ? { ...hace, ...(hace?.manos ? null : yo.pose?.(t)) } : null), acompanado: op.acompanado, cubre: yo.cubre }, hace && { manos: 1 }));
      if (para && yo.oso) { para.arregla(dt); yo.libre = para.libre; }
      for (const q of vivos.keys()) {
        q.O.visible = lejosDe(q, foco) < alcance;
        if (!q.O.visible) continue;
        // El que ya no entra en el cuadro deja su sombra solo si la luz la trae hacia adentro.
        const sombra = lejosDe(q, foco) < alcance - 4 || !op.luz || (q.x - foco) * op.luz > 0;
        if (q.sombra !== sombra) { q.sombra = sombra; q.O.traverse((o) => { if (o.castShadow || o.userData.apagada) { o.castShadow = sombra; o.userData.apagada = !sombra; } }); }
        // Quien queda fuera del cuadro no se dibuja, y su sombra tampoco.
        for (const s of q.osos) s.obj.visible = abs(q.x + s.obj.position.x - foco) < cuadro(s.obj.position.z);
        for (const f of q.vive) f(t, dt);
        q.cartel?.mueve(dt);
        if (q.planta?.t < 1) planta(q, dt);
        for (const o of q.brasas) o.visible = q.x0 < uHasta.value + 1;
      }
    },
    /** El letrero de un lugar. */
    cartel: (i) => lista[i]?.cartel ?? null,
    /** El de la parada `m`: en qué metro está plantado, a qué distancia y sus dos caras; `null` si aún no se arma. */
    letrero(m) { const q = deLa(m); return q?.planta ? { x: q.planta.x, z: q.p?.letrero ?? 16.6, quieto: q.planta.t === 1, cara: q.cartel.cara, voltea: q.cartel.voltea } : null; },
    /** Saca el buzón junto al letrero de la parada `m`, o lo recoge con `null`. `carta`: 1, si ya hay una esperando. */
    ponBuzon: (m, carta) => ponBuzon(m === null ? null : deLa(m), carta),
    get buzon() { return buz.k === 1 ? buz.o.position : null; },
    get cuenta() { return { vivos: vivos.size, faltan: faltan.length + (obraEn ? 1 : 0) }; },
    destruye() {
      for (const q of [...vivos.keys()]) tira(q);
      if (obraEn) tira(obraEn.q);
      ponBanderines([]);
      junta();
      for (const m of Object.values(MAT ?? {})) m.dispose(); // (812) son de todos los valles: sin esto recuerdan el motor que los pintó
    },
  };
}
