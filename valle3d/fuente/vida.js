// Quién vive dónde y qué hace. Todo sale del tiempo: no hay estado que guardar ni que se desordene.
import { ElMasChico } from '../../app/static/hermanos-3d.js';
import * as T from 'three';
import { LLEVA, talla } from '../../app/static/escuela-3d.js';
import { antesDeIr } from './camina.js';
import { brillo, halos } from './camino.js';
import { alLlegar, conCapote, luzTu } from './tu-mapa.js';
import { corre, descorre } from './cede.js';
import { duerme } from './madruga.js';
import { juego } from './detalles.js';
import { TOMA } from './gestos.js';
import { enCampamento } from './gestos-mundo.js';
import { MUELLE } from './laguna.js';
import { mate, U } from './materiales.js';
import { ALZA, FAROLITO, PISA, SOMBRAS } from './mundo.js';
import { oso } from './osos.js';
import { PISO } from './pueblo.js';
import { rellanos, rumbo } from './terreno.js';
import { Modelo, paso, tope, volteador } from './util.js';

/** (760) Cómo se llama cada quien. El más chico todavía no tiene nombre: cuando lo tenga, se cambia aquí y en ningún otro lado. */
export const NOMBRE = { peluche: 'Puppy', peque: ElMasChico, farolero: 'El farolero', rey: 'El rey', 'rey-trono': 'El rey', inventor: 'El inventor', visor: 'El del visor', martillo: 'El del martillo', armadura: 'El de la armadura', trepa: 'El que trepa', hechicero: 'El hechicero', disfraz: '¿La panadera?', garras: 'El de las garras', escudo: 'El del escudo', cuernos: 'El de los cuernos', forastera: 'La maestra de visita', sombrerero: 'El sombrerero', guia: 'El guía', camisita: 'El de la camisita', chiquitin: 'El chiquitín', tu: 'Tú', panadera: 'La panadera', abuela: 'La abuela', pescador: 'El pescador', globero: 'El globero', maestra: 'La maestra', musico: 'El músico', osezna: 'La osezna', osezno: 'El osezno', reina: 'La reina', pescalibros: 'El que pesca libros', ronda: 'La escudera y su caracol', aguadora: 'La aguadora', vidriera: 'La vidriera', cantero: 'El cantero', colmenera: 'La colmenera', heraldo: 'El heraldo', juglar: 'El juglar', halconera: 'La halconera', cuidadora: 'La cuidadora', nidera: 'La nidera', coralero: 'El coralero', buza: 'La buza', caracolero: 'El caracolero', lanchero: 'El lanchero', redera: 'La redera', coquera: 'La coquera', vidriero: 'El vidriero', surfito: 'El de la tabla', maria: 'La osezna, de María', jose: 'El osezno, de José', cartero: 'El cartero', dama: 'La del aniversario', galan: 'El del aniversario' };
const vuelta = (l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, PISO, z)), true, 'centripetal');
// (817) Da la vuelta antes de la maceta y del portal: en diciembre los atravesaba.
const RUTA_CARTERO = vuelta([[-28.0, 105.9], [-30.0, 104.5], [-34, 104.1], [-38.6, 105.4], [-38.4, 108.2], [-34, 108.4], [-30.2, 108.3], [-28.3, 107.3]]);
const RUTA_FUENTE = vuelta(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.2832; return [-45.7 + Math.cos(a) * 4.7, 104.2 + Math.sin(a) * 4.1]; }));
/** (733) Los ratos en que los oseznos corren por la fuente, y el cachorrito con ellos. */
export const CORREN = new Set(['', 'recalentado', 'tamales', 'compras', 'limpia', 'reparte', 'anden', 'fresco', 'sombra', 'reparten', 'arribaCartas']);

/** Lo que dura una mirada, en segundos. */
const MIRADA = 4;
/** Sombras de contacto: una mancha suave bajo cada quien, para que nadie parezca flotar. */
export function sombras(n) {
  const S = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vQ; void main(){ vQ = uv*2. - 1.; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(.10,.07,.12, .40*pow(max(1. - r, 0.), 1.2) + .34*smoothstep(.62, .12, length((vec2(abs(vQ.x), vQ.y) - vec2(.24, .06))*vec2(1.25, 1.)))); }', // (870) y más honda bajo cada pie
  }), n);
  S.frustumCulled = false;
  S.layers.set(1);
  S.renderOrder = 2;
  return S;
}

