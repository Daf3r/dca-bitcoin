// Detalles del valle: el reloj de la torre con la hora de verdad, los tejados que siguen goteando cuando escampa, el vaho de las madrugadas
// frías y la nieve de la cumbre con su muñeco. Qué días tocan lo dice la app (fechas-3d.js: `invierno`); aquí cada cosa entra y se va poco a poco.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate, U } from './materiales.js';
import { PISA } from './mundo.js';
import { ALEROS, PISO } from './pueblo.js';
import { rellanos } from './terreno.js';
import { mezcla, Modelo, paso, semilla } from './util.js';

const { PI, sin, cos } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const enCapa = (m) => { m.frustumCulled = false; m.layers.set(1); return m; };

// ── El reloj de la torre ──
/** Va en la cara de la torre que mira a la plaza, entre la ventana y las campanas. `pon(h)`: la hora, con decimales. */
export function relojDeTorre() {
  const G = new T.Group(), aro = new Modelo(), cara = new Modelo(), corta = new Modelo(), larga = new Modelo(), R = 0.92;
  const disco = { rx: PI / 2, n: 36 };
  aro.cil(R + 0.2, R + 0.24, 0.16, '#e27a3f', { ...disco, z: 0.05 }).cil(R + 0.07, R + 0.07, 0.18, '#7a3d1e', { ...disco, z: 0.07 });
  cara.cil(R, R, 0.1, '#fff6df', { ...disco, z: 0.13 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * PI, gorda = i % 3 === 0, r = R - (gorda ? 0.17 : 0.13);
    aro.caja(gorda ? 0.1 : 0.055, gorda ? 0.23 : 0.13, 0.04, '#17414a', { x: sin(a) * r, y: cos(a) * r, z: 0.2, rz: -a });
  }
  // Las agujas, con su contrapeso: la gorda es la de las horas.
  corta.placa(aguja(0.5, 0.075), 0.045, '#17414a', { z: 0.23 });
  larga.placa(aguja(0.78, 0.052), 0.04, '#17414a', { z: 0.29 }).cil(0.095, 0.095, 0.08, '#e27a3f', { rx: PI / 2, z: 0.34, n: 16 });
  const mat = mate(), h = new T.Mesh(corta.geometria(), mat), m = new T.Mesh(larga.geometria(), mat);
  G.add(new T.Mesh(aro.geometria(), mat), new T.Mesh(cara.geometria(), brillo({ vertexColors: true, fuerza: 0.9 })), h, m);
  G.position.set(-56.3, PISO + 5.62, 95.55);
  return Object.assign(G, { pon(v) { h.rotation.z = -(v / 12) * 2 * PI; m.rotation.z = -(v % 1) * 2 * PI; } });
}
function aguja(largo, a) {
  const s = new T.Shape();
  s.moveTo(-a * 0.7, -0.16).lineTo(-a, largo * 0.55).lineTo(0, largo).lineTo(a, largo * 0.55).lineTo(a * 0.7, -0.16).lineTo(-a * 0.7, -0.16);
  return s;
}
/**
 * La campana da la hora, golpe a golpe: el ángulo al que cuelga, o nulo si no le toca. De 5:00 a 21:00, tantas veces como diga el reloj: es la misma
 * cuenta que se oye con el altavoz (escenas-sonoras.js: `toquesDeHora`). De noche el pueblo duerme, y Jueves y Viernes Santo calla.
 */
export function daLaHora(h, calla = false) {
  const H = Math.floor(h), s = (h - H) * 3600, n = H % 12 || 12, f = s - Math.min(n - 1, Math.floor(s / TOQUE)) * TOQUE;
  return calla || H < 5 || H >= 22 || s > n * TOQUE + 3 ? null : meneo(f);
}
const TOQUE = 2.3;
/** Lo que se mece la campana a los `f` segundos de un golpe. */
export const meneo = (f) => 0.72 * Math.exp(-1.15 * f) * Math.sin(4.6 * f);

// ── Los tejados que gotean ──
/** Además de los aleros de las tres casas de la plaza (pueblo.js): la torre, el toldo del puesto y el kiosco. [de aquí, hasta aquí], en su borde de verdad. */
const BORDES = [[[-57.9, 7.16, 95.75], [-54.7, 7.16, 95.75]], [[-30.7, 2.5, 98.42], [-27.95, 2.5, 98.28]], [[-46.3, 3.84, 98.62], [-44.55, 3.84, 99.52]], [[-44.5, 3.84, 99.52], [-43.6, 3.84, 99.52]], [[-43.5, 3.84, 99.5], [-42.1, 3.84, 98.62]]];
/** Gotas que cuelgan del alero, se sueltan y salpican abajo; `cuanto`, de 0 a 1. Se ponen en fila la primera vez que hacen falta (`cuelga`), con el pueblo ya armado. */
export function goteras(alto, cuanto) {
  const g = new T.BufferGeometry(), cuelga = () => {
    if (g.attributes.position) return;
    const az = semilla(77), p = [], k = [], filas = [...ALEROS.slice(0, 3).map((l) => l.map(([x, y, z]) => [x, y, z - 0.04])), ...BORDES], de = ([a, b]) => Math.hypot(b[0] - a[0], b[2] - a[2]), largo = filas.reduce((s, f) => s + de(f), 0);
    for (const f of filas) for (let i = 0, n = Math.round((150 * de(f)) / largo); i < n; i++) for (const que of [0, 1]) { const u = (i + az() * 0.6) / n; p.push(...f[0].map((v, j) => mezcla(v, f[1][j], u))); k.push(az(), i * 0.37, que); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
    g.setAttribute('k', new T.BufferAttribute(new Float32Array(k), 3));
  };
  const m = enCapa(new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uAlto: alto, uCuanto: cuanto },
    vertexShader: `attribute vec3 k; uniform float uTiempo, uAlto, uCuanto; varying float vA, vQ, vU; void main(){
      // Cada gota tarda lo suyo: se hincha, cae en menos de un segundo y deja un anillo.
      float ciclo = 2.2 + fract(k.y)*3.4, t = mod(uTiempo + k.y*7.3, ciclo), cuelga = ciclo - 1.35, cae = clamp((t - cuelga)/.62, 0., 1.), H = position.y - ${(PISO + 0.03).toFixed(2)};
      vec3 p = position; float si = step(fract(k.y*5.7), uCuanto);
      vQ = k.z; vU = clamp((t - cuelga - .62)/.7, 0., 1.);
      if (k.z < .5) { p.y -= H*cae*cae; vA = si*step(cae, .999)*smoothstep(0., cuelga, t); } else { p.y -= H; vA = si*step(.001, vU)*(1. - vU); }
      vec4 q = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*(k.z < .5 ? .17 : .40)/-q.z, 1.6, 40.); }`,
    fragmentShader: `varying float vA, vQ, vU; uniform float uNoche; void main(){ vec2 q = gl_PointCoord*2. - 1.; float a;
      if (vQ < .5) a = smoothstep(1., .35, length(q*vec2(2.1, 1.)));
      else a = smoothstep(.2, .02, abs(length(q*vec2(1., 2.3)) - vU*.8));
      gl_FragColor = vec4(mix(vec3(.90, .97, 1.), vec3(.62, .74, .98), uNoche), a*vA*.9); ${FIN} }`,
  })));
  m.renderOrder = 25;
  return Object.assign(m, { cuelga });
}

