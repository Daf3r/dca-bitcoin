// (846) Las noches de luna llena, el nido de la playa de adelante se abre: la arena se mueve, asoman las tortuguitas y bajan sesenta al mar, cada una por su lado y a su paso. Qué noches y a qué horas, en noches.js.
// Van por el camino que ya está libre para las que anidan (costa.js: DONDE_SUBEN), a las horas en que no hay ninguna. Sale del reloj y nunca se enciman: cada una espera a que su lugar esté libre (`TABLA`).
import * as T from 'three';
import { UA } from './agua.js';
import { camas } from './anidan.js';
import { mate, RUIDO, U } from './materiales.js';
import { nacenHoy, nocheDe, SALEN } from './noches.js';
import { AGUA } from './terreno.js';
import { hecho, mezcla, Modelo, paso, semilla, tope } from './util.js';
import { hermanitas, PASO_T, piso, remada } from './vida-playa.js';

const { PI, atan2, ceil, cos, exp, floor, hypot, max, min, sin } = Math, TAU = PI * 2;
/** Cuántas son, lo que dura todo, dónde está el nido y lo que miden de largo, en metros. */
export const DURA = 350, BOCA = [14.4, 115.6], LARGO = 0.86;
/** Bajan por aquí; cada una se abre a un lado de esta línea. Las dos últimas ya son agua. */
const LINEA = [BOCA, [16.4, 118.4], [17.3, 123], [16, 129.4], [12.6, 135.6], [9, 141.4], [6.8, 148], [5.6, 156]];
/** Lo que tarda en asomarse, a cuánto camina y a cuánto nada, en segundos y metros por segundo. */
const NACE = 2.6, VA = 0.42, NADA = 1.25;
const N = 130; let media = null;
/** La línea de en medio, medida una vez: [x, z, hacia dónde (x, z)] y su largo. */
const enMedio = () => { if (!media) { const c = new T.CatmullRomCurve3(LINEA.map(([x, z]) => new T.Vector3(x, 0, z))), P = new T.Vector3(), D = new T.Vector3(); media = { L: c.getLength(), p: Array.from({ length: N + 1 }, (_, i) => { c.getPointAt(i / N, P); c.getTangentAt(i / N, D); return [P.x, P.z, D.x, D.z]; }) }; } return media; };

/** El camino de la que sale en `[x0, z0]` y baja a `lado` metros de la línea: puntos cada cuarto de metro, con su piso, hacia dónde mira y lo que se inclina. */
function carril(x0, z0, lado, f) {
  const { L, p } = enMedio(), q = [], l = [0];
  for (let i = 0; i <= N; i++) { const [x, z, dx, dz] = p[i], d = (i / N) * L, k = paso(0, 5.5, d), w = lado * k * mezcla(1, 1.35, paso(22, 34, d)) + 0.16 * k * sin(d * 0.9 + f); q.push([x + dz * w + (x0 - BOCA[0]) * (1 - k), z - dx * w + (z0 - BOCA[1]) * (1 - k)]); if (i) l.push(l[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); }
  const total = l[N], pasos = ceil(total / 0.25), S = []; let j = 0, moja = total;
  for (let i = 0; i <= pasos; i++) { const d = min(total, i * 0.25); while (j < N - 1 && l[j + 1] < d) j++; const t = tope((d - l[j]) / (l[j + 1] - l[j])), x = mezcla(q[j][0], q[j + 1][0], t), z = mezcla(q[j][1], q[j + 1][1], t), y = piso(x, z); if (y < AGUA && d < moja) moja = d; S.push([x, z, y]); }
  const V = S.map(([x, z, y], i) => { const a = S[max(0, i - 1)], b = S[min(pasos, i + 1)], r = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, z, y, atan2(b[0] - a[0], b[1] - a[1]), Math.atan((b[2] - a[2]) / r)]; });
  return { L: total, moja, en: (d) => { const g = tope(d / 0.25, 0, pasos - 0.001), i = floor(g), t = g - i, a = V[i], b = V[i + 1]; return a.map((v, n) => mezcla(v, b[n], t)); } };
}
/** Los metros andados a los `t` segundos de asomarse: camina un trecho, toma aire y sigue; en el agua, agarra vuelo. */
function andado(q, t) {
  const e = t - NACE - q.duda; if (e <= 0) return 0;
  const seco = (s) => VA * q.v * (s - (0.82 * q.cada * sin((TAU * s) / q.cada)) / TAU); if (e <= q.aLaOrilla) return seco(e);
  const s = e - q.aLaOrilla, v0 = VA * q.v * (1 - 0.82 * cos((TAU * q.aLaOrilla) / q.cada)); return q.c.moja + v0 * s + (NADA - v0) * (s - 1.6 * (1 - exp(-s / 1.6)));
}
/** Dónde está esa en el segundo `t` desde que se abre el nido, o nada: [x, z, piso, rumbo, cuesta], los metros andados y cuánto ha salido. */
function donde(q, t) { const e = t - q.sale; if (e < 0) return null; const d = andado(q, e); return d >= q.c.L ? null : { p: q.c.en(d), d, nace: paso(0, NACE, e), e }; }

