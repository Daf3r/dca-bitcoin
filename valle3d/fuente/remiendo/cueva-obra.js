// (663) La cueva del mundo remendado: por dentro, la montaña es el forro de la capa. Las paredes son retazos, y entre uno y otro va su costura, con el hilo y las puntadas; una hebra de luz
// cruza la cueva y se enhebra en un descosido por el que se ve otro cielo. Los cristales, el farolero, su paseo y la cámara no cambian. Toma el lugar de ../cueva-obra.js.
import * as T from 'three';
import * as comun from '../cueva-obra.js';
import { BOTONES, boton, carrete } from './costurero.js';
import { RUIDO, U } from './materiales.js';
import { Modelo } from './util.js';

export { ALZA, bulto, honda, pisoDe } from '../cueva-obra.js';
/** (878) Aquí las paredes son de tela y llevan la suya: no se les pinta roca. */
// (878) Las paredes y el piso son paño gordo: su canal, los dobleces y el pelo que se fue gastando. Con la luz de los cristales eran retazos lisos.
export const PIEL_CUEVA = {
  cabeza: 'vec3 canal = vec3(0.);', normal: 'nm = normalize(nm + canal);', brillo: '',
  color: /* glsl */ `if (cualP == CAPA_TELA) {
      vec3 P = vMundo - vec3(400., 0., 0.); bool abajo = nm.y > .5; vec2 q = abajo ? P.xz : vec2(atan(P.y + .6, P.x)*6.2, P.z + .85*length(vec2(P.x, P.y + .6))); q += (vec2(fbm(q*.5), fbm(q*.5 + 7.)) - .47)*.7;
      float h = (q.x*.8 + q.y)*30., fi = smoothstep(2.6, .7, fwidth(h)), ra = sin(h), pl = fbm(q*.8 + 3.), pe = ruido(q*vec2(9., 9.)), ho = ruido(vec2(q.x*.9 + q.y*.5, q.y*.3 - q.x*.2)*1.6 + 5.);
      diffuseColor.rgb *= (.62 + .66*pl)*(.84 + .32*pe)*mix(1., .80 + .30*ra, fi)*mix(.72, 1.16, smoothstep(.25, .7, ho)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.5,1.4,1.3), smoothstep(.58, .74, pl)*.5);
      canal = vec3(cos(h)*.30*fi)*vec3(.7, .5, 1.) + (vec3(pe, ho, pl) - .5)*vec3(.35, .55, .35);
    }`,
};
const { sin, cos, PI, max, round } = Math;
const TONOS = ['#3f6b62', '#4a7a6e', '#355c55', '#4d6f78', '#2f5250'], HILO = '#c79a5e', HEBRA = '#54f0ae';
/** Los retazos: en qué fila acaba cada franja y en qué columnas se parte. Las costuras de una franja no siguen las de la otra, como en un ladrillo. */
const FRANJAS = [[0, 3, [6, 12, 18]], [3, 7, [4, 9, 15, 20]], [7, 11, [7, 12, 17]], [11, 15, [4, 10, 14, 20]], [15, 19, [6, 12, 18]], [19, 24, [4, 9, 15, 20]], [24, 30, [7, 12, 17]]];
/** La tela de cada retazo, por franja: verdes hondos, un azul y un morado de los otros mundos. */
const TELAS = ['#3f6b62', '#2f5250', '#4d6f78', '#466f58', '#4b4a72', '#355c55', '#5a5276', '#3d6670', '#2f5250', '#4a7a6e'];

