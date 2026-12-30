// (732) La cocina del cachorrito en la plaza, la hora antes de la cena: la sopa que revuelve aquí es la que luego les sube a los tres hermanos. Llega con el uniforme puesto y la olla en brazos, se sube a su cajón, la asienta y revuelve; al acabar, la recoge y se va con ella. Los oseznos y la abuela traen su
// tazón y, uno cada minuto, se acercan a un lado del carrito: se lo dan, él lo llena con dos cucharones y se lo devuelve en la patita; el que ya tiene, vuelve a su sitio y come. Todo sale del reloj: a la misma hora, le toca al mismo.
import * as T from 'three';
import { gira } from './camina.js';
import { cocina, cucharon, OLLA, olla, sopa } from './chef.js';
import { vapor } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { juega } from './peluche-juega.js';
import { COCINA, MIDE } from './peluche-lugares.js';
import { ABRAZA, agarra, alComer, BASE, capas, conCuchara, cucharada, desdeEl, enSeco, entre, hacia, hecho, nivel, seno, vajilla } from './peluche-manos.js';
import { mezcla, paso, tope } from './util.js';
import { CORREN } from './vida.js';

const { PI, abs, atan2, cos, hypot, max, min, sin } = Math, QUIENES = ['osezno', 'osezna', 'abuela'];

// ── Los tiempos ──
/** La primera ronda, seguida; después, uno cada tanto. Los últimos se acaban lo suyo antes de que él se vaya. En segundos. */
const PRIMERO = 40, SEGUIDO = 23, CADA = 62, ULTIMO = 110, ACABAN = 14;
/** Una vuelta: va, da su tazón, espera a que se lo llenen, lo recibe, regresa y come. */
const IDA = 3.9, DA = 4.8, ECHA = 7, CUCHARON = 2.1, RECIBE = 12.9, VUELVE = 14.6, COME = 19.4;
/** A qué hora acaba, según a cuál empezó (hermanos-3d.js: `COCINA`), y cuánto dura si no se sabe (para mirarla suelta). */
const acaba = (desde) => (desde < 17.6 ? 17.75 : 18.75), SUELTA = 1200;
/** Cada quien a su paso: cada cuánto se lleva una cucharada, y desde cuándo. */
const RITMO = { osezno: [4.9, 0.2], osezna: [5.7, 1.1], abuela: [7.1, 0.5] };
/** A quién le toca, y en qué segundo de los `D` que dura la cocina. */
const turnos = (D) => { const l = QUIENES.map((q, i) => ({ q, t: PRIMERO + SEGUIDO * i })); for (let t = PRIMERO + SEGUIDO * 3 + 22, n = 0; t < D - ULTIMO; t += CADA) l.push({ q: QUIENES[n++ % 3], t }); return l; };

// ── Él ──
const L = MIDE.abajo, [CX, CY, CZ] = COCINA.chef, GIRO = 1.12;
/** La patita del tazón: donde lo sostiene para llenarlo, junto a la olla. Las del cucharón se mueven con él. */
const LLENA = { en: [17, 27.4, 31], dedos: [-0.35, 0, 1], palma: [0, 1, 0], polo: [40, 18, 4] }, CUCHARON_V = { en: [-14, 47, 30], dedos: [0.05, -0.3, 1], palma: [-0.35, -1, -0.1], polo: [38, 34, 0] };
const AGARRA0 = agarra([0, 0, 0], CUCHARON_V.dedos, CUCHARON_V.palma, CUCHARON_V.polo).en;
/** Lo que mide el cucharón de la patita a la punta, en medidas de oso; en `chef-comun.js` mide 39. */
const VARA = 31;
/** La olla en brazos, pegada a la barriga, y donde va: qué tan lejos y a qué altura le queda su base. `RO`, hacia dónde se voltea para asentarla; `CHUECA`, lo que la gira para que el cucharón no le dé en la cara. */
const EN_OLLA = [COCINA.carro[0] + OLLA.en[0], COCINA.piso + OLLA.en[1], COCINA.carro[1] + OLLA.en[2]], u100 = 100 / L, RO = atan2(EN_OLLA[0] - CX, EN_OLLA[2] - CZ), PANZA = (OLLA.r + 0.05) * u100, CERCA = 15.5 + (OLLA.boca - 0.015) * u100, LEJOS = hypot(EN_OLLA[0] - CX, EN_OLLA[2] - CZ) * u100, MESA = (EN_OLLA[1] - CY) * u100, ALZA = 3, CHUECA = -1.1;
const CARGA = { en: [0, 0, 0], dedos: [0.5, 0.05, 0.85], palma: [-0.86, 0.1, 0.5], polo: [40, 18, 0] }, CARGA0 = agarra([0, 0, 0], CARGA.dedos, CARGA.palma, CARGA.polo).en;

