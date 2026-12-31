// El circo (542): una semana de enero hay carpa en el prado, entre el sendero y la laguna. Qué día y a qué hora lo dice la app
// (app/static/en-el-pueblo.js); aquí, la carpa, la pista y los números: el globero hace malabares, el osezno camina sobre la pelota y la
// osezna baila el aro.
import * as T from 'three';
import { suelo } from './camina.js';
import { armazon, aro, bola as deMalabar, enGrupo, LONA, lona, MASTIL, pelotona, PISTA, R, RB, ROTULO, rotulo, RP, tarima, YL, YP } from './circo-piezas.js';
import { enCapa } from './enseres.js';
import { papelillos } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { mezcla, paso, tope } from './util.js';

const { sin, cos, PI, floor, abs, max, min, hypot } = Math;
const ROJO = '#e2452f', MAD = '#a9683a', MADC = '#d39a5b';
/** Desde dónde se mira cuando el pueblo está aquí. */
export const MIRADOR_CIRCO = { p: [18.6, 9.4, 136], o: [19, 4, 103], fov: 31 };
/** En el prado queda ese claro todo el año: así la carpa no nace encima de una piedra. */
export const enCirco = (x, z, r = 0) => [[...LONA, R + 0.7], [...PISTA, RP + 0.5], [10.4, 109.3, 2], [26, 108.4, 1.6], [12.8, 105.4, 1.3], [12.2, 111.8, 1.5]].some(([a, b, k]) => hypot(x - a, z - b) < k + r);
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

// ── La carpa ──
/** El circo en el valle: `pon({ alza })` lo enseña y deja la carpa a esa altura; sin nada, lo guarda. Dice si algo cambió. */
export function circo() {
  const G = new T.Group();
  let tela = null, van = -1;
  G.visible = false;
  return {
    grupo: G,
    /** @param {{ alza: number }} [d] */
    pon(d) {
      const k = d ? d.alza : -1;
      if (k === van) return false;
      const nuevo = !tela && Boolean(d);
      van = k;
      if (nuevo) {
        // (817) El letrero va en su sitio dentro de la lona, y crece desde ahí.
        const letra = new T.Group(), r = rotulo();
        letra.position.set(...ROTULO);
        letra.add(r);
        r.position.sub(letra.position);
        tela = new T.Group();
        tela.add(lona(), letra);
        tela.position.set(LONA[0], YL, LONA[1]);
        G.add(armazon(), tela);
      }
      G.visible = Boolean(d);
      // Mientras sube, la tela que sobra queda recogida al pie del mástil.
      if (d) {
        const e = mezcla(0.05, 1, k), a = mezcla(1.05, 1, k), crece = paso(0.5, 1, k);
        tela.scale.set(a, e, a);
        // (817) Sube con la tela y crece poco a poco, sin aplastarse con ella: antes aparecía de golpe, ya grande, cuando la carpa llegaba arriba.
        tela.children[1].visible = crece > 0;
        tela.children[1].scale.set(crece, crece / e, crece);
      }
      return nuevo;
    },
  };
}