// ── El vaho ──
/** Una nubecita por cada boca: sale, crece y se deshace. `cuerpos`, los ositos; `frio`, cuánto hace abajo; en la cumbre, `arriba`. */
export function vaho(cuerpos) {
  const N = cuerpos.length * 2, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), en = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), k = new T.InstancedBufferAttribute(new Float32Array(N), 1);
  en.setUsage(T.DynamicDrawUsage); k.setUsage(T.DynamicDrawUsage);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', en);
  g.setAttribute('k', k);
  g.instanceCount = N;
  const m = enCapa(new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: 'attribute vec4 en; attribute float k; varying vec2 vP; varying float vK; void main(){ vP = position.xy*2.; vK = k; vec4 p = viewMatrix*vec4(en.xyz, 1.); p.xy += position.xy*en.w*2.; p.z += .5; gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vP; varying float vK; uniform float uNoche; void main(){ vec2 q = vP; float r = length(q + .16*sin(q.yx*5. + vK*9.)), a = pow(max(1. - r, 0.), 1.5)*vK; gl_FragColor = vec4(mix(vec3(1.), vec3(.74, .80, 1.), uNoche), a*.62); ${FIN} }`,
  })));
  m.renderOrder = 26;
  const v = new T.Vector3();
  return Object.assign(m, {
    mueve(t, frio, arriba) {
      m.visible = frio > 0.02 || arriba > 0.02;
      if (!m.visible) return;
      cuerpos.forEach((s, i) => {
        const hay = !s.obj.visible ? 0 : s.obj.position.y > 30 ? arriba : frio, cada = 3.4 + (i % 4) * 0.45;
        for (let j = 0; j < 2; j++) {
          const u = (((t + i * 1.31 + j * 0.42) % cada) + cada) % cada, w = u / 1.7, n = i * 2 + j;
          if (!hay || w >= 1) { k.setX(n, 0); en.setW(n, 0); continue; }
          // De la comisura hacia un lado y hacia arriba, cada vez más despacio: por delante taparía la nariz.
          const l = 1 - (1 - w) ** 2, lado = i % 2 ? 1 : -1;
          v.set(lado * s.alto * (0.15 + 0.17 * l), s.alto * (0.46 + 0.10 * l + 0.03 * j), s.alto * (0.27 + 0.10 * l)).applyAxisAngle(ARRIBA, s.obj.rotation.y).add(s.obj.position);
          en.setXYZW(n, v.x, v.y, v.z, s.alto * mezcla(0.03, 0.115, w));
          k.setX(n, hay * paso(0.02, 0.3, w) * (1 - paso(0.4, 1, w)));
        }
      });
      en.needsUpdate = k.needsUpdate = true;
    },
  });
}
const ARRIBA = new T.Vector3(0, 1, 0);

