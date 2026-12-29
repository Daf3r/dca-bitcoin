// (601) La rockola del pueblo, junto a la librería, y los cuatro bailes. Qué suena y cuándo lo dice la app (`app/static/rockola.js`); aquí
// está el mueble, con su arco de luces y su disco, y lo que hace cada quien. El baile sigue los segundos de la canción, no el reloj del
// valle: si el valle va lento, los pasos siguen cayendo con la música.
import * as T from 'three';
import { CANCIONES, duraCancion } from '../../app/static/rockola.js';
import { halos } from './camino.js';
import { TOMA as V } from './gestos.js';
import { mate, NIEBLA, U } from './materiales.js';
import { PISO } from './pueblo.js';
import { ROCKOLA_SUYA as SUYA } from './rockola-suya.js';
import { mezcla, Modelo, paso } from './util.js';

const { sin, cos, PI, atan2, floor, max, min } = Math;
/** Dónde está y hacia dónde mira. A más de un metro de cualquiera, en todos los momentos de la plaza (tests/la_rockola.mjs). */
export const ROCKOLA = [-24.3, 98.3, -0.16];
/** Lo que suena: la canción y el segundo del reloj del valle en que empezó. */
const pista = { id: '', cero: 0, fin: 0 };

// ── El mueble ──
const { MADERA, OSCURA, ORO, CREMA, TEAL } = SUYA?.COLOR ?? { MADERA: '#9c4326', OSCURA: '#56291a', ORO: '#f2b53c', CREMA: '#fff1d8', TEAL: '#1c9c9c' }, [ALTO, CLARA] = SUYA?.alto ?? [2.2, '#b04f2c'], W = 1.7, RECTO = 1.72, ARCO = 0.92, D = 0.74, Z = D / 2 + 0.05;
/** El contorno: recto abajo y en arco arriba. `q`, cuánto se mete hacia dentro. */
const orilla = (q = 0, n = 26) => {
  const w = W / 2 - q, l = [[-w, 0.16 + q], [-w, 0.7], [-w, 1.25]];
  for (let i = 0; i <= n; i++) { const a = PI - (PI * i) / n; l.push([cos(a) * w, RECTO + sin(a) * (ARCO - q)]); }
  return [...l, [w, 1.25], [w, 0.7], [w, 0.16 + q]];
};
function mueble() {
  const m = new Modelo(), v = new Modelo(), s = new T.Shape(orilla().map(([x, y]) => new T.Vector2(x, y)));
  m.placa(s, D, (_x, y) => (y > ALTO ? CLARA : MADERA), { z: -D / 2, bisel: 0.05 });
  // El zócalo, con sus cuatro patitas, y la tapa de atrás con su rejilla.
  m.bloque(W + 0.2, 0.2, D + 0.24, OSCURA, { y: 0.18, r: 0.06 });
  for (const x of [-0.74, 0.74]) for (const z of [-0.34, 0.34]) m.cil(0.09, 0.07, 0.1, '#2c1712', { x, y: 0.05, z, n: 10 });
  m.bloque(1.3, 1.5, 0.04, OSCURA, { y: 1.12, z: -Z - 0.01, r: 0.02 });
  for (let i = 0; i < 6; i++) m.bloque(1.02, 0.06, 0.05, '#34170f', { y: 0.68 + i * 0.16, z: -Z - 0.025, r: 0.02 });
  // La bocina: tela dorada, barrotes en abanico y un sol en medio.
  m.bloque(1.12, 0.82, 0.05, SUYA?.bocina ?? '#c98a2c', { y: 0.72, z: Z, r: 0.02 }).bloque(1.26, 0.08, 0.1, ORO, { y: 1.15, z: Z, r: 0.03 }).bloque(1.26, 0.08, 0.1, ORO, { y: 0.3, z: Z, r: 0.03 });
  for (const l of [-1, 1]) m.bloque(0.08, 0.9, 0.1, ORO, { x: 0.6 * l, y: 0.72, z: Z, r: 0.03 });
  if (!SUYA) for (let i = -3; i <= 3; i++) m.en({ x: i * 0.045, y: 0.34, z: Z + 0.035, rz: -i * 0.19 }, () => m.bloque(0.05, 0.76 - 0.03 * i * i * 0.7, 0.05, OSCURA, { y: 0.36, r: 0.02 }));
  if (!SUYA) m.cil(0.17, 0.17, 0.09, ORO, { y: 0.42, z: Z + 0.04, rx: PI / 2, n: 24 }).cil(0.11, 0.11, 0.12, TEAL, { y: 0.42, z: Z + 0.04, rx: PI / 2, n: 20 });
  // Las teclas, en su repisa inclinada, y la ranura de la moneda.
  m.en({ y: 1.31, z: Z + 0.06, rx: 0.62 }, () => {
    m.bloque(1.3, 0.3, 0.12, CREMA, { r: 0.04 });
    for (let f = 0; f < 2; f++) for (let i = 0; i < 8; i++) m.bloque(0.1, 0.075, 0.06, f ? '#d9382f' : TEAL, { x: -0.455 + i * 0.13, y: 0.058 - f * 0.116, z: 0.07, r: 0.02 });
  });
  m.cil(0.055, 0.055, 0.05, ORO, { x: 0.74, y: 1.3, z: Z, rx: PI / 2, n: 16 }).bloque(0.014, 0.06, 0.03, '#34170f', { x: 0.74, y: 1.3, z: Z + 0.022, r: 0.004 });
  // El marco de la vitrina, el brazo del tocadiscos y la concha de arriba.
  m.tubo(Array.from({ length: 19 }, (_, i) => { const a = PI - (PI * i) / 18; return [cos(a) * 0.6, 1.62 + sin(a) * 0.72, Z + 0.02]; }), 0.045, ORO, { n: 8, tramos: 36 }).bloque(1.29, 0.09, 0.09, ORO, { y: 1.6, z: Z + 0.02, r: 0.03 });
  m.tubo([[0.44, 1.98, Z + 0.05], [0.36, 1.86, Z + 0.09], [0.17, 1.83, Z + 0.08]], 0.02, '#e9edf0', { n: 6, tramos: 8 }).cil(0.055, 0.055, 0.07, '#c3cad0', { x: 0.44, y: 1.99, z: Z + 0.03, rx: PI / 2, n: 14 }).bloque(0.08, 0.05, 0.04, OSCURA, { x: 0.15, y: 1.83, z: Z + 0.075, r: 0.01 });
  if (SUYA) SUYA.adorno(m, { W, D, Z });
  else for (let i = -2; i <= 2; i++) m.en({ y: 2.62, z: 0.2, rz: -i * 0.42 }, () => m.esfera(0.1, i % 2 ? ORO : '#ffd06a', { y: 0.16, sx: 0.8, sy: 1.6, sz: 0.55, n: 12 }));
  if (!SUYA) m.esfera(0.1, '#d9382f', { y: 2.66, z: 0.27, n: 12 });
  // Lo que alumbra: el arco grande, las dos columnas y la vitrina. En `hueso` va su lugar en la vuelta, de 0 a 1; −1, la vitrina.
  const arco = orilla(0.1), tinte = ['#25c4b4', '#ffc53a', '#ff7a2f', '#ff4f6d', '#ff7a2f', '#ffc53a', '#25c4b4'].map((c) => new T.Color(c)), tono = new T.Color();
  const N = 28;
  for (let i = 0; i < N; i++) {
    // Por trozos: cada uno sabe por dónde va en el arco y qué color le toca.
    const de = (k) => { const x = (k / N) * (arco.length - 1), j = min(arco.length - 2, floor(x)), f = x - j; return [mezcla(arco[j][0], arco[j + 1][0], f), mezcla(arco[j][1], arco[j + 1][1], f), Z + 0.03]; };
    const f = ((i + 0.5) / N) * (tinte.length - 1), j = floor(f);
    v.hueso = i / N;
    v.tubo([de(i), de(i + 0.5), de(i + 1)], 0.07, '#' + tono.copy(tinte[j]).lerp(tinte[j + 1], f - j).getHexString(), { n: 8, tramos: 3, tapas: i === 0 || i === N - 1 });
  }
  v.hueso = -1;
  v.pon(new T.CircleGeometry(0.6, 36, 0, PI), '#ffffff', { y: 1.62, z: Z + 0.012, sy: 1.2 });
  return [m, v];
}
const uSuena = { value: 0 }, uGolpe = { value: 0 }, uGira = { value: 0 };
const luces = () => new T.ShaderMaterial({
  uniforms: { ...U, uSuena, uGolpe, uGira },
  vertexShader: 'attribute vec3 color; attribute float hueso; varying vec3 vC, vMundo, vN; varying vec2 vQ; varying float vF; void main(){ vC = color; vF = hueso; vQ = position.xy - vec2(0., 1.98); vN = normalize(normalMatrix*normal); vec4 w = modelMatrix*vec4(position, 1.); vMundo = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 vC, vMundo, vN; varying vec2 vQ; varying float vF; uniform float uSuena, uGolpe, uGira; uniform vec3 uLuz; ${NIEBLA}
    void main(){ vec3 c; float noche = max(uFaroles, .0);
      if (vF < -.5) { // la vitrina: el disco gira sobre un fondo tibio
        float r = length(vQ), a = atan(vQ.y, vQ.x); c = mix(vec3(.40,.10,.12), vec3(1.,.55,.18), smoothstep(.5, -.4, vQ.y)*(.45 + .4*uSuena + .25*noche));
        float brilla = pow(abs(cos(a - .9)), 26.)*.30 + pow(abs(cos(a + .7)), 40.)*.14; vec3 disco = vec3(.035,.03,.045)*(1. + .7*sin(r*190.)) + brilla*smoothstep(.30, .16, abs(r - .22) + .12);
        vec2 g = mat2(cos(uGira), -sin(uGira), sin(uGira), cos(uGira))*vQ; vec3 sello = mix(vec3(.96,.51,.13), vec3(1.,.93,.80), step(0., g.x)*step(.045, abs(g.y))*step(.05, r));
        disco = mix(disco, sello, smoothstep(.135, .127, r)); disco = mix(disco, vec3(.9), smoothstep(.022, .016, r)); c = mix(c, disco, smoothstep(.332, .324, r));
      } else {
        float corre = pow(.5 + .5*cos(6.2832*(vF*2. - uGira*.45)), 2.), lado = .72 + .28*max(vN.z, 0.);
        c = vC*lado*(.86 + .34*noche); c = mix(c, vC*(.62 + .62*corre + .22*uGolpe) + vec3(.30,.26,.16)*corre, uSuena);
      }
      c = mix(c, c*mix(vec3(1.), uLuz, .3), 1. - max(noche, uSuena*.6)); gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

/** El mueble y lo que lo mueve. */
export function rockola() {
  const G = new T.Group(), [m, v] = mueble(), cuerpo = new T.Mesh(m.geometria(), mate()), luz = new T.Mesh(v.geometria(), luces()), halo = halos([[0, 1.9, 0.9, 3.2]], '#ffa24a', 0.5);
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  luz.userData.fina = true; // desde la orilla del lago (517) solo se le ve el resplandor
  G.add(cuerpo, luz, halo);
  G.position.set(ROCKOLA[0], PISO, ROCKOLA[1]);
  G.rotation.y = ROCKOLA[2];
  let vista = 0, seg = null;
  return {
    grupo: G,
    get id() { return pista.id; },
    /** Pone una canción; `segundos()` dice cuánto lleva sonando. Sin canción, calla. */
    toca(id, segundos, t) {
      pista.id = CANCIONES[id] ? id : '';
      seg = pista.id ? segundos ?? null : null;
      pista.cero = t - (seg?.() ?? 0);
      pista.fin = duraCancion(pista.id);
    },
    mueve(t, dt) {
      if (seg) pista.cero = t - seg();
      const suena = pista.id && t - pista.cero < pista.fin ? 1 : 0, b = suena ? golpe(t) : 0;
      vista += (suena - vista) * min(1, dt * 3);
      if (vista < 0.002) vista = 0;
      uSuena.value = vista;
      uGolpe.value = suena * (1 - (b - floor(b))) ** 2;
      uGira.value += dt * 3.5 * vista;
      halo.visible = U.uFaroles.value > 0.01;
    },
  };
}

// ── Los bailes ──
/** En qué golpe de la canción va el segundo `t` del valle. */
const golpe = (t) => ((t - pista.cero) * (CANCIONES[pista.id]?.bpm ?? 100)) / 60;
/** Las posturas del baile, como las de `TOMA`: el antebrazo que sube y el que baja, la mano que gira en alto, la falda y los pistones del tren. */
const B = {
  arriba: { en: [31, 50, 22], dedos: [-0.15, 0.55, 0.8], palma: [-0.9, 0, 0.1], polo: [44, 32, 0] },
  abajo: { en: [33, 36, 19], dedos: [0.05, -0.1, 1], palma: [-0.95, 0, 0], polo: [42, 24, -6] },
  alto: { en: [47, 74, 4], dedos: [0.05, 0.95, 0.2], palma: [-0.5, 0, 0.85], polo: [54, 46, -8] },
  altoB: { en: [42, 79, 7], dedos: [-0.35, 0.9, 0.2], palma: [-0.4, 0.1, 0.9], polo: [54, 48, -8] },
  atras: { en: [33, 34, 4], dedos: [0.05, 0, 1], palma: [-1, 0, 0], polo: [42, 34, -26] },
  delante: { en: [30, 40, 27], dedos: [-0.05, 0.05, 1], palma: [-1, 0, 0], polo: [42, 28, -6] },
};
const palmas = (b, f = 0) => { const k = 0.5 + 0.5 * cos(2 * PI * (b + f)); return [[V.junta, V.abre, 0.46 * (1 - k)], [V.junta, V.abre, 0.46 * (1 - k)]]; };
const menea = (b) => sin(PI * b);
/** Lo que lleva andado en el golpe `b` lo que arranca despacio en el `b0` y coge su paso `d` golpes después: da tiempo a que lleguen todos. */
const arranca = (b, b0, d) => { const x = max(0, b - b0); return x < d ? (x * x) / (2 * d) : x - d / 2; };
const corto = (r) => r - 2 * PI * Math.round(r / (2 * PI));

/**
 * El guion de la plaza mientras suena. `dato` es la canción. Cada baile dice dónde está cada quien en el golpe `b` y qué hace; al acabar, se
 * sueltan, miran al frente y aplauden.
 */
export function bailes() {
  const musico = [-21.3, 100.9, -0.34, (_u, _s, t) => ({ toca: t - pista.cero < pista.fin ? 1 : 0, propio: true, mece: 0.9 * menea(golpe(t)) })];
  /** Pone a alguien en su paso. `paso_(b)` devuelve { x, z, ry, ...lo que hace }. */
  const lleva = (paso_, frente = 0) => (_u, s, t) => {
    const u = t - pista.cero, bpm = CANCIONES[pista.id]?.bpm ?? 100, B1 = (pista.fin * bpm) / 60, b = (u * bpm) / 60, k = paso(-0.2, 1.5, u - pista.fin), { x, z, ry, ...h } = paso_(min(b, B1));
    s.obj.position.set(x, PISO, z);
    s.obj.rotation.y = ry + corto(frente - ry) * k;
    if (!k) return { propio: true, ...h };
    const p = palmas(b * 1.5, frente);
    return { propio: true, ...h, anda: (h.anda ?? 0) * (1 - k) + 0.5 * sin(PI * k), mece: (h.mece ?? 0) * (1 - k), brinca: 0, manos: [0, 1].map((i) => ({ capas: [...capa(h.manos?.[i], 1 - k), ...capa(p[i], k)] })) };
  };
  const capa = (m, k) => { if (!m || k <= 0) return []; if (m.capas) return m.capas.map(([p, q]) => [p, q * k]); return [[m, k]]; };

  // La cumbia: frente a frente, un paso a cada lado, y cada dieciséis golpes cambian de sitio dando media vuelta juntos. Acaban lado a lado.
  const cumbia = (cx, cz, lado, r, dama, f = 0) => lleva((b) => {
    const c = min(b, 95.9), n = floor(c / 16), u = n ? c % 16 : 15, g = PI * (n + paso(0, 7, u) - 1), vals = paso(0, 1.6, u) * (1 - paso(5.6, 7.4, u)), a = g + (lado > 0 ? 0 : PI), dx = cos(a) * r, dz = sin(a) * r * 0.86, de = 0.3 * sin((PI * b) / 2) * (1 - vals);
    const x = cx + dx, z = cz + dz + de, cara = atan2(-dx, -dz - 0.0001), abre = 0.72 * (1 - 0.6 * vals) * (2 * paso(-0.8, 0.8, -dx / r) - 1);
    const sube = 0.5 + 0.5 * menea(b + f), gira = 0.5 + 0.5 * sin(PI * b * 0.5);
    return {
      x, z, ry: corto(cara - abre), anda: 0.34 + 0.1 * vals, zanco: b / 2 + (lado > 0 ? 0.5 : 0), mece: 1.5 * menea(b),
      // Ella levanta la mano del lado de atrás, para no taparse la cara; al cambiar de sitio, cambia de mano.
      manos: dama ? [0, 1].map((i) => { const q = paso(-0.45, 0.45, (i ? dx : -dx) / r); return { capas: [[[B.abajo, B.arriba, 0.35 * sube], 1 - q], [[B.alto, B.altoB, gira], q]] }; }) : [[B.arriba, B.abajo, sube], [B.abajo, B.arriba, sube]],
    };
  }, -0.1 * lado);

  // El vals: agarrados, una vuelta cada seis compases, y toda la pareja da la vuelta a su trozo de plaza. Empiezan y acaban lado a lado.
  const vals = (cx, cz, lado, r, f = 0) => lleva((b) => {
    const w = arranca(b, 14, 8), k = w && paso(14, 26, b), a = PI / 2 + ((2 * PI) / 18) * (w + 0.2 * k * sin((2 * PI * b) / 3)) + f * (paso(18, 40, b) - paso(112, 142, b)), v = (w / 36) * 2 * PI + 1.6 * f, x = cx + 0.8 * cos(v), z = cz + 0.5 * sin(v);
    return { x: x + sin(a) * r * lado, z: z + cos(a) * r * lado, ry: corto(a + (lado > 0 ? PI : 0)), anda: 0.12 + 0.28 * k, zanco: b / 3 + (lado > 0 ? 0.5 : 0), mece: 1.1 * sin((2 * PI * b) / 6), ladea: 0.05 * lado, manos: [V.pareja, V.pareja] };
  }, -0.1 * lado);

  // El tren: en fila, los brazos como las bielas. El primero jala el pito cada dieciséis golpes. Arranca y para en el mismo sitio, delante, tras dos
  // vueltas. La vía es ancha y ladeada para que, desde `miraRockola`, los pequeños no queden detrás de los grandes al dar la vuelta ni la fila delante de la abuela.
  const VIA = new T.CatmullRomCurve3([[-25.4, 103.4], [-25, 105], [-25.7, 106.8], [-27.6, 108.4], [-30.2, 109.4], [-33.3, 109.8], [-35.9, 109.3], [-37.5, 108], [-37.8, 106.3], [-36.7, 104.5], [-34.5, 102.9], [-31.4, 101.7], [-28.7, 101.5], [-26.6, 102.1]].map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'), LV = VIA.getLength(), VA = (LV * 2) / arranca(96, 10, 10), SALE = 15.8;
  const tren = (i, detras) => lleva((b) => {
    const an = arranca(b, 10, 10) * VA, d = (an + LV + SALE - detras) % LV, p = VIA.getPointAt(d / LV), q = VIA.getTangentAt(d / LV), w = (an / VA) * PI, u = b % 16, pito = i ? 0 : paso(11.2, 12, u) * (1 - paso(15, 15.8, u));
    const bielas = [0, 1].map((l) => [B.atras, B.delante, 0.5 + 0.5 * sin(w + (l ? PI : 0))]);
    // Jala el pito con la mano del lado de atrás, para que se le vea la cara.
    const alza = (l) => pito * paso(-0.35, 0.35, l ? q.x : -q.x);
    return { x: p.x, z: p.z, ry: atan2(q.x, q.z), anda: 0.1 + 0.75 * paso(10, 16, b), zanco: w / (2 * PI) + i * 0.5, mece: 0.5 * sin(b * PI), manos: pito ? bielas.map((m, l) => ({ capas: [[m, 1 - alza(l)], [[B.alto, B.altoB, 0.5 + 0.5 * sin(b * PI)], alza(l)]] })) : bielas };
  }, 0.1);

  // La ronda: los dos pequeños giran de la mano y cambian de sentido; alrededor palmean, y brincan por turnos.
  const giran = (cx, cz, lado, r) => lleva((b) => {
    const n = floor(b / 16), u = b % 16, hacia = n % 2 ? -1 : 1, a = hacia * (0.62 * (u - 1.2 * sin((2 * PI * u) / 16) * 0.9)) + (n % 2 ? 0.62 * 16 : 0) + PI / 2;
    return { x: cx + sin(a) * r * lado, z: cz + cos(a) * r * lado, ry: corto(a + (lado > 0 ? PI : 0)), anda: 0.7 * (0.3 + 0.7 * sin((PI * u) / 16)), zanco: b / 2, mece: 0.6 * menea(b), manos: [V.pareja, V.pareja] };
  }, -0.12 * lado);
  const palmea = (x, z, ry, f, salta = true) => lleva((b) => {
    const u = (b + f * 8) % 32, br = salta && u > 24 && u < 28 ? (u - 24) % 1 : 0;
    return { x, z, ry, mece: 0.9 * menea(b + f), manos: palmas(b, 0), brinca: br, anda: br ? 0 : 0.22, zanco: b / 2 };
  }, ry);

  /** @type {Record<string, () => Record<string, any>>} */
  const REPARTO = {
    cumbia: () => ({
      maestra: cumbia(-36.7, 104.6, -1, 1.62, true), cartero: cumbia(-36.7, 104.6, 1, 1.62, false), panadera: cumbia(-29.6, 104.6, 1, 1.62, true, 0.5), globero: cumbia(-29.6, 104.6, -1, 1.62, false, 0.5),
      osezna: cumbia(-33.1, 108.3, 1, 1.2, true, 1), osezno: cumbia(-33.1, 108.3, -1, 1.2, false, 1), abuela: palmea(-41.6, 100.9, 0.45, 1, false),
    }),
    vals: () => ({
      maestra: vals(-36.6, 104.4, -1, 1.26), cartero: vals(-36.6, 104.4, 1, 1.26), panadera: vals(-29.6, 104.6, 1, 1.26, 1.1), globero: vals(-29.6, 104.6, -1, 1.26, 1.1),
      osezna: vals(-33.1, 108.4, 1, 0.92, -1.2), osezno: vals(-33.1, 108.4, -1, 0.92, -1.2), abuela: palmea(-41.6, 100.9, 0.45, 1, false),
    }),
    tren: () => ({ osezno: tren(0, 0), osezna: tren(1, 2.1), maestra: tren(2, 4.6), cartero: tren(3, 7.3), panadera: tren(4, 10), globero: tren(5, 12.7), abuela: palmea(-41.6, 100.9, 0.5, 1, false) }),
    ronda: () => ({
      osezna: giran(-32.4, 107.2, 1, 0.92), osezno: giran(-32.4, 107.2, -1, 0.92), abuela: palmea(-39.6, 104.4, 0.85, 1, false), maestra: palmea(-37.1, 102.3, 0.5, 0), cartero: palmea(-34.0, 101.5, 0.12, 1), panadera: palmea(-30.7, 101.6, -0.15, 2),
      globero: palmea(-27.7, 103.4, -0.5, 3),
    }),
  };
  return (id = '') => ({
    luz: [-31.4, 4.4, 104, 13],
    estan: { ...Object.fromEntries(Object.entries((REPARTO[id] ?? REPARTO.cumbia)()).map(([q, f]) => [q, [0, 0, 0, f]])), musico },
  });
}
/** El lugar de la cámara mientras se baila: caben los bailarines, el músico y la rockola. El tren se mira más desde arriba, para ver la fila entera. */
const MIRA = { p: [-31.6, 9.4, 130], o: [-31.6, 3.2, 100.8], fov: 32 }, MIRA_ALTA = { p: [-31.6, 9.8, 134.8], o: MIRA.o, fov: 32 }, MIRA_TREN = { p: [-31.6, 15.4, 128], o: [-31.6, 2.6, 102.6], fov: 32 }, MIRA_TREN_ALTA = { p: [-31.6, 17.6, 131.6], o: MIRA_TREN.o, fov: 32 };
export const miraRockola = (id, de_pie = false) => (id === 'tren' ? (de_pie ? MIRA_TREN_ALTA : MIRA_TREN) : de_pie ? MIRA_ALTA : MIRA);
