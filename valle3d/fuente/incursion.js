// (501) La noche de la incursión («Doomsday», en los retratos del valle): dos mundos se acercan. A la izquierda, en un islote del lago, la torre
// Baxter; a la derecha, sobre su peñasco, el castillo de Latveria; y entre los dos, en el cielo, el portal. Se arma solo si alguien la activa.
import * as T from 'three';
import { rayo } from './encuadre.js';
import { mate, U } from './materiales.js';
import { Modelo } from './util.js';

const { PI, sin, cos } = Math;
const HIELO = '#dff3fb', AZUL = '#86bcd6', ACERO = '#3f6f92', NOCHE = '#16324f', CIAN = '#8ff4ff', AMBAR = '#ffd98a';
const PIEDRA = '#7d8c8a', PIEDRA2 = '#5c6d70', TECHO = ['#0c4f43', '#1f8a68'], VERDE = '#7dffc0', ORO = '#e8b34c';
/** Lo que brilla solo: ventanas y emblemas. */
const luz = (op = {}) => new T.MeshBasicMaterial({ vertexColors: true, fog: false, ...op });
const suma = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
/** Una placa con la forma de esos puntos, hacia la cámara. */
const corta = (m, l, fondo, c, o = {}) => m.placa(new T.Shape(l.map(([x, y]) => new T.Vector2(x, y))), fondo, c, o);
const roca = (x, y, z) => (sin(x * 1.7 + z) + sin(y * 2.1 + z * 1.3) > 0.3 ? '#5d7672' : y > 2.5 ? '#4f7d62' : '#475f63');
/** Un peñasco de caras planas: `n` lados, más ancho abajo. */
function penasco(m, r, h, n, o = {}) {
  const g = new T.CylinderGeometry(r * 0.72, r * 1.2, h, n, 3).toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.14 * sin(x * 0.9 + y * 1.1) * cos(z * 1.3 - y);
    if (y < h * 0.49) p.setXYZ(i, x * k, y + 0.7 * sin(x + z), z * k);
  }
  g.computeVertexNormals();
  m.pon(g, roca, { y: h / 2 - 1.5, ...o });
}

