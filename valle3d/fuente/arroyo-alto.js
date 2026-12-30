// (873) El arroyo de la montaña, de donde nace a la poza. Sale de una grieta con nieve, baja a saltos cortos (cada uno con su labio, su velo blanco y su remanso
// oscuro), moja la roca de los lados, y donde pega levanta rocío. El cauce es el de siempre: aquí solo están su color, sus piedras y su brisa.
import * as T from 'three';
import { UA } from './agua.js';
import { roca } from './camino.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { pena } from './piedra-viva.js';
import { altura, rellanos, rioAlto } from './terreno.js';
import { semilla } from './util.js';

/** La grieta de donde sale, para el sombreador del suelo (ladera-viva.js): roca honda y mojada, sin luz, bajo la repisa de los tres. */
export const GRIETA = (() => { const { p } = rioAlto[0]; return `vec3(${(p.x + 0.25).toFixed(2)}, ${(p.y + 0.35).toFixed(2)}, ${(p.z + 0.1).toFixed(2)})`; })();
/** Lo que rio-vivo.js pinta de la poza para arriba. Trae hechos `s`, `enc`, `lomo`, `noche`, `dista` y `azul`. */
export const ALTO = /* glsl */ `
      if (P.z < 63. && vT < .999) {
        // Las orillas se deshilachan entre las piedras.
        if (s > .80 + .22*ruido(vec2(vS.y*1.9, vS.x*2.)) - .16*ruido(vec2(vS.y*5.3 + 9., vS.x*3.))) discard;
        // Los saltos no van a compás: unos largos, otros cortos, y el labio va torcido y roto.
        float sube = P.y*.44 + 1.15*ruido(vec2(P.y*.36, 7.)) + (ruido(vec2(vS.x*1.7 + floor(P.y*.3)*5., P.y*.9)) - .5)*.95 + vS.x*.16*sin(P.y*1.3);
        float t0 = 1. - fract(sube), emp = clamp(.35 + vT*.9, 0., 1.);
        // El velo: hebras que bajan rápido desde el labio y se abren al llegar abajo.
        float h1 = ruido(vec2(vS.x*4.6, vS.y*.55 - t*2.4))*.55 + ruido(vec2(vS.x*11. + 3., vS.y*1.1 - t*3.9))*.45;
        float velo = smoothstep(.0, .07, t0)*smoothstep(mix(.40, 1.5, emp*emp), .16, t0);
        // El remanso: hondo, con la roca debajo y el cielo encima.
        vec3 roca = mix(vec3(.050,.105,.135), vec3(.165,.235,.255), ruido(P.xz*2.1 + P.y))*mix(1., .34, noche);
        vec3 hondo = mix(mix(uRio, uAgua, .55)*vec3(.50,.80,.80), uNiebla, .10 + .22*smoothstep(.45, .80, lomo));
        vec3 a = mix(roca, hondo, smoothstep(1., .55, s)*.85);
        a = mix(a, azul*mix(.86, 1.08, ruido(vec2(P.y*1.3 - t*.8, vS.x*2.))), dista*.78);
        a = mix(a, mix(uRioBajo, uNiebla, .30), .34*smoothstep(.07, .0, t0)); // el labio, delgado y claro
        float bl = clamp(velo*smoothstep(.20, .62, h1 + velo*.34 - s*.12) + .55*smoothstep(.62, .86, s + (enc - .5)*.4)*(.4 + .6*emp) + .8*smoothstep(.80, .97, enc)*(.3 + .7*emp), 0., 1.);
        // El primer tramo cae a hilos: entre uno y otro se ve la roca mojada, y hacia los lados se van soltando. Parejo y con el canto duro, parecía hielo recortado.
        float alta = smoothstep(33., 36.5, P.y);
        if (alta > 0.) {
          float hi = vS.x*7.5 + sin(vS.y*.8 + 2.)*.5, he = ruido(vec2(hi, vS.y*.34 - t*1.9))*.58 + ruido(vec2(hi*2.3 + 4., vS.y*.62 - t*3.1))*.42, lado = s + (he - .5)*.95;
          a = mix(a, mix(roca*1.15, azul*.62, smoothstep(.75, .1, lado)*.8), alta);
          bl = mix(bl, smoothstep(.40, .66, he + .16*velo - .26*s*s)*mix(1., .45, smoothstep(.55, .95, lado)), alta);
          a = mix(a, roca*.85, alta*smoothstep(.62, .98, lado)*(1. - bl*.6));
        }
        a = mix(a, uEspuma*mix(vec3(1.), vec3(.40,.50,.70), noche)*(.86 + .16*h1), bl*mix(.93, .84, dista));
        a += uBrillo*smoothstep(.84, .95, ruido(vec2(P.x*4.2, P.y*5. - t*1.5)))*(1. - bl)*mix(.22, .14, noche);
        // Sale de lo oscuro de la grieta: ahí todavía no le da la luz.
        a = mix(vec3(.010,.026,.042)*mix(1., .5, noche), a, smoothstep(.55, 2.3, distance(P, ${GRIETA})));
        c = mix(a*mix(1., .80, noche), c, smoothstep(58., 63., P.z));
      }`;

