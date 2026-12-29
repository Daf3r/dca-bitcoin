// (808) El recuerdo, a la manera del reino: es un libro. Sus hojas pasan hacia atrás y tapan la pantalla (aire-viva.js: CUBRE); por el camino suben huellas de estrella, y en la ladera se alza el libro abierto
// en su atril de piedra, que pasa sus últimas hojas y escribe con tinta la fecha y lo que pasó. Qué es cada cosa, en ../recuerdo-mundo.js.
import * as T from 'three';
import { LETRAS } from './aire-viva.js';
import { brasa, deLejos } from './brasa.js';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { plantado } from './plantado.js';
import { emblema, golpe } from './sello.js';
import { enLargo, largos } from './terreno.js';
import { Modelo, paso, semilla, tope } from './util.js';

const { abs, cos, floor, max, min, PI, sin } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>', ORO = '#e2ad45', PIEDRA = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'];
/** El camino se apaga desde hoy hacia abajo: las huellas se levantan una por una. */
export const ATRAS = 'camino';
/** Medio ancho y medio alto de lo escrito; y la curva de las hojas: se hunden en el lomo y caen hacia la orilla. */
const W = 9.6, H = 5.25, curva = (/** @type {number} */ a) => 0.22 + 1.05 * Math.sqrt(a) * (1 - 0.62 * a);

/** En dos renglones, si tiene más de una palabra: lo más parejo que se pueda. @param {string} x */
function enDos(x) {
  const p = x.split(' '), cortes = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]);
  return cortes.sort((a, b) => max(...a.map((q) => q.length)) - max(...b.map((q) => q.length)))[0] ?? [x];
}
/** Las dos hojas abiertas: a la izquierda la fecha, a la derecha lo que pasó. `papel`, sin las letras; `tinta`, solo ellas. */
function lienzos(/** @type {string} */ titulo, /** @type {string} */ fecha, meta = false) {
  const an = 2048, al = 1120, hace = () => { const c = Object.assign(document.createElement('canvas'), { width: an, height: al }); return [c, c.getContext('2d')]; }, [papel, p] = /** @type {any} */ (hace()), [tinta, k] = /** @type {any} */ (hace()), az = semilla(1008), letra = (/** @type {number} */ w, /** @type {number} */ n) => `${w} ${n}px ${LETRAS.fuente}, "${LETRAS.fuente} reserva", serif`;
  p.fillStyle = '#f6e9c9';
  p.fillRect(0, 0, an, al);
  for (let i = 0; i < 46; i++) { const x = az() * an, y = az() * al, r = 60 + az() * 220, g = p.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 3 ? 'rgba(214, 170, 104, .10)' : 'rgba(255, 252, 240, .22)'); g.addColorStop(1, 'rgba(214, 170, 104, 0)'); p.fillStyle = g; p.fillRect(0, 0, an, al); }
  // El lomo y las orillas, más oscuros.
  const s = p.createLinearGradient(0, 0, an, 0);
  for (const [q, a] of [[0, 0.42], [0.05, 0], [0.42, 0], [0.485, 0.34], [0.5, 0.75], [0.515, 0.34], [0.58, 0], [0.95, 0], [1, 0.42]]) s.addColorStop(q, `rgba(122, 78, 38, ${a})`);
  p.fillStyle = s;
  p.fillRect(0, 0, an, al);
  for (const x0 of [0, 1024]) {
    p.strokeStyle = '#b9822c';
    for (const [d, w] of [[62, 9], [84, 3]]) { p.lineWidth = w; p.strokeRect(x0 + d + (x0 ? 14 : 0), d, 1024 - 2 * d - 14, al - 2 * d); }
    for (const [x, y] of [[73, 73], [937, 73], [73, al - 73], [937, al - 73]]) { p.beginPath(); p.arc(x0 + x + (x0 ? 14 : 0), y, 30, 0, 7); p.lineWidth = 6; p.stroke(); }
  }
  // Un castillito sobre la fecha y una estrella sobre lo que pasó; abajo, un renglón que se riza.
  p.fillStyle = '#5b3f86';
  for (const [x, w, h] of [[455, 44, 96], [545, 44, 96], [500, 58, 140]]) { p.fillRect(x - w / 2, 330 - h, w, h); p.beginPath(); p.moveTo(x - w * 0.66, 330 - h); p.lineTo(x, 330 - h - w * 1.05); p.lineTo(x + w * 0.66, 330 - h); p.fill(); }
  p.beginPath();
  for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, r = i % 2 ? 36 : 84; p.lineTo(1550 + cos(a) * r, 236 + sin(a) * r); }
  p.fillStyle = '#c98f2c';
  p.fill();
  p.lineCap = 'round';
  p.strokeStyle = '#8a5fb0';
  p.lineWidth = 6;
  for (const x of meta ? [500] : [500, 1550]) for (const d of [-1, 1]) { p.beginPath(); p.moveTo(x + d * 22, 925); p.bezierCurveTo(x + d * 130, 860, x + d * 190, 985, x + d * 280, 915); p.stroke(); p.beginPath(); p.arc(x, 922, 11, 0, 7); p.stroke(); }
  k.textAlign = 'center';
  for (const [x, texto, w, n0, tono] of /** @type {[number, string, number, number, string][]} */ ([[500, fecha, 640, 176, '#4a2f12'], [1550, titulo, 760, 250, '#3a1560']])) {
    const l = enDos(texto);
    k.font = letra(w, 100);
    const n = min(n0, (100 * 790) / max(...l.map((q) => k.measureText(q).width))), y0 = (meta && x > 1024 ? 570 : 620) - ((l.length - 1) * n * 1.08) / 2 + n * 0.32;
    k.font = letra(w, n);
    k.fillStyle = tono;
    l.forEach((q, i) => k.fillText(q, x, y0 + i * n * 1.08));
  }
  return { papel, tinta };
}

