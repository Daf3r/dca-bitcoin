// La luna del halving (idea 80, 590): una luna de oro con la ₿ en relieve que tarda 210,000 bloques en llenarse, su camino sobre el agua y
// el muellecito desde donde la mira el farolero. No entra en la app: son las fotos de `luna.json`, que corta `luna.py`.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { mezcla, mezclaColor, Modelo, semilla } from './util.js';

// La letra, en trazos (la misma de la moneda de utileria.js): de su distancia sale el relieve.
const curva = (l) => new T.CatmullRomCurve3(l.map(([x, y]) => new T.Vector3(x, y))).getPoints(l.length * 4).map(({ x, y }) => [x, y]);
const LETRA = [
  [[-0.26, -0.5], [-0.26, 0.5]],
  curva([[-0.38, 0.5], [0.02, 0.5], [0.22, 0.45], [0.3, 0.26], [0.2, 0.07], [-0.02, 0.02], [-0.22, 0.02]]),
  curva([[-0.22, 0.02], [0.1, 0.02], [0.32, -0.05], [0.39, -0.25], [0.29, -0.44], [0.04, -0.5], [-0.38, -0.5]]),
  ...[-0.1, 0.14].flatMap((x) => [-1, 1].map((s) => [[x, 0.5 * s], [x, 0.7 * s]])),
].flatMap((l) => l.slice(1).map((q, i) => new T.Vector4(...l[i], ...q)));
// [x, y, radio], con el disco de radio 1. Ninguno pisa la letra: van por la orilla.
const CRATERES = [[-0.78, 0.22, 0.12], [-0.7, -0.38, 0.1], [0.72, 0.42, 0.11], [0.8, -0.08, 0.07], [0.64, -0.54, 0.12], [0.05, -0.86, 0.08], [-0.36, -0.78, 0.09], [-0.42, 0.76, 0.1], [0.24, 0.84, 0.07], [-0.86, -0.08, 0.05], [0.86, 0.18, 0.05], [-0.6, 0.56, 0.06], [0.36, -0.82, 0.05], [0.5, 0.72, 0.05]].map((q) => new T.Vector3(...q));

/**
 * La luna con `f` (0 a 1) de su cara encendida: el área con luz es esa fracción del disco. Se calcula punto por punto en un cuadro de cara
 * a la cámara y lleva su propia luz, así que da igual la del estudio. Crece desde la derecha, un poco ladeada, como las de verdad aquí.
 */
