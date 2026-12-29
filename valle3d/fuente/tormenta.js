// La tormenta se ve venir (482): un banco de nubes con su cortina de agua nace al otro lado del lago, media hora larga antes de que llueva, y
// se acerca con los minutos (fechas-3d.js: `frente`). Mientras, en la plaza, la abuela y la maestra doblan una sábana y el viento se la
// vuelve a abrir, y al cartero se le va una carta.
import { alAbrigo, PUESTOS } from './quiosco.js';
import * as T from 'three';
import { UN } from './cielo.js';
import { arma, enCapa } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { mate, U } from './materiales.js';
import { OJO } from './encuadre.js';
import { AGUA } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { sin, cos, PI, floor, sqrt, max, atan2, abs } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const BLANCO = '#ffffff', CREMA = '#fff6e4', TEAL = '#2b8f8c', ROJO = '#dd4a3c', ORO = '#f2b53a', AZUL = '#4a97ea', MAD = '#8a5a34', MIMBRE = '#c79a58';
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** A qué distancia de la cámara nace el frente, detrás de los cerros, y hasta dónde llega: justo detrás de la montaña. */
const LEJOS = 1700, CERCA = 290;
/** Dos láminas, una detrás de otra. `va(avanza, cuanto)`: lo que lleva recorrido y cuánto se ve. */
export function frente() {
  const G = new T.Group(), laminas = [0, 1].map((i) => {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...U, ...UN, uCuanto: { value: 0 }, uCapa: { value: i } },
      vertexShader: 'varying vec2 vM; void main(){ vec4 p = modelMatrix*vec4(position, 1.); vM = p.xy; gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec2 vM; uniform float uCuanto, uCapa, uTiempo, uNoche; uniform vec3 uNube;
        float az(vec2 p){ p = fract(p*vec2(.1031, .1147)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.x*61.7); }
        float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
        void main(){
          float x = vM.x + uCapa*311., y = vM.y, t = uTiempo;
          // La panza de la nube: redonda y despareja, y se mueve muy despacio.
          float bulto = ru(vec2(x*.012 + t*.010, 3. + uCapa))*30. + ru(vec2(x*.034 - t*.014, y*.03 + 7.))*13. + ru(vec2(x*.09 + t*.02, y*.08))*5.;
          float panza = 60. + uCapa*12. + bulto, nube = smoothstep(panza - 5., panza + 9., y);
          float cresta = 150. + ru(vec2(x*.010, 9. + uCapa))*55. + ru(vec2(x*.04, y*.02 + 2.))*22.; nube *= 1. - smoothstep(cresta - 46., cresta + 26., y);
          // El agua cae de la panza, a manchas: donde hay más, no se ve lo que hay detrás. Va de lado, con el viento.
          float s = x - y*.34, mancha = smoothstep(.22, .80, ru(vec2(s*.017 + t*.016, 5. + uCapa*3.)));
          float hilos = ru(vec2(s*.42, y*.022 + t*1.15))*.6 + ru(vec2(s*1.1, y*.05 + t*2.0))*.4;
          float agua = (.34 + .58*mancha)*(.74 + .42*hilos)*(1. - nube)*smoothstep(panza + 9., panza - 26., y);
          // Al tocar el lago, salpica y se hace bruma.
          float bruma = smoothstep(16., 0., y)*(.45 + .35*mancha);
          vec3 oscura = uNube*vec3(.50, .57, .66), clara = uNube*vec3(.80, .86, .91);
          vec3 c = mix(mix(clara, oscura, .35 + .5*mancha), mix(oscura*.86, clara, smoothstep(panza - 4., panza + 62., y)*.75 + .2*ru(vec2(x*.05, y*.05))), nube);
          c = mix(c, clara*1.06, bruma*(1. - nube));
          // Allá lejos, muy de vez en cuando, la nube se alumbra por dentro. Sin rayo y sin susto.
          float ronda = floor(t/19.), u = fract(t/19.)*19., luz = (exp(-pow((u - 9.)*3.4, 2.)) + .55*exp(-pow((u - 9.8)*3., 2.)))*step(uCapa, .5);
          vec2 d = (vM - vec2((az(vec2(ronda, 4.)) - .5)*460. - 60., 98.))/vec2(74., 34.);
          c += vec3(.95, .93, .80)*luz*exp(-dot(d, d))*.42;
          float a = max(max(nube*.96, agua), bruma)*uCuanto;
          gl_FragColor = vec4(c, a);
          ${FIN}
        }`,
    }));
    m.scale.set(5600, 240, 1); // desde la calle nueva, con el teléfono acostado, se le veía el borde (636)
    m.frustumCulled = false;
    m.renderOrder = -6 + i * 0.1;
    return m;
  });
  G.add(...laminas);
  G.visible = false;
  G.userData.va = (avanza, cuanto) => {
    G.visible = cuanto > 0.01;
    laminas.forEach((m, i) => {
      m.visible = i === 1 || cuanto > 0.6; // ya lloviendo, con una basta
      m.material.uniforms.uCuanto.value = cuanto * (i ? 1 : 0.92);
      m.position.set(0, AGUA + 119.6, OJO.z - 1 / mezcla(1 / LEJOS, 1 / CERCA, avanza) - 46 * (1 - i)); // al revés de la distancia: así se le ve crecer parejo
    });
  };
  return G;
}

// ── La plaza, con el viento ──
/** La sábana: una malla de 26 × 9 que se tiende cada cuadro entre las cuatro patitas. */
function sabana() {
  const NU = 26, NV = 9, g = new T.PlaneGeometry(1, 1, NU, NV), p = g.attributes.position, c = [], a = new T.Color(BLANCO), b = new T.Color(TEAL), r = new T.Color(ROJO);
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) c.push(...(j === 1 || j === NV - 1 ? b : j === 2 || j === NV - 2 ? a : i === 1 || i === NU - 1 ? r : a).toArray());
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const m = new T.Mesh(g, mate({ side: T.DoubleSide }, { normal: 'nm = normalize(nm*(nm.z < 0. ? -.5 : .5) + vec3(-.12, .62, .72));', color: '' })), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
  m.castShadow = true; // no recibe: tan delgada, se haría sombra a sí misma y saldría gris
  m.frustumCulled = false;
  /** `e`: las cuatro esquinas [arriba y abajo de una, arriba y abajo de la otra]; `largo`, el de la tela; `sopla`, cuánto la hincha el viento. */
  m.userData.tiende = (e, largo, sopla, t) => {
    const cuerda = (e[0].distanceTo(e[2]) + e[1].distanceTo(e[3])) / 2, floja = sqrt(max(0, largo * largo - cuerda * cuerda)) / 2, forma = mezcla(1.5, 2.3, tope(cuerda / largo));
    let n = 0;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const u = i / NU, v = -0.03 + (j / NV) * 1.42, k = 1 - abs(2 * u - 1) ** forma, borde = sin(PI * u);
      C.lerpVectors(A.lerpVectors(e[0], e[1], v), B.lerpVectors(e[2], e[3], v), u);
      // Lo que sobra de tela cae por su peso, menos lo que levanta el viento, que además la infla hacia acá.
      C.y -= floja * k * (0.86 - 1.25 * sopla) * (0.82 + 0.18 * v);
      C.z += borde * (0.16 + 0.95 * sopla * (0.6 + 0.4 * v) + 0.16 * sin(u * 7 - t * 5.2 + v * 1.7) + 0.05 * sin(u * 19 - t * 11 + v * 4)) + floja * 0.16 * k;
      C.y += borde * (0.07 * sin(u * 6 - t * 4.4 + 1) + 0.03 * sin(u * 17 - t * 9.5)) * (0.4 + v);
      p.setXYZ(n++, C.x, C.y, C.z);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
  };
  return enCapa(m);
}
/** El tendedero: dos varas, la cuerda y la ropa de todos. Cada prenda gira en la cuerda, a su aire. En metros. */
function tendedero() {
  const m = new Modelo(), G = new T.Group(), L = 6.4, alto = (x) => 2.72 - 0.16 * (1 - (2 * x / L) ** 2), prendas = [];
  for (const x of [-1, 1]) m.cil(0.055, 0.075, 2.95, MAD, { x: x * (L / 2 + 0.08), y: 1.47, n: 10 }).cil(0.2, 0.26, 0.16, '#8d8a84', { x: x * (L / 2 + 0.08), y: 0.08, n: 12 }).tubo([[x * (L / 2 + 0.08) - 0.16, 2.84, 0], [x * (L / 2 + 0.08) + 0.16, 2.84, 0]], 0.03, MAD, { n: 7 });
  m.tubo(Array.from({ length: 13 }, (_, i) => { const x = -L / 2 + (i / 12) * L; return [x, alto(x), 0]; }), 0.016, '#e9dcc0', { n: 5, tramos: 24 });
  G.add(arma(m));
  const cuelga = (x, hace, fase) => {
    const n = new Modelo();
    hace(n);
    for (const k of n.pinzas) n.bloque(0.05, 0.13, 0.05, ORO, { x: k, y: 0.0, r: 0.01 });
    const o = arma(n);
    o.position.set(x, alto(x), 0);
    o.userData.fase = fase;
    o.scale.setScalar(1.3);
    prendas.push(o);
    G.add(o);
  };
  const camisa = (c, raya) => (n) => {
    n.bloque(0.62, 0.66, 0.07, c, { y: -0.36, r: 0.03 });
    for (const s of [-1, 1]) n.bloque(0.3, 0.24, 0.07, c, { x: s * 0.4, y: -0.17, rz: s * -0.42, r: 0.03 });
    if (raya) for (let i = 0; i < 3; i++) n.bloque(0.63, 0.07, 0.08, raya, { y: -0.2 - i * 0.17, r: 0.02 });
    n.bloque(0.2, 0.05, 0.08, '#fffdf4', { y: -0.05, r: 0.02 });
    n.pinzas = [-0.24, 0.24];
  };
  cuelga(-2.55, camisa('#fff6e4', ROJO), 0);
  cuelga(-1.45, (n) => { // el overol del osezno
    n.bloque(0.42, 0.3, 0.07, TEAL, { y: -0.2, r: 0.03 }).bloque(0.52, 0.26, 0.08, TEAL, { y: -0.44, r: 0.03 });
    for (const s of [-1, 1]) n.bloque(0.22, 0.36, 0.08, TEAL, { x: s * 0.15, y: -0.7, rz: s * 0.07, r: 0.03 }).bloque(0.06, 0.16, 0.05, TEAL, { x: s * 0.14, y: -0.03, r: 0.01 }).cil(0.025, 0.025, 0.03, ORO, { x: s * 0.14, y: -0.12, z: 0.045, rx: PI / 2, n: 10 });
    n.pinzas = [-0.14, 0.14];
  }, 1.3);
  for (const [x, c] of [[-0.72, ROJO], [-0.42, ROJO], [2.52, AZUL], [2.82, AZUL]]) cuelga(x, (n) => { // los calcetines van por pares
    n.bloque(0.15, 0.32, 0.08, c, { y: -0.17, r: 0.04 }).bloque(0.25, 0.14, 0.09, c, { x: 0.05, y: -0.35, r: 0.05 }).bloque(0.16, 0.07, 0.09, '#fffdf4', { y: -0.05, r: 0.02 });
    n.pinzas = [0];
  }, x * 2);
  cuelga(0.5, (n) => { // el delantal de la panadera
    n.bloque(0.5, 0.3, 0.05, CREMA, { y: -0.16, r: 0.02 }).bloque(0.78, 0.5, 0.05, CREMA, { y: -0.52, r: 0.03 }).bloque(0.36, 0.22, 0.03, ORO, { y: -0.5, z: 0.035, r: 0.02 }).bloque(0.8, 0.06, 0.06, ORO, { y: -0.75, r: 0.02 });
    n.pinzas = [-0.2, 0.2];
  }, 2.1);
  cuelga(1.65, camisa(AZUL, null), 3.4);
  G.userData.sopla = (t, fuerza) => {
    for (const o of prendas) {
      const f = o.userData.fase, r = 0.6 + 0.4 * sin(t * 0.9 + f * 0.6);
      o.rotation.set(-0.16 - fuerza * (0.5 + 0.42 * r) - 0.13 * sin(t * 5.1 + f), 0.16 * sin(t * 2.7 + f), 0.12 * sin(t * 3.6 + f * 1.7));
    }
  };
  return enCapa(G);
}
/** El canasto de la ropa, con lo que ya está doblado. */
function canasto() {
  const m = new Modelo(), az = semilla(29);
  m.torno([[0, 0.02], [0.44, 0.02], [0.58, 0.46], [0.61, 0.5], [0.56, 0.5], [0.42, 0.1], [0, 0.1]], (x, y, z) => ((floor(atan2(z, x) * 7) + floor(y * 13)) % 2 ? MIMBRE : '#b48545'), { n: 44 });
  for (const x of [-1, 1]) m.tubo([[x * 0.56, 0.44, -0.16], [x * 0.72, 0.56, -0.08], [x * 0.72, 0.56, 0.08], [x * 0.56, 0.44, 0.16]], 0.035, '#a4763a', { n: 7, tramos: 14 });
  ['#fff6e4', '#9fd0ea', '#f6c9bd', '#fff6e4'].forEach((c, i) => m.bloque(0.72 - i * 0.04, 0.09, 0.5, c, { y: 0.4 + i * 0.09, ry: (az() - 0.5) * 0.24, r: 0.04 }));
  return arma(m);
}
/** La carta, con su sello. En metros. */
function carta() {
  const m = new Modelo();
  m.bloque(0.66, 0.44, 0.03, '#fffaf0', { r: 0.012 });
  for (const z of [-1, 1]) m.sin(() => m.tubo([[-0.31, 0.2, 0.018 * z], [0, -0.02, 0.018 * z], [0.31, 0.2, 0.018 * z]], 0.011, '#cdb994', { n: 5, tramos: 2 }).cil(0.062, 0.062, 0.012, ROJO, { y: -0.03, z: 0.021 * z, rx: PI / 2, n: 16 }));
  const G = arma(m);
  G.scale.setScalar(1.5);
  return G;
}

/** @param {any} c las manos del motor (momentos.js) @param {number} PISO el suelo de la plaza */
export function chubasco({ pieza, lleva, extra, prestado, cosas }, PISO) {
  const X = -33.1, Z = 105.6, LARGO = 3.9, VUELTA = 17;
  /** La distancia entre las dos y cómo van las patitas: tensa, se juntan a doblar, la ráfaga se la abre y vuelven a su sitio riéndose. */
  const como = (t) => {
    const u = ciclo(t, VUELTA), junta = entre(u, 6, 8.2, 10.6, 12.6);
    return { u, junta, d: mezcla(5.8, 4.0, junta), rafaga: entre(u, 10.2, 10.9, 11.6, 13.4), rie: entre(u, 12.4, 13, 15, 16), anda: (entre(u, 6, 6.4, 7.8, 8.2) + entre(u, 10.6, 10.9, 12.2, 12.6)) * 0.75 };
  };
  const dobla = (l) => (t, s) => {
    const k = como(t), alta = { capas: [[V.sabanaAlta, 1], [V.sabanaJunta, k.junta], [V.brindis, k.rafaga * 0.55]] }, baja = { capas: [[V.sabanaBaja, 1], [V.sabanaJuntaB, k.junta], [V.hilo, k.rafaga * 0.5]] };
    s.obj.position.set(X - l * k.d / 2, PISO, Z);
    s.obj.rotation.y = l * (PI / 2 - 0.16);
    // La esquina de arriba la lleva la patita de atrás: así la tela se ve de frente.
    return { propio: true, manos: l > 0 ? [alta, baja] : [baja, alta], anda: k.anda, zanco: k.d * 0.9, cielo: 0.3 * k.rafaga + 0.1 * k.rie, mece: 0.5 * sin(t * 1.3 + l) + 1.1 * k.rie * sin(t * 8), baja: 0.14 * k.junta, gira: -l * 0.3 * k.rie };
  };
  /** La carta va dando vueltas y el cartero detrás; en cada vuelta salta por ella, y se le va. */
  const RX = 2.9, RZ = 1.3, CX = -25.0, CZ = 107.0, GIRA = 11;
  const donde = (t) => { const a = (t / GIRA) * 2 * PI + 0.5 * sin((t / GIRA) * 2 * PI); return [CX + cos(a) * RX, CZ + sin(a) * RZ, atan2(-sin(a) * RX, cos(a) * RZ)]; };
  const salto = (t) => { const u = ciclo(t, GIRA / 2); return u > 2.2 && u < 2.85 ? (u - 2.2) / 0.65 : 0; };
  const persigue = (t, s) => {
    const [x, z, r] = donde(t), j = salto(t), alza = entre(ciclo(t, GIRA / 2), 1.3, 2, 3, 3.7);
    s.obj.position.set(x, PISO, z);
    s.obj.rotation.y = r;
    return { propio: true, anda: j ? 0.4 : 1, zanco: t * 1.35, brinca: j, cielo: 0.45, manos: [[V.vaso, V.brindis, 0.45 + 0.55 * alza], [V.vaso, V.brindis, 0.2 + 0.8 * alza]] };
  };
  const E = Array.from({ length: 4 }, () => new T.Vector3());
  const saca = () => {
    if (!cosas.has('sábana')) extra(sabanaDe());
    if (!cosas.has('carta suelta')) { const o = enCapa(carta()); extra(o); cosas.set('carta suelta', o); }
    return [pieza('tendedero', tendedero, -26.2, PISO, 103.4, -0.04), pieza('canasto', canasto, -33.4, PISO, 107.8, 0.3), prestado('sábana', sabanaDe()), prestado('carta suelta', cosas.get('carta suelta'))];
  };
  let tela = null;
  const sabanaDe = () => { tela ??= sabana(); cosas.set('sábana', tela); return tela; };
  const punta = (q, l) => lleva(q, 'punta', l, () => new T.Group(), V.sabanaAlta);
  return () => ({
    fuera: ['musico', 'globero'], // recogieron sus cosas y ya están bajo techo
    estan: {
      abuela: [0, 0, 0, dobla(1), { guarda: true }], maestra: [0, 0, 0, dobla(-1)], cartero: [0, 0, 0, persigue],
      // La panadera llama desde la puerta; la osezna avisa de lo que viene desde el kiosco; al osezno el viento le gusta.
      panadera: [-33.5, 95.9, 0.04, (t) => { const u = ciclo(t, 10), k = entre(u, 1, 1.7, 5.2, 6); return { propio: true, manos: [[V.junta, V.bocina, k], [V.junta, V.senala, k * (0.72 + 0.28 * sin(t * 6))]], mece: 0.6 * k * sin(t * 5), cielo: 0.15 }; }, { suyo: true }],
      osezna: [...PUESTOS.osezna, (t) => { const u = ciclo(t + 2, 12), k = entre(u, 1, 1.8, 7, 8); return { propio: true, manos: [null, [V.abre, V.senala, k]], cielo: 0.45 * k, gira: 0.5 * k, brinca: u > 2 && u < 2.6 ? (u - 2) / 0.6 : u > 3 && u < 3.6 ? (u - 3) / 0.6 : 0, mece: 0.4 * sin(t * 1.4) }; }, { ...alAbrigo(PISO, 'osezna') }],
      osezno: [-40.6, 107.6, 0.35, (t) => { const u = ciclo(t, 7); return { cielo: 0.4, mece: 0.9 * sin(t * 2.3), brinca: u > 5 && u < 5.6 ? (u - 5) / 0.6 : 0 }; }, { suyo: true }],
    },
    saca,
    lleva: () => ['abuela', 'maestra'].flatMap((q) => [punta(q, 0), punta(q, 1)]),
    remata: (_u, t) => {
      const k = como(t);
      // Las esquinas: arriba y abajo de la abuela, arriba y abajo de la maestra (la suya va al revés: están de frente).
      punta('abuela', 0).getWorldPosition(E[0]); punta('abuela', 1).getWorldPosition(E[1]);
      punta('maestra', 1).getWorldPosition(E[2]); punta('maestra', 0).getWorldPosition(E[3]);
      if (E[0].y < E[1].y) [E[0], E[1]] = [E[1], E[0]];
      if (E[2].y < E[3].y) [E[2], E[3]] = [E[3], E[2]];
      tela.userData.tiende(E, LARGO, 0.2 + 0.14 * sin(t * 1.7) + 0.95 * k.rafaga, t);
      cosas.get('tendedero').userData.sopla(t, 0.55 + 0.3 * sin(t * 0.8) + 0.3 * k.rafaga);
      const o = cosas.get('carta suelta'), [x, z] = donde(t + 0.95), sube = sin(PI * salto(t - 0.1)) ** 2; // sube y baja: antes caía de golpe al acabar el brinco (546)
      o.position.set(x, PISO + 2.85 + 0.35 * sin(t * 2.3) + 0.9 * sube, z);
      o.rotation.set(0.5 * sin(t * 3.1), t * 1.2 + sin(t * 1.7), 0.6 * sin(t * 2.6 + 1));
    },
  });
}
