// (841) El ruedo que hace la cría en el mar: la línea clara donde el agua la toca, los anillos que se abren cuando flota, la estela cuando nada y la espuma donde rompe el agua. Un solo cuadro pegado a la superficie.
import * as T from 'three';
import { UA } from './agua.js';
import { LOMO } from './cria-forma.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { AGUA } from './terreno.js';

export function ruedo() {
  const suyos = { uVa: { value: 0 }, uAlto: { value: 1 }, uPecho: { value: 0 }, uEchada: { value: 0 }, uCara: { value: 0 }, uSombra: { value: 0 }, uSalpica: { value: [new T.Vector4(0, 0, 99, 0), new T.Vector4(0, 0, 99, 0)] }, uAro: { value: 0 } }, g = new T.PlaneGeometry(34, 46).rotateX(-Math.PI / 2).translate(0, 0, -7);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uBrillo: UA.uBrillo, uAguaBaja: UA.uAguaBaja, uAgua: UA.uAgua, ...suyos }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'uniform float uSombra; varying vec2 vP; varying vec3 vMundo; void main(){ vP = position.xz; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); gl_Position.z -= mix(2.4e-5, 4.2e-4, uSombra)*gl_Position.w; }',
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; uniform float uVa, uAlto, uPecho, uEchada, uCara, uSombra, uAro, uReloj; uniform vec4 uSalpica[2]; uniform vec3 uBrillo, uAguaBaja, uAgua; ${NIEBLA} ${RUIDO}
      /** A cuántos metros queda su cuerpo a flor de agua: el lomo y, delante, el cuello, o la cabeza si la tiene en el agua (uCara). Parada en el agua, el ruedo es más corto. */
      float deElla(vec2 p){ vec2 a = (p - vec2(0., 1.15*uEchada))/vec2(${LOMO.ancho.toFixed(2)}, mix(${LOMO.largo.toFixed(2)}, mix(2.1, 3.35, uEchada), uPecho)), b = (p - vec2(0., mix(4.1, 5.8, uCara)))/mix(vec2(1.35, 1.2), vec2(2.1, 2.2), uCara); float d1 = (length(a) - 1.)*3.1, d2 = (length(b) - 1.)*2.1 + uPecho*9., k = clamp(.5 + .5*(d1 - d2)/1.2, 0., 1.); return mix(d1, d2, k) - 1.2*k*(1. - k); }
      void main(){
        float d = deElla(vP), t = uReloj, r1 = ruido(vMundo.xz*.8 + vec2(t*.13, -t*.1)), r2 = ruido(vMundo.xz*2.3 - t*.19), b = d + (r1 - .5)*.55 + (r2 - .5)*.35;
        float linea = smoothstep(.42, .10, b)*smoothstep(-1.2, -.2, d)*.75;
        // Los anillos se abren y se pierden.
        float on = fract(d*.27 - t*.25), cerca = smoothstep(9., .6, d)*step(0., d), anillo = smoothstep(.0, .10, on)*smoothstep(.34, .12, on)*cerca*(.35 + .65*r1)*(1. - .55*uVa);
        // La estela: dos brazos que se abren desde las aletas, y espuma menuda donde rema.
        float z = 2. - vP.y, ab = abs(vP.x) - 3.0 - z*.30, est = smoothstep(1.3, .0, abs(ab))*smoothstep(-.5, 3., z)*smoothstep(26., 8., z)*smoothstep(.42, .72, r2*.6 + r1*.5)*uVa, medio = smoothstep(3.2 + z*.12, 0., abs(vP.x))*smoothstep(4., 8., z)*smoothstep(24., 9., z)*smoothstep(.52, .74, ruido(vec2(vMundo.x*1.3, vMundo.z*1.3) + t*.05))*uVa*.55;
        float a = 0., som = smoothstep(2.6, -.2, d)*.30*uAlto*(1. - uNoche*.4);
        // (844) Hundida, a ella se la ve desteñida por el agua (cria-piel.js: bajoElAgua); aquí va solo lo oscuro que la rodea, sin orilla.
        if (uSombra > .01) som = max(som, smoothstep(3.4, -1.6, d + (r1 - .5)*1.4)*uSombra*mix(.26, .22, uNoche));
        linea *= uAlto;
        // El anillo de espuma que se abre donde rompe el agua.
        if (uAro > .001 && uAro < .999) { float R = mix(2.4, 11., 1. - pow(1. - uAro, 2.)), da = length(vP - vec2(0., 1.6)) + (r1 - .5)*3.2 + (r2 - .5)*1.1, roto = smoothstep(.36, .56, ruido(vMundo.xz*.55 + 3.)*.7 + r2*.3), gr = mix(1.5, .55, uAro), q = (1. - uAro)*smoothstep(0., .08, uAro)*roto; linea = max(linea, (smoothstep(gr, .1, abs(da - R))*(.55 + .45*r2) + .45*smoothstep(gr*.8, .1, abs(da - R*.62))*smoothstep(.3, .6, r1))*q); }
        // Donde rompió el agua quien la visita: un ruedo de espuma chico, que se abre y se deshace.
        for (int i = 0; i < 2; i++) { vec4 q = uSalpica[i]; if (q.z > 4.5) continue; float e = q.z/4.5, da = length(vMundo.xz - q.xy) + (r1 - .5)*1.3 + (r2 - .5)*.8, R = mix(.4, 3., 1. - pow(1. - e, 2.))*q.w, v = pow(1. - e, 1.5)*smoothstep(0., .04, e)*smoothstep(.28, .62, r2*.6 + r1*.5); linea = max(linea, v*(smoothstep(.75, .1, abs(da - R))*(.5 + .5*r2) + smoothstep(1.5*q.w, .2, da)*smoothstep(.25, .0, e)*.8)); }
        a = max(linea, max(anillo*.26, max(est*.5, medio*.5))*uAlto); vec3 c = mix(uAgua*.42 + uAguaBaja*.06, uBrillo*.75 + uAguaBaja*.25, a/max(a + som*(1. - a), .001)); gl_FragColor = vec4(conNiebla(c, vMundo), a + som*(1. - a));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 7; o.frustumCulled = false;
  o.userData.pon = ({ x, z, ry }, { alto, va, S, echada, cara, sombra, aro }) => { o.position.set(x, AGUA + 0.03, z); o.rotation.y = ry; suyos.uVa.value = va; suyos.uAlto.value = alto; suyos.uPecho.value = S; suyos.uEchada.value = echada; suyos.uCara.value = cara; suyos.uSombra.value = sombra; suyos.uAro.value = aro; };
  o.userData.salpica = (L) => L.forEach((v, i) => suyos.uSalpica.value[i].fromArray(v));
  return o;
}