/** De cada una, medios segundos hasta que se asoma y su número de suerte. Lo busca `node valle3d/carriles-crias.mjs`: con estos, ninguna pasa a menos de `CERCA` de otra (tests/noches_de_la_tortuga.mjs). Cambiar algo del camino o del paso pide otra tabla. */
export const TABLA = [[24, 1], [37, 54], [47, 113], [53, 131], [64, 169], [71, 178], [80, 184], [89, 193], [93, 212], [105, 321], [107, 408], [120, 589], [123, 765], [134, 1010], [137, 1229], [148, 1541], [152, 1840], [161, 2180], [167, 2532], [177, 2949], [184, 3382], [199, 3935], [201, 4454], [212, 5052], [218, 5647], [226, 6275], [232, 6919], [248, 7683], [254, 8461], [259, 9239], [271, 10080], [275, 10916], [284, 11783], [288, 12642], [299, 13564], [306, 14503], [319, 15529], [320, 16493], [325, 17458], [334, 18460], [344, 19506], [354, 20614], [363, 21765], [370, 22927], [380, 24132], [388, 25374], [393, 26604], [407, 27932], [414, 29271], [423, 30643], [425, 31979], [437, 33385], [439, 34748], [455, 36228], [456, 37648], [469, 39156], [471, 40610], [474, 42036], [485, 43519], [493, 45020]];
/** La que sale a los `sale` medios segundos, con todo lo suyo sacado de su número. */
export function hermana([sale, n], i = 0) {
  const az = semilla(n * 97 + 8461), a = az() * TAU, r = 0.95 * Math.sqrt(az()), q = { i, sale: sale / 2, s: LARGO * (0.92 + 0.16 * az()), f: az(), v: 0.88 + 0.26 * az(), cada: 6.2 + 3 * az(), duda: 0.3 + 1.6 * az(), mira: (az() - 0.5) * 2.2, c: carril(BOCA[0] + r * sin(a), BOCA[1] + r * cos(a), (az() - 0.5) * 3.9, az() * 9) };
  let A = 0, B = 240; const seco = (s) => VA * q.v * (s - (0.82 * q.cada * sin((TAU * s) / q.cada)) / TAU); for (let j = 0; j < 24; j++) { const m = (A + B) / 2; if (seco(m) < q.c.moja) A = m; else B = m; }
  q.aLaOrilla = B; return q;
}

