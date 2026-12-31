// (850) Lo que se oye en la montaña tortuga y, desde el 902, en las islas del cielo: el mar. Se pide solo ahí y solo al encender el altavoz (sonidos-valle.js). Primero la regla, que
// parte de la de siempre (escenas-sonoras.js); después, los instrumentos que se le suman a la orquesta (orquesta.js: `suma`). Ni una grabación.

/** Lo que se oye desde cada lugar, de 0 a 1. Ella tiene la cabeza sobre la plaza: ahí se la oye respirar. @type {Record<string, Record<string, number>>} */
const DESDE = {
  portada: { olas: 0.6, palmas: 0.28, resuello: 0.55, gaviotas: 0.7, vidrio: 0.3 },
  plaza: { olas: 0.3, palmas: 0.5, resuello: 0.9, gaviotas: 0.45, vidrio: 1 },
  escuela: { olas: 0.32, palmas: 0.45, resuello: 0.6, gaviotas: 0.5, vidrio: 0.3 },
  tu: { olas: 0.42, palmas: 0.12, resuello: 0.7, gaviotas: 0.6, vidrio: 0.1 },
  cumbre: { olas: 0.36, resuello: 0.35, gaviotas: 0.5 },
  arriba: { olas: 0.4, resuello: 0.3, gaviotas: 0.6 },
  cueva: { olas: 0.2, resuello: 0.5 },
  laguna: { olas: 0.55, palmas: 0.4, resuello: 0.5, gaviotas: 0.7, vidrio: 0.08 },
  playa: { olas: 1, palmas: 0.3, gaviotas: 1 },
  milpa: { olas: 0.45, palmas: 0.3, resuello: 0.5, gaviotas: 0.7, camarones: 1, vidrio: 0.1 },
  tren: { olas: 0.75, palmas: 0.15, resuello: 0.2, gaviotas: 0.8 },
};
/** (902) En las islas el mar está abajo y las velas arriba: en la plaza se oye el puerto y, conforme se sube, la lona al viento. Las palmas de allá suenan aquí a vela suelta. */
const ISLAS = {
  portada: { olas: 0.34, palmas: 0.26, gaviotas: 0.8 },
  plaza: { olas: 0.2, palmas: 0.34, gaviotas: 0.5 },
  escuela: { olas: 0.18, palmas: 0.3, gaviotas: 0.5 },
  tu: { olas: 0.14, palmas: 0.5, gaviotas: 0.7 },
  cumbre: { olas: 0.06, palmas: 0.75, gaviotas: 0.75 },
  arriba: { olas: 0.05, palmas: 0.6, gaviotas: 0.6 },
  cueva: { olas: 0.12 },
  laguna: { olas: 0.3, palmas: 0.2, gaviotas: 0.6 },
  playa: { olas: 1, palmas: 0.35, gaviotas: 1 },
  milpa: { olas: 0.22, palmas: 0.2, gaviotas: 0.5 },
  tren: { olas: 0.55, palmas: 0.2, gaviotas: 0.8 },
};
const LADO = { portada: { olas: 0.35, resuello: 0.05, vidrio: -0.4, palmas: 0.2 }, plaza: { olas: 0.5, resuello: 0.35, palmas: -0.3 }, laguna: { resuello: -0.45, olas: 0.2 }, milpa: { resuello: -0.4 }, playa: { palmas: -0.4 } };
/** Cuánto se oye el caracol del caracolero desde cada lugar. */
export const CARACOLA = { plaza: 1, escuela: 0.6, portada: 0.55, laguna: 0.45, tu: 0.45, milpa: 0.4, cumbre: 0.3, arriba: 0.22, tren: 0.2, playa: 0.12 };

