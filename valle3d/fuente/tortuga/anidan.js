// (845) Las que anidan: suben del mar, hacen su cama, abren el hoyo, ponen, lo tapan y se van, y en la arena queda su huella. Quién viene, cuándo y cómo camina, en anidan-dia.js; cómo es cada una, en anidan-especies.js.
// Va en el archivo de la cría (cria-tortuga.js), que baja con el valle ya pintado. Una playa arma a su tortuga un rato antes de que salga del agua y la suelta cuando su huella ya se borró.
import * as T from 'three';
import { abs, cos, donde, giroPara, max, mezcla, min, NIDO, paso, PASO, PI, quienViene, round, sin, TAU, tope } from './anidan-dia.js';
import { especie, tallaDe } from './anidan-especies.js';
import { ATRAS } from './atras-tarde.js';
import { ruedo } from './cria-agua.js';
import { mate, RUIDO } from './materiales.js';
import { TORTUGAS } from './nombres.js';
import { pielBajoElAgua, pielDe, pose } from './piel-de-tortuga.js';
import { arena } from './playa.js';
import { AGUA } from './terreno.js';
import { hecho, Modelo, semilla } from './util.js';
import { piso } from './vida-playa.js';

const V = new T.Vector3(), rampa = (q, a, b, c, d) => paso(a, b, q) * paso(d, c, q);
const cuerpos = new Map();
/** El cuerpo de cada una, y hasta dónde le llega la panza. Se arma una vez. */
function cuerpoDe(k) {
  if (cuerpos.has(k)) return cuerpos.get(k);
  const E = especie(k), g = E.arma(new T.MeshBasicMaterial()).geometry, w = g.attributes.cuero.array, p = g.attributes.position.array; let baja = 0;
  for (let i = 0; i < p.length / 3; i++) if (w[i * 4 + 3] === 0) baja = min(baja, p[i * 3 + 1]);
  // A qué ángulo se apoya la de adelante: la baule las tiene más largas, y con el de las demás se le enterraban.
  const { hombro, L } = E.ALETAS.frente, apoya = Math.asin((baja + ASIENTA - 0.05 - hombro[1]) / (L * 0.8 * 0.92)) - DOBLA * 0.8;
  const c = { E, g, baja, apoya, talla: tallaDe(k), larga: E.ALETAS.frente.L / 5.9, h: E.ALETAS.frente.hombro }; cuerpos.set(k, c); return c;
}

