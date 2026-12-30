// (844) La espuma de quien entra y sale del mar: el anillo que lleva mientras el agua lo corta, el ruedo que se abre donde rompió y el chorro que levanta. Todo en un solo dibujo, que no se hace si no hay nada.
import * as T from 'three';
import { UA } from './agua.js';
import { COLOR_VIVO, VIVO } from './mar-vivo.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { AGUA } from './terreno.js';

export const ANILLO = 0, RUEDO = 1, CHORRO = 2, MARGEN = 1.5; const N = 20;
export function espumas() {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const aD = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), aG = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); g.setAttribute('aD', aD); g.setAttribute('aG', aG); g.instanceCount = 0;
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uBrillo: UA.uBrillo, uAguaBaja: UA.uAguaBaja, ...VIVO }, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5,
    // aD: dónde, y lo que mide a cada lado y a lo largo. aG: hacia dónde, qué es, su edad de 0 a 1 y su fuerza.
    vertexShader: `attribute vec4 aD, aG; varying vec2 vP; varying vec3 vMundo; flat varying vec4 vD, vG;
      void main(){
        vP = position.xy; vD = aD; vG = aG; float c = cos(aG.x), s = sin(aG.x); vec3 m;
        if (aG.y < 1.5) { vec2 q = position.xy*aD.zw; m = vec3(aD.x + q.x*c + q.y*s, ${(AGUA + 0.04).toFixed(3)}, aD.y - q.x*s + q.y*c); }
        else { vec2 d = normalize(cameraPosition.xz - aD.xy); m = vec3(aD.x + d.y*position.x*aD.z + d.x*1.35, ${(AGUA - 0.15).toFixed(3)} + (position.y*.5 + .5)*aD.w, aD.y - d.x*position.x*aD.z + d.y*1.35); }
        vMundo = m; gl_Position = projectionMatrix*viewMatrix*vec4(m, 1.); gl_Position.z -= 2.6e-5*gl_Position.w;
      }`,
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; flat varying vec4 vD, vG; uniform vec3 uBrillo, uAguaBaja; uniform float uReloj, uVivo; ${NIEBLA} ${RUIDO} ${COLOR_VIVO}
      void main(){
        float a = 0., e = vG.z, t = uReloj, tono = 1.;
        if (vG.y < 1.5) {
          float r1 = ruido(vMundo.xz*1.1 + vec2(t*.5, -t*.4)), r2 = ruido(vMundo.xz*3.1 - t*.7);
          if (vG.y < .5) { // el anillo: pegado al cuerpo, borboteando, y dos ondas que se van abriendo
            vec2 in0 = max(vD.zw - ${MARGEN.toFixed(1)}, vec2(.1)), P = vP*vD.zw; float d = (length(P/in0) - 1.)*min(in0.x, in0.y), b = d + (r1 - .5)*.75 + (r2 - .5)*.45;
            a = smoothstep(.95, .25, b)*(.66 + .34*r2); float on = fract(d*.62 - t*.55); a = max(a, .34*smoothstep(0., .16, on)*smoothstep(.46, .18, on)*smoothstep(1.35, .4, d)*step(0., d)*(.4 + .6*r1));
            a *= smoothstep(1., .86, max(abs(vP.x), abs(vP.y)));
          } else { // el ruedo: se abre, se rompe y se deshace
            float da = length(vP) + (r1 - .5)*.26 + (r2 - .5)*.14, R = mix(.12, .80, 1. - pow(1. - e, 2.)), v = pow(1. - e, 1.4)*smoothstep(0., .03, e);
            a = v*max(smoothstep(.20, .03, abs(da - R))*(.55 + .45*r2)*smoothstep(.22, .55, r2*.6 + r1*.5), max(smoothstep(.44, .08, da)*smoothstep(.32, .0, e)*.9, .4*smoothstep(R, R*.5, da)*smoothstep(.45, .68, r1*.6 + r2*.5)));
          }
        } else { // el chorro: sube, se abre en puntas y cae hecho gotas
          float x = vP.x, y = vP.y*.5 + .5, sube = 1. - pow(1. - min(e*2.6, 1.), 2.), baja = max(0., e - .30)*1.45, az = vD.x*.37 + vD.y*.21, ab = x/mix(.42, 1., sube);
          float pun = ruido(vec2(ab*5.5 + az, 3.7)), H = pow(max(0., 1. - ab*ab), 1.6)*(.46 + .72*pun)*sube - baja*(.75 + .5*pun), hebra = ruido(vec2(ab*13. + az, y*4.2 + e*5.));
          a = smoothstep(.02, -.16, y - H)*smoothstep(.16, .52, hebra + .35*smoothstep(.35, 0., y) + .22*(1. - e)); tono = .72 + .28*hebra;
          vec2 q = vec2(ab*9., (y + baja*.9 - sube*.42)*9.); vec2 id = floor(q), f = fract(q) - .5; float su = azar1(id + az), go = smoothstep(.12 + .16*su, .05, length(f - (vec2(azar1(id + 3.1), azar1(id + 7.7)) - .5)*.5))*step(.52, su)*smoothstep(H + .42, H, y)*step(abs(ab), .95); a = max(a, go*sube);
          a *= smoothstep(1., .62, e)*smoothstep(.02, .24, y + .20*(pun - .5) + .14*(hebra - .5) + .05*(1. - ab*ab))*smoothstep(1., .7, abs(ab));
        }
        a *= vG.w; if (a < .01) discard; vec3 c = mix(uAguaBaja*.45 + uBrillo*.55, uBrillo, clamp(a*1.2, 0., 1.)*tono); c = conNiebla(c, vMundo); c = mix(c, deVida(.35 + a*tono), uVivo*.88); gl_FragColor = vec4(c, a); // (846) sin luna, la espuma también se enciende
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 8; o.frustumCulled = false; o.visible = false; o.layers.set(1); let n = 0;
  o.userData = {
    vacia() { n = 0; },
    /** Una más: dónde, lo que mide a cada lado y a lo largo, hacia dónde, qué es, su edad y su fuerza. */
    pon(x, z, an, la, ry, que, edad, fuerza) { if (n < N && fuerza > 0.01) { aD.setXYZW(n, x, z, an, la); aG.setXYZW(n++, ry, que, edad, fuerza); } },
    lista() { o.visible = n > 0; g.instanceCount = n; if (n) aD.needsUpdate = aG.needsUpdate = true; },
  };
  return o;
}
