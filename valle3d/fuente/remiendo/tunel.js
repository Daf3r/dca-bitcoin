// (662) La boca del túnel, en este mundo un aro de luz: el tren entra en un mundo y sale en otro. Toma el lugar de ../tunel.js.
import * as T from 'three';
import { HILADO } from './lumbres.js';
import { RUIDO, U } from './materiales.js';

const { cos, sin, PI } = Math;
/** Girado hacia quien mira desde la portada, y a qué altura de la vía queda su centro. */
const DE_FRENTE = 0.62, SUBE = 1.75;
export function boca(m, _v, _donde, { VIA }) {
  m.en({ y: VIA + SUBE, ry: DE_FRENTE }, () => {
    m.pon(new T.TorusGeometry(3.75, 0.42, 8, 40), '#41524d');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2 + 0.39;
      m.bloque(1.1, 0.7, 1.1, '#e9c98a', { x: cos(a) * 3.75, y: sin(a) * 3.75, rz: a, r: 0.12 }).pon(new T.ConeGeometry(0.34, 1.5, 4), '#5d6f69', { x: cos(a) * 4.8, y: sin(a) * 4.8, rz: a - PI / 2 });
    }
  });
}
/** El velo de luz del aro: otra agua, que gira despacio, con chispas en la orilla. */
export function luzDeBoca([x, y, z, ry]) {
  const o = new T.Mesh(new T.CircleGeometry(3.6, 40), new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U }, vertexShader: 'varying vec2 vL; void main(){ vL = position.xy/3.6; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vL; uniform float uTiempo, uNoche; ${RUIDO} ${HILADO} void main(){
      float r = length(vL), g = atan(vL.y, vL.x) + r*2.4 - uTiempo*.35, n = ruido(vec2(cos(g), sin(g))*2.6 + r*3.), m = ruido(vec2(cos(g + 1.), sin(g))*5. - r*4. + uTiempo*.2);
      vec3 c = mix(vec3(.02,.20,.24), hilado(vec3(.10,.74,.56), .1, 9.), smoothstep(.3, .75, n)); c = mix(c, vec3(.78,1.,.86), smoothstep(.62, .82, m)*.8 + smoothstep(.72, 1., r)*.75); c = mix(c, vec3(.16,.10,.36), smoothstep(.55, .0, r)*.55);
      gl_FragColor = vec4(c*(1. + .25*uNoche), .95);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  o.position.set(x, y, z);
  o.rotation.y = ry + DE_FRENTE;
  return o;
}
/** (876) Aquí el suelo no se abre: lo que hay detrás del aro lo tapa su luz. */
export const HUECA = false;
