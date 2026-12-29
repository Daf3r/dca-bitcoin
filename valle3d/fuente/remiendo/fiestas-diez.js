// (669) Los diez en las fechas del pueblo: se suman al guion de siempre, no lo cambian. Quién va a cada una, dónde se para y qué lleva lo aprobó el dueño (docs/valle-3d-guiones.md). A la misa,
// a la medianoche del 24, al circo, a la playa y a la calabiuza no va ninguno.
import { entre as funde, paseo, suelo } from './camina.js';
import { EN_MANO } from './enseres.js';
import { EN_MANO_ANO as M } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { U } from './materiales.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';
import { COSAS } from './cosas-diez.js';
import { aros, brilla, destello } from './luces-diez.js';

const { PI, cos, floor, max, min, sin } = Math;
const mod = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const R = '#d9382f', B = '#fff1dc', SUYO = { suyo: true };
/** Lo que hace cualquiera mientras espera: respira, se mece y mira de un lado a otro. */
const vive = (f, t) => ({ mece: 0.2 * sin(t * 0.9 + f), gira: 0.16 * sin(t * 0.33 + f * 2), baja: 0.05 + 0.04 * sin(t * 0.52 + f) });

/** @param {any} c las manos del motor (momentos.js: `suma`) y lo que ya tienen los ratos de todos los días (guiones-diez.js) */
export function fiestas({ GUION, P, invita, TALLA, lleva, enCabeza, cinne, cosas, de, hoy, reloj, foto, pieza, pega, taza, aMedidas, enMundo, volando, volandoPor, conFuego, cuelga, porSuHilo, DEL_HILO, RAMA, baja, aplaude }) {
  const F = {}, dia = () => hoy().hoy.slice(5), seg = (t) => (foto ? t : hoy().s ?? t);
  /** Le suma a un guion de siempre lo que diga `mas`; si ese día no toca, se queda igual. */
  const con = (k, mas) => {
    const antes = GUION[k];
    if (!antes) return;
    F[k] = (dato, cocina) => {
      const g = antes(dato, cocina), m = mas(g, dia(), dato);
      if (!m) return g;
      const une = (n) => (m[n] ? (...a) => { g[n]?.(...a); m[n](...a); } : g[n]), junta = (n) => () => [...(g[n]?.() ?? []), ...(m[n]?.() ?? [])];
      const van = { ...g.estan, ...m.estan };
      return Object.assign(Object.create(g), { fuera: [...(g.fuera ?? []), ...(m.fuera ?? [])], estan: van, saca: junta('saca'), lleva: () => { viste(Object.keys(van)); if (van.trepa) foquitos(navidad()); return junta('lleva')(); }, mueve: une('mueve'), remata: une('remata') });
    };
  };
  /** Uno de los diez, listo para vestirse. */
  const ven = (...qs) => { for (const q of qs) invita(q, { alto: TALLA[q] }); };
  // Del 24 de diciembre al 6 de enero, bufanda para los cuatro que no llevan nada al cuello.
  const FRIOLENTOS = ['inventor', 'garras', 'armadura', 'visor', 'visor-quieto'], abrigos = new Map(), navidad = () => dia() >= '12-01' || dia() <= '01-06';
  const viste = (quienes) => { const si = dia() >= '12-24' || dia() <= '01-06'; for (const q of FRIOLENTOS) if (quienes.includes(q)) { if (si && !abrigos.has(q)) abrigos.set(q, de[q].viste('bufanda', R, B)); const a = abrigos.get(q); if (a) a.visible = si; } };
  /** Algo en la cabeza que crece desde donde va puesto, no desde los pies. */
  const tocado = (q, k, y, hace) => cinne(q, k, 2, () => { const g = COSAS[hace](), o = g.clone(false); o.geometry = g.geometry.clone().translate(0, -y, 0); o.position.y = y - 49; return o; });
  const alFrente = (q, k, hace, y, z, rx) => cinne(q, k, 1, () => { const o = hace(); o.position.set(0, y - 12, z); o.rotation.x = rx; return o; });
  const enMano = (q, k, lado, hace, toma, s = 1) => lleva(q, k, lado, (l) => { const o = hace(l); o.scale.setScalar(s); return o; }, toma);
  /** Los brazos largos del inventor: a dónde llegan, y por dónde pasan para no rozar a nadie. */
  const brazo = (lado, yo, en, via, dedos, palma) => ({ lado, firme: 1, en: aMedidas(en, yo), via: via.map((w) => aMedidas(w, yo)), dedos, palma });
  /** Los aros del hechicero: se encienden al posarse y se apagan antes de irse. */
  const conAros = (t, k) => {
    const v = brilla() ? k : 0, a = pega('hechicero', 'aro izq', () => aros(21)), b = pega('hechicero', 'aro der', () => aros(14));
    a.position.set(-46, 66, 46); a.rotation.set(-0.1, -0.3, 0); a.userData.pon(0.4 + t * 1.5, v);
    b.position.set(53, 72, 26); b.rotation.set(-0.1, -0.2, 0); b.userData.pon(1.1 - t * 1.9, v);
  };
  // Sale por un lado, lejos de su cara, y sube por fuera de las ramas del árbol.
  const SUBE_A_LA_ESTRELLA = [[-10.7, 3.3, 96.6], [-11.7, 6.4, 95.5], [-12.1, 8.6, 93.9]];
  /** Hasta el lado de la iglesia hay casi el doble de camino: va a la misma velocidad, no más deprisa. */
  const lejos = { ...volando, dura: 6.4 };
  const conRuedas = { ...lejos, va(s, k, h, t) { const r = volando.va(s, k, h, t); conAros(t, paso(0.8, 1, k)); return r; } };
  /** En el aire, a un metro del suelo: sube y baja despacio. */
  const flota = (s, t, y) => { s.obj.position.y = y + 0.07 * sin(t * 1.6); return { vuela: 1, viento: 0.45 + 0.05 * sin(t * 1.1), aire: 0.3 * tope((y - PISO) / 5), suelo: PISO, propio: true }; };
  /** El que trepa, en su hilo, donde la ceiba tiene la rama. */
  const enSuHilo = (L, hace) => [L.x, L.z, L.ry, (u, s, t) => { baja(); const { a = 0.035 * sin(t * 1.3), ...h } = hace(t, s, u); cuelga(s, L, 1, a); return { ...DEL_HILO, ...h }; }, { ...SUYO, y: L.y, aire: porSuHilo(L) }];
  /** De pie es más alto que colgado: así salen las dos fotos aprobadas. */
  const mide = (alto) => { de.trepa.alto = alto; de.trepa.obj.scale.setScalar(alto / 100); }, dePie = () => { mide(3.3); foquitos(false); pega('trepa', 'hilo').visible = false; return []; };
  const CERCA = { ...RAMA.torres, y: 6.6 };
  /** Los foquitos van en el sitio del hilo, y el hilo se guarda. */
  const foquitos = (si) => { const h = pega('trepa', 'hilo', () => COSAS.hiloR(62), [0, -20, 25]), f = pega('trepa', 'foquitos', () => { const o = COSAS.foquitosR(62); o.scale.y = 1; return o; }, [0, -20, 25]); h.visible = !si; f.visible = si; f.scale.y = h.scale.y; };
  /** Alguien pasa cerca de `x`, `z`: de 0 a 1, con la fila de este cuadro. */
  const pasan = (qs, x, z, a, b) => qs.reduce((k, q) => { const p = de[q]?.obj; return p?.visible ? max(k, 1 - paso(a, b, Math.hypot(p.position.x - x, p.position.z - z))) : k; }, 0);
  const caja = (q, lado, a, b, toma, s = 1) => enMano(q, `caja ${a}`, lado, () => EN_MANO.caja(a, b), toma, s);

  // ── Navidad y fin de año ──
  con('posada', () => {
    ven('trepa');
    // Mira pasar la posada desde arriba. Cuando cantan, se queda quieto.
    return { estan: { trepa: enSuHilo(CERCA, (t) => { const m = de.maestra.obj.position, anda = paso(0.3, 2.4, Math.hypot(m.x + 28.2, m.z - 103.8)); return { a: 0.02 + 0.045 * anda * sin(t * 1.2), gira: tope((m.x - CERCA.x) * 0.055, -0.6, 0.6) * (0.35 + 0.65 * anda), baja: 0.12 + 0.04 * sin(t * 0.8), mece: 0.25 * anda * sin(t * 1.6) }; }) } };
  });
  con('tamales', (_g, f) => {
    if (f !== '12-24') return null;
    ven('cuernos', 'inventor');
    const YO = { p: [-8.6, suelo(-8.6, 97.6), 97.6], ry: -0.5, alto: 3.4 }, ESTRELLA = brazo(0, YO, [-12.5, 9.5, 92.6], SUBE_A_LA_ESTRELLA, [-0.7, 0.6, -0.2], [-0.5, 0.3, -0.8]), C = 15;
    // Dejan libre el carril de Puppy, que al llegar al sur de la fuente pasa por z = 108.3.
    // Los oseznos usan los cuernos de árbol y él se deja: agacha la cabeza cuando le cuelgan otra.
    return {
      fuera: ['globero'], // esos días está con sus globos donde el inventor se para
      estan: {
        cuernos: [-46.4, 111.2, 0.35, (t) => { const u = mod(t, C), k = entre(u, 2.4, 3.4, 7.4, 8.6), r = entre(u, 9.4, 10, 11.6, 12.4); return { manos: [P.cae, [P.enPanza, P.cae, 0.5 * r]], gira: 0.22 * k - 0.2 * r + 0.06 * sin(t * 0.4), baja: 0.34 * k + 0.1 * r, ladea: 0.07 * r, cielo: 0.25 * r, mece: 0.2 * sin(t * 0.9) * (1 - k) }; }, SUYO],
        osezno: [-43.8, 111.7, -1.1, (t) => { const u = mod(t, C), k = entre(u, 1.6, 3.2, 7.2, 8.6), j = entre(u, 10, 10.5, 12.6, 13.2); return { manos: [[P.llevaBola, P.cuelgaBola, k], [V.junta, V.abre, j * (0.3 + 0.25 * sin(t * 6))]], cielo: 0.25 + 0.35 * k, brinca: j > 0.6 ? mod(u - 10.6, 0.65) / 0.65 : 0, prepara: 0.2 * entre(u, 3.4, 4, 6.6, 7.2), mece: 0.35 * sin(t * 1.4) * (1 - k) }; }],
        osezna: [-40.6, 110.3, -1.1, (t) => { const u = mod(t, C), k = entre(u, 8.2, 8.8, 12.4, 13.2), p = aplaude(0)(t); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, k]] })), cielo: 0.42, brinca: k > 0.7 ? mod(u - 9, 0.7) / 0.7 : 0, mece: 0.4 * sin(t * 1.5), gira: 0.1 }; }],
        // Estira el brazo, endereza la estrella y lo recoge para verla.
        inventor: [-8.6, 97.6, -0.5, (t) => { const u = mod(t, 19), k = paso(1, 4.6, u) * (1 - paso(11, 14.2, u)); ESTRELLA.en[0] = ESTRELLA.x0 ??= ESTRELLA.en[0]; ESTRELLA.en[1] = (ESTRELLA.y0 ??= ESTRELLA.en[1]) + 3 * entre(u, 5.4, 6, 6.6, 7.2) - 2.4 * entre(u, 7.6, 8.2, 8.8, 9.4); return { alarga: { ...ESTRELLA, k }, manos: [P.cae, [P.cae, P.ofrece, 0.5 * entre(u, 14, 14.8, 16.6, 17.6)]], cielo: 0.4 * max(k, entre(u, 13.6, 14.4, 17, 18)) + 0.06, ladea: 0.08 * sin(u * 1.5) * entre(u, 14, 14.6, 16.6, 17.4), mece: 0.2 * sin(t * 0.9) * (1 - k) }; }, { ...SUYO, y: YO.p[1] }],
      },
      lleva: () => [tocado('cuernos', 'esferas', 118, 'esferasR'), enMano('osezno', 'esfera', 0, () => { const g = COSAS.esferaR(), o = g.clone(false); o.geometry = g.geometry.clone().translate(0, 6, 3); return o; }, P.cuelgaBola)],
    };
  });
  con('cena', (_g, f) => {
    if (f !== '12-24') return null;
    ven('rey', 'trepa');
    // Llega a cenar con un regalo en las manos y no dice de quién es.
    return {
      estan: {
        rey: [-44.6, 108.75, 0.6, (t) => { const u = mod(t, 21), k = entre(u, 3, 3.8, 6, 7), r = entre(u, 11, 12, 15.6, 16.8); return { manos: [V.caja, V.caja], baja: 0.42 * k + 0.05, gira: 0.28 * r - 0.1 * (1 - r) * (1 - k), cielo: 0.05 * r, mece: 0.16 * sin(t * 0.8), viento: 0.06 }; }, SUYO],
        trepa: enSuHilo(CERCA, (t) => { const u = mod(t, 23), k = entre(u, 5, 5.8, 8.4, 9.2); return { manos: [{ capas: [[P.hiloA, 1], [P.saluda, 0.85 * k * (0.8 + 0.2 * sin(t * 6))]] }, P.hiloB], gira: 0.3 * sin(t * 0.36), baja: 0.1 }; }),
      },
      lleva: () => [tocado('rey', 'ribete', 88, 'ribeteR'), caja('rey', 0, '#8c3b3b', '#f0bd45', V.caja)],
    };
  });
  con('estrena', () => {
    ven('armadura'); conFuego('armadura');
    // Un juguete amaneció sin andar: le da vuelta a la llave, lo acerca al oído y otra vez.
    return {
      estan: { armadura: [-44.6, 108.6, 0.6, (t, s) => { const u = mod(t, 12), k = entre(u, 0.8, 1.6, 6.4, 7.2), oye = entre(u, 7.4, 8.2, 10, 11); P.aprieta.en[0] = 27 + 2.2 * sin(t * 5.2) * k; P.aprieta.en[1] = 47 + 1.6 * cos(t * 5.2) * k; s.pecho(t, 0.4 + 0.3 * sin(t * 1.3)); s.fuego(t, 0); return { manos: [P.enPalma, [P.cae, P.aprieta, max(0.55, k)]], baja: 0.45 + 0.06 * sin(t * 2.6) * k - 0.12 * oye, ladea: 0.12 * oye, gira: 0.1 * oye, mece: 0.14 * sin(t * 0.9) }; }, { ...SUYO, aire: lejos }] },
      lleva: () => [caja('armadura', 0, '#2f8f5b', '#f0bd45', P.enPalma, 0.8), enMano('armadura', 'llave', 1, () => COSAS.llaveR(), P.aprieta)],
    };
  });
  con('limpia', (_g, f) => {
    if (f !== '12-31' && f !== '01-01') return null;
    const ano = f === '12-31';
    ven('garras');
    if (ano) { ven('armadura'); conFuego('armadura'); }
    // Junta las hojas con las garras mientras barren la panadera y el cartero.
    const garras = [-32, 105.9, -0.5, (t) => { const u = mod(t, 9), k = entre(u, 0, 0.6, 6.6, 7.4), w = t * 3.1; P.rastrea.en[1] = 22 + 3 * sin(w) * k; P.rastrea.en[2] = 34 + 5 * cos(w) * k; P.rastrea2.en[1] = 26 - 3 * sin(w) * k; P.rastrea2.en[2] = 32 - 5 * cos(w) * k; return { manos: [[P.cae, P.rastrea, 0.35 + 0.65 * k], [P.cae, P.rastrea2, 0.35 + 0.65 * k]], baja: 0.2 + 0.6 * k, cielo: 0.1 * (1 - k), gira: 0.12 * sin(w * 0.5) * k + 0.35 * entre(u, 7, 7.5, 8.3, 8.9), mece: 0.5 * sin(w) * k }; }, SUYO];
    const LIMPIO = [-18.1, 104.6, -0.85];
    return {
      estan: {
        garras,
        ...(ano && {
          osezno: [-42.2, 106.2, 0.5, (t) => { const u = mod(t, 9), k = entre(u, 2, 2.5, 4.4, 5); return { manos: [V.junta, [V.junta, P.senala, k]], cielo: 0.4 * k, gira: 0.3 * k + 0.2 * sin(t * 0.5) * (1 - k), mece: 0.4 * sin(t * 1.3) }; }],
          osezna: [-27, 107.6, -1.1, (t) => { const u = mod(t, 9), k = entre(u, 6.8, 7.3, 8.4, 8.9), p = aplaude(1)(t); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, k]] })), baja: 0.15 * (1 - k), brinca: k > 0.7 ? mod(u - 7.4, 0.7) / 0.7 : 0, mece: 0.4 * sin(t * 1.5) }; }],
          // Le saca brillo al farol, en el aire.
          armadura: [...LIMPIO, (t, s) => { const u = mod(t, 11), k = entre(u, 0.4, 1.2, 7.4, 8.4), w = t * 4.4; P.frota.en[0] = 22 + 5 * cos(w) * k; P.frota.en[1] = 50 + 5 * sin(w) * k; const h = flota(s, t, 3.05); s.fuego(t, 1); s.pecho(t, 0.6); return { ...h, manos: [P.vuela, P.frota], gira: 0.08 * cos(w) * k, cielo: 0.02 + 0.12 * (1 - k), ladea: 0.12 * (1 - k), mece: 0.25 * sin(w) * k }; }, { ...SUYO, y: 3.05, aire: { ...volando, pisa: false } }],
        }),
      },
      saca: () => [pieza('monton', () => { const o = COSAS.montonR(); o.scale.setScalar(0.034); return o; }, -34, PISO + 0.02, 107.4)],
      lleva: () => (ano ? [enMano('armadura', 'trapo', 1, () => { const g = COSAS.trapoR('#ffe9b8'); g.geometry.translate(0, 1.6, 5.6); return g; }, P.frota, 1.25)] : []),
    };
  });
  con('finde', () => {
    ven('escudo', 'hechicero', 'martillo');
    // El del escudo pasa las doce uvas; los otros dos esperan y, después de la última campanada, miran los cohetes.
    let u = -999;
    const ya = (a = 0) => paso(36.4 + a, 38.2 + a, u);
    return {
      estan: {
        escudo: [-30, 109.7, -0.3, (t) => { const c = mod(t, 14), i = entre(c, 1, 2, 4.6, 5.6), d = entre(c, 7, 8, 10.6, 11.6); return { manos: [P.bandeja, P.bandeja], gira: 0.34 * i - 0.34 * d, baja: 0.14 * (i + d), cielo: 0.25 * ya(), mece: 0.15 * sin(t * 0.9), brinca: 0 }; }, SUYO],
        martillo: [-50.6, 102.8, 0.55, (t) => ({ manos: [P.puno, [P.llevaMartillo, P.alto, ya(0.6)]], cielo: 0.12 + 0.4 * ya(0.6), viento: 0.12 + 0.12 * ya(0.6), baja: 0.02 + 0.05 * sin(t * 0.7), gira: 0.15 * sin(t * 0.31), mece: 0.16 * sin(t * 0.8) }), SUYO],
        hechicero: [-21.5, 102.4, -0.35, (t, s) => { const h = flota(s, t, 1.6); conAros(t, 0.25 + 0.75 * ya(1)); return { ...h, manos: [P.plan2, P.guia2], cielo: 0.15 + 0.25 * ya(1), gira: 0.12 * sin(t * 0.37) }; }, { ...SUYO, y: 1.6, aire: conRuedas }],
      },
      lleva: () => [alFrente('escudo', 'bandeja', () => COSAS.bandejaR(), 38, 43, 0.3), enMano('martillo', 'martillo', 1, () => COSAS.martilloR(), P.alto)],
      mueve: (t) => { u = reloj(t); },
    };
  });
  con('genesis', () => {
    ven('visor-quieto');
    // Baja la luz del visor para que brillen los tres cubos.
    return { estan: { 'visor-quieto': [-44.6, 108.6, 0.6, (t) => { const k = entre(mod(t, 17), 6, 7, 11, 12.4); return { manos: [V.junta, V.junta], baja: 0.16 + 0.1 * k, gira: 0.1 + 0.2 * k, mece: 0.16 * sin(t * 0.8) }; }, SUYO] } };
  });
  con('guarda', () => {
    ven('inventor');
    const YO = { p: [-8.6, suelo(-8.6, 97.6), 97.6], ry: -0.5, alto: 3.4 }, ESTRELLA = brazo(0, YO, [-12.5, 9.5, 92.6], SUBE_A_LA_ESTRELLA, [-0.7, 0.6, -0.2], [-0.5, 0.3, -0.8]);
    // Baja la estrella sin escalera: llega, la suelta con cuidado, y mira cómo va quedando el árbol.
    return { estan: { inventor: [-8.6, 97.6, -0.5, (t) => { const u = mod(t, 17), k = paso(1, 4.6, u) * (1 - paso(9, 12.4, u)); return { alarga: { ...ESTRELLA, k }, manos: [P.cae, [P.cae, P.ofrece, 0.5 * entre(u, 12.4, 13.2, 15, 16)]], cielo: 0.08 + 0.34 * k, ladea: 0.06 * sin(u * 1.3) * k, mece: 0.2 * sin(t * 0.9) * (1 - k) }; }, { ...SUYO, y: YO.p[1] }] } };
  });

  // ── De enero a mayo ──
  const conFlor = (q) => enMano(q, 'flor', 1, () => COSAS.florR(), P.taza);
  con('abuelos', () => {
    ven('escudo');
    // Espera su turno: la mira, la huele y se la vuelve a preparar.
    return { estan: { escudo: [-22.2, 103.6, -0.6, (t) => { const u = mod(t, 16), k = entre(u, 4, 5, 7.6, 8.8); return { ...vive(1, t), manos: [P.cae, [P.taza, P.huele, k]], baja: 0.06 + 0.28 * k, ladea: 0.08 * entre(u, 10, 10.8, 13, 14) }; }, SUYO] }, lleva: () => [conFlor('escudo')] };
  });
  con('amistad', () => {
    ven('cuernos');
    // La tarjeta es para la panadera: la mira a ella, se anima, y baja la vista.
    return { estan: { cuernos: [-44.6, 108.6, 0.6, (t) => { const u = mod(t, 18), k = entre(u, 5, 6, 9.4, 10.2); return { manos: [[P.cae, V.junta, 0.6], [V.caja, V.brindis, 0.28 * k]], baja: 0.25 - 0.2 * k, gira: 0.28 * k, cielo: 0.06 * k, ladea: 0.06 * sin(t * 0.7), mece: 0.3 * sin(t * 1.1) }; }, SUYO] }, lleva: () => [enMano('cuernos', 'tarjeta', 1, M.tarjeta(R), V.caja)] };
  });
  con('boda', () => {
    ven('hechicero');
    // Sube las dos manos y los pétalos caen más despacio; las baja, y caen como siempre.
    const D = 26, brio = (u) => 1 - 0.82 * entre(u, 4, 6.4, 16, 18.6), PIERDE = [0];
    for (let i = 1; i <= D * 10; i++) PIERDE.push(PIERDE[i - 1] + (1 - brio(i / 10 - 0.05)) * 0.1);
    const suyo = { value: 0 };
    return {
      estan: { hechicero: [-49.2, 107.6, 0.6, (_u, _s, t) => { const u = mod(t, D), k = entre(u, 3.2, 5.8, 16.4, 18.8), a = entre(u, 2.2, 3.4, 3.6, 5.8); P.alza.en[1] = 82 + 1.6 * sin(u * 1.5) * k; const m = { capas: [[P.cae, 1], [P.palmaArriba, a], [P.alza, k]] }; return { manos: [m, m], cielo: 0.42 * k, viento: 0.14 + 0.2 * k, mece: 0.15 * sin(t * 1.2), baja: 0.05 * (1 - k) + 0.02 * sin(t * 0.7) }; }, { ...SUYO, aire: { ...volandoPor(-1.2, 8, -2), dura: lejos.dura } }] },
      remata(_u, t) {
        const m = cosas.get('petalos')?.material.uniforms, u = mod(t, D) * 10, i = min(D * 10 - 1, floor(u));
        if (!m) return;
        m.uTiempo = suyo;
        suyo.value = U.uTiempo.value - floor(t / D) * PIERDE.at(-1) - mezcla(PIERDE[i], PIERDE[i + 1], u - i);
      },
    };
  });
  con('inaugura', (g) => {
    ven('garras');
    // A la izquierda de la panadera, ofrece una garra para el listón; la abuela le enseña sus tijeras y él la guarda.
    const [[ax, az, ar], [bx, bz]] = [g.estan.panadera, g.estan.cartero], k0 = 2.5 / 8.2;
    return { estan: { garras: [ax + (ax - bx) * k0, az + (az - bz) * k0, ar + 0.04, (t) => { const k = entre(t, 3.4, 4.4, 6.2, 7.2), y = paso(10, 10.8, t), p = aplaude(0.4)(t); return { ...vive(2, t), manos: [{ capas: [[P.cae, 1], [p.manos[0], 0.9 * y]] }, { capas: [[P.cae, 1], [P.ofrece, k], [p.manos[1], 0.9 * y]] }], gira: 0.3 * k + 0.12, baja: 0.1 * k }; }, { ...SUYO, ...(g.estan.panadera[4]?.y !== undefined && { y: g.estan.panadera[4].y }) }] } };
  });
  con('ramos', () => {
    ven('trepa');
    // Ese día no se cuelga: acompaña de pie, con su palma.
    return { estan: { trepa: [-28.4, 103.4, -0.5, (t) => ({ manos: [P.cae, V.vara], mece: 0.5 * sin(t * 1.5 + 0.8), baja: 0.12 + 0.08 * sin(t * 0.4 + 2), gira: 0.1 * sin(t * 0.3) }), SUYO] }, lleva: () => [...dePie(), enMano('trepa', 'palma', 1, M.palma, V.vara)] };
  });
  // Jueves y Viernes Santo: sin escudo, las manos juntas y la cabeza baja. Solo respira.
  con('silencio', () => { ven('escudo'); return { estan: { escudo: [-23.4, 104, -0.5, (t) => ({ manos: [V.junta, V.junta], baja: 0.6 + 0.02 * sin(t * 0.75), mece: 0.05 * sin(t * 0.55) }), SUYO] } }; });
  con('lectura', () => {
    ven('hechicero');
    // Lee flotando. Las hojas se le pasan solas: él sigue el renglón con la vista.
    return { estan: { hechicero: [-22.2, 103.6, -0.5, (t, s) => { const u = mod(t, 9), h = flota(s, t, 0.9); return { ...h, manos: [V.libroA, V.libroB], baja: 0.33 + 0.03 * sin(t * 0.9) - 0.2 * entre(u, 7.4, 7.8, 8.2, 8.7), gira: mezcla(-0.14, 0.14, mod(t, 3) / 3) * (1 - paso(2.7, 3, mod(t, 3))) - 0.14 * paso(2.7, 3, mod(t, 3)) }; }, { ...SUYO, y: 0.9, aire: volando }] }, lleva: () => [enMano('hechicero', 'libro', 1, M.libro, V.libroB)] };
  });
  con('cruz', () => {
    ven('martillo');
    // Trae un mango para la cruz y espera a que la abuela le diga dónde.
    return { estan: { martillo: [-21.8, 103.6, -0.6, (t) => { const u = mod(t, 15), k = entre(u, 4, 5, 8, 9), b = entre(u, 10, 10.8, 12.4, 13.4); return { manos: [P.cae, [V.vaso, V.brindis, 0.3 * k]], gira: -0.28 * k + 0.1 * sin(t * 0.33) * (1 - k), baja: 0.06 + 0.24 * b, cielo: 0.06 * k, mece: 0.16 * sin(t * 0.8), viento: 0.1 }; }, SUYO] }, lleva: () => [enMano('martillo', 'mango', 1, M.mango, V.vaso)] };
  });
  con('mananitas', (g) => {
    ven('garras');
    // Una vez cada media hora: llega el último y no canta. La abuela camina hasta él y le recibe la flor. Lo demás del tiempo, cada quien en lo suyo.
    const EL = [-41.75, 105], ELLA = [-39.4, 104.9], CASA = [-33.4, 97.7], POR = [CASA, [-35.1, 99.6], [-36, 101.9], [-37.2, 104], ELLA], va = paseo(POR, 1.65), vuelve = paseo([...POR].reverse(), 1.65), D = 1800, S0 = 3.6, LL = S0 + va.dura, X = LL - 9.6, T = 12.6 + X, S1 = 19.6 + X, FIN = S1 + vuelve.dura, HEL = -0.4, HELLA = 0.9;
    const fijo = { p: [EL[0], PISO, EL[1]], ry: HELLA, alto: 3.3 }, ella = { p: [ELLA[0], PISO, ELLA[1]], ry: HEL, alto: 3.2 }, W = [mezcla(EL[0], ELLA[0], 0.5), PISO + 1.34, mezcla(EL[1], ELLA[1], 0.5) + 0.84], a = aMedidas(W, fijo), b = aMedidas(W, ella), K = {};
    const DA = { en: [-a[0], a[1], a[2] - 5], dedos: [-0.2, 0.05, 0.97], palma: [-0.97, 0, -0.2], polo: [44, 28, 6] }, TOMA_ = { ...DA, en: [-b[0], b[1], b[2] - 5] }, canta = g.estan.abuela[3], deElla = g.estan.osezna[3];
    /** Ya sin flor, espera; antes de la vuelta siguiente se saca otra de atrás. */
    const trae = (u) => paso(D - 9, D - 8, u);
    let llego = Infinity;
    /** La vuelta que ya iba andando cuando se abrió la app no se coge a medias: ese rato él sigue ahí, con su flor. */
    const clip = (t) => { const u = mod(seg(t) - 24, D); return u > t - llego - 8 ? -5 : u; };
    return {
      estan: {
        garras: [...EL, 0.62, (_w, s, t) => { const u = clip(t), v = entre(u, 9 + X, 9.35 + X, 9.7 + X, 10.3 + X), n = entre(u, 15.4 + X, 16.2 + X, 17 + X, 18 + X); s.obj.rotation.y = mezcla(0.62, HELLA, entre(u, 7.6 + X, 9 + X, 20.4 + X, 22 + X)); return { manos: [P.cae, { capas: [[P.cae, 1], [P.taza, u < T ? 1 : trae(u) * paso(D - 7.4, D - 5.6, u)], [P.huele, entre(u, 2.5, 3.4, 5.4, 6.4)], [DA, entre(u, 10.1 + X, 11.6 + X, 12.9 + X, 14.2 + X)]] }], baja: 0.3 * entre(u, 2.6, 3.4, 5, 6) + 0.35 * v + 0.75 * n + 0.04, gira: -0.25 * entre(u, 6, 6.8, 8, 9) + 0.5 * entre(u, 18.4 + X, 19.4 + X, 21 + X, 23 + X) + 0.35 * entre(u, 12.9 + X, 13.7 + X, 14.4 + X, 15.4 + X) + (u > 34 ? 0.14 * sin(t * 0.33) : 0), mece: 0.14 * sin(t * 0.8) }; }, SUYO],
        abuela: [...CASA, 0.02, (w, s, t) => {
          const u = clip(t), fuera = u > S0 - 0.6 && u < FIN + 1, ida = u < 14 + X, [x, z, r, d, brio] = ida ? va.en(u - S0) : vuelve.en(u - S1), k = entre(u, 2.4, 3.4, FIN + 1.2, FIN + 2.2);
          if (fuera) { s.obj.position.set(x, PISO, z); s.obj.rotation.y = ida ? mezcla(mezcla(0.02, r, paso(S0 - 0.4, S0 + 0.8, u)), HEL, paso(LL - 1.2, LL + 0.2, u)) : mezcla(giro(HEL, r, paso(S1 - 0.7, S1 + 1, u)), 0.02, paso(FIN - 1, FIN + 0.6, u)); }
          const n = entre(u, 15.4 + X, 16.2 + X, 17 + X, 18 + X), planta = entre(u, FIN + 0.2, FIN + 0.9, FIN + 1.2, FIN + 2), h = { manos: [{ capas: [[P.cae, 1], [V.junta, 1 - paso(3, 4.4, u) + paso(FIN + 1.4, FIN + 2.2, u)]] }, { capas: [[P.cae, 1], [TOMA_, entre(u, 10.8 + X, 12.2 + X, 13.2 + X, 14.4 + X)], [P.huele, entre(u, 13.2 + X, 14.4 + X, 17.2 + X, 18.4 + X)], [V.caja, entre(u, 17.2 + X, 18.4 + X, FIN + 0.2, FIN + 1.4)]] }], anda: brio, zanco: d / 1.8, baja: 0.4 * entre(u, 13.7 + X, 14.4 + X, 15.2 + X, 16 + X) + 0.3 * n + 0.6 * planta, gira: -0.35 * entre(u, 9 + X, 10 + X, 18 + X, 19 + X), mece: 0.1 * sin(t * 2.6) * (1 - brio), propio: true };
          return k <= 0 ? canta(w, s, t) : k >= 1 ? h : funde(canta(w, s, t), h, k);
        }],
        // Se corre un paso, con su ramo, para dejarle el camino.
        osezna: [-34.3, 102.3, 0.3, (w, s, t) => { const k = entre(clip(t), 12.8 + X, 13.3 + X, 15.4 + X, 16 + X); return { ...deElla(w, s, t), saluda: 0.8 * k, brazo: -1 }; }],
      },
      lleva: () => { K.el = conFlor('garras'); K.ella = enMano('abuela', 'flor', 1, () => COSAS.florR(), TOMA_); return [K.el, K.ella]; },
      mueve(u, t) { llego = t - u; }, remata(_w, t) { const u = clip(t), f = K.el.children[0], h = K.ella.children[0], n = 1 - paso(FIN + 0.7, FIN + 1.3, u); f.visible = u < T || trae(u) > 0.01; f.scale.setScalar(u < T ? 1 : max(0.01, trae(u))); h.visible = u >= T && n > 0.01; h.scale.setScalar(max(0.01, n)); },
    };
  });
  con('pizza', (g) => {
    ven('cuernos');
    // Mira la última porción. Cuando la panadera voltea, él mira al cielo.
    return { estan: { musico: [-43.3, 101.2, 0.5, ...g.estan.musico.slice(3)], cuernos: [-26.3, 103.6, -0.7, (t) => { const u = mod(t, 14), k = entre(u, 7, 7.5, 10, 10.8); return { manos: [V.junta, V.junta], baja: 0.22 * (1 - k), gira: -0.24 * (1 - k) + 0.35 * k, cielo: 0.4 * k, ladea: 0.08 * k, mece: 0.3 * sin(t * 1.1) + 0.4 * k * sin(t * 3) }; }, SUYO] } };
  });

  // ── De junio a noviembre ──
  con('padre', () => {
    ven('martillo');
    const YO = { p: [-44.6, PISO, 108.75], ry: 0.6, alto: 3.7 }, [x, , z] = enMundo([35, 0, 36], YO);
    // Con el martillo parado en el suelo, ve al osezno a hombros y asiente.
    return {
      estan: { martillo: [-44.6, 108.75, 0.6, (t) => { const u = mod(t, 13), k = entre(u, 5, 5.4, 7.2, 7.8); return { manos: [P.puno, P.sobreMango], baja: 0.04 + 0.3 * k * max(0, sin((u - 5) * 4.6)), gira: 0.16 + 0.12 * sin(t * 0.33) * (1 - k), cielo: 0.06, mece: 0.12 * sin(t * 0.8), viento: 0.1 }; }, SUYO] },
      saca: () => [pieza('mazo del padre', () => { const g = COSAS.martilloR(), o = g.clone(false); o.geometry = g.geometry.clone().rotateX(PI); o.scale.setScalar(0.037); return o; }, x, PISO + 1.12, z, 0.6)],
    };
  });
  con('arbol', () => {
    ven('trepa');
    // Mide el arbolito con la mano: cuando crezca, ahí se cuelga.
    return { estan: { trepa: [-22.2, 103.6, -0.7, (t) => { const u = mod(t, 14), k = entre(u, 2, 3, 6, 7), a = entre(u, 7.6, 8.4, 11, 12); P.mide.en[1] = 47 + 3 * sin(u * 2.4) * k; return { manos: [P.cae, [P.cae, P.mide, max(k, 0.9 * a)]], gira: -0.3 * k - 0.1, baja: 0.18 * k, cielo: 0.45 * a, mece: 0.2 * sin(t * 1.1) }; }, SUYO] }, lleva: dePie };
  });
  con('maestro', () => {
    ven('inventor');
    // Vino a devolverle un libro a su colega, y no se estira: hay gente en medio.
    return { estan: { inventor: [-22.4, 103.6, -0.7, (t) => { const u = mod(t, 16), k = entre(u, 6, 7, 10, 11.2); return { manos: [V.libroA, V.libroB], baja: 0.26 * (1 - k) + 0.03 * sin(t * 0.8), gira: -0.22 * k, cielo: 0.08 * k, mece: 0.18 * sin(t * 0.9) }; }, SUYO] }, lleva: () => [enMano('inventor', 'libro', 1, M.libro, V.libroB)] };
  });
  con('adorna', () => {
    ven('trepa');
    const D = 16, L = { ...RAMA.torres, x: -36.8, z: 96.4, rama: 7.35, y: 6.6, ry: 0.25 }, K = {};
    // La tira de papel picado, entre él y el cartero: los dos la jalan, se tensa, él la amarra y la prueba.
    const jala = (u) => paso(2.2, 4.6, u) * (1 - paso(14.8, 16, u)), prueba = (u) => entre(u, 10.9, 11.3, 11.5, 12.1);
    return {
      estan: { trepa: enSuHilo(L, (t) => { const u = mod(t, D), j = jala(u), a = entre(u, 6, 6.8, 9.6, 10.4), w = (u - 6) * 5.2, x = mezcla(30, 39, j) + 5 * prueba(u), y = mezcla(34, 26, j); P.punta.en[0] = x; P.punta.en[1] = y; P.nudo.en[0] = -(x - 9) + 4 * cos(w) * a; P.nudo.en[1] = y + 3 + 4 * sin(w) * a; return { a: 0.012 * sin(t * 1.1), manos: [P.punta, [P.hiloA, P.nudo, a]], gira: -0.35 * j, baja: 0.1, mece: 0.5 * sin(t * 1.1) * (1 - 0.6 * j) + 0.8 * prueba(u) }; }) },
      saca: () => [K.tira ??= pieza('pasa tira', () => { const o = COSAS.picadoR([0, 0, 0], [1, 0, 0], 0.2); o.frustumCulled = false; o.traverse((h) => { h.frustumCulled = false; }); return o; }, 0, 0, 0)],
      remata(_w, t) {
        // De su patita a la del cartero, con lo que cuelgue: la tira se estira entre las dos puntas.
        const u = mod(t, D), o = K.tira, p = de.trepa.huesos[11].getWorldPosition(K.a ??= o.position.clone()), q = de.cartero.huesos[12].getWorldPosition(K.b ??= o.position.clone()), l = Math.hypot(q.x - p.x, q.z - p.z);
        o.position.copy(p); o.rotation.set(0, -Math.atan2(q.z - p.z, q.x - p.x), Math.atan2(q.y - p.y, l)); o.scale.set(Math.hypot(l, q.y - p.y), mezcla(3.4, 1.5, jala(u)) + (u > 4.6 ? 0.4 * Math.exp(-1.6 * (u - 4.6)) * sin((u - 4.6) * 6) : 0), 1);
      },
    };
  });
  con('baile', (g) => {
    ven('rey');
    const D = 18, come = g.estan.osezno[3];
    // No baila, pero la bota lleva el compás. Si el osezno voltea, la deja plantada y mira a otro lado.
    return {
      estan: {
        rey: [-44.8, 108.8, 0.6, (_w, _s, t) => { const u = mod(t, D), visto = entre(u, 7.4, 7.9, 12.6, 13.4), c = max(0, sin(t * 5.2)) ** 0.8 * (1 - visto); return { manos: [P.cae, P.cae], bota: c, mece: 0.12 * sin(t * 2.6) * (1 - visto), gira: 0.08 - 0.65 * entre(u, 7.7, 8.5, 12, 13.2), baja: 0.02 + 0.06 * c, viento: 0.05 }; }, SUYO],
        osezno: [-41.6, 107.4, 0.35, (w, s, t) => { const u = mod(t, D), k = entre(u, 6.6, 7.9, 12, 13.2), h = come(w, s, t), risa = entre(u, 13.6, 14, 15.4, 16); s.obj.rotation.y = 0.35 - 1.1 * k; return { ...h, gira: -0.55 * k + (h.gira ?? 0) * (1 - k), anda: 0.4 * (entre(u, 6.6, 6.9, 7.6, 7.9) + entre(u, 12, 12.3, 12.9, 13.2)), zanco: 0.9 * k, cielo: 0.3 * k, manos: risa > 0 ? h.manos?.map((m) => (Array.isArray(m) ? [m[0], m[1], (m[2] ?? 0) * (1 - risa)] : m)) : h.manos, brinca: u > 13.8 && u < 15.6 ? mod(u - 13.8, 0.6) / 0.6 : 0 }; }],
      },
    };
  });
  con('moneda', () => {
    ven('escudo');
    // Pone el escudo junto a la moneda: igual de redondos.
    return { fuera: ['globero'], estan: { escudo: [-25.6, 102.8, -0.45, (t) => { const u = mod(t, 13), k = entre(u, 3, 4, 7, 8); return { manos: [P.sostiene, P.sostiene], gira: -0.24 * k + 0.08 * sin(t * 0.3), baja: 0.14 * entre(u, 8.6, 9.4, 11, 12), ladea: 0.08 * k, mece: 0.18 * sin(t * 0.9) }; }, SUYO] }, lleva: () => [alFrente('escudo', 'escudo al frente', () => COSAS.escudoR(), 38.5, 40, -0.2)] };
  });
  const farol = (q) => enMano(q, 'farolito', 0, () => EN_MANO.farolito('#2f6fc0', -1), V.vara);
  con('ahuachapan', () => {
    ven('visor-quieto');
    // Esa noche no se prende ningún poste, y él lleva el visor apagado.
    return { estan: { 'visor-quieto': [-26.8, 106.2, -0.5, (t) => { const u = mod(t, 15), k = entre(u, 4, 5.2, 8.6, 10); return { manos: [[V.vara, P.alumbra, 0.35 * k], P.cae], baja: 0.08 + 0.1 * (1 - k), cielo: 0.12 * k, gira: -0.2 * k + 0.1 * sin(t * 0.3), mece: 0.2 * sin(t * 1.1) }; }, SUYO] }, lleva: () => [farol('visor-quieto')] };
  });
  con('antorcha', () => {
    ven('armadura'); conFuego('armadura');
    // Podría volar, y mira correr: aplaude cuando el relevo le pasa cerca.
    return { estan: { armadura: [-30, 97.8, 0, (t, s) => { const k = 0.3 + 0.7 * pasan(['osezna', 'osezno', 'maestra', 'cartero', 'panadera'], -30, 97.8, 6, 10), p = aplaude(2)(t); s.pecho(t, 0.4 + 0.3 * k); s.fuego(t, 0); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, k]] })), mece: 0.4 * sin(t * 1.8), gira: 0.3 * sin(t * 0.3), baja: 0.04, propio: true }; }, { ...SUYO, aire: volandoPor(-3.4, 7.4, -2.8) }] } };
  });
  con('farolitos', () => {
    ven('visor');
    // Sube el farolito para alumbrarles la esquina y lo baja cuando pasó el último.
    return { fuera: ['globero'], estan: { visor: [-20.8, 103, -0.75, (t) => { const k = pasan(['maestra', 'osezna', 'osezno', 'cartero', 'panadera'], -20.8, 103, 4.4, 7.6); return { manos: [[V.vara, P.alumbra, k], P.cae], baja: 0.05 + 0.1 * k, gira: 0.12 * sin(t * 0.4) * (1 - k), mece: 0.2 * sin(t * 1.2) }; }, SUYO] }, lleva: () => [farol('visor')] };
  });
  con('desfile', (g) => {
    ven('escudo');
    const van = Object.keys(g.estan).filter((q) => !['pancha', 'musico'].includes(q));
    // Firme en la orilla, con su banderita. La otra patita sube a la frente cuando llega la banda y baja cuando se fue.
    return { estan: { escudo: [-44.6, 108.6, 0.6, (t, s) => { const k = pasan(van, -44.6, 108.6, 5.6, 9); s.obj.rotation.y = mezcla(0.6, 0.85, k); P.ondea.en[1] = 43 + 3 * sin(t * 2.2); return { manos: [[V.vara, P.ondea, k], [P.cae, P.frente, k]], cielo: 0.08 * k, baja: 0.03 + 0.03 * sin(t * 0.6), gira: 0.12 * sin(t * 0.35) * (1 - k), mece: 0.14 * sin(t * 0.9) * (1 - k), propio: true }; }, SUYO] }, lleva: () => [enMano('escudo', 'banderita', 0, () => COSAS.banderitaR(-1), V.vara)] };
  });
  con('patria', (_g, f) => {
    if (f !== '09-15') return null;
    ven('escudo');
    return { estan: { escudo: [-22, 103.6, -0.6, (t) => ({ manos: [P.cae, [V.vara, V.brindis, 0.25 + 0.25 * sin(t * 2.2 + 2)]], mece: 0.4 * sin(t * 1.6 + 2), gira: 0.12 * sin(t * 0.4), baja: 0.04 }), SUYO] }, lleva: () => [enMano('escudo', 'banderita suya', 1, () => COSAS.banderitaR(1), V.vara)] };
  });
  con('cuelga', () => {
    ven('inventor');
    const YO = { p: [-40, PISO, 103.4], ry: 0.6, alto: 3.4 }, NUDO = brazo(1, YO, [-33.9, 6.1, 102.5], [[-38.1, 2.4, 102.9], [-37.3, 4.7, 102.8], [-35.8, 6.4, 102.7]], [0.9, 0.2, -0.2], [0.1, -0.9, 0.3]), en = [...NUDO.en];
    // Estira el brazo y amarra la piñata sin escalera. La abuela lo mira desde el otro lado: donde está siempre, el brazo le pasaba por la cara.
    return { estan: { abuela: [-43.2, 100.6, 0.72, (t) => ({ manos: [V.junta, V.junta], cielo: 0.3, gira: 0.12 * sin(t * 0.4), mece: 0.3 * sin(t * 0.9), propio: true })], inventor: [-40, 103.4, 0.6, (t) => { const u = mod(t, 18), k = paso(1, 4.4, u) * (1 - paso(11, 14, u)), a = entre(u, 5, 5.8, 9.6, 10.4); NUDO.en[0] = en[0] + 2.2 * cos(t * 5) * a; NUDO.en[1] = en[1] + 2.2 * sin(t * 5) * a; return { alarga: { ...NUDO, k }, manos: [[P.cae, P.ofrece, 0.5 * entre(u, 14, 14.8, 16, 17)], P.cae], cielo: 0.08 + 0.34 * k, gira: 0.1 * k, mece: 0.2 * sin(t * 0.9) * (1 - k) }; }, SUYO] } };
  });
  con('pinata', () => {
    ven('martillo');
    // Ofrece el martillo y la maestra le dice que no: lo baja, y al rato vuelve a ofrecerlo.
    return { estan: { martillo: [-44.6, 108.6, 0.6, (t) => { const u = mod(t, 17), k = entre(u, 3, 4.2, 7, 8.4), b = entre(u, 7.6, 8.4, 11, 12.4); return { manos: [P.cae, [P.llevaMartillo, P.ofreceMazo, k]], gira: 0.24 * k, cielo: 0.08 * k, baja: 0.04 + 0.26 * b, mece: 0.16 * sin(t * 0.9), viento: 0.1 }; }, SUYO] }, lleva: () => [enMano('martillo', 'martillo ofrecido', 1, () => COSAS.martilloR(), P.ofreceMazo)] };
  });
  con('dulces', () => {
    ven('cuernos');
    // Salió con las dos mejores, y son para los oseznos: las compara, y ofrece una y luego la otra.
    return { estan: { cuernos: [-44.6, 108.6, 0.6, (t) => { const u = mod(t, 14), a = entre(u, 2, 2.8, 5, 6), b = entre(u, 7, 7.8, 10, 11); return { manos: [[V.vaso, V.brindis, 0.35 * a], [V.vaso, V.brindis, 0.35 * b]], gira: -0.24 * a + 0.24 * b + 0.12, baja: 0.12 * (a + b), ladea: 0.05 * sin(t * 0.8), mece: 0.35 * sin(t * 1.3) }; }, SUYO] }, lleva: () => [enMano('cuernos', 'paleta', 0, M.paleta(), V.vaso), enMano('cuernos', 'paleta verde', 1, M.paleta('#4fae62', '#b9e0a0'), V.vaso)] };
  });
  con('cartas', () => {
    ven('trepa');
    // Todo el año reparte las de las torres; hoy hay una para él. La mira, la guarda contra el pecho y la vuelve a mirar.
    return { estan: { trepa: enSuHilo(CERCA, (t) => { const u = mod(t, 15), k = entre(u, 5, 6.2, 9, 10.4); return { manos: [[P.guardaCarta, P.recibe, 0.4 * k], P.hiloB], gira: -0.14 + 0.3 * k, baja: 0.16 * (1 - k), mece: 0.2 * sin(t * 1.2) }; }) }, lleva: () => [enMano('trepa', 'su carta', 0, () => M.tarjeta('#f0bd45')(-1), P.guardaCarta)] };
  });
  con('difuntos', (_g, f) => {
    if (f !== '11-01') return null;
    ven('rey');
    const D = 24;
    // El osezno está a su lado, con su ramo. Él mira la flor que le dio, la acerca y vuelve a bajar la cabeza. Sin música.
    return {
      fuera: ['musico'],
      estan: {
        osezno: [-44.2, 109.1, 0.25, (t) => ({ manos: [P.cae, V.caja], baja: 0.2, mece: 0.2 * sin(t * 0.9), gira: -0.3 * entre(mod(t, D), 17, 18, 21, 22) })],
        rey: [-46.6, 108.8, 0.5, (t) => { const k = entre(mod(t, D), 5, 8, 13, 16); return { manos: [P.alPecho, [P.florAlPecho, P.hueleFlor, k]], baja: mezcla(0.62, 0.3, k) + 0.015 * sin(t * 0.8), gira: -0.12 * k, mece: 0.05 * sin(t * 0.6) }; }, SUYO],
      },
      lleva: () => [enMano('osezno', 'ramo rosa', 1, M.ramo('#ef7fa0', '#ffffff'), V.caja), enMano('rey', 'flor del rey', 1, () => COSAS.florR(), P.florAlPecho)],
    };
  });
  con('velitas', (_g, f) => {
    if (f !== '11-02') return null;
    ven('hechicero');
    // Con los pies en el suelo y sin círculos: la vela a un lado, la otra mano al pecho. Llega andando, como los demás.
    return { fuera: ['musico'], estan: { hechicero: [-44.6, 108, 0.5, (t) => ({ manos: [P.manoAlPecho, P.velaAlLado], baja: 0.42 + 0.015 * sin(t * 0.8), mece: 0.05 * sin(t * 0.6), viento: 0.03 }), SUYO] }, lleva: () => [enMano('hechicero', 'vela', 1, EN_MANO.vela, P.velaAlLado)] };
  });
  con('musicos', () => {
    ven('martillo');
    // Con su taza, lleva el compás con el pie.
    return { estan: { martillo: [-22.6, 103.8, -0.5, (_w, _s, t) => { const c = max(0, sin(t * 3)) ** 0.8, k = entre(mod(t, 15), 6, 7, 8.4, 9.4); return { manos: [P.puno, [P.taza, P.sorbe, k]], bota: c * (1 - k), baja: 0.05 * c + 0.1 * k, gira: -0.16 + 0.06 * sin(t * 0.3), mece: 0.2 * sin(t * 1.5), viento: 0.08 }; }, SUYO] }, lleva: () => [taza('martillo', 1, 1.4)] };
  });
  con('cumple', () => {
    ven('visor');
    // La luz del visor baja cuando soplan las velas y sube cuando aplauden.
    return { estan: { visor: [-44.6, 108.6, 0.6, (t) => { const u = mod(t, 18), sopla = entre(u, 7.6, 8.4, 9.6, 10.2), a = entre(u, 9.8, 10.4, 15.6, 16.4), p = aplaude(3)(t), ojo = pega('visor', 'ojo', () => destello('#ff2a14', 30, 0), [0, 77.5, 32]), v = brilla() ? 0.34 * (1 - sopla) + 0.26 * a : 0; ojo.userData.pon(22 + 10 * a, v); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, 0.25 + 0.75 * a]] })), baja: 0.06 + 0.24 * sopla, cielo: 0.12 * a, gira: 0.1, mece: 0.4 * sin(t * 1.9), propio: true }; }, SUYO] } };
  });
  con('meta', (g) => {
    const M = g.estan.musico, ahi = M && Math.hypot(M[0] + 50.6, M[1] - 102.8) < 2.6;
    // Saludan a los cohetes mientras sube el hilo de oro. (766) Si el músico ya está en su sitio, porque los hermanos comen o duermen en la plaza, viene solo el hechicero: los dos no caben sin taparle la cara a alguien.
    if (!ahi) ven('martillo');
    ven('hechicero');
    return {
      estan: {
        ...(!ahi && { martillo: [-50.6, 102.8, 0.55, (u, _s, t) => { const k = paso(0.6, 2, u) * (0.86 + 0.14 * sin(t * 2.4)); return { manos: [P.puno, [P.llevaMartillo, P.alto, k]], cielo: 0.5 * paso(0.4, 1.6, u), viento: 0.2, mece: 0.4 * sin(t * 2.4), gira: 0.1 * sin(t * 0.4) }; }, SUYO] }),
        hechicero: [...(ahi ? [-45.6, 107.8] : [-44, 109]), 0.5, (u, s, t) => { const h = flota(s, t, 0.9); conAros(t, paso(0.4, 1.6, u)); return { ...h, manos: [P.plan2, P.guia2], cielo: 0.4, gira: 0.16 * sin(t * 0.5) }; }, { ...SUYO, y: 0.9, aire: conRuedas }],
      },
      lleva: () => (ahi ? [] : [enMano('martillo', 'martillo', 1, () => COSAS.martilloR(), P.alto)]),
    };
  });
  // El día que anda de pie, por la tarde no se cuelga: se fue caminando.
  const SIN_HILO = new Set(['06-21']);
  return { F, viste, foquitos, seCuelga: () => !SIN_HILO.has(dia()) };
}
/** De un rumbo a otro por el lado corto. */
const giro = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };
