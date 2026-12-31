// (838) El humo del pueblo de playa: cada bocanada nace chica y apretada, sube, se abre con la brisa y se deshace en jirones. Toma el lugar de ../humo.js, con las mismas manos.
import * as T from 'three';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { CHIMENEAS } from './posaderos.js';
import { semilla } from './util.js';

const N = 18, SUBE = 12.6; // bocanadas por chimenea y segundos que vive cada una
export function chimeneas() {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), n = N * CHIMENEAS.length, en = new Float32Array(n * 4), da = new Float32Array(n * 3), az = semilla(23), u = { uT: { value: 0 }, uSale: { value: new T.Vector2() } };
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  CHIMENEAS.forEach(([x, y, z, e], c) => { for (let i = 0; i < N; i++) { en.set([x, y - 0.1, z, e], (c * N + i) * 4); da.set([(i + 0.5 * az()) / N + c * 0.137, az() * 40, c ? 1 : 0], (c * N + i) * 3); } });
  g.setAttribute('en', new T.InstancedBufferAttribute(en, 4));
  g.setAttribute('da', new T.InstancedBufferAttribute(da, 3)); // en qué momento va, cómo es y si es la del horno
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, ...u },
    vertexShader: `attribute vec4 en; attribute vec3 da; uniform float uT; uniform vec2 uSale; varying vec2 vP; varying vec3 vMundo; varying vec4 vD;
      void main(){ float v = fract(uT/${SUBE.toFixed(1)} + da.x), s = da.y, sale = mix(uSale.x, uSale.y, da.z), r = en.w*mix(.24, 1.55, pow(v, .8)), g = s + v*1.5*(fract(s*.37) > .5 ? 1. : -1.);
        // Sube rápido al salir y después se deja llevar: la columna se dobla con la brisa.
        vec3 o = en.xyz + vec3(v*v*4.4 + (.12 + .5*v)*sin(v*5.2 + s), 5.8*pow(v, .94), .5*v*sin(s*1.7)); vMundo = o; vP = position.xy*2.;
        vec4 p = viewMatrix*vec4(o, 1.); float lejos = -p.z;
        // De muy cerca se aparta: nunca queda una bocanada entre la cámara y una cara.
        vD = vec4(v, s, sale*smoothstep(0., .035, v)*smoothstep(1., .42, v)*smoothstep(20., 30., lejos), g);
        p.xy += position.xy*2.*r*step(.004, vD.z); gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; varying vec4 vD; uniform vec3 uLuz; ${NIEBLA} ${RUIDO}
      void main(){ float v = vD.x, k = cos(vD.w), s = sin(vD.w); vec2 q = mat2(k, s, -s, k)*vP; float l = length(vP); if (l > 1. || vD.z < .004) discard;
        // Los bordes se rompen en jirones, y más mientras más sube.
        float f = fbm(q*1.7 + vD.y), h = fbm(q*4.3 + vD.y*2. + v*1.6), d = 1. - l*l - (.62 - f)*mix(1.1, 2.3, v) - (.5 - h)*mix(.35, 1.0, v), a = smoothstep(.02, mix(.50, .85, v), d)*mix(.74, .50, v)*vD.z;
        float luz = clamp(.56 + .34*vP.y + .16*vP.x + (f - .45)*.9, 0., 1.); // el sol le da por arriba; por debajo, sombra
        vec3 dia = mix(vec3(.60,.62,.70), vec3(.97,.95,.92), luz)*mix(vec3(1.), uLuz, .45), no = mix(vec3(.13,.15,.27), vec3(.36,.38,.56), luz) + vec3(.34,.16,.05)*uFaroles*smoothstep(.34, .0, v)*(1.1 - luz);
        gl_FragColor = vec4(conNiebla(mix(dia, no, uNoche), vMundo), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false;
  m.renderOrder = 4;
  m.layers.set(1);
  return Object.assign(m, { mueve(t, horno, otras) { m.visible = horno > 0.02 || otras > 0.02; u.uT.value = t % (SUBE * 1000); u.uSale.value.set(horno, otras); } });
}