/** La torre: zócalo, dos cuerpos con sus aletas, el mirador redondo y la cúpula. 48 de alto; el frente mira a +z. */
function torre() {
  const m = new Modelo(), v = new Modelo();
  penasco(m, 24, 7, 11, { sz: 0.75 });
  m.bloque(34, 5, 20, ACERO, { y: 7.2, r: 1 }).bloque(36, 1.2, 22, HIELO, { y: 10, r: 0.5 });
  for (const x of [-12, 12]) m.bloque(8, 9, 15, AZUL, { x, y: 14.6, r: 0.9 }).bloque(9, 1.1, 16, HIELO, { x, y: 19.4, r: 0.5 });
  m.bloque(15, 25, 13, [AZUL, HIELO], { y: 23, r: 1.2 });
  for (const x of [-7.9, 7.9]) for (const z of [-5.4, 5.4]) m.bloque(1.7, 27, 1.7, HIELO, { x, y: 23.4, z, r: 0.5 });
  m.bloque(17.4, 1.5, 15.4, ACERO, { y: 35.8, r: 0.6 });
  m.cil(7.4, 11.4, 2.4, HIELO, { y: 37.8, n: 32 }).cil(11.4, 11.4, 1.4, ACERO, { y: 39.6, n: 32 }).cil(8.6, 8, 2.6, NOCHE, { y: 41.4, n: 28 });
  m.pon(new T.SphereGeometry(8, 28, 12, 0, PI * 2, 0, PI / 2), ['#5fb6d6', '#d9fbff'], { y: 42.6, sy: 0.86 });
  m.cil(0.7, 0.4, 8, HIELO, { y: 52.4, n: 10 }).esfera(1.3, ORO, { y: 56.6, n: 14 });
  // Ventanas: en filas, unas encendidas de cian y otras, cálidas.
  const v1 = (i, j) => ((i * 7 + j * 5) % 4 === 0 ? AMBAR : (i * 3 + j) % 5 === 0 ? '#3f7fa6' : CIAN);
  for (let j = 0; j < 3; j++) for (const i of [-2, -1, 1, 2]) v.bloque(1.7, 2.3, 0.6, v1(i, j), { x: i * 2.5 - Math.sign(i) * 0.4, y: 14.4 + j * 3.3, z: 6.6, r: 0.3 });
  for (const x of [-12, 12]) for (let j = 0; j < 2; j++) for (const i of [-1, 0, 1]) v.bloque(1.5, 2.1, 0.6, v1(i + 4, j + x), { x: x + i * 2.3, y: 12.6 + j * 3.4, z: 7.6, r: 0.3 });
  for (let i = -5; i <= 5; i++) v.bloque(1.8, 1.7, 0.6, v1(i, 2), { x: i * 2.8, y: 7.2, z: 10.1, r: 0.3 });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * PI; v.bloque(1.9, 0.8, 0.5, AMBAR, { x: sin(a) * 11.5, y: 39.6, z: cos(a) * 11.5, ry: a, r: 0.2 }); }
  // El emblema: un cuatro en su círculo.
  m.cil(6.2, 6.2, 1.2, NOCHE, { y: 28.8, z: 6.9, rx: PI / 2, n: 36 });
  v.pon(new T.TorusGeometry(5.6, 0.55, 10, 40), CIAN, { y: 28.8, z: 7.6 });
  v.en({ y: 28.8, z: 7.5, s: 0.36 }, () => corta(v, [[1.5, 11], [6, 11], [6, -1.5], [9.5, -1.5], [9.5, -5.5], [6, -5.5], [6, -11], [1.2, -11], [1.2, -5.5], [-10, -5.5], [-10, -2]], 1.2, '#ffffff', {}));
  const g = new T.Group(), orbita = new T.Group(), e = new Modelo();
  e.pon(new T.TorusGeometry(10.5, 0.34, 8, 60), CIAN, { rx: PI / 2 });
  const aro = new T.Mesh(e.geometria(), luz()), grano = new T.Mesh(new T.SphereGeometry(1.25, 14, 10), new T.MeshBasicMaterial({ color: '#fffbd0', fog: false }));
  orbita.add(aro, grano);
  orbita.position.y = 51.4;
  orbita.rotation.set(0.12, 0, -0.26);
  g.add(new T.Mesh(m.geometria(), mate()), new T.Mesh(v.geometria(), luz()), orbita);
  return { g, mueve: (t) => { grano.position.set(cos(t * 1.05) * 10.5, 0, sin(t * 1.05) * 10.5); } };
}

