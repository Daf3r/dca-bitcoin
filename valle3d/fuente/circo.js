// El circo (542): una semana de enero hay carpa en el prado, entre el sendero y la laguna. Qué día y a qué hora lo dice la app
// (app/static/en-el-pueblo.js); aquí, la carpa, la pista y los números: el globero hace malabares, el osezno camina sobre la pelota y la
// osezna baila el aro.
import * as T from 'three';
import { suelo } from './camina.js';
import { armazon, aro, bola as deMalabar, enGrupo, LONA, lona, MASTIL, pelotona, PISTA, R, RB, ROTULO, rotulo, RP, tarima, YL, YP } from './circo-piezas.js';
import { arma, enCapa } from './enseres.js';
import { papelillos } from './enseres-ano.js';
import { empuna, TOMA as V } from './gestos.js';
import { mezcla, Modelo, paso, tope } from './util.js';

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
/** (817) La palma hacia arriba, con los dedos al frente: ahí caen las bolas. `dx` y `dy`, lo que se corre la patita. */
const PALMA = (dx = 0, dy = 0) => ({ en: [24 + dx, 42 + dy, 28], dedos: [0.62, -0.1, 0.78], palma: [-0.18, 0.947, 0.265], polo: [42, 22, 0] });
/** Las palmas que se juntan de frente y se separan; las patitas de quien mira, en la barriga; y la reverencia: una en la barriga y la otra abierta a un lado. */
const CHOCA = { en: [5.2, 38, 30], dedos: [-0.02, 0.86, 0.5], palma: [-1, 0, 0], polo: [34, 24, 4] }, SEPARA = { ...CHOCA, en: [15, 37, 29], palma: [-1, 0, -0.12] }, MIRA_YA = { en: [11, 30, 27.5], dedos: [-0.9, 0.05, 0.3], palma: [-0.1, -0.1, -1], polo: [40, 20, 0] };
const EN_LA_BARRIGA = { en: [3, 31, 29], dedos: [-1, 0.05, 0.12], palma: [0, 0, -1], polo: [36, 18, 6] }, CARGA = { en: [2, 31, 31], dedos: [-0.98, 0, 0.2], palma: [0, 1, 0], polo: [36, 14, 12] }, OFRECE = { en: [44, 47, 14], dedos: [0.85, 0.1, 0.5], palma: [0, 1, 0], polo: [40, 26, -6] };
/** (817) Las cuerdas de la carpa: hasta dónde van y por dónde las lleva cada patita, en centésimas de oso, según lo que ya jaló (0 a 1). La de arriba es siempre la del lado de la carpa. */
const A = [13.4, 105], B = [24.6, 105], MIRA = 1.5, ALTA_C = (k) => [17 - 6 * k, 52 - 10 * k, 32], BAJA_C = (k) => [1 - 6 * k, 38 - 9 * k, 32];
const enSuSitio = ([x, z], lado, [a, b, c]) => new T.Vector3(x + AU * lado * (a * cos(MIRA) + c * sin(MIRA)), suelo(x, z) + AU * b, z + AU * (c * cos(MIRA) - a * sin(MIRA)));
const CIMA = (() => { const [x, z] = A, d = [LONA[0] - 0.15 - x, YL + MASTIL - 0.35 - suelo(x, z), LONA[1] - z]; return [(d[0] * cos(MIRA) - d[2] * sin(MIRA)) / AU, d[1] / AU, (d[0] * sin(MIRA) + d[2] * cos(MIRA)) / AU]; })();
const JALA = (lado, h, k) => {
  const arriba = (h ? 1 : -1) === lado, l = arriba ? 1 : -1, a = ALTA_C(k), b = BAJA_C(k), [x, y, z] = arriba ? a : b, [dx, dy, dz] = arriba ? CIMA.map((v, j) => v - a[j]) : a.map((v, j) => v - b[j]);
  return empuna([x * l, y, z], [dx * l, dy, dz], [x * l - 16.5, y - 43.5, z], [-1, 0, 0], [40, 26, 2]);
};
/** Una cuerda que se tiende en cada cuadro: del mástil a la patita de arriba, de ahí a la de abajo, y lo que sobra cae hasta el rollo del suelo. */
function soga() {
  const N = 20, m = new Modelo();
  m.tubo([[0, 0, 0], [0, 1, 0]], 1, '#e0c58c', { n: 6, tramos: N, tapas: false });
  const G = arma(m), g = G.children[0].geometry, { position: p, normal: n } = g.attributes, base = Array.from({ length: p.count }, (_, i) => [p.getX(i), Math.round(p.getY(i) * N), p.getZ(i)]), C = Array.from({ length: N + 1 }, () => new T.Vector3()), D = new T.Vector3(), X = new T.Vector3(), Z = new T.Vector3(), q = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
  p.setUsage(T.DynamicDrawUsage);
  n.setUsage(T.DynamicDrawUsage);
  G.children[0].frustumCulled = false;
  G.userData.tiende = (cima, alta, baja, suelta, cuelga) => {
    a.copy(baja).lerp(alta, -0.9);
    b.copy(suelta).setY(suelta.y + 0.5);
    C.forEach((c, i) => {
      if (i < 6) { const u = i / 5; c.copy(cima).lerp(alta, u); c.y -= cuelga * 4 * u * (1 - u); } else if (i < 9) c.copy(alta).lerp(baja, (i - 5) / 3); else { const u = (i - 8) / (N - 8), v = 1 - u; c.copy(baja).multiplyScalar(v ** 3).addScaledVector(a, 3 * v * v * u).addScaledVector(b, 3 * v * u * u).addScaledVector(suelta, u ** 3); }
    });
    for (let i = 0; i < p.count; i++) {
      const [x, j, z] = base[i];
      D.copy(C[min(N, j + 1)]).sub(C[max(0, j - 1)]).normalize();
      X.set(D.z, 0.001, -D.x).normalize();
      Z.crossVectors(X, D).normalize();
      X.crossVectors(D, Z);
      q.set(0, 0, 0).addScaledVector(X, x).addScaledVector(Z, z);
      n.setXYZ(i, q.x, q.y, q.z);
      p.setXYZ(i, C[j].x + q.x * 0.045, C[j].y + q.y * 0.045, C[j].z + q.z * 0.045);
    }
    p.needsUpdate = n.needsUpdate = true;
  };
  return G;
}
const ROLLO = (lado, p) => { const [x, z] = p; return [x + lado * 1.15, suelo(x, z) + 0.05, z + 0.55]; };
const cuerdas = () => {
  const G = new T.Group();
  G.add(enGrupo((m) => { for (const [p, lado] of [[A, 1], [B, -1]]) { const [x, y, z] = ROLLO(lado, p); m.tubo(Array.from({ length: 30 }, (_, i) => [x + sin(i * 0.7) * (0.3 + i * 0.004), y + i * 0.005, z + cos(i * 0.7) * (0.28 + i * 0.004)]), 0.045, '#e0c58c', { n: 6, tramos: 90 }); } }));
  G.userData.sogas = [soga(), soga()];
  G.add(...G.userData.sogas);
  return G;
};
/** (817) El mazo, tomado del mango: cómo lo lleva abajo, al dar, y en alto. */
const MANGO = [0, 0.3, 0.954], DA = empuna([16, 38, 28], MANGO, [-0.1, -0.8, 0.4], [-1, 0, 0], [40, 32, -6]), ALZA = empuna([42, 66, 12], [0.12, 0.88, -0.45], [-0.1, 0.45, 0.9], [-1, 0, 0], [46, 40, -10]), JARRA = { en: [27, 27, 5], dedos: [-0.8, -0.35, 0.5], palma: [-0.75, 0.1, -0.65], polo: [52, 36, -14] };
const mazo = () => enCapa(enGrupo((m) => m.en({ rx: -0.305 }, () => m.tubo([[0, 0, -8], [0, 0, 8], [0, 0, 24]], 1.3, MAD, { n: 8, tramos: 6 }).en({ z: 24 }, () => m.cil(4.6, 4.6, 12.5, MADC, { n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: 4.4, n: 16 }).cil(4.9, 4.9, 1.6, '#7b8794', { y: -4.4, n: 16 })))));
/** (817) Un punto de la patita de alguien, para saber dónde quedó de verdad: `lejos`, cuánto hacia los dedos, y `alto`, cuánto sobre la palma. */
const puntos = new WeakMap(), enSuMano = (s, h, lejos, alto, en) => {
  const c = `${h} ${lejos} ${alto}`, suyos = puntos.get(s) ?? puntos.set(s, {}).get(s), o = suyos[c] ??= (() => { const q = new T.Object3D(); q.position.set(0, alto - 4.8, lejos - 4.6); s.da(h, q, { dedos: [0, 0, 1], palma: [0, 1, 0] }); return q; })();
  o.updateWorldMatrix(true, false);
  return en.setFromMatrixPosition(o.matrixWorld);
};

