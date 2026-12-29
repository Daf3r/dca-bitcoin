// ── Cinco sonidos de la costa, de boceto ── Se hacen con código en el momento (WebAudio): no hay archivos ni grabaciones de nadie. Nada suena solo: la página empieza callada y llama a
// `suena(ctx, cual)` desde un botón, porque el navegador también pide un toque antes de dejar sonar. Cada uno devuelve cuánto dura, en segundos, y `calla(ctx)` baja todo en un cuarto de segundo.
export const SONIDOS = [
  { id: 'ola', nombre: 'La ola que llega', dura: 5.2 },
  { id: 'caracol', nombre: 'El caracol que avisa la marea', dura: 4.2 },
  { id: 'vidrios', nombre: 'El móvil de vidrio de mar', dura: 4.4 },
  { id: 'lluvia', nombre: 'La lluvia sobre el caparazón', dura: 6 },
  { id: 'resuello', nombre: 'El resuello de la tortuga', dura: 5.4 },
];
const SALIDAS = new WeakMap(), RUIDOS = new WeakMap();
/** La salida de todos: bajita y con un tope, para que dos juntos no salten. */
function salida(ctx) { let s = SALIDAS.get(ctx); if (!s) { const c = ctx.createDynamicsCompressor(); s = ctx.createGain(); s.gain.value = 0.5; s.connect(c); c.connect(ctx.destination); SALIDAS.set(ctx, s); } return s; }
/** Dos segundos de ruido parejo, siempre el mismo, que se repiten. */
function ruido(ctx) { let b = RUIDOS.get(ctx); if (!b) { b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; } RUIDOS.set(ctx, b); } const n = ctx.createBufferSource(); n.buffer = b; n.loop = true; return n; }
/** Un volumen que pasa por esos puntos: [[segundo, cuánto], …]. */
function curva(ctx, t, l) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); for (const [s, v] of l) g.gain.linearRampToValueAtTime(Math.max(v, 0.0001), t + s); return g; }
const filtro = (ctx, tipo, f, q = 0.7) => { const b = ctx.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; };
const cadena = (...l) => { l.reduce((a, b) => (a.connect(b), b)); return l[0]; };
const HACE = {
  // Sube, rompe y se devuelve arrastrando piedritas.
  ola(ctx, t, S) {
    const n = ruido(ctx), f = filtro(ctx, 'lowpass', 300); f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(1900, t + 1.9); f.frequency.linearRampToValueAtTime(420, t + 5); cadena(n, f, curva(ctx, t, [[1.7, 0.55], [2.1, 0.42], [3.2, 0.2], [5.1, 0]]), S); n.start(t); n.stop(t + 5.2);
    const r = ruido(ctx); cadena(r, filtro(ctx, 'bandpass', 4200, 0.8), curva(ctx, t + 2, [[0.3, 0.1], [1.2, 0.07], [2.8, 0]]), S); r.start(t + 2, 0.4); r.stop(t + 5);
  },
  // Dos toques largos: grave y una quinta arriba, con el aire del que sopla.
  caracol(ctx, t, S) {
    for (const [cuando, nota, largo] of [[0, 174.6, 1.5], [1.75, 261.6, 2.2]]) {
      const a = t + cuando, tapa = filtro(ctx, 'lowpass', 500, 2), v = curva(ctx, a, [[0.22, 0.3], [largo * 0.7, 0.26], [largo, 0]]); tapa.frequency.linearRampToValueAtTime(1100, a + 0.4); tapa.connect(v); v.connect(S);
      for (const [k, g] of [[1, 0.8], [2, 0.28], [3, 0.12]]) { const o = ctx.createOscillator(), w = ctx.createGain(); o.type = k === 1 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(nota * k * 0.965, a); o.frequency.linearRampToValueAtTime(nota * k, a + 0.25); w.gain.value = g; cadena(o, w, tapa); o.start(a); o.stop(a + largo + 0.05); }
      const n = ruido(ctx); cadena(n, filtro(ctx, 'bandpass', nota * 4, 1.2), curva(ctx, a, [[0.12, 0.05], [largo, 0]]), S); n.start(a); n.stop(a + largo);
    }
  },
  // Nueve vidrios que se tocan con la brisa, en escala de cinco notas.
  vidrios(ctx, t, S) {
    [[0, 0], [0.16, 3], [0.5, 1], [0.62, 4], [1.05, 2], [1.5, 5], [1.62, 3], [2.2, 1], [2.75, 4]].forEach(([s, i], j) => {
      const f = [1174.7, 1318.5, 1568, 1760, 2093, 2349.3][i], a = t + s, p = ctx.createStereoPanner(); p.pan.value = ((j * 5) % 7) / 6 - 0.5; p.connect(S);
      for (const [k, g, d] of [[1, 0.13, 1.5], [2.76, 0.045, 0.7], [5.4, 0.018, 0.3]]) { const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = f * k; v.gain.setValueAtTime(0.0001, a); v.gain.linearRampToValueAtTime(g * (1 - j * 0.05), a + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, a + d); cadena(o, v, p); o.start(a); o.stop(a + d + 0.05); }
    });
  },
  // El colchón de la lluvia y las gotas gordas que suenan hueco en las placas.
  lluvia(ctx, t, S) {
    const n = ruido(ctx); cadena(n, filtro(ctx, 'highpass', 900), filtro(ctx, 'lowpass', 5200), curva(ctx, t, [[1, 0.13], [4.6, 0.13], [6, 0]]), S); n.start(t); n.stop(t + 6);
    let s = 11; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 38; i++) { const a = t + 0.4 + az() * 4.9, f = 210 + az() * 420, o = ctx.createOscillator(), v = ctx.createGain(), p = ctx.createStereoPanner(); p.pan.value = az() * 1.4 - 0.7; o.frequency.setValueAtTime(f * 1.7, a); o.frequency.exponentialRampToValueAtTime(f, a + 0.05); v.gain.setValueAtTime(0.0001, a); v.gain.linearRampToValueAtTime(0.05 + az() * 0.09, a + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, a + 0.13); cadena(o, v, p, S); o.start(a); o.stop(a + 0.16); }
  },
  // Toma aire, espera y lo suelta despacio, con un ronroneo muy grave.
  resuello(ctx, t, S) {
    for (const [cuando, largo, f0, f1, g] of [[0, 1.5, 420, 900, 0.16], [2.1, 3.1, 820, 260, 0.3]]) { const n = ruido(ctx), f = filtro(ctx, 'bandpass', f0, 0.9); f.frequency.setValueAtTime(f0, t + cuando); f.frequency.linearRampToValueAtTime(f1, t + cuando + largo); cadena(n, f, curva(ctx, t + cuando, [[largo * 0.35, g], [largo, 0]]), S); n.start(t + cuando); n.stop(t + cuando + largo); }
    const o = ctx.createOscillator(), h = ctx.createOscillator(), hondo = ctx.createGain(), v = curva(ctx, t + 2.1, [[0.8, 0.16], [2, 0.1], [3.1, 0]]); o.type = 'triangle'; o.frequency.setValueAtTime(98, t + 2.1); o.frequency.linearRampToValueAtTime(78, t + 5.2); h.frequency.value = 11; hondo.gain.value = 5; h.connect(hondo); hondo.connect(o.frequency); cadena(o, v, S); o.start(t + 2.1); o.stop(t + 5.3); h.start(t + 2.1); h.stop(t + 5.3);
  },
};
export function suena(ctx, cual) {
  const q = SONIDOS.find((s) => s.id === cual); if (!q) return 0;
  ctx.resume?.(); const s = salida(ctx), t = ctx.currentTime + 0.03; s.gain.cancelScheduledValues(ctx.currentTime); s.gain.setValueAtTime(0.5, ctx.currentTime); HACE[cual](ctx, t, s); return q.dura;
}
/** Baja lo que esté sonando y desconecta esa salida; el siguiente toque arma otra. */
export function calla(ctx) { const s = SALIDAS.get(ctx); if (!s) return; s.gain.setTargetAtTime(0, ctx.currentTime, 0.07); SALIDAS.delete(ctx); setTimeout(() => s.disconnect(), 300); }
