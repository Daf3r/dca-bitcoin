import { writeFile } from 'node:fs/promises';
import { lanza } from './navegador.mjs';
const b = await lanza(), p = await b.newPage();
p.on('pageerror', (e) => console.error(e.stack));
const b64 = await p.evaluate(async () => {
  const SR = 48000, DUR = 60, c = new OfflineAudioContext(2, SR * DUR, SR), C = 2.5, e8 = C / 6;
  let sem = 2412; const az = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; }, entre = (a, b) => a + (b - a) * az();
  const gan = (v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const fil = (t, f, q, to) => { const x = c.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; if (to) x.connect(to); return x; };
  const pan = (v, to) => { const x = c.createStereoPanner(); x.pan.value = v; x.connect(to); return x; };
  // Mezcla: todo va a un tope suave; el eco es el de una sala grande y cálida.
  const tope = c.createDynamicsCompressor(); for (const [k, v] of Object.entries({ threshold: -14, knee: 12, ratio: 3, attack: 0.01, release: 0.3 })) tope[k].value = v;
  const sale = gan(1, c.destination); tope.connect(sale);
  const seco = gan(1, tope), eco = c.createConvolver(), moja = gan(0.55, tope); eco.connect(fil('highpass', 180, 0.5, moja));
  { const n = SR * 3.4 | 0, ir = c.createBuffer(2, n, SR); for (const k of [0, 1]) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / SR, a = 0.55 - 0.45 * Math.min(1, t / 2.2); y += a * (az() * 2 - 1 - y); d[i] = t < 0.018 ? 0 : y * Math.exp(-2.1 * t); } } eco.buffer = ir; }
  const bus = (v, x, manda) => { const g = gan(v), q = pan(x, seco); g.connect(q); const m = gan(manda, eco); q.connect(m); return g; };
  const nota = (s, k = 0) => 523.25 * 2 ** ((s + k) / 12);
  // ── Instrumentos ──
  const cuerdas = new Map();
  function guitarra(en, t, hz, v, dura = 2.6) {
    const P = Math.max(2, Math.round(SR / hz - 0.5));
    if (!cuerdas.has(P)) { const n = SR * 3 | 0, bf = c.createBuffer(1, n, SR), d = bf.getChannelData(0); let a = 0, m = 0; for (let i = 0; i < P; i++) { a = a * 0.72 + (az() * 2 - 1) * 0.28; d[i] = a; m += a / P; } let mx = 0; for (let i = 0; i < P; i++) { d[i] -= m; mx = Math.max(mx, Math.abs(d[i])); } for (let i = 0; i < P; i++) d[i] /= mx; for (let i = P; i < n; i++) d[i] = (d[i - P] + d[Math.max(0, i - P - 1)]) * 0.4988; cuerdas.set(P, bf); }
    const s = c.createBufferSource(), g = gan(0, en); s.buffer = cuerdas.get(P); s.playbackRate.value = hz * (P + 0.5) / SR; s.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setTargetAtTime(0, t + dura * 0.6, dura * 0.22); s.start(t); s.stop(Math.min(DUR, t + dura * 1.6));
  }
  const parcial = (en, t, hz, v, d, sube = 0.003) => { const o = c.createOscillator(), g = gan(0, en); o.frequency.value = hz; o.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.setTargetAtTime(0, t + sube, d / 4); o.start(t); o.stop(Math.min(DUR, t + d * 1.7)); };
  const cajita = (en, t, hz, v) => { for (const [m, k, d] of [[1, 1, 2.4], [2.002, 0.16, 1.3], [3.01, 0.22, 0.9], [5.42, 0.12, 0.35], [8.2, 0.05, 0.12]]) if (hz * m < 16000) parcial(en, t, hz * m, v * k, d); };
  function arco(en, t, dura, hz, v, sube = 0.5, baja = 0.7) { // cuerdas: tres sierras apenas desafinadas, con su vibrato
    const g = gan(0, en); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.setValueAtTime(v, Math.max(t + sube, t + dura - 0.1)); g.gain.linearRampToValueAtTime(0, t + dura + baja);
    for (const [ce, x] of [[-7, -0.6], [0, 0], [7, 0.6]]) { const o = c.createOscillator(), l = c.createOscillator(), lg = gan(entre(2.5, 4)), q = pan(x, g); o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = ce + entre(-1.5, 1.5); l.frequency.value = entre(4.6, 5.6); l.connect(lg); lg.connect(o.detune); o.connect(gan(0.33, q)); for (const n of [o, l]) { n.start(t); n.stop(Math.min(DUR, t + dura + baja + 0.05)); } }
  }
  const campana = (en, t, hz, v) => { for (const [m, k, d] of [[0.5, 0.34, 6.5], [1, 0.4, 5.2], [1.004, 0.22, 4.6], [1.19, 0.16, 3.6], [1.5, 0.12, 2.8], [2, 0.24, 2.6], [2.74, 0.09, 1.4], [4.1, 0.05, 0.6]]) parcial(en, t, hz * m, v * k, d, 0.005); };
  const rb = c.createBuffer(1, SR * 5, SR); { const d = rb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = az() * 2 - 1; }
  const soplo = (en, t, tipo, f0, f1, q, sube, dura, v) => { const s = c.createBufferSource(), f = fil(tipo, f0, q), g = gan(0, en); s.buffer = rb; s.loop = true; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + sube + dura); s.connect(f); f.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + sube); g.gain.setTargetAtTime(0, t + sube, dura / 4); s.start(t, az() * 3); s.stop(Math.min(DUR, t + sube + dura * 1.6)); };
  const timbal = (en, t, hz, v) => { const o = c.createOscillator(), g = gan(0, en); o.frequency.setValueAtTime(hz * 1.25, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.09); o.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setTargetAtTime(0, t + 0.01, 0.42); o.start(t); o.stop(Math.min(DUR, t + 2.4)); soplo(en, t, 'lowpass', 500, 160, 0.5, 0.004, 0.25, v * 0.5); };
  // ── La pieza ──
  const M = { 1: [[0, 1.5, -5], [1.5, 0.5, -3], [2, 1, -5], [3, 3, -8]], 3: [[0, 2, 2], [2, 1, 2], [3, 3, -1]], 4: [[0, 2, 0], [2, 1, 0], [3, 3, -5]], 5: [[0, 2, -3], [2, 1, -3], [3, 1.5, 0], [4.5, 0.5, -1], [5, 1, -3]], 9: [[0, 2, 2], [2, 1, 2], [3, 1.5, 5], [4.5, 0.5, 2], [5, 1, -1]], 10: [[0, 3, 0], [3, 3, 4]], 11: [[0, 1.5, 0], [1.5, 0.5, -5], [2, 1, -8], [3, 1.5, -5], [4.5, 0.5, -7], [5, 1, -10]], 12: [[0, 6, -12]] };
  M[2] = M[1]; M[6] = M[8] = M[1]; M[7] = M[5];
  const H = { 1: [-8, -7, -8, -12], 3: [-1, -1, -7], 4: [-8, -8, -8], 5: [-7, -7, -3, -5, -7], 9: [-1, -1, -1, -1, -5], 10: [-8, -5], 11: [-8, -8, -12, -13, -13, -13] }; H[2] = H[6] = H[8] = H[1]; H[7] = H[5];
  const AC = { C: [-24, [-12, -8, -5]], F: [-31, [-15, -12, -7]], G: [-29, [-13, -10, -7]] }, DE = { 1: 'C', 2: 'C', 3: 'G', 4: 'C', 5: 'F', 6: 'C', 7: 'F', 8: 'C', 9: 'G', 10: 'C', 11: 'CG', 12: 'C' };
  // Compás de la película → compás de la canción y tono (sube al abrirse el regalo).
  const orden = [0, ...Array.from({ length: 12 }, (_, i) => i + 1), 5, 6, 7, 8, 9, 10, 11, 12, 11, 12, 0];
  const gui = bus(0.34, -0.22, 0.3), caj = bus(0.15, 0.2, 0.6), cue = bus(0.05, 0, 0.75), bajo = bus(0.2, 0, 0.15), cam = bus(0.11, 0.1, 0.8), tim = bus(0.5, 0, 0.5), casc = bus(0.05, 0.35, 0.3), amb = bus(1, 0, 0.1), fx = bus(1, 0, 0.6);
  const cuF = fil('lowpass', 1500, 0.4, cue), guC = fil('lowpass', 3000, 0.4, gui);
  cuF.frequency.setValueAtTime(1100, 0); cuF.frequency.setValueAtTime(1300, 32.5); cuF.frequency.linearRampToValueAtTime(3600, 42.5);
  const hum = () => entre(-0.008, 0.012);
  orden.forEach((n, i) => {
    const t = i * C, k = i >= 13 ? 2 : 0, fin = i === 23, lleno = i >= 17, partes = n === 11 ? [['C', 0, 3], ['G', 3, 3]] : [[n ? DE[n] : 'C', 0, 6]];
    // Al final se demora un poco.
    for (const [ac, a, d] of partes) {
      const [r, v] = AC[ac], T = t + a * e8;
      if (!fin) { // la guitarra: arpegio en seis
        guitarra(guC, T + 0.001, nota(r + 12, k), 0.85);
        const pat = d === 6 ? [[1, v[0]], [2, v[1]], [3, v[2]], [4, v[1]], [5, v[0]]] : [[1, v[1]], [2, v[2]]];
        for (const [x, s] of pat) guitarra(guC, T + x * e8 + Math.max(0, hum()), nota(s, k), entre(0.42, 0.52));
      } else [r + 12, ...v, 0, 4].forEach((s, j) => guitarra(guC, T + j * 0.07, nota(s, k), 0.6, 4));
      if (i >= 5) { parcial(bajo, T, nota(r, k), 0.7, d * e8 * 2.2, 0.03); parcial(bajo, T, nota(r, k) * 2, 0.22, d * e8 * 1.6, 0.03); }
      if (i >= 5 && i < 13) for (const s of v) arco(cuF, T, d * e8, nota(s, k), i < 9 ? 0.5 : 0.75, 0.9, 0.9);
      if (i >= 13) for (const s of [...v, v[0] + 12]) arco(cuF, T, fin ? 2.2 : d * e8, nota(s, k), lleno ? 1.05 : 0.8, 0.5, fin ? 0.25 : 0.7);
    }
    if (!n) return;
    M[n].forEach(([x, d, s], j) => {
      const T = t + x * e8 + (i ? Math.abs(hum()) * 0.6 : 0);
      cajita(caj, T, nota(s + 12, k), i < 13 ? 1 : 0.9);
      if (i >= 9 && H[n]) cajita(caj, T + 0.012, nota(H[n][j] + 12, k), 0.42);
      if (i >= 13) { arco(cuF, T, d * e8 * 0.96, nota(s, k), lleno ? 1.9 : 1.35, 0.09, 0.25); if (lleno) { arco(cuF, T, d * e8 * 0.96, nota(s + 12, k), 0.8, 0.12, 0.25); if (H[n]) arco(cuF, T, d * e8 * 0.96, nota(H[n][j], k), 0.9, 0.12, 0.25); } }
    });
    if (lleno) { for (let x = 0; x < 6; x++) soplo(casc, t + x * e8 + hum() * 0.5 + 0.01, 'bandpass', 7600, 6800, 2.2, 0.004, 0.1, x % 3 ? 0.7 : 1.25); timbal(tim, t, nota(AC[DE[n][0]][0], k), i === 17 ? 0.9 : 0.42); }
  });
  // Intro: tres gotas de cajita.
  for (const [x, s] of [[0, 7], [1, 4], [2, 0], [3, 7], [4, 12]]) cajita(caj, 0.35 + x * e8, nota(s), 0.5 - x * 0.03);
  // ── Efectos, muy por debajo de la música ──
  const brisa = c.createBufferSource(), bg = gan(0, amb), bf = fil('lowpass', 420, 0.4, bg), lf = c.createOscillator(); brisa.buffer = rb; brisa.loop = true; brisa.connect(bf); lf.frequency.value = 0.13; lf.connect(gan(140, bf.frequency)); lf.start(0); brisa.start(0);
  for (const [t, v] of [[0, 0], [0.6, 0.028], [5, 0.02], [10, 0.014], [20, 0.024], [25, 0.045], [33, 0.03], [42, 0.03], [44, 0.01], [58, 0.01], [59.7, 0]]) bg.gain.linearRampToValueAtTime(v, t);
  { const g = pan(-0.5, amb), q = pan(0.5, amb); for (let t = 0.8; t < 24; t += entre(1.0, 1.4)) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) parcial(az() < 0.5 ? g : q, t + i * 0.1 + j * 0.024, 4150, 0.0045, 0.03, 0.006); }
  { const s = c.createBufferSource(), g = gan(0, amb); s.buffer = rb; s.loop = true; s.connect(fil('bandpass', 1500, 0.6, g)); s.start(0); for (const [t, v] of [[0, 0], [4.9, 0], [5.2, 0.013], [9.8, 0.013], [10.3, 0.004], [14.6, 0.003], [15, 0]]) g.gain.linearRampToValueAtTime(v, t); }
  for (const [t, x] of [[11.0, -0.4], [11.5, -0.1], [12.1, 0.15], [12.8, 0.4]]) for (const [f, v] of [[2350, 0.02], [3920, 0.014], [6100, 0.007]]) parcial(pan(x, fx), t + 0.35, f * entre(0.97, 1.03), v, 0.7, 0.002);
  // El regalo se abre: un suspenso, el soplo y un reguero de cristal que sube en la escala.
  soplo(fx, 32.75, 'bandpass', 500, 5200, 0.9, 0.7, 1.1, 0.05);
  parcial(fx, 33.45, 180, 0.12, 0.2, 0.004);
  { const esc = [0, 2, 4, 7, 9]; for (let i = 0; i < 26; i++) { const s = esc[i % 5] + 12 * Math.floor(i / 5) - 5; cajita(pan(-0.7 + 1.4 * az(), fx), 33.5 + i * 0.052 + az() * 0.02, nota(s, 2) * 1, 0.03 * (1 - i / 40)); } for (let i = 0; i < 40; i++) parcial(pan(entre(-0.8, 0.8), fx), entre(35, 42), nota(esc[Math.floor(az() * 5)] + 24, 2), entre(0.003, 0.008), 1.1); }
  // La luz sube y son las doce.
  soplo(fx, 40.9, 'bandpass', 300, 3800, 0.8, 1.6, 0.5, 0.075);
  for (let i = 0; i < 22; i++) timbal(tim, 41.0 + i * 0.068, nota(-31, 2), 0.02 + 0.014 * i);
  soplo(fx, 42.5, 'highpass', 5200, 3200, 0.4, 0.004, 2.6, 0.085);
  for (let i = 0; i < 7; i++) { campana(cam, 42.5 + i * C, nota(i % 2 ? -5 : 0, 2) / 2, i ? 0.7 : 1); campana(cam, 42.5 + i * C + C / 2, nota(i % 2 ? 0 : 4, 2) / 2, 0.42); }
  for (let t = 43.0; t < 57.5; t += entre(0.45, 1.0)) { const q = pan(entre(-0.7, 0.7), fx), v = entre(0.5, 1) * (t < 47.5 ? 1 : t < 52.5 ? 0.75 : 0.45); soplo(q, t, 'lowpass', 240, 70, 0.5, 0.012, 0.9, 0.5 * v); for (let i = 0; i < 9; i++) soplo(q, t + 0.22 + az() * 0.8, 'bandpass', entre(1800, 3800), 1500, 1.6, 0.002, 0.05, 0.028 * v * az()); }
  for (const [x, s] of [[0, 0], [0.09, 4], [0.18, 7], [0.27, 12], [0.36, 16], [0.45, 19]]) cajita(caj, 57.5 + x, nota(s, 2), 0.7);
  for (const [t, v] of [[0, 0.5], [12, 0.55], [22.5, 0.66], [31, 0.62], [32.4, 0.52], [35, 0.72], [40, 0.78], [42.4, 0.95], [42.6, 1], [52, 0.92], [58.3, 0.9]]) t ? sale.gain.linearRampToValueAtTime(v, t) : sale.gain.setValueAtTime(v, 0); sale.gain.linearRampToValueAtTime(0, 59.92);
  const r = await c.startRendering(), L = r.getChannelData(0), R = r.getChannelData(1), n = r.length, dv = new DataView(new ArrayBuffer(44 + n * 4)), w = (o, s) => [...s].forEach((x, i) => dv.setUint8(o + i, x.charCodeAt(0)));
  let mx = 0; for (let i = 0; i < n; i++) mx = Math.max(mx, Math.abs(L[i]), Math.abs(R[i]));
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
  const k = 0.89 / mx; for (let i = 0; i < n; i++) { dv.setInt16(44 + i * 4, L[i] * k * 32767, true); dv.setInt16(46 + i * 4, R[i] * k * 32767, true); }
  const u = new Uint8Array(dv.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
});
await writeFile('musica.wav', Buffer.from(b64, 'base64')); await b.close();
