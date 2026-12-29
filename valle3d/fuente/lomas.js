// (873) El fondo del valle: tres sierras, una detrás de otra, y la masa de bosque de la otra orilla. Cada sierra tiene su cresta, sus cuchillas que bajan
// partiéndose, el monte metido en las quebradas y los potreros en lo asoleado; entre una y otra se queda la bruma. De noche, la luna le saca filo a las crestas.
import * as T from 'three';
import { F, OJO, rayo } from './encuadre.js';
import { EPOCA } from './epoca.js';
import { LEJOS } from './geometria.js';
import { mate, RUIDO, U } from './materiales.js';
import { fbm, mezcla, paso, ruido, semilla, tabla } from './util.js';

/** Una cuchilla: 1 en el filo y 0 en el fondo de la quebrada. */
const cuchilla = (x, y) => 1 - Math.abs(2 * ruido(x, y) - 1);
const PX0 = -900, PX1 = 2820;

/** Una sierra. `cresta`: su altura en el lienzo; `d` y `fondo`: de dónde a dónde llega; `abre`: cuántas cuchillas; `alza`: qué tanto salen. */
function sierra(junta, { cresta, d, fondo, salto, filas, abre, alza, s, plano }) {
  const { pos, dato, ix } = junta, cols = Math.round((PX1 - PX0) / salto), base = pos.length / 3;
  for (let j = 0; j <= filas; j++) {
    const u = j / filas, baja = 1 - u, dd = d - fondo * baja;
    for (let i = 0; i <= cols; i++) {
      const px = PX0 + i * salto, H = rayo(px, cresta(px), d).y;
      // Las cuchillas bajan ladeadas y se parten en dos, y otra vez en dos, por el camino.
      const q = px * abre + (ruido(px * abre * 0.45 + s, u * 1.7) - 0.5) * 1.3 + baja * (ruido(px * abre * 0.21, s) - 0.5) * 3.2, parte = paso(0.02, 0.5, baja);
      const e = (cuchilla(q, s + u * 0.4) ** 1.25 * mezcla(1.05, 0.56, parte) + cuchilla(q * 2.3 + 4 + baja * 0.5, s + u * 0.9) * (0.12 + 0.36 * parte) + cuchilla(q * 5.1 + 9, s + u * 2.1) * 0.24 * parte) / 1.16;
      const manda = paso(0, 0.2, baja) * (0.45 + 0.55 * paso(1, 0.3, baja)), hombro = (fbm(px * abre * 0.6 + 9, u * 2.2 + s, 2) - 0.5) * 4 * u * baja;
      const y = mezcla(-3, H, u ** 1.28) + ((e - 0.52) * alza * manda + hombro * alza * 0.6) * (H + 3);
      pos.push(((px - 960) / F) * d + (ruido(i * 0.7, j + s) - 0.5) * salto * 0.35, y, OJO.z - dd + (e - 0.5) * fondo * 0.34 * manda);
      dato.push(u, e, plano);
      if (i < cols && j < filas) { const k = base + j * (cols + 1) + i; ix.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
    }
  }
}
/** La orilla con bosque: alta a los lados y casi al ras del agua junto a la montaña. */
export const lado = (px) => mezcla(438, 482, paso(150, 760, px)) - 52 * paso(1400, 1560, px) + 14 * paso(1650, 1960, px) - 10 * paso(2100, 2400, px) - (fbm(px * 0.011 + 2, 6, 3) - 0.5) * 22 - 8 * paso(-100, -500, px);

const TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), smoothstep(0., .15, uNoche));';
/** Lo de atrás se ve limpio en la cresta y se pierde al pie: menos bruma pareja, y la suya en lo bajo. */
const aire = (k) => ({ get value() { const capa = Math.min(1, U.uNeblina.value + U.uMar.value); return U.uNieblaD.value * (k + (1 - k) * capa); } });