// ── Cómo se mueve ── Una postura son veintidós números: las dos aletas de adelante (alza, dobla, gira, sigue), lo que se tuercen, las de atrás, la colita, la cabeza (4) y el cuerpo (cabeceo, ladeo, alto, giro), los párpados, la boca y los ojos (2).
const NUM = 24;
/** De noche la luna le da en el lomo y le dibuja la orilla: la playa es grande y oscura, y sin esto no se la encuentra. */
const DE_LUNA = ' if (uNoche > .01) { float cae = smoothstep(-.15, .95, nw.y); outgoingLight += (diffuseColor.rgb*vec3(.13,.17,.25)*cae + (diffuseColor.rgb*.7 + .10)*vec3(.34,.48,.74)*borde*cae)*uNoche*(1. - brilla); }';
/** Las de atrás, apoyadas en la arena, y cuando el cuerpo está hundido en su cama. */
const ATRAS_BAJA = -0.085, ATRAS_CAMA = 0.02;
/** El peto es abombado: se asienta en la arena casi hasta la orilla, y al andar la arrastra; tocando solo en el centro, parece que flota. En la medida de su cuerpo. */
const ASIENTA = 0.54, HUNDE = 0.20, DOBLA = -0.105;
const aleta = (z, larga, alza = 0) => [0.31 * alza, DOBLA + 0.12 * alza, giroPara(z, larga), 0.05 * alza];
/** La aleta girada a `g`, tal cual. */
const girada = (g, alza = 0) => [0.31 * alza, DOBLA + 0.12 * alza, g, 0.05 * alza];
/** El cuerpo en su paso `j`, cuando lleva avanzada la parte `e` (0 a 1). */
const enPaso = (v, va, j, e) => (va === 'vuelta' ? [...v.nido, v.llega + v.gira * (j + e)] : va === 'sube' ? v.sube.en(v.a.p * (j + e)) : v.baja.en(v.b.p * (j + e)));
/** Cuánto gira la aleta del lado `l` (0, la derecha) para no soltar el punto de la arena donde se apoyó en el paso `j`: ese punto queda frente a su hombro a la mitad del paso. */
function clavada(v, va, C, j, e, l) {
  const { hombro: [hx, , hz], L, atras } = C.E.ALETAS.frente, T0 = 0.8, xc = L * T0 * (1 - 0.1 * T0), zc = -atras * T0 * T0, S = l ? -1 : 1, r = va === 'vuelta' ? 0 : (va === 'sube' ? v.a.p : v.b.p) / C.talla;
  const [mx, mz, mr] = enPaso(v, va, j, 0.5), X = (hx + Math.hypot(xc, zc) * 0.98) * S * C.talla, Z = (hz + 0.2 * r + (r ? 0.1 : 0.3)) * C.talla, wx = mx + X * cos(mr) + Z * sin(mr), wz = mz - X * sin(mr) + Z * cos(mr);
  const [bx, bz, br] = enPaso(v, va, j, e), dx = wx - bx, dz = wz - bz;
  return Math.atan2((dx * sin(br) + dz * cos(br)) / C.talla - hz, ((dx * cos(br) - dz * sin(br)) * S) / C.talla - hx) - Math.atan2(zc, xc);
}
/** La postura de la que hace `h` (anidan-dia.js: donde). */
function postura(h, C, k, s, V1) {
  const { larga } = C, F = PASO[k], P = new Array(NUM).fill(0), { va, i, u, q } = h, resp = sin(q * 1.15);
  P[12] = 0.03; P[17] = -0.05; P[14] = 0.05 * sin(q * 0.31);
  const pon = (l, a, tuerce = 0) => { for (let j = 0; j < 4; j++) P[l * 4 + j] = a[j]; P[l * 4] += C.apoya; P[8 + l] = tuerce; };
  if (va === 'sube' || va === 'baja') {
    const jala = tope(u / F.jala), E = jala - sin(TAU * jala) / TAU, f = (j, e, l) => clavada(V1, va, C, max(0, j), e, l);
    if (F.juntas) {
      // Las dos a la vez: se jala, la panza descansa, y las lleva adelante.
      const v = tope((u - F.jala) / (1 - F.jala)), k1 = paso(0, 1, v), al = sin(PI * v);
      for (const l of [0, 1]) pon(l, girada(u < F.jala ? f(i, E, l) : mezcla(f(i, 1, l), f(i + 1, 0, l), k1), al), 0.4 * al);
      const tira = rampa(u, 0, 0.18, 0.42, F.jala + 0.04); P[16] = -0.055 * tira; P[18] = 0.10 * tira; P[13] = 0.10 * tira + 0.12 * al; P[10] = P[11] = ATRAS_BAJA + 0.16 * al - 0.05 * tira; P[17] = 0;
    } else {
      // Una y después la otra, en diagonal con las de atrás, y el cuerpo se mece hacia la que apoya.
      const a = i % 2, al = sin(PI * u), k1 = paso(0, 1, u); pon(a, girada(f(i, E, a))); pon(1 - a, girada(mezcla(f(i - 1, 1, 1 - a), f(i + 1, 0, 1 - a), k1), al), 0.45 * al);
      const lado = (a ? 1 : -1) * al; P[17] = 0.045 * lado; P[12] = 0.05 * lado; P[13] = 0.05 + 0.05 * al; P[16] = -0.02 * al; P[10 + a] = ATRAS_BAJA + 0.22 * al; P[11 - a] = ATRAS_BAJA - 0.03 * al;
    }
    // Mientras descansa respira hondo y vuelve la cabeza a ver.
    P[14] = 0.03 * sin(q * 0.4); const calma = u === 0 ? 1 : 0; P[18] += 0.02 * sin(s * 1.9); P[16] += 0.008 * sin(s * 1.9 + 0.6); P[13] += 0.02 * sin(s * 1.9 + 1); P[22] = calma;
  } else if (va === 'vuelta') {
    const v = tope((u - 0.58) / 0.42), j = tope(u / 0.58), E = j - sin(TAU * j) / TAU, al = sin(PI * v), k1 = paso(0, 1, v);
    for (const l of [0, 1]) pon(l, girada(u < 0.58 ? clavada(V1, va, C, i, E, l) : mezcla(clavada(V1, va, C, i, 1, l), clavada(V1, va, C, i + 1, 0, l), k1), al), 0.35 * al);
    P[13] = 0.06; P[12] = -0.12 * Math.sign(h.p) * -1; P[10] = P[11] = ATRAS_BAJA + 0.12 * al;
  } else if (va === 'cama') {
    // Barre con las dos de adelante y se va hundiendo mientras gira un poquito a cada lado.
    const w = q / 2.8, v = w - Math.floor(w), jala = tope(v / 0.4), E = paso(0, 1, jala), al = sin(PI * tope((v - 0.4) / 0.6)), z = v < 0.4 ? mezcla(2.1, -1.7, E) : mezcla(-1.7, 2.1, paso(0, 1, (v - 0.4) / 0.6)), fin = rampa(q, 0, 1.5, NIDO.cama - 2, NIDO.cama);
    for (const l of [0, 1]) pon(l, aleta(z, larga, al * 0.9), 0.5 * al - 0.35 * sin(PI * jala));
    P[19] = 0.13 * sin(q * 0.42) * fin; P[17] = 0.04 * sin(q * 0.42 + 1) * fin; P[16] = -0.03 * sin(PI * jala) * fin; P[10] = ATRAS_CAMA + 0.10 * (1 + sin(w * TAU)); P[11] = ATRAS_CAMA + 0.10 * (1 - sin(w * TAU)); P[18] = -HUNDE * paso(1, NIDO.cama - 2, q); P[13] = 0.02;
  } else if (va === 'hoyo') {
    // El hoyo lo abren las de atrás, por turnos: una entra, saca y tira la arena; después la otra. El cuerpo se ladea hacia la que trabaja.
    const w = q / 3.4, a = Math.floor(w) % 2, v = w - Math.floor(w), baja = rampa(v, 0.02, 0.28, 0.42, 0.6), saca = rampa(v, 0.45, 0.66, 0.72, 0.98), fin = rampa(q, 0, 1.6, NIDO.hoyo - 2, NIDO.hoyo);
    for (const l of [0, 1]) pon(l, aleta(1.1, larga)); P[10 + a] = ATRAS_CAMA + (-0.24 * baja + 0.46 * saca) * fin; P[11 - a] = ATRAS_CAMA + 0.03 * fin; P[17] = (a ? 1 : -1) * 0.06 * rampa(v, 0, 0.3, 0.6, 1) * fin; P[16] = -0.035 * fin; P[14] = 0.02; P[18] = -HUNDE; P[13] = -0.02; P[23] = -0.05 * fin;
  } else if (va === 'pone') {
    // Se queda quieta, con los ojos cerrados y sonriendo: respira hondo y cada tanto encoge las de atrás. De rato en rato los abre y ve.
    const v = (q % 6.2) / 6.2, ap = rampa(v, 0.1, 0.24, 0.36, 0.6), fin = rampa(q, 0, 3, NIDO.pone - 3, NIDO.pone);
    for (const l of [0, 1]) pon(l, aleta(1.1, larga)); P[10] = P[11] = ATRAS_CAMA + 0.14 * ap * fin; P[18] = -HUNDE + 0.012 * resp; P[16] = -0.035 + 0.012 * resp; P[13] = -0.02 + (0.10 * rampa(v, 0.62, 0.72, 0.8, 0.94) - 0.05 * ap) * fin; P[20] = rampa(q, 2, 3.2, NIDO.pone - 4, NIDO.pone - 3) * (1 - rampa(q % 19, 13, 13.7, 17, 17.9)); P[21] = 0.22 * rampa(v, 0.64, 0.72, 0.78, 0.92) * fin; P[23] = -0.05;
  } else {
    // Tapa: las de atrás apisonan. La golfina baila, meciéndose de un lado al otro para apretar la arena; las demás la borran tirando arena con las de adelante.
    const fin = rampa(q, 0, 1.6, NIDO.tapa - 2.4, NIDO.tapa), w = q / 1.9;
    { const b = mezcla(ATRAS_CAMA, ATRAS_BAJA, paso(6, NIDO.tapa - 1, q)); P[10] = b + 0.13 * (1 + sin(w * TAU)) * fin; P[11] = b + 0.13 * (1 - sin(w * TAU)) * fin; } P[18] = -HUNDE * (1 - paso(6, NIDO.tapa - 1, q)); P[13] = 0.02;
    if (k === 'golfina') { const b = q * TAU * 0.62; P[17] = 0.115 * sin(b) * fin; P[18] += 0.10 * abs(cos(b)) * fin * 0.7; P[12] = -0.09 * sin(b) * fin; for (const l of [0, 1]) { const a = aleta(0.9, larga); a[0] += (l ? -1 : 1) * -0.10 * sin(b) * fin; pon(l, a); } } else {
      const c = max(0, q - 9) / 3, v = c - Math.floor(c), jala = tope(v / 0.4), al = sin(PI * tope((v - 0.4) / 0.6)), z = v < 0.4 ? mezcla(1.9, -1.5, paso(0, 1, jala)) : mezcla(-1.5, 1.9, paso(0, 1, (v - 0.4) / 0.6)), k1 = q > 9 ? paso(9, 9.6, q) * paso(NIDO.tapa, NIDO.tapa - 1, q) : 0;
      for (const l of [0, 1]) pon(l, aleta(mezcla(1.1, z, k1), larga, al * k1), 0.4 * al * k1); P[19] = 0.07 * sin(q * 0.5) * fin; P[17] = 0.03 * sin(q * 0.5 + 1) * fin;
    }
  }
  if (h.va !== 'sube' && h.va !== 'baja' && h.va !== 'vuelta') P[0] -= P[18] * 0.14, P[4] -= P[18] * 0.14; // en su cama está más abajo: las de adelante no se le entierran
  const fp = (s + k.length * 0.7) % 5.3; P[20] = max(P[20], paso(0, 0.13, fp) * paso(0.5, 0.24, fp));
  return P;
}
/** La de ahora, entrando sin brinco desde la de antes. */
function posturaSuave(v, t, C, k, s) {
  const h = donde(v, t), P = postura(h, C, k, s, v), junto = h.va === 'sube' ? 9 : h.q;
  if (junto < 1.4) { const antes = donde(v, t - h.q - 0.001), A = postura(antes, C, k, s, v), w = paso(0, 1.4, junto); for (let i = 0; i < NUM; i++) P[i] = mezcla(A[i], P[i], w); }
  return [h, P];
}