/** Dónde come, dónde pide o dónde se queda `q`: en diciembre, algunos en otro lado. */
const sitio = (que, q, nav) => (nav && COCINA.diciembre[que][q]) || COCINA[que][q];
/** Los puestos de cada quien: dónde come, dónde pide y por dónde pasa el tazón. */
function puestos(de, nav) {
  return Object.fromEntries(QUIENES.map((q) => {
    const [x, z, r] = sitio('comen', q, nav), [px, pz, lado, sobre] = sitio('piden', q, nav), alto = de[q].alto, cx = CX + (lado > 0 ? COCINA.corre : 0), rc = lado * GIRO, dx = px - cx, dz = pz - CZ, n = hypot(dx, dz), d = [dx / n, dz / n], rd = atan2(-dx, -dz), mano = 1;
    const M = [cx + d[0] * 0.4 * L, sobre, CZ + d[1] * 0.4 * L], junto = 0.026 * (L + alto), r0 = 0.081 * alto;
    const pone = (p, l, i, sig) => agarra(desdeEl(p, l, [M[0] + sig * d[0] * junto, M[1] + 0.012 * l, M[2] + sig * d[1] * junto], i ? 1 : -1), hacia(p[3], [-sig * d[0], -sig * d[1]], i ? 1 : -1), [0, 1, 0.12], [40, 18, 4]);
    const largo = hypot(px - x, pz - z);
    return [q, { alto, r: r0, x, z, ry: r, px, pz, rd, lado, mano, largo, tarda: largo / (alto > 3 ? 1.5 : 1.55) + 0.35, rumbo: atan2(px - x, pz - z), P: conCuchara(r0, alto), da: pone([px, COCINA.piso, pz, rd], alto, mano, 0.5), coge: pone([cx, CY, CZ, rc], L, 1, -0.5) }];
  }));
}