const PIEL = {
  seco: true, liso: true,
  cabezaV: 'attribute vec3 loma; varying vec3 vLoma;',
  vertice: 'vLoma = loma;',
  cabeza: `${RUIDO}\n${EPOCA}\nuniform vec3 uLuzDe; varying vec3 vLoma;`,
  color: /* glsl */ `
    float u = vLoma.x, e = vLoma.y, cerca = vLoma.z; vec2 p = vec2(vMundo.x, vMundo.y*2.1 + vMundo.z*.30)*mix(.036, .070, cerca);
    float m = fbm(p*.62 + cerca*9.), me = ruido(p*2.3 + 3.), gr = ruido(p*vec2(4.6, 5.4)), gl = ruido(p*vec2(4.6, 5.4) + vec2(uLuzDe.x, .8)*.45);
    // El monte llena las quebradas y corona la cresta; los potreros se quedan en lo que sale al sol.
    float bos = smoothstep(.41, .47, m + (.50 - e)*.50 + (me - .5)*.24 + .14*smoothstep(.86, 1., u) - .03*cerca + (gr - .5)*.12);
    vec3 potrero = mix(vec3(.205,.345,.135), vec3(.40,.47,.19), smoothstep(.36, .70, me + (e - .5)*.4));
    if (uSeca > .004) potrero = secado(potrero, clamp(me, 0., 1.), .72);
    potrero *= .93 + .16*gr;
    vec3 monte = mix(vec3(.040,.135,.098), vec3(.120,.290,.150), clamp(.18 + .5*gr + (gr - gl)*1.7 + (e - .5)*.5, 0., 1.));
    vec3 c = mix(potrero, monte, bos);
    c *= mix(.58, 1.20, smoothstep(.12, .80, e)); // la quebrada, a la sombra
    diffuseColor.rgb = mix(c, mix(vec3(.085,.205,.240), vec3(.235,.375,.345), smoothstep(.2, .9, e)), .30*(1. - cerca)*(1. - .35*uSeca));
    ${TINTE}`,
  brillo: /* glsl */ `
    // La luz roza las crestas: de día apenas, y de noche es lo que las separa.
    float roza = max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(uLuzDe)), 0.), alto = smoothstep(.72, 1., vLoma.x);
    outgoingLight += mix(uNieblaSol*.05, vec3(.40,.49,.84)*.42, uNoche*uNoche)*alto*alto*smoothstep(.30, .85, roza)*(.45 + .55*vLoma.y);
    outgoingLight = mix(outgoingLight, uNiebla, smoothstep(mix(.88, .66, vLoma.z), .08, vLoma.x)*mix(.74, .40, vLoma.z)*mix(1., .70, uNoche));`,
};