/** El libro en su atril. @param {string} titulo @param {string} fecha @param {any} v @param {any} de lo que presta tele-viva.js */
export function rotulo(titulo, fecha, v, { letras, clase = 'primera' }) {
  const meta = clase !== 'primera', { papel, tinta } = lienzos(titulo, fecha, meta), mapa = new T.CanvasTexture(papel), L = letras(titulo, fecha, v.altoPunto, { lienzo: tinta, toca: true, tinta: -1, hondo: (/** @type {number} */ x) => curva(abs(x)) / W + 0.012 });
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const claro = { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.02, .96, .84), .55);' }, piedra = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(.55, .42, .75)*(.10 + uFaroles*.25);' }), hojas = mate({ map: mapa, vertexColors: false }, claro), suelta = mate({ map: mapa, vertexColors: false, side: T.DoubleSide }, claro), luz = brillo({ vertexColors: true, fuerza: 1.3 });
  L.scale.setScalar(W);
  // La hoja que pasa: una sola, y da varias vueltas.
  const N = 14, g = new T.PlaneGeometry(W - 0.3, 2 * H - 0.3, N, 1), P = g.attributes.position, pasa = new T.Mesh(g, suelta);
  for (let i = 0, q = g.attributes.uv; i < q.count; i++) q.setX(i, 0.5 - 0.5 * q.getX(i)); // la misma hoja que está debajo: con su marco y su castillo
  pasa.visible = false;
  pasa.frustumCulled = false;
  /** `u` de su vuelta, de 0 (a la izquierda) a 1 (a la derecha): hacia atrás. */
  function dobla(/** @type {number} */ u) {
    const e = u * u * (3 - 2 * u), a = PI * (1 - e);
    let x = 0, z = 0.25;
    for (let i = 0; i <= N; i++) {
      const w = i / N, q = a + 0.9 * sin(PI * e) * (w - 0.35) * (1 - w * 0.4);
      for (const j of [i, i + N + 1]) { P.setX(j, x); P.setZ(j, max(z, curva(min(1, abs(x) / W)) + 0.05)); }
      x += (cos(q) * (W - 0.3)) / N;
      z += (sin(q) * (W - 0.3)) / N;
    }
    P.needsUpdate = true;
    g.computeVertexNormals();
  }
  function arma(/** @type {number[]} */ [, baja]) {
    const m = new Modelo(), q = new Modelo(), az = semilla(1009), lib = { rx: -0.09 };
    m.en(lib, (/** @type {any} */ o) => {
      // Las pastas, con sus cantoneras de oro, y el taco de hojas.
      for (const s of [-1, 1]) {
        o.bloque(W + 0.75, 2 * H + 1.1, 0.36, '#4b2a78', { x: s * (W + 0.75) / 2, z: -0.5, r: 0.12 });
        for (const y of [-1, 1]) o.bloque(1.7, 1.7, 0.46, ORO, { x: s * (W - 0.05), y: y * (H - 0.25), z: -0.5, r: 0.1 }).esfera(0.28, '#8f7fe0', { x: s * (W - 0.1), y: y * (H - 0.3), z: -0.22, sz: 0.5, n: 10 });
        const f = new T.Shape(), n = 12;
        f.moveTo(0, -0.34);
        f.lineTo(s * W, -0.34);
        for (let i = n; i >= 0; i--) f.lineTo((s * W * i) / n, curva(i / n) - 0.02);
        o.placa(f, 2 * H, (/** @type {number} */ _x, /** @type {number} */ y) => (floor(y * 14) % 2 ? '#e9d6a8' : '#cdb27c'), { y: H, rx: PI / 2 });
      }
      o.cil(0.5, 0.5, 2 * H + 1.1, '#3b1f63', { z: -0.55, n: 14 });
    });
    // El atril: su repisa de madera con canto de oro, el capitel y el fuste de sillares hasta el suelo.
    const y0 = -H - 0.75;
    m.bloque(13.5, 0.7, 2.6, ['#6a4128', '#94603a'], { y: y0, z: 0.1, r: 0.14 }).bloque(13.7, 0.2, 2.8, ORO, { y: y0 + 0.28, z: 0.1, r: 0.05 }).bloque(12.2, 0.8, 0.4, '#7a4b2f', { y: y0 + 0.62, z: 1.2, r: 0.1 });
    m.bloque(6.2, 0.7, 2.7, PIEDRA[2], { y: y0 - 0.65, r: 0.12 }).bloque(4.8, 0.6, 2.4, PIEDRA[1], { y: y0 - 1.25, r: 0.1 });
    const largo = baja + y0 - 1.5, n = max(1, Math.round(largo / 1.15)), h = largo / n;
    for (let i = 0; i < n; i++) m.bloque(3.5 + (i % 2) * 0.24, h + 0.02, 2.0 + (i % 2) * 0.2, PIEDRA[(i * 3 + 1) % 4], { y: y0 - 1.55 - h * (i + 0.5), r: 0.14 });
    m.bloque(5.0, 0.8, 3.4, PIEDRA[1], { y: -baja + 0.75, r: 0.14 }).bloque(6.4, 0.9, 4.6, PIEDRA[3], { y: -baja + 0.1, r: 0.16 });
    // Dos velones en la repisa y, al pie, cristales que brillan.
    for (const s of [-1, 1]) {
      const x = s * 7.6, y = y0 - 0.2;
      m.cil(0.85, 0.5, 0.3, ORO, { x, y, z: 0.9, n: 14 }).cil(0.12, 0.12, 1.5, ORO, { x: s * 7.0, y: y + 0.1, z: 0.6, rz: PI / 2, n: 8 }).cil(0.36, 0.4, 1.9, '#fbf0d6', { x, y: y + 1.1, z: 0.9, n: 12 });
      q.esfera(0.3, '#ffd46a', { x, y: y + 2.5, z: 0.9, sy: 1.9, n: 10 });
      for (let i = 0; i < 4; i++) { const a = 1.0 + az() * 2.0, l = 1.3 + az() * 1.5; q.cil(0.02, 0.42, l, ['#b79bff', '#8fd6ff', '#e3b6ff'][i % 3], { x: s * (3.2 + i * 0.75), y: -baja + 0.35 + l * 0.42, z: 0.6 * sin(a), rz: s * (-0.12 - 0.16 * i), n: 6 }); }
    }
    const cuerpo = new T.Group(), hoja = new T.PlaneGeometry(2 * W, 2 * H, 48, 1), z = hoja.attributes.position;
    for (let i = 0; i < z.count; i++) z.setZ(i, curva(abs(z.getX(i)) / W) + 0.015);
    hoja.computeVertexNormals();
    const h1 = new T.Mesh(hoja, hojas);
    h1.rotation.x = lib.rx;
    cuerpo.add(new T.Mesh(/** @type {any} */ (m.geometria()), piedra), new T.Mesh(/** @type {any} */ (q.geometria()), luz), h1, halos([[-7.6, y0 + 2.4, 2.6, 2.3], [7.6, y0 + 2.4, 2.6, 2.3]], '#ffb95e', 0.9), halos([[-4.6, -baja + 1.6, 1.9, 2.6], [4.6, -baja + 1.6, 1.9, 2.6]], '#a07bff', 0.6));
    return cuerpo;
  }
  // Si fue una meta, la página se sella: cae el lacre, morado de tan rojo, y deja su figura.
  const lacre = new T.Group(), cae = golpe(0.55), LX = W * 0.513, LY = -H * 0.735, LZ = curva(0.513) + 0.08;
  if (meta) {
    const m = new Modelo(), f = new T.Shape();
    for (let i = 0; i <= 40; i++) { const a = (i * PI) / 20, r = 1.28 + 0.07 * sin(a * 5 + 1) + 0.05 * sin(a * 9); f.lineTo(cos(a) * r, sin(a) * r); }
    m.placa(f, 0.16, '#a3163a', { bisel: 0.09 }).cil(1.02, 1.02, 0.12, '#7d0f2d', { z: 0.27, rx: PI / 2, n: 30 }).cil(0.92, 0.92, 0.14, '#b81f45', { z: 0.27, rx: PI / 2, n: 30 });
    emblema(m, clase, { x: clase === 'campamento' ? -0.05 : 0, y: -0.02, z: 0.30, s: 0.84, tono: '#ffd36b', claro: '#fff0c4' });
    lacre.add(new T.Mesh(/** @type {any} */ (m.geometria()), piedra));
  }
  const G = plantado({
    medio: 0.28, alto: 0.60, P: 5, arma, listo: (sale) => L.desde(sale),
    asoma(va, fuera, t) {
      // Cuatro hojas hacia atrás, y ya en la suya se escribe sola. Al irse, pasa una hacia adelante.
      const w = va * 9, i = floor(w), va1 = fuera > 0 ? 1 - tope(fuera / 0.45) : w - i;
      pasa.visible = (i < 4 && va > 0.001 && !fuera) || (fuera > 0 && fuera < 0.45);
      if (pasa.visible) dobla(va1);
      L.pon(1 - (1 - tope((va - 0.40) / 0.6)) ** 1.5, tope(fuera / 0.3), t);
      const s = cae(va, fuera, t), b = 1 - s;
      lacre.visible = s > 0;
      lacre.position.set(LX, LY, LZ + 5 * b * b);
      lacre.scale.setScalar(max(0.001, tope(s * 4) * (1 + 0.8 * b * b) * (1 + 0.10 * sin(PI * tope((s - 0.7) / 0.3)))));
      lacre.rotation.z = -0.12 + 0.5 * b * b;
    },
  }), hoja = new T.Group();
  hoja.rotation.x = -0.09;
  hoja.add(L, pasa, lacre);
  G.add(hoja);
  return Object.assign(G, { destruye() { G.quita(); L.destruye(); g.dispose(); lacre.traverse((/** @type {any} */ o) => o.geometry?.dispose()); mapa.dispose(); for (const o of [piedra, hojas, suelta, luz]) o.dispose(); G.removeFromParent(); } });
}

