// (834) Los bajos: dónde el mar tiene arena cerca y dónde se hunde. Alrededor de la costa, de la isla del faro y de la tortuga el agua se aclara poco a poco, con sus manchas de coral; más allá
// se pone honda, a franjas. Y donde el agua toca el cuerpo de ella, una línea de espuma que va y viene. El espejo es el de todos (../agua.js); esto es lo que lee de más.
import * as T from 'three';
import { FORMA } from './forma.js';

const { hypot, max, min, round } = Math, { CX, CZ, LX, LF, LB } = FORMA.suyo;
const N = 168, M = 136, PASO = 3, X0 = -252, Z0 = -216;
/** La isla del faro y los bancos de arena que no llegan a asomar: [x, z, medio ancho, medio fondo]. */
const BANCOS = [[-118, -98, 21, 15], [-196, -120, 34, 11], [-52, -168, 30, 9], [112, -104, 40, 12], [196, -30, 30, 13]];
/** Una hoja de 168 × 136: 1 junto a la tierra, 0 a unos treinta metros. Se saca de la hoja de las alturas, sin volver a preguntarle al terreno. */
function hoja(alturas, lim) {
  const { data, width: w, height: h } = alturas.image, seca = T.DataUtils.toHalfFloat(-0.45), A = new Float32Array(N * M), B = new Float32Array(N * M);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
    const x = X0 + i * PASO, z = Z0 + j * PASO, u = min(w - 1, max(0, round(((x - lim.x) / lim.z) * w))), v = min(h - 1, max(0, round(((z - lim.y) / lim.w) * h))), k = data[v * w + u];
    // En estos números de medio tamaño, los negativos llevan el signo en el bit alto: a más grande, más hondo.
    const tierra = k < 0x8000 || k < seca, ella = hypot((x - CX) / LX, (z - CZ) / (z < CZ ? LB : LF)) < 1.24, banco = BANCOS.some(([a, b, r, s]) => hypot((x - a) / r, (z - b) / s) < 1);
    A[j * N + i] = tierra || ella || banco ? 1 : 0;
  }
  const pasa = (de, a, dx) => { for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { let s = 0; for (let k = -5; k <= 5; k++) { const x = dx ? min(N - 1, max(0, i + k)) : i, z = dx ? j : min(M - 1, max(0, j + k)); s += de[z * N + x]; } a[j * N + i] = s / 11; } };
  for (let k = 0; k < 2; k++) { pasa(A, B, true); pasa(B, A, false); }
  const t = new T.DataTexture(Uint8Array.from(A, (v) => round(255 * min(1, v * 2))), N, M, T.RedFormat);
  t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
  return t;
}
export const BAJOS = {
  propios: (u) => { u.uBajos = { value: hoja(u.uAlturas.value, u.uLim.value) }; },
  cabeza: `uniform sampler2D uBajos;
        float palo(vec2 p, vec2 a, vec2 b, float r, float s){ vec2 e = b - a; float h = clamp(dot(p - a, e)/dot(e, e), 0., 1.); return length(p - a - e*h) - mix(r, s, h); }
        /** A cuántos metros queda el cuerpo de la tortuga, a flor de agua. */
        float deElla(vec2 p){
          vec2 u = (p - vec2(${CX}., ${CZ}.))/vec2(${LX}., p.y < ${CZ}. ? ${LB}. : ${LF}.); float q = max(length(u), .001), w = u.y < 0. ? 1. - .34*u.y*u.y/(q*q) : 1.; u.x /= w;
          float d = (length(u) - 1.024)*36.;
          if (p.y < -30.) d = min(d, min(min(palo(p, vec2(40., -57.), vec2(35., -53.), 1.5, 3.9), palo(p, vec2(35., -53.), vec2(28., -45.), 3.9, 4.)), min(palo(p, vec2(-17., -66.), vec2(-16.4, -60.), 1.5, 3.9), palo(p, vec2(-16.4, -60.), vec2(-14., -51.), 3.9, 4.))));
          return d;
        }`,
  fondo: `// Las manchas del fondo se leen torcidas y con el oleaje encima: sin eso, el ruido las corta en cuadros (843).
          vec2 W = P.xz + 24.*(vec2(ruido(P.xz*.052 + 3.), ruido(P.zx*.052 + 8.)) - .5) + 9.*(vec2(ruido(P.xz*.17 + 1.), ruido(P.zx*.17 + 6.)) - .5) + o*1.3; W = mat2(.80, .60, -.60, .80)*W;
          /** 1, a la hora en que el cielo pone rosado el mar: ahí lo bajito también se pone rosado. */
          float ros = smoothstep(.12, -.02, uAguaBaja.g - uAguaBaja.r)*(1. - smoothstep(.45, .8, uNoche));
          float dia = 1. - uNoche, man = ruido(W*.045), bj = texture2D(uBajos, (P.xz - vec2(${X0 - PASO / 2}, ${Z0 - PASO / 2}))/vec2(${N * PASO}., ${M * PASO}.)).r;
          { vec2 b0 = (P.xz - vec2(${X0}., ${Z0}.))/vec2(${N * PASO}., ${M * PASO}.); bj *= step(0., b0.x)*step(b0.x, 1.)*step(0., b0.y)*step(b0.y, 1.); }
          bj = clamp(bj + (man - .5)*.42*smoothstep(.02, .3, bj), 0., 1.);
          float al = dot(uAguaBaja, vec3(.33)), cor = smoothstep(.50, .62, ruido(W*.13 + 4. + 1.3*(vec2(ruido(P.xz*.33), ruido(P.zx*.33 + 5.)) - .5)) + .16*(ruido(P.xz*.6) - .5))*smoothstep(.18, .45, bj)*smoothstep(1., .75, bj);
          vec3 claro = mix(uAguaBaja, mix(mix(vec3(.56, 1.52, 1.24), vec3(1.22, .86, 1.02), ros), vec3(.9, .85, 1.1), smoothstep(0., .45, uNoche)*(1. - ros))*al, .55), hon = uAgua*mix(vec3(.30, .74, 1.02), vec3(.9), smoothstep(.0, .8, uNoche));
          hon *= .86 + .28*ruido(vec2(P.x*.004 + 3., P.z*.017 + t*.004));
          // (840) La bahía entera, turquesa: el azul hondo empieza donde ya no alcanza la vista. Y debajo, la arena: bancos claros con sus rizos grandes y, encima, la red de luz.
          float bahia = smoothstep(560., 150., d)*mix(1., .35, smoothstep(.0, .5, uNoche)), ban = smoothstep(.36, .60, ruido(W*vec2(.024, .032) + vec2(5., 2.)) + .20*(man - .5) + .24*bj)*bahia;
          vec3 agua = mix(mix(hon, mix(uAgua*mix(vec3(.50, 1.16, 1.12), vec3(1.30, .98, 1.02), ros), claro, .38), bahia*.82), claro, smoothstep(.04, .82, bj)); agua = mix(agua, mix(claro*1.10, vec3(1.12, 1.04, .74)*al*1.22, .46), ban*.74*(1. - .5*bj));
          agua = mix(agua, agua*vec3(.42, .60, .74), cor*.8);
          { float riz = sin(P.z*.92 + P.x*.17 + 4.2*ruido(P.xz*.09))*.5 + .5, r0 = abs(ruido(P.xz*vec2(.16, .24) + vec2(t*.05, t*.04)) - .5), r1 = abs(ruido(P.xz*vec2(.25, .36) - vec2(t*.06, -t*.05) + 7.) - .5), ve = max(ban, bj)*bahia*smoothstep(70., 120., d);
            agua *= 1. + ve*.10*(riz - .5); agua += claro*ve*(smoothstep(.085, .0, r0)*.6 + smoothstep(.07, .0, r1)*.4)*.26*(1. - .6*uNoche); }
          // Ella se mira en su agua: junto a su cuerpo el mar está quieto y la refleja más.
          float junto = smoothstep(46., 4., deElla(P.xz)); { vec2 u2 = vUv.xy/vUv.w + o*vec2(.006, .013); vec3 r2 = texture2D(tDiffuse, clamp(u2, .002, .998)).rgb; ref = mix(ref, mix(r2, r2*uAgua*2.2, .22*(1. - uNoche)), junto); }
          float turq = smoothstep(.15, .42, uAguaBaja.g - uAguaBaja.r); ref = mix(ref, dot(ref, vec3(.30, .45, .25))*vec3(.60, 1.10, 1.14), turq*.55); // de día el cielo dorado del horizonte no le quita el turquesa
          c = mix(agua, ref, clamp(fr, 0., .62)*mix(mix(mix(.70, .52, bj), .92, smoothstep(0., .5, uNoche)), 1.12, junto*.85));
          // Desde la portada y la tele, la duna tapa el agua en que se miraría la aleta levantada: ahí su reflejo se pinta, partido por la marejada. X y Y, dónde cae en el lienzo de la portada (encuadre.js).
          { float dz = cameraPosition.z - P.z, X = 960. + 2015.*(P.x - cameraPosition.x)/dz, Y = 400. + 2015.*cameraPosition.y/dz, ahi = smoothstep(196., 210., cameraPosition.z)*smoothstep(14., 6., abs(cameraPosition.x))*smoothstep(38., 30., cameraPosition.y)*step(P.z, 40.);
            if (ahi > .01 && X > 1290. && X < 1575.) {
              float on = (ruido(vec2(P.x*.07 + t*.10, P.z*.34 - t*.34)) - .5)*30. + (ruido(vec2(P.x*.2 - t*.14, P.z*.95 - t*.5)) - .5)*16., de = Y - (524. + (X - 1370.)*.34) + on*.7, tu = smoothstep(-5., 9., de)*smoothstep(1292., 1312., X + on*.3)*smoothstep(1555., 1470., X + on), pl = smoothstep(.60, .68, ruido(vec2((X + on)*.030, Y*.052)));
              c = mix(c, mix(vec3(.17, .29, .55), vec3(.86, .80, .56), pl*.55)*mix(al*1.5 + .12, .34, smoothstep(0., .6, uNoche))*mix(vec3(1.), uAgua/max(dot(uAgua, vec3(.33)), .02), .25), tu*ahi*.80); } }
          // (844) Las olitas de cerca: dos trenes que se cruzan. La cara que mira al cielo se aclara y la otra se hunde; en la cresta, una chispa.
          float ol = smoothstep(165., 45., d)*step(0., hondo);
          if (ol > .01) {
            vec2 w1 = P.xz*vec2(1.15, 2.7) + o*.5 + vec2(t*.30, -t*.24), w2 = mat2(.88, -.47, .47, .88)*P.xz*vec2(2.3, 4.9) - vec2(t*.42, t*.30); float s1 = ruido(w1 + vec2(.05, .30)) - ruido(w1), s2 = ruido(w2 + vec2(.05, .34)) - ruido(w2), s = s1*.62 + s2*.38;
            c *= 1. + clamp(s*1.15, -.20, .26)*ol; c += uBrillo*smoothstep(.17, .34, s)*ol*mix(.30, .12, smoothstep(0., .5, uNoche));
          }
          // De cerca y en lo bajito se ve el fondo: los rizos de la arena y la red de luz que tiembla encima.
          float ce = smoothstep(105., 32., d)*smoothstep(.02, .22, hondo)*smoothstep(3.0, .7, hondo);
          if (ce > .01) {
            vec2 fq = P.xz + o*.45; float ri = sin(fq.y*3.4 + fq.x*.7 + 3.4*ruido(fq*.35)), k1 = abs(ruido(fq*.72 + vec2(t*.11, t*.07)) - .5), k2 = abs(ruido(fq*1.05 - vec2(t*.09, -t*.12) + 5.) - .5);
            c *= 1. + ce*(.075*ri + .16*(ruido(fq*.23 + 9.) - .5)); c = mix(c, vec3(1.16, 1.02, .74)*al*1.35, ce*.42*smoothstep(.62, .08, hondo)*(1. - .5*uNoche)); float pe = ruido(fq*2.9 + 3.), pj = ruido(fq*vec2(5.3, 4.7) - 6.); c *= 1. - ce*.24*smoothstep(.62, .74, pe)*smoothstep(1.7, .6, hondo); c = mix(c, c*1.16 + vec3(.05, .035, .0), ce*.6*smoothstep(.70, .80, pj)*smoothstep(1.7, .5, hondo)); // piedritas y conchas del fondo
            c += uBrillo*ce*(smoothstep(.10, .0, k1)*.55 + smoothstep(.085, .0, k2)*.45)*mix(.20, .05, smoothstep(0., .5, uNoche));
          }`,
  espuma: `{ float q = deElla(P.xz);
          if (q > -3. && q < 9. && P.z < 30.) {
            float va = sin(t*.55 + P.x*.09 - P.z*.07)*.5 + .5, r1 = ruido(P.xz*.55 + vec2(t*.10, -t*.07)), r2 = ruido(P.xz*1.7 - t*.12), b = q + (r1 - .5)*1.9 + (r2 - .5)*.7 - va*.7;
            c *= 1. - .34*smoothstep(3.6, .2, q)*(1. - .5*uNoche); // su sombra en el agua
            float es = smoothstep(.95, .25, b)*.92 + smoothstep(.42, .06, abs(b - 2.1 - va*.8))*smoothstep(.34, .6, r2)*.62 + smoothstep(.30, .04, abs(b - 4.2 - va*1.2))*smoothstep(.5, .72, r2)*.4;
            c = mix(c, uBrillo*.62 + c*.42, clamp(es, 0., 1.)*step(0., hondo));
          } }`,
};
