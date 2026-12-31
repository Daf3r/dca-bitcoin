// El mismo cuadro pintado dos veces, con el recorte de visible.js (775) y sin él: cuántos triángulos se mandan y cuántos puntos cambian.
// Se pone antes que la página, con rodar.mjs:
//   node rodar.mjs salida.jpg --antes recorte.js --mira 'comparaRecorte()' --haz … --cada 60
(() => {
  /** @type {WeakMap<any, { de: any, con: any }>} */
  const son = new WeakMap();
  let sin = false, pide = null;
  // Three escribe `this.renderBufferDirect = …` al nacer, y visible.js lo cambia por el suyo: aquí se guardan los dos.
  Object.defineProperty(Object.prototype, 'renderBufferDirect', {
    configurable: true,
    get() { const q = son.get(this); return q && (sin || !q.con ? q.de : q.con); },
    set(f) {
      const q = son.get(this);
      if (!q) { son.set(this, { de: f, con: null }); return; }
      if (f === q.de) { q.con = null; return; }
      q.con = f;
      const r = this, pinta = r.render, l = document.createElement('canvas'), c = l.getContext('2d', { willReadFrequently: true });
      const lee = () => { [l.width, l.height] = [r.domElement.width, r.domElement.height]; c.drawImage(r.domElement, 0, 0); return c.getImageData(0, 0, l.width, l.height).data; };
      r.render = (e, cam) => {
        if (!pide || !e.isScene || r.getRenderTarget() || r.domElement.id && r.domElement.id !== 'valle-3d' && !r.domElement.classList.contains('valle-3d')) return pinta.call(r, e, cam);
        const n = () => r.info.render.triangles, d = () => r.info.render.calls;
        const una = (s) => { sin = s; const a = [n(), d()]; pinta.call(r, e, cam); return [n() - a[0], d() - a[1]]; };
        const antes = { ...r.info.render };
        una(false); // las sombras y el agua van en la primera: no cuenta
        const A = lee(), de = una(true), B = lee();
        sin = false;
        const con = una(false), C = lee();
        Object.assign(r.info.render, antes);
        let cambian = 0, peor = 0, solo = 0, luz = 0;
        for (let i = 0; i < A.length; i++) { luz += A[i] / A.length; const x = Math.abs(A[i] - B[i]); if (x > 2) cambian++; if (x > peor) peor = x; if (Math.abs(A[i] - C[i]) > 2) solo++; }
        pide({ con: con[0], sin: de[0], dibujos: con[1], cambian, peor, ruido: solo, luz: Math.round(luz) });
        pide = null;
      };
    },
  });
  window.comparaRecorte = async () => {
    let q = null;
    pide = (x) => { q = x; };
    window.__aciegas = false;
    for (let i = 0; i < 5 && !q; i++) await window.__pasa(34);
    window.__aciegas = true;
    return q;
  };
})();
