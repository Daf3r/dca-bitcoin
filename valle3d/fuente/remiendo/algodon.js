// (875) El mar de nubes del mundo remendado: hileras de copos, cada uno con su cara de sol y su panza en sombra. Los pinta el sombreador sobre una cinta, así que
// la orilla es redonda de verdad y no pesa. Antes eran bancos lisos, que parecían dunas, y un borde de papel recortado.
import * as T from 'three';
import { UC, UN } from './cielo.js';
import { RUIDO, U } from './materiales.js';

/**
 * Una cinta de nubes. `P`: pares de puntos, el de abajo y el de arriba; `V`: lo andado por la cinta y la altura de cada uno, en metros.
 * `vaho`: entre qué alturas se pierde en la bruma del agua. `copo`: cuánto mide el más grande; `alza`: qué tanto suben unos sobre otros; `base`: a qué altura termina la hilera más alta; `pie`: entre qué alturas se deshace.
 */
export function algodon({ P, V, copo, alza, base, pie, vaho, bruma = 0.3, viento = 0.2, s = 1, hileras = 3 }) {
  const g = new T.BufferGeometry(), I = [], n = V.length / 4 - 1;
  for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  g.setIndex(I);
  const f = (x) => x.toFixed(3), o = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, ...UN, uHalo: UC.uHalo },
    vertexShader: 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; varying vec3 vP; uniform float uTiempo, uNoche; uniform vec3 uNube, uNubeS, uNiebla, uNieblaSol, uLuzDe, uSolVista, uHalo; ${RUIDO}
      // El copo que queda más cerca: hacia dónde mira ahí (xyz) y qué tan adentro queda el punto (w).
      vec4 hilera(vec2 p, float w, float sube, float s) {
        vec4 m = vec4(0., 0., 1., -9.); float z = -1., x = p.x/w;
        for (int k = -1; k <= 1; k++) {
          float c = floor(x) + float(k), a = azar1(vec2(c, s)), b = azar1(vec2(c, s + 9.)), r = w*(.36 + .44*a*a); vec2 q = p - vec2((c + .5 + (b - .5)*.6)*w, sube*(a - 1.) + r*.30 - w*1.02);
          q.y = max(q.y, q.y*.35); float h = r*r - dot(q, q); if (h > z) { z = h; m = vec4(q/r, sqrt(max(h, 0.))/r, r - length(q)); } // por debajo se alarga, para que el banco no tenga hoyos
        }
        return m;
      }
      vec3 mota(vec2 p) { vec2 i = floor(p), e = vec2(0.); float t = 0., h = 0.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = i + vec2(x,y), q = p - g - .5 - (azar2(g) - .5)*.7; float k = exp(-7.5*dot(q,q)); t += k; e += q*k; h += k*k; } return vec3(e/t, clamp(h/t*1.15, 0., 1.)); }
      void main(){
        vec3 luz = normalize(uLuzDe + vec3(0., .25, .2)), v = normalize(vP - cameraPosition), col = vec3(0.); float al = 0., fw = fwidth(vU.y) + fwidth(vU.x)*.3, cerca = exp(-acos(clamp(dot(uSolVista, v), -1., 1.))*2.6);
        // De adelante hacia atrás: donde un copo ya lo tapa todo, los de atrás ni se calculan. (878)
        for (int i = ${hileras - 1}; i >= 0; i--) {
          if (al > .995) break;
          float fi = float(i), w = ${f(copo)}*(1. - .14*fi); vec2 p = vec2(vU.x + uTiempo*${f(viento)}*(1. + .5*fi)*(i == 1 ? -1. : 1.) + fi*w*.37, vU.y - ${f(base)} + fi*${f(copo * 0.40)}), pm = p/w + fi*5.;
          if (p.y > w*.30 + fw) continue; // por encima de la hilera no hay copos
          vec3 m1 = mota(pm*2.7), m2 = mota(pm*6.3 + 5.); vec2 e = m1.xy*w*.11 + m2.xy*w*.05; // los bultos chicos, también en la orilla
          vec4 g = hilera(p + e, w, ${f(alza)}, ${f(s)} + fi*3.), h = hilera(p + e*.7 + vec2(w*.3, w*.20), w*.44, ${f(alza)}*.8, ${f(s)} + fi*3. + 1.); // gordos, y delante otros a medio tamaño
          float den = max(g.w, h.w), a = smoothstep(-fw*.4, fw*.9, den); if (a <= 0.) continue;
          float hd = smoothstep(0., w*.05, h.w), hueco = mix(smoothstep(0., w*.30, g.w), smoothstep(0., w*.16, h.w), hd)*(.55 + .45*(m1.z*.6 + m2.z*.4));
          vec3 n = normalize(mix(g.xyz, h.xyz*vec3(1., 1., .8), hd*.7) + vec3(m1.xy*.95 + m2.xy*.55, 0.));
          float l = dot(n, luz)*.5 + .5, alto = smoothstep(-w*1.15, -w*.12, p.y), k = smoothstep(.36, .84, l + n.y*.16)*(.10 + .90*alto)*(.50 + .50*hueco);
          vec3 c = mix(uNubeS*mix(mix(vec3(.58,.71,.90), vec3(.80,.86,1.), uNoche), vec3(1.), alto*.85 + .15*uNoche)*mix(mix(.78, .90, uNoche), 1., hueco), uNube, k);
          c = mix(c, mix(uNieblaSol, uHalo, .5)*1.10, smoothstep(w*.10, 0., den)*cerca*mix(.85, .5, uNoche)); // el filo, del lado del sol
          c = mix(c, uNiebla, clamp(${f(bruma)} + mix(.26, .55, uNoche)*(1. - alto), 0., .92));
          col += c*a*(1. - al); al += a*(1. - al);
        }
${vaho ? `        { float vh = smoothstep(${f(vaho[1])}, ${f(vaho[0])}, vP.y)*.94; col = mix(col, uNiebla, vh); al = mix(al, 1., vh); } // la bruma también cierra los huecos entre copo y copo
` : ''}        gl_FragColor = vec4(col/max(al, .001), al*smoothstep(${f(pie[0])}, ${f(pie[1])}, vP.y - max(cameraPosition.y - 26., 0.)*${f(pie[2] ?? 0)}));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  o.frustumCulled = false; o.layers.set(1);
  return o;
}