/** Una costura de `A` a `B` por los puntos `c`, que van sobre la pared: la hebra metida en la roca y, a cada paso, una puntada que la cruza. */
function costura(m, c, paso) {
  const p = c.map((q) => new T.Vector3(...q)), largo = p.slice(1).map((q, i) => q.distanceTo(p[i])), total = largo.reduce((a, b) => a + b, 0), medio = new T.Vector3(0, 2.6, 0);
  const en = (s) => { let i = 0; while (i < largo.length - 1 && s > largo[i]) s -= largo[i++]; return [new T.Vector3().lerpVectors(p[i], p[i + 1], s / largo[i]), new T.Vector3().subVectors(p[i + 1], p[i]).normalize()]; };
  const adentro = (q) => new T.Vector3(medio.x - q.x, medio.y - q.y, 0).normalize();
  m.tubo(p.map((q) => q.clone().addScaledVector(adentro(q), 0.02).toArray()), 0.045, '#1c2f2d', { n: 4, tramos: p.length * 2 });
  for (let k = 0, n = round(total / paso); k < n; k++) {
    const [q, t] = en(((k + 0.5) / n) * total), d = adentro(q), l = new T.Vector3().crossVectors(t, d).normalize(), P = (a, h) => q.clone().addScaledVector(l, a).addScaledVector(t, a * 0.3).addScaledVector(d, h).toArray();
    m.tubo([P(-0.3, -0.05), P(-0.15, 0.1), P(0.15, 0.1), P(0.3, -0.05)], 0.05, k % 2 ? HILO : '#e0b67c', { n: 5, tramos: 4 });
  }
}
export function labra(m, c) {
  const { G, angosta: an, suelo } = c, zurcido = FRANJAS.map(([a, b, cortes], f) => ({ a, b, cortes: [0, ...cortes, 24], f }));
  const punto = comun.labra(m, c, { tonos: TONOS, pared: (col, fila, az) => { const { cortes, f } = zurcido.find((z) => fila < z.b), k = cortes.findIndex((q) => col < q) - 1, t = new T.Color(TELAS[(f * 3 + k * 7) % TELAS.length]); az(); return `#${t.multiplyScalar(0.92 + ((f * 5 + k * 3) % 7) * 0.025).getHexString()}`; } });
  // De la vuelta del piso hacia arriba; lo de más atrás que la cámara no se cose.
  const linea = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i));
  for (const { a, b, cortes } of zurcido.slice(0, 5)) {
    if (a) costura(m, linea(22, (i) => punto(i + 1, a)), 0.62);
    for (const q of cortes.slice(1, -1)) costura(m, linea(b - a, (i) => punto(q, a + i)), 0.62);
  }
  forro(m, G, an, suelo);
  return punto;
}
/** El descosido, la hebra y lo que se cayó del costurero. */
function forro(m, G, an, suelo) {
  // Un hueco en la pared, con estrellas y, adentro, el mundo que viene. Se mira de frente desde donde queda la cámara.
  const cx = 3.95 * an, cy = 4.7, cz = 3.35, ry = -0.36, rx = 0.3, n = 40, sx = 1.75 * max(an, 0.72), sy = 1.18, P = [0, 0, 0], I = [];
  const L = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return 1 + 0.1 * sin(a * 3 + 1) + 0.07 * sin(a * 7) + (i % 5 === 0 ? 0.1 : 0); });
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; P.push(cos(a) * sx * L[i], sin(a) * sy * L[i], 0); I.push(0, i + 1, ((i + 1) % n) + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  const cielo = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { uTiempo: U.uTiempo },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uTiempo; ${RUIDO}
      void main(){
        vec2 p = vP; vec3 c = mix(vec3(.015, .03, .10), vec3(.10, .05, .22), smoothstep(-1., 1., p.y + ruido(p*1.3)*.8)); c += vec3(.02,.16,.20)*pow(ruido(p*1.1 + 4.), 2.);
        vec2 e = p*5.5, k = floor(e); float a = azar1(k); c += vec3(.9,.97,1.)*step(.62, a)*smoothstep(.10*a, 0., length(fract(e) - .5 - (azar2(k) - .5)*.7))*(.7 + .3*sin(uTiempo*(.4 + a) + a*40.));
        vec2 q = p - vec2(.75, -.55)*${an < 1 ? '.6' : '1.'}; float r = length(q);
        if (r < 1.) { vec3 N = vec3(q, sqrt(1. - r*r)); float l = max(dot(N, normalize(vec3(-.7, .5, .5))), 0.), t = smoothstep(.48, .56, ruido(vec2(atan(N.x, N.z)*2.2 + uTiempo*.02, N.y*2.6)));
          c = mix(vec3(.03,.24,.42), vec3(.16,.34,.20), t)*(.10 + 1.1*l) + vec3(.8,.9,1.)*smoothstep(.55, .75, ruido(vec2(N.x*2. + uTiempo*.03, N.y*5.)))*l*.5; c += vec3(.15,.6,.9)*pow(r, 6.)*.45; }
        else c += vec3(.12,.5,.8)*exp(-(r - 1.)*9.)*.5;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  cielo.position.set(cx, cy, cz);
  cielo.rotation.set(rx, ry, 0, 'YXZ');
  G.add(cielo);
  // Sus labios de roca, el filo de luz y las puntadas que lo sujetan para que no se abra más.
  const B = L.map((l, i) => { const a = (i / n) * 2 * PI; return [cos(a) * sx * l, sin(a) * sy * l, 0]; }), luz = new Modelo(), donde = { x: cx, y: cy, z: cz, rx, ry };
  m.en(donde, () => {
    m.tubo(B.map(([x, y]) => [x * 1.05, y * 1.05, 0]), 0.24, '#456b60', { cerrado: true, n: 6, tramos: 60 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + 0.2, k = L[round((a / 2 / PI) * n) % n], x = cos(a) * sx * k, y = sin(a) * sy * k; m.tubo([[x * 0.72, y * 0.72, 0.1], [x * 0.95, y * 0.95, 0.42], [x * 1.2, y * 1.2, 0.42], [x * 1.38, y * 1.38, -0.1]], 0.12, i % 2 ? HILO : '#e0b67c', { n: 6, tramos: 7 }); }
  });
  luz.en(donde, () => luz.tubo(B.map(([x, y]) => [x, y, 0.06]), 0.05, HEBRA, { cerrado: true, n: 5, tramos: 60 }));
  // La hebra: sale del carrete, cruza la cueva por lo alto y se enhebra en el descosido.
  const X0 = -6.5 * an, Z0 = 6.4, y0 = suelo(X0, Z0) - 0.1;
  luz.tubo([[X0 + 0.6, y0 + 1.7, Z0], [X0 + 1.6, y0 + 3.6, Z0 - 0.6], [-3.4 * an, 5.5, 4.6], [-0.4 * an, 5.2, 3.6], [cx - 2.4 * an, 5.6, cz + 0.6], [cx - 0.7, cy + 0.35, cz + 0.35], [cx + 0.1, cy - 0.1, cz - 0.2]], 0.06, HEBRA, { n: 6, tramos: 60 });
  for (const [x, z, s, c, ry] of [[-6.5, 6.4, 1.36, '#2fc98a', 0.2], [7.2, 9.4, 0.85, '#7a55b0', 0.8]]) carrete(m, c, { x: x * an, y: suelo(x * an, z) - 0.12, z, s, ry });
  // Tres botones caídos junto al camino.
  for (const [x, z, r, i] of [[2.05, 4.2, 0.34, 0], [-3.7, 8.7, 0.42, 1], [-4.3, 9.5, 0.28, 2]]) boton(m, r, BOTONES[i], { x: x * an, y: suelo(x * an, z) + 0.03, z, rx: 0.2 });
  G.add(new T.Mesh(luz.geometria(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
}
/** Las lajas del camino, de retazos. */
export const camina = (m, o, va) => comun.camina(m, o, va, ['#c4574a', '#3d62b4', '#e9a24a', '#7a55b0', '#efe2c6']);
export const cimiento = (m, q, s) => comun.cimiento(m, q, s, TONOS, 'tela');