// ── Las huellas ──
/** Lo que tarda en borrarse una huella, en segundos. */
const BORRA = 150;
/** Las pisadas de «Tú» en el sendero, después de subir. `pisa(punto, lado, t)`: `punto`, lo que da `enCamino`; `lado`, -1 o 1. */
export function huellas(camino) {
  const N = 48, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), nace = new T.InstancedBufferAttribute(new Float32Array(N).fill(-999), 1), LX = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3), LY = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3), P = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('nace', nace); g.setAttribute('lx', LX); g.setAttribute('ly', LY); g.setAttribute('sitio', P);
  g.instanceCount = N;
  const m = enCapa(new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { ...U },
    vertexShader: `attribute float nace; attribute vec3 lx, ly, sitio; uniform float uTiempo; varying vec2 vP; varying float vA; void main(){ vP = position.xy*2.; float v = uTiempo - nace; vA = v < 0. ? 0. : smoothstep(0., .12, v)*(1. - smoothstep(${(BORRA * 0.4).toFixed(1)}, ${BORRA.toFixed(1)}, v)); gl_Position = projectionMatrix*viewMatrix*vec4(sitio + lx*position.x + ly*position.y, 1.); }`,
    // La planta, redonda y más ancha delante, y los tres dedos.
    fragmentShader: `varying vec2 vP; varying float vA; uniform float uNoche; void main(){
      vec2 q = vP; float d = length((q - vec2(0., -.22))/vec2(.60 + .10*q.y, .58)); float a = smoothstep(1., .80, d);
      for (int i = -1; i <= 1; i++) { float x = float(i); a = max(a, smoothstep(1., .72, length((q - vec2(x*.44, .60 - .13*x*x))/vec2(.21, .27)))); }
      if (a*vA < .01) discard;
      gl_FragColor = vec4(mix(vec3(.42, .15, .03), vec3(.30, .10, .04), uNoche), a*vA*.62); ${FIN} }`,
  })));
  m.renderOrder = 3;
  let n = 0;
  const w = new T.Vector3(), up = new T.Vector3(), ade = new T.Vector3(), q = new T.Vector3();
  return Object.assign(m, {
    pisa(donde, lado, t, sentido = 1) {
      const c = camino[donde.i], i = n++ % N;
      w.set(c.w.x, c.k, c.w.z).normalize(); ade.copy(c.t).multiplyScalar(sentido); up.crossVectors(c.t, w).normalize();
      if (up.y < 0) up.negate();
      ade.addScaledVector(up, -ade.dot(up)).normalize();
      w.crossVectors(ade, up).normalize();
      q.copy(donde.p).addScaledVector(w, 0.36 * lado).addScaledVector(up, 0.2 + PISA(donde.s));
      P.setXYZ(i, q.x, q.y, q.z);
      LX.setXYZ(i, w.x * 0.62, w.y * 0.62, w.z * 0.62);
      LY.setXYZ(i, ade.x * 0.95, ade.y * 0.95, ade.z * 0.95);
      nace.setX(i, t);
      for (const a of [P, LX, LY, nace]) a.needsUpdate = true;
    },
    /** Cuántas se ven. */
    cuantas: (t) => nace.array.reduce((s, v) => s + (t - v >= 0 && t - v < BORRA ? 1 : 0), 0),
  });
}

