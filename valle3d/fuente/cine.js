// (585) La noche de cine: la sábana, el proyector que gira el osezno y lo que se proyecta. En la app pasan la película del libro: la montaña en
// chiquito, con el sendero que se enciende desde la primera compra, al paso que de verdad llevó, y «Tú» subiendo. Llega como alturas de 0 a 1
// (app/static/cine-del-valle.js): ni una cifra, ni aquí ni en la sábana. Sin libro (el Modo ambiental, un pase de visita), las sombras de siempre.
import * as T from 'three';
import { halos } from './camino.js';
import { aLienzo, puntosDe } from './encuadre.js';
import { arma, enCapa } from './enseres.js';
import { MONTE, RIO } from './geometria.js';
import { TOMA as V } from './gestos.js';
import { U } from './materiales.js';
import { PISO } from './pueblo.js';
import { camino, enCamino, largos, PARADAS } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, floor, max, min } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** De frente y más cerca, para que la película se vea por encima de los que están de espaldas. */
export const MIRADOR_CINE = { p: [-32.5, 7.6, 123.5], o: [-32.7, 4.7, 98.9], fov: 35 };
const W = 7.6, H = 4.3, SABANA = [-33.2, 98.9], ABAJO = 2.5;

// ── La película: cuarenta segundos y vuelta a empezar ──
const PELI = 40, ABRE = [0.2, 2], PRIMERA = 3, SUBE = [3.2, 25], CIERRA = [33.4, 35.2], CORAZON = [35.6, 38.6];
/** De la escena (1920 × 1080) a la sábana. */
const K = H / 890, aSabana = ([x, y]) => [(x - 1130) * K, (868 - y) * K];
/** Lo que se dibuja: todo plano, en una sola malla. `clase`: 0 lo que es, 1 el cielo, 2 el sendero, 3 un farol, 4 «Tú», 5 una ventana, 6 una bandera, 7 una chispa, 8 una nube. */
function lamina() {
  const p = [], c = [], k = [], q = [], C = new T.Color();
  const v = (x, y, color, clase, a = 0, u = 0, w = 0) => { p.push(x, y, 0); C.set(color); c.push(C.r, C.g, C.b); k.push(clase, a); q.push(u, w); };
  const L = {
    /** Un dibujo cerrado de un color, o de dos según lo alto que esté cada punto. */
    forma(puntos, color, { clase = 0, a = 0, arriba = '' } = {}) {
      const f = new T.ShapeGeometry(new T.Shape(puntos.map(([x, y]) => new T.Vector2(x, y)))).toNonIndexed(), o = f.attributes.position, ys = puntos.map((n) => n[1]), y0 = min(...ys), y1 = max(...ys), A = new T.Color(color), B = new T.Color(arriba || color);
      for (let i = 0; i < o.count; i++) v(o.getX(i), o.getY(i), new T.Color().lerpColors(A, B, (o.getY(i) - y0) / (y1 - y0 || 1)), clase, a);
      return L;
    },
    /** Una cinta por esos puntos, con lo ancho y lo que cada uno lleva andado. */
    cinta(puntos, ancho, color, clase, a = () => 0) {
      const lado = puntos.map((n, i) => { const m = puntos[max(0, i - 1)], s = puntos[min(puntos.length - 1, i + 1)], l = Math.hypot(s[0] - m[0], s[1] - m[1]) || 1; return [-(s[1] - m[1]) / l, (s[0] - m[0]) / l]; });
      for (let i = 1; i < puntos.length; i++) for (const [j, s] of [[i - 1, -1], [i, -1], [i, 1], [i - 1, -1], [i, 1], [i - 1, 1]]) { const w = ancho(j) / 2; v(puntos[j][0] + lado[j][0] * w * s, puntos[j][1] + lado[j][1] * w * s, color, clase, a(j), 0, s); }
      return L;
    },
    /** Un cuadrito con sus medidas de -1 a 1, para lo que se pinta redondo o se mueve. */
    punto(x, y, r, color, clase, a = 0) { for (const [m, n] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) v(x + m * r, y + n * r, color, clase, a, m, n); return L; },
    redondo(x, y, rx, ry, color, clase, a = 0, n = 22) { for (let i = 0; i < n; i++) { const [g, h] = [(i / n) * 2 * PI, ((i + 1) / n) * 2 * PI]; v(x, y, color, clase, a); v(x + cos(g) * rx, y + sin(g) * ry, color, clase, a); v(x + cos(h) * rx, y + sin(h) * ry, color, clase, a); } return L; },
    geometria() {
      const g = new T.BufferGeometry();
      for (const [n, l, d] of [['position', p, 3], ['color', c, 3], ['k', k, 2], ['q', q, 2]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(l), d));
      return g;
    },
  };
  return L;
}
/** El sendero de verdad, visto desde la portada, con los metros que lleva andados cada punto. */
const SENDERO = camino.map((n, i) => ({ p: aSabana(aLienzo(n.p)), s: largos[i] })), TODO = largos.at(-1);
const enSendero = (s) => { let i = 1; while (i < SENDERO.length - 1 && SENDERO[i].s < s) i++; const a = SENDERO[i - 1], b = SENDERO[i], f = tope((s - a.s) / (b.s - a.s || 1)); return [mezcla(a.p[0], b.p[0], f), mezcla(a.p[1], b.p[1], f)]; };
function dibujos() {
  const L = lamina(), az = semilla(41), monte = puntosDe(MONTE).slice(0, -2).map(aSabana), cumbre = monte.reduce((a, b) => (b[1] > a[1] ? b : a));
  L.forma([[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]], '#ffffff', { clase: 1 });
  for (const [x, y, r] of [[-2.7, 3.3, 0.3], [2.9, 2.8, 0.26], [-0.9, 3.8, 0.2]]) for (const [dx, dy, e] of [[0, 0, 1], [-1.1, -0.18, 0.66], [1.15, -0.14, 0.74], [2, -0.3, 0.42]]) L.redondo(x + dx * r, y + dy * r, r * e * 1.25, r * e * 0.78, '#ffffff', 8, x);
  for (const [y, h, f, color, arriba] of [[0.75, 0.42, 1.3, '#9db7c4', '#c4d6dc'], [0.45, 0.3, 2.3, '#7fa39a', '#a6c4b4']]) L.forma([[-W / 2, 0], ...Array.from({ length: 41 }, (_, i) => { const x = -W / 2 + (i / 40) * W; return [x, y + h * (sin(x * f + 1) * 0.6 + sin(x * f * 2.3) * 0.3)]; }), [W / 2, 0]], color, { arriba });
  // La montaña, su lado de sombra y la nieve.
  const dentro = (l) => l.map(([x, y]) => [tope(x, -W / 2, W / 2), max(0, y)]);
  L.forma(dentro([...monte, [W / 2, 0], [-W / 2, 0]]), '#5f9a5c', { arriba: '#93a1b4' });
  const pico = monte.indexOf(cumbre);
  L.forma(dentro([...monte.slice(pico), [W / 2, 0], [cumbre[0] + 1.1, 0], [cumbre[0] + 0.5, 1.1], [cumbre[0] + 0.32, 2.05], [cumbre[0] + 0.06, 2.95]]), '#4a8052', { arriba: '#74829c' });
  const nieve = 2.72, borde = monte.filter((n) => n[1] > nieve), [a, b] = [borde[0], borde.at(-1)];
  L.forma([...borde, ...Array.from({ length: 9 }, (_, i) => [mezcla(b[0], a[0], (i + 1) / 10), nieve - (i % 2 ? -0.16 : 0.2) + 0.05 * az()])], '#e6eef6', { arriba: '#ffffff' });
  const rio = puntosDe(RIO.match(/^M[^L]*/)[0]).map(aSabana);
  L.cinta(rio, (i) => 0.03 + 0.07 * (i / rio.length), '#a9dcf0', 0);
  // Pinos, casitas y la iglesia: el pueblo de donde se sale.
  for (let i = 0, puestos = 0; i < 400 && puestos < 62; i++) {
    const x = -2.6 + az() * 5.6, y = 0.1 + az() * 2, r = 0.09 + 0.05 * az(), k = monte.findIndex((n) => n[0] > x), techo = k > 0 ? monte[k][1] : 0;
    if (y > techo - 0.35 || SENDERO.some(({ p }) => Math.hypot(p[0] - x, (p[1] - y) * 0.8) < 0.2) || rio.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.16)) continue;
    puestos++;
    L.forma([[x - r, y], [x + r, y], [x, y + r * 2.6]], '#2f6b4c', { arriba: '#3f8a5c' });
  }
  L.forma([[-W / 2, 0], [-W / 2, 0.34], ...Array.from({ length: 13 }, (_, i) => [-W / 2 + ((i + 1) / 13) * W, 0.24 + 0.07 * sin(i * 1.1)]), [W / 2, 0]], '#7fae5a', { arriba: '#9cc46c' });
  const casa = (x, w, h, pared, teja) => { L.forma([[x, 0.2], [x + w, 0.2], [x + w, 0.2 + h], [x, 0.2 + h]], pared).forma([[x - 0.05, 0.2 + h], [x + w + 0.05, 0.2 + h], [x + w - 0.06, 0.38 + h], [x + 0.06, 0.38 + h]], teja); L.forma([[x + w * 0.3, 0.2 + h * 0.3], [x + w * 0.7, 0.2 + h * 0.3], [x + w * 0.7, 0.2 + h * 0.8], [x + w * 0.3, 0.2 + h * 0.8]], '#ffd27a', { clase: 5 }); };
  casa(-3.42, 0.3, 0.24, '#e9dcc0', '#c9572f'); casa(-3.06, 0.34, 0.28, '#6fb0c8', '#d2623a'); casa(-2.66, 0.3, 0.22, '#f0c86a', '#c9572f');
  L.forma([[-3.72, 0.2], [-3.5, 0.2], [-3.5, 0.8], [-3.61, 0.98], [-3.72, 0.8]], '#f4e9d2').forma([[-3.65, 0.56], [-3.57, 0.56], [-3.57, 0.7], [-3.65, 0.7]], '#ffd27a', { clase: 5 });
  return L;
}
/** Cada refugio tiene su bandera: sube cuando la luz llega. */
const refugios = (campos) => (campos >= 3 ? PARADAS.slice(1) : PARADAS.slice(4 - campos));
/** @param {{ a: number[], c: number }} peli las alturas del libro, de la primera compra a hoy a pasos iguales, y cuántos campamentos se ven */
function pelicula({ a, c }) {
  const L = dibujos(), andado = a.map((n) => enCamino(n, c).s), hasta = andado.at(-1), az = semilla(12);
  L.cinta(SENDERO.map((n) => n.p), (i) => mezcla(0.15, 0.075, SENDERO[i].s / TODO), '#ffffff', 2, (i) => SENDERO[i].s);
  for (const s of refugios(c)) { const [x, y] = enSendero(min(TODO, s)); L.forma([[x - 0.012, y], [x + 0.012, y], [x + 0.012, y + 0.42], [x - 0.012, y + 0.42]], '#6b4a30').forma([[x + 0.012, y + 0.42], [x + 0.3, y + 0.33], [x + 0.012, y + 0.23]], '#ff8a1f', { clase: 6, a: s }); }
  for (let s = 2.4; s < TODO - 1; s += 3.6) { const [x, y] = enSendero(s); L.punto(x, y + 0.1, 0.13 - 0.05 * (s / TODO), '#ffd98a', 3, s); }
  // «Tú», de blanco y con su gorra azul. Va por encima de todo, en el origen: el vaivén y el sitio los pone el sombreador.
  const T1 = (x, y, rx, ry, color) => L.redondo(x, y, rx, ry, color, 4, 0, 20);
  for (const s of [-1, 1]) T1(0.062 * s, 0.03, 0.05, 0.035, '#fffaf2');
  T1(0, 0.15, 0.115, 0.12, '#2f62b4');
  for (const s of [-1, 1]) T1(0.115 * s, 0.17, 0.036, 0.062, '#fffaf2');
  for (const s of [-1, 1]) { T1(0.115 * s, 0.415, 0.044, 0.044, '#fffaf2'); T1(0.115 * s, 0.415, 0.024, 0.024, '#f2a894'); }
  T1(0, 0.32, 0.15, 0.128, '#fffaf2');
  L.forma([[-0.15, 0.36], [-0.125, 0.43], [-0.06, 0.475], [0.06, 0.475], [0.125, 0.43], [0.15, 0.36]], '#2f62b4', { clase: 4 });
  for (const s of [-1, 1]) { T1(0.056 * s, 0.318, 0.017, 0.024, '#2a1512'); T1(0.1 * s, 0.278, 0.024, 0.016, '#f7a68e'); }
  T1(0, 0.282, 0.027, 0.019, '#2a1512');
  // Los cohetes del final: salen de cuatro puntos y se abren.
  for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) L.punto(0, 0, 0.055 + 0.03 * az(), ['#ffd45e', '#ff9ac0', '#9fe6ff', '#ffb04a'][j], 7, j + (i + 0.5) / 26);
  const uni = { ...U, uVa: { value: 0 }, uYo: { value: new T.Vector3(-9, -9, 0) }, uSol: { value: new T.Vector4(0, 0, 1, 0) }, uLuz: { value: new T.Vector3() }, uIris: { value: 0 }, uAma: { value: 0 }, uFiesta: { value: 0 } };
  const dib = new T.Mesh(L.geometria(), new T.ShaderMaterial({
    uniforms: uni, vertexShader: `attribute vec3 color; attribute vec2 k; attribute vec2 q; varying vec3 vC; varying vec2 vK, vQ, vP; uniform vec3 uYo; uniform float uVa, uFiesta, uTiempo;
      void main(){ vec3 p = position; float clase = k.x;
        if (clase == 4.) p.xy = 1.5*vec2(p.x*cos(uYo.z) - p.y*sin(uYo.z), p.x*sin(uYo.z) + p.y*cos(uYo.z)) + uYo.xy;
        if (clase == 6.) { float abre = smoothstep(k.y - 1.6, k.y - .2, uVa); p.y -= .19*(1. - abre); }
        if (clase == 7.) { float j = floor(k.y), f = fract(k.y)*6.2832, u = fract(uFiesta - j*.27), r = (1. - pow(1. - u, 3.))*(.62 + .1*sin(f*7.)); vec2 e = vec2(j == 0. ? -2.1 : j == 1. ? 1.9 : j == 2. ? -.9 : 2.9, 2.75 + .35*sin(j*2.4)); p.xy += e + vec2(cos(f), sin(f))*r - vec2(0., .5*u*u); }
        if (clase == 8.) p.x += mod(uTiempo*.12 + k.y + 6., 12.) - 6. - k.y;
        p.xy = clamp(p.xy, vec2(${(-W / 2).toFixed(2)}, 0.), vec2(${(W / 2).toFixed(2)}, ${H.toFixed(2)}));
        vC = color; vK = k; vQ = q; vP = p.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`,
    fragmentShader: `varying vec3 vC; varying vec2 vK, vQ, vP; uniform vec3 uYo, uLuz; uniform vec4 uSol; uniform float uTiempo, uVa, uIris, uAma, uFiesta;
      float grano(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }
      void main(){ float clase = floor(vK.x + .5), noche = uLuz.x, ocaso = uLuz.y, h = vP.y/${H.toFixed(2)}; vec3 c = vC, tinta = mix(mix(vec3(1.), vec3(1.05,.74,.60), ocaso), vec3(.27,.34,.62), noche);
        if (clase == 1.) { c = mix(mix(vec3(1.,.92,.74), vec3(.46,.76,.88), smoothstep(.05, .9, h)), mix(vec3(1.,.62,.34), vec3(.46,.36,.62), smoothstep(.1, .95, h)), ocaso); c = mix(c, mix(vec3(.20,.24,.50), vec3(.05,.08,.24), smoothstep(.1, .9, h)), noche);
          float s = distance(vP, uSol.xy); c = mix(c, vec3(1.,.95,.72), smoothstep(.27, .24, s)*uSol.z) + vec3(.34,.22,.08)*smoothstep(1.3, .2, s)*uSol.z*(1. - noche);
          vec2 e = floor(vP*7.), d = fract(vP*7.) - .5 - .3*vec2(grano(e + 3.), grano(e + 9.)); c += vec3(1.,.96,.82)*noche*step(.78, grano(e))*smoothstep(.10, .02, length(d))*(.65 + .35*sin(uTiempo*2.4 + grano(e)*40.))*smoothstep(.2, .45, h); }
        else if (clase == 2.) { float si = smoothstep(uVa + .4, uVa - 1.2, vK.y), punta = exp(-abs(vK.y - uVa)*.35)*step(vK.y, uVa + .4); c = mix(vec3(.42,.36,.34)*tinta, mix(vec3(1.,.72,.26), vec3(1.,.93,.62), smoothstep(.9, .1, abs(vQ.y))), si); c += vec3(.5,.34,.1)*punta + vec3(.16,.11,.02)*si*noche*(.5 + .5*sin(vK.y*.35 - uTiempo*3.)); }
        else if (clase == 3.) { float r = length(vQ), si = smoothstep(uVa + .2, uVa - .8, vK.y); if (r > 1. || si < .01) discard; float nace = exp(-max(0., uVa - vK.y)*.5); gl_FragColor = vec4(1., .86, .5, si*(smoothstep(.4, .28, r) + (.35 + .5*noche + .5*nace)*pow(1. - r, 2.)*.9)); if (distance(vP, uYo.xy + vec2(0., .33)) > uIris) discard; ${FIN} return; }
        else if (clase == 5.) c = mix(vec3(.36,.42,.46), vec3(1.,.80,.40), max(noche, ocaso*.6));
        else if (clase == 6.) { if (uVa < vK.y - 1.5) discard; c = mix(c, c*vec3(.8,.72,.8), noche*.5); }
        else if (clase == 7.) { float u = fract(uFiesta - floor(vK.y)*.27), r = length(vQ); if (uFiesta <= 0. || uFiesta < floor(vK.y)*.27 || r > 1.) discard; gl_FragColor = vec4(mix(vC, vec3(1.), .5*pow(1. - r, 2.))*1.15, smoothstep(1., .35, r)*(1. - u*u*u)); if (distance(vP, uYo.xy + vec2(0., .33)) > uIris) discard; ${FIN} return; }
        else if (clase == 8.) c = mix(mix(vec3(1.,.99,.95), vec3(1.,.80,.66), ocaso), vec3(.24,.28,.50), noche);
        else if (clase == 4.) c = mix(c, c*vec3(.86,.86,1.), noche*.5);
        else c *= tinta;
        // El corazón de los últimos segundos y el iris que abre y cierra, como en las películas viejas.
        float ojo = distance(vP, uYo.xy + vec2(0., .33)); c = mix(c, vec3(.035,.03,.05), smoothstep(uIris - .03, uIris, ojo));
        vec2 w = (vP - vec2(0., ${(H / 2).toFixed(2)}))/(1. + .06*sin(uTiempo*5.)); float t = w.x*w.x*1.05 + pow(w.y*1.06 - .72*pow(abs(w.x), .66)*.62, 2.); c = mix(c, vec3(1.,.55,.34), smoothstep(.42, .38, t)*uAma*step(uIris, .02));
        // La luz del proyector: parpadea un poquito, con motas y con las orillas más oscuras.
        c *= .95 + .05*sin(uTiempo*23.)*sin(uTiempo*7.); c += .05*step(.9985, grano(floor(vP*26.) + floor(uTiempo*9.)));
        vec2 o = vec2(${(W / 2).toFixed(2)} - abs(vP.x), min(vP.y, ${H.toFixed(2)} - vP.y)); c *= .72 + .28*smoothstep(0., .5, min(o.x, o.y)); gl_FragColor = vec4(c, 1.); ${FIN} }`,
    transparent: true, depthWrite: false, // todo a la misma altura: lo de encima es lo que se pinta después
  }));
  /** Pone la película en el segundo `u`: por dónde va la luz, dónde va «Tú», qué hora es allá y cuánto abre el iris. */
  dib.userData.pon = (u) => {
    const x = tope((u - SUBE[0]) / (SUBE[1] - SUBE[0])) * (andado.length - 1), i = min(andado.length - 2, floor(x)), va = andado.length > 1 ? mezcla(andado[i], andado[i + 1], x - i) : hasta, s = u < PRIMERA ? 0 : mezcla(0, va, paso(PRIMERA, SUBE[0] + 1, u)), anda = u > PRIMERA && u < SUBE[1], [px, py] = enSendero(max(0.4, s));
    uni.uVa.value = u < PRIMERA ? -2 : s;
    const brinca = entre(u, 26, 26.4, 31.8, 32.4) * Math.abs(sin(u * 5)) * 0.1;
    uni.uYo.value.set(px, py + (anda ? 0.02 * Math.abs(sin(u * 7)) : 0) + brinca, anda ? 0.07 * sin(u * 7) : 0);
    // Dos días enteros mientras sube, y llega a hoy de noche.
    const d = (tope((u - 0.4) / (SUBE[1] + 0.6)) * 2.62 + 0.04), dia = d - floor(d), noche = d > 2.6 ? 1 : paso(0.56, 0.68, dia) * (1 - paso(0.93, 1, dia)), ocaso = max(entre(dia, 0.4, 0.52, 0.58, 0.68), 1 - paso(0, 0.12, dia));
    uni.uLuz.value.set(noche, ocaso * (1 - noche), 0);
    const giro = dia / 0.62;
    uni.uSol.value.set(mezcla(-3.4, 3.4, giro), 0.9 + 2.9 * sin(PI * tope(giro)), noche < 0.98 && giro < 1 ? 1 : 0, 0);
    if (d > 2.5) uni.uSol.value.set(-2.5, 3.45, paso(2.56, 2.62, d) * 0.92, 0); // la luna de esta noche
    uni.uIris.value = 9 * paso(ABRE[0], ABRE[1], u) ** 2 * (1 - paso(CIERRA[0], CIERRA[1] - 0.5, u)) + 0.6 * entre(u, CIERRA[0], CIERRA[1] - 0.5, CIERRA[1], CIERRA[1] + 0.25);
    uni.uAma.value = entre(u, CORAZON[0], CORAZON[0] + 0.5, CORAZON[1], CORAZON[1] + 0.7);
    uni.uFiesta.value = tope((u - 26) / 2.6, 0, 2.55) * entre(u, 25.9, 26, 32.6, 33.2);
  };
  dib.userData.pon(20);
  return dib;
}
/** Una película de sombras: el sol sube detrás de una montaña y unos pajaritos cruzan. Es la de siempre, para quien no trae libro. */
function sombras() {
  const dib = new T.Mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; vec3 p = position; p.z += .05*sin(uv.x*9.)*uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uTiempo; float cerro(float x, float c, float w, float h){ return h*max(0., 1. - abs(x - c)/w); }
      void main(){ vec2 p = vQ*vec2(${(W / H).toFixed(3)}, 1.); float t = fract(uTiempo/16.); vec2 s = vec2(.55 + t*.5, .15 + .72*sin(t*3.1416));
        vec3 c = mix(vec3(1.,.93,.74), vec3(.98,.70,.42), smoothstep(.9, .1, p.y)); c = mix(c, vec3(1.,.99,.90), smoothstep(.13, .12, distance(p, s))); c += vec3(.25,.18,.06)*smoothstep(.5, .1, distance(p, s));
        float m1 = max(cerro(p.x, 1.05, .75, .62), cerro(p.x, .45, .5, .36)), m2 = .14 + .05*sin(p.x*5. + 1.); c = mix(c, vec3(.42,.27,.22), smoothstep(.006, -.006, p.y - m1)); c = mix(c, vec3(1.,.96,.88), smoothstep(.006, -.006, p.y - m1)*step(.50, p.y)*step(abs(p.x - 1.05), .3)); c = mix(c, vec3(.22,.14,.13), smoothstep(.006, -.006, p.y - m2));
        for (int i = 0; i < 3; i++) { float f = float(i); vec2 b = vec2(mod(uTiempo*.11 + f*.13, 2.) - .15, .74 + .05*sin(uTiempo*.8 + f*2.) - f*.05), q = p - b; float ala = abs(q.x)*(.7 + .5*sin(uTiempo*6. + f*2.)); c = mix(c, vec3(.2,.13,.12), smoothstep(.009, .004, abs(q.y - ala))*step(abs(q.x), .05)); }
        c *= .93 + .07*sin(uTiempo*23.)*sin(uTiempo*7.); c *= smoothstep(0., .03, min(min(vQ.x, 1. - vQ.x), min(vQ.y, 1. - vQ.y)))*.2 + .8; gl_FragColor = vec4(c*1.12, 1.); ${FIN} }`,
  }));
  dib.position.y = H / 2;
  return dib;
}
/** La sábana entre dos varas. */
function sabana(peli) {
  const m = new Modelo(), G = new T.Group(), X = W / 2 + 0.24, alto = ABAJO + H + 0.36, dib = new T.Group().add(peli ? pelicula(peli) : sombras());
  for (const k of [-1, 1]) {
    m.cil(0.09, 0.11, alto + 0.12, '#8a5230', { x: X * k, y: alto / 2, n: 10 }).esfera(0.14, '#d9a441', { x: X * k, y: alto + 0.12, n: 10 }).cil(0.34, 0.4, 0.16, '#6b3a20', { x: X * k, y: 0.08, n: 14 });
    for (const y of [ABAJO + 0.1, ABAJO + H / 2, ABAJO + H - 0.05]) m.tubo([[X * k, y, 0], [(W / 2 + 0.03) * k, y - 0.03, 0]], 0.028, '#f6e9cc', { n: 4, tramos: 1 });
  }
  m.cil(0.06, 0.06, X * 2, '#8a5230', { y: alto - 0.08, rz: PI / 2, n: 8 }).bloque(W + 0.2, H + 0.2, 0.05, '#fffaf0', { y: ABAJO + H / 2, z: -0.07, r: 0.02 });
  dib.position.y = ABAJO;
  G.add(arma(m), dib, halos([[0, ABAJO + H / 2, 0.8, 9]], '#ffc88a', peli ? 0.1 : 0.24));
  G.userData.pon = dib.children[0].userData.pon;
  return enCapa(G);
}

// ── El proyector: sus dos carretes, la manivela que gira el osezno y el haz ──
/** Dónde está y a dónde apunta: a un lado, para que se vea de perfil y no tape la sábana. */
const PROYECTOR = [-28.2, 102.9], RUMBO = Math.atan2(SABANA[0] - PROYECTOR[0], SABANA[1] - PROYECTOR[1]), LENTE = 1.86, GIRA = [0, 1.32, -0.62], VUELTA = 1.9, BRAZO = 0.2;
function proyector() {
  const m = new Modelo(), G = new T.Group(), ROJO = '#c2453a', ORO = '#e0a83e', NEGRO = '#2e2a33';
  for (const a of [PI / 2, PI * 1.17, PI * 1.83]) m.tubo([[cos(a) * 0.14, 0.98, sin(a) * 0.14], [cos(a) * 0.56, 0, sin(a) * 0.56]], 0.06, '#8a5230', { n: 8, tramos: 2 });
  m.cil(0.26, 0.26, 0.08, '#6b3a20', { y: 1.0, n: 18 }).bloque(0.56, 0.92, 0.94, ROJO, { y: 1.5, r: 0.1 }).bloque(0.6, 0.1, 0.98, ORO, { y: 1.12, r: 0.04 }).bloque(0.6, 0.06, 0.98, ORO, { y: 1.9, r: 0.03 });
  m.cil(0.17, 0.2, 0.34, NEGRO, { y: LENTE - 0.16, z: 0.6, rx: PI / 2, n: 20 }).cil(0.2, 0.2, 0.07, ORO, { y: LENTE - 0.16, z: 0.76, rx: PI / 2, n: 20 }).cil(0.14, 0.14, 0.02, '#fff3c4', { y: LENTE - 0.16, z: 0.8, rx: PI / 2, n: 18 });
  m.bloque(0.08, 0.62, 0.1, NEGRO, { y: 2.16, z: -0.3, r: 0.03 }).bloque(0.08, 0.5, 0.1, NEGRO, { y: 2.1, z: 0.32, r: 0.03 });
  for (let i = 0; i < 4; i++) m.bloque(0.02, 0.05, 0.4, NEGRO, { x: 0.285, y: 1.34 + i * 0.11, z: -0.1, r: 0.01 }).bloque(0.02, 0.05, 0.4, NEGRO, { x: -0.285, y: 1.34 + i * 0.11, z: -0.1, r: 0.01 });
  G.add(arma(m));
  const carrete = () => { const c = new Modelo(); for (const x of [-0.07, 0.07]) { c.pon(new T.TorusGeometry(0.4, 0.035, 8, 34), '#d7dbe2', { x, ry: PI / 2 }).cil(0.12, 0.12, 0.03, '#d7dbe2', { x, rz: PI / 2, n: 18 }); for (let i = 0; i < 5; i++) c.bloque(0.025, 0.34, 0.1, '#d7dbe2', { x, y: cos(i * 1.2566) * 0.24, z: sin(i * 1.2566) * 0.24, rx: i * 1.2566, r: 0.02 }); } return c.cil(0.3, 0.3, 0.1, '#4a3a3a', { rz: PI / 2, n: 26 }).cil(0.05, 0.05, 0.26, ORO, { rz: PI / 2, n: 10 }); };
  const carretes = [[0, 2.5, -0.32], [0, 2.38, 0.52]].map(([x, y, z]) => { const o = arma(carrete()); o.position.set(x, y, z); G.add(o); return o; });
  const g = new Modelo().cil(0.045, 0.045, 0.16, ORO, { z: 0.05, rx: PI / 2, n: 10 }).tubo([[0, 0, -0.03], [BRAZO, 0, -0.03]], 0.035, ORO, { n: 7, tramos: 1 }).cil(0.045, 0.045, 0.24, '#6b3a20', { x: BRAZO, z: -0.14, rx: PI / 2, n: 12 }), giro = arma(g);
  giro.position.set(...GIRA);
  G.add(giro);
  // El haz: una pirámide de luz del lente a las cuatro esquinas de la sábana.
  const c = cos(RUMBO), s = sin(RUMBO), E = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([x, y]) => { const X = SABANA[0] + (x * W) / 2 - PROYECTOR[0], Z = SABANA[1] - PROYECTOR[1]; return [X * c - Z * s, ABAJO + y * H, X * s + Z * c - 0.12]; }), O = [0, LENTE - 0.16, 0.8], p = [], u = [];
  E.forEach((a, i) => { const b = E[(i + 1) % 4]; p.push(...O, ...a, ...b); u.push(0, 1, 1); });
  const haz = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)).setAttribute('u', new T.BufferAttribute(new Float32Array(u), 1)), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U }, vertexShader: 'attribute float u; varying float vU; void main(){ vU = u; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying float vU; uniform float uTiempo; void main(){ gl_FragColor = vec4(1., .90, .66, (.17*pow(1. - vU, 1.6) + .012)*(.92 + .08*sin(uTiempo*23.)*sin(uTiempo*7.))); ${FIN} }`,
  }));
  haz.renderOrder = 21;
  haz.castShadow = haz.receiveShadow = false;
  G.add(haz, halos([[0, LENTE - 0.16, 0.95, 1.1]], '#ffe6a8', 0.6));
  G.userData.gira = (w) => { giro.rotation.z = w; carretes.forEach((o) => { o.rotation.x = w * 0.55; }); };
  return enCapa(G);
}

