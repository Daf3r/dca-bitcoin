// (800) El tiempo de la página, en la mano: lo usan rodar.mjs, que filma, y un-dia.mjs, que vive un día entero. Se pasa entera a `addInitScript`.
/** El reloj de la página: de verdad hasta que se congela; después, el que diga `__pasa(ms)`. Con `desde` (un instante, en milisegundos), la página vive en ese día y a esa hora, y la medianoche llega. */
export function relojDeCine(hora, desde = 0) {
  const R = { ahora: performance.now.bind(performance), fecha: Date.now.bind(Date), raf: requestAnimationFrame.bind(window), st: setTimeout.bind(window), ct: clearTimeout.bind(window) };
  const T = () => fijo ?? R.ahora(), lista = new Map(), cuadros = new Map(), vistas = new WeakMap();
  let entra = 0, fijo = null, n = 1e6, junta = 0;
  // Los minutos del reloj de verdad son los de `hora`: lo que la tele hace cada diez cae donde se pide.
  const real = R.fecha() - R.ahora(), quiere = Math.round((((hora % 1) + 1) % 1) * 3600e3), base = desde ? desde - R.ahora() : real + ((((quiere - (R.fecha() % 3600e3)) % 3600e3) + 5400e3) % 3600e3) - 1800e3;
  // Con el reloj parado, una cuenta que se reparte en ratos se haría toda en un cuadro: `__medido` deja correr el de verdad dentro de cada uno.
  performance.now = () => T() + (window.__medido ? R.ahora() - entra : 0);
  window.__ahora = R.ahora; // el de verdad, para medir
  Date.now = () => base + T();
  if (desde) window.Date = new Proxy(Date, { construct: (D, a, nuevo) => Reflect.construct(D, a.length ? a : [base + T()], nuevo) });
  const dispara = (id) => {
    const q = lista.get(id);
    if (!q) return;
    if (q.cada === null) lista.delete(id); else { q.toca = Math.max(q.toca + q.cada, T()); arma(id, q); }
    q.f(...q.a);
  };
  const arma = (id, q) => { if (fijo === null) q.real = R.st(() => dispara(id), Math.max(0, q.toca - T())); };
  const pon = (f, ms, a, cadaMs) => { const id = ++n, q = { f: typeof f === 'function' ? f : () => {}, a, toca: T() + Math.max(0, Number(ms) || 0), cada: cadaMs }; lista.set(id, q); arma(id, q); return id; };
  const quita = (id) => { const q = lista.get(id); if (q) { R.ct(q.real); lista.delete(id); } else R.ct(id); };
  window.setTimeout = (f, ms, ...a) => pon(f, ms, a, null);
  window.setInterval = (f, ms, ...a) => pon(f, ms, a, Math.max(1, Number(ms) || 0));
  window.clearTimeout = window.clearInterval = quita;
  window.requestAnimationFrame = (f) => { const id = ++n; cuadros.set(id, f); if (fijo === null) R.raf(() => { if (fijo === null && cuadros.delete(id)) f(T()); }); return id; };
  window.cancelAnimationFrame = (id) => { cuadros.delete(id); };
  window.__congela = () => { fijo = R.ahora(); for (const q of lista.values()) R.ct(q.real); };
  // Un respiro sin esperar nada: `setTimeout` cobra cuatro milisegundos cada vez.
  const puerta = new MessageChannel(), piden = [];
  puerta.port1.onmessage = () => piden.shift()?.();
  const respira = () => new Promise((f) => { piden.push(f); puerta.port2.postMessage(0); });
  /** Lo que la página tiene pendiente ahora mismo: si crece sin parar, algo se quedó sin recoger. */
  window.__pendientes = () => ({ temporizadores: lista.size, repiten: [...lista.values()].filter((q) => q.cada !== null).length, cuadros: cuadros.size, animaciones: document.getAnimations().length });
  /** Pasa el tiempo sin que pase nada, como cuando la PC se duerme: al volver, lo que estaba pendiente corre una vez. */
  window.__salta = (ms) => { fijo += ms; for (const q of lista.values()) q.toca = Math.max(q.toca, fijo); };
  window.__aguarda = (ms) => new Promise((f) => { R.st(f, ms); }); // tiempo de verdad: lo que hace la tarjeta no espera al reloj de la página
  window.__pasa = async (ms) => {
    const hasta = fijo + ms;
    for (;;) {
      let id = null, q = null;
      for (const [i, x] of lista) if (x.toca <= hasta && (!q || x.toca < q.toca)) [id, q] = [i, x];
      if (!q) break;
      fijo = Math.max(fijo, q.toca);
      dispara(id);
      await null;
    }
    fijo = hasta;
    const van = [...cuadros];
    cuadros.clear();
    entra = R.ahora();
    for (const [, f] of van) f(fijo);
    entra = R.ahora();
    junta += ms;
    // Con pasos de medio segundo, basta mover las animaciones de la página una vez por segundo.
    if (ms >= 100 && junta < 1000) { await respira(); return; }
    const pasan = junta;
    junta = 0;
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue; // las que van con el desplazamiento no llevan reloj
      let s = vistas.get(a);
      if (!s) { s = { t: Number(a.currentTime ?? 0) }; vistas.set(a, s); a.pause(); }
      s.t += pasan;
      if (s.t >= Number(a.effect?.getComputedTiming().endTime ?? 0)) { a.finish(); vistas.delete(a); } else a.currentTime = s.t;
    }
    await respira();
    if (window.__tapa?.haciendo) await window.__aguarda(60); // el mapa de lo que tapa llega en una décima, no en un cuadro
  };
  // Lo que no se va a mirar no se pinta: la escena corre igual, y la tarjeta (o quien haga de ella) descansa.
  // (920) Con `'fuera'` se pinta solo lo que no va a la pantalla: las sombras y el reflejo que usará el cuadro que sí se mira.
  const enlaza = WebGL2RenderingContext.prototype.bindFramebuffer;
  WebGL2RenderingContext.prototype.bindFramebuffer = function (a, b) { if (a !== this.READ_FRAMEBUFFER) this.__fuera = Boolean(b); enlaza.call(this, a, b); };
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'clear']) {
    const f = WebGL2RenderingContext.prototype[k];
    WebGL2RenderingContext.prototype[k] = function (...a) { if (!window.__aciegas || (this.__fuera && window.__aciegas === 'fuera') || window.__tapa?.pinta) f.apply(this, a); };
  }
}
