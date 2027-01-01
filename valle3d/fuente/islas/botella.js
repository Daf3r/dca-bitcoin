// (905) El frasco de la maqueta. Va con lo de la espalda, que se baja al abrirla: en la portada no hacía falta.
// Las dos pinceladas de luz son opacas.
import * as T from 'three';
import { U, mate, RUIDO } from './materiales.js';
import { Modelo } from './util.js';
import { CENTRO, HONDO } from './maqueta-corte.js';

const CY = HONDO - 6.4 + 56, CZ = CENTRO[1];
/** (904) [x, alto, fondo]: el asiento, la panza, los hombros y el cuello, que es corto para que el frasco quepa entero en la pantalla. */
const molde = [
  [-123, .01, .01], [-123, 40, 96], [-122, 48, 109], [-118.5, 53, 115], [-112, 55.6, 118.4],
  [-100, 56, 119], [-50, 56, 119], [30, 56, 119], [94, 56, 119], [104, 55.4, 117.6], [112, 52.4, 110], [118.5, 46, 95], [123.5, 37.6, 74],
  [127.5, 29.6, 52], [131, 23.6, 34], [134.5, 20.6, 24], [138, 20, 20.4], [142, 20, 20], [152, 20, 20],
];
/** El punto del frasco en `u`, de 0 en el asiento a 1 en la boca: el perfil va por una curva que pasa por el molde, sin esquinas. `a`: la vuelta. */
function puntoDelFrasco(u, a) {
  const n = molde.length - 1, q = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(q), t = q - i, de = j => molde[Math.min(n, Math.max(0, j))];
  const [x, y, z] = [0, 1, 2].map(k => {
    const [p0, p1, p2, p3] = [de(i - 1)[k], de(i)[k], de(i + 1)[k], de(i + 2)[k]];
    // Cada tramo sube o baja sin pasarse: la pendiente nunca es más de tres veces la suya.
    const m = (a1, b1) => (a1 * b1 <= 0 ? 0 : Math.sign(a1) * Math.min(Math.abs(a1 + b1) / 2, 3 * Math.abs(a1), 3 * Math.abs(b1))), m1 = m(p1 - p0, p2 - p1), m2 = m(p2 - p1, p3 - p2);
    return p1 + t * (m1 + t * (3 * (p2 - p1) - 2 * m1 - m2 + t * (m1 + m2 - 2 * (p2 - p1))));
  });
  const cuello = Math.max(0, Math.min(1, (x - 100) / 34)), potencia = .56 + .44 * cuello * cuello * (3 - 2 * cuello);
  const forma = c => Math.sign(c) * Math.abs(c) ** potencia;
  return [x, CY + y * forma(Math.cos(a)), CZ + z * forma(Math.sin(a))];
}