/** Lo que sube por el camino: huellas de osito hechas de luz, que se encienden de una en una, con la estrella que las va dejando adelante. */
export function sube(/** @type {any} */ v) {
  const G = new T.Group(), L = largos.at(-1), CADA = 1.75, N = floor(L / CADA), estrella = brasa(v), u = { uHasta: { value: 0 }, uQueda: { value: 0 }, uT: { value: 0 }, uGordo: { value: 1 } }, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), M = new Float32Array(N * 16), dato = new Float32Array(N * 2), m4 = new T.Matrix4(), f = new T.Vector3(), r = new T.Vector3(), n = new T.Vector3(), arriba = new T.Vector3(0, 1, 0);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  for (let i = 0; i < N; i++) {
    const s = (i + 0.7) * CADA, a = enLargo(max(0, s - 0.7)).p, b = enLargo(min(L, s + 0.7)).p, lado = i % 2 ? 1 : -1, p = a.clone().lerp(b, 0.5);
    f.subVectors(b, a).normalize();
    r.crossVectors(f, arriba).normalize();
    n.crossVectors(r, f);
    m4.makeBasis(r.clone().multiplyScalar(2.1), f.clone().multiplyScalar(2.1), n).setPosition(p.addScaledVector(r, lado * 0.56).addScaledVector(n, 0.22));
    m4.toArray(M, i * 16);
    dato.set([s, i * 2.4], i * 2);
  }
  g.setAttribute('dato', new T.InstancedBufferAttribute(dato, 2));
  g.instanceCount = N;
  // Un `mat4` por copia, en cuatro columnas.
  const ib = new T.InstancedInterleavedBuffer(M, 16);
  for (let i = 0; i < 4; i++) g.setAttribute(`m${i}`, new T.InterleavedBufferAttribute(ib, 4, i * 4));
  const huellas = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: u,
    vertexShader: `attribute vec4 m0, m1, m2, m3; attribute vec2 dato; uniform float uHasta, uQueda, uT, uGordo; varying vec2 vP; varying float vA, vN;
      void main(){ float d = uHasta - dato.x, nace = smoothstep(0., 1.6, d), nueva = exp(-max(d, 0.)*.22); vP = position.xy*2.; vN = nueva;
        vA = nace*uQueda*(.86 + .14*sin(uT*2.1 + dato.y)); float k = uGordo*nace*(1. + .55*nueva*(1. - nace) + .22*nueva);
        gl_Position = projectionMatrix*viewMatrix*mat4(m0, m1, m2, m3)*vec4(position.xy*k, 0., 1.); }`,
    fragmentShader: `varying vec2 vP; varying float vA, vN; float o(vec2 p, vec2 c, vec2 r){ return length((p - c)/r); }
      void main(){ vec2 p = vec2(abs(vP.x), vP.y); float d = min(o(p, vec2(0., -.22), vec2(.42, .34)), min(o(p, vec2(.50, .10), vec2(.17, .22)), o(p, vec2(.20, .42), vec2(.17, .23)))), pinta = 1. - smoothstep(.86, 1.04, d), halo = exp(-max(d - .8, 0.)*2.6)*.38*(1. - smoothstep(.72, 1., length(vP)));
        // Nacen blancas de tan encendidas y se quedan moradas, con su orilla de luz, sobre el oro del camino.
        vec3 c = mix(vec3(.36, .16, .80), vec3(.66, .42, 1.12), smoothstep(.95, .30, d)); c = mix(c, vec3(1.6, 1.4, 1.1), min(vN*1.25, 1.)*.85);
        gl_FragColor = vec4(mix(vec3(.95, .80, 1.25), c, pinta), max(pinta*.94, halo*1.25)*vA); ${FIN} }`,
  }));
  huellas.frustumCulled = huellas.visible = false;
  huellas.renderOrder = 20;
  huellas.layers.set(1);
  const mide = deLejos(huellas, 1.9);
  G.add(huellas, estrella);
  return Object.assign(G, {
    /** `queda`: cuánto alumbran las que ya se dieron, aunque la estrella se haya ido. */
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0) {
      estrella.pon(s, brilla, t);
      huellas.visible = queda > 0.002;
      u.uHasta.value = s;
      u.uGordo.value = mide(enLargo(max(0, s)).p);
      u.uQueda.value = queda;
      u.uT.value = t;
    },
    destruye() { estrella.destruye(); G.removeFromParent(); g.dispose(); huellas.material.dispose(); },
  });
}
