// (830) Lo lejano de la montaña tortuga: mar abierto hasta el horizonte. Donde el valle tiene volcanes, cerros y pinos, aquí hay bancos de arena con cocoteros, peñas y otra tortuga
// que se aleja despacio, con su propio arrecife encima. Toma el lugar de ../lejania.js. Nada de esto sube hasta el saldo: lo más alto, la montaña de antes, queda por debajo de su renglón.
import * as T from 'three';
import { UA } from './agua.js';
import { CONTESTA, flota, TOQUE, viajera } from './bruma.js';
import { brillo, halos } from './camino.js';
import { confines } from './confines.js';
import { lejosDelLago } from './lejos-del-lago.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { VIVO } from './mar-vivo.js';
import { cocotero } from './marea.js';
import { manta } from './piezas-mar.js';
import { AGUA } from './terreno.js';
import { Modelo, paso, ruido, semilla } from './util.js';

const { cos, PI, sin } = Math, ARO = PI * 2;

export function lejania() {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), ha = [];
  bancos(m, BANCOS.map(([px, d, w, n]) => [...flota(px, d), w, n])); penas(m); viajera(m, v, ha);
  const malla = new T.Mesh(m.geometria(0), mate({ side: T.DoubleSide, uniforms: { uToque: TOQUE } }, CONTESTA)); // la que nada sube y baja con el mar
  malla.name = 'Los bancos de arena y la otra tortuga'; G.userData.espejea = malla.userData.espejea = true; // (840) las islas y ella se miran en el mar
  const antes = confines(); for (const g of antes) g.children[0].userData.espejea = g.userData.espejea = true;
  G.add(marAbierto(), malla, new T.Mesh(v.geometria(0), brillo({ vertexColors: true, noche: '#ffb648' })), halos(ha, '#ffb85c', 0.5), ...antes, lejosDelLago());
  return G;
}

/** El mar que falta: el espejo del agua se acaba a kilómetro y medio, y de ahí al horizonte sigue este, en redondo: se mire hacia donde se mire. Más azul hacia la raya, con sus rayitas y el camino de luz bajo el sol o la luna. */
function marAbierto() {
  const g = new T.RingGeometry(1200, 4000, 96, 3).rotateX(-PI / 2).translate(0, AGUA - 0.4, 0);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UA, ...VIVO }, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 8,
    vertexShader: 'varying vec3 vMundo; void main(){ vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec3 vMundo; uniform vec3 uAgua, uBrillo; uniform float uPlata, uVivo; ${NIEBLA} ${RUIDO}
      void main(){
        vec3 v = vMundo - cameraPosition; float d = length(v), t = uTiempo; v /= d;
        float az = dot(normalize(v.xz), normalize(uSolVista.xz)), ch = ruido(vec2(vMundo.x*.05, vMundo.z*.11 - t*.5));
        vec3 c = mix(mix(uAgua, uNiebla, .42), uNieblaSol, .22*pow(max(az, 0.), 12.));
        c += uBrillo*smoothstep(.72, .90, ruido(vec2(vMundo.x*.018 + t*.06, vMundo.z*.05)))*.07;
        c += uBrillo*(smoothstep(.9965, 1., az)*.55 + smoothstep(.975, 1., az)*.08)*(.35 + .65*uNoche)*smoothstep(.45, .74, ch)*(1. - smoothstep(0., .3, uVivo));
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
