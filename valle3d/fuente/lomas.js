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
  cabeza: /* glsl */ `${RUIDO}\n${EPOCA}\nuniform vec3 uLuzDe; varying vec3 vLoma;
    float lomo(vec2 p) { return 1. - abs(2.*ruido(p) - 1.); }
    // La celda más cercana: dónde está su centro (xy), su azar (z) y a cuánto queda (w).
    vec4 copas(vec2 p) { vec2 i = floor(p); vec3 m = vec3(0.); float d = 9.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = i + vec2(x,y), r = azar2(g), c = g + .5 + (r - .5)*.8; float k = distance(c, p); if (k < d) { d = k; m = vec3(c, r.x); } } return vec4(m, min(d*1.35, 1.)); }`,
  color: /* glsl */ `
    float u = vLoma.x, e = vLoma.y, cerca = vLoma.z, lz = uLuzDe.x < 0. ? -1. : 1.; vec2 w = vec2(vMundo.x, vMundo.y - ${OJO.y.toFixed(1)})*1000./(${OJO.z.toFixed(1)} - vMundo.z); /* vistas desde el valle: con la cuesta, las copas se estiraban como escamas */
    float paso1 = max(fwidth(w.x), fwidth(w.y));
    // Los lomos chicos, que bajan partiéndose: a un lado del filo les da el sol y al otro no. Los grandes los da la forma.
    float q = vMundo.x*mix(.034, .052, cerca) + (ruido(vec2(vMundo.x*.013, u*2.6 + cerca*5.)) - .5)*2.4 + (1. - u)*(ruido(vec2(vMundo.x*.006, 4.)) - .5)*5.;
    float s0 = lomo(vec2(q, u*1.3 + cerca*3.)), s1 = lomo(vec2(q + .10*lz, u*1.3 + cerca*3.)), t0 = lomo(vec2(q*2.7 + 5., u*3.1)), t1 = lomo(vec2(q*2.7 + 5. + .16*lz, u*3.1));
    float cara = clamp(.5 + (s0 - s1)*2.0 + (t0 - t1)*.62, 0., 1.), hondo = smoothstep(.34, .02, s0*.72 + t0*.28 + (e - .5)*.35);
    // Las copas del monte, una por una: cada árbol decide si está o no por dónde nace, y por eso la orilla del bosque no es una mancha.
    float tam = mix(2.9, 3.9, cerca), claro = smoothstep(.9, 2.2, tam/paso1), sitio = hondo*.38 + (.50 - e)*.42 + .16*smoothstep(.88, 1., u), bos = 0., som = 0.; /* claro: de lejos la copa mide dos puntos y ahí solo queda el tono, para que no titile */
    vec3 monte = vec3(0.);
    // Solo se busca copa donde puede haberla: es lo caro.
    if (ruido(w*vec2(.020, .036) + cerca*9.)*.66 + ruido(w*vec2(.065, .10) + 3.)*.26 + sitio > .30) {
      vec4 k1 = copas(w/tam); vec2 na = k1.xy*tam; float azar = k1.z, hay = ruido(na*vec2(.020, .036) + cerca*9.)*.66 + ruido(na*vec2(.065, .10) + 3.)*.26 + sitio + (azar - .5)*.20;
      bos = step(.50, hay)*smoothstep(.96, .80, k1.w*mix(1.22, .70, smoothstep(.50, .62, hay)));
      float copa = 1. - k1.w, sol = clamp(.5 + dot((w/tam - k1.xy), vec2(lz*.62, .72)), 0., 1.);
      monte = mix(vec3(.010,.062,.056), vec3(.190,.370,.110), clamp(mix(.38, sol*copa*1.7 - .12, claro) + (azar - .5)*.30, 0., 1.));
      som = step(.50, hay)*(1. - bos)*claro; // la sombra que echa cada árbol sobre el pasto
    }
    // El potrero: zacate peinado cuesta abajo, veredas de ganado que lo cruzan, y cada pedazo con su verde.
    vec3 potrero = vec3(0.);
    if (bos < .99) {
      vec2 wt = w + (vec2(ruido(w*.11 + 2.), ruido(w*.11 + 31.)) - .5)*9.; wt = vec2(wt.x*.88 + wt.y*.47, wt.y*.88 - wt.x*.47); // torcido: derecho, el ruido se veía como tela a cuadros
      float g1 = ruido(wt*vec2(.42, .27)), g2 = ruido(wt*.20 + 9.), ter = sin((w.y + g2*9.)*1.6)*.5 + .5, pz = ruido(wt*vec2(.030, .055) + 17.);
      potrero = mix(vec3(.225,.375,.120), vec3(.445,.500,.180), clamp(-.15 + 1.3*pz + (g2 - .5)*.55, 0., 1.));
      if (uSeca > .004) potrero = secado(potrero, clamp(g2, 0., 1.), .72);
      potrero *= (.90 + .16*g1*claro + .07*smoothstep(.55, .95, ter)*claro)*(1. - .52*som);
    }
    vec3 c = mix(potrero*mix(.54, 1.24, cara), monte*mix(.60, 1.22, cara), bos);
    c *= mix(.62, 1.10, smoothstep(.10, .62, e))*(1. - .26*hondo);
    diffuseColor.rgb = mix(c, mix(vec3(.075,.200,.250), vec3(.245,.385,.350), cara*.6 + e*.4), .20*(1. - cerca)*(1. - .35*uSeca));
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
    const im = new T.InstancedMesh(geo, mate({ vertexColors: true, uniforms: { uNieblaD: aire(0.62) } }, { liso: true, seco: true, color: TINTE, cabeza: 'uniform vec3 uLuzDe;', brillo: 'float filo = max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(uLuzDe)), 0.); outgoingLight += mix(uNieblaSol, vec3(.40,.49,.84), uNoche)*.14*uNoche*filo*filo;' }), lista.length), M = new T.Matrix4(), q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0), c = new T.Color();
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
  // De adelante hacia atrás: lo que tapa la de adelante ya no se calcula.
  sierra(junta, { cresta: lado, d: 690, fondo: 62, salto: 14, filas: 6, abre: 0.02, alza: 0.16, s: 9.2, plano: 1 });
  sierra(junta, { cresta: baja, d: 830, fondo: 116, salto: 10, filas: 10, abre: 0.018, alza: 0.44, s: 7.7, plano: 1 });
  sierra(junta, { cresta: media, d: 1000, fondo: 140, salto: 10, filas: 11, abre: 0.0155, alza: 0.52, s: 4.1, plano: 0.5 });
  sierra(junta, { cresta: alta, d: 1250, fondo: 270, salto: 9, filas: 16, abre: 0.0135, alza: 0.46, s: 1.3, plano: 0 });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(junta.pos, 3));
  g.setAttribute('loma', new T.Float32BufferAttribute(junta.dato, 3));
  g.setIndex(junta.ix);
  g.computeVertexNormals();
  return [new T.Mesh(g, mate({ vertexColors: false, uniforms: { uNieblaD: aire(0.52) } }, PIEL)), ...bosqueLejano([[baja, 830, 260]])];
}