/** Cada cuánto respira Marea, en segundos, y en qué momento de esa vuelta empieza a soltar el aire: los de `valle3d/fuente/tortuga/respira.js`. */
export const RESPIRO = 7.5, SUELTA = RESPIRO / 4;
const tope = (x) => Math.max(0, Math.min(1, x)), entre01 = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** La escena de siempre, dicha para la costa. @param {ReturnType<typeof import('./escenas-sonoras.js').escenaSonora>} e @param {any} d lo mismo que recibió `escenaSonora` @param {string} [mundo] */
export function escenaDelMar(e, d, mundo = globalThis.document?.documentElement.dataset.mundo) {
  const enIslas = mundo === 'islas', lugar = DESDE[d.lugar] ? d.lugar : 'portada', cerca = (enIslas ? ISLAS : DESDE)[lugar], h = d.h, agua = d.tiempo?.lluvia ?? 0, viento = d.tiempo?.viento ?? 0;
  const noche = h < 12 ? 1 - entre01(4.6, 5.5, h) : entre01(17.9, 18.9, h), seco = 1 - 0.92 * tope(agua * 1.6);
  const fuerza = {
    olas: 0.75 + 0.15 * viento + 0.25 * agua, palmas: 0.45 + 0.55 * viento, resuello: 0.7 + 0.3 * noche,
    // Las gaviotas van con las lanchas: al amanecer, cuando vuelven, y a media tarde.
    gaviotas: (1 - noche) * seco * (0.5 + 0.5 * (1 - entre01(7.5, 9.5, h)) + 0.3 * entre01(15, 16.5, h)),
    vidrio: e.momento === 'tendedero' ? 0.6 + 0.4 * viento : 0,
    // En los meses de lluvia las salinas crían camarón, y el camarón chasquea.
    camarones: d.milpa && d.milpa !== 'siembra' && d.lluviosa ? 0.5 + 0.5 * noche : 0,
  };
  // En las islas hay bosque: ahí las hojas, las aves y los grillos se quedan como en el valle.
  const capas = { ...e.capas, ...(!enIslas && { hojas: 0, aves: r3((e.capas.aves ?? 0) * 0.5), grillos: r3((e.capas.grillos ?? 0) * 0.7) }), lago: r3((e.capas.lago ?? 0) * (lugar === 'playa' ? 0.35 : 0.8)) }, lado = { ...e.lado };
  for (const [k, v] of Object.entries(fuerza)) { capas[k] = r3((cerca[k] ?? 0) * v); lado[k] = LADO[lugar]?.[k] ?? 0; }
  // Lo que falta para que suelte el aire se cuenta con el reloj de la hora, el mismo que la mueve.
  return { ...e, capas, lado, segundo: (h % 1) * 3600 };
}
const r3 = (x) => Math.round(x * 1000) / 1000;

