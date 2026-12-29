// (807) Qué hay en el aire del valle, para que la cámara no mire a través de un árbol ni atraviese un techo. La tarjeta dibuja una vez el valle desde arriba y guarda, en cada cuadrito de unos
// treinta centímetros, dónde empieza y dónde acaba lo que hay encima del suelo. Se mira lo que hay hoy: la carpa, el nacimiento o lo que se añada mañana entra sin apuntarlo en ningún lado.
import * as T from 'three';
import { altura } from './terreno.js';

const { hypot, max, min, sin, PI, tan } = Math;
/** Lo que abarca: de aquí a allá, en metros, y en cuántos cuadritos. */
const X0 = -96, X1 = 84, Z0 = -34, Z1 = 146, N = 576, PASO = (X1 - X0) / N;
/** Lo más bajo que esto no estorba: una banca, unas flores, la tarima. */
const BAJO = 1.15;
/** Cada cuánto se vuelve a mirar, en segundos, si no ha cambiado nada en la plaza. */
const CADA = 900;

/** Uno por valle: lo usan el paseo (actos.js) y los recuerdos (plantado.js). @type {WeakMap<any, any>} */
const HAY = new WeakMap();
/** @param {any} v lo que presta el valle (montar.js: `prestado`) */
export const sondea = (v) => HAY.get(v) ?? HAY.set(v, delAire(v)).get(v);
function delAire(/** @type {any} */ v) {
  /** Lo de abajo y lo de arriba de cada cuadrito. @type {Float32Array | null} */
  let sitio = null;
  let cuando = -1e9, de = '', pide = false;

  /** Una pasada desde arriba. Con MIN, de una vez queda lo más bajo y lo más alto. */
  async function dibuja() {
    const { r, e } = v, cam = new T.OrthographicCamera(X0, X1, -Z0, -Z1, 1, 260), op = { type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, generateMipmaps: false };
    cam.position.set(0, 200, 0);
    cam.up.set(0, 0, -1);
    cam.lookAt(0, 0, 0);
    cam.layers.enableAll();
    cam.updateMatrixWorld();
    // El suelo va en una textura chica: lo que apenas se levanta de él no cuenta.
    const M = 192, suelo = new Float32Array(M * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) suelo[j * M + i] = altura(X0 + ((i + 0.5) / M) * (X1 - X0), Z0 + ((j + 0.5) / M) * (Z1 - Z0));
    const uSuelo = new T.DataTexture(suelo, M, M, T.RedFormat, T.FloatType), blanco = new T.WebGLRenderTarget(N, N, op);
    uSuelo.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      side: T.DoubleSide, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { uSuelo: { value: uSuelo } },
      vertexShader: 'varying vec3 vP; void main(){ vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix*p;\n#endif\np = modelMatrix*p; vP = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec3 vP; uniform sampler2D uSuelo; void main(){ vec2 q = (vP.xz - vec2(${X0}., ${Z0}.))/vec2(${X1 - X0}., ${Z1 - Z0}.);
        ivec2 s = ivec2(clamp(q, 0., .999)*${M}.); if (vP.y < texelFetch(uSuelo, s, 0).r + ${BAJO}) discard; gl_FragColor = vec4(vP.y, -vP.y, 0., 1.); }`,
    });
    // Solo lo que tapa: ni osos, ni agua, ni luces, ni lo que se ve a través.
    /** @type {any[]} */
    const fuera = [];
    e.traverseVisible((/** @type {any} */ o) => {
      if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
      const m = [o.material].flat()[0];
      if (!o.isMesh || o.isSkinnedMesh || m.transparent || m.isShaderMaterial || !o.geometry.attributes.position || o.userData.suelo || o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || m.side === T.BackSide) fuera.push(o);
    });
    const antes = { t: r.getRenderTarget(), c: r.getClearColor(new T.Color()), a: r.getClearAlpha(), auto: r.shadowMap.needsUpdate, fondo: e.background, niebla: e.fog, info: { ...r.info.render } };
    for (const o of fuera) o.visible = false;
    e.overrideMaterial = mat;
    e.background = e.fog = null;
    r.shadowMap.needsUpdate = false;
    try {
      r.setRenderTarget(blanco);
      r.setClearColor(new T.Color(500, 500, 500), 1);
      r.clear();
      r.render(e, cam);
    } finally {
      e.overrideMaterial = null;
      for (const o of fuera) o.visible = true;
      e.background = antes.fondo;
      e.fog = antes.niebla;
      r.setRenderTarget(antes.t);
      r.setClearColor(antes.c, antes.a);
      r.shadowMap.needsUpdate = antes.auto;
      Object.assign(r.info.render, antes.info); // no cuenta en lo que pinta el valle
    }
    const crudo = new Uint16Array(N * N * 4);
    try { await r.readRenderTargetPixelsAsync(blanco, 0, 0, N, N, crudo); } finally { blanco.dispose(); mat.dispose(); uSuelo.dispose(); }
    const F = T.DataUtils.fromHalfFloat, l = new Float32Array(N * N * 2);
    // La primera fila que se lee es la de abajo: la de más Z.
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = ((N - 1 - j) * N + i) * 4, b = (j * N + i) * 2, y = F(crudo[a]); l[b] = y; l[b + 1] = -F(crudo[a + 1]); if (!(y < 300) || !y) l[b] = l[b + 1] = NaN; }
    sitio = l;
  }
  /** ¿Hay algo a esa altura? */
  function hay(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, aire = 0) {
    if (y < altura(x, z) + 0.2 + aire * 0.5) return true;
    const i = Math.floor((x - X0) / PASO), j = Math.floor((z - Z0) / PASO);
    if (!sitio || i < 0 || j < 0 || i >= N || j >= N) return false;
    const b = (j * N + i) * 2;
    return y > sitio[b] - aire && y < sitio[b + 1] + aire;
  }
  const VUELTA = Array.from({ length: 8 }, (_, i) => [sin((i * PI) / 4), Math.cos((i * PI) / 4)]);
  /** ¿Cabe la cámara ahí, con ese aire alrededor? */
  const libre = (/** @type {any} */ p, /** @type {number} */ aire) => !hay(p.x, p.y, p.z, aire) && VUELTA.every(([a, b]) => !hay(p.x + a * aire, p.y, p.z + b * aire, aire * 0.5));
  /** ¿Se ve ese punto desde `p`? `cerca`: lo que tiene pegado no cuenta, que casi siempre es suyo. */
  function llega(/** @type {any} */ p, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, cerca = 1.1) {
    const dx = p.x - x, dy = p.y - y, dz = p.z - z, l = hypot(dx, dz), n = Math.ceil(l / 0.5);
    for (let k = 0; k <= n; k++) { const u = (cerca + ((l - cerca) * k) / n) / l; if (u < 1 && hay(x + dx * u, y + dy * u, z + dz * u)) return false; }
    return true;
  }
  return {
    /** Lo prepara si hace falta; dice si ya se puede usar. `que`: lo que pasa en la plaza, que es lo que cambia lo que hay. */
    lista(/** @type {string} */ que) {
      if (!pide && (que !== de || v.reloj - cuando > CADA || v.reloj < cuando)) { pide = true; de = que; cuando = v.reloj; dibuja().catch(() => { sitio = null; }).finally(() => { pide = false; }); }
      return !pide || Boolean(sitio); // mientras se rehace, sirve el de antes
    },
    libre, hay, llega,
    /** Cuánto se le ve a un oso desde ahí, de 0 a 1: la cara cuenta más que los pies. */
    ve: (/** @type {any} */ p, /** @type {any} */ q) => [[0.8, 0.5], [0.52, 0.32], [0.2, 0.18]].reduce((s, [alto, pesa]) => s + (llega(p, q.x, q.y + q.alto * alto, q.z, q.alto * 0.3) ? pesa : 0), 0),
    /** Cuánta pantalla tapa lo que queda delante, de 0 a 1. */
    cerca(/** @type {any} */ F, /** @type {number} */ as, hasta = 13) {
      const t = tan((F.fov * PI) / 360), q = new T.Vector3();
      let n = 0;
      for (let i = -4; i <= 4; i++) for (let j = -2; j <= 3; j++) {
        q.copy(F.f).addScaledVector(F.d, (i / 4.2) * t * as).addScaledVector(F.u, (j / 3.2) * t);
        for (let l = 2; l < hasta; l += 0.6) if (hay(F.p.x + q.x * l, F.p.y + q.y * l, F.p.z + q.z * l)) { n++; break; }
      }
      return n / 54;
    },
    /** Lo que tiene que subir el vuelo de `a` a `b` para no atravesar nada. */
    arco(/** @type {any} */ a, /** @type {any} */ b) {
      const n = Math.ceil(min(60, max(12, a.distanceTo(b) / 1.6))), q = new T.Vector3();
      return [0, 1.5, 3, 5, 7, 9.5, 12, 15, 19].find((s) => { for (let k = 1; k < n; k++) { const u = k / n; q.lerpVectors(a, b, u).setY(q.y + s * sin(PI * u)); if (u > 0.06 && u < 0.97 && !libre(q, 1.5)) return false; } return true; }) ?? 19;
    },
    /** Para las pruebas. */
    get mapa() { return sitio && { l: sitio, N, X0, Z0, PASO }; },
  };
}