/** Una torre redonda con su almena, su techo de aguja y su banderín. */
function torreon(m, v, x, z, r, h, aguja, bandera = false) {
  m.cil(r * 1.12, r, h, [PIEDRA2, PIEDRA], { x, y: h / 2, z, n: 18 }).cil(r * 1.05, r * 1.3, r * 0.55, PIEDRA, { x, y: h + r * 0.2, z, n: 18 });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; m.bloque(r * 0.42, r * 0.5, r * 0.3, PIEDRA, { x: x + sin(a) * r * 1.16, y: h + r * 0.68, z: z + cos(a) * r * 1.16, ry: a, r: 0.1 }); }
  m.cil(r * 1.18, 0.12, aguja, TECHO, { x, y: h + r * 0.45 + aguja / 2, z, n: 18 }).esfera(0.5, ORO, { x, y: h + r * 0.45 + aguja, z, n: 10 });
  for (let j = 0; j * 5 + 4 < h - 2; j++) for (const a of [-0.5, 0.45]) v.bloque(r * 0.26, r * 0.55, 0.5, (j + (a > 0)) % 2 ? VERDE : AMBAR, { x: x + sin(a) * r * 1.05, y: 5 + j * 5, z: z + cos(a) * r * 1.05, ry: a, r: 0.12 });
  if (bandera) {
    const y = h + r * 0.45 + aguja;
    m.cil(0.22, 0.22, 5, ORO, { x, y: y + 2.4, z, n: 8 });
    corta(m, [[0, 2], [6.4, 1.5], [4.6, 0], [6.4, -1.5], [0, -1.6]], 0.3, '#35c98a', { x: x + 0.2, y: y + 3.2, z });
  }
}
/** El castillo: el peñasco, la muralla con su puerta encendida y siete torres de alturas distintas. */
function castillo() {
  const m = new Modelo(), v = new Modelo();
  penasco(m, 25, 13, 12, { sz: 0.8 });
  m.en({ y: 10.6 }, () => v.en({ y: 10.6 }, () => {
    m.bloque(34, 9, 4, [PIEDRA2, PIEDRA], { y: 4.4, z: 9, r: 0.5 });
    for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) m.bloque(1.3, 1.5, 4.2, PIEDRA, { x: i * 2.25, y: 9.6, z: 9, r: 0.2 });
    // La puerta: el arco de piedra, la luz verde de dentro y el rastrillo.
    m.bloque(10.5, 13, 5.4, PIEDRA, { y: 6.4, z: 9.4, r: 0.6 }).bloque(11.6, 1.4, 6, PIEDRA2, { y: 13.4, z: 9.4, r: 0.4 });
    const arco = new T.Shape(); arco.moveTo(-3, 0); arco.lineTo(3, 0); arco.lineTo(3, 5); arco.absarc(0, 5, 3, 0, PI); arco.lineTo(-3, 0);
    v.placa(arco, 0.3, VERDE, { z: 12.1 });
    for (const x of [-1.5, 0, 1.5]) m.bloque(0.34, 7.6, 0.3, NOCHE, { x, y: 3.9, z: 12.6, r: 0.1 });
    for (const y of [2, 4.4]) m.bloque(5.8, 0.34, 0.3, NOCHE, { y, z: 12.6, r: 0.1 });
    m.bloque(20, 18, 11, [PIEDRA2, PIEDRA], { y: 9, z: 0, r: 0.7 }).bloque(13, 12, 10, [PIEDRA, '#94a3a0'], { y: 22, z: -1, r: 0.7 });
    m.cil(9.6, 0.4, 11, TECHO, { y: 33.4, z: -1, n: 4, ry: PI / 4 });
    for (const [x, y] of [[-6.5, 11], [-3, 14.5], [3, 14.5], [6.5, 11]]) v.bloque(1.3, 2.4, 0.5, x * y > 0 ? AMBAR : VERDE, { x, y: y + 2, z: 5.7, r: 0.3 });
    for (const x of [-3.4, 0, 3.4]) v.bloque(1.2, 3, 0.5, x ? VERDE : AMBAR, { x, y: 23, z: 4.2, r: 0.3 });
    torreon(m, v, -16.5, 8, 3.5, 14, 11);
    torreon(m, v, 16.5, 8, 3.5, 12, 10);
    torreon(m, v, -10.5, 2, 3.2, 24, 13, true);
    torreon(m, v, 10.8, 1, 3.6, 28, 15);
    torreon(m, v, 0, -5, 4, 36, 18, true);
    torreon(m, v, -17, -6, 2.8, 19, 10);
    torreon(m, v, 18, -6, 2.8, 20, 11);
  }));
  const g = new T.Group();
  g.add(new T.Mesh(m.geometria(), mate()), new T.Mesh(v.geometria(), luz()));
  return g;
}

