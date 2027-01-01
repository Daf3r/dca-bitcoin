// En la bahía, la bruma se apoya en el agua y gana altura al amanecer.
// Comparte los colores del cielo. La maqueta la guarda junto a las nubes altas.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { nubes as delLibro, UN } from '../cielo.js';
import { U } from './materiales.js';
import { semilla } from './util.js';
export * from '../cielo.js';

const bancos = new WeakMap();
export function brumaDe(escena) {
  for (const hijo of escena.children) if (bancos.has(hijo)) return bancos.get(hijo);
}

function orilla(esfera) {
  const az = semilla(9893), bultos = [];
  // Se abre un claro sobre el embarcadero del taller y otro al pie del salto.
  for (const [x, z, r] of [[-8, 10, 7], [3, 15, 6], [4, 24, 7], [13, 35, 6],
    [25, 31, 5], [34, 27, 5.5], [19, 7, 7], [35, -1, 7], [3, -3, 7]]) {
    for (let i = 0; i < 6; i++) {
      const a = az() * 6.283, d = az() * r * 1.2;
      bultos.push(x + d * Math.cos(a), z + d * Math.sin(a), (.62 + az() * .49) * r, az());
    }
  }
  const g = new T.InstancedBufferGeometry();
  g.index = esfera.index;
  g.setAttribute('position', esfera.attributes.position);
  g.setAttribute('banco', new T.InstancedBufferAttribute(new Float32Array(bultos), 4));
  g.instanceCount = bultos.length / 4;
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UN },
    vertexShader: `
      uniform float uTiempo, uNeblina, uAirePuerto;
      attribute vec4 banco;
      varying float luz, cuerpo;
      void main(){
        vec3 n = normalize(position);
        float va = uTiempo * .074 * uAirePuerto + banco.w * 6.283;
        vec3 p = n * banco.z * vec3(1.17, .31, .85);
        p.xz += banco.xy + vec2(1.18 * sin(va), .45 * cos(va));
        p.y += 6.14 + uNeblina * 1.82 + banco.w * .33;
        vec3 de = cameraPosition - p;
        cuerpo = smoothstep(.04,.69,dot(n, normalize(de))) * smoothstep(2.,10.,length(de)) * smoothstep(7.62,8.79,p.y);
        luz = .52 + dot(n, vec3(.15,.36,.14));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }`,
    fragmentShader: `
      uniform vec3 uNube, uNubeS, uNiebla;
      uniform float uNeblina;
      varying float luz, cuerpo;
      void main(){
        vec3 c = mix(uNiebla, mix(uNubeS,uNube,luz), .63);
        gl_FragColor = vec4(c, .67 * uNeblina * cuerpo);
        #include <colorspace_fragment>
      }`,
  });
  const nube = new T.Mesh(g, m);
  nube.name = 'Bruma al pie del muelle';
  nube.frustumCulled = nube.visible = false;
  nube.userData.entera = true;
  return nube;
}

export function nubes() {
  const grupo = delLibro(), altas = grupo.children[0];
  // A más de 600 metros basta el perfil de 180 caras por bulto. No se quita ninguna nube.
  const b = mergeVertices(new T.IcosahedronGeometry(1, 2).deleteAttribute('uv').deleteAttribute('normal'));
  altas.geometry.index = b.index;
  altas.geometry.setAttribute('position', b.attributes.position);
  const bruma = orilla(b);
  bancos.set(grupo, bruma);
  grupo.add(bruma);
  return grupo;
}
