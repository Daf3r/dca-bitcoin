// (830) Lo lejano de la montaña tortuga: mar abierto hasta el horizonte. Donde el valle tiene volcanes, cerros y pinos, aquí hay bancos de arena con cocoteros, peñas y otra tortuga
// que se aleja despacio, con su propio arrecife encima. Toma el lugar de ../lejania.js. Nada de esto sube hasta el saldo: lo más alto, la montaña de antes, queda por debajo de su renglón.
import * as T from 'three';
import { UA } from './agua.js';
import { brillo, halos } from './camino.js';
import { confines } from './confines.js';
import { F, OJO } from './encuadre.js';
import { lejosDelLago } from './lejos-del-lago.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { cocotero } from './marea.js';
import { manta } from './piezas-mar.js';
import { AGUA } from './terreno.js';
import { mezcla, Modelo, paso, ruido, semilla } from './util.js';

const { abs, cos, max, PI, sin } = Math, ARO = PI * 2;
/** Un punto a flor de agua: `px`, dónde cae en el lienzo de la portada; `d`, a cuántos metros. */
const flota = (px, d) => [((px - 960) / F) * d, OJO.z - d];

export function lejania() {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), ha = [];
  bancos(m, BANCOS.map(([px, d, w, n]) => [...flota(px, d), w, n])); penas(m); viajera(m, v, ha);
  const malla = new T.Mesh(m.geometria(0), mate({ side: T.DoubleSide }, { cabezaV: 'attribute float hueso;', vertice: 'if (hueso > .5) transformed.y += .55*sin(uTiempo*.42) + .25*sin(uTiempo*.27 + 2.);' })); // la que nada sube y baja con el mar
  malla.name = 'Los bancos de arena y la otra tortuga'; G.userData.espejea = malla.userData.espejea = true; // (840) las islas y ella se miran en el mar
  const antes = confines(); for (const g of antes) g.children[0].userData.espejea = g.userData.espejea = true;
  G.add(marAbierto(), malla, new T.Mesh(v.geometria(0), brillo({ vertexColors: true, noche: '#ffb648' })), halos(ha, '#ffb85c', 0.5), ...antes, lejosDelLago());
  return G;
}