// ── La nieve de la cumbre ──
/** Los copos caen solo allá arriba: el primero, a la altura de la bandera; el último, donde empieza el bosque. */
function copos(alto, cuanto) {
  const c = rellanos.cumbre, n = 520, az = semilla(29), p = [];
  for (let i = 0; i < n; i++) p.push(az(), az(), az(), i / n);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('k', new T.BufferAttribute(new Float32Array(p), 4));
  const m = enCapa(new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uAlto: alto, uCuanto: cuanto },
    vertexShader: `attribute vec4 k; uniform float uTiempo, uAlto, uCuanto, uViento; varying float vA; void main(){
      float u = fract(uTiempo*(.042 + .03*k.x) + k.y), h = 1. - u, R = mix(17., 6.5, h), a = k.z*6.2832;
      vec3 p = vec3(${c.x.toFixed(2)}, ${(c.y - 17).toFixed(2)} + h*31., ${(c.z + 7).toFixed(2)});
      p.x += cos(a)*R*sqrt(k.x) + sin(uTiempo*.7 + k.y*20.)*.8 - u*(3. + 8.*uViento); p.z += sin(a)*R*sqrt(k.x)*.7 + cos(uTiempo*.6 + k.z*20.)*.6;
      vA = step(k.w, uCuanto)*smoothstep(0., .12, u)*smoothstep(1., .66, u); vec4 q = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*(.20 + .16*k.z)/-q.z, 2., 22.); }`,
    fragmentShader: `varying float vA; uniform float uNoche; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(mix(vec3(1.), vec3(.80, .87, 1.), uNoche), smoothstep(1., .45, r)*vA*.95); ${FIN} }`,
  })));
  m.renderOrder = 27;
  return m;
}
/** El muñeco: dos bolas, su bufanda, un gorro prestado y ramitas por brazos. Mide 2.3. */
function muneco() {
  const m = new Modelo(), N = '#f4f8fd', S = '#dfe9f4', RO = '#d8432f', VE = '#1f7a63', CA = '#6b4226';
  m.esfera(1.5, S, { y: -0.06, sy: 0.13, sz: 0.8, n: 22 }).esfera(0.78, N, { y: 0.66, sy: 0.93, n: 26 }).esfera(0.55, N, { y: 1.66, sy: 0.95, n: 24 });
  // La cara: dos carbones, la zanahoria y la sonrisa de piedritas.
  for (const l of [-1, 1]) m.esfera(0.062, '#23262b', { x: 0.17 * l, y: 1.78, z: 0.5, n: 10 });
  m.pon(new T.ConeGeometry(0.075, 0.42, 10), '#ef7d23', { y: 1.66, z: 0.72, rx: PI / 2 });
  for (let i = -2; i <= 2; i++) m.esfera(0.032, '#23262b', { x: i * 0.09, y: 1.44 + i * i * 0.017, z: 0.52 - Math.abs(i) * 0.02, n: 8 });
  for (const y of [0.98, 0.68, 0.4]) m.esfera(0.058, '#23262b', { y, z: 0.74 - (y - 0.66) ** 2 * 0.6, n: 8 });
  // La bufanda: una vuelta y sus dos puntas con fleco.
  m.pon(new T.TorusGeometry(0.41, 0.125, 10, 30), RO, { y: 1.2, rx: PI / 2, sz: 0.8 });
  for (const [x, l, a] of [[0.2, 0.62, 0.16], [0.36, 0.46, -0.1]]) {
    m.bloque(0.21, l, 0.09, RO, { x, y: 1.14 - l / 2, z: 0.56, rz: a, rx: -0.12, r: 0.04 }).bloque(0.215, 0.075, 0.095, '#fff1d6', { x: x + sin(a) * l * 0.36, y: 1.14 - l * 0.84, z: 0.585, rz: a, rx: -0.12, r: 0.02 });
  }
  // El gorro de lana, con su vuelta y su borla.
  m.torno([[0.47, 0], [0.485, 0.14], [0.43, 0.32], [0.3, 0.47], [0.12, 0.56], [0, 0.575]], VE, { y: 1.93, n: 26 }).pon(new T.TorusGeometry(0.455, 0.09, 10, 30), '#fff1d6', { y: 1.97, rx: PI / 2 }).esfera(0.15, '#fff1d6', { y: 2.55, n: 14 });
  for (const [l, a] of [[-1, 0.62], [1, 0.42]]) {
    const x = 0.62 * l, y = 1.05, dx = 0.86 * l * cos(a), dy = 0.86 * sin(a);
    m.tubo([[x, y, 0.1], [x + dx * 0.5, y + dy * 0.42, 0.14], [x + dx, y + dy, 0.12]], 0.05, CA, { n: 7 }).tubo([[x + dx * 0.68, y + dy * 0.62, 0.13], [x + dx * 0.98, y + dy * 0.52, 0.2]], 0.032, CA, { n: 6 });
  }
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** Cada cuánto juegan a la nieve y a los cuántos segundos sale cada bola: [segundo, de quién, a quién]. Lo leen también sus gestos (vida.js). */
const CADA = 34, TIROS = [[3, 'chiquitin', 'camisita'], [9.5, 'camisita', 'chiquitin']], VUELO = 1.15;
export const juego = {
  hay: 0,
  /** Lo que hace con las manos quien tira o recibe, o nulo: `tira` y `toca`, de 0 a 1. */
  de(quien, t) {
    if (this.hay < 0.5) return null;
    const u = ((t % CADA) + CADA) % CADA;
    for (const [c, a, b] of TIROS) {
      if (a === quien && u > c - 1.6 && u < c + 1) return { arma: paso(c - 1.6, c - 0.5, u) * (1 - paso(c - 0.12, c + 0.1, u)), tira: paso(c - 0.12, c + 0.1, u) * (1 - paso(c + 0.4, c + 1, u)), toca: 0 };
      if (b === quien && u > c + 0.4 && u < c + 3) return { arma: 0, tira: 0, toca: paso(c + 0.4, c + 0.9, u) * (1 - paso(c + 2.1, c + 3, u)) };
    }
    return null;
  },
};
/** La nieve de arriba: el suelo se blanquea más abajo (suelo.js: `uNevada`), caen copos, hay un muñeco y dos se tiran bolas. */
export function nevada(alto, osos) {
  const G = new T.Group(), cae = { value: 0 }, co = copos(alto, cae), mu = muneco(), c = rellanos.cumbre, bola = new T.Mesh(new T.SphereGeometry(0.3, 14, 10), mate({ vertexColors: false, color: '#f6faff' })), polvo = estallido(alto);
  mu.position.set(c.x - 1.95, c.y, c.z + 2.25);
  mu.rotation.y = -0.16;
  mu.scale.setScalar(0.86);
  bola.castShadow = true;
  G.add(co, mu, bola, polvo);
  const boca = (q) => { const o = osos[q]; return [o.obj.position.x, o.obj.position.y, o.obj.position.z, o.alto]; };
  return Object.assign(G, {
    /** `nevada`: cuánta hay en el suelo; `cae`: cuánta está cayendo; `t`: los segundos. */
    mueve(t, hay, nieva, junta) {
      U.uNevada.value = hay;
      G.visible = hay > 0.02;
      if (!G.visible) { juego.hay = 0; return; }
      cae.value = nieva; co.visible = nieva > 0.01;
      mu.visible = hay > 0.6;
      juego.hay = hay > 0.6 && !junta ? 1 : 0;
      const u = ((t % CADA) + CADA) % CADA;
      bola.visible = false;
      polvo.visible = false;
      if (juego.hay) for (const [s, a, b] of TIROS) {
        const w = (u - s) / VUELO, [x, y, z, A] = boca(a), [x2, y2, z2, B] = boca(b), l = Math.sign(x2 - x);
        if (u > s - 1.1 && w < 0) { bola.visible = true; bola.position.set(x + l * A * 0.29, y + A * mezcla(0.5, 0.78, paso(s - 1.1, s - 0.5, u)), z + A * 0.26); bola.scale.setScalar(paso(s - 1.1, s - 0.6, u)); }
        // Por encima del guía, que los mira pasar.
        if (w >= 0 && w < 1) { bola.visible = true; bola.scale.setScalar(1); bola.position.set(mezcla(x + l * A * 0.3, x2 - l * B * 0.05, w), mezcla(y + A * 0.8, y2 + B * 0.42, w) + 15 * w * (1 - w), mezcla(z + A * 0.26, z2 + B * 0.34, w)); }
        if (w >= 1 && w < 1.9) { polvo.visible = true; polvo.position.set(x2 - l * B * 0.05, y2 + B * 0.42, z2 + B * 0.36); polvo.material.uniforms.uU.value = (w - 1) / 0.9; }
      }
    },
  });
}
/** La bola al deshacerse. */
function estallido(alto) {
  const n = 34, az = semilla(3), p = [], g = new T.BufferGeometry();
  for (let i = 0; i < n; i++) { const a = az() * 2 * PI, e = az() * PI - PI / 2; p.push(cos(a) * cos(e), sin(e) + 0.35, Math.abs(sin(a) * cos(e))); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
  return enCapa(new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uAlto: alto, uU: { value: 0 } },
    vertexShader: 'uniform float uAlto, uU; void main(){ vec3 p = position*(1.5*(1. - pow(1. - uU, 2.5))); p.y -= 2.2*uU*uU; vec4 q = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*(.42 - .25*uU)/-q.z, 2., 40.); }',
    fragmentShader: `uniform float uU; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(vec3(1.), smoothstep(1., .5, r)*(1. - uU)); ${FIN} }`,
  })));
}