// ── La gente ──
const AU = 0.0355; // una centésima de oso, en metros
const ARRIBA = { en: [41, 74, 10], dedos: [0.3, 1, 0.2], palma: [-0.6, 0, 0.8], polo: [48, 48, 0] }, ALTA = { ...ARRIBA, en: [36, 80, 10] }, ANCHO = { en: [46, 60, 8], dedos: [0.9, 0.5, 0.2], palma: [0, -0.4, 0.9], polo: [40, 46, -8] };
/** Las patitas del malabar: suben y bajan con lo que cae. */
const ATRAPA = (k) => ({ en: [24, 45 - 5 * k, 31], dedos: [0, 0.15, 1], palma: [0, 1, 0], polo: [42, 22, 4] });
/** La cuerda de cada lado: va de las patitas a la punta del mástil; lo que sobra cae y se enrolla. `s`, dónde la agarra cada patita, en centésimas de oso. */
const A = [13.4, 105], B = [24.6, 105], MIRA = 1.5, PUNTO = [2, 44, 33];
const rumbo = (() => { const [x, z] = A, y = suelo(x, z), de = [x + AU * (PUNTO[0] * cos(MIRA) + PUNTO[2] * sin(MIRA)), y + AU * PUNTO[1], z + AU * (PUNTO[2] * cos(MIRA) - PUNTO[0] * sin(MIRA))], d = [LONA[0] - 0.15 - de[0], YL + MASTIL - 0.35 - de[1], LONA[1] - de[2]], n = hypot(...d); return [(d[0] * cos(MIRA) - d[2] * sin(MIRA)) / n, d[1] / n, (d[0] * sin(MIRA) + d[2] * cos(MIRA)) / n]; })();
const JALA = (lado, h, s) => { const l = h ? 1 : -1, x = lado * (PUNTO[0] + rumbo[0] * s); return { en: [x * l + 4.4, PUNTO[1] + rumbo[1] * s - 1, PUNTO[2] + rumbo[2] * s - 4.6], dedos: [-0.1, 0.25, 0.97], palma: [-0.95, 0, 0.1], polo: [37, 24, 6] }; };
const cuerdas = () => enGrupo((m) => {
  for (const [[x, z], lado] of [[A, 1], [B, -1]]) {
    const y = suelo(x, z), cabo = (s) => [x + lado * AU * ((PUNTO[0] + rumbo[0] * s) * cos(MIRA) + (PUNTO[2] + rumbo[2] * s) * sin(MIRA)), y + AU * (PUNTO[1] + rumbo[1] * s), z + AU * ((PUNTO[2] + rumbo[2] * s) * cos(MIRA) - (PUNTO[0] + rumbo[0] * s) * sin(MIRA))];
    const [fx, , fz] = cabo(0), rollo = Array.from({ length: 26 }, (_, i) => [fx + lado * 0.1 + sin(i * 0.7) * (0.32 + i * 0.004), y + 0.05 + i * 0.006, fz + 0.35 + cos(i * 0.7) * (0.3 + i * 0.004)]);
    m.tubo([cabo(-12), [LONA[0] - lado * 0.15, YL + MASTIL - 0.35, LONA[1]]], 0.045, '#e0c58c', { n: 6, tramos: 2 }).tubo([cabo(-12), [fx - lado * 0.05, y + 0.7, fz + 0.12], ...rollo.reverse()], 0.045, '#e0c58c', { n: 6, tramos: 90 });
  }
});
const mazo = () => enCapa(enGrupo((m) => m.tubo([[0, -1, -9], [0, 1, 6], [0, 4, 22]], 1.15, MAD, { n: 8, tramos: 6 }).en({ y: 4.2, z: 23 }, () => m.cil(4.6, 4.6, 12.5, MADC, { n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: 4.4, n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: -4.4, n: 16 }))));

/** Una función completa: malabares, la pelota, el aro y, al final, los tres juntos y el saludo. */
const TURNO = 12, FINAL = 11, VUELTA = 3 * TURNO + FINAL;
/** Lo que tarda una bola en ir de una patita a la otra, y cuánto sube. */
const SALTO = 1.5, SUBE = 2.75;