/** Una función completa: malabares, la pelota, el aro y, al final, los tres juntos y el saludo. */
const TURNO = 12, FINAL = 11, VUELTA = 3 * TURNO + FINAL;
/** Lo que tarda una bola en ir de una patita a la otra, y cuánto sube. */
const SALTO = 1.5, SUBE = 2.45;

/** Los tres momentos del circo. @param {{ pieza: Function, lleva: Function }} con */
export function delCirco({ pieza, lleva }) {
  const [px, pz] = PISTA, en = (x, z, ry, hace, mas) => [x, z, ry, hace, { y: suelo(x, z), ...mas }], enPista = (dx, dz, ry, hace, dy = 0) => [px + dx, pz + dz, ry, hace, { y: YP + dy }];
  const MALABAR = [px, YP + 0.64, pz - 1.75], PELOTA = [px - 2.3, YP, pz + 0.95], ARO = [px + 2.05, YP, pz + 0.85];
  const activo = (t, i, funcion) => { if (!funcion) return 1; const u = ciclo(t, VUELTA); return max(entre(u, i * TURNO + 0.2, i * TURNO + 1, (i + 1) * TURNO - 1, (i + 1) * TURNO), entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2)); };
  const saludo = (t, funcion) => (funcion ? entre(ciclo(t, VUELTA), VUELTA - 4, VUELTA - 3.3, VUELTA - 1.6, VUELTA - 0.8) : 0), aplauden = (t, funcion) => { if (!funcion) return 0; const u = ciclo(t, VUELTA); return max(entre(u, TURNO - 1.4, TURNO - 0.8, TURNO + 1, TURNO + 1.6), entre(u, 2 * TURNO - 1.4, 2 * TURNO - 0.8, 2 * TURNO + 1, 2 * TURNO + 1.6), entre(u, 3 * TURNO - 1.4, 3 * TURNO - 0.8, 3 * TURNO + 1, 3 * TURNO + 1.6), entre(u, VUELTA - 5.4, VUELTA - 4.6, VUELTA - 0.6, VUELTA)); };

  // El malabar: cada bola cae en la palma, la patita cede con ella, la lleva hacia dentro y la vuelve a lanzar por encima del sombrero. (817) Empieza y acaba con las tres en las patitas. Ensayando, una se le va, rebota y le vuelve.
  const REPITE = 18, TIENE = 0.3, FIN = (funcion) => (funcion ? 42 : 6), malabares = (t, funcion) => ciclo(t, funcion ? VUELTA : REPITE);
  /** Cuánto se corre la patita `h`: recibe por fuera y lanza por dentro. */
  const corre = (h, c, funcion) => {
    const w = c + (h ? 0.5 : 0), u = w - floor(w), v = u / TIENE, z = (u - TIENE) / (1 - TIENE);
    const fin = FIN(funcion) + (h ? 0.5 : 0) + TIENE, ultima = tope((c - FIN(funcion) - 1) / TIENE);
    if (c >= fin || c < (h ? 0.5 : 0) + TIENE) return [-3, funcion && !h ? -5 * sin(PI * ultima) : 0]; // las tres quietas; la última cae sobre el brazo y también cede
    return u < TIENE ? [mezcla(3, -3, paso(0, 1, v)), -6 * sin(PI * v)] : [mezcla(-3, 3, paso(0, 1, z)), 5 * sin(PI * z) * (1 - z)];
  };
  const BOLA = [5, 9.4], BRAZO = [-7.5, 10.2], manoEn = (h, [dx, dy] = [0, 0], atras = 0) => { const { en, dedos, palma } = PALMA(dx, dy), [x, y, z] = en.map((v, i) => v + mezcla(BOLA[0], BRAZO[0], atras) * dedos[i] + mezcla(BOLA[1], BRAZO[1], atras) * palma[i]); return [MALABAR[0] + (h ? 1 : -1) * x * AU, MALABAR[1] + y * AU, MALABAR[2] + z * AU]; };
  /** Dónde va una bola: `h`, en qué patita está o a cuál va, `k`, por dónde va de una a otra (null si la tiene), y `atras`, si espera sobre el brazo porque en la palma hay otra. */
  function bola(i, c, funcion) {
    const w = c / SALTO + (i * 2) / 3, fin = FIN(funcion) / SALTO + i, n = min(fin, max(Math.ceil((i * 2) / 3), floor(w))), v = (w - n) * SALTO;
    if (!funcion && i === 2 && c > 5.5 + TIENE) return { h: 0, k: null, atras: 1, se: c };
    if (v < TIENE || n === fin) return { h: n % 2, k: null, atras: i === 2 && n % 2 === 0 ? (n === fin ? 1 : 1 - paso(-0.4, 0, v)) : 0 };
    return { h: 1 - (n % 2), k: (v - TIENE) / (SALTO - TIENE), atras: i === 2 && n + 1 === fin ? 1 : 0 };
  }
  let hace = null;
  const P0 = new T.Vector3(), P1 = new T.Vector3();
  /** Va después de mover a los osos: las bolas, donde de verdad quedaron las palmas. */
  const bolas = (t, funcion) => {
    const c = malabares(t, funcion), n = numeros(), palma = (h, atras, en) => { if (!hace?.obj.visible || hypot(hace.obj.position.x - MALABAR[0], hace.obj.position.z - MALABAR[2]) > 0.3) return en.set(...manoEn(h, corre(h, c, funcion), atras)); enSuMano(hace, h, ...BOLA, en); return atras ? en.lerp(enSuMano(hace, h, ...BRAZO, P1), atras) : en; };
    n.bolas.forEach((o, i) => {
      const q = bola(i, c, funcion), p = o.position;
      o.rotation.set(q.k === null ? 0.4 : t * 3 + i, q.k === null ? i : t * 2, 0);
      palma(q.h, q.atras, p);
      if (q.se) {
        const cae = tope((c - 5.8) / 1.4), bota = tope((c - 7.2) / 3.4), vuelve = tope((c - 14.4) / 1.5), piso = [px + 0.35 + 0.5 * bota, YP + 0.19, pz + 0.5 + 1.3 * bota];
        if (vuelve < 1) { const de = [piso[0], piso[1] + 1.2 * abs(sin(bota * PI * 3)) * (1 - bota) ** 1.4, piso[2]], [x, y, z] = manoEn(1, [-3, 0]); p.set(mezcla(mezcla(x, de[0], cae), p.x, vuelve), mezcla(mezcla(y, de[1], cae) + 5.6 * cae * (1 - cae), p.y, vuelve) + 5 * vuelve * (1 - vuelve), mezcla(mezcla(z, de[2], cae), p.z, vuelve)); }
        return;
      }
      if (q.k === null) return;
      // En el aire: sale de donde la soltó y llega a donde la reciben, por delante del ala del sombrero. Lo que se mece el cuerpo cuenta solo cerca de cada palma.
      const k = q.k, de = 1 - q.h, [x0, y0, z0] = manoEn(de, [-3, 0]), [x1, y1, z1] = manoEn(q.h, [3, 0], q.atras), a = (1 - k) ** 3, b = k ** 3, va = manoEn(de, corre(de, c, funcion)), viene = manoEn(q.h, corre(q.h, c, funcion), q.atras);
      palma(de, 0, P0);
      p.set(mezcla(x0, x1, k) + a * (P0.x - va[0]) + b * (p.x - viene[0]), mezcla(y0, y1, k) + SUBE * 4 * k * (1 - k) + a * (P0.y - va[1]) + b * (p.y - viene[1]), mezcla(z0, z1, k) + 2.8 * k * (1 - k) + a * (P0.z - va[2]) + b * (p.z - viene[2]));
    });
  };
  const malabarista = (funcion) => (t, q) => {
    hace = q;
    const c = malabares(t, funcion), s = saludo(t, funcion), pierde = funcion ? 0 : entre(c, 6.2, 7, 14.6, 16), quieto = paso(FIN(funcion), FIN(funcion) + 0.6, c);
    return { propio: true, cierra: [0.12, 0.12], manos: [0, 1].map((h) => ({ capas: [[PALMA(...corre(h, c, funcion)), 1], [h ? OFRECE : CARGA, s]] })), cielo: 0.42 * (1 - s) * (1 - pierde) * (1 - 0.6 * quieto), baja: 0.8 * s + 0.6 * pierde, gira: 0.1 * sin(t * 2.1) * (1 - s) * (1 - quieto), mece: 0.3 * sin((t * 2 * PI) / SALTO) * (1 - s) * (1 - quieto) };
  };
  // La pelota: el osezno camina encima mientras ella rueda de un lado a otro. Ensayando se cae, se sacude y vuelve a subir.
  const SE_CAE = 15, encima = (t, funcion) => { if (funcion) return activo(t, 1, true); const c = ciclo(t, SE_CAE); return paso(1.2, 2.1, c) * (1 - paso(9.6, 10.4, c)); };
  const rueda = (t, funcion) => {
    if (!funcion) return (0.44 * sin(t * 1.3) - 0.16) * entre(ciclo(t, SE_CAE), 1.8, 2.6, 8.8, 11.5);
    const u = ciclo(t, VUELTA), solo = entre(u, TURNO + 0.2, TURNO + 1, 2 * TURNO - 1, 2 * TURNO), juntos = entre(u, 3 * TURNO + 0.2, 3 * TURNO + 1, VUELTA - 5, VUELTA - 4.2);
    return (0.44 * sin(t * 1.3) - 0.16) * solo + (0.1 * sin(t * 1.3) - 0.51) * juntos; // con los tres a la vez, más a su lado: que no le ponga la patita encima al globero
  };
  /** (817) Lo que se inclina cada pie para ir con la pelota: planos, les quedaba aire por el lado de fuera. */
  const LADEA = 0.36;
  let encimado = null;
  const equilibra = (funcion) => (t, s) => {
    encimado = s;
    const k = encima(t, funcion), alzada = funcion && ciclo(t, VUELTA) > 3 * TURNO ? 0.8 * k : 0, x = rueda(t, funcion), v = (rueda(t + 0.05, funcion) - rueda(t - 0.05, funcion)) / 0.1, sal = saludo(t, funcion), cae = funcion ? 0 : entre(ciclo(t, SE_CAE), 9.6, 10, 12, 12.6), salta = 4 * k * (1 - k), a = aplauden(t, funcion) * (1 - k), tiembla = funcion ? 1 : 1 + 1.6 * paso(6, 9.4, ciclo(t, SE_CAE));
    s.obj.position.set(mezcla(PELOTA[0] - 1.1, PELOTA[0] + x, k), mezcla(YP, YP + 2 * RB - 0.07, k) + 0.6 * salta, PELOTA[2] + 0.25 * (1 - k));
    s.obj.rotation.z = -0.1 * k * tiembla * sin(t * 1.3 + 0.6);
    return { propio: true, cierra: [0, 1].map(() => mezcla(0.4, 0.08, max(k, a))), anda: 0.55 * k * min(1, abs(v) * 1.6), zanco: -x * 1.15, manos: [0, 1].map((h) => ({ capas: [[MIRA_YA, 1], [SEPARA, a], [CHOCA, a * (0.5 + 0.5 * sin(t * 11))], [ANCHO, k], [ARRIBA, k * (0.5 + (0.5 * sin(t * 2.3 + h * PI) + 0.12 * (tiembla - 1) * sin(t * 6.1 + h * PI))) * 0.55], [ALTA, alzada], [h ? EN_LA_BARRIGA : ANCHO, sal], [V.boca, cae]] })), baja: 0.9 * sal + 0.35 * cae + 0.2 * k, mece: 0.5 * tiembla * sin(t * 2.3) * k + 1.2 * cae * sin(t * 9), gira: 0.3 * (1 - k) * (1 - sal) };
  };
  const pisa = (funcion) => (t) => { bolas(t, funcion); const k = encima(t, funcion); if (encimado && k) for (let i = 0; i < 2; i++) encimado.huesos[13 + i].rotation.z += (i ? -1 : 1) * LADEA * k; };
  // El aro: da vueltas en la cintura de la osezna; cuando no le toca, descansa en el suelo, a sus pies.
  const gira = (t, funcion) => (funcion ? activo(t, 2, true) : entre(ciclo(t + 4, 19), 0.6, 1.6, 15.4, 16.4)), W = 6.4;
  const baila = (funcion) => (t) => { const k = gira(t, funcion), sal = saludo(t, funcion), a = aplauden(t, funcion) * (1 - k), coge = 4 * k * (1 - k); return { propio: true, cierra: [0, 1].map(() => mezcla(0.4, 0.08, max(k, a))), manos: [0, 1].map((h) => ({ capas: [[MIRA_YA, 1], [SEPARA, a], [CHOCA, a * (0.5 + 0.5 * sin(t * 11 + 1))], [ARRIBA, k], [V.agarra, coge], [h ? EN_LA_BARRIGA : ANCHO, sal]] })), mece: 1.1 * k * sin(t * W), baja: 0.9 * sal + 0.5 * coge, gira: 0.12 * k * cos(t * W) - 0.3 * (1 - k) * (1 - sal), cielo: 0.15 * k }; };

  const publico = (f, haciaDonde) => (t) => {
    const u = ciclo(t, VUELTA), a = aplauden(t, true), quien = u < TURNO ? 0 : u < 2 * TURNO ? -1 : u < 3 * TURNO ? 1 : 0, p = 0.5 + 0.5 * sin(t * 10.4 + f), asombro = entre(u, TURNO + 3, TURNO + 3.8, TURNO + 6.5, TURNO + 7.2);
    const m = { capas: [[MIRA_YA, 1], [SEPARA, a], [CHOCA, max(a * p, 0.95 * asombro * (f % 2))]] }, z = mezcla(0.42, 0.06, max(a, asombro * (f % 2)));
    return { propio: true, cierra: [z, z], manos: [m, m], gira: haciaDonde + 0.14 * quien, cielo: 0.3 * (u < TURNO ? 1 : 0.4) + 0.2 * a, mece: (0.25 + 0.55 * a) * sin(t * 2.4 + f), brinca: u > VUELTA - 4 && u < VUELTA - 1 && ciclo(t + f * 0.2, 1.1) < 0.55 ? ciclo(t + f * 0.2, 1.1) / 0.55 : 0 };
  };
  const toca = (t) => ({ toca: 1, propio: true, mece: 0.8 * sin(t * 2.6) }), quieto = (f) => (t) => ({ propio: true, manos: [MIRA_YA, MIRA_YA], mece: 0.3 * sin(t * 1.1 + f), gira: 0.35, cielo: 0.15 });
  const numeros = () => ({
    bolas: [0, 1, 2].map((i) => pieza(`pasa bola ${i}`, () => deMalabar(i), ...manoEn(i % 2))),
    pelota: pieza('pasa pelota del circo', pelotona, PELOTA[0], YP + RB, PELOTA[2]), aro: pieza('pasa aro', aro, ARO[0], YP + 0.07, ARO[2]), tarima: pieza('tarima del circo', tarima, MALABAR[0], YP, MALABAR[2]),
  });
  const mueve = (funcion) => (t) => {
    const n = numeros(), x = rueda(t, funcion), k = gira(t, funcion);
    n.pelota.position.x = PELOTA[0] + x;
    n.pelota.rotation.z = -x / RB;
    n.aro.position.set(ARO[0] + 0.3 * k * cos(t * W), mezcla(YP + 0.07, YP + 0.98, k), ARO[2] + 0.3 * k * sin(t * W));
    n.aro.rotation.set(0.1 * k * cos(t * W), -t * W * k, -0.1 * k * sin(t * W));
  };
  const artistas = (funcion) => ({ globero: [MALABAR[0], MALABAR[2], 0, malabarista(funcion), { y: MALABAR[1] }], osezno: enPista(PELOTA[0] - px, PELOTA[2] - pz, 0.12, equilibra(funcion)), osezna: enPista(ARO[0] - px, ARO[2] - pz, -0.12, baila(funcion)) });
  const saca = () => { const n = numeros(); return [...n.bolas, n.pelota, n.aro, n.tarima]; };

  /** La tarde en que la carpa sube, o baja: dos tiran de las cuerdas, la panadera clava las estacas y el músico les lleva el compás. */
  function carpa() {
    // (817) Jalan con el puño cerrado y se echan hacia atrás; luego aflojan los dedos, suben por la cuerda y vuelven a jalar.
    const TIRON = 3.2, tiran = [null, null], agarran = [0, 0], cuanto = (t, i) => { const u = ciclo(t + (i ? TIRON / 2 : 0), TIRON) / TIRON; return [entre(u, 0.04, 0.42, 0.55, 0.94), entre(u, -0.01, 0.03, 0.54, 0.6)]; };
    const jala = (i) => (t, s) => { tiran[i] = s; const [k, firme] = cuanto(t, i), lado = i ? -1 : 1, z = mezcla(0.68, 1, firme); return { propio: true, cierra: [z, z], manos: [JALA(lado, 0, k), JALA(lado, 1, k)], dobla: 0.1 - 0.24 * k, baja: 0.12 * (1 - k), cielo: 0.3 * (1 - k), mece: 0 }; };
    const clava = (t) => { const u = ciclo(t, 1.9), k = paso(0.15, 0.95, u) * (1 - paso(1.08, 1.38, u)); return { propio: true, cierra: [0.42, 1], manos: [JARRA, { capas: [[DA, 1], [ALZA, k]] }], baja: 0.7 - 0.45 * k, mece: 0.15 * sin(t) }; };
    let t0 = -99;
    const [de, a1, a2, b1, c0] = Array.from({ length: 5 }, () => new T.Vector3());
    /** Las cuerdas pasan por donde están los puños; si no hay nadie, se quedan en su sitio. */
    const tiende = (t) => {
      const dt = t - t0;
      t0 = t;
      soltura.userData.sogas.forEach((g, i) => {
        const lado = i ? -1 : 1, p = i ? B : A, s = tiran[i], cerca = s?.obj.visible ? 1 - paso(0.1, 0.5, hypot(s.obj.position.x - p[0], s.obj.position.z - p[1])) : 0;
        agarran[i] = dt > 0 && dt < 0.2 ? min(cerca, agarran[i] + dt * 1.8) : cerca;
        de.set(LONA[0] - lado * 0.15, YL + MASTIL - 0.35, LONA[1]);
        a1.copy(enSuSitio(p, lado, ALTA_C(0.5)));
        b1.copy(enSuSitio(p, lado, BAJA_C(0.5)));
        const w = paso(0, 1, agarran[i]), arriba = i ? 0 : 1;
        if (w) { a1.lerp(enSuMano(s, arriba, 4.6, 4.8, a2), w); b1.lerp(enSuMano(s, 1 - arriba, 4.6, 4.8, a2), w); }
        g.userData.tiende(de, a1, b1, c0.set(...ROLLO(lado, p)), 0.12 + 0.3 * (1 - cuanto(t, i)[1]) * w);
      });
    };
    let soltura = null;
    const anima = (f) => (t) => { const u = ciclo(t + f, 9), k = entre(u, 5, 5.6, 7.4, 8); return { propio: true, manos: [[V.junta, ARRIBA, k], [V.junta, ARRIBA, k]], cielo: 0.4, gira: 0.2 * sin(t * 0.7 + f), brinca: u > 5.6 && u < 7.4 ? ((u - 5.6) % 0.6) / 0.6 : 0, mece: 0.3 * sin(t * 1.4) }; };
    return {
      estan: {
        cartero: en(...A, MIRA, jala(0)), globero: en(...B, -MIRA, jala(1)), panadera: en(9.6, 108.4, 0.5, clava), musico: en(27.4, 108.2, -0.5, toca),
        osezna: enPista(-1.3, 0.4, 0.15, anima(0)), osezno: enPista(1.3, 0.5, -0.15, anima(0.5)),
      },
      saca: () => [soltura = pieza('cuerdas de la carpa', cuerdas, 0, 0, 0), pieza('estaca del circo', () => enGrupo((m) => m.cil(0.1, 0.06, 1.5, MADC, { y: 0.55, n: 9 }).torno([[0.1, 1.16], [0.14, 1.22], [0.1, 1.28]], ROJO, { n: 12 })), 10.97, suelo(10.97, 109.77) + 0.08, 109.77)],
      remata: tiende,
      lleva: () => [lleva('panadera', 'mazo', 1, mazo, DA)],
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
