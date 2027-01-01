// (920) Lo que cuentan los bancos del valle: no milisegundos, que cambian de una máquina a otra, sino cuentas. Con la tarjeta de mentira (sin_tarjeta.mjs) y el paquete que se sirve de verdad.
/** Deja en la página `window.cuentas`. Va en `p.addInitScript`, después de `sinTarjeta` y antes de `appSinTarjeta`. */
export function cuentas() {
  const w = /** @type {any} */ (window), de = w.sinTarjeta;
  const C = {
    /** El motor y la escena del valle, en cuanto se dibuja el primer cuadro. @type {any} */ r: null, /** @type {any} */ e: null, /** @type {any} */ cam: null,
    cuadros: 0, /** Matrices compuestas o multiplicadas. */ matrices: 0,
    /** Programas que se piden a la tarjeta y, de ellos, los que se piden a mitad de un dibujo: esos detienen la pantalla. */ programas: 0, alDibujar: 0,
    /** Los de más, en un mismo paso. */ masProgramas: 0, /** Bytes que suben a la tarjeta a mitad de un dibujo, y lo más en un paso. */ sube: 0, masSube: 0, texturas: 0,
    /** Puntos de formas que se arman, y lo más en un paso. */ arma: 0, masArma: 0, /** Materiales que se tiran. */ tira: 0,
    /** Quién: el nombre de lo que se dibujaba, y qué se armaba en el paso más cargado. @type {string[]} */ quienes: [], /** @type {string[]} */ tirados: [], /** La forma ligera que toca, si hay. Con `cuentas.reloj`. */ ayudante: async () => {}, /** Se mira justo al acabar de dibujar la escena. @type {((e: any) => void) | null} */ alAcabar: null,
    /** Todo a cero: desde aquí se cuenta. */
    desdeAqui() { Object.assign(C, { cuadros: 0, matrices: 0, programas: 0, alDibujar: 0, masProgramas: 0, sube: 0, masSube: 0, texturas: 0, arma: 0, masArma: 0, tira: 0, quienes: [], tirados: [] }); paso = { p: 0, s: 0, a: 0 }; },
    /** Lo que llevó el primer cuadro: se hace con la foto todavía encima, y va aparte. @type {{ programas: number, MB: number } | null} */ primero: null,
    /** Acaba un paso, que es un cuadro y lo que se hizo desde el anterior: se queda lo más que llevó uno. */
    paso() { C.pasos?.push([paso.a, w.__ahora?.() ?? 0, paso.p, paso.s]); C.masProgramas = Math.max(C.masProgramas, paso.p); C.masSube = Math.max(C.masSube, paso.s); C.masArma = Math.max(C.masArma, paso.a); paso = { p: 0, s: 0, a: 0 }; },
  };
  w.cuentas = C;
  let dentro = 0, paso = { p: 0, s: 0, a: 0 }, /** @type {any} */ cual = null;
  /**
   * Con el reloj parado, lo que se reparte en ratos de unos milisegundos se haría entero en un cuadro. Aquí el tiempo lo pone el trabajo: cada diez mil puntos que se arman corre un milisegundo.
   * Así un rato lleva siempre lo mismo, sea cual sea la máquina. Va después de `relojDeCine`.
   */
  C.reloj = () => { const de = performance.now.bind(performance); performance.now = () => de() + paso.a / 1e4; };
  // El ayudante que aligera las formas va con el reloj de verdad: en una máquina ocupada llegaban muchas juntas y parecía un tirón. Aquí se espera a cada una y se entrega de una en una.
  const llegan = /** @type {(() => void)[]} */ ([]);
  let faltan = 0;
  window.Worker = class extends Worker {
    /** @type {any} */ oye = null;
    /** @param {string | URL} u @param {WorkerOptions} [o] */
    constructor(u, o) { super(u, o); this.addEventListener('message', (e) => { faltan--; llegan.push(() => this.oye?.(e)); }); }
    get onmessage() { return this.oye; }
    set onmessage(f) { this.oye = f; }
    /** @param {any[]} m */
    postMessage(...m) { faltan++; super.postMessage(.../** @type {[any]} */ (m)); }
    terminate() { faltan = 0; llegan.length = 0; super.terminate(); }
  };
  C.ayudante = async () => { for (let i = 0; faltan && !llegan.length && i < 2000; i++) await w.__aguarda(1); llegan.shift()?.(); };
  /** El camino hasta una pieza, para saber de quién es. */
  C.camino = (/** @type {any} */ o) => { const l = []; for (let q = o; q && l.length < 6; q = q.parent) l.push(q.name || Object.keys(q.userData).slice(0, 2).join('+') || q.type); return l.join(' < '); };
  w.sinTarjeta = (/** @type {HTMLCanvasElement} */ lienzo) => {
    const g = de(lienzo), suyas = {
      linkProgram() { C.programas++; if (dentro) { C.alDibujar++; paso.p++; C.quienes.push(`${cual?.material?.name || cual?.material?.type || 'sin dueño'} · ${C.camino(cual?.object)}`); } },
      bufferData(/** @type {number} */ _, /** @type {any} */ datos) { if (dentro) { const n = datos?.byteLength ?? datos ?? 0; C.sube += n; paso.s += n; } },
      texImage2D() { if (dentro) C.texturas++; }, texStorage2D() { if (dentro) C.texturas++; },
    };
    return new Proxy(g, { get: (o, k) => /** @type {any} */ (suyas)[k] ?? o[k] });
  };
  /** Cuenta las matrices, las formas y los materiales con las clases que trae el paquete: se llega a ellas desde la escena. */
  const engancha = (/** @type {any} */ e) => {
    const M = Object.getPrototypeOf(e.matrix), una = { g: /** @type {any} */ (null), m: /** @type {any} */ (null) };
    for (const k of ['compose', 'multiplyMatrices']) { const f = M[k]; M[k] = function (/** @type {any[]} */ ...a) { C.matrices++; return f.apply(this, a); }; }
    e.traverse((/** @type {any} */ o) => { una.g ??= o.geometry; una.m ??= o.material; });
    const sube = (/** @type {any} */ o, /** @type {string} */ k) => { let P = o; while (P && !Object.hasOwn(P, k)) P = Object.getPrototypeOf(P); return P; };
    const G = sube(una.g, 'setAttribute'), pone = G.setAttribute;
    G.setAttribute = function (/** @type {string} */ que, /** @type {any} */ x) { if (que === 'position') { C.arma += x.count; paso.a += x.count; } return pone.call(this, que, x); };
    const X = sube(una.m, 'dispose'), tira = X.dispose;
    X.dispose = function () { C.tira++; C.tirados.push(this.name || this.type); return tira.call(this); };
  };
  w.__THREE_DEVTOOLS__ = new EventTarget();
  w.__THREE_DEVTOOLS__.addEventListener('observe', (/** @type {any} */ { detail: r }) => {
    if (!r.isWebGLRenderer || !r.domElement.matches?.('.valle-3d')) return;
    C.r = r; C.e = null;
    const pinta = r.render, una = r.renderBufferDirect;
    r.renderBufferDirect = function (/** @type {any[]} */ ...a) { cual = { material: a[3], object: a[4] }; return una.apply(this, a); };
    r.render = function (/** @type {any} */ e, /** @type {any} */ cam, /** @type {any[]} */ ...a) {
      if (!C.e && e.isScene) { C.e = e; engancha(e); }
      dentro++;
      try { return pinta.call(this, e, cam, ...a); } finally { dentro--; if (!dentro && e.isScene) C.alAcabar?.(e); if (!dentro && e === C.e) { C.cuadros++; C.cam = cam; if (C.primero) C.paso(); else { C.primero = { programas: C.alDibujar, MB: C.sube / 2 ** 20 }; C.desdeAqui(); } } }
    };
  });
  /** La matriz de una pieza, hecha aparte desde la raíz con los sitios de ahora mismo. */
  const suya = (/** @type {any} */ o, /** @type {Map<any, any>} */ W) => {
    let m = W.get(o);
    if (m) return m;
    const M = C.e.matrix.constructor;
    m = new M();
    if (!o.matrixWorldAutoUpdate) m.copy(o.matrixWorld);
    else { const L = o.matrixAutoUpdate && !o.pivot ? new M().compose(o.position, o.quaternion, o.scale) : o.matrix; if (o.parent) m.multiplyMatrices(suya(o.parent, W), L); else m.copy(L); }
    W.set(o, m);
    return m;
  };
  const lejos = (/** @type {any} */ o, W = new Map()) => { const a = suya(o, W).elements, b = o.matrixWorld.elements; let d = 0; for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i])); return d; };
  /** Mueve una pieza, pregunta por ella y luego por algo que ella lleva, sin dibujar: tiene que contestar con el sitio de ahora. Devuelve cuántas se miraron y las que contestaron con el viejo. */
  C.preguntando = () => {
    let miradas = 0;
    const mal = /** @type {string[]} */ ([]);
    C.e.traverse((/** @type {any} */ o) => {
      const n = o.children[0]?.children[0];
      if (!n || o === C.e || ![o, n.parent, n].every((q) => q.matrixAutoUpdate && q.matrixWorldAutoUpdate)) return;
      const de = o.position.x, v = o.position.clone();
      miradas++; o.getWorldPosition(v); n.getWorldPosition(v);
      o.position.x += 5; o.getWorldPosition(v); n.getWorldPosition(v);
      if (lejos(n) > 1e-5) mal.push(C.camino(n));
      o.position.x = de;
    });
    return { miradas, mal };
  };
  /** Dónde está cada pieza y cada hueso según la app, contra la cuenta entera hecha aparte, desde la raíz. Una pieza que se movió sin avisar se queda atrás y aquí se ve. */
  C.atrasadas = (/** @type {any} */ e = C.e) => {
    const W = new Map(), mal = /** @type {string[]} */ ([]);
    const mira = (/** @type {any} */ o) => { if (W.has(o)) return; const d = lejos(o, W); if (d > 1e-5) mal.push(`${C.camino(o)} (${d.toFixed(3)})`); };
    e.traverse((/** @type {any} */ o) => { mira(o); if (o.isSkinnedMesh) for (const h of o.skeleton.bones) mira(h); });
    return { piezas: W.size, mal };
  };
}