/** Un pino de lejos: tres pisos quebrados. Claro en las puntas y hondo por dentro. */
function pinoLejano() {
  const pos = [], col = [], n = 6;
  for (const [y, r, h] of [[0.25, 1, 1.7], [1.25, 0.74, 1.5], [2.2, 0.46, 1.35]])
    for (let i = 0; i < n; i++) {
      const a = [i, i + 1].map((k) => { const t = ((k + y) / n) * Math.PI * 2, q = r * (k % 2 ? 1.12 : 0.84); return [Math.cos(t) * q, y - (k % 2 ? 0.14 : 0), Math.sin(t) * q]; });
      pos.push(...a[1], ...a[0], 0, y + h, 0);
      col.push(0.62 + y * 0.14, 0.62 + y * 0.14, 0.62 + y * 0.14, 0.62 + y * 0.14, 0.62 + y * 0.14, 0.62 + y * 0.14, 1.15, 1.15, 1.15);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
/** Un árbol de copa redonda, de lejos: tres bultos. */
function copaLejana() {
  const pos = [], col = [], c = new T.Vector3();
  for (const [x, y, z, r] of [[0, 1.5, 0, 1], [0.72, 1.1, 0.25, 0.66], [-0.66, 1.0, 0.3, 0.7]]) {
    const g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      if (i % 3 === 0 && (p.getY(i) + p.getY(i + 1) + p.getY(i + 2) < -0.9 || (z > 0 && p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2) < -1.2))) { i += 2; continue; } // la panza y lo que tapa la copa grande no se ven
      c.fromBufferAttribute(p, i); pos.push(x + c.x * r, y + c.y * r * 0.92, z + c.z * r); const k = 0.66 + 0.42 * paso(-0.8, 0.9, c.y); col.push(k, k, k); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** La masa de bosque: cerrada atrás, con orilla de matas y árboles sueltos adelante, claros a propósito y unos pocos que sobresalen. */
function bosqueLejano(crestas) {
  const az = semilla(873), P = [], C = [];
  const deja = (px, dentro, d, y, s, sube, copa) => (copa ? C : P).push([((px - 960) / F) * d, y, OJO.z - d, s, sube, az(), dentro]);
  for (let i = 0; i < 2600; i++) {
    const izq = az() < 0.5, px = izq ? mezcla(-760, 740, az()) : mezcla(1490, 2700, az()), u = az() ** 0.62;
    // Cerrado donde el ruido manda; ralo o nada en los claros.
    const n = fbm(px * 0.017 + 3, u * 2.3 + 1, 3), cierra = paso(0.36, 0.56, n + u * 0.16);
    if (az() > cierra) continue;
    const H = rayo(px, lado(px), 690).y, y = mezcla(-3, H, (0.2 + 0.8 * u) ** 1.35), d = 690 - 62 * (1 - (0.2 + 0.8 * u));
    if (y < 0.2) continue;
    const grande = az() ** 5, copa = az() < mezcla(0.42, 0.1, u);
    deja(px, cierra, d, y - 0.5, (copa ? 1.5 : 1.25) + az() * 0.9 + grande * 1.7, 0.9 + az() * 0.35 + grande * 0.45, copa);
  }
  // Los que asoman en la cresta de la loma de atrás.
  for (const [cresta, d, cuantos] of crestas) for (let i = 0; i < cuantos; i++) {
    const px = mezcla(-800, 2760, az());
    if (fbm(px * 0.014 + 7, 2, 2) < 0.47) continue;
    deja(px, 0.6, d - 3 - az() * 9, rayo(px, cresta(px), d).y - 1.6, 1.3 + az() * 1.1, 0.8 + az() * 0.35, az() < 0.4);
  }
  const de = (geo, lista, tonos) => {
    const im = new T.InstancedMesh(geo, mate({ vertexColors: true, uniforms: { uNieblaD: aire(0.62) } }, { liso: true, seco: true, color: TINTE, cabeza: 'uniform vec3 uLuzDe;', brillo: 'float filo = max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(uLuzDe)), 0.); outgoingLight += mix(uNieblaSol, vec3(.40,.49,.84), uNoche)*.26*uNoche*filo*filo;' }), lista.length), M = new T.Matrix4(), q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), c = new T.Color();
    lista.forEach(([x, y, z, s, sube, a, dentro], i) => {
      im.setMatrixAt(i, M.compose(V.set(x, y, z), q.setFromAxisAngle(Y, a * 6.28), S.set(s, s * sube, s)));
      im.setColorAt(i, c.set(tonos[Math.floor(a * 97) % tonos.length]).multiplyScalar(mezcla(1.12, 0.74, dentro) * (0.86 + a * 0.28)));
    });
    im.frustumCulled = false;
    return im;
  };
  const copas = de(copaLejana(), C, ['#4f8f4e', '#3f8250', '#6a9f4d', '#38784c']); copas.layers.set(1); // en el agua bastan los pinos
  return [de(pinoLejano(), P, ['#2f7257', '#2a6a55', '#3a8058', '#245c4e']), copas];
}

/** Las tres sierras y el bosque de la otra orilla. */
export function lomas() {
  const junta = { pos: [], dato: [], ix: [] }, volcan = tabla(LEJOS.filter((_, i) => i % 2 === 0));
  const quiebra = (px, s, a) => (cuchilla(px * 0.021 + s, s) * 0.6 + cuchilla(px * 0.055 + s, 3) * 0.4 - 0.5) * a; // la cresta tiene dientes, no es una curva
  const alta = (px) => (px < -20 ? mezcla(294, 330, paso(-20, -260, px)) + (fbm(px * 0.012, 2) - 0.5) * 40 * paso(-20, -200, px) : px > 1950 ? 334 - 46 * paso(1950, 2250, px) * paso(2600, 2350, px) + (fbm(px * 0.012, 5) - 0.5) * 24 : volcan(px)) - quiebra(px, 2, 7);
  const media = (px) => 366 - (fbm(px * 0.0052 + 3, 3, 3) - 0.5) * 92 - quiebra(px, 5, 9), baja = (px) => 402 - (fbm(px * 0.0068 + 11, 11, 3) - 0.5) * 66 - quiebra(px, 8, 5);
  sierra(junta, { cresta: alta, d: 1250, fondo: 270, salto: 9, filas: 16, abre: 0.0135, alza: 0.46, s: 1.3, plano: 0 });
  sierra(junta, { cresta: media, d: 1000, fondo: 140, salto: 10, filas: 11, abre: 0.0155, alza: 0.52, s: 4.1, plano: 0.5 });
  sierra(junta, { cresta: baja, d: 830, fondo: 116, salto: 10, filas: 10, abre: 0.018, alza: 0.44, s: 7.7, plano: 1 });
  sierra(junta, { cresta: lado, d: 690, fondo: 62, salto: 14, filas: 6, abre: 0.02, alza: 0.16, s: 9.2, plano: 1 });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(junta.pos, 3));
  g.setAttribute('loma', new T.Float32BufferAttribute(junta.dato, 3));
  g.setIndex(junta.ix);
  g.computeVertexNormals();
  return [new T.Mesh(g, mate({ vertexColors: false, uniforms: { uNieblaD: aire(0.66) } }, PIEL)), ...bosqueLejano([[baja, 830, 260]])];
}