// ── Las palomitas ──
/** El cartucho de papel, a rayas y lleno hasta arriba: la patita izquierda lo toma por un lado. */
function cartucho() {
  const m = new Modelo(), az = semilla(5);
  m.torno([[0, -9.6], [5, -9.6], [5.6, -6], [8.2, 6.6], [7.7, 6.6], [0, 4]], (x, _y, z) => (floor(((Math.atan2(z, x) + PI) / (2 * PI)) * 14 + 0.01) % 2 ? '#d8433a' : '#fff8ea'), { x: 9.3, n: 28 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, k = Math.sqrt(i / 26), r = 6.6 * k; m.esfera(1.8 + 0.5 * az(), i % 4 ? '#fff4d2' : '#ffdf8e', { x: 9.3 + cos(a) * r, y: 6.8 + 4 * (1 - k * k), z: sin(a) * r, n: 7 }); }
  return enCapa(arma(m));
}
const palomita = () => enCapa(arma(new Modelo().esfera(1.7, '#fff4d2', { x: -1.6, y: 6.3, z: 0.6, n: 8 }).esfera(1.3, '#ffe9ac', { x: -0.3, y: 7.3, z: 0.4, n: 7 }).esfera(1.2, '#fff4d2', { x: -2.8, y: 7.2, z: 1, n: 7 })));
/** Cada seis segundos, un bocado: cuánto toma, cuánto va a la boca, y si la palomita va en el aire. */
const BOCADO = 6.4;

/** @param {{ pieza: any, lleva: any }} con lo que presta momentos.js */
export function cine({ pieza, lleva }) {
  /** Atrás del proyector, de cara al lente: la patita va en la manivela y da vueltas con ella. */
  const s0 = sin(RUMBO), c0 = cos(RUMBO), MAIZ = {};
  /** Dónde se para, según lo que mida ese día (570): la manivela no se mueve. */
  const puesto = (alto) => { const atras = 0.889 + 0.276 * alto, lado = 0.174 * alto - 0.101; return [PROYECTOR[0] - s0 * atras - c0 * lado, PROYECTOR[1] - c0 * atras + s0 * lado]; };
  return {
    cine: (dato) => {
      const peli = dato ? JSON.parse(dato) : null, en = (t) => ciclo(t, PELI), gusta = (u) => (peli ? entre(u, 26, 26.8, 31.6, 32.8) : 0);
      /** Quien mira: se mece poquito, levanta la cara con el sendero y aplaude cuando se llena de luz. */
      const mece = (t, f, k) => 0.22 * sin(t * 0.8 + f) + 0.42 * k * sin(t * 2.5 + f), sigue = (u) => 0.16 + 0.12 * (peli ? entre(u, 8, 20, 25, 27) : 0);
      const mira = (f) => (_u, _s, t) => {
        const u = en(t), k = gusta(u - 0.15 * (f % 3)), p = 0.24 + 0.24 * sin(t * 7 + f), m = { capas: [[V.reposa, 1 - k], [V.junta, k], [V.abre, k * p]] };
        return { manos: [m, m], cielo: sigue(u), mece: mece(t, f, k), gira: 0.07 * sin(t * 0.31 + f), ladea: 0.03 * sin(t * 0.5 + f) };
      };
      /** Quien come: una palomita del cartucho a la boca, sin dejar de mirar. */
      const come = (f) => (_u, s, t) => {
        const u = ciclo(t + f, BOCADO), toma = paso(0.4, 1.1, u), boca = entre(u, 1.3, 2, 2.4, 3.2), mastica = entre(u, 2.2, 2.6, 4.2, 4.8), k = gusta(en(t) - 0.2), derecha = u < 1.3 ? [V.cuna, V.pizca, toma] : u < 2.2 ? [V.pizca, V.bocado, boca] : [V.cuna, V.bocado, boca];
        const una = MAIZ[s.quien]; if (una) una.visible = u > 1.1 && u < 2.25;
        return { propio: true, manos: [V.cuna, derecha], cielo: sigue(en(t)) * (1 - 0.5 * boca), mece: mece(t, f, k), gira: 0.06 * sin(t * 0.31 + f), baja: 0.05 * mastica * (1 + sin(t * 12)) };
      };
      const opera = (_u, s, t) => { const w = -t * VUELTA * 2, r = (BRAZO * 100) / s.alto; [s.obj.position.x, s.obj.position.z] = puesto(s.alto); return { manos: [V.reposa, { en: [17.4 + cos(w) * r, (GIRA[1] * 100) / s.alto + 2.4 + sin(w) * r, 27.6], dedos: [-0.2, 0.2, 0.95], palma: [-0.6, -0.7, 0.2], polo: [40, 22, 4] }], cielo: 0.06, mece: 0.2 * sin(t * 1.9), gira: 0.1 + 0.1 * sin(t * 0.4) }; };
      return {
        luz: [-33.2, 3.6, 101.8, 11],
        estan: {
          panadera: [-42.2, 102.9, 2.3, mira(8.4)], abuela: [-39.6, 104.5, 2.55, mira(5)], osezna: [-37.2, 105.6, 2.75, come(3)], cartero: [-34.7, 106, 2.95, mira(7)],
          maestra: [-32, 106, -3.05, mira(1.4)], osezno: [...puesto(2.65), RUMBO, opera], globero: [-23.3, 104.5, -2.15, come(0)],
        },
        lleva: () => ['osezna', 'globero'].flatMap((q) => [lleva(q, 'cartucho', 0, cartucho, V.cuna), (MAIZ[q] = lleva(q, 'palomita', 1, palomita, V.bocado))]),
        saca: () => [pieza(`sabana ${dato ?? ''}`, () => sabana(peli), SABANA[0], PISO, SABANA[1]), pieza('proyector', proyector, PROYECTOR[0], PISO, PROYECTOR[1], RUMBO)],
        mueve(_u, t) {
          pieza('proyector', proyector).userData.gira?.(-t * VUELTA * 2);
          pieza(`sabana ${dato ?? ''}`, () => sabana(peli)).userData.pon?.(en(t));
        },
      };
    },
  };
}
