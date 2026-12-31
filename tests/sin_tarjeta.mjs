/** Deja en la página `window.sinTarjeta(lienzo)`: una tarjeta gráfica de mentira que a todo dice que sí, para las pruebas del valle que solo miran quién
 * está dónde. Se pasa entera a `p.evaluate`. */
export function sinTarjeta() {
  const GL = WebGL2RenderingContext, SABE = {
    getParameter: (k) => (k === GL.VERSION ? 'WebGL 2.0' : k === GL.SHADING_LANGUAGE_VERSION ? 'WebGL GLSL ES 3.00' : k === GL.SCISSOR_BOX || k === GL.VIEWPORT ? new Int32Array(4) : k === GL.MAX_SAMPLES ? 4 : k === GL.MAX_VERTEX_ATTRIBS ? 16 : 4096),
    getProgramParameter: (_, k) => (k === GL.ACTIVE_UNIFORMS || k === GL.ACTIVE_ATTRIBUTES ? 0 : true), getShaderParameter: () => true, getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    getContextAttributes: () => ({ alpha: false, antialias: true, depth: true, stencil: false }), checkFramebufferStatus: () => GL.FRAMEBUFFER_COMPLETE, getProgramInfoLog: () => '', getShaderInfoLog: () => '', getShaderSource: () => '',
    getError: () => 0, isContextLost: () => false, getSupportedExtensions: () => [], getExtension: () => finge({}),
  };
  const finge = (cosas) => { const hechas = new Map(); return new Proxy(cosas, { get: (o, k) => { if (k in o) return o[k]; if (typeof k !== 'string') return undefined; if (typeof GL[k] === 'number') return GL[k]; if (!hechas.has(k)) hechas.set(k, k.startsWith('create') ? () => ({}) : () => null); return hechas.get(k); } }); };
  window.sinTarjeta = (canvas) => finge({ ...SABE, canvas });
}
/** (600) La app entera con esa tarjeta: el valle en 3D corre de verdad (quién está dónde, a quién se toca) sin pintar un píxel. Va en `p.addInitScript`,
 * después de `sinTarjeta`. */
export function appSinTarjeta() {
  const de = HTMLCanvasElement.prototype.getContext, suyo = new WeakMap();
  HTMLCanvasElement.prototype.getContext = function (/** @type {any} */ tipo, /** @type {any[]} */ ...mas) {
    if (tipo !== 'webgl2') return /** @type {any} */ (de).call(this, tipo, ...mas);
    if (!suyo.has(this)) suyo.set(this, /** @type {any} */ (window).sinTarjeta(this));
    return suyo.get(this);
  };
}