/** Los instrumentos, con las piezas de la orquesta. @param {any} o */
export function instrumentos({ c, azar, gan, filtro, pasa, tono, soplo, aLado, ruido, suelta, mece }) {
  const entre = (a, b) => a + (b - a) * azar();
  /** Una racha de ruido que sube y se va, por un filtro que se mueve: lo que dura más que el trozo de ruido da la vuelta. */
  function racha(en, t, { tipo = 'lowpass', de, a, q = 0.5, sube, baja, v, color = 'rosa' }) {
    const s = c.createBufferSource(), f = filtro(tipo, de, q), g = c.createGain();
    s.buffer = ruido(color);
    s.loop = true;
    f.frequency.setValueAtTime(de, t);
    f.frequency.exponentialRampToValueAtTime(a, t + sube);
    f.frequency.exponentialRampToValueAtTime(de, t + sube + baja);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + sube);
    g.gain.setTargetAtTime(0, t + sube, baja / 3.4);
    pasa(s, f, g, en);
    s.start(t, azar() * 3);
    s.stop(t + sube + baja * 1.7);
  }
  /** El caracol grande: un soplo que tarda en agarrar la nota, sube hasta ella y tiembla al final. Lleva quinta: es un cuerno, no un silbato. */
  function caracola(en, t, v = 1, dura = 2.7) {
    const f = filtro('lowpass', 300, 1.1), g = gan(0), tiembla = c.createOscillator(), cuanto = gan(0);
    f.frequency.setValueAtTime(260, t);
    f.frequency.linearRampToValueAtTime(1050, t + 0.55);
    f.frequency.linearRampToValueAtTime(620, t + dura);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5 * v, t + 0.34);
    g.gain.linearRampToValueAtTime(0.62 * v, t + dura * 0.6);
    g.gain.setTargetAtTime(0, t + dura * 0.86, 0.13);
    tiembla.frequency.value = 5.1;
    cuanto.gain.setValueAtTime(0, t);
    cuanto.gain.linearRampToValueAtTime(3.4, t + dura);
    pasa(tiembla, cuanto);
    for (const [m, k, tipo] of [[1, 0.52, 'sawtooth'], [1.003, 0.3, 'triangle'], [2, 0.12, 'triangle'], [3, 0.09, 'sine']]) {
      const o = c.createOscillator(), n = gan(k);
      o.type = tipo;
      o.frequency.setValueAtTime(196 * m * 0.9, t);
      o.frequency.exponentialRampToValueAtTime(220 * m, t + 0.42);
      o.frequency.setValueAtTime(220 * m, t + dura * 0.84);
      o.frequency.exponentialRampToValueAtTime(204 * m, t + dura + 0.3);
      cuanto.connect(o.frequency);
      pasa(o, n, f);
      o.start(t);
      o.stop(t + dura + 0.9);
    }
    pasa(f, g, en);
    tiembla.start(t);
    tiembla.stop(t + dura + 0.9);
    racha(en, t, { tipo: 'bandpass', de: 700, a: 1500, q: 0.7, sube: 0.3, baja: dura * 0.9, v: 0.1 * v });
  }
  /** Una gaviota: la voz se quiebra hacia abajo, unas veces una sola y otras en retahíla. */
  function gaviota(en, t) {
    const alto = entre(0.88, 1.14), n = azar() < 0.4 ? 1 : 2 + Math.floor(azar() * 4), lejos = entre(0.5, 1);
    for (let i = 0; i < n; i++) {
      const o = c.createOscillator(), f = filtro('bandpass', 1500 * alto, 1.6), g = gan(0), d = i ? 0.2 : 0.36, t0 = t + (i ? 0.46 + (i - 1) * 0.27 : 0);
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(610 * alto, t0);
      o.frequency.exponentialRampToValueAtTime(980 * alto, t0 + d * 0.26);
      o.frequency.exponentialRampToValueAtTime(560 * alto, t0 + d);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.7 * lejos, t0 + d * 0.22);
      g.gain.setTargetAtTime(0, t0 + d * 0.5, d * 0.17);
      pasa(o, f, g, en);
      o.start(t0);
      o.stop(t0 + d * 1.8);
    }
  }
  return {
    nivel: { olas: 0.23, palmas: 0.13, resuello: 0.18, gaviotas: 0.26, vidrio: 0.075, camarones: 0.16 },
    eco: { olas: 0.1, gaviotas: 0.6, vidrio: 0.3, resuello: 0.25 },
    toque: { caracola: (en, t, v) => caracola(en, t, 1.5 * v), gaviotas: gaviota },
    fondo: {
      /** El rumor de afuera, que no para. */
      olas(en, vivos) { const s = suelta('rosa'), g = gan(0.3); mece(g.gain, 0.09, 0.08, vivos); pasa(s, filtro('lowpass', 300, 0.4), g, en); vivos.push(s); },
      palmas(en, vivos) { const s = suelta('blanco'), g = gan(0.34); mece(g.gain, 0.11, 0.17, vivos); mece(g.gain, 0.29, 0.1, vivos); pasa(s, filtro('bandpass', 1900, 0.6), filtro('lowpass', 4200, 0.4), g, en); vivos.push(s); },
    },
    suceso: {
      /** Una ola: se levanta, rompe y se retira por la arena arrastrando conchitas. La siguiente llega antes de que esa acabe. */
      olas(en, t) {
        const p = aLado(en, entre(-0.5, 0.5)), v = entre(0.6, 1), llega = entre(1.3, 2);
        racha(p, t, { de: 230, a: entre(900, 1350), sube: llega, baja: 2.6, v: 1.15 * v });
        racha(p, t + llega * 0.8, { tipo: 'bandpass', de: 1500, a: 2700, q: 0.45, sube: 0.9, baja: 2.7, v: 0.3 * v, color: 'blanco' });
        for (let i = 0, n = 4 + Math.floor(azar() * 6); i < n; i++) soplo(p, t + llega + 1.5 + azar() * 1.7, 'bandpass', entre(1900, 3300), 3, 0.02, 0.16 * v, { sube: 0.002 });
        return entre(5, 8);
      },
      /** Las hojas de la palmera no susurran: castañetean, por ráfagas. */
      palmas(en, t, _m, v) {
        const p = aLado(en, entre(-0.6, 0.6)), n = 7 + Math.floor(azar() * 9), dura = entre(0.5, 1.1);
        for (let i = 0; i < n; i++) { const u = (i + azar()) / n; soplo(p, t + u * dura, 'bandpass', entre(1300, 2900), 1.7, 0.032, 0.62 * Math.sin(Math.PI * Math.min(1, u + 0.08)), { sube: 0.003 }); }
        return entre(1.2, 4.2) / Math.max(0.35, Math.min(1.2, v * 2));
      },
      /** El respiro de Marea, a la vez que se le ve bajar la cabeza: toma el aire despacio y lo suelta más despacio todavía. */
      resuello(en, t, m) {
        const s = (m.reloj?.[0] ?? 0) + t - (m.reloj?.[1] ?? 0), falta = (((SUELTA - s) % RESPIRO) + RESPIRO) % RESPIRO;
        if (falta > 2.6) return falta - 2.5;
        const en0 = t + falta;
        if (falta > 2.2) racha(en, en0 - 2.2, { tipo: 'bandpass', de: 420, a: 820, q: 0.9, sube: 1.7, baja: 0.5, v: 0.36 });
        racha(en, en0, { tipo: 'bandpass', de: 250, a: 560, q: 0.75, sube: 0.7, baja: 2.7, v: 1.2 });
        racha(en, en0, { de: 90, a: 150, sube: 0.8, baja: 2.2, v: 0.9 });
        return falta + RESPIRO - 2.5;
      },
      gaviotas(en, t, _m, v) { gaviota(aLado(en, entre(-0.9, 0.9)), t); return entre(2.6, 9) / Math.max(0.35, Math.min(1.3, v)); },
      /** Los vidrios que cuelga el vidriero: dos o tres se rozan, y a veces todos. */
      vidrio(en, t) {
        for (let i = 0, n = azar() < 0.25 ? 6 : 1 + Math.floor(azar() * 3); i < n; i++) { const f = [1568, 1760, 2093, 2349, 2637][Math.floor(azar() * 5)], d = t + i * entre(0.06, 0.2), v = entre(0.4, 1); tono(aLado(en, entre(-0.35, 0.35)), d, f, f, 1.1, 0.5 * v, { sube: 0.002 }); tono(en, d, f * 2.76, f * 2.76, 0.28, 0.12 * v, { sube: 0.002 }); }
        return entre(0.5, 2.6);
      },
      camarones(en, t) { soplo(aLado(en, entre(-0.7, 0.7)), t, 'bandpass', entre(1500, 3600), 2.4, 0.008, entre(0.4, 1.4), { sube: 0.001 }); return azar() < 0.4 ? entre(0.03, 0.09) : entre(0.12, 0.5); },
    },
  };
}