/** El mar que falta: el espejo del agua se acaba a kilómetro y medio, y de ahí al horizonte sigue este, en redondo: se mire hacia donde se mire. Más azul hacia la raya, con sus rayitas y el camino de luz bajo el sol o la luna. */
function marAbierto() {
  const g = new T.RingGeometry(1200, 4000, 96, 3).rotateX(-PI / 2).translate(0, AGUA - 0.4, 0);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8,
    vertexShader: 'varying vec3 vMundo; void main(){ vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec3 vMundo; uniform vec3 uAgua, uBrillo; uniform float uPlata; ${NIEBLA} ${RUIDO}
      void main(){
        vec3 v = vMundo - cameraPosition; float d = length(v), t = uTiempo; v /= d;
        float az = dot(normalize(v.xz), normalize(uSolVista.xz)), ch = ruido(vec2(vMundo.x*.05, vMundo.z*.11 - t*.5));
        vec3 c = mix(mix(uAgua, uNiebla, .42), uNieblaSol, .22*pow(max(az, 0.), 12.));
        c += uBrillo*smoothstep(.72, .90, ruido(vec2(vMundo.x*.018 + t*.06, vMundo.z*.05)))*.07;
        c += uBrillo*(smoothstep(.9965, 1., az)*.55 + smoothstep(.975, 1., az)*.08)*(.35 + .65*uNoche)*smoothstep(.45, .74, ch);
        float cerca = 1. - smoothstep(1300., 3300., d); c = mix(c, uNiebla, mix(.24, .66, cerca)); c = mix(c, uNieblaSol, 1.35*uNoche*(1. - uNoche)*cerca); // al caer la tarde también refleja el cielo, como el espejo: sin raya entre los dos
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.name = 'Mar abierto'; o.userData.seco = true;
  return o;
}

/** Los bancos de arena: islas bajitas con sus cocoteros, su orilla clara y, alrededor, el agua más verde. [px, d, medio ancho, cuántos cocoteros]. */
const BANCOS = [[-620, 760, 60, 5], [-250, 980, 46, 4], [560, 900, 27, 3], [742, 1120, 34, 3], [1520, 1180, 30, 3], [1905, 640, 25, 4], [2190, 940, 60, 5], [2620, 760, 46, 4]];
/** Los de `lista`: [x, z, medio ancho, cuántos cocoteros]. */
export function bancos(m, lista, sem = 811) {
  const az = semilla(sem);
  for (const [x, z, w, n] of lista) {
    const px = x * 1.3, d = z, alto = 1.5 + w * 0.045;
    m.pon(...manta(2, 26, (i, j) => { const a = (j / 26) * ARO, k = [1.5, 1.24, 1.16][i], r = w * k * (1 + 0.07 * sin(a * 3 + px)); return [x + cos(a) * r, AGUA + 0.12 + i * 0.03, z + sin(a) * r * 0.42, ['#3fb7bd', '#8fe0d2', '#effaf2'][i]]; }));
    m.pon(...manta(5, 26, (i, j) => { const a = (j / 26) * ARO, u = i / 5, r = w * (1.17 - u * 1.17) * (1 + 0.07 * sin(a * 3 + px)); return [x + cos(a) * r, AGUA + 0.1 + alto * paso(0, 0.8, u) * (1 + 0.3 * sin(a * 2 + d)), z + sin(a) * r * 0.42, u > 0.42 ? '#7fa650' : u > 0.3 ? '#b9b473' : '#f3dfb0']; }));
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, q = x + u * w * 0.62 + (az() - 0.5) * 6; cocotero(m, q, AGUA + alto * 0.8, z + (az() - 0.5) * w * 0.3, 15 + az() * 8, 2.5 + az() * 4, az() * ARO, az); }
    for (let i = 0; i < n + 2; i++) { const u = az() * 2 - 1; m.pon(new T.IcosahedronGeometry(1, 1), ['#3f7f45', '#7fb457'], { x: x + u * w * 0.7, y: AGUA + alto * 0.85, z: z + (az() - 0.3) * w * 0.3, sx: 4 + az() * 4, sy: 2.4 + az() * 1.8, sz: 3 }); }
  }
}
/** Las peñas sueltas, gastadas por el agua al pie: [px, d, medio ancho, alto]. */
const PENAS = [[-420, 700, 13, 30], [-380, 716, 7, 15], [648, 760, 6, 13], [1470, 900, 8, 19], [1494, 912, 5, 10], [2010, 1050, 15, 34], [2060, 1062, 8, 18], [2440, 820, 11, 26]];
function penas(m) {
  for (const [px, d, w, h] of PENAS) {
    const [x, z] = flota(px, d);
    m.pon(...manta(8, 18, (i, j) => { const a = (j / 18) * ARO, u = i / 8, r = w * (0.8 + 0.3 * paso(0.02, 0.24, u) - 0.36 * paso(0.5, 1, u)) * (u === 1 ? 0 : 1) * (1 + 0.16 * sin(a * 3 + px) + 0.1 * (ruido(u * 7 + px, a * 2) - 0.5)), f = ((u * 3.2 + ruido(a, px) * 0.4) % 1 + 1) % 1; return [x + cos(a) * r, AGUA - 1 + h * u ** 0.9 * (1 + 0.1 * sin(a * 2 + px) * u), z + sin(a) * r * 0.8, u > 0.8 ? '#79a95b' : u < 0.1 ? '#8d7a68' : f > 0.7 ? '#f7dfbd' : f > 0.36 ? '#e6b48c' : '#cf8f74']; }));
    m.pon(...manta(1, 20, (i, j) => { const a = (j / 20) * ARO, r = w * (i ? 0.86 : 1.22); return [x + cos(a) * r, AGUA + 0.16, z + sin(a) * r * 0.7, i ? '#f4fffb' : '#9fe0da']; }));
  }
}