/** Su cuerpo entero a los `t` segundos de su visita: lo que hace (`h`), su postura (`a`), dónde va (`pos`) y cómo se inclina (`rot`); `flota`, cuánto la lleva el agua; `hondo`, cuánto va sumergida; `moja`, si el agua la toca. */
export function sePone(v, t, C, k, s, suelo) {
  const [h, a] = posturaSuave(v, t, C, k, s), { talla, baja } = C, e = 3 * talla, sx = sin(h.ry), cz = cos(h.ry), y = suelo(h.x, h.z);
  // En el agua flota, y al empezar y al acabar va sumergida. Donde el fondo ya la alcanza, se apoya en él: por eso se mide adelante, en medio y atrás.
  const prof = AGUA - 0.02 - 0.12 * talla, baja1 = (baja + ASIENTA) * talla, flota = paso(-0.15, 0.55, prof - y + baja1), hondo = max(1 - paso(1.5, 11, h.va === 'sube' ? v.a.en(t).d : 99), h.va === 'baja' ? paso(v.baja.L - 11, v.baja.L - 1.5, v.b.en(h.q).d) : 0);
  const pisa = (a, b) => max(suelo(h.x + cz * a + sx * b, h.z - sx * a + cz * b) - baja1, prof), del = pisa(0, e), tras = pisa(0, -e), alto = max(pisa(0, 0), (del + tras) / 2), cuesta = (del - tras) / (2 * e), lado = (pisa(e, 0) - pisa(-e, 0)) / (2 * e), br = s * TAU / 3;
  // Nadando rema con las dos, parejo.
  const N = [-0.12 + 0.30 * sin(br), 0.30 * sin(br - 0.9), 0.05 + 0.2 * cos(br + 0.35), 0.12 * cos(br - 0.5)]; for (let i = 0; i < 8; i++) a[i] = mezcla(a[i], N[i % 4], flota); a[10] = mezcla(a[10], 0.10 * sin(br + 2), flota); a[11] = mezcla(a[11], 0.10 * sin(br + 2.6), flota);
  return { h, a, flota, hondo, moja: paso(0.02, 0.4, prof - y + baja1 + 0.35 * talla), pos: [h.x, alto + a[18] * talla * (1 - flota) + 0.05 * talla * sin(br * 0.5) * flota - 3.9 * talla * hondo, h.z],
    rot: [-Math.atan(cuesta) + a[16] * (1 - flota) + 0.10 * hondo, h.ry + a[19], Math.atan(lado) + a[17] * (1 - flota)] };
}