/** Lo que presta momentos.js. */
export function guiones({ pieza, lleva, cinne, de, reloj, copas, invita, ronda, GUION, hoy }) {
  let desfase = 0, P = null, l = [], D = SUELTA, G = null, loza = null, palo = null, laOlla = null, llega = -Infinity, trago = null;
  /** Los segundos del día, parejos: se le pregunta al reloj, pero solo se le hace caso si se alejó. */
  const seg = (t) => { const d = reloj(t) - t; if (!(Math.abs(d - desfase) < 0.4)) desfase = d; return t + desfase; };
  /** Cuánto lleva la cocina. `desde`, a qué hora empezó; si no se sabe, desde que se ve. */
  let desde = 0;
  const cuanto = (u, t) => (desde ? ((seg(t) + 86400) % 86400) - desde * 3600 : u);
  /** En qué va cada quien: `w`, los segundos de su vuelta; `come`, los que lleva comiendo, y `queda`, los que le faltan. */
  const enQue = (q, c) => {
    let p = null, n = D - ACABAN;
    for (const x of l) if (x.q === q) { if (x.t <= c) p = x; else { n = x.t; break; } }
    return p ? { w: c - p.t, come: c - p.t - COME, queda: n - 1 - c } : { w: -1, come: -1, queda: -1 };
  };
  const veces = (w) => (paso(ECHA + 1.45, ECHA + 1.75, w) + paso(ECHA + CUCHARON + 1.45, ECHA + CUCHARON + 1.75, w)) / 2;
  /** Cuánta sopa hay en su tazón. */
  const lleno = (q, v) => (v.w < 0 ? 0 : v.come < 0 ? veces(v.w) : nivel(RITMO[q], v.come, v.queda));

  // (733) El mismo que cocina, en sus ratos libres: sin el uniforme. Se cambia donde nadie lo ve.
  invita('peluche', { alto: L, fase: 1.3 });
  const yo = de.peluche, ropa = [yo.viste('chef-mandil'), yo.viste('chef-gorro')], conRopa = (si) => { for (const r of ropa) r.visible = si; }, libre = juega(ronda, de.osezno);
  conRopa(false);
  enSeco(yo.obj);
  Object.assign(yo, { juega: CORREN, sinRopa: () => conRopa(false), casa: { p: new T.Vector3(CX, COCINA.piso, CZ), ry: 0, hace: Object.assign((t, s) => { conRopa(false); return libre(t, s); }, { donde: libre.donde }) } });

  // ── Los que comen ──
  const comensal = (q) => (u, s, t) => {
    const c = cuanto(u, t), v = enQue(q, c), { w } = v, p = P[q], e = cucharada(RITMO[q], v.come, v.queda), o = s.obj, i = QUIENES.indexOf(q);
    const va = paso(0, 1, tope((w - IDA + p.tarda) / p.tarda)), ve = paso(0, 1, tope((w - VUELVE) / p.tarda)), k = w < 0 ? 0 : va * (1 - ve), sale = IDA - p.tarda;
    o.position.set(mezcla(p.x, p.px, k), COCINA.piso, mezcla(p.z, p.pz, k));
    let r = p.ry, pasitos = 0;
    // Se voltea mientras anda, no antes ni después.
    for (const [a, hacia1] of w < 0 || w > COME + 1 ? [] : [[sale, p.rumbo, p.rd], [VUELVE, p.rumbo + PI, p.ry]].flatMap(([a, b, f], n) => [[a - 0.35, b, a + 0.45 * p.tarda], [a + (n ? 0.62 : 0.5) * p.tarda, f, a + p.tarda + 0.45]].map(([x, y, z]) => [[x, z], y]))) {
      const g = paso(a[0], a[1], w), d = gira(r, hacia1, 1) - r;
      r = gira(r, hacia1, g);
      pasitos = max(pasitos, 4 * g * (1 - g) * min(1, abs(d) / 1.2));
    }
    o.rotation.y = r;
    const andando = w < 0 ? 0 : max(entre(sale, sale + 0.55, IDA - 0.55, IDA, w), entre(VUELVE, VUELVE + 0.55, VUELVE + p.tarda - 0.55, VUELVE + p.tarda, w));
    // Las patitas: con el tazón abrazado; al dárselo y al recibirlo, una por debajo; mientras lo espera, juntas.
    const en = [[], []], otra = 1 - p.mano, daselo = paso(IDA - 0.3, DA - 0.2, w), suelta = paso(DA + 0.7, DA + 1.4, w), pide = paso(RECIBE - 1, RECIBE - 0.1, w), abraza = w < 0 ? 1 : paso(RECIBE + 0.7, RECIBE + 1.4, w), libres = w < 0 ? 0 : paso(DA + 0.2, DA + 1, w) * (1 - abraza);
    en[p.mano].push([ABRAZA, w < DA + 2 ? 1 : 0], [p.da, w < 0 ? 0 : w < 10 ? daselo : 0], [V.panza, w < 0 ? 0 : suelta * (1 - abraza)], [p.da, w > 10 ? pide * (1 - abraza) : 0], [ABRAZA, abraza]);
    en[otra].push([ABRAZA, 1], [V.panza, libres]);
    alComer(en[0], en[1], p.P, e);
    const mira = w < 0 ? 0 : entre(IDA, IDA + 0.6, VUELVE - 0.6, VUELVE, w), brinco = q === 'abuela' ? 0 : entre(ECHA + 1.3, ECHA + 1.4, ECHA + 2.75, ECHA + 2.8, w); // los chiquitos brincan de ganas mientras se lo llenan
    return {
      propio: true, anda: max(andando, 0.45 * pasitos), zanco: ((va + ve) * p.largo) / (0.577 * p.alto) + 0.3 * r / PI, manos: [capas(...en[0]), capas(...en[1])], apoya: 0,
      brinca: brinco > 0.5 && w > ECHA + 1.4 ? ((w - ECHA - 1.4) % 0.72) / 0.72 : 0, cielo: (q === 'abuela' ? 0.05 : 0.3) * mira + 0.1 * e.mastica,
      baja: e.w1 * (0.36 * (1 - e.e) + 0.1 * e.e), gira: 0.1 * sin(c * 0.37 + i * 2) * (1 - e.w1), ladea: 0.05 * sin(c * 0.5 + i) + 0.05 * e.mastica * sin(c * 5.2), mece: 0.2 * sin(c * 0.8 + i * 2) * (1 - 0.4 * e.w1) + 0.35 * mira * sin(c * 3.1 + i),
    };
  };

  // ── Él ──
  const A = new T.Vector3(), B = new T.Vector3(), Z = new T.Vector3(), Y = new T.Vector3(), X = new T.Vector3(), M4 = new T.Matrix4(), TIP = new T.Vector3(), YO = new T.Vector3(0, 1, 0);
  /** Lo del cucharón en este cuadro: la punta en el mundo, cuánto lo tiene su patita, cuánta sopa lleva y cuánto se voltea al echarla. */
  let vara = null;
  /** Lo de la olla: cuánto está ya en su sitio (0, en brazos; 1, en la hornilla) y cuánto la tienen sus patitas. La asienta en cuanto llega y la recoge un ratito antes de irse. */
  const conOlla = (c, t) => { const a = t - llega, f = desde ? D - c : 99; return { puesta: paso(0.5, 2, a) * paso(3, 4.5, f), tiene: 1 - paso(2, 2.7, a) * paso(5.2, 5.9, f), libre: paso(2.3, 3, a) * paso(6, 6.7, f), mueve: paso(3, 3.8, a) * paso(6.8, 7.6, f) }; };
  function chef(u, s, t) {
    conRopa(true);
    const c = cuanto(u, t), o = s.obj, x = l.find((y) => c >= y.t && c < y.t + COME), w = x ? c - x.t : -1, p = x && P[x.q], lado = p?.lado ?? 0;
    const { puesta, tiene, libre, mueve } = conOlla(c, t), pide = w < 0 ? 0 : entre(IDA - 0.7, DA - 0.3, DA + 0.6, ECHA - 0.6, w), da = w < 0 ? 0 : entre(ECHA + 2 * CUCHARON - 0.1, RECIBE - 0.5, RECIBE + 0.7, RECIBE + 1.7, w), voltea = max(pide, da), corre = lado > 0 ? voltea : 0;
    // Con el cucharón: lo suelta para atender y lo vuelve a tomar.
    const mano = libre * (w < 0 ? 1 : 1 - entre(IDA - 1.4, IDA - 0.8, ECHA - 0.7, ECHA - 0.1, w) - entre(ECHA + 2 * CUCHARON - 0.3, ECHA + 2 * CUCHARON + 0.3, RECIBE + 1.6, RECIBE + 2.3, w)), revuelve = mueve * (w < 0 ? 1 : (1 - paso(IDA - 2.2, IDA - 1.4, w)) + paso(RECIBE + 2.3, RECIBE + 3.2, w)), g = c * 2.6;
    const echa = w >= ECHA && w < ECHA + 2 * CUCHARON ? (w - ECHA) % CUCHARON : -1, alza = echa < 0 ? 0 : entre(0.45, 0.85, 1.75, 2.05, echa), cruza = echa < 0 ? 0 : entre(0.7, 1.3, 1.6, 1.95, echa);
    const [ox, oy, oz] = EN_OLLA, m = 0.42 * OLLA.r * revuelve;
    TIP.set(ox + m * sin(g), oy + OLLA.sopa - 0.11 + 0.56 * alza - 0.05 * seno(1.2, 1.7, echa), oz + m * cos(g) - 0.06 * alza);
    // Encima del tazón, que está en la otra patita.
    if (cruza > 0) TIP.lerp(A.set(CX + 0.15 * L, CY + 0.46 * L, CZ + 0.355 * L), cruza);
    const [gx, gy, gz] = desdeEl([CX, CY, CZ, 0], L, TIP.toArray()), G0 = [mezcla(-26 + 0.28 * (gx + 16.6), -19, cruza), mezcla(50 + 2 * alza, 45, cruza), mezcla(30 + 0.3 * (gz - 47), 35, cruza)], n = VARA / hypot(gx - G0[0], gy - G0[1], gz - G0[2]);
    // La patita, a lo que mide el mango: si la punta se acerca, va más atrás.
    CUCHARON_V.en = [0, 1, 2].map((k) => { const q = [gx, gy, gz][k], h = mezcla(G0[k], q - (q - G0[k]) * n, 0.5); return (k ? h : -h) + AGARRA0[k]; });
    vara = { mano, llena: echa < 0 ? 0 : paso(0.4, 0.6, echa) * (1 - paso(1.4, 1.68, echa)), voltea: echa < 0 ? 0 : 1.25 * entre(1.3, 1.6, 1.7, 1.95, echa), G0: CUCHARON_V.en };
    o.position.set(CX + COCINA.corre * corre, CY, CZ);
    o.rotation.y = voltea * lado * GIRO + RO * tiene;
    // Las patitas a los lados de la olla; al empujarla a su sitio, más por detrás.
    const an = mezcla(0.5, 1.05, puesta), ac = mezcla(CERCA, LEJOS, puesta);
    CARGA.en = [PANZA * cos(an) + CARGA0[0], MESA + ALZA * (1 - puesta) + 11 + CARGA0[1], ac - PANZA * sin(an) + CARGA0[2]];
    const I = [[V.reposa, 0.9], [CUCHARON_V, mano], [CARGA, tiene]], Dd = [[V.calienta, 1], [CARGA, tiene]];
    if (p) Dd.push([p.coge, w < 9 ? paso(IDA - 0.4, DA - 0.1, w) : 0], [LLENA, w < RECIBE + 1 ? paso(DA + 0.7, ECHA - 0.5, w) : 0], [p.coge, w > 10 ? paso(RECIBE - 1.4, RECIBE - 0.4, w) * (1 - paso(RECIBE + 0.7, RECIBE + 1.6, w)) : 0]);
    const gx1 = echa >= 0 ? 1 : 0, vuelta = 4 * voltea * (1 - voltea);
    return {
      propio: true, consigo: puesta < 0.01, manos: [capas(...I), capas(...Dd)], anda: 0.42 * vuelta, zanco: 0.9 * voltea, cola: max(0.35, voltea),
      gira: (0.05 * sin(g) - 0.16) * revuelve * (1 - voltea) + gx1 * mezcla(-0.12, 0.16, cruza), baja: mezcla(0.2 * (1 - voltea) - 0.06 * voltea, 0.3 * puesta, tiene), ladea: 0.05 * sin(c * 0.9) * (1 - voltea), mece: 0.12 * revuelve * sin(g) + 0.3 * voltea * sin(c * 5), cielo: 0.5 * voltea,
    };
  }

  // ── Las cosas ──
  const enPalma = new T.Vector3();
  /** Pone el tazón de `q` donde toca: en su barriga, o de una patita a la otra. */
  function ponTazon(q, c, k) {
    const o = loza.C[q], s = de[q], yo = de.peluche, v = enQue(q, c), { w } = v, p = P[q], va = (...x) => loza.va(o, ...x);
    loza.enElCuerpo(s, BASE, o.p); o.ry = s.obj.rotation.y; o.r = p.r;
    if (w >= 0 && w < COME) {
      const suyo = (a) => loza.enLaPatita(s, p.mano, p.r, a), mio = (a) => loza.enLaPatita(yo, 1, p.r, a);
      va(paso(IDA - 0.2, DA - 0.2, w), suyo, p.r, s.obj.rotation.y, 0.03);
      va(paso(DA, DA + 0.6, w), mio, p.r, yo.obj.rotation.y, 0.03);
      va(paso(RECIBE, RECIBE + 0.6, w), suyo, p.r, s.obj.rotation.y, 0.03);
      va(paso(RECIBE + 0.7, RECIBE + 1.4, w), (a) => loza.enElCuerpo(s, BASE, a), p.r, s.obj.rotation.y, 0.03);
    }
    o.r *= k;
    loza.sirve(q, lleno(q, v), cucharada(RITMO[q], v.come, v.queda), s);
  }
  /** La olla, de sus brazos a la hornilla: crece y se guarda con quien la tenga. */
  function ponOlla(yo, carro, c, t) {
    const { puesta } = conOlla(c, t), m = marca('peluche', 'su olla'), k = mezcla(m.visible && yo.obj.visible ? tope(m.scale.y) : 0, carro.visible ? tope(carro.scale.y) : 0, puesta);
    laOlla.visible = k > 0.01;
    loza.enElCuerpo(yo, [0, MESA + ALZA, CERCA], laOlla.position).lerp(A.set(...EN_OLLA), puesta);
    laOlla.rotation.y = mezcla(yo.obj.rotation.y + CHUECA, 0, puesta);
    laOlla.scale.setScalar(max(0.001, k));
    laOlla.updateMatrixWorld();
  }
  /** Un punto que va con la olla, dicho como si estuviera en su hornilla. */
  const conElla = (v) => laOlla.localToWorld(v.sub(B.set(...EN_OLLA)));
  function ponVara(yo) {
    palo.visible = laOlla.visible && laOlla.scale.y > 0.5 && Boolean(vara);
    if (!palo.visible) return;
    const a = loza.palma(yo, 0);
    enPalma.setFromMatrixPosition(a.matrixWorld);
    // Suelto, se queda recostado en la orilla de la olla, donde lo dejó.
    A.set(0, 0, 0).set(...[0, 1, 2].map((k) => vara.G0[k] - AGARRA0[k])); A.x *= -1; A.multiplyScalar(L / 100); A.x += CX; A.y += CY; A.z += CZ;
    if (vara.mano < 1) { conElla(A); if (vara.mano <= 0) conElla(TIP); }
    A.lerp(enPalma, vara.mano);
    Y.copy(TIP).sub(A).normalize(); X.crossVectors(Y, YO).normalize(); Z.crossVectors(X, Y); // la palita mira hacia arriba
    palo.quaternion.setFromRotationMatrix(M4.makeBasis(X, Y, Z)).multiply(giroDelPalo.setFromAxisAngle(YO, vara.voltea));
    const e = (L / 100) * (VARA / 39);
    palo.scale.setScalar(e);
    palo.position.copy(TIP).addScaledVector(Y, -39 * e);
    trago.scale.setScalar(vara.llena > 0.02 ? vara.llena : 0);
  }
  const giroDelPalo = new T.Quaternion();
  /** Lo que trae cada quien crece y se guarda con él: lo lleva momentos.js en una marca vacía. */
  const marca = (q, que = 'su tazón') => cinne(q, que, 1, () => new T.Group());
  const arma = (dato, nav) => {
    P = puestos(de, nav); llega = -Infinity;
    desde = parseFloat(dato) || 0; D = desde ? (acaba(desde) - desde) * 3600 : SUELTA; l = turnos(D);
    if (!G) {
      G = new T.Group(); G.visible = false; // (854) la cena se arma antes de su hora: sin posar, el cucharón mide 39 metros y su caldo asomaba por la montaña
      loza = vajilla(G, QUIENES); palo = hecho(cucharon); G.add(palo);
      trago = hecho((m) => m.sin(() => { sopa(m, 5.4); })); trago.position.set(0, 39.6, 3.4); trago.rotation.x = PI / 2; palo.add(trago);
      laOlla = hecho(olla); laOlla.add(enSeco(vapor(0, OLLA.sopa + 0.05, 0, 6))); G.add(laOlla);
    }
    mira = () => [
      ...loza.revisa(), { que: 'la olla', p: laOlla.position, r: laOlla.visible ? OLLA.r : 0 },
      { que: 'el cucharón', p: palo.position, de: 'el cachorrito', mide: vara?.mano > 0.99 ? max(0, X.setFromMatrixPosition(loza.palma(de.peluche, 0).matrixWorld).sub(palo.position).cross(Y.set(0, 1, 0).applyQuaternion(palo.quaternion)).length() - 0.02) : 0 },
    ];
  };
  return {
    cocina(dato) {
      const nav = /diciembre/.test(dato);
      arma(dato, nav);
      const { estan } = GUION.pupusas(/visita/.test(dato) ? 'visita' : ''), vienen = ['forastera', 'sombrerero'].filter((q) => estan[q]); // (543) quienes esos días andan de visita, donde en las pupusas
      const carrito = () => pieza('su cocina', () => enSeco(cocina()), COCINA.carro[0], COCINA.piso, COCINA.carro[1]);
      pieza('su loza', () => G, 0, 0, 0); // no la saca momentos.js: se ve mientras alguien tenga su tazón
      /** Después de moverlos a todos. Cada tazón sale de casa con quien lo trae y con él se guarda: crece y se encoge con su marca, que la lleva momentos.js. */
      const cuida = (u, t) => {
        G.visible = true;
        for (const q of [...QUIENES, 'peluche']) de[q].obj.updateMatrixWorld(true);
        for (const q of QUIENES) { const m = marca(q); ponTazon(q, cuanto(u, t), m.visible && de[q].obj.visible ? tope(m.scale.y) : 0); }
        ponOlla(yo, carrito(), cuanto(u, t), t);
        ponVara(yo);
      };
      return {
        servicio: dato, dia: hoy().hoy,
        luz: [COCINA.carro[0] + 0.2, 3, COCINA.carro[1] - 0.2, 7],
        estan: {
          peluche: [CX, CZ, 0, chef, { y: CY, suya: true }], ...Object.fromEntries(QUIENES.map((q) => [q, [P[q].x, P[q].z, P[q].ry, comensal(q)]])),
          ...Object.fromEntries(Object.keys(COCINA.quedan).map((q) => [q, [...sitio('quedan', q, nav), ...estan[q].slice(3)]])), ...Object.fromEntries(vienen.map((q) => [q, estan[q]])), globero: [...(!nav && estan.sombrerero ? COCINA.conVisita : COCINA.globero), (t) => ({ mece: 0.6 * sin(t * 1.8) }), { suyo: true }], panadera: [...COCINA.panadera, (_u, s, t) => s.casa.hace(t, s), { suyo: true }],
        },
        aparta: COCINA.enDiciembre,
        saca: () => [carrito()],
        lleva: () => [...copas('cartero', ...vienen), ...QUIENES.map((q) => marca(q)), marca('peluche', 'su olla')],
        /** Cuándo llega él. Si fue tarde (su archivo no había bajado), lo que ya le tocaba a alguien se queda para la siguiente. */
        ve(u, viaje) {
          const v = viaje?.van.find((x) => x.s === yo && x.b);
          if (!v || v.T === llega) return;
          llega = v.T;
          const c = cuanto(v.T - viaje.ini, v.T) + 4.5;
          l = turnos(D).filter((x) => x.t > c);
        },
        remata: cuida, guarda: cuida,
      };
    },
  };
}
/** Para movimiento.mjs: dónde van los tazones, las cucharas, la olla y el cucharón. */
let mira = () => [];
export const revisa = () => mira();
export { CORREN as juegan };