/** Los tres momentos del circo. @param {{ pieza: Function, lleva: Function }} con */
export function delCirco({ pieza, lleva }) {
  const [px, pz] = PISTA, en = (x, z, ry, hace, mas) => [x, z, ry, hace, { y: suelo(x, z), ...mas }], enPista = (dx, dz, ry, hace, dy = 0) => [px + dx, pz + dz, ry, hace, { y: YP + dy }];
  const MALABAR = [px, YP + 0.64, pz - 1.75], PELOTA = [px - 2.3, YP, pz + 0.95], ARO = [px + 2.05, YP, pz + 0.85];
  const activo = (t, i, funcion) => { if (!funcion) return 1; const u = ciclo(t, VUELTA); return max(entre(u, i * TURNO + 0.2, i * TURNO + 1, (i + 1) * TURNO - 1, (i + 1) * TURNO), entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2)); };
  const saludo = (t, funcion) => (funcion ? entre(ciclo(t, VUELTA), VUELTA - 4, VUELTA - 3.3, VUELTA - 1.6, VUELTA - 0.8) : 0), aplauden = (t, funcion) => { if (!funcion) return 0; const u = ciclo(t, VUELTA); return max(entre(u, TURNO - 1.4, TURNO - 0.8, TURNO + 1, TURNO + 1.6), entre(u, 2 * TURNO - 1.4, 2 * TURNO - 0.8, 2 * TURNO + 1, 2 * TURNO + 1.6), entre(u, 3 * TURNO - 1.4, 3 * TURNO - 0.8, 3 * TURNO + 1, 3 * TURNO + 1.6), entre(u, VUELTA - 5.4, VUELTA - 4.6, VUELTA - 0.6, VUELTA)); };

  // El malabar: cada bola pasa de una patita a la otra por encima del sombrero. Ensayando, una se le va, rebota y él la recoge.
  const REPITE = 17, manoEn = (h) => [MALABAR[0] + (h ? 1 : -1) * 24 * AU, MALABAR[1] + 47 * AU + 0.12, MALABAR[2] + 31 * AU];
  function bola(i, t, funcion) {
    const w = t / SALTO + (i * 2) / 3, n = floor(w), u = w - n, h = (((n % 2) + 2) % 2), [x0, y0, z0] = manoEn(h), [x1] = manoEn(1 - h), k = tope((u - 0.14) / 0.86), base = [mezcla(x0, x1, k), y0 + SUBE * 4 * k * (1 - k), z0 + 0.28 * sin(PI * k)];
    if (funcion) { const s = saludo(t, true), fin = i === 2 ? [MALABAR[0], MALABAR[1] + 33 * AU, MALABAR[2] + 40 * AU] : manoEn(i); return base.map((v, j) => mezcla(v, fin[j], s)); }
    if (i !== 2) return base;
    const c = ciclo(t, REPITE), va = paso(8, 8.5, c) * (1 - paso(14.4, 15, c)), s = tope((c - 8) / 4.2), rebota = 2.4 * abs(cos(s * PI * 2.5)) * (1 - s) ** 1.6;
    return [mezcla(base[0], px + 0.35 + 0.5 * s, va), mezcla(base[1], YP + 0.19 + rebota, va), mezcla(base[2], pz + 0.1 + 1.5 * s, va)];
  }
  const malabarista = (funcion) => (t) => {
    const golpe = (h) => { const w = (t / SALTO) * 1.5 + (h ? 0.75 : 0), u = w - floor(w); return sin(PI * u); }, s = saludo(t, funcion), c = ciclo(t, REPITE), pierde = funcion ? 0 : entre(c, 8.4, 9, 14, 14.8);
    return { propio: true, manos: [0, 1].map((h) => ({ capas: [[ATRAPA(golpe(h)), 1], [h ? V.cruzada : ANCHO, s], [h ? V.boca : V.junta, h ? pierde : 0]] })), cielo: 0.42 * (1 - s) * (1 - pierde), baja: 0.95 * s + 0.6 * pierde, gira: 0.1 * sin(t * 2.1) * (1 - s), mece: 0.35 * sin((t * 2 * PI) / SALTO) * (1 - s) };
  };
  // La pelota: el osezno camina encima mientras ella rueda de un lado a otro. Ensayando se cae, se sacude y vuelve a subir.
  const SE_CAE = 15, encima = (t, funcion) => { if (funcion) return activo(t, 1, true); const c = ciclo(t, SE_CAE); return paso(1.2, 2.1, c) * (1 - paso(9.6, 10.4, c)); };
  const rueda = (t, funcion) => {
    if (!funcion) return 0.52 * sin(t * 1.3) * entre(ciclo(t, SE_CAE), 1.8, 2.6, 8.8, 11.5);
    const u = ciclo(t, VUELTA), solo = entre(u, TURNO + 0.2, TURNO + 1, 2 * TURNO - 1, 2 * TURNO), juntos = entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2);
    return 0.52 * sin(t * 1.3) * solo + (0.1 * sin(t * 1.3) - 0.51) * juntos; // con los tres a la vez, más a su lado: que no le ponga la patita encima al globero
  };
  /** (817) Lo que se inclina cada pie para ir con la pelota: planos, les quedaba aire por el lado de fuera. */
  const LADEA = 0.36;
  let encimado = null;
  const equilibra = (funcion) => (t, s) => {
    encimado = s;
    const k = encima(t, funcion), alzada = funcion && ciclo(t, VUELTA) > 3 * TURNO ? 0.8 * k : 0, x = rueda(t, funcion), v = (rueda(t + 0.05, funcion) - rueda(t - 0.05, funcion)) / 0.1, sal = saludo(t, funcion), cae = funcion ? 0 : entre(ciclo(t, SE_CAE), 9.6, 10, 12, 12.6), salta = 4 * k * (1 - k), a = aplauden(t, funcion) * (1 - k), tiembla = funcion ? 1 : 1 + 1.6 * paso(6, 9.4, ciclo(t, SE_CAE));
    s.obj.position.set(mezcla(PELOTA[0] - 1.1, PELOTA[0] + x, k), mezcla(YP, YP + 2 * RB - 0.07, k) + 0.6 * salta, PELOTA[2] + 0.25 * (1 - k));
    s.obj.rotation.z = -0.1 * k * tiembla * sin(t * 1.3 + 0.6);
    return { propio: true, anda: 0.55 * k * min(1, abs(v) * 1.6), zanco: -x * 1.15, manos: [0, 1].map((h) => ({ capas: [[V.reposa, 1], [V.junta, a * (0.5 + 0.5 * sin(t * 11))], [ANCHO, k], [ARRIBA, k * (0.5 + (0.5 * sin(t * 2.3 + h * PI) + 0.12 * (tiembla - 1) * sin(t * 6.1 + h * PI))) * 0.55], [ALTA, alzada], [h ? V.cruzada : ANCHO, sal], [V.boca, cae]] })), baja: 0.9 * sal + 0.35 * cae + 0.2 * k, mece: 0.5 * tiembla * sin(t * 2.3) * k + 1.2 * cae * sin(t * 9), gira: 0.3 * (1 - k) * (1 - sal) };
  };
  const pisa = (funcion) => (_, t) => { const k = encima(t, funcion); if (encimado && k) for (let i = 0; i < 2; i++) encimado.huesos[13 + i].rotation.z += (i ? -1 : 1) * LADEA * k; };
  // El aro: da vueltas en la cintura de la osezna; cuando no le toca, descansa en el suelo, a sus pies.
  const gira = (t, funcion) => (funcion ? activo(t, 2, true) : entre(ciclo(t + 4, 19), 0.6, 1.6, 15.4, 16.4)), W = 6.4;
  const baila = (funcion) => (t) => { const k = gira(t, funcion), sal = saludo(t, funcion), a = aplauden(t, funcion) * (1 - k), coge = 4 * k * (1 - k); return { propio: true, manos: [0, 1].map((h) => ({ capas: [[V.reposa, 1], [V.junta, a * (0.5 + 0.5 * sin(t * 11 + 1))], [ARRIBA, k], [V.agarra, coge], [h ? V.cruzada : ANCHO, sal]] })), mece: 1.1 * k * sin(t * W), baja: 0.9 * sal + 0.5 * coge, gira: 0.12 * k * cos(t * W) - 0.3 * (1 - k) * (1 - sal), cielo: 0.15 * k }; };

  const publico = (f, haciaDonde) => (t) => {
    const u = ciclo(t, VUELTA), a = aplauden(t, true), quien = u < TURNO ? 0 : u < 2 * TURNO ? -1 : u < 3 * TURNO ? 1 : 0, p = 0.5 + 0.5 * sin(t * 10.4 + f), asombro = entre(u, TURNO + 3, TURNO + 3.8, TURNO + 6.5, TURNO + 7.2);
    return { propio: true, manos: [[V.caja, V.junta, max(a * p, 0.9 * asombro * (f % 2))], [V.caja, V.junta, max(a * p, 0.9 * asombro * (f % 2))]], gira: haciaDonde + 0.14 * quien, cielo: 0.3 * (u < TURNO ? 1 : 0.4) + 0.2 * a, mece: (0.25 + 0.55 * a) * sin(t * 2.4 + f), brinca: u > VUELTA - 4 && u < VUELTA - 1 && ciclo(t + f * 0.2, 1.1) < 0.55 ? ciclo(t + f * 0.2, 1.1) / 0.55 : 0 };
  };
  const toca = (t) => ({ toca: 1, propio: true, mece: 0.8 * sin(t * 2.6) }), quieto = (f) => (t) => ({ propio: true, manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), gira: 0.35, cielo: 0.15 });
  const numeros = () => ({
    bolas: [0, 1, 2].map((i) => pieza(`pasa bola ${i}`, () => deMalabar(i), ...manoEn(i % 2))),
    pelota: pieza('pasa pelota del circo', pelotona, PELOTA[0], YP + RB, PELOTA[2]), aro: pieza('pasa aro', aro, ARO[0], YP + 0.07, ARO[2]), tarima: pieza('tarima del circo', tarima, MALABAR[0], YP, MALABAR[2]),
  });
  const mueve = (funcion) => (t) => {
    const n = numeros(), x = rueda(t, funcion), k = gira(t, funcion);
    n.bolas.forEach((o, i) => { o.position.set(...bola(i, t, funcion)); o.rotation.set(t * 3 + i, t * 2, 0); });
    n.pelota.position.x = PELOTA[0] + x;
    n.pelota.rotation.z = -x / RB;
    n.aro.position.set(ARO[0] + 0.3 * k * cos(t * W), mezcla(YP + 0.07, YP + 0.98, k), ARO[2] + 0.3 * k * sin(t * W));
    n.aro.rotation.set(0.1 * k * cos(t * W), -t * W * k, -0.1 * k * sin(t * W));
  };
  const artistas = (funcion) => ({ globero: [MALABAR[0], MALABAR[2], 0, malabarista(funcion), { y: MALABAR[1] }], osezno: enPista(PELOTA[0] - px, PELOTA[2] - pz, 0.12, equilibra(funcion)), osezna: enPista(ARO[0] - px, ARO[2] - pz, -0.12, baila(funcion)) });
  const saca = () => { const n = numeros(); return [...n.bolas, n.pelota, n.aro, n.tarima]; };

  /** La tarde en que la carpa sube, o baja: dos tiran de las cuerdas, la panadera clava las estacas y el músico les lleva el compás. */
  function carpa() {
    const TIRON = 3.2, jala = (f, lado) => (t) => { const u = ciclo(t + f, TIRON) / TIRON, k = u < 0.55 ? paso(0, 0.55, u) : 1 - paso(0.55, 1, u); return { propio: true, manos: [JALA(lado, 0, (lado > 0 ? 2 : 17) - 9 * k), JALA(lado, 1, (lado > 0 ? 17 : 2) - 9 * k)], baja: -0.15 + 0.35 * k, cielo: 0.35 * (1 - k), mece: 0.5 * sin(u * 2 * PI) }; };
    const clava = (t) => { const u = ciclo(t, 1.9), k = paso(0, 0.95, u) * (1 - paso(1, 1.45, u)); return { propio: true, manos: [V.reposa, { capas: [[V.agarra, 1], [V.brindis, k]] }], baja: 0.75 - 0.4 * k, mece: 0.15 * sin(t) }; };
    const anima = (f) => (t) => { const u = ciclo(t + f, 9), k = entre(u, 5, 5.6, 7.4, 8); return { propio: true, manos: [[V.junta, ARRIBA, k], [V.junta, ARRIBA, k]], cielo: 0.4, gira: 0.2 * sin(t * 0.7 + f), brinca: u > 5.6 && u < 7.4 ? ((u - 5.6) % 0.6) / 0.6 : 0, mece: 0.3 * sin(t * 1.4) }; };
    return {
      estan: {
        cartero: en(...A, MIRA, jala(0, 1)), globero: en(...B, -MIRA, jala(TIRON / 2, -1)), panadera: en(9.6, 108.4, 0.5, clava), musico: en(27.4, 108.2, -0.5, toca),
        osezna: enPista(-1.3, 0.4, 0.15, anima(0)), osezno: enPista(1.3, 0.5, -0.15, anima(0.5)),
      },
      saca: () => [pieza('cuerdas de la carpa', cuerdas, 0, 0, 0), pieza('estaca del circo', () => enGrupo((m) => m.cil(0.1, 0.06, 1.5, MADC, { y: 0.55, n: 9 }).torno([[0.1, 1.16], [0.14, 1.22], [0.1, 1.28]], ROJO, { n: 12 })), 10.8, suelo(10.8, 109.8), 109.8)],
      lleva: () => [lleva('panadera', 'mazo', 1, mazo, V.agarra)],
    };
  }
  return {
    carpa,
    ensayo: () => ({ estan: { ...artistas(false), musico: en(12.5, 105.6, 0.42, toca), abuela: en(24.6, 107, -0.62, quieto(0)) }, saca, mueve: mueve(false), remata: pisa(false) }),
    funcion: () => ({
      luz: [px, YP + 3.4, pz + 3.4, 15],
      estan: { ...artistas(true), musico: en(12.7, 104.0, 0.42, toca), abuela: en(10.9, 108.2, 0.72, publico(1, 0.15)), panadera: en(8.7, 110.7, 0.95, publico(2, 0.1)), maestra: en(24.2, 106.4, -0.5, publico(3, -0.15)), cartero: en(26.0, 109.0, -0.8, publico(4, -0.12)) },
      saca: () => [...saca(), pieza('papelillos del circo', () => papelillos(CONFETI, undefined, false, [px - 8, px + 8, pz - 6, pz + 5]), 0, 0, 0)],
      remata: pisa(true),
      mueve(t) { mueve(true)(t); CONFETI.value = 0.55 * entre(ciclo(t, VUELTA), VUELTA - 6, VUELTA - 4.6, VUELTA - 1.4, VUELTA); },
    }),
  };
}
const CONFETI = { value: 0 };
