// (661) Los aros de luz por los que se cruza de un mundo a otro.
import * as T from 'three';
import { ARO } from './canteria.js';
import { RUIDO, U } from './materiales.js';
import { HILADO } from './lumbres.js';
import { altura } from './terreno.js';

/** Los portales de la escuela: tres aros que flotan, y en cada uno se ve el otro lado: un desierto al atardecer, una playa y una noche de nieve. Suben y bajan despacio. Una llamada. */
const PORTALES = [[5.4, 83.6, 2.5, 1.7, 0.42, 0], [1.2, 79.4, 5.7, 1.9, 0.30, 1], [6.2, 74.6, 8.6, 2.1, 0.16, 2]];
export function portales() {
  const P = [], N = [], L = [], C = [], I = [], pon = (g, [x, z, h, , ry, k], aro) => { const b = P.length / 3, p = g.attributes.position, q = g.attributes.normal, y = altura(x, z) + h, c = Math.cos(ry), s = Math.sin(ry), r = PORTALES[k][3]; for (let i = 0; i < p.count; i++) { const a = p.getX(i), d = p.getZ(i); P.push(x + a * c + d * s, y + p.getY(i), z - a * s + d * c); N.push(q.getX(i) * c + q.getZ(i) * s, q.getY(i), q.getZ(i) * c - q.getX(i) * s); L.push(a / r, p.getY(i) / r); C.push(k, aro); } for (const i of g.index.array) I.push(i + b); };
  for (const q of PORTALES) { pon(new T.CircleGeometry(q[3] * 0.97, 40), q, 0); pon(new T.TorusGeometry(q[3], 0.2, 8, 44), q, 1); for (let i = 0; i < 6; i++) { const a = (i / 6) * ARO + 0.26, g = new T.BoxGeometry(0.62, 0.34, 0.5); g.rotateZ(a); g.translate(Math.cos(a) * q[3], Math.sin(a) * q[3], 0); pon(g, q, 2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(L, 2)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 2)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uHiloA: U.uHiloA, uHiloB: U.uHiloB, uHiloC: U.uHiloC }, side: T.DoubleSide, vertexShader: 'attribute vec2 aL, aC; uniform float uTiempo; varying vec2 vL, vC; varying vec3 vN, vV; void main(){ vL = aL; vC = aC; vN = normal; vec3 p = position; p.y += sin(uTiempo*.55 + aC.x*2.1)*.16; vV = normalize(cameraPosition - p); gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }',
    fragmentShader: `varying vec2 vL, vC; varying vec3 vN, vV; uniform float uTiempo, uNoche; ${RUIDO}\n${HILADO}
      float sierra(float x, float f, float s){ return ruido(vec2(x*f, s))*.62 + ruido(vec2(x*f*2.7, s + 4.))*.28; }
      void main(){ vec3 c; if (vC.y > .5) { float l = .55 + .45*dot(vN, normalize(vec3(-.4,.7,.6))); c = (vC.y > 1.5 ? vec3(.80,.52,.16) : mix(hilado(vec3(.30,.95,.62), vC.x*.5 + .1, 9.), vec3(.75,1.,.86), l*(1. - .6*uHiloA.w)))*l*mix(1., vC.y > 1.5 ? .6 : 1.15, uNoche); }
        else { vec2 p = vL - vV.xy*vec2(.30, .22); float y = p.y, r = length(vL);
          if (vC.x < .5) { c = mix(vec3(1.,.66,.34), vec3(.42,.26,.52), smoothstep(-.3, .9, y)); c = mix(c, vec3(1.,.93,.70), smoothstep(.24, .22, length(p - vec2(-.25,.12)))); float a = floor(sierra(p.x, 2.2, 1.)*5.)/5.; c = mix(c, mix(vec3(.62,.30,.22), vec3(.82,.46,.28), smoothstep(-.5,.2,y)), smoothstep(.02, .0, y - a*.8 + .28)); c = mix(c, vec3(.88,.60,.34)*(.9 + .2*ruido(p*vec2(3.,14.))), smoothstep(.02, .0, y + .38 - sierra(p.x, 1.4, 9.)*.18)); }
          else if (vC.x < 1.5) { c = mix(vec3(.78,.95,.93), vec3(.20,.60,.80), smoothstep(-.1, 1., y)); c = mix(c, vec3(1.), smoothstep(.55, .75, fbm(p*vec2(2.,4.) + 3. + uTiempo*.01))*.8*step(.05, y)); float m2 = smoothstep(.01, .0, y - .02); vec3 w = mix(vec3(.10,.62,.66), vec3(.04,.34,.52), smoothstep(-.4, .0, y)); w = mix(w, vec3(.9,1.,1.), smoothstep(.66, .8, ruido(vec2(p.x*5., y*26. + uTiempo*.35)))*.6); c = mix(c, w, m2); c = mix(c, vec3(.96,.86,.62), smoothstep(.03, .0, y + .42 - p.x*.22 - .05*sin(p.x*5. + uTiempo*.4))); c = mix(c, vec3(.16,.44,.30), smoothstep(.02, .0, length((p - vec2(.42,.10))*vec2(1.,1.5)) - .22)); }
          else { c = mix(vec3(.20,.34,.56), vec3(.04,.06,.20), smoothstep(-.3, .8, y)); c += vec3(.20,.90,.60)*smoothstep(.25, .0, abs(y - .45 - .14*sin(p.x*4. + uTiempo*.12)))*.45*(.5 + .5*ruido(vec2(p.x*12., 1.))); vec2 q = p*9.; c += step(.7, azar1(floor(q)))*smoothstep(.16, .0, length(fract(q) - .5))*step(.1, y); float a = abs(fract(p.x*1.1 + .3) - .5)*1.5 + ruido(vec2(p.x*7., 2.))*.16; c = mix(c, mix(vec3(.42,.56,.78), vec3(.94,.97,1.), smoothstep(-.1, .12, p.x*.3 + ruido(p*8.)*.3 + y*.3)), smoothstep(.015, .0, y - .42 + a*.95)); c = mix(c, vec3(.86,.93,1.), smoothstep(.02, .0, y + .36 - .08*sin(p.x*3.))); }
          c = mix(c, vec3(.62,1.,.82), smoothstep(.70, 1., r)*.75); c *= mix(1., .92, uNoche); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); return o;
}
