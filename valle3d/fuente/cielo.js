// El cielo: degradado por alturas, sol o luna con su halo, vetas pintadas y estrellas. Y las nubes, de bolas suaves en una sola llamada.
import * as T from 'three';
import { rayo } from './encuadre.js';
import { RUIDO, U } from './materiales.js';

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
        vec3 liso = c;
        // Estrellas: una por celda, con tamaño y parpadeo propios.
        if (uEstrellas > .001 && e > .02) {
          vec2 q = vec2(az, e)*46.; vec2 i = floor(q), f = fract(q); vec2 r = azar2(i);
          float s = azar1(i + 3.1), g = length((f - .15 - r*.7)*vec2(1., 1.));
          float t = .72 + .28*sin(uTiempo*(.6 + s*1.7) + s*40.);
          c += vec3(1., .96, .86)*smoothstep(.02 + .055*s*s*s, .0, g)*step(.42, s)*uEstrellas*t*1.6*smoothstep(.02, .16, e);
        }
        // El astro: disco con borde nítido. De noche es una luna creciente.
        float bor = fwidth(a) + mix(.0022, .0006, uLuna), disco = smoothstep(uAstroR + bor, uAstroR - bor, a);
        vec3 tx = normalize(cross(uSolVista, vec3(0.,1.,0.))), ty = cross(tx, uSolVista);
        vec2 l = vec2(dot(d, tx), dot(d, ty))/uAstroR;
        float som = smoothstep(1.02 - bor/uAstroR, 1.02 + bor/uAstroR, length(l + vec2(.42, -.12)));
        vec3 sol = mix(uAstro, vec3(1.,.97,.84), .25 + .3*smoothstep(1., .2, length(l)))*1.1;
        vec3 luna = mix(mix(liso, uAstro, .035)*.94, uAstro*(1.02 - .1*smoothstep(.45, .7, ruido(l*3.1 + 4.))), som);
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
/** Nubes pintadas: bancos bajos y suaves detrás de los volcanes y un par de velos altos. Un cuadro por nube, en una sola llamada. */
export function nubes() {
  // [px, py, distancia, ancho, alto, semilla, cuerpo]
  const L = [[150, 262, 1700, 520, 120, 1, 0.92], [560, 312, 1750, 430, 84, 2, 0.8], [1290, 268, 1700, 330, 80, 3, 0.85], [1860, 262, 1700, 480, 112, 4, 0.9], [-330, 250, 1700, 560, 130, 8, 0.9], [2300, 250, 1700, 560, 130, 9, 0.9], [840, 124, 1500, 620, 60, -5, 0.5], [1560, 52, 1500, 700, 74, -6, 0.42], [250, 26, 1500, 640, 66, -7, 0.36]];
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1);
  g.index = b.index;
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([px, py, d]) => rayo(px, py, d).toArray())), 3));
  g.setAttribute('dato', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([, , d, w, h, s, c]) => [(w / 2015) * d, (h / 2015) * d, s, c])), 4));
  g.instanceCount = L.length;
  const mm = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UN },
    vertexShader: 'attribute vec3 en; attribute vec4 dato; varying vec2 vQ; varying vec4 vDato; uniform float uTiempo; void main(){ vQ = position.xy; vDato = dato; vec3 c = en; c.x += sin(uTiempo*.008 + dato.z*2.)*30.; vec4 p = viewMatrix*vec4(c, 1.); p.xy += position.xy*dato.xy*vec2(1.15, 1.35); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vQ; varying vec4 vDato; uniform vec3 uNube, uNubeS, uNiebla; uniform float uTiempo;
      ${RUIDO}
      float cuerpo(vec2 q, float s){
        // Copos de distinto tamaño sobre una base casi plana, unidos con suavidad.
        float f = 0.;
        for (int i = 0; i < 9; i++) { float k = float(i), t = (k + .5)/9., a = azar1(vec2(k, s)), b = azar1(vec2(s, k + 3.)); float c = sin(3.1416*t);
          vec2 p = vec2((t - .5)*.80 + (a - .5)*.05, -.20 + c*(.10 + .22*b)); float r = .075 + .15*c*(.45 + .55*a); vec2 d = (q - p)*vec2(1., .62); f += exp(-dot(d,d)/(r*r)*1.25); }
        return f;
      }
      void main(){
        vec2 q = vQ; float s = vDato.z, as = vDato.x/vDato.y;
        if (s < 0.) {
          // Velos altos: vetas finas que se deshacen hacia los lados.
          float w = ruido(vec2(q.x*3. + s, 1.7))*.5 - .25, y = q.y + w*.5 + q.x*.12;
          float k = fbm(vec2(q.x*4.2 + s*3. + uTiempo*.003, y*9. + s)), h = smoothstep(.40, .74, k + .34*(1. - abs(y)*2.6));
          float b = smoothstep(.5, .12, abs(q.x))*smoothstep(.46, .08, abs(y));
          gl_FragColor = vec4(mix(uNube, uNubeS, .18), h*b*vDato.w);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }
        vec2 n = vec2(q.x*as, q.y); float r = fbm(n*3.4 + s*7. + vec2(uTiempo*.004, 0.));
        float f = cuerpo(q + (r - .47)*vec2(.05, .20), s);
        float a = smoothstep(.34, .86, f)*smoothstep(-.42, -.06, q.y + (r - .5)*.16);
        // La luz viene de arriba a la derecha: se compara el espesor un paso más allá.
        float g2 = cuerpo(q + vec2(.035, .13) + (r - .47)*vec2(.05, .20), s);
        float luz = smoothstep(-.35, .75, f*.55 - g2*.8 + .55 + q.y*.9);
        vec3 c = mix(mix(uNubeS, uNube, .28), uNube, luz);
        c = mix(uNiebla, c, smoothstep(-.42, .02, q.y)*.75 + .25);
        gl_FragColor = vec4(c, a*vDato.w);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  mm.frustumCulled = false;
  mm.renderOrder = -9;
  return mm;
}
