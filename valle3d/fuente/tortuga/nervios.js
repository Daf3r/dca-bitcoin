// (844) Las hojas de la playa, con su nervio. Cada hoja sabe por dónde queda cada punto suyo —de lado a lado y del pie a la punta— y el material de las hojas de este mapa (`hojasMate`, en pueblo.js) lo pinta:
// el nervio y sus ramas, la piel abombada entre medio, las rayas de una penca o la estrella de una flor. Va en los números de `piel`, que en una hoja no se usaban.
import * as T from 'three';

/** Qué es la pieza (del once en adelante: del cero al dos, ese número dice la veta de una madera): hoja de nervio ramificado, flor de embudo, penca de maguey, el bulto de adentro de una copa, palma de hojillas y tronco. */
export const LAMINA = { hoja: 11, flor: 12, penca: 13, bulto: 14, palma: 15, tronco: 16 };
/** Apunta en `g` qué es y dónde queda cada punto. `en(i)`: [de lado a lado, del pie a la punta], de 0 a 1. */
export function conNervio(g, que, en = () => [0, 0]) {
  const n = g.attributes.position.count, s = new Uint8Array(n * 3);
  for (let i = 0; i < n; i++) { const [u, v] = en(i); s[i * 3] = LAMINA[que]; s[i * 3 + 1] = u * 255; s[i * 3 + 2] = v * 255; }
  g.setAttribute('lamina', new T.BufferAttribute(s, 3)); return g;
}
/** Lo mismo para una `manta` de `filas` por `cols`, con el pie en la primera fila. */
export const enManta = (g, que, filas, cols) => conNervio(g, que, (i) => [(i % (cols + 1)) / cols, Math.floor(i / (cols + 1)) / filas]);

/** Lo que se le suma al material de las hojas. */
export const NERVIOS = {
  cabezaV: 'attribute vec4 piel; varying vec3 vLamina;',
  // (852) Cuando un árbol florece, su color tiñe la copa y no la corteza (16), que aquí es casi blanca y salía rosada.
  vertice: `vLamina = vec3(piel.y*255., piel.z, piel.w);
      #ifdef USE_INSTANCING_COLOR
      if (abs(vLamina.x - 16.) < .5 && instanceColor.r > instanceColor.g*1.1) vColor.rgb = color.rgb*vec3(.238, .418, .133); // el verde para el que se compensó (costa.js: leno)
      #endif`,
  cabeza: 'varying vec3 vLamina;',
  color: `float tL = floor(vLamina.x + .5) - 10.;
      if (tL > .5 && tL < 6.5) {
        vec2 u = vLamina.yz; float s = abs(u.x - .5)*2.; vec3 cL = diffuseColor.rgb, cN = cL*vec3(1.34, 1.22, .92) + .035;
        if (tL > 5.5) { // el tronco: la corteza a lo largo, con sus grietas y sus anillos
          vec2 b = vec2((vMundo.x + vMundo.z*1.3)*7., vMundo.y*1.5); float f1 = ruido(b), f2 = ruido(b*vec2(2.7, 2.1) + 4.), an = ruido(vec2(vMundo.y*7. + f1, 2.));
          cL *= .72 + .34*f1 + .26*f2; cL *= 1. - .34*smoothstep(.16, .02, abs(f1 - .5))*smoothstep(.35, .6, f2); cL *= .92 + .16*an;
        } else if (tL < 1.5 || tL > 4.5) { // el nervio y sus ramas; en la palma, las hojillas, hondas
          float pal = step(4.5, tL), q = u.y*mix(6.5, 15., pal) - s*mix(1.7, 2.6, pal), w = fwidth(q), f = fract(q), fino = 1. - smoothstep(.28, .75, w), ra = min(f, 1. - f), eje = 1. - smoothstep(.05, .06 + 1.6*fwidth(s), s*(1.2 - .5*u.y));
          float ru = ruido(u*vec2(7., 9.) + floor(vMundo.xz*1.7)*3.1), ap = smoothstep(.02, .22, s);
          cL *= mix(1., mix(.80, .46, pal) + mix(.30, .68, pal)*sin(f*3.1416), fino*ap); cL *= .88 + .24*ru;
          cL = mix(cL, cN, max(eje*.75, (1. - pal)*(1. - smoothstep(.045, .05 + 1.4*w, ra))*fino*ap*(1. - .55*s)*.62));
          cL = mix(cL, cL*vec3(1.30, 1.06, .62), smoothstep(.62, .80, ruido(u*5. + vMundo.xz*.9 + 4.))*.45*(1. - pal)); // manchitas de sol y de sal
        } else if (tL < 2.5) { // la flor: la garganta honda, una estrella de cinco puntas y los pliegues finos
          float es = abs(fract(u.x*5.) - .5)*2., w = fwidth(u.x*34.), pl = abs(fract(u.x*34.) - .5)*2.;
          cL *= mix(1., .86 + .24*pl, (1. - smoothstep(.3, .9, w))*smoothstep(.1, .5, u.y)); cL = mix(cL, cL*vec3(1.30, 1.55, 1.22) + .04, smoothstep(.30, .02, 1. - es + .28*u.y)*smoothstep(.12, .4, u.y)*.75);
          cL *= mix(.42, 1., smoothstep(.05, .42, u.y)); cL = mix(cL, cL*1.22 + .03, smoothstep(.86, 1., u.y)*.6);
        } else if (tL < 3.5) { // la penca: fibras a lo largo, la cera a manchas, las bandas que le dejó la vecina, el filo claro con sus espinas y la punta seca
          float w = fwidth(u.x*26.), fi = ruido(vec2(u.x*26., u.y*1.6 + 3.)), ce = ruido(u*vec2(3.2, 7.) + floor(vMundo.xz*.9)*2.3), ba = abs(fract(u.y*2.6 - s*.34 + .2) - .5)*2., es = abs(fract(u.y*13.) - .5)*2.;
          cL *= mix(1., .82 + .36*fi, 1. - smoothstep(.4, 1.1, w)); cL = mix(cL, cL*vec3(1.16, 1.12, 1.14) + .05, smoothstep(.42, .74, ce)*.6); cL *= 1. - .16*smoothstep(.16, .02, ba)*smoothstep(.95, .6, s);
          cL = mix(cL, vec3(.80, .78, .42)*max(max(cL.r, cL.g), .2)*1.25, smoothstep(.86, .93, s)*.65); cL = mix(cL, vec3(.30, .16, .09)*(.35 + cL.g), smoothstep(.90, .97, s)*smoothstep(.72, .90, es)*.85 + smoothstep(.93, .98, u.y)*.8);
        } else { // lo de adentro de la copa: hoja sobre hoja, con la sombra entre ellas
          vec3 gL; vec2 h1 = grano(vMundo*2.1, nm, CAPA_HOJA, 0., gL), h2 = vec2(ruido(vMundo.xz*3.1 + vMundo.y*2.7), ruido(vMundo.xy*4.3 - vMundo.z*2.1));
          cL *= .52 + .62*smoothstep(.28, .70, h2.x*.55 + h2.y*.45) + uTrama.x*h1.x*.75; cL = mix(cL, cL*vec3(1.22, 1.14, .74), smoothstep(.55, .78, h2.y)*.5);
        }
        diffuseColor.rgb = cL;
      }`,
};
