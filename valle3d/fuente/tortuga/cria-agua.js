// (841) El ruedo que hace la cría en el mar: la línea clara donde el agua la toca, los anillos que se abren cuando flota y la estela cuando nada. Un solo cuadro pegado a la superficie.
import * as T from 'three';
import { UA } from './agua.js';
import { LOMO } from './cria-forma.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { AGUA } from './terreno.js';

export function ruedo() {
  const suyos = { uVa: { value: 0 }, uAlto: { value: 1 }, uPecho: { value: 0 }, uCara: { value: 0 } }, g = new T.PlaneGeometry(34, 46).rotateX(-Math.PI / 2).translate(0, 0, -7);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uBrillo: UA.uBrillo, uAguaBaja: UA.uAguaBaja, ...suyos }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'varying vec2 vP; varying vec3 vMundo; void main(){ vP = position.xz; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }',
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; uniform float uVa, uAlto, uPecho, uCara, uReloj; uniform vec3 uBrillo, uAguaBaja; ${NIEBLA} ${RUIDO}
      /** A cuántos metros queda su cuerpo a flor de agua: el lomo y, delante, el cuello, o la cabeza si la tiene en el agua (uCara). Parada en el agua, el ruedo es más corto. */
      float deElla(vec2 p){ vec2 a = p/vec2(${LOMO.ancho.toFixed(2)}, mix(${LOMO.largo.toFixed(2)}, 2.1, uPecho)), b = (p - vec2(0., mix(4.1, 5.8, uCara)))/mix(vec2(1.35, 1.2), vec2(2.1, 2.2), uCara); float d1 = (length(a) - 1.)*3.1, d2 = (length(b) - 1.)*2.1 + uPecho*9., k = clamp(.5 + .5*(d1 - d2)/1.2, 0., 1.); return mix(d1, d2, k) - 1.2*k*(1. - k); }
      void main(){
        float d = deElla(vP), t = uReloj, r1 = ruido(vMundo.xz*.8 + vec2(t*.13, -t*.1)), r2 = ruido(vMundo.xz*2.3 - t*.19), b = d + (r1 - .5)*.55 + (r2 - .5)*.35;
        float linea = smoothstep(.42, .10, b)*smoothstep(-1.2, -.2, d)*.75;
        // Los anillos se abren y se pierden.
        float on = fract(d*.27 - t*.25), cerca = smoothstep(9., .6, d)*step(0., d), anillo = smoothstep(.0, .10, on)*smoothstep(.34, .12, on)*cerca*(.35 + .65*r1)*(1. - .55*uVa);
        // La estela: dos brazos que se abren desde las aletas, y espuma menuda donde rema.
        float z = 2. - vP.y, ab = abs(vP.x) - 3.0 - z*.30, est = smoothstep(1.3, .0, abs(ab))*smoothstep(-.5, 3., z)*smoothstep(26., 8., z)*smoothstep(.42, .72, r2*.6 + r1*.5)*uVa, medio = smoothstep(3.2 + z*.12, 0., abs(vP.x))*smoothstep(4., 8., z)*smoothstep(24., 9., z)*smoothstep(.52, .74, ruido(vec2(vMundo.x*1.3, vMundo.z*1.3) + t*.05))*uVa*.55;
        float a = max(linea, max(anillo*.26, max(est*.5, medio*.5)))*uAlto, som = smoothstep(2.6, -.2, d)*.30*uAlto*(1. - uNoche*.4);
        vec3 c = mix(uAguaBaja*.30, uBrillo*.75 + uAguaBaja*.25, a/max(a + som*(1. - a), .001)); gl_FragColor = vec4(conNiebla(c, vMundo), a + som*(1. - a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 7; o.frustumCulled = false;
  o.userData.pon = ({ x, z, ry }, { alto, va, S, cara }) => { o.position.set(x, AGUA + 0.03, z); o.rotation.y = ry; suyos.uVa.value = va; suyos.uAlto.value = alto; suyos.uPecho.value = S; suyos.uCara.value = cara; o.visible = alto > 0.01; };
  return o;
}