export function vida() {
  const G = new T.Group(), todos = [], o = rellanos.osos;
  /** Cuántos caben a la vez: los de siempre y los invitados (María y José en la posada, y los novios). */
  const CABEN = SOMBRAS;
  const pon = (quien, x, y, z, op, hace) => {
    const s = (op.arma ?? oso)(quien, { fase: todos.length * 1.37 + 0.4, ...op });
    s.obj.position.set(x, y, z);
    s.obj.rotation.y = op.ry ?? 0;
    s.nombre = NOMBRE[quien];
    s.hace = hace;
    s.toque = -9;
    s.mirado = -9;
    s.casa = { p: s.obj.position.clone(), ry: s.obj.rotation.y, hace };
    s.crecio = 1;
    G.add(s.obj);
    todos.push(s);
    return s;
  };
  // Cada tanto, un saludo. `cada` son segundos y `desde`, cuándo le toca.
  const saludo = (cada, desde, brazo = -1) => (t) => {
    const u = (((t - desde) % cada) + cada) % cada;
    return { saluda: paso(0, 0.5, u) * (1 - paso(2.7, 3.3, u)), brazo };
  };
  const brinco = (cada, desde) => (t) => {
    const u = (((t - desde) % cada) + cada) % cada;
    return { brinca: u < 1.2 ? (u % 0.6) / 0.6 : 0 };
  };
  // La cumbre.
  pon('guia', o.x + 0.25, o.y, o.z - 1.3, { alto: 6.7, ry: -0.06 }, saludo(17, 1.5));
  // Con nieve arriba, estos dos se tiran bolas de cuando en cuando y el guía las mira pasar (detalles.js: `juego`).
  const conNieve = (quien, i, hace) => (t) => {
    const n = juego.de(quien, t);
    if (!n) return hace(t);
    const m = [null, null], abre = n.toca * 0.8;
    m[i] = { capas: [[TOMA.brindis, n.arma], [TOMA.vaso, n.tira]] };
    return n.toca ? { manos: [{ capas: [[TOMA.abre, abre]] }, { capas: [[TOMA.abre, abre]] }], mece: n.toca * Math.sin(t * 13) * 0.7, cielo: 0.35 * n.toca } : { manos: m, gira: (i ? 0.5 : -0.5) * Math.max(n.arma, n.tira) };
  };
  pon('camisita', o.x - 3.05, o.y, o.z + 0.35, { alto: 5.4, ry: 0.12 }, conNieve('camisita', 1, saludo(17, 7)));
  pon('chiquitin', o.x + 3.05, o.y, o.z + 0.45, { alto: 4.5, ry: -0.2 }, conNieve('chiquitin', 0, saludo(17, 12.5, 1)));
  // «Tú», donde acaba lo recorrido.
  const quieto = saludo(13, 4), sube = { anda: 0, zanco: 0 }, mira = volteador(), llegada = alLlegar();
  const yo = pon('tu', 0, 0, 0, { alto: 7.6, ry: 0.26, cabeza: -0.16 }, (t, q) => {
    // En algún mundo, parado en un campamento hace algo suyo; `va`, lo que le queda de eso al echar a andar.
    const de = quieto(t), c = enCampamento(U.uTu.value, t, q, sube.anda, de);
    return Object.assign(llegada(t, sube, sube.anda > 0.01 ? { ...sube, ...c?.va } : { ...de, ...c }, c), { acompanado, arrima, cubre, ...sube.cara });
  });
  // El pueblo.
  const A = 3.55, N = talla('2026-12-24');
  pon('panadera', -33.4, PISO, 97.6, { alto: A, ry: 0.06 }, brinco(15, 6));
  pon('abuela', -38.8, PISO, 97.9, { alto: A * 0.9, ry: -0.1 }, saludo(19, 9));
  pon('globero', -25.9, PISO, 101.2, { alto: A, ry: -0.1 }, saludo(16, 2));
  pon('maestra', -21.7, PISO, 100.2, { alto: A * 0.96, ry: -0.28 }, () => ({}));
  // Cada canción dura un minuto; antes de la siguiente, afina.
  pon('musico', -52.4, PISO, 101.2, { alto: A, ry: 0.3 }, (t) => { const u = (t + 40) % 66, k = paso(0, 0.7, u) * (1 - paso(5.4, 6.1, u)); return { toca: k > 0.02 ? 0 : 1, afina: k, mece: (1 - k) * Math.sin(t * 2.6) }; });
  pon('pescador', MUELLE.x, MUELLE.y, MUELLE.z - 0.1, { alto: A, ry: -0.35 }, saludo(21, 11, -1));
  /** Una vez sí y otra no, en lugar de saludar se sacude los zapatos: primero uno y después el otro. */
  const alSacudir = (w) => { const a = paso(0.7, 1.05, w) * (1 - paso(1.85, 2.15, w)), b = paso(2.15, 2.5, w) * (1 - paso(3.3, 3.6, w)); return { sacude: Math.max(a, b), pata: w < 2.15 ? 0 : 1, baja: 1.1 * paso(0.5, 0.9, w) * (1 - paso(3.4, 3.8, w)) }; };
  // Los que caminan: andan, se paran a saludar mirando a la cámara y siguen.
  const paseo = (ruta, { vel, paradas, pausa, zancada, desde = 0, trote, brinca, sacude, delante = 0, para = 0.043 }) => { // `para`: en qué parte de cada tramo se queda; el del cartero cae donde no le tapa la cara a nadie (645)
    const L = ruta.getLength(), tramo = L / paradas, anda = tramo / vel, ciclo = anda + pausa;
    const hace = (t, s) => {
      const v = t + desde, k = Math.floor(v / ciclo), u = v - k * ciclo, f = Math.min(1, u / anda), e = (f < 0.08 ? (f * f) / 0.16 : f > 0.92 ? 0.92 - ((1 - f) ** 2) / 0.16 : f - 0.04) / 0.92, dist = (k + e + para) * tramo + delante; // arranca y frena sin saltos
      const q = (((dist / L) % 1) + 1) % 1, p = ruta.getPointAt(q), d = ruta.getTangentAt(q), parado = paso(anda - 0.2, anda + 0.6, u) * (1 - paso(ciclo - 0.8, ciclo, u)), w = u - anda;
      s.obj.position.set(p.x, PISO, p.z);
      // Al pararse gira hacia quien mira.
      let r = Math.atan2(d.x, d.z);
      if (r > Math.PI) r -= 2 * Math.PI;
      s.obj.rotation.y = r * (1 - parado) + -0.12 * parado;
      // Se voltea dando pasitos, no como en una peana.
      const pasitos = 4 * parado * (1 - parado) * Math.min(1, Math.abs(r + 0.12) / 1.4), avance = Math.min(1, f * 14, (1 - f) * 14), andando = avance + (1 - avance) * 0.45 * pasitos, sal = paso(0.4, 0.8, w) * (1 - paso(pausa - 1.1, pausa - 0.6, w));
      // Mira hacia donde sigue y se encoge un poco antes de salir; y al llegar, la cara se vuelve antes que el cuerpo.
      const n = u < 0.8 ? -u : ciclo - u, { gira } = antesDeIr(r + 0.12, n - 0.35), { prepara } = antesDeIr(0, n), llega = paso(anda - 0.55, anda - 0.15, u) * (1 - paso(anda + 0.1, anda + 0.6, u));
      // Cinco brincos completos sin cortar el último al volverse.
      const salto = w - (trote ? 0.35 : 0.6), ritmo = trote ? 0.65 : 0.62;
      return { ronda: trote, zancadaTrote: trote ? zancada * s.crecio * 100 / s.alto : 0, gira: gira - Math.max(-0.7, Math.min(0.7, r + 0.12)) * llega, prepara, anda: trote ? andando * 0.72 : andando, zanco: dist / (zancada * s.crecio) + (r * parado * 0.5) / Math.PI, ...(brinca ? { brinca: salto > 0 && (trote ? salto < 5 * ritmo : w < pausa - 0.95) ? (salto % ritmo) / ritmo : 0 } : sacude && k % 2 ? alSacudir(w) : { saluda: sal, brazo: -1 }) };
    };
    // Por dónde va, sin moverlo: para el perro que lo sigue (mascotas.js).
    hace.vuelta = ciclo * paradas;
    /** En qué va: la carrera `k`, sus segundos `u`, y de ellos, los que `anda`; lo demás es la `pausa`. (733) */
    hace.en = (t) => { const v = t + desde, k = Math.floor(v / ciclo); return { k, u: v - k * ciclo, anda, pausa, ciclo }; };
    hace.donde = (t) => {
      const v = t + desde, k = Math.floor(v / ciclo), u = v - k * ciclo, f = Math.min(1, u / anda), e = (f < 0.08 ? (f * f) / 0.16 : f > 0.92 ? 0.92 - ((1 - f) ** 2) / 0.16 : f - 0.04) / 0.92, q = ((((k + e + para) * tramo + delante) / L % 1) + 1) % 1;
      const p = ruta.getPointAt(q), d = ruta.getTangentAt(q);
      return { x: p.x, z: p.z, dx: d.x, dz: d.z, parado: paso(anda - 0.2, anda + 0.6, u) * (1 - paso(ciclo - 0.8, ciclo, u)) };
    };
    return hace;
  };
  const reparto = pon('cartero', 0, 0, 0, { alto: A }, paseo(RUTA_CARTERO, { vel: 1.75, paradas: 2, pausa: 4.6, zancada: 2.0, desde: 4, sacude: true, para: 0.12 }));
  pon('osezna', 0, 0, 0, { alto: N }, paseo(RUTA_FUENTE, { vel: 2.9, paradas: 1.5, pausa: 4.2, zancada: 2.1, trote: true, desde: 8.6, brinca: true, delante: 5.2 }));
  pon('osezno', 0, 0, 0, { alto: N * 1.04 }, paseo(RUTA_FUENTE, { vel: 2.9, paradas: 1.5, pausa: 4.2, zancada: 2.1, trote: true, desde: 7.9 }));

  // De noche, «Tú» lleva su luz, en el hueso de lo que alumbra: la del casco, la del libro o la del hilo.
  if (luzTu) { const [h, p, ...c] = luzTu; yo.huesos[h].add(halos([p.map((x, i) => (i < 3 ? x : x * 0.076))], ...c)); }
  // El farolito de la cumbre y una sombra de contacto bajo cada uno.
  const m = new Modelo(), v = new Modelo(), fx = o.x - 0.9, fz = o.z + FAROLITO;
  m.cil(0.34, 0.34, 0.14, '#22323f', { x: fx, y: o.y + 0.07, z: fz, n: 10 }).cil(0.36, 0.12, 0.26, '#22323f', { x: fx, y: o.y + 0.86, z: fz, n: 10 }).tubo([[fx - 0.24, o.y + 0.9, fz], [fx, o.y + 1.32, fz], [fx + 0.24, o.y + 0.9, fz]], 0.035, '#22323f', { n: 5 });
  v.cil(0.25, 0.25, 0.6, '#fff3d0', { x: fx, y: o.y + 0.43, z: fz, n: 12 });
  const far = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
  far.castShadow = true;
  G.add(far, luz, halos([[fx, o.y + 0.45, fz, 3.4]], '#ffb04a', 0.55));
  const S = sombras(CABEN), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < CABEN; i++) S.setMatrixAt(i, NADA);
  G.add(S);

  // Las doce: miran al cielo y levantan los brazos por turnos. Quien lleva algo en la mano levanta la otra, o solo brinca; en la cumbre, los dos de los lados, el de afuera: el otro le tapaba la cara al guía.
  const BRAZOS = { guia: 0, camisita: -1, chiquitin: 1, tu: -1, abuela: -1, globero: -1, cartero: -1, pescador: -1, osezna: 0, osezno: -1 };
  let doce = false;
  const enFiesta = (t, s, i, h) => {
    const u = (t * 0.31 + i * 0.37) % 1, arriba = paso(0.08, 0.2, u) * (1 - paso(0.66, 0.8, u)), q = (t * 1.55 + i * 0.29) % 1;
    if (h.propio) return;
    h.cielo = 1 - (h.anda ?? 0);
    if (s.quien in BRAZOS && !h.anda) Object.assign(h, { saluda: Math.max(arriba, h.saluda ?? 0), brazo: BRAZOS[s.quien] });
    if (!h.anda && !h.toca && !['guia', 'camisita', 'chiquitin', 'tu', 'pescador'].includes(s.quien)) h.brinca = u > 0.2 && u < 0.66 ? q : 0;
  };
  const centro = new T.Vector3();
  /** Nadie se voltea de un tirón: si de un cuadro a otro el giro cambia de golpe (una esquina cerrada, otro papel), lo que falte se reparte (gestos.js: `enlaza`). */
  const vuelta = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
  function voltea(s, t, precarga = false) {
    const y = s.obj.rotation.y, g = s.giro ??= { t: -99, va: y, v: 0, sale: y, vs: 0, d: 0, ini: -99, dura: 1 }, dt = t - g.t;
    if (dt === 0 && s.alla) { s.obj.rotation.y = g.sale; return; } // el mismo instante otra vez: como iba
    if (dt > 0 && dt < 0.2 && s.alla) {
      const paso1 = vuelta(y - g.va);
      if (!precarga && Math.abs(paso1 - g.v * dt) > 0.13 + 9 * dt * dt) { g.d = vuelta(g.sale + g.vs * dt - y); g.ini = t; g.dura = 0.3 + 0.12 * Math.abs(g.d); g.v = 0; } else g.v = paso1 / dt;
    } else { g.ini = -99; g.v = 0; g.sale = y; }
    g.t = t;
    g.va = y;
    const sale = y + g.d * (1 - paso(0, 1, (t - g.ini) / g.dura));
    g.vs = dt > 0 && dt < 0.2 ? vuelta(sale - g.sale) / dt : 0;
    g.sale = s.obj.rotation.y = sale;
    s.alla = true;
  }
  let abrigo = null, aPie = false, capote = null, mojado = false, cubre = 0, acompanado = false, arrima = false, lleva = '', puesto = 'tren', deHoy = '2026-12-24';
  return {
    festeja(si) { doce = si; },
    /** La ropa de Navidad: gorro para dos y bufanda para casi todos. */
    abriga(si) {
      if (!si) return abrigo?.forEach((p) => { p.visible = false; });
      const de = (q) => todos.find((s) => s.quien === q), R = '#d9382f', B = '#fff1dc', V = '#2f8f5b';
      abrigo ??= [de('guia').viste('gorro'), de('osezno').viste('gorro'), de('camisita').viste('bufanda', R, B), de('chiquitin').viste('bufanda', V, B), de('tu').viste('bufanda', R, B), de('osezna').viste('bufanda', V, B), de('pescador').viste('bufanda', R, B), de('abuela').viste('bufanda', R, B)];
      abrigo.forEach((p) => { p.visible = true; });
    },
    grupo: G, todos,
    /** «Tú» se pone el capote mientras llueve. */
    llueve(si, dt = 1, deUna = false) {
      capote ??= conCapote((k) => yo.viste('capote', k));
      const ya = (cubre = capote(si, dt, deUna)) === 1;
      if (ya !== mojado) { mojado = ya; this.vistelo(); }
    },
    /** Quiénes andan cerca de «Tú»: con alguien junto, lo que flota se aparta y la vara no apunta a quien tiene a la izquierda. */
    acompana(quienes) {
      const { position: o, rotation: { y } } = yo.obj;
      acompanado = arrima = false;
      for (const { p: [x, , z] } of quienes) { const a = x - o.x, b = z - o.z, d = Math.hypot(a, b); if (d < 21) acompanado = true; if (d < 11 && a * Math.cos(y) - b * Math.sin(y) > 0) arrima = true; }
    },
    /** (570) Los oseznos, de la talla que tienen ese día; María y José, también. */
    crecen(f) {
      deHoy = f;
      for (const s of todos) if (LLEVA[s.quien]) { s.alto = talla(f) * LLEVA[s.quien]; s.crecio = s.alto / (N * LLEVA[s.quien]); s.obj.scale.setScalar(s.alto / 100); }
    },
    /** Por dónde va el cartero en su paseo, y cada cuánto da la vuelta. */
    cartero: { cartero: reparto.casa.hace.donde, vuelta: reparto.casa.hace.vuelta },
    /** Otro que corra con los oseznos alrededor de la fuente (peluche-juega.js). */
    ronda: (op) => paseo(RUTA_FUENTE, { vel: 2.9, paradas: 1.5, pausa: 4.2, ...op }),
    /** Un invitado: solo está en su momento (momentos.js). El que ya vino es el mismo. */
    suma: (quien, op) => { const ya = todos.find((s) => s.quien === quien); if (ya) return ya; const s = pon(quien, 0, -99, 0, LLEVA[quien] ? { ...op, alto: talla(deHoy) * LLEVA[quien] } : op, () => ({})); s.casa = null; s.obj.visible = false; return s; },
    faroles: [[fx, o.y + 0.9, fz + 0.4, 8], [0, -99, 0, 7]],
    /** Coloca a «Tú» en su punto del camino. `anda`, de 0 a 1: quieto y mirando, o por donde va el camino; `baja`, camino abajo; `frente`, hacia dónde se queda mirando; `cara`, a dónde voltea la cabeza: { gira, cielo }. */
    ponTu({ p, s }, anda = 0, baja = false, frente = 0.26, cara = null) {
      yo.obj.position.set(p.x, p.y + 0.22 + PISA(s) + ALZA(s), p.z);
      yo.obj.rotation.y = yo.ve = mira(rumbo(s) + (baja ? Math.PI : 0), anda, frente); // `ve`: hacia dónde va a quedar; `voltea` lo alcanza poco a poco, y sin esto se quedaba a medias al llegar
      sube.anda = anda;
      sube.baja = baja;
      sube.zanco = (baja ? -s : s) / 4.2;
      sube.cara = cara;
    },
    /** El traje de la última parada. */
    vistelo(traje) { if (traje) lleva = traje; const q = mojado ? ':' : lleva; if (q && q !== puesto) yo.cambia(`${aPie ? 'caminante' : 'tu'}-${puesto = q}`); },
    /** (809) Sin su disco, para que se le vean los pasos; o con él. */
    apie(si) { if (si === aPie) return; aPie = si; puesto = ''; this.vistelo(); },
    /** El centro de la cabeza, para tocarlo o rotularlo. */
    cabeza: (s, alza = 0.72) => centro.copy(s.obj.position).setY(s.obj.position.y + s.alto * alza),
    anima(t, mira, quieto, ojo) {
      todos.forEach((s, i) => {
        if (!s.obj.visible) { const q = s.suplente?.pisa; S.setMatrixAt(i, q?.r ? M.makeScale(q.r, 1, q.r * 0.92).setPosition(q.x, q.y, q.z) : NADA); s.alla = false; return; } // `suplente`: quien hoy va por él (tres.js)
        if (s.aun && duerme(s, t)) { S.setMatrixAt(i, NADA); s.alla = false; return; } // (813) aún no sale de su casa
        descorre(s);
        if (s.ve !== undefined) s.obj.rotation.y = s.ve;
        const h = (s.suple ?? s.hace)(t, s), w = t - s.toque; // `suple`: lo que hace mientras juega con alguien (pesca.js)
        // Al entrar en plena ronda, reconstruye el apoyo y el giro desde
        // el mismo camino. Solo se dibuja el instante solicitado.
        if (h.zancadaTrote && (!s.alla || t < s.giro.t || t - s.giro.t >= 0.2)) {
          for (let j = 5; j; j--) {
            const u = t - j / 30, antes = s.casa.hace(u, s);
            voltea(s, u, true);
            s.anima(u, antes);
          }
          s.casa.hace(t, s);
        }
        voltea(s, t);
        corre(s, t, h);
        // Si alguien lo toca, deja lo que hace y saluda.
        if (w >= 0 && w < 2.6 && !quieto) {
          const k = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w));
          if (!h.toca && !h.manos && s.quien !== 'maestra' && s.quien !== 'panadera') h.saluda = Math.max(h.saluda ?? 0, k);
          h.brinca = w < 1.1 && !h.anda ? (w % 0.55) / 0.55 : h.brinca;
          h.brazo ??= -1;
        }
        // (681) En la tele, cuando la cámara viene a verlo: la patita en alto y abierta todo el rato que se lee la cifra. La mece, la deja arriba un momento y la vuelve a mecer.
        if (s.hola) {
          const u = t - s.hola[0], k = paso(0, 0.6, u) * (1 - paso(0, 0.6, t - s.hola[1])), r = u % 3.1;
          Object.assign(h, { saluda: Math.max(h.saluda ?? 0, k), brazo: -1, aparta: 1, brio: 0.15 + 0.85 * (paso(0.2, 0.6, r) - paso(1.9, 2.4, r)) });
          s.abre(paso(0.15, 0.95, k));
          if (t > s.hola[1] + 0.6) s.hola = null;
        }
        if (doce && !quieto) enFiesta(t, s, i, h);
        // El ratón se quedó quieto encima: levanta la vista hacia quien mira y saluda con la cabeza, dos veces.
        const v = t - s.mirado;
        if (ojo && v >= 0 && v < MIRADA && !quieto && !(h.duerme > 0.5)) {
          const k = paso(0, 0.55, v) * (1 - paso(MIRADA - 0.7, MIRADA, v)), p = s.obj.position;
          let a = (Math.atan2(ojo.x - p.x, ojo.z - p.z) - s.obj.rotation.y) % 6.2832;
          if (a > Math.PI) a -= 6.2832; else if (a < -Math.PI) a += 6.2832;
          h.gira = (h.gira ?? 0) * (1 - k) + tope(a, -1.05, 1.05) * k;
          h.cielo = (h.cielo ?? 0) * (1 - k) + 0.3 * k;
          h.baja = (h.baja ?? 0) * (1 - k) + (v > 0.75 && v < 2.15 ? 1.15 * Math.sin((Math.PI * (v - 0.75)) / 0.7) ** 2 : 0) * k;
        }
        s.toca = Boolean(h.toca || h.afina); s.afina = h.afina ?? 0; s.ronda = Boolean(h.ronda);
        // (813) Quien oye la canción, mientras la tele la enseña: se mece con ella. Entra y sale despacio.
        if (s.oye) {
          const k = s.oye.k = tope(s.oye.k + tope((t < s.oye.hasta && !(h.anda > 0.1) && !h.duerme ? 1 : 0) - s.oye.k, -0.02, 0.02));
          if (k) { h.mece = (h.mece ?? 0) + 1.5 * k * Math.sin(t * 2.6 + i); h.ladea = (h.ladea ?? 0) + 0.1 * k * Math.sin(t * 2.6 + i - 0.5); } else if (t > s.oye.hasta) s.oye = null;
        }
        s.saluda = h.saluda ?? 0;
        s.anima(t, { ...h, mira });
        s.dedos?.(h.cierra, t); // (817)
        const p = s.obj.position, r = s.alto * (s.quien === 'tu' ? 0 : 0.78);
        const vive = r * (s.crece ?? 1) * (1 - (h.aire ?? 0)); // quien va en hombros no pisa el suelo; (666) la de quien vuela queda abajo: `suelo`, a qué altura
        S.setMatrixAt(i, M.makeScale(vive, 1, vive * 0.92).setPosition(p.x, (h.suelo ?? p.y) + 0.03, p.z + s.alto * 0.04));
      });
      S.instanceMatrix.needsUpdate = true;
    },
  };
}
