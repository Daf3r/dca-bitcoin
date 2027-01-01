// (807) Qué hay en el aire del valle, para que la cámara no mire a través de un árbol ni atraviese un techo. La tarjeta dibuja una vez el valle desde arriba y guarda, en cada cuadrito de unos
// treinta centímetros, dónde empieza y dónde acaba lo que hay encima del suelo. Se mira lo que hay hoy: la carpa, el nacimiento o lo que se añada mañana entra sin apuntarlo en ningún lado.
import * as T from 'three';
import { POSTES } from './luces.js';
import { altura, enLargo, largos } from './terreno.js';
import { paso } from './util.js';

const { abs, hypot, max, min, sin, PI, tan } = Math;
/** Lo que abarca: de aquí a allá, en metros, y en cuántos cuadritos. */
const X0 = -96, X1 = 84, Z0 = -34, Z1 = 146, N = 576, PASO = (X1 - X0) / N;
/** Lo más bajo que esto no estorba: una banca, unas flores, la tarima. */
const BAJO = 1.15;
/** Y hasta dónde se busca lo bajo que hay que pasar por encima (816). */
const LEJOS_BAJO = 5;
/** La fuente de la plaza: dónde está y a qué altura pisa (pueblo.js: `fuente`). */
const FUENTE = [-45.6, 104.2, 0.4];
/** Cada cuánto se vuelve a mirar, en segundos, si no ha cambiado nada en la plaza. */
const CADA = 900, PARTES = 4;
/** (818) Y al abrir, una vez más al rato: hay casas y adornos que llegan cuando el valle ya está a la vista. */
const RECIEN = 25;

/** Lo que se busca o se cuenta en cada cuadro, en milisegundos: con la pantalla a 170 cuadros por segundo, cada uno dura seis. */
const RATITO = 1.5;
/** (819) Espera `s` segundos del valle, cuadro a cuadro: para volver a buscar cuando la plaza se despeje. @param {any} v @param {number} s */
export const pausa = async (v, s) => { for (const de = v.reloj; v.reloj - de < s && !v.apagado; ) await new Promise((ya) => { v.alCuadro(ya); }); };
/** (810) Una cuenta larga, un ratito en cada cuadro: de corrido eran varias décimas de segundo en un aparato lento, y se notaba el tirón. Se detiene en cada `yield`; y si el valle se apagó, se deja ahí. Va en el mismo cuadro que el valle, sin pedir otro (montar.js: `alCuadro`). @template X @param {Generator<void, X>} va @param {any} v lo que presta el valle @returns {Promise<X>} */
export const aRatos = (va, v) => new Promise((ya, no) => {
  const sigue = () => {
    if (v.apagado) return;
    try {
      const de = performance.now();
      let q;
      do q = va.next(); while (!q.done && performance.now() - de < RATITO);
      if (q.done) ya(q.value); else v.alCuadro(sigue);
    } catch (x) { no(x); }
  };
  v.alCuadro(sigue);
});