export function botella() {
  // La normal sale de la curva y no de las caras: el canto del vidrio se escoge con ella y, de las caras, salía dentado en los hombros.
  const puntos = [], normales = [], caras = [], pasos = 72, anillos = 60, e = 1e-3, V = (...q) => new T.Vector3(...puntoDelFrasco(...q));
  for (let i = 0; i <= anillos; i++) {
    for (let j = 0; j < pasos; j++) {
      const a = (j + .5) * Math.PI * 2 / pasos, u = i / anillos, d = V(Math.min(1, u + e), a).sub(V(Math.max(0, u - e), a)), n = V(u, a - e * 9).sub(V(u, a + e * 9)).cross(d);
      if (n.lengthSq() < 1e-14) n.set(-1, 0, 0);
      n.negate();
      puntos.push(...puntoDelFrasco(u, a));
      normales.push(...n.normalize().toArray());
      if (!i) continue;
      const q = pasos * (i - 1) + j, v = pasos * (i - 1) + (j + 1) % pasos;
      caras.push(q, v, q + pasos, v, v + pasos, q + pasos);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(normales, 3));
  g.setIndex(caras);
  const cristal = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { uNoche: U.uNoche },
    vertexShader: `
      varying vec3 vN, vP;
      void main(){
        vP = position;
        vN = normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    // Dos pinceladas paralelas a la botella, que se afinan en los extremos.
    fragmentShader: `
      varying vec3 vP, vN;
      uniform float uNoche;
      void main() {
        vec3 V = normalize(cameraPosition - vP), N = normalize(vN);
        float cara = dot(N, V);
        float x = vP.x;
        float trazo = min(length(vec2((x + 65.) / 20., (N.y - .8) * 35.)),
                          length(vec2((x + 33.) / 5., (N.y - .8) * 32.)));
        bool brillo = trazo < 1. && cara > .3 && N.z > .1;
        bool pie = abs(x + 114.) < .9 && N.x > -.6 && N.y < .17;
        float borde = .237 + .072 * smoothstep(100., 140., x);
        if (cara > borde && !brillo && !pie) discard;
        vec3 agua = mix(vec3(.035,.32,.36),vec3(.47,.9,.8),smoothstep(.01,.83,cara / borde));
        vec3 tinte = mix(agua,vec3(.94,1.,.98),brillo ? .87 : .12);
        gl_FragColor = vec4(tinte * (1. - .56 * uNoche), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  cristal.name = 'Botella · borde de aguamarina y dos trazos de esmalte';
  cristal.userData.entera = true;
  // Se descarta el centro del frasco antes de dibujar el borde. Sin refracción ni otra cámara.
  cristal.renderOrder = 4;
  const m = new Modelo(), x = 149;
  const aro = (u, r, d, c) => m.pon(new T.TorusGeometry(r, d, 7, 42), c, { x: u, y: CY, z: CZ, ry: Math.PI / 2 });
  aro(138.5, 20, 1.6, ['#1a7574', '#95d8be']);
  aro(143.5, 20, 1, '#67b5a1');
  aro(149, 21, 3, ['#196d68', '#80d9be']);
  aro(153.6, 21, 2.6, ['#3b978c', '#d3f9e7']);
  aro(151.2, 22.4, 1.45, ['#96541b', '#ffe594']);
  m.cil(17.8, 19, 18, ['#a46233', '#eab77a'], { x: x + 11, y: CY, z: CZ, rz: -Math.PI / 2, n: 42 });
  m.cil(19, 18.1, 1.6, '#e8bb81', { x: x + 20.8, y: CY, z: CZ, rz: -Math.PI / 2, n: 42 });
  // Una rosa de los vientos, grabada en el corte del corcho.
  aro(170.7, 13.9, .4, '#8f502e');
  for (let j = 0; j < 8; j++) {
    const a = Math.PI * j / 4, h = j % 2 ? 6.4 : 12;
    m.pon(new T.ConeGeometry(1.85, h, 4), j % 2 ? '#a46839' : '#814322',
      { x: 170.74, y: CY + h * .5 * Math.cos(a), z: CZ + h * .5 * Math.sin(a), rx: a });
  }
  const tapon = new T.Mesh(m.geometria(), mate({}, {
    cabeza: RUIDO,
    color: `
      float p = ruido(vMundo.yz * vec2(.72,1.34) + vMundo.x * vec2(1.31,.56));
      float h = ruido(vMundo.xz * .32 + vMundo.y * .25);
      if (vMundo.x > 156.) diffuseColor.rgb *= (.78 + .24*h + .29*p) * (1. - .59 * smoothstep(.72,.83,p));
      else diffuseColor.rgb *= .9 + .22*h;`,
    brillo: 'if (vMundo.x < 156.) outgoingLight += .33 * pow(max(0., dot(normalize(vViewPosition), normal)), 20.);',
    seco: true,
  }));
  tapon.name = 'Corcho con rosa de los vientos y aro de latón';
  tapon.castShadow = tapon.receiveShadow = true;
  tapon.userData.entera = true;
  return [cristal, tapon];
}