// ── La huella ──
/** Las paredes de lo hundido: `alto`, en metros, y `aqui`, cuánto se ve. La que da al sol o a la luna sale clara, y la otra, en sombra. */
const PAREDES = `{ vec3 dx = dFdx(vMundo), dy = dFdy(vMundo), r1 = cross(dy, nm), r2 = cross(nm, dx); float de = dot(dx, r1); vec3 gr = (dFdx(alto)*r1 + dFdy(alto)*r2)*sign(de)/max(abs(de), 1e-7)*aqui;
      #if NUM_DIR_LIGHTS > 0
      vec3 sol = (vec4(directionalLights[0].direction, 0.)*viewMatrix).xyz; float da = clamp(-dot(gr.xz, normalize(sol.xz + 1e-4)), -1., 1.); diffuseColor.rgb *= 1. + da*(da > 0. ? .22 : .62);
      #endif
      nm = normalize(nm - gr); }`;
/** Lo que va dejando: las marcas de las aletas, donde de verdad se apoyó, y el surco de la panza. Una marca sale cuando ella ya le pasó por encima y se borra después, del mar para arriba. */
function huella(v, C, suelo) {
  const m = new Modelo(), hay = [], tono = [], por2 = [], P = [], I = [], { talla, h: hombro } = C, F = PASO[v.k], fin = v.T[6];
  /** Un hueco de verdad: hondo en medio, con la arena que empujó amontonada atrás, hacia la cola. */
  const hueco = (x, z, ry, sx, sz, cuando, borra, curva = 0) => {
    const S = 13, A = [0, 0.5, 0.8, 1.04, 1.5], T1 = [0, 0.22, 0.5, 0.72, 1], Y = [0, 0, 0.02, 0.075, 0], c0 = P.length / 3;
    for (let i = 0; i < 5; i++) for (let j = 0; j <= S; j++) { const t = (j / S) * TAU, a = cos(t) * A[i] * sx, b = sin(t) * A[i] * sz + curva * (a / sx) ** 2, X = x + a * cos(ry) + b * sin(ry), Z = z - a * sin(ry) + b * cos(ry); P.push(X, suelo(X, Z) + 0.026 + Y[i] * (0.45 - 0.9 * min(0, sin(t))) * (0.5 + talla), Z); por2.push(a, b + 7 * hay.length); tono.push(T1[i]); hay.push(cuando, borra); if (i && j) { const q = c0 + i * (S + 1) + j; I.push(q - S - 2, q - S - 1, q - 1, q - S - 1, q, q - 1); } }
  };
  const borraA = (x, z) => fin + 6 + 70 * tope((suelo(x, z) - AGUA) / 1.4);
  for (const [por, st, de] of [[v.sube, v.a, 0], [v.baja, v.b, v.T[5]]]) {
    const r = st.p / talla;
    for (let i = 0; i < st.n; i++) {
      const [x, z, ry] = por.en(st.p * (i + 0.5)); if (suelo(x, z) < AGUA + 0.10) continue;
      const cuando = de + st.empieza(i) + F.dura * 0.8, lados = F.juntas ? [1, -1] : [i % 2 ? -1 : 1];
      for (const l of lados) { const a = (hombro[0] + 4.1 * C.larga) * l * talla, b = (hombro[2] + 0.2 * r - 0.1) * talla, X = x + a * cos(ry) + b * sin(ry), Z = z - a * sin(ry) + b * cos(ry); hueco(X, Z, ry + 0.5 * l, 1.75 * talla * C.larga, 0.72 * talla, cuando, borraA(X, Z), -0.6 * talla); }
      // Las de atrás, más chicas y pegadas al surco.
      for (const l of F.juntas ? [1, -1] : [i % 2 ? 1 : -1]) { const a = 2.7 * l * talla, b = -3.4 * talla, X = x + a * cos(ry) + b * sin(ry), Z = z - a * sin(ry) + b * cos(ry); hueco(X, Z, ry - 0.5 * l, 0.8 * talla, 0.42 * talla, cuando, borraA(X, Z)); }
    }
    // El surco del peto, y en medio la rayita de la cola en las que la arrastran.
    const N = round(por.L / 0.45), W = [[-2.9, 1, 0], [-2.35, 0.72, 0.07], [-1.95, 0.45, 0.02], [-0.5, 0.2, 0], [0, F.juntas ? 0 : 0.2, 0], [0.5, 0.2, 0], [1.95, 0.45, 0.02], [2.35, 0.72, 0.07], [2.9, 1, 0]], c0 = P.length / 3;
    for (let i = 0; i <= N; i++) { const d = (i / N) * por.L, [x, z, ry] = por.en(d); let t = de; { let a = 0, b = st.tarda; for (let j = 0; j < 18; j++) { const c = (a + b) / 2; if (st.en(c).d < d - 2.6 * talla) a = c; else b = c; } t += b; }
      const seco = suelo(x, z) > AGUA + 0.06; W.forEach(([w, to, y], j) => { const a = w * talla * (1 + 0.05 * sin(d * 3.1 + j)), X = x + a * cos(ry), Z = z - a * sin(ry); P.push(X, suelo(X, Z) + 0.026 + (seco ? y * (0.5 + talla) * (0.75 + 0.25 * sin(d * 2.3 + j)) : 0), Z); por2.push(a, d); tono.push(seco ? to : 1); hay.push(t, borraA(x, z)); if (i && j) { const q = c0 + i * W.length + j, n = W.length; I.push(q - n - 1, q - 1, q - n, q - n, q - 1, q); } }); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); }
  hecho('seca', () => m.pon(g, '#ffffff'))(m);
  const G = m.geometria(); G.setAttribute('hay', new T.Float32BufferAttribute(hay, 2)); G.setAttribute('tono', new T.Float32BufferAttribute(tono, 1)); G.setAttribute('por', new T.Float32BufferAttribute(por2, 2));
  const va = { value: 0 }, o = new T.Mesh(G, mate({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uVa: va } }, {
    cabezaV: 'attribute vec2 hay, por; attribute float tono; uniform float uVa; varying vec4 vHay;',
    vertice: 'vHay = vec4(smoothstep(hay.x, hay.x + .9, uVa)*(1. - smoothstep(hay.y, hay.y + 12., uVa)), tono, por);',
    cabeza: `varying vec4 vHay; ${RUIDO}`,
    // Es arena hundida, no pintura: la pared que da al sol sale clara, la otra en sombra, y el fondo un poco más húmedo. Con las rayitas que deja lo que se arrastra y la orilla desmoronada.
    color: `float t = vHay.y + .16*(ruido(vHay.zw*vec2(3.4, 3.4)) - .5) + .08*(ruido(vMundo.xz*11.) - .5), raya = ruido(vec2(vHay.z*15., vHay.w*.9)), adentro = smoothstep(.66, .34, t), aqui = smoothstep(1., .78, t);
      diffuseColor.rgb *= mix(vec3(1.02,.94,.70), vec3(.70,.57,.36), adentro)*(.92 + .16*raya*adentro); diffuseColor.a = vHay.x*aqui*(.42 + .44*adentro);
      float alto = .17*smoothstep(.18, .70, vHay.y) - .05*smoothstep(.72, 1., vHay.y);`,
    normal: PAREDES,
  }));
  o.receiveShadow = true; o.renderOrder = 1; o.frustumCulled = false; return { o, pon: (t) => { va.value = t; } };
}