function luna(f = 1) {
  const k = 1 - 2 * f;
  return new T.Mesh(new T.PlaneGeometry(208, 208), new T.ShaderMaterial({
    transparent: true, toneMapped: false,
    uniforms: { uL: { value: LETRA }, uC: { value: CRATERES }, uS: { value: new T.Vector3(Math.sqrt(Math.max(0, 1 - k * k)), 0, -k).applyAxisAngle(new T.Vector3(0, 0, 1), 0.3) } },
    vertexShader: 'varying vec2 v; void main() { v = position.xy / 100.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 v; uniform vec4 uL[${LETRA.length}]; uniform vec3 uC[${CRATERES.length}], uS;
      float az(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.0), f.x), f.y); }
      const mat2 G = mat2(0.8, 0.6, -0.6, 0.8); // cada capa, girada: así no se ve la cuadrícula del ruido
      float fb(vec2 p) { float s = 0.5 * ru(p); p = G * p * 2.1 + 7.0; s += 0.27 * ru(p); p = G * p * 2.1 + 3.0; s += 0.15 * ru(p); return s + 0.08 * ru(G * p * 2.1); }
      float letra(vec2 p) {
        p = mat2(0.987, 0.159, -0.159, 0.987) * p / 0.74;
        float d = 9.0;
        for (int i = 0; i < ${LETRA.length}; i++) { vec2 a = p - uL[i].xy, b = uL[i].zw - uL[i].xy; d = min(d, length(a - b * clamp(dot(a, b) / dot(b, b), 0.0, 1.0))); }
        return d;
      }
      float alto(vec2 p) {
        float h = 0.016 * fb(p * 5.0 + 3.0);
        for (int i = 0; i < ${CRATERES.length}; i++) {
          float d = length(p - uC[i].xy) / uC[i].z;
          h += uC[i].z * (0.17 * exp(-pow((d - 1.0) * 4.0, 2.0)) - 0.26 * (1.0 - smoothstep(0.35, 1.0, d)));
        }
        return h + 0.05 * (1.0 - smoothstep(0.085, 0.142, letra(p)));
      }
      void main() {
        float r = length(v), e = 0.004;
        if (r > 1.0 + fwidth(r)) discard;
        vec2 p = v * min(1.0, 0.999 / max(r, 1e-4));
        vec3 n = vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))));
        vec2 g = vec2(alto(p + vec2(e, 0.0)) - alto(p - vec2(e, 0.0)), alto(p + vec2(0.0, e)) - alto(p - vec2(0.0, e))) / (2.0 * e);
        vec3 q = normalize(n - vec3(g, 0.0) * (0.3 + 0.7 * n.z));
        float b = 1.0 - smoothstep(0.1, 0.13, letra(p)), l = dot(q, uS);
        // La luz sigue a la esfera, y el relieve se marca más donde acaba la noche.
        float luz = smoothstep(-0.1, 0.1, mix(dot(n, uS), l, 0.8));
        vec3 oro = mix(mix(vec3(0.93, 0.6, 0.15), vec3(1.0, 0.82, 0.42), smoothstep(0.3, 0.68, fb(p * 2.6 + 9.0))), vec3(1.0, 0.95, 0.76), b * 0.9);
        oro *= 0.66 + 0.4 * max(0.0, l) - 0.14 * pow(1.0 - n.z, 2.0);
        // La cara oscura no es negra: la alumbra el lago, y la letra se adivina.
        vec3 noche = mix(vec3(0.115, 0.15, 0.34), vec3(0.3, 0.33, 0.6), 0.14 + 0.36 * b) * (0.62 + 0.42 * max(0.0, dot(q, normalize(vec3(-0.4, 0.6, 0.7)))));
        gl_FragColor = vec4(mix(noche, min(oro, 1.0), luz), 1.0 - smoothstep(1.0 - fwidth(r), 1.0 + fwidth(r), r));
      }`,
  }));
}

/** Su camino en el agua, visto casi de canto: escamas de oro que se abren al acercarse. `v`: dos repartos, que se turnan para que titile. */
function estela(v = 0) {
  const m = new Modelo(), az = semilla(590 + v * 7);
  for (let i = 0; i < 26; i++) {
    const u = i / 25, y = -mezcla(2, 128, u ** 1.15), ancho = mezcla(9, 40, u);
    for (let j = 0; j < 3; j++) {
      const x = (az() - 0.5) * 2 * ancho * (0.25 + 0.75 * az()), w = mezcla(5, 17, u) * (0.45 + 0.8 * az());
      m.esfera(1, mezclaColor('#ffb63d', '#ffe9a6', az()), { x, y: y + (az() - 0.5) * 5, sx: w, sy: mezcla(0.7, 2.1, u) * (0.7 + 0.5 * az()), sz: 0.4, n: 18 });
    }
  }
  return new T.Mesh(m.geometria(), brillo({ vertexColors: true }));
}

const MAD = '#a4683e', MAD2 = '#6b4028', MAD3 = '#bd8250';
/** El muellecito: seis tablas y sus postes, que entran en el agua. El oso pisa en y = 0. */
function muellecito() {
  const m = new Modelo(), az = semilla(80);
  for (let i = 0; i < 9; i++) m.bloque(21, 5, 78, mezclaColor(MAD, MAD3, az()), { x: -88 + i * 22, y: -2.6 + (az() - 0.5) * 0.7, z: 0, rz: (az() - 0.5) * 0.02, r: 1.4 });
  for (const z of [-30, 30]) m.bloque(206, 6, 7, MAD2, { x: 2, y: -8.4, z, r: 1.6 });
  for (const x of [-86, -14, 58]) for (const z of [-41, 41]) {
    const alto = z < 0 ? 26 : 1.5;
    m.cil(5, 5.6, 60 + alto, MAD2, { x, y: alto - (60 + alto) / 2, z, n: 22 }).cil(5.7, 5.7, 3, '#d9a56e', { x, y: alto - 0.6, z, n: 22 });
  }
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}
export const LUNA = { luna, estela, muellecito };