/** De noche la luna les da en el lomo: la playa es grande y ellas, chiquitas. */
const LUNA = 'if (uNoche > .01) { vec3 nl = normalize((vec4(normal, 0.)*viewMatrix).xyz); float cae = smoothstep(-.15, .95, nl.y), bo = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.); outgoingLight += (diffuseColor.rgb*vec3(.20,.25,.34)*cae + (diffuseColor.rgb*.7 + .12)*vec3(.36,.50,.76)*bo*cae)*uNoche; }';
/** Los rastros: por donde pasó cada una quedan dos hileras de comitas, y se borran al final. */
function rastros(l) {
  const p = [], por = [], cuando = [], I = [], ANCHO = 0.62;
  for (const q of l) {
    const n = floor((q.c.moja - 0.3) / 0.4), c0 = p.length / 3; let t = 0;
    for (let i = 0; i <= n; i++) { const d = 0.35 + i * 0.4, [x, z, , ry] = q.c.en(d); while (andado(q, t) < d && t < 300) t += 0.25; for (const a of [-1, 0, 1]) { const X = x + a * ANCHO * cos(ry), Z = z - a * ANCHO * sin(ry); p.push(X, piso(X, Z) + 0.022, Z); por.push(a * ANCHO / q.s, d / (PASO_T * q.s) + q.f); cuando.push(q.sale + t + 0.9); } if (i) for (const k of [0, 1]) { const b = c0 + i * 3 + k; I.push(b - 3, b, b - 2, b - 2, b, b + 1); } }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new Modelo(); hecho('seca', () => m.pon(g, '#ffffff'))(m);
  const G = m.geometria(); G.setAttribute('por', new T.Float32BufferAttribute(por, 2)); G.setAttribute('cuando', new T.Float32BufferAttribute(cuando, 1));
  const va = { value: new T.Vector2() }, o = new T.Mesh(G, mate({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uVa: va } }, {
    cabezaV: 'attribute vec2 por; attribute float cuando; uniform vec2 uVa; varying vec3 vPor;', vertice: 'vPor = vec3(por, smoothstep(cuando, cuando + .8, uVa.x)*uVa.y);', cabeza: 'varying vec3 vPor;',
    color: `vec2 q = vPor.xy; float l = q.x > 0. ? 1. : -1., y = (fract(q.y*2. + (l > 0. ? .25 : .75)) - .5)*.5, x = abs(q.x) - .43, coma = 1. - smoothstep(.45, 1.1, length(vec2((x + y*y*3.)/.15, (y - .32*x)/.075))), cola = (1. - smoothstep(.01, .045, abs(q.x + .02*sin(q.y*19.))))*.6;
      diffuseColor.rgb *= vec3(.36,.28,.19); diffuseColor.a = vPor.z*max(coma, cola)*.56*(1. - smoothstep(.06, .30, fwidth(q.y))*.62);` }));
  o.receiveShadow = true; o.renderOrder = 1; o.frustumCulled = false; return { o, pon: (t) => va.value.set(t, 1 - paso(DURA - 70, DURA - 8, t)) };
}

/** Lo que levanta la arena floja del nido (anidan.js: cama), para que no salgan metidas en ella. */
const loma = (x, z) => 0.09 * paso(1.9, 0.1, hypot(x - BOCA[0], z - BOCA[1]));
/** La sombra que cada una deja debajo: con la luna alta casi no la hace, y sin ella parecía que no tocaban la arena. */
export const sombritas = (n) => {
  const g = new T.PlaneGeometry(1.7, 1.7).rotateX(-PI / 2); g.setAttribute('moja', new T.InstancedBufferAttribute(new Float32Array(n * 3), 3));
  const o = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { uReloj: U.uReloj, uLuz: UA.uBrillo },
    vertexShader: 'attribute vec3 moja; varying vec2 q; varying vec3 vMoja; varying vec2 vEn; void main(){ q = uv*2. - 1.; vMoja = moja; vec4 w = instanceMatrix*vec4(position, 1.); vEn = w.xz; gl_Position = projectionMatrix*modelViewMatrix*w; }',
    // En la arena, su sombra. En el agua, el anillo donde la toca y las dos rayitas que deja atrás.
    fragmentShader: `varying vec2 q, vEn; varying vec3 vMoja; uniform float uReloj; uniform vec3 uLuz; ${RUIDO}
      void main(){
        float s = .78*(1. - smoothstep(.34, 1., length(q*vec2(1.1, 1.)))), te = ruido(vEn*5. + uReloj*.7) - .5, d = length(q/max(vMoja.yz, .01)) - 1. + te*.10, filo = smoothstep(.16, .02, abs(d - .03)), halo = .30*smoothstep(.62, .05, d)*step(0., d), cola = smoothstep(.10, .0, abs(abs(q.x) - vMoja.y*.7 + q.y*.42 + te*.06))*smoothstep(-.02, -.3, q.y + .1)*smoothstep(1., .55, length(q))*.5;
        gl_FragColor = mix(vec4(.02, .03, .07, s), vec4(uLuz*.9 + .05, max(max(filo*.8, halo), cola)*(.75 + te)), vMoja.x);
      }` }), n);
  o.frustumCulled = false; o.renderOrder = 1; return o;
};