/** El portal: un mundo a oscuras con el filo encendido, su grieta de luz, los dos anillos y el resplandor de detrás. Radio 1. */
function portal() {
  const g = new T.Group();
  const mundo = new T.Mesh(new T.SphereGeometry(1, 64, 44), new T.ShaderMaterial({
    uniforms: { uTiempo: U.uTiempo },
    vertexShader: 'varying vec3 vN, vP; void main(){ vN = normalize(normalMatrix*normal); vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: /* glsl */ `varying vec3 vN, vP; uniform float uTiempo;
      float quiebra(vec2 p, float s){ float y = .30*sin(p.x*4.1 + s) + .16*sin(p.x*9.7 + s*2.3) + .07*sin(p.x*21. + s*3.7); return abs(p.y - y*.8); }
      void main(){
        vec3 n = normalize(vN); float borde = 1. - max(n.z, 0.);
        vec3 c = mix(vec3(.012, .035, .085), vec3(.025, .10, .17), .5 + .5*n.y);
        c += vec3(.02, .07, .10)*smoothstep(.45, .55, sin(vP.x*5. + 2.*sin(vP.y*4.))*.5 + .5)*.6;
        float filo = max(dot(n, normalize(vec3(.62, -.62, .30))), 0.);
        c += vec3(1., .93, .62)*smoothstep(.80, .97, filo)*smoothstep(.30, .75, borde)*1.25;
        c += vec3(.25, .95, .80)*pow(borde, 2.6)*.85;
        float q = quiebra(vP.xy*vec2(1., 1.) + vec2(0., -.05), 1.7), late = .82 + .18*sin(uTiempo*.8);
        c += (vec3(.55, 1., .92)*smoothstep(.030, .0, q) + vec3(.10, .60, .62)*smoothstep(.17, .0, q))*late*step(0., vP.z);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  const halo = new T.Mesh(new T.PlaneGeometry(7.6, 7.6), new T.ShaderMaterial({
    ...suma, uniforms: { uTiempo: U.uTiempo },
    vertexShader: 'varying vec2 vU; void main(){ vU = (uv - .5)*7.6; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uTiempo;
      void main(){ float r = length(vU), k = exp(-max(r - .9, 0.)*1.25)*smoothstep(3.8, 1.6, r); gl_FragColor = vec4(mix(vec3(.05, .40, .42), vec3(.30, .95, .80), exp(-max(r - 1., 0.)*4.))*k*(.52 + .05*sin(uTiempo*.6)), 0.); }`,
  }));
  halo.position.z = -0.9;
  const anillo = (R, a, color, fuerza) => new T.Mesh(new T.TorusGeometry(R, a, 8, 120), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(fuerza), fog: false }));
  const aros = new T.Group(), uno = anillo(1.72, 0.022, '#9ffbe8', 1.2), dos = anillo(1.54, 0.012, '#ffe7a4', 1.1);
  aros.add(uno, dos);
  aros.rotation.set(1.24, 0.36, 0);
  const chispa = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), new T.MeshBasicMaterial({ color: '#fffbe0', fog: false }));
  aros.add(chispa);
  g.add(halo, mundo, aros);
  return { g, mueve(t) { mundo.rotation.y = t * 0.035; chispa.position.set(cos(t * 0.35) * 1.72, sin(t * 0.35) * 1.72, 0); } };
}

/** Las tres piezas en su sitio del valle. En un teléfono de pie, `coloca` recibe cómo ir de un punto de la pantalla (de 0 a 1, o contado desde la cumbre) y una distancia a un punto del valle. */
export function incursion() {
  const G = new T.Group(), a = torre(), b = castillo(), c = portal();
  const sitio = (o, px, d, y, s, ry = 0) => { const p = rayo(px, 400, d); o.position.set(p.x, y, p.z); o.scale.setScalar(s); o.rotation.y = ry; };
  G.add(a.g, b, c.g);
  G.traverse((o) => { o.frustumCulled = false; });
  return {
    grupo: G,
    coloca(alto) {
      if (alto) {
        // De pie: cada uno junto a una orilla de la pantalla, y el portal, a la derecha de la cumbre. La torre, algo hundida: así su «4» queda por debajo del rótulo de la parada.
        const [p, q, r] = [alto(0.06, 0.5, 600), alto(0.93, 0.5, 600), alto(0.3, -0.012, 420, true)];
        a.g.position.set(p.x, -15, p.z); b.position.set(q.x, -1, q.z); c.g.position.copy(r);
        a.g.scale.setScalar(1.3); b.scale.setScalar(1); c.g.scale.setScalar(12.5);
        return;
      }
      sitio(a.g, 168, 600, -1, 1.3, 0.2);
      sitio(b, 1650, 600, -1, 1.15, -0.2);
      c.g.position.copy(rayo(930, 176, 900));
      c.g.scale.setScalar(33);
    },
    mueve(t) { a.mueve(t); c.mueve(t); },
  };
}