/** Uno por valle: lo usan el paseo (actos.js) y los recuerdos (recuerdo-sitios.js). @type {WeakMap<any, any>} */
const HAY = new WeakMap();
/** @param {any} v lo que presta el valle (montar.js: `prestado`) */
export const sondea = (v) => HAY.get(v) ?? HAY.set(v, delAire(v)).get(v);
function delAire(/** @type {any} */ v) {
  /** Lo de abajo y lo de arriba de cada cuadrito. @type {Float32Array | null} */
  let sitio = null;
  let cuando = -1e9, revisado = 0, veces = 0, de = '', pide = false, van = 0, pinta = false, palo = /** @type {number[] | null} */ (null);
  /** El suelo, en una cuadrícula de un metro: no cambia, y saber su alto cuesta mucho menos que calcularlo. */
  const M = 192, suelo = new Float32Array(M * M);
  let medido = false;
  /** @type {Promise<void> | null} */
  let midiendo = null;
  const mide = () => (midiendo ??= aRatos((function* () { for (let j = 0; j < M; j++) { for (let i = 0; i < M; i++) suelo[j * M + i] = altura(X0 + ((i + 0.5) / M) * (X1 - X0), Z0 + ((j + 0.5) / M) * (Z1 - Z0)); yield; } medido = true; })(), v));
  /** (809) Lo mismo, contando el camino como suelo aunque vaya por un muro o un puente: así un arco por el que se pasa por debajo no parece un macizo. Con esto se mira a quien va por él. @type {{ suelo: Float32Array, sitio: Float32Array | null } | null} */
  let camino = null;
  /** @type {Promise<void> | null} */
  let deCamino = null;
  function* conCamino() {
    const l = new Float32Array(suelo), cerca = new Float32Array(M * M).fill(9), L = /** @type {number} */ (largos.at(-1)), R = 1.7, w = (X1 - X0) / M;
    for (let s = 0; s <= L; s += 0.4) {
      yield;
      const { p } = enLargo(s), i0 = Math.floor((p.x - R - X0) / w), j0 = Math.floor((p.z - R - Z0) / w);
      for (let j = j0; j <= j0 + 4; j++) for (let i = i0; i <= i0 + 4; i++) {
        const n = j * M + i, d = hypot(X0 + (i + 0.5) * w - p.x, Z0 + (j + 0.5) * w - p.z);
        if (i < 0 || j < 0 || i >= M || j >= M || d > R) continue;
        // De dos tramos que se cruzan, el de arriba.
        if (p.y > l[n] + 2 || (d < cerca[n] && p.y > l[n] - 2)) { l[n] = max(p.y, suelo[n]); cerca[n] = d; }
      }
    }
    return l;
  }
  /** El alto del suelo, más o menos. */
  function llano(/** @type {number} */ x, /** @type {number} */ z, suelo = /** @type {any} */ (camino).suelo) {
    const a = max(0, min(M - 1.001, ((x - X0) / (X1 - X0)) * M - 0.5)), b = max(0, min(M - 1.001, ((z - Z0) / (Z1 - Z0)) * M - 0.5)), i = a | 0, j = b | 0, u = a - i, w = b - j, n = j * M + i;
    return (suelo[n] * (1 - u) + suelo[n + 1] * u) * (1 - w) + (suelo[n + M] * (1 - u) + suelo[n + M + 1] * u) * w;
  }

  /** (809) `macizo`: desde arriba, de una torre solo se ve el techo; si tiene su base en el suelo (una cara que mira hacia abajo), es maciza hasta él, y por debajo no se ve.
   * Una pasada desde arriba, repartida en cuatro cuadros para que ninguno cargue con todo. Con MIN, de una vez queda lo más bajo y lo más alto. */
  async function dibuja(/** @type {Float32Array} */ suelo, macizo = false) {
    const { r, e } = v, cam = new T.OrthographicCamera(X0, X1, -Z0, -Z1, 1, 260), op = { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, generateMipmaps: false };
    cam.position.set(0, 200, 0);
    cam.up.set(0, 0, -1);
    cam.lookAt(0, 0, 0);
    cam.layers.enableAll();
    cam.updateMatrixWorld();
    // El suelo va en una textura chica: lo que apenas se levanta de él no cuenta.
    const uSuelo = new T.DataTexture(suelo, M, M, T.RedFormat, T.FloatType), blanco = new T.WebGLRenderTarget(N, N, op);
    uSuelo.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uSuelo: { value: uSuelo } },
      vertexShader: 'varying vec3 vP; void main(){ vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix*p;\n#endif\np = modelMatrix*p; vP = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec3 vP; uniform sampler2D uSuelo; void main(){ vec2 q = (vP.xz - vec2(${X0}., ${Z0}.))/vec2(${X1 - X0}., ${Z1 - Z0}.);
        ivec2 s = ivec2(clamp(q, 0., .999)*${M}.); if (vP.y < texelFetch(uSuelo, s, 0).r + ${BAJO}) { ${macizo ? 'if (gl_FrontFacing) discard; gl_FragColor = vec4(500., 500., -1., 1.); return;' : 'discard;'} } gl_FragColor = vec4(vP.y, -vP.y, 0., 1.); }`,
    });
    van++;
    try {
      for (let k = 0; k < PARTES; k++) {
        if (k) await new Promise((f) => { v.alCuadro(f); });
        parte(k, r, e, cam, mat, blanco);
      }
    } catch (x) { van--; throw x; }
    const crudo = new Uint16Array(N * N * 4);
    try { await r.readRenderTargetPixelsAsync(blanco, 0, 0, N, N, crudo); } finally { van--; blanco.dispose(); mat.dispose(); uSuelo.dispose(); }
    const F = T.DataUtils.fromHalfFloat, l = new Float32Array(N * N * 2);
    // La primera fila que se lee es la de abajo: la de más Z.
    await aRatos((function* () { for (let j = 0; j < N; j++) { yield; for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, b = (j * N + i) * 2, y = F(crudo[a]); l[b] = y; l[b + 1] = -F(crudo[a + 1]); if (!(y < 300) || !y) l[b] = l[b + 1] = NaN; else if (macizo && F(crudo[a + 2]) < -0.5) l[b] = -99; } } })(), v);
    return l;
  }
  /** Una de las partes de la pasada: los objetos a los que les toca. */
  function parte(/** @type {number} */ k, /** @type {any} */ r, /** @type {any} */ e, /** @type {any} */ cam, /** @type {any} */ mat, /** @type {any} */ blanco) {
    // Solo lo que tapa: ni osos, ni agua, ni luces, ni lo que se ve a través.
    /** @type {any[]} */
    const fuera = [], aire = new Set();
    // El globo, si va en el aire, tampoco: cuando se use el mapa ya estará en otro lado, y a quien viaja en él no se le vería nunca. Lo cuenta quien mira (acompana.js: `estorba`).
    if (v.globo && v.globo.position.y > altura(v.globo.position.x, v.globo.position.z) + 1.5) v.globo.traverse((/** @type {any} */ o) => { aire.add(o); });
    for (const o of e.children) if (o.userData.deToma) o.traverse((/** @type {any} */ x) => { aire.add(x); }); // (819) lo que una toma pone y quita, como el telar: el mapa dura quince minutos y ahí ya no habría nada
    v.letrero?.grupo.traverse((/** @type {any} */ o) => { aire.add(o); }); // (816) se hunde cuando la cámara sale a pasear
    e.traverseVisible((/** @type {any} */ o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      const m = [o.material].flat()[0];
      if (o.id % PARTES !== k || aire.has(o) || !o.isMesh || o.isSkinnedMesh || m.transparent || m.isShaderMaterial || !o.geometry.attributes.position || o.userData.suelo || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || m.side === T.BackSide) fuera.push(o);
    });
    const antes = { t: r.getRenderTarget(), c: r.getClearColor(new T.Color()), a: r.getClearAlpha(), limpia: r.autoClear, auto: r.shadowMap.needsUpdate, fondo: e.background, niebla: e.fog, info: { ...r.info.render } };
    for (const o of fuera) o.visible = false;
    e.overrideMaterial = mat;
    e.background = e.fog = null;
    r.shadowMap.needsUpdate = r.autoClear = false;
    pinta = true;
    try {
      r.setRenderTarget(blanco);
      r.setClearColor(new T.Color(500, 500, 500), 1);
      if (!k) r.clear();
      r.render(e, cam);
    } finally {
      pinta = false;
      e.overrideMaterial = null;
      for (const o of fuera) o.visible = true;
      e.background = antes.fondo;
      e.fog = antes.niebla;
      r.setRenderTarget(antes.t);
      r.setClearColor(antes.c, antes.a);
      r.autoClear = antes.limpia;
      r.shadowMap.needsUpdate = antes.auto;
      Object.assign(r.info.render, antes.info); // no cuenta en lo que pinta el valle
    }
  }
  /** Las dos esquinas del letrero, mientras estorba: se mira una vez en cada cuadro. @type {{ de: number, es: any }} */
  const letrero = { de: -1, es: null };
  function tabla() {
    if (letrero.de !== v.reloj) { letrero.de = v.reloj; letrero.es = v.cartero?.horas && v.letrero?.dePie ? v.letrero.caja() : null; }
    return letrero.es;
  }
  /** ¿Hay algo a esa altura? */
  function hay(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, aire = 0) {
    const i = Math.floor((x - X0) / PASO), j = Math.floor((z - Z0) / PASO), dentro = i >= 0 && j >= 0 && i < N && j < N;
    if (y < (dentro && medido ? llano(x, z, suelo) : altura(x, z)) + 0.2 + aire * 0.5) return true;
    // El palo seco del prado: es tan delgado que desde arriba casi no deja huella, y de cerca parte la pantalla en dos.
    if (palo) { const d = hypot(x - palo[0], z - palo[2]) / palo[3], h = (y - palo[1]) / palo[3]; if (h < 3.3 && d < (h > 1.7 ? 1.3 : 0.4) + aire) return true; }
    // La fuente es baja y el agua se ve a través, pero a quien está detrás solo se le ve la cabeza: la pila y, encima, los chorros. (816)
    const enPila = hypot(x - FUENTE[0], z - FUENTE[1]) - aire, sobre = y - FUENTE[2] - aire * 0.5;
    if (sobre < 3.1 && enPila < (sobre < 1 ? 2.6 : sobre < 2.1 ? 3.7 - 1.1 * sobre : 0.65)) return true;
    // Y el letrero, si espera la carta del cartero: con la cámara de paseo está hundido, pero entonces no. (816)
    const t = tabla();
    if (t && x > t[0].x - aire && x < t[1].x + aire && abs(z - t[0].z) < 0.5 + aire && y < t[1].y + aire) return true;
    if (!sitio || !dentro) return false;
    const b = (j * N + i) * 2;
    return y > sitio[b] - aire && y < sitio[b + 1] + aire;
  }
  /** (816) A qué altura hay que pasar por ahí para no rozar lo bajo que haya alrededor (una mata, unos cristales); si no hay nada, `-Infinity`. Lo de más lejos cuenta cada vez menos: se empieza a subir antes de llegar. */
  function encimaDe(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, aire = 1.9, bajo = 3.6) {
    if (Math.abs(v.reloj - revisado) > 1) lista(v.momento); // (818) quien ya anda de paseo también se entera de lo que acaban de poner
    let sube = 0;
    if (!medido || !sitio) return sube;
    const i0 = Math.floor((x - X0) / PASO), j0 = Math.floor((z - Z0) / PASO), n = Math.ceil(LEJOS_BAJO / PASO);
    for (let j = max(0, j0 - n); j <= min(N - 1, j0 + n); j++) for (let i = max(0, i0 - n); i <= min(N - 1, i0 + n); i++) {
      const alto = sitio[(j * N + i) * 2 + 1], falta = alto + aire - y;
      if (!(falta > sube)) continue;
      const a = X0 + (i + 0.5) * PASO, b = Z0 + (j + 0.5) * PASO, d = hypot(a - x, b - z);
      if (d < LEJOS_BAJO && alto < llano(a, b, suelo) + bajo) sube = max(sube, falta * (1 - paso(2.6, LEJOS_BAJO, d)));
    }
    return sube;
  }
  /** Lo prepara si hace falta; dice si ya se puede usar. `que`: lo que pasa en la plaza, que es lo que cambia lo que hay. */
  function lista(/** @type {string} */ que) {
    palo = v.palo ?? null;
    revisado = v.reloj;
    // (818) El nombre no basta: al abrir, o al pasar de una cosa a otra, lo que va en la plaza se pone después, y la cámara no sabía que ahí había una ventana de tres metros. Mientras van de camino sirve el de antes, y se rehace una sola vez, al llegar.
    if (!pide && !(sitio && v.mom?.deCamino)) {
      que += ` ${v.mom?.estorbos.length ?? ''}`;
      if (que !== de || v.reloj - cuando > (veces < 2 ? RECIEN : CADA) || v.reloj < cuando) { pide = true; veces++; de = que; cuando = v.reloj; mide().then(() => dibuja(suelo)).then((l) => { sitio = l; }, () => { sitio = null; }).finally(() => { pide = false; }); }
    }
    return !pide || Boolean(sitio); // mientras se rehace, sirve el de antes
  }
  const VUELTA = Array.from({ length: 8 }, (_, i) => [sin((i * PI) / 4), Math.cos((i * PI) / 4)]);
  /** ¿Cabe la cámara ahí, con ese aire alrededor? */
  const libre = (/** @type {any} */ p, /** @type {number} */ aire) => !hay(p.x, p.y, p.z, aire) && VUELTA.every(([a, b]) => !hay(p.x + a * aire, p.y, p.z + b * aire, aire * 0.5));
  /** (819) ¿Tiene todo a más de `aire`? Mira cada pedazo que lo rodea y no ocho puntos: entre uno y otro se colaban la veleta de la escuela y la estrella del árbol. */
  function holgada(/** @type {any} */ p, /** @type {number} */ aire) {
    if (!libre(p, min(aire, 1.9))) return false;
    if (!sitio) return true;
    const i0 = Math.floor((p.x - X0) / PASO), j0 = Math.floor((p.z - Z0) / PASO), n = Math.ceil(aire / PASO);
    for (let j = max(0, j0 - n); j <= min(N - 1, j0 + n); j++) for (let i = max(0, i0 - n); i <= min(N - 1, i0 + n); i++) {
      const k = aire * aire - (X0 + (i + 0.5) * PASO - p.x) ** 2 - (Z0 + (j + 0.5) * PASO - p.z) ** 2, b = (j * N + i) * 2;
      if (k > 0 && p.y > sitio[b] - Math.sqrt(k) && p.y < sitio[b + 1] + Math.sqrt(k)) return false;
    }
    return true;
  }
  /** (819) El poste de un farol: desde arriba solo se ve la cabeza, y por debajo la cámara creía que se podía pasar. */
  const poste = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, /** @type {number} */ aire) => POSTES.some(([a, b]) => hypot(a - x, b - z) < aire + 0.12 && y < altura(a, b) + 5.4);
  /** ¿Se ve ese punto desde `p`? `cerca`: lo que tiene pegado no cuenta, que casi siempre es suyo. */
  function llega(/** @type {any} */ p, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, cerca = 1.1) {
    const dx = p.x - x, dy = p.y - y, dz = p.z - z, l = hypot(dx, dz), n = Math.ceil(l / 0.5);
    for (let k = 0; k <= n; k++) { const u = (cerca + ((l - cerca) * k) / n) / l; if (u < 1 && hay(x + dx * u, y + dy * u, z + dz * u)) return false; }
    return true;
  }
  return {
    lista,
    libre, holgada, hay, llega,
    /** (819) ¿Nada en medio, ni lo más delgado? `llega` mira cada medio metro, y un farol o la cola de una estrella caben en medio. */
    limpia(/** @type {any} */ p, /** @type {any} */ q, cerca = 1.1) {
      const l = p.distanceTo(q), n = Math.ceil(l / 0.22);
      for (let k = Math.ceil((cerca / l) * n); k < n - 2; k++) { const u = k / n, x = q.x + (p.x - q.x) * u, y = q.y + (p.y - q.y) * u, z = q.z + (p.z - q.z) * u; if (hay(x, y, z, 0.1) || poste(x, y, z, 0.15)) return false; }
      return true;
    },
    /** (819) `holgada`, y sin los postes de la plaza a menos de `aire`. */
    entre: (/** @type {any} */ p, /** @type {number} */ aire) => !poste(p.x, p.y, p.z, aire) && holgada(p, aire),
    /** (815) ¿Queda bajo un techo (el quiosco, un portal)? Desde arriba sus columnas no se ven, y ahí la cámara las tendría pegadas. */
    bajoTecho: (/** @type {any} */ p) => VUELTA.filter(([a, b]) => { const i = Math.floor((p.x + a * 0.9 - X0) / PASO), j = Math.floor((p.z + b * 0.9 - Z0) / PASO); if (!sitio || i < 0 || j < 0 || i >= N || j >= N) return false; const y = sitio[(j * N + i) * 2]; return y > p.y && y < p.y + 7; }).length > 4,
    /** Cuánto se le ve a un oso desde ahí, de 0 a 1: la cara cuenta más que los pies. */
    ve: (/** @type {any} */ p, /** @type {any} */ q) => [[0.8, 0.5], [0.52, 0.32], [0.2, 0.18]].reduce((s, [alto, pesa]) => s + (llega(p, q.x, q.y + q.alto * alto, q.z, q.alto * 0.3) ? pesa : 0), 0),
    /** Cuánta pantalla tapa lo que queda delante, de 0 a 1. */
    cerca(/** @type {any} */ F, /** @type {number} */ as, hasta = 13) {
      const t = tan((F.fov * PI) / 360), q = new T.Vector3();
      let n = 0;
      for (let i = -7; i <= 7; i++) for (let j = -2; j <= 3; j++) {
        q.copy(F.f).addScaledVector(F.d, (i / 7.4) * t * as).addScaledVector(F.u, (j / 3.2) * t);
        for (let l = 2; l < hasta; l += 0.6) if (hay(F.p.x + q.x * l, F.p.y + q.y * l, F.p.z + q.z * l)) { n++; break; }
      }
      return n / 90;
    },
    encimaDe,
    /** Lo que tiene que subir el vuelo de `a` a `b` para no atravesar nada. Si para eso hay que subir muchísimo (la tarima del reino queda justo encima de donde para la cabina), le da la vuelta por un lado. (819) */
    arco(/** @type {any} */ a, /** @type {any} */ b, /** @type {(q: T.Vector3, u: number) => boolean} */ topa = () => false) {
      const n = Math.ceil(min(60, max(12, a.distanceTo(b) / 1.6))), q = new T.Vector3();
      const pasa = (/** @type {T.Vector3} */ c, /** @type {(u: number) => boolean} */ no) => { for (let k = 1; k < n; k++) { const u = k / n; q.lerpVectors(a, b, u).addScaledVector(c, sin(PI * u)); if (u > 0.06 && u < 0.97 && no(u)) return false; } return true; };
      // Por encima de las cosas y, si se puede, también de la gente: `topa`, si a esa altura del vuelo hay alguien ahí. (816)
      const altos = [0, 1.5, 3, 5, 7, 9.5, 12, 15, 19].map((s) => new T.Vector3(0, s, 0)).filter((c) => pasa(c, () => !libre(q, 1.5)));
      const alto = altos.find((c) => pasa(c, (u) => topa(q, u))) ?? altos[0];
      if (alto?.y < 15) return alto;
      for (const l of [7, 11, 15, 20, 26]) for (let k = 0; k < 12; k++) { const g = (k * PI) / 6, c = new T.Vector3(l * sin(g), 0, l * Math.cos(g)); if (pasa(c, (u) => !libre(q, 3) || topa(q, u))) return c; }
      return alto ?? new T.Vector3(0, 19, 0);
    },
    /** (809) Lo prepara para mirar a quien va por el camino. Mientras llega, nada estorba. */
    delCamino() {
      deCamino ??= mide().then(() => aRatos(conCamino(), v)).then((l) => { camino = { suelo: l, sitio: null }; });
      deCamino.then(() => dibuja(/** @type {any} */ (camino).suelo, true)).then((l) => { /** @type {any} */ (camino).sitio = l; }, () => {});
    },
    /** Si se está haciendo el mapa, y si justo ahora se pinta: para filmar (rodar.mjs). */
    get haciendo() { return van > 0 || Boolean(midiendo && !medido) || Boolean(deCamino && !camino); }, get pinta() { return pinta; },
    get miraCamino() { return Boolean(camino?.sitio); },
    /** ¿Se ve ese punto desde `p`? Como `llega`, pero de prisa y con el camino por suelo: para buscar entre cientos de sitios. */
    alcanza(/** @type {any} */ p, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, cerca = 1.1) {
      const c = camino?.sitio;
      if (!c) return true;
      const dx = p.x - x, dy = p.y - y, dz = p.z - z, l = hypot(dx, dz), n = Math.ceil(l / 0.62), u0 = cerca / l;
      for (let k = 0; k < n; k++) {
        const u = u0 + ((1 - u0) * k) / n, a = x + dx * u, h = y + dy * u, b = z + dz * u, i = ((a - X0) / PASO) | 0, j = ((b - Z0) / PASO) | 0;
        if (i >= 0 && j >= 0 && i < N && j < N) { const q = (j * N + i) * 2; if (h > c[q] && h < c[q + 1]) return false; }
        if (h < llano(a, b) + 0.1) return false;
      }
      return true;
    },
    /** ¿Hay algo ahí, a menos de `aire`? Con el camino por suelo. */
    ocupa(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, aire = 0) {
      const c = camino?.sitio, i = Math.floor((x - X0) / PASO), j = Math.floor((z - Z0) / PASO);
      if (!c) return false;
      if (y < llano(x, z) + 0.1 + aire * 0.5) return true;
      if (i < 0 || j < 0 || i >= N || j >= N) return false;
      const b = (j * N + i) * 2;
      return y > c[b] - aire && y < c[b + 1] + aire;
    },
    /** Para las pruebas. */
    get mapa() { return sitio && { l: sitio, N, X0, Z0, PASO }; },
  };
}