/** `compila` prepara lo nuevo sin detener la pantalla; `pide`, un cuadro más. */
export function bajanCrias({ compila = async () => {}, pide = () => {} } = {}) {
  const G = new T.Group(), O = new T.Object3D(); let hay = null, listo = false, van = []; O.rotation.order = 'YXZ'; G.visible = false;
  /** Las arma por partes, ocho en cada cuadro, para que la pantalla no se detenga. */
  const arma = (deUna) => {
    do for (let i = 0; i < 8 && van.length < TABLA.length; i++) van.push(hermana(TABLA[van.length], van.length)); while (deUna && van.length < TABLA.length);
    if (van.length < TABLA.length) { pide(); return; }
    const l = van, o = hermanitas(l.length, 13, 128, 24, LUNA), hu = rastros(l), so = sombritas(l.length), ca = camas([[{ nido: BOCA, k: 'golfina', playa: 'frente', llega: 0, T: [-18, 0, 0, -18, 8, 8, DURA - 92] }, { talla: 0.36 }]], piso);
    o.frustumCulled = false; hay = { l, o, hu, ca, so }; G.add(o, hu.o, ca.o, so); listo = deUna; if (!deUna) compila(G.children).then(() => { listo = true; pide(); });
  };
  return {
    grupo: G,
    mueve(s, doce, hoy, deUna = false) {
      const de = nacenHoy(nocheDe(hoy, doce)) ? SALEN.find((a) => doce >= a - 60 && doce < a + DURA) : undefined, t = de === undefined ? 0 : doce - de; G.visible = false;
      if (de === undefined) { if (hay) { for (const m of [hay.o, hay.hu.o, hay.ca.o, hay.so]) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } G.clear(); hay = null; van = []; } return; }
      if (!hay) arma(deUna); if (!hay || !listo || t < -16) return;
      G.visible = true; hay.hu.pon(t); hay.ca.pon(0, t); hay.hu.o.visible = t > 0; const { l, o, so } = hay, va = o.geometry.attributes.va;
      l.forEach((q, i) => {
        const h = donde(q, t); if (!h) { O.scale.setScalar(0); O.position.set(BOCA[0], -4, BOCA[1]); O.updateMatrix(); o.setMatrixAt(i, O.matrix); so.setMatrixAt(i, O.matrix); return; }
        const { p: [x, z, y0, ry, cuesta], d, nace, e } = h, y = y0 + loma(x, z), flota = paso(AGUA + 0.02, AGUA - 0.28, y), hunde = paso(q.c.L - 5.5, q.c.L - 0.3, d), anda = paso(0, 0.8, d), sigue = d / (PASO_T * q.s) + q.f + flota * (e - q.aLaOrilla) * 0.5, saca = (1 - anda) * (e * 1.5);
        // Al asomarse saca primero la cabeza y se ayuda con las aletas; ve para los lados hasta que encuentra la luz del mar.
        { const [a, b] = remada(sigue + saca), [a2, b2] = remada(sigue + saca + 0.5 * (1 - flota)), k = mezcla(0.55, 1, flota); va.setXYZW(i, a, b * k, a2, b2 * k); } const busca = q.mira * (1 - paso(NACE * 0.7, NACE + q.duda + 1.6, e));
        O.position.set(x, mezcla(y, max(y, AGUA - 0.20), flota) - 0.62 * (1 - nace) - 1.1 * hunde - 0.05 * (1 - flota) + 0.02 * flota * sin(s * 2.1 + q.f * 9), z); O.scale.setScalar(q.s);
        O.rotation.set((1 - flota) * -cuesta - 0.62 * (1 - nace) + 0.2 * hunde, ry + busca + 0.06 * anda * sin(sigue * TAU), 0.05 * anda * cos(sigue * TAU)); O.updateMatrix(); o.setMatrixAt(i, O.matrix);
        O.position.y = max(y + 0.03, AGUA + 0.012); O.rotation.set((1 - flota) * -cuesta, ry, 0); O.scale.setScalar(q.s * nace * (1 - hunde)); O.updateMatrix(); so.setMatrixAt(i, O.matrix); so.geometry.attributes.moja.setXYZ(i, flota, 0.40, 0.46);
      });
      o.instanceMatrix.needsUpdate = so.instanceMatrix.needsUpdate = so.geometry.attributes.moja.needsUpdate = va.needsUpdate = true;
    },
  };
}
export { donde as dondeVa };
