// (465) Los instrumentos del valle, hechos aquí mismo con Web Audio: ruido filtrado, cuerdas pulsadas y campanas. Ni una grabación. No sabe
// qué hora es ni qué pasa: `pon` recibe cuánto suena cada cosa (escenas-sonoras.js) y `avanza` va escribiendo lo que toca antes de que suene.
// Sirve igual para el altavoz y para un `OfflineAudioContext`, que es como se mide (tests/sonidos_valle.mjs).

/** Lo que tarda en cambiar una escena: a los tres segundos ya casi es la otra. */
export const CAMBIO = 1.1;
/** El nivel de cada cosa, medido para que ninguna tape a las demás. @type {Record<string, number>} */
const NIVEL = { brisa: 0.075, fuente: 0.068, lago: 0.125, hojas: 0.06, aves: 0.16, grillos: 0.065, ranas: 0.11, lluvia: 0.07, tejas: 0.15, brasas: 0.15, guitarra: 0.33, tambor: 0.19, campana: 0.24, cohetes: 0.34, tren: 0.17 };
/** Lo que manda cada una al eco del valle, de 0 a 1. */
const ECO = { aves: 0.7, campana: 0.6, cohetes: 0.9, tren: 0.45, guitarra: 0.28, tambor: 0.3, ranas: 0.35, grillos: 0.12 };

// La guitarra: cuatro acordes de vuelta en seis por ocho, y un son en tres por cuatro con su melodía. Compuestos para el valle.
const SOL = 392, RE = 293.66;
const nota = (raiz, s) => raiz * 2 ** (s / 12);
/** [bajo, tres cuerdas] de cada compás, en semitonos desde la tónica. */
const VUELTA = [[-24, -12, -8, -5], [-27, -15, -8, -5], [-19, -12, -7, -3], [-17, -10, -7, -1], [-24, -12, -8, -5], [-20, -13, -8, -5], [-19, -12, -7, -3], [-17, -10, -5, -1]]; // sol, mi m, do, re 7, sol, si m, do, re
/** La voz de encima, cada otra vuelta: [en qué corchea, qué nota]. */
const CANTO = [[[0, 4], [3, 7]], [[0, 9], [3, 7], [5, 4]], [[0, 5], [3, 9]], [[0, 7], [3, 5], [5, 2]], [[0, 4], [3, 2], [5, 4]], [[0, 7], [3, 11]], [[0, 9], [3, 5], [5, 4]], [[0, 2], [3, -1]]];
const SON = [[-12, 0, 4, 7], [-7, 0, 5, 9], [-5, 2, 5, 11], [-12, 0, 4, 7], [-3, 0, 4, 9], [-10, 2, 5, 9], [-5, 2, 5, 11], [-12, 0, 4, 7]]; // re, sol, la 7, re, si m, mi m, la 7, re
const TONADA = [[4, null, 7, null, 4, null], [9, null, 12, null, 11, 9], [7, null, 11, null, 9, 7], [4, null, 0, null, null, null], [0, null, 4, null, 9, null], [9, 7, 5, null, 2, null], [-1, null, 2, null, 5, null], [4, null, null, 0, null, null]];