/** Las piedras mojadas: las que cierran el frente de la poza y las que aprietan la corriente a los lados. */
export function piedrasDelAlto(m) {
  const az = semilla(8731), MOJADA = [['#5d7787', '#a8bbc3'], ['#688190', '#b3c3c8'], ['#54707f', '#9bb0b9']];
  // El frente de la poza, cerrado con piedras: el agua solo sale por el medio.
  const { poza } = rellanos;
  for (const [an, R, s] of [[0.22, 2.95, 0.62], [0.62, 2.85, 0.8], [1.42, 2.75, 0.74], [1.78, 2.9, 0.92], [2.2, 3.0, 0.7]])
    pena(m, { x: poza.x + 0.2 + Math.cos(an) * R, y: poza.y + 0.02, z: poza.z + Math.sin(an) * R, s, sy: 0.92, i: Math.round(an * 7) % 8, ry: an * 5, tonos: MOJADA[Math.round(an * 3) % 3], musgo: '#4d7a3c', capas: 0.7, agua: poza.y + 0.3, fina: 2 });
  // A un lado y al otro, sin ritmo: donde se juntan, el agua salta.
  for (let k = 3; k < rioAlto.length - 3; k += 2 + Math.floor(az() * 4)) {
    const lado = az() < 0.5 ? -1 : 1, q = rioAlto[k], s = 0.34 + az() ** 1.6 * 0.72, d = lado * (0.74 + s * 0.52 + az() * 0.2), x = q.p.x + q.w.x * d, z = q.p.z + q.w.z * d, y = altura(x, z), cae = y - Math.min(...[[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => altura(x + a * s * 0.5, z + b * s * 0.5)));
    m.pon(roca(k), ['#8fa6b5', '#7f97a7', '#a3b6bf'][k % 3], { x, y: y - s * 0.05 - Math.max(0, cae - s * 0.6) * 0.6, z, // (879) en lo más empinado se hunde: una se quedaba en el aire
      sx: s, sy: s * (0.7 + az() * 0.5), sz: s, ry: az() * 6.28, rx: (az() - 0.5) * 0.4 });
  }
}

/** El rocío: nubecitas que nacen donde el agua pega, suben y se deshacen. [x, y, z, tamaño, fuerza] */
export function rocio(otros = []) {
  const { poza } = rellanos, n = rioAlto, sitios = [[poza.x - 0.3, poza.y + 0.9, poza.z - 0.5, 3.4, 1], [poza.x + 0.9, poza.y + 0.7, poza.z + 0.5, 2.6, 0.8], ...[[5, 1.7, 0.5], [8, 1.9, 0.6], [12, 1.8, 0.55], [25, 2, 0.6], [31, 1.7, 0.45]].map(([i, s, f]) => [n[i].p.x, n[i].p.y + 0.25, n[i].p.z + 0.3, s, f]), ...otros];
  const az = semilla(8732), lista = sitios.flatMap(([x, y, z, s, f]) => Array.from({ length: 4 }, (_, i) => [x + (az() - 0.5) * s * 0.5, y, z + 0.2 * i, s * (0.75 + az() * 0.5), f, i / 4 + az() * 0.12]));
  const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry();
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(lista.flatMap((v) => v.slice(0, 4))), 4));
  g.setAttribute('dato', new T.InstancedBufferAttribute(new Float32Array(lista.flatMap((v) => v.slice(4))), 2));
  g.instanceCount = lista.length;
  const o = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UA },
    vertexShader: `attribute vec4 en; attribute vec2 dato; varying vec2 vQ; varying vec3 vMundo; varying vec3 vK; uniform float uTiempo;
      void main(){ float t = fract(uTiempo*.085 + dato.y); vQ = position.xy; vec3 c = en.xyz + vec3(.35*t, .42*t, .1)*en.w; vMundo = c; vK = vec3(t, dato.y*9., dato.x*sin(3.1416*t));
        vec4 p = modelViewMatrix*vec4(c, 1.); p.xy += position.xy*en.w*(.55 + .75*t); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vMundo, vK; uniform vec3 uEspuma, uNube; ${NIEBLA} ${RUIDO}
      void main(){ float r = length(vQ)*2., n = fbm(vQ*2.6 + vK.y + vec2(0., -vK.x*.8)); float a = smoothstep(1., .15, r + (n - .47)*.9)*vK.z*.34;
        if (a < .004) discard; gl_FragColor = vec4(conNiebla(mix(uEspuma, uNiebla, .35)*mix(1., .52, uNoche), vMundo), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('uniform vec3 uEspuma, uNube;', 'uniform vec3 uEspuma;'),
  }));
  o.frustumCulled = false;
  o.renderOrder = 6;
  return o;
}
