// El cielo: degradado por alturas, sol o luna con su halo, vetas pintadas y estrellas. Y las nubes, de bolas suaves en una sola llamada.
import * as T from 'three';
import { rayo } from './encuadre.js';
import { RUIDO, U } from './materiales.js';
import { semilla } from './util.js';

export const UC = {
  c0: { value: new T.Color() }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, c3: { value: new T.Color() }, c4: { value: new T.Color() },
  uAstro: { value: new T.Color() }, uHalo: { value: new T.Color() }, uHaloF: { value: 0.5 }, uAstroR: { value: 0.03 }, uEstrellas: { value: 0 }, uLuna: { value: 0 },
};
export function cielo() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { ...U, ...UC },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 c0,c1,c2,c3,c4,uAstro,uHalo,uSolVista,uNiebla; uniform float uHaloF,uAstroR,uEstrellas,uLuna,uTiempo;
      ${RUIDO}
      void main(){
        vec3 d = normalize(vD); float e = d.y/length(d.xz);
        // Un poco de ondulación en los cortes del degradado: parece pintado y no un filtro.
        float az = atan(d.x, -d.z), o = (ruido(vec2(az*5., e*9.)) - .5)*.02;
        float h = e + o;
        vec3 c = mix(c4, c3, smoothstep(.0, .085, h));
        c = mix(c, c2, smoothstep(.07, .165, h));
        c = mix(c, c1, smoothstep(.15, .27, h));
        c = mix(c, c0, smoothstep(.25, .46, h));
        c = mix(uNiebla, c, smoothstep(-.03, .02, h));
        // Vetas altas y finas.
        float v = smoothstep(.62, .8, fbm(vec2(az*3.2 + uTiempo*.0012, e*34.)))*smoothstep(.05, .2, e)*smoothstep(.75, .35, e);
        c = mix(c, mix(c3, vec3(1.), .35), v*.2*(1. - .75*uLuna));
        float a = acos(clamp(dot(d, uSolVista), -1., 1.));
        c += uHalo*uHaloF*(.5*exp(-a*9.) + .38*exp(-a*a*140.));
        // Estrellas: una por celda, con tamaño y parpadeo propios.
        if (uEstrellas > .001 && e > .02) {
          vec2 q = vec2(az, e)*46.; vec2 i = floor(q), f = fract(q); vec2 r = azar2(i);
          float s = azar1(i + 3.1), g = length((f - .15 - r*.7)*vec2(1., 1.));
          float t = .72 + .28*sin(uTiempo*(.6 + s*1.7) + s*40.);
          c += vec3(1., .96, .86)*smoothstep(.02 + .055*s*s*s, .0, g)*step(.42, s)*uEstrellas*t*1.6*smoothstep(.02, .16, e);
        }
        // El astro: disco con borde nítido. De noche es una luna creciente.
        float bor = fwidth(a) + .0006, disco = smoothstep(uAstroR + bor, uAstroR - bor, a);
        vec3 tx = normalize(cross(uSolVista, vec3(0.,1.,0.))), ty = cross(tx, uSolVista);
        vec2 l = vec2(dot(d, tx), dot(d, ty))/uAstroR;
        float som = smoothstep(1.02 - bor/uAstroR, 1.02 + bor/uAstroR, length(l + vec2(.42, -.12)));
        vec3 sol = uAstro*(1.06 + .22*smoothstep(1., .1, length(l - vec2(.12,.12))));
        vec3 luna = mix(mix(c, uAstro, .1), uAstro*(1.02 - .1*smoothstep(.45, .7, ruido(l*3.1 + 4.))), som);
        c = mix(c, mix(sol, luna, uLuna), disco);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (azar1(gl_FragCoord.xy) - .5)/255.;
      }`,
  });
  const g = new T.Mesh(new T.SphereGeometry(10, 48, 32), m);
  g.frustumCulled = false;
  g.renderOrder = -10;
  return g;
}

export const UN = { uNube: { value: new T.Color() }, uNubeS: { value: new T.Color() } };
export function nubes() {
  const az = semilla(9), m = new T.Matrix4(), q = new T.Quaternion(), lista = [];
  // [px, py, distancia, ancho en píxeles, vueltas]
  for (const [px, py, d, w] of [[95, 292, 1000, 300], [420, 118, 640, 190], [610, 226, 760, 150], [1850, 318, 1050, 300], [1960, 270, 1120, 260], [1010, 40, 700, 170], [1500, 60, 820, 150], [-170, 170, 760, 240], [2080, 120, 800, 260]]) {
    const c = rayo(px, py, d), u = (w / 2015) * d, n = Math.round(14 + w / 12);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, k = Math.sin(Math.PI * (0.1 + 0.8 * t)), alto = i % 3 === 0 ? 0 : az(), r = u * (0.05 + 0.075 * k * (0.5 + az() * 0.7)) * (alto > 0.5 ? 0.85 : 1);
      lista.push([c.x + (t - 0.5) * u * 0.94, c.y + r * 0.55 + k * k * u * 0.13 * alto, c.z + (az() - 0.5) * u * 0.16 - alto * u * 0.04, r, c.y]);
    }
  }
  const mat = new T.ShaderMaterial({
    uniforms: { ...U, ...UN },
    vertexShader: `varying vec3 vN, vP; varying float vY; attribute float piso; uniform float uTiempo;
      void main(){ vec4 p = instanceMatrix*vec4(position, 1.); vN = normalize(mat3(instanceMatrix)*normal); p.y = max(p.y, piso - .6 + p.y*.0);
      p.x += sin(uTiempo*.012 + piso)*14.; vP = p.xyz; vY = p.y - piso; gl_Position = projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec3 vN, vP; varying float vY; uniform vec3 uNube, uNubeS, uNiebla, uLuzDe, uHalo;
      void main(){ vec3 n = normalize(vN); float l = smoothstep(-.35, .85, dot(n, normalize(uLuzDe*vec3(1.,1.,.4))));
      vec3 c = mix(uNubeS, uNube, l); c = mix(mix(uNiebla, c, .45), c, smoothstep(-2., 26., vY)); gl_FragColor = vec4(mix(c, uNiebla, .16), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const g = new T.SphereGeometry(1, 16, 11), piso = new Float32Array(lista.length);
  const mm = new T.InstancedMesh(g, mat, lista.length);
  lista.forEach(([x, y, z, r, p], i) => {
    mm.setMatrixAt(i, m.compose(new T.Vector3(x, y, z), q, new T.Vector3(r * 1.15, r, r)));
    piso[i] = p;
  });
  g.setAttribute('piso', new T.InstancedBufferAttribute(piso, 1));
  mm.frustumCulled = false;
  return mm;
}
