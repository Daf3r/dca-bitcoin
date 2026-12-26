// (656) Un banco de nubes: las que se cierran y se abren al cambiar de mapa. Solo para su foto (retratos.mjs, `nubes.json`): no entra en la app.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { semilla } from './util.js';

/** Llena hacia la izquierda y con el borde en bolas a la derecha. `luz` y `sombra`: el color de la hora; `rosa`: lo que le da el sol. */
const nubarron = (luz = '#ffffff', sombra = '#a9c3dc', rosa = '#fff1da') => {
  const az = semilla(41), bolas = [], AL = 100, HILERAS = 9, PASO = 13.5;
  // De arriba (atrás) abajo (delante), hileras de copos: cada una tapa el pie de la anterior. El borde derecho, en bolas cada vez menores.
  for (let f = -1; f < HILERAS; f++) {
    const base = AL - 9 - f * PASO, borde = 14 + 9 * Math.sin(f * 2.3 + 0.6), copa = [az() * 6, az() * 6, 0.9 + az() * 0.5];
    const alto = (x) => 5.5 + 3.4 * Math.sin(x * 0.115 * copa[2] + copa[0]) + 2.2 * Math.sin(x * 0.27 + copa[1]);
    const pon = (x, y, r, z = 0) => bolas.push([x, base + y, f * 9 + z, r, base, az()]);
    for (let x = borde; x > -68; x -= 3.4 + az() * 1.8) {
      const fin = Math.min(1, (borde - x) / 20), h = alto(x) * (0.35 + 0.65 * fin);
      pon(x, h * 0.35, 4.2 + 3.8 * fin + az() * 1.6);
      pon(x + az() * 2, h, 3.4 + 2.6 * fin + az() * 1.8, 1.5);
      if (az() < 0.6) pon(x + az() * 3, h + 3 + az() * 2, 2.2 + az() * 1.7 + fin, 1);
    }
  }
  const g = new T.InstancedBufferGeometry(), b = mergeVertices(new T.IcosahedronGeometry(1, 6).deleteAttribute('uv').deleteAttribute('normal'));
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(bolas.flatMap((q) => q.slice(0, 4))), 4));
  g.setAttribute('az', new T.InstancedBufferAttribute(new Float32Array(bolas.flatMap((q) => q.slice(4))), 2));
  g.instanceCount = bolas.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { luz: { value: new T.Color(luz) }, sombra: { value: new T.Color(sombra) }, rosa: { value: new T.Color(rosa) } },
    vertexShader: `attribute vec4 en; attribute vec2 az; varying vec3 vN; varying float vAlza;
      void main(){
        vec3 n = normalize(position); float bulto = 1. + .05*sin(n.x*5. + az.y*40.)*sin(n.y*6. + az.y*17.)*sin(n.z*5. + az.y*29.);
        vec3 p = en.xyz + n*bulto*en.w*vec3(1.12, .96, 1.); vN = normalize(mix(n, vec3(0., .75, .65), .46)); vAlza = (p.y - az.x)/17.;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.);
      }`,
    fragmentShader: `varying vec3 vN; varying float vAlza; uniform vec3 luz, sombra, rosa;
      void main(){
        // La luz de cada bola y, sobre todo, la de su hilera: clara en la copa y en sombra donde nace.
        float l = dot(normalize(vN), normalize(vec3(-.3, .85, .45)))*.5 + .5, k = clamp(.5*smoothstep(.5, 1., l) + .56*smoothstep(-.4, .95, vAlza), 0., 1.);
        vec3 c = mix(sombra, luz, k); c = mix(c, rosa, .5*smoothstep(.76, 1.04, k));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  const G = new T.Group();
  G.add(m);
  return G;
};
export const NUBES = { nubarron };