// ── El nido ── La cama con su borde de arena removida; después, el montoncito que lo tapa, que se va aplanando.
function formaDeCama(v, C, suelo) {
  const m = new Modelo(), F = 13, Q = 40, R = [0.01, 0.35, 0.7, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5, 2.75, 3.0, 3.3], BORDE = [0, 0, 0, 0, 0.02, 0.10, 0.20, 0.24, 0.20, 0.13, 0.06, 0.02, -0.03], LOMA = [0.23, 0.225, 0.21, 0.19, 0.17, 0.15, 0.13, 0.10, 0.07, 0.045, 0.02, 0, -0.03], P = [], I = [], alza = [], az = semilla(845 + v.k.length), Rz = Array.from({ length: 9 }, () => az() * TAU), [nx, nz] = v.nido, k = 2.25 * C.talla, dy = [];
  for (let i = 0; i < F; i++) for (let j = 0; j <= Q; j++) {
    const a = (j / Q) * TAU, r = R[i] * k * (1 + 0.05 * sin(a * 3 + Rz[0]) + 0.03 * sin(a * 7 + Rz[1])), x = nx + sin(a) * r, z = nz + cos(a) * r, bulto = 0.3 * sin(a * 11 + Rz[2] + i) + 0.2 * sin(a * 17 + i * 2 + Rz[3]), atras = mezcla(0.34, 1, paso(0.35, -0.5, cos(a - v.llega))); // la arena que tira cae atrás; adelante, donde barren las aletas, casi no hay borde
    P.push(x, suelo(x, z) - 0.05, z); alza.push(BORDE[i] * (1 + bulto) * k * 0.5 * atras + (BORDE[i] > 0 ? 0.05 : i < 4 ? 0.05 : 0), LOMA[i] * (1 + bulto * 0.8) * k * 0.5 + 0.05); dy.push(i / (F - 1));
    if (i && j) { const q = i * (Q + 1) + j; I.push(q - Q - 2, q - 1, q - Q - 1, q - Q - 1, q - 1, q); }
  }
  /** Hacia dónde da la arena con el borde hecho (0) y con la loma encima (1). */
  const deLado = (q) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.map((y, i) => (i % 3 === 1 ? y + alza[((i - 1) / 3) * 2 + q] : y)), 3)); g.setIndex(I); g.computeVertexNormals(); for (let i = 0; i <= Q; i++) g.attributes.normal.setXYZ(i, 0, 1, 0); return g; };
  const g = deLado(0); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const loma = deLado(1).attributes.normal; hecho('seca', () => m.pon(g, '#ffffff'))(m);
  const G = m.geometria(); G.setAttribute('alza', new T.Float32BufferAttribute(alza, 2)); G.setAttribute('lejos', new T.Float32BufferAttribute(dy, 1)); G.setAttribute('loma', loma);
  return G;
}
/** Varias geometrías con los mismos atributos, en una. */
function unidas(l) {
  const G = new T.BufferGeometry(), I = []; let n = 0; for (const g of l) { const q = g.index?.array ?? Array.from({ length: g.attributes.position.count }, (_, i) => i); for (const i of q) I.push(i + n); n += g.attributes.position.count; }
  for (const [k, a] of Object.entries(l[0].attributes)) { const v = new a.array.constructor(n * a.itemSize); let i = 0; for (const g of l) { v.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } G.setAttribute(k, new T.BufferAttribute(v, a.itemSize, a.normalized)); }
  G.setIndex(I); for (const g of l) g.dispose(); return G;
}
/** Las camas de `L`, cada una [v, C], en una sola malla: `pon(i, t)`, cómo va la de esa a los `t` segundos de su visita. */
export function camas(L, suelo) {
  const l = L.map(([v, C], n) => { const g = formaDeCama(v, C, suelo); g.setAttribute('cual', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(n), 1)); return g; }), G = l.length > 1 ? unidas(l) : l[0], atras = L[0][0].playa === 'atras';
  const u = { value: L.map(() => new T.Vector3()) }, o = new T.Mesh(G, mate({ transparent: true, uniforms: { uCamas: u } }, {
    cabezaV: `attribute vec2 alza; attribute vec3 loma; attribute float lejos, cual; uniform vec3 uCamas[${L.length}]; varying vec3 uCama; varying float vLejos;`,
    vertice: 'uCama = uCamas[int(cual + .5)]; transformed.y += alza.x*uCama.x + alza.y*uCama.y; vLejos = lejos; vNormal = normalize(normalMatrix*(objectNormal*uCama.x + loma*uCama.y + vec3(0., .05, 0.)));', cabeza: `varying vec3 uCama; varying float vLejos; ${RUIDO}`,
    // La arena de abajo sale más oscura y fresca; conforme se seca, se pone como la de siempre. Va en terrones, como queda la que se escarba.
    color: `float te = ruido(vMundo.xz*4.3) + .5*ruido(vMundo.xz*9.7 + 3.), hasta = smoothstep(1., .58, vLejos + .20*(ruido(vMundo.xz*2.7) - .5)), fuerza = clamp(uCama.x + uCama.y, 0., 1.);
      diffuseColor.rgb *= mix(${atras ? 'vec3(.86,.72,.43)' : 'vec3(.97,.86,.58)'}, vec3(.72,.56,.34), uCama.z*smoothstep(.95, .15, vLejos))*(.80 + .24*te); diffuseColor.a = hasta*fuerza; float alto = .060*te*hasta*fuerza;`,
    normal: '{ vec3 dx = dFdx(vMundo), dy = dFdy(vMundo), r1 = cross(dy, nm), r2 = cross(nm, dx); float de = dot(dx, r1); nm = normalize(nm*max(abs(de), 1e-7) - sign(de)*(dFdx(alto)*r1 + dFdy(alto)*r2)); }',
  }));
  o.receiveShadow = true; o.renderOrder = 2; o.frustumCulled = false; const hay = L.map(() => false);
  return { o, pon: (i, t) => { const { T: [t1, , , t4, t5, , fin] } = L[i][0], hace = paso(t1 + 3, t1 + NIDO.cama - 2, t), tapa = paso(t4 + 4, t5 - 3, t), va = 1 - paso(fin + 20, fin + 84, t); u.value[i].set(hace * (1 - tapa * 0.72) * va, tapa * va * (1 - 0.35 * paso(t5, fin, t)), hace * (1 - 0.6 * paso(t5, fin, t))); hay[i] = hace > 0 && va > 0; o.visible = hay.some(Boolean); } };
}