/** La otra tortuga: va de espaldas, mar adentro, con la cabeza en alto. Encima lleva su arrecife, tres cocoteros y dos casitas que de noche se encienden. */
function viajera(m, v, ha) {
  const d = 1000, [x, z] = flota(1636, d), VA = 0.42, R = 33, H = 19, alto = (r) => H * (1 - r ** 2.3) ** 0.62;
  m.hueso = 1;
  const enTodo = (f) => m.en({ x, y: AGUA, z, ry: VA }, f);
  enTodo(() => {
    // El carey: cinco placas en el lomo, cuatro a cada lado y el filo de placas chicas. Va hacia −z.
    const placa = (px, pz) => { const u = px / R, w = pz / (R * 1.16), r = Math.hypot(u, w); if (r > 0.93) return [abs(((Math.atan2(w, u) / ARO) * 22 + 22) % 1 - 0.5) > 0.42 ? 0 : 1, 0.2]; if (abs(u) < 0.3) { const k = (w + 0.93) / 0.372; return [Math.min(abs(k % 1 - 0.5) < 0.43 ? 1 : 0, abs(u) < 0.275 ? 1 : 0), 1 - abs(k % 1 - 0.5) * 1.6]; } const k = (w + 0.93) / 0.465 + 0.0; return [abs(k % 1 - 0.5) < 0.445 && r < 0.905 && abs(u) > 0.325 ? 1 : 0, 1 - abs(k % 1 - 0.5) * 1.6]; };
    const T0 = new T.Color(), T1 = new T.Color();
    m.pon(...manta(24, 60, (i, j) => { const a = (j / 60) * ARO, r = 1 - (i / 24) ** 1.15, px = cos(a) * r * R, pz = sin(a) * r * R * 1.16, [es, k] = placa(px, pz); return [px, 3.2 + alto(r), pz, es ? `#${T0.set('#1b5e78').lerp(T1.set('#3aa38f'), max(0, k)).getHexString()}` : '#e9cf97']; }));
    m.pon(...manta(3, 44, (i, j) => { const a = (j / 44) * ARO, r = [1, 1.075, 1.05, 0.9][i], y = [3.6, 2.6, 1.2, -1][i]; return [cos(a) * r * R, y, sin(a) * r * R * 1.16, i < 2 ? '#d9b878' : '#9a7a52']; }));
    // La cabeza en alto, la cola y las aletas de atrás, a flor de agua.
    m.tubo([[0, 3, -34], [1, 8, -43], [2, 14, -50]], (t) => 8.2 - 2.6 * t, ['#2f6fb0', '#5b93d6'], { n: 14, tramos: 8 }).esfera(8.6, ['#3f7cc4', '#6ea2e0'], { x: 2.4, y: 18.4, z: -53, sx: 0.92, sy: 0.9, sz: 1.12, n: 18 });
    for (const [a, b, c] of [[0, 25.8, -52], [-3.4, 24.6, -51], [5.6, 24.4, -51.4], [1, 25, -47.6]]) m.esfera(2.1, '#24508f', { x: a + 1.4, y: b, z: c, sy: 0.3, n: 8 });
    m.pon(new T.ConeGeometry(2.8, 13, 10).rotateX(PI / 2 - 0.12), ['#2f6fb0', '#5b93d6'], { y: 1.4, z: 42 });
    for (const l of [-1, 1]) m.pon(...manta(6, 10, (i, j) => { const u = j / 10, w = (i / 6) * 2 - 1, an = 5.6 * sin(PI * (0.16 + 0.84 * u) ** 0.8) + 0.4; return [l * (22 + u * 17), 1.6 + 1.5 * (1 - w * w) - u * 1.4, 28 + u * 10 + w * an, (i + j) % 3 ? '#3f7cc4' : '#5b93d6']; }));
    // La que rema: una aleta larga que asoma del agua, adelante, a la izquierda.
    m.pon(...manta(6, 16, (i, j) => { const u = j / 16, w = (i / 6) * 2 - 1, an = 6.4 * sin(PI * (0.2 + 0.78 * u) ** 0.85) + 0.5; return [-28 - u * 25, 2 + 17 * u ** 1.5 + 1.2 * (1 - w * w), -22 + u * 9 + w * an, (i * 3 + j) % 4 ? '#3f7cc4' : '#6ea2e0']; }));
    // Su arrecife: dos mesas de coral, abanicos y cocoteros.
    m.pon(...manta(5, 24, (i, j) => { const a = (j / 24) * ARO, r = [17, 16, 14.6, 10.4, 9.6, 0][i] * (1 + 0.08 * sin(a * 3)), y = [15, 20, 21, 27, 28, 28.4][i]; return [cos(a) * r + 1, y, sin(a) * r - 3, i % 2 ? '#f7b9a0' : '#d8707c']; }));
    m.pon(...manta(3, 18, (i, j) => { const a = (j / 18) * ARO, r = [7.6, 6.8, 5.2, 0][i], y = [27.6, 33, 34.4, 34.8][i]; return [cos(a) * r + 3, y, sin(a) * r - 4, i % 2 ? '#c9a5ee' : '#9a6fd6']; }));
    const az = semilla(4); for (const [a, b, y, h, c] of [[-9, 2, 20, 12, 1], [10, 4, 20, 10, -1], [3, -5, 34, 11, 0.4]]) cocotero(m, a, y, b, h, 2 * abs(c) + 1, c > 0 ? 0 : PI, az);
    for (const [a, y, b, s, c] of [[-13, 17, 8, 1, '#ff8f7a'], [13.6, 18, 8, 0.8, '#ffd15c'], [-5, 27, 5, 0.7, '#7fd6cf']]) for (let i = -2; i <= 2; i++) m.cil(0.5 * s, 0.9 * s, 7 * s, c, { x: a + i * 1.7 * s, y: y + 3 * s - abs(i) * 0.5, z: b, rz: -i * 0.16, n: 6 });
    for (const [a, y, b, c] of [[-4.6, 21, 9, '#e9b84f'], [6.4, 28.4, 4, '#ff9d8c']]) m.cil(2.4, 2.4, 3.6, '#fff1dc', { x: a, y: y + 1.6, z: b, n: 10 }).pon(new T.ConeGeometry(3.7, 3.2, 10), c, { x: a, y: y + 5, z: b });
  });
  m.hueso = 0;
  v.en({ x, y: AGUA, z, ry: VA }, () => { for (const [a, y, b] of [[-4.6, 22.6, 11.5], [6.4, 30, 6.5]]) { v.caja(1.5, 1.8, 0.4, '#ffdf9e', { x: a, y, z: b }); const c = cos(VA), s = sin(VA); ha.push([x + a * c + b * s, AGUA + y, z - a * s + b * c, 15]); } });
  // Su estela: dos rayas claras que se abren hacia quien mira.
  for (const l of [-1, 1]) m.pon(...manta(2, 14, (i, j) => { const u = j / 14, w = i - 1, a = l * (27 + u * 34) + w * mezcla(3.4, 0.6, u), b = 8 + u * 96, c = cos(VA), s = sin(VA); return [x + a * c + b * s, AGUA + 0.2, z - a * s + b * c, w ? '#8fd6d6' : '#f4fffb']; }));
}