/** @param {BaseAudioContext} c @param {{ salida?: AudioNode, azar?: () => number }} [op] */
export function orquesta(c, { salida = c.destination, azar = Math.random } = {}) {
  const r = c.sampleRate, entre = (a, b) => a + (b - a) * azar();
  const gan = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
  const filtro = (type, hz, q = 0.7) => { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; return f; };
  const pasa = (...n) => n.reduce((a, b) => a.connect(b));
  // Todo junto pasa por un tope suave (nunca satura, aunque coincidan la campana y los cohetes) y por un eco corto: el de la ladera.
  const final = gan(0), bus = gan(1), freno = c.createDynamicsCompressor(), eco = c.createConvolver(), mojado = gan(0.42);
  for (const [k, v] of Object.entries({ threshold: -20, knee: 14, ratio: 5, attack: 0.006, release: 0.32 })) freno[k].value = v;
  pasa(bus, freno, final, salida);
  pasa(eco, mojado, bus);
  eco.buffer = (() => {
    const n = Math.floor(r * 1.9), b = c.createBuffer(2, n, r);
    for (const canal of [0, 1]) {
      const d = b.getChannelData(canal);
      let a = 0;
      for (let i = 0; i < n; i++) { const t = i / r, k = 0.5 - 0.42 * Math.min(1, t / 1.2); a += k * (azar() * 2 - 1 - a); d[i] = t < 0.012 ? 0 : a * Math.exp(-3.4 * t); }
    }
    return b;
  })();

  // Dos ruidos de fondo, largos y con los extremos fundidos: no se nota dónde vuelven a empezar. El rosa es el del viento y el agua.
  const ruidos = {};
  const hazRuido = (k) => {
    const n = Math.floor(r * (k === 'rosa' ? 6.7 : 4.3)), f = Math.floor(r * 0.2), v = new Float32Array(n + f), b = c.createBuffer(1, n, r), d = b.getChannelData(0);
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < v.length; i++) {
      const w = azar() * 2 - 1;
      x = 0.99765 * x + w * 0.099; y = 0.963 * y + w * 0.2965; z = 0.57 * z + w * 1.0527;
      v[i] = k === 'rosa' ? (x + y + z + w * 0.1848) * 0.2 : w;
    }
    for (let i = 0; i < n; i++) { const u = Math.min(1, i / f); d[i] = v[i] * Math.sqrt(u) + (i < f ? v[n + i] * Math.sqrt(1 - u) : 0); }
    return b;
  };
  const ruido = (k) => { ruidos[k] ??= hazRuido(k); return ruidos[k]; };
  const suelta = (k) => { const s = c.createBufferSource(); s.buffer = ruido(k); s.loop = true; s.start(0, azar() * 4); return s; };
  /** Un vaivén lento sobre un parámetro. */
  const mece = (param, hz, cuanto, vivos) => { const o = c.createOscillator(), g = gan(cuanto); o.frequency.value = hz; pasa(o, g).connect(param); o.start(0); vivos.push(o); };

  // ── Las voces sueltas: empiezan en `t` y se van solas ──
  /** Un tono que va de una altura a otra. Entra y sale sin escalón: no hace clic. */
  function tono(en, t, de, a, dura, v, { tipo = 'sine', sube = Math.min(0.03, dura * 0.3) } = {}) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(de, t);
    o.frequency.exponentialRampToValueAtTime(a, t + dura);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + sube);
    g.gain.setTargetAtTime(0, t + sube, (dura - sube) / 4.2);
    pasa(o, g, en);
    o.start(t);
    o.stop(t + dura * 1.5 + 0.02);
  }
  /** Un soplo de ruido por un filtro. */
  function soplo(en, t, tipo, hz, q, dura, v, { sube = 0.004, a = hz, color = 'blanco' } = {}) {
    const s = c.createBufferSource(), f = filtro(tipo, hz, q), g = c.createGain();
    s.buffer = ruido(color);
    f.frequency.setValueAtTime(hz, t);
    if (a !== hz) f.frequency.exponentialRampToValueAtTime(a, t + dura);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + sube);
    g.gain.setTargetAtTime(0, t + sube, dura / 4.2);
    pasa(s, f, g, en);
    s.start(t, azar() * 3);
    s.stop(t + sube + dura * 1.5);
  }
  const aLado = (en, x) => { if (!c.createStereoPanner) return en; const p = c.createStereoPanner(); p.pan.value = x; p.connect(en); return p; };
  const cuerdas = new Map();
  /** Una cuerda pulsada (Karplus y Strong): un golpe de ruido que da vueltas y se apaga. */
  function cuerda(en, t, hz, v, corta = 0) {
    const P = Math.max(2, Math.round(r / hz - 0.5));
    if (!cuerdas.has(P)) {
      const n = Math.floor(r * (hz > 400 ? 1.6 : 2.8)), b = c.createBuffer(1, n, r), d = b.getChannelData(0), fin = Math.floor(r * 0.08);
      let a = 0, media = 0;
      for (let i = 0; i < P; i++) { a = a * 0.6 + (azar() * 2 - 1) * 0.4; d[i] = a; media += a / P; }
      for (let i = 0; i < P; i++) d[i] -= media;
      for (let i = P; i < n; i++) d[i] = (d[i - P] + d[Math.max(0, i - P - 1)]) * 0.4983;
      for (let i = 0; i < fin; i++) d[n - 1 - i] *= i / fin;
      cuerdas.set(P, b);
    }
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = cuerdas.get(P);
    s.playbackRate.value = (hz * (P + 0.5)) / r; // el periodo es de muestras enteras: así afina
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.003);
    if (corta) g.gain.setTargetAtTime(0, t + corta, 0.09);
    pasa(s, g, en);
    s.start(t);
    if (corta) s.stop(t + corta + 0.7);
  }
  /** La campana de la torre: parciales de bronce, con un latido lento entre dos casi iguales. */
  function campana(en, t, v = 1, hz = 294) {
    for (const [m, k, d] of [[0.5, 0.3, 5.2], [1, 0.34, 4.2], [1.0035, 0.2, 3.8], [1.19, 0.2, 3.2], [1.5, 0.13, 2.5], [2, 0.2, 2.1], [2.74, 0.09, 1.2], [4.1, 0.05, 0.6]]) tono(en, t, hz * m, hz * m * 0.9995, d, k * v, { sube: 0.006 });
    soplo(en, t, 'bandpass', 2100, 1.2, 0.06, 0.12 * v);
  }
  const PAJAROS = [
    // Un gorjeo corto, dos silbos largos, un trino y una tortolita.
    (en, t) => { const f = entre(2300, 3100), n = 3 + Math.floor(azar() * 3); for (let i = 0; i < n; i++) tono(en, t + i * 0.13, f * entre(0.95, 1.1), f * (i % 2 ? 1.32 : 0.8), 0.085, 0.6); },
    (en, t) => { const f = entre(1500, 1900); tono(en, t, f, f * 1.22, 0.28, 0.62, { sube: 0.06 }); tono(en, t + 0.36, f * 1.2, f * 0.92, 0.42, 0.55, { sube: 0.07 }); },
    (en, t) => { const f = entre(2900, 3500); for (let i = 0; i < 11; i++) tono(en, t + i * 0.052, f, f * (i % 2 ? 1.14 : 0.93), 0.045, 0.34 * Math.sin((Math.PI * (i + 1)) / 12)); },
    (en, t) => { const f = entre(430, 500); for (const [i, d] of [[0, 0.16], [0.24, 0.4], [0.86, 0.36]]) tono(en, t + i, f, f * 0.93, d, 0.75, { sube: 0.05 }); },
  ];
  /** (600) Un maullido: la boca se abre y se cierra (el filtro) mientras la voz sube y cae. */
  function miau(en, t) {
    const o = c.createOscillator(), f = filtro('bandpass', 700, 2.4), g = c.createGain(), D = 0.62;
    o.type = 'sawtooth';
    [[o.frequency, 470, 690, 430], [f.frequency, 700, 1750, 620]].forEach(([p, a, b, z]) => { p.setValueAtTime(a, t); p.exponentialRampToValueAtTime(b, t + D * 0.38); p.exponentialRampToValueAtTime(z, t + D); });
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.85, t + 0.07);
    g.gain.setTargetAtTime(0, t + D * 0.55, 0.11);
    pasa(o, f, g, en);
    o.start(t);
    o.stop(t + D * 1.6);
  }
  function cohete(en, t, v = 1) {
    const p = aLado(en, entre(-0.55, 0.55)), sube = entre(0.7, 1);
    tono(p, t, 620, entre(1300, 1700), sube, 0.05 * v, { sube: 0.2 });
    soplo(p, t, 'bandpass', 900, 0.8, sube, 0.05 * v, { sube: 0.25, a: 2600 });
    // Lejos, detrás de la montaña: primero la luz y luego un golpe redondo.
    soplo(p, t + sube + 0.25, 'lowpass', 210, 0.5, 0.95, 1.5 * v, { sube: 0.014, a: 70, color: 'rosa' });
    for (let i = 0; i < 12; i++) soplo(p, t + sube + 0.5 + azar() * 0.8, 'bandpass', entre(1500, 3400), 1.6, 0.035, 0.09 * v * azar());
  }
  function silbato(en, t, v = 1) {
    for (const [t0, d] of [[0, 0.32], [0.46, 1.15]]) {
      for (const [hz, k] of [[392, 1], [494, 0.8], [587, 0.55]]) tono(en, t + t0, hz * 0.97, hz, d, 0.12 * k * v, { sube: 0.07 });
      soplo(en, t + t0, 'bandpass', 1500, 0.6, d, 0.05 * v, { sube: 0.07 });
    }
  }

  // ── Los fondos: suenan mientras su capa esté puesta ──
  /** @type {Record<string, (en: AudioNode, vivos: AudioScheduledSourceNode[]) => void>} */
  const FONDO = {
    brisa(en, vivos) {
      const s = suelta('rosa'), f = filtro('lowpass', 380, 0.4), g = gan(0.85);
      mece(f.frequency, 0.071, 130, vivos); mece(f.frequency, 0.17, 60, vivos); mece(g.gain, 0.053, 0.3, vivos);
      pasa(s, f, g, en); vivos.push(s);
    },
    fuente(en, vivos) {
      const s = suelta('blanco'), g = gan(0.72), h = suelta('blanco'), k = gan(0.22);
      mece(g.gain, 0.7, 0.13, vivos); mece(k.gain, 0.43, 0.08, vivos);
      pasa(s, filtro('bandpass', 1250, 0.5), g, en); pasa(h, filtro('bandpass', 3100, 0.8), filtro('lowpass', 5200), k, en); vivos.push(s, h);
    },
    lago(en, vivos) {
      const s = suelta('rosa'), f = filtro('bandpass', 420, 0.55), g = gan(0.6);
      mece(g.gain, 0.21, 0.32, vivos); mece(g.gain, 0.13, 0.2, vivos); mece(f.frequency, 0.21, 120, vivos);
      pasa(s, f, g, en); vivos.push(s);
    },
    hojas(en, vivos) {
      const s = suelta('blanco'), g = gan(0.55);
      mece(g.gain, 0.12, 0.26, vivos); mece(g.gain, 0.31, 0.16, vivos); mece(g.gain, 0.87, 0.07, vivos);
      pasa(s, filtro('highpass', 2300, 0.5), filtro('lowpass', 6200, 0.4), g, en); vivos.push(s);
    },
    grillos(en, vivos) {
      // El coro de lejos; los dos de cerca van aparte, en SUCESO.
      const s = suelta('blanco'), g = gan(0.5);
      mece(g.gain, 13.5, 0.4, vivos); mece(g.gain, 0.09, 0.1, vivos);
      pasa(s, filtro('bandpass', 4200, 9), filtro('lowpass', 5200), g, en); vivos.push(s);
    },
    lluvia(en, vivos) {
      const s = suelta('blanco'), h = suelta('rosa'), g = gan(0.75);
      mece(g.gain, 0.11, 0.14, vivos);
      pasa(s, filtro('highpass', 650, 0.5), filtro('lowpass', 4300, 0.4), g, en); pasa(h, filtro('bandpass', 360, 0.5), gan(1.1), en); vivos.push(s, h);
    },
    tejas(en, vivos) {
      const s = suelta('blanco');
      pasa(s, filtro('bandpass', 760, 1.1), gan(0.5), en); vivos.push(s);
    },
    brasas(en, vivos) {
      const s = suelta('rosa');
      pasa(s, filtro('bandpass', 520, 0.5), gan(0.35), en); vivos.push(s);
    },
    tren(en, vivos) {
      const s = suelta('rosa');
      pasa(s, filtro('lowpass', 240, 0.6), gan(0.8), en); vivos.push(s);
    },
  };

  // ── Lo que ocurre de vez en cuando: suena en `t` y devuelve cuánto falta para lo siguiente ──
  /** @type {Record<string, (en: AudioNode, t: number, m: any, v: number) => number>} */
  const SUCESO = {
    brisa: () => 60,
    fuente(en, t) {
      const f = entre(1500, 2600), p = aLado(en, entre(-0.4, 0.4));
      for (let i = 0, n = 1 + Math.floor(azar() * 3); i < n; i++) tono(p, t + i * entre(0.09, 0.17), f * entre(0.9, 1.15), f * 1.35, 0.075, 0.42);
      return entre(0.35, 1.5);
    },
    lago(en, t) { const f = entre(260, 420); tono(aLado(en, entre(-0.5, 0.5)), t, f, f * 2.1, 0.12, 0.34); if (azar() < 0.5) tono(en, t + 0.17, f * 1.2, f * 2.3, 0.09, 0.2); return entre(1.8, 5.5); },
    aves(en, t, _m, v) { const k = azar(); PAJAROS[k < 0.4 ? 0 : k < 0.68 ? 1 : k < 0.84 ? 2 : 3](aLado(en, entre(-0.85, 0.85)), t); return entre(1.1, 4.6) / Math.max(0.4, Math.min(1.5, v)); },
    grillos(en, t, m) {
      m.cerca ??= [aLado(en, -0.55), aLado(en, 0.6)];
      const p = m.cerca;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tono(p[0], t + i * 0.095 + j * 0.024, 4150, 4090, 0.022, 0.5);
      if (m.n % 3) for (let i = 0; i < 4; i++) tono(p[1], t + 0.52 + i * 0.07, 3560, 3510, 0.034, 0.36);
      return m.n % 9 === 0 ? entre(2.4, 4) : entre(1.08, 1.24);
    },
    ranas(en, t) {
      const f = entre(330, 560), p = aLado(en, entre(-0.8, 0.8)), n = 2 + Math.floor(azar() * 3);
      for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) tono(p, t + i * 0.34 + j * 0.03, f * (1 + 0.04 * j), f * 0.94, 0.04, 0.6, { tipo: 'triangle' });
      return entre(0.9, 3.2);
    },
    lluvia(en, t, m, v) {
      if (v > 0.85 && t - (m.trueno ?? t - 20) > 38) { m.trueno = t + entre(0, 22); for (const [d, k] of [[0, 1], [0.7, 0.7], [1.7, 0.5]]) soplo(en, t + d, 'lowpass', 130, 0.4, 2.6, 2.4 * k, { sube: 0.5, a: 60, color: 'rosa' }); }
      tono(aLado(en, entre(-0.8, 0.8)), t, entre(1300, 2700), 720, 0.05, 0.2);
      return entre(0.05, 0.24);
    },
    tejas(en, t, _m, v) { const f = entre(620, 1250); tono(aLado(en, entre(-0.7, 0.7)), t, f * 1.2, f, 0.06, 0.5 * entre(0.4, 1), { tipo: 'triangle' }); return v < 0.2 ? entre(0.5, 1.9) : entre(0.05, 0.2); },
    brasas(en, t) { soplo(aLado(en, entre(-0.3, 0.3)), t, 'bandpass', entre(900, 3200), 1.3, entre(0.012, 0.04), entre(0.3, 1.1), { sube: 0.002 }); return azar() < 0.3 ? entre(0.02, 0.08) : entre(0.12, 0.6); },
    guitarra(en, t, m) {
      if (!m.caja) { m.caja = filtro('lowpass', 2300, 0.5); const g = filtro('peaking', 190, 0.9); g.gain.value = 3; pasa(m.caja, g, en); }
      const e = m.caja, n = m.n % 17, humano = () => entre(0.003, 0.017);
      // Tras dieciséis compases deja la guitarra quieta un momento, para que se oiga el valle.
      if (n === 16) return entre(3.5, 7);
      if (m.aire === 'alegre') {
        const q = 0.26, [bajo, ...a] = SON[n % 8], canta = n > 3;
        cuerda(e, t + humano(), nota(RE, bajo - (bajo > -8 ? 12 : 0)), 0.62, 0.95);
        for (const k of [2, 4]) a.forEach((s, i) => cuerda(e, t + k * q + i * 0.014 + humano(), nota(RE, s - 12), 0.21, 0.3));
        if (canta) TONADA[n % 8].forEach((s, i) => { if (s !== null) cuerda(e, t + i * q + humano(), nota(RE, s), 0.34 + (i ? 0 : 0.06), 0.62); });
        return q * 6;
      }
      const q = 0.37, a = VUELTA[n % 8];
      [[0, 0, 0.56], [1, 1, 0.26], [2, 2, 0.28], [3, 3, 0.32], [4, 2, 0.24], [5, 1, 0.22]].forEach(([i, k, v]) => cuerda(e, t + i * q + humano(), nota(SOL, a[k]), v * entre(0.88, 1.08)));
      if (n > 7) for (const [i, s] of CANTO[n - 8]) cuerda(e, t + i * q + humano(), nota(SOL, s), i ? 0.26 : 0.32);
      return q * 6;
    },
    tambor(en, t, m) {
      const q = 0.26;
      tono(en, t, 120, 62, 0.3, 1, { sube: 0.006 });
      for (const [i, v] of m.n % 4 ? [[2, 0.3], [4, 0.42]] : [[2, 0.3], [3, 0.2], [4, 0.42], [4.5, 0.2], [5, 0.3], [5.5, 0.24]]) { soplo(en, t + i * q, 'bandpass', 1900, 0.7, 0.11, v * 0.8); tono(en, t + i * q, 210, 170, 0.09, v * 0.5, { sube: 0.004 }); }
      return q * 6;
    },
    campana(en, t, m) {
      if (m.repique === 'misa') { for (let i = 0; i < 5; i++) campana(en, t + i * 2.05, 0.72); return entre(34, 52); }
      if (m.repique === 'fiesta') { for (let i = 0; i < 12; i++) campana(en, t + i * 0.82, i % 2 ? 0.42 : 0.6, i % 2 ? 392 : 294); return entre(20, 30); }
      return 1;
    },
    cohetes(en, t, _m, v) { cohete(en, t, 0.7 + 0.3 * Math.min(1, v)); return entre(1.6, 4.4) / Math.max(0.4, Math.min(1.2, v)); },
    tren(en, t, m) {
      const fuerte = m.n % 4 === 1;
      soplo(en, t, 'bandpass', fuerte ? 420 : 640, 0.8, 0.14, fuerte ? 0.75 : 0.42, { sube: 0.022 });
      if (m.n % 5 === 0) for (const d of [0, 0.11]) soplo(en, t + d, 'bandpass', 1500, 2.2, 0.03, 0.2);
      return 0.21;
    },
  };

  // ── Las capas ──
  /** @type {Map<string, any>} */ const capas = new Map();
  let lejos = 0, /** @type {GainNode | undefined} */ toques;
  /** (850) Lo que un mapa le suma: sus fondos, sus sucesos, sus toques y el nivel de cada uno. @type {{ nivel: Record<string, number>, eco: Record<string, number>, toque: Record<string, (en: AudioNode, t: number, v: number) => void> }} */
  const suyo = { nivel: NIVEL, eco: ECO, toque: {} };
  /** Una capa se arma la primera vez que hace falta: su distancia (un filtro), su volumen, su lado y lo que manda al eco. */
  function capa(k, t) {
    let q = capas.get(k);
    if (q) return q;
    const entrada = filtro('lowpass', 9000, 0.3), volumen = gan(0), lado = c.createStereoPanner?.() ?? gan(1), vivos = [];
    pasa(entrada, volumen, lado, bus);
    if (suyo.eco[k]) pasa(lado, gan(suyo.eco[k]), eco);
    FONDO[k]?.(entrada, vivos);
    q = { entrada, volumen, lado, vivos, v: 0, x: 0, sigue: t + (k === 'campana' ? 0.4 : 0.05 + azar() * 0.5), calla: Infinity, m: { n: 0 } };
    capas.set(k, q);
    return q;
  }
  function quita(k, q) {
    capas.delete(k);
    for (const s of q.vivos) try { s.stop(); } catch { /* ya se había parado */ }
    q.lado.disconnect();
  }
  return {
    /** (601) Los instrumentos sueltos, para la banda de la rockola (rockola-musica.js). */
    voces: { c, tono, soplo, cuerda, silbato, gan, filtro, pasa, nota, bus, eco },
    /** (850) Los instrumentos de un mapa (sonidos-del-mar.js), antes de su primera escena. @param {(piezas: any) => any} de */
    suma(de) {
      const n = de({ c, azar, gan, filtro, pasa, tono, soplo, aLado, ruido, suelta, mece });
      Object.assign(FONDO, n.fondo);
      Object.assign(SUCESO, n.suceso);
      suyo.nivel = { ...NIVEL, ...n.nivel };
      suyo.eco = { ...ECO, ...n.eco };
      suyo.toque = n.toque;
    },
    /** Pone la escena desde `t`: cada cosa va a su volumen y a su lado despacio. @param {ReturnType<typeof import('./escenas-sonoras.js').escenaSonora> & { segundo?: number }} e `segundo`: por cuál va la hora, para lo que respira con ella */
    pon(e, t = c.currentTime, tarda = CAMBIO) {
      const de = lejos !== e.lejos;
      lejos = e.lejos;
      for (const [k, v] of Object.entries(e.capas)) {
        if (!v && !capas.has(k)) continue;
        const q = capa(k, t), x = e.lado[k] ?? 0, medio = k === 'tren' ? 0.45 : tarda;
        if (Math.abs(q.v - v) > 0.004 || (!v && q.v)) {
          q.volumen.gain.setTargetAtTime(v * suyo.nivel[k], t, medio);
          q.calla = v ? Infinity : t + 9 * medio + 4;
          // Lo que estaba callado no se pone al día de golpe: empieza ahora.
          if (!q.v && v) q.sigue = Math.max(q.sigue, t + 0.05);
          q.v = v;
        }
        if (q.x !== x && 'pan' in q.lado) { q.lado.pan.setTargetAtTime(x, t, medio); q.x = x; }
        if (de || !q.puesta) q.entrada.frequency.setTargetAtTime(k === 'brisa' || k === 'cohetes' ? 9000 : 9000 - 5200 * lejos * (k === 'aves' || k === 'grillos' ? 0.6 : 1), t, medio);
        q.puesta = true;
        q.m.aire = e.aire;
        if (e.segundo !== undefined) q.m.reloj = [e.segundo, t];
        if (k === 'campana') q.m.repique = e.campana;
      }
    },
    /** Escribe todo lo que tiene que sonar hasta el segundo `hasta`. */
    avanza(hasta) {
      const ahora = c.currentTime;
      for (const [k, q] of capas) {
        if (ahora > q.calla) { quita(k, q); continue; }
        if (!SUCESO[k]) continue;
        // Si la página estuvo ocupada, no se amontona lo atrasado.
        if (q.sigue < ahora) q.sigue = ahora + 0.03;
        for (let i = 0; q.sigue < hasta && i < 4000; i++) {
          if (q.v <= 0.012) { q.sigue += 0.5; continue; }
          q.sigue += SUCESO[k](q.entrada, q.sigue, q.m, q.v);
          q.m.n++;
        }
      }
    },
    /** La hora: tantos toques como diga el reloj, uno cada `cada` segundos. */
    hora(n, t = c.currentTime + 0.1, cada = 2.3) {
      const q = capa('campana', t);
      for (let i = 0; i < n; i++) campana(q.entrada, t + i * cada, 0.62);
      q.sigue = Math.max(q.sigue, t + n * cada + (cada > 2.5 ? 0.4 : 6));
    },
    silba(t = c.currentTime + 0.05) { silbato(capa('tren', t).entrada, t); },
    /** Lo que suena al tocar algo del paisaje. */
    toque(que, t = c.currentTime + 0.03, v = 1) {
      if (!toques) { toques = gan(0.15); toques.connect(bus); pasa(toques, gan(0.5), eco); }
      const en = toques;
      if (que === 'campana') campana(en, t, 0.9);
      else if (que === 'tren') silbato(en, t, 2.2);
      else if (que === 'aves') PAJAROS[Math.floor(azar() * 3)](en, t);
      else if (que === 'perro') { tono(en, t, 270, 150, 0.15, 0.5, { tipo: 'triangle' }); tono(en, t + 0.29, 310, 180, 0.13, 0.36, { tipo: 'triangle' }); }
      else if (que === 'gato') miau(en, t);
      else if (que === 'fogata') for (let i = 0; i < 9; i++) soplo(en, t + azar() * 0.9, 'bandpass', entre(900, 3000), 1.3, 0.03, 0.9, { sube: 0.002 });
      else if (que === 'lago') [0, 0.09, 0.21].forEach((d, i) => tono(en, t + d, 310 + 76 * i, 970, 0.14, 0.5));
      else if (que === 'chapuzon') { // el golpe en el agua, la cortina que cae y unas burbujas
        soplo(en, t, 'lowpass', 520, 0.7, 0.34, 2.2 * v, { sube: 0.006 });
        soplo(en, t + 0.04, 'bandpass', 1700, 0.6, 0.8, 1.1 * v, { sube: 0.05 });
        [0.42, 0.55, 0.63, 0.8].forEach((d, i) => tono(en, t + d, 240 + 70 * i, 620 + 90 * i, 0.08, 0.3 * v));
      } else if (que === 'fiesta') [0, 4, 7, 12, 9, 4].forEach((s, i) => cuerda(en, t + i * 0.19, nota(RE, s), 1));
      else suyo.toque[que]?.(en, t, v);
    },
    /** Entra y sale sin escalón: un clic se oye más que cualquier grillo. */
    abre(t = c.currentTime) { final.gain.setValueAtTime(0, t); final.gain.linearRampToValueAtTime(1, t + 1.6); },
    cierra(t = c.currentTime, dura = 0.35) { final.gain.cancelScheduledValues(t); final.gain.setTargetAtTime(0, t, dura / 5); },
  };
}