// ── La arena que tira ──
const VIDA = 1.15;
function tirada(v, C, suelo) {
  const { talla } = C, az = semilla(77), L = [], [t1, t2, , t4, t5] = v.T, lanza = (t, l, a, b, dx, dz, n, f) => { for (let i = 0; i < n; i++) L.push([t + az() * 0.35, l * (a + az() * 1.2) * talla, 0.12, (b + az() * 0.8) * talla, l * (dx + (az() - 0.5) * 1.3) * f, (1.7 + az() * 1.5) * f, (dz + (az() - 0.5) * 1.2) * f, 0.022 + az() * 0.035, az() * TAU]); };
  const f = 0.75 + 0.5 * talla;
  for (let i = 0; i * 2.8 < NIDO.cama - 3; i++) for (const l of [1, -1]) lanza(t1 + i * 2.8 + 0.55, l, 4.2, 0.6, 0.6, -2.6, 22, f);
  for (let i = 0; i * 3.4 < NIDO.hoyo - 3; i++) lanza(t2 + i * 3.4 + 2.0, i % 2 ? -1 : 1, 2.3, -4.4, 1.5, -0.7, 18, f * 0.8);
  if (v.k !== 'golfina') for (let i = 0; 9 + i * 3 < NIDO.tapa - 3; i++) for (const l of [1, -1]) lanza(t4 + 9 + i * 3 + 0.6, l, 4.2, 0.6, 0.4, -2.8, 22, f);
  L.sort((a, b) => a[0] - b[0]); const N = 120, m = new Modelo(); hecho('seca', () => m.pon(new T.IcosahedronGeometry(1, 0), '#fff3cf', { sy: 0.8 }))(m);
  const o = new T.InstancedMesh(m.geometria(), mate({}, {}), N), q = new T.Object3D(), [nx, nz] = v.nido, c = cos(v.llega), s = sin(v.llega), y0 = suelo(nx, nz); o.frustumCulled = false; o.castShadow = false;
  return { o, pon: (t) => {
    const aqui = t > t1 && t < t5 + VIDA; o.visible = aqui; if (!aqui) return; let n = 0;
    for (const g of L) { const e = t - g[0]; if (e < 0) break; if (e > VIDA || n >= N) continue; const x = g[1] + g[4] * e, z = g[3] + g[6] * e, y = g[2] + g[5] * e - 4.6 * e * e, X = nx + x * c + z * s, Z = nz - x * s + z * c, p = suelo(X, Z) - y0; if (y < p - 0.02) continue; q.position.set(X, y0 + y, Z); q.rotation.set(g[8] + e * 4, g[8], 0); q.scale.setScalar(g[7] * (0.8 + 0.5 * talla) * paso(0, 0.12, e)); q.updateMatrix(); o.setMatrixAt(n++, q.matrix); }
    o.count = n; o.instanceMatrix.needsUpdate = true;
  } };
}

export { ASIENTA, cuerpoDe, DE_LUNA, PAREDES, posturaSuave };
/** Las dos playas. `compila` prepara lo nuevo sin detener la pantalla; `pide`, un cuadro más. */
export function anidan({ compila = async () => {}, pide = () => {} } = {}) {
  const G = new T.Group(), sitios = [['frente', piso, () => true], ['atras', arena, () => ATRAS.libre()]].map(([playa, suelo, sale]) => ({ playa, suelo, sale, hay: null, toque: -99, G: new T.Group() }));
  const guarda = new T.Group(); guarda.visible = false; G.add(guarda); // donde esperan las que ya se fueron
  for (const q of sitios) { G.add(q.G); if (q.playa === 'atras') q.G.userData.capa = 1; }
  const suelta = (q) => { for (const o of [q.hay.huella.o, q.hay.cama.o, q.hay.tira.o]) { o.geometry.dispose(); o.material.dispose(); o.dispose?.(); } q.hay.agua.material.dispose(); q.hay.agua.geometry.dispose(); q.G.clear(); guarda.add(q.hay.ella); q.hay = null; };
  /** (859) Ella, lista para esa playa. Se guarda y vuelve a salir la misma: hecha otra vez en cada visita, su versión de lejos (../detalle.js) se quedaba en la tarjeta para siempre. */
  const carnes = new Map(), enCarne = (C, k, playa) => {
    const de = `${k} ${playa}`, ya = carnes.get(de); if (ya) { ya.P.uHunde.value = 0; return ya; }
    const P = pose(), ella = new T.Mesh(C.g, pielDe(C.E, P, DE_LUNA)), abajo = new T.Mesh(C.g, pielBajoElAgua(C.E, P));
    abajo.renderOrder = 6; abajo.frustumCulled = false; ella.add(abajo); ella.castShadow = ella.receiveShadow = true; ella.frustumCulled = false; ella.rotation.order = 'YXZ'; ella.scale.setScalar(C.talla);
    const c = { P, ella, abajo }; carnes.set(de, c); return c;
  };
  /** La arma por partes, una en cada cuadro, para que la pantalla no se detenga: su cuerpo, la huella, la cama y lo demás. */
  const arma = (q, v, k, deUna) => {
    if (q.va?.v !== v) q.va = { v, l: [], hace: [() => cuerpoDe(k), ([C]) => huella(v, C, q.suelo), ([C]) => camas([[v, C]], q.suelo), ([C]) => tirada(v, C, q.suelo)] };
    do q.va.l.push(q.va.hace[q.va.l.length](q.va.l)); while (deUna && q.va.l.length < 4);
    if (q.va.l.length < 4) { pide(); return; }
    const [C, hu, ca, ti] = q.va.l, { P, ella, abajo } = enCarne(C, k, q.playa), agua = ruedo();
    agua.scale.set(C.talla, 1, C.talla);
    q.G.add(ella, hu.o, ca.o, ti.o, agua); if (q.G.userData.capa) q.G.traverse((o) => o.layers.set(1)); else { abajo.layers.set(1); agua.layers.set(1); }
    q.hay = { v, k, C, P, ella, abajo, agua, huella: hu, cama: ca, tira: ti }; q.toque = -99; q.va = null;
    if (!deUna) { q.G.visible = false; q.espera = true; compila(q.G.children).then(() => { q.espera = false; pide(); }); }
  };
  const mueve = (s, doce, hoy, deUna = false) => {
    for (const q of sitios) {
      const viene = q.sale() ? quienViene(hoy, q.playa, doce, (k) => tallaDe(k)) : null;
      if (q.hay && (!viene || viene.v !== q.hay.v)) suelta(q);
      if (viene && !q.hay) arma(q, viene.v, viene.k, deUna);
      if (!q.hay || q.espera) { q.G.visible = false; continue; }
      const { v, k, C, P, ella, abajo, agua } = q.hay, t = viene.t; q.G.visible = true; q.hay.huella.pon(t); q.hay.cama.pon(0, t); q.hay.tira.pon(t); q.hay.huella.o.visible = t > 0;
      const aqui = t >= 0 && t < v.T[6]; ella.visible = aqui; if (!aqui) { agua.visible = false; continue; }
      const { h, a, pos, rot, flota, hondo, moja } = sePone(v, t, C, k, s, q.suelo), nada = flota;
      const tk = s - q.toque, oye = tk >= 0 && tk < 7 ? rampa(tk, 0, 1.3, 4.6, 6.6) : 0;
      P.uAla.value[0].set(a[0], a[1], a[2], a[3]); P.uAla.value[1].set(a[4], a[5], a[6], a[7]); P.uTuerce.value.set(a[8], a[9]); P.uTimon.value.set(a[10], a[11], 0.10 * sin(s * 0.9));
      P.uCab.value.set(a[12] * 1 + 0.22 * oye * sin(tk * 0.8), a[13] + 0.24 * oye - 0.05 * nada, a[14] * 0.5 + 0.10 * oye, 0); P.uPar.value = tope(a[20] * (1 - oye) + oye * rampa(tk % 2.2, 1.2, 1.35, 1.5, 1.75)); P.uBoca.value = max(a[21], 0.34 * oye); P.uMira.value.set(0.10 * sin(s * 0.37) * (1 - oye), a[23] + 0.06 * oye);
      ella.position.set(...pos); ella.rotation.set(...rot); abajo.visible = agua.visible = moja > 0; if (moja > 0) { P.uHunde.value = hondo; agua.userData.pon(h, { alto: moja * (1 - paso(0, 0.45, hondo)), va: 0.8 * nada * (1 - hondo), S: 0, echada: 0, cara: nada, sombra: hondo * nada, aro: 0 }); if (q.playa === 'atras') agua.position.y += 0.14; }
    }
  };
  return {
    grupo: G, mueve,
    /** Tocaron a una: levanta la cabeza, parpadea y contesta con su nombre. */
    toca(cerca, s) { for (const q of sitios) if (q.hay && q.G.visible && q.hay.ella.visible && cerca(V.copy(q.hay.ella.position).setY(q.hay.ella.position.y + 0.6 * q.hay.C.talla), 5.2 * q.hay.C.talla + 0.5)) { q.toque = s; return TORTUGAS[q.hay.k]; } return null; },
    cabeza: (nombre, v) => { const q = sitios.find((o) => o.hay && o.G.visible && o.hay.ella.visible && TORTUGAS[o.hay.k] === nombre); return q ? q.hay.ella.localToWorld(v.set(0, 2.4, 4.8)) : null; },
    /** Dónde está cada una ahora, para la cámara y las pruebas. */
    estan: () => sitios.filter((q) => q.hay && q.hay.ella.visible).map((q) => ({ playa: q.playa, k: q.hay.k, x: q.hay.ella.position.x, z: q.hay.ella.position.z })),
  };
}
