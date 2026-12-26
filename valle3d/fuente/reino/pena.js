// (651) La peña con todo lo que lleva encima, en una sola malla: roca, sillares, casas, ventanas, libros y fuego. Cada punto sabe qué es (`dato`) y con cuántos metros de camino se prende.
import * as T from 'three';
import { libro } from './capital.js';
import { alturasDe, cocida, conRepisa, cuaja, mallaCon } from './cuaja.js';
import { mate, RUIDO } from './materiales.js';
import { BULTO, CARA_VIVA, LUNA, PENASCO } from './piel.js';
import { cuerpo, monte, obra, PENAS, PUERTAS } from './forma.js';
import { FLOR, FUEGOS, LAMPARAS, LIBRERIA, LIBROS, MUROS, P, REJA, ROCAS, S, TE, VENTANAS, VIDRIERA, VITRAL } from './taller.js';
import { PARADAS, rellanos } from './terreno.js';
import { Modelo } from './util.js';
/** Esculpe la roca y la obra. Tarda segundos: lo llama cuece.mjs, no la app. */
export const esculpe = () => cuaja(conRepisa(cuerpo, { medio: 2.5, alto: 9, grueso: 1.6, quieta: [[rellanos.torre, 3.4, 9], [rellanos.cumbre, 4, 9], [rellanos.osos, 4.8, 9, false]] }), [-40, 8, -52, 88, 57, 34], 0.8);
/** La peña esculpida y, en la misma malla, todo lo que se juntó en taller.js. */
export function pena() {
  const echa = [], deY = (_x, y) => alturasDe(y);
  MUROS.forEach((w, k) => echa.push([w.geometria(), (x, y, z) => [0, deY(x, y), y > PENAS[k].piso(x) - 6.5 ? 2.3 : monte(x, y, z), 1]]));
  echa.push([S.geometria(), (x, y, z) => [0, deY(x, y), monte(x, y, z), 1]], [P.geometria(), (x, y) => [3, deY(x, y), 0, 0]], [TE.geometria(), (x, y, z, h) => [3, deY(x, y), h, 1]], [ROCAS.geometria(), (x, y) => [0.5, deY(x, y), 0, 0]], [REJA.geometria(), [7, PARADAS[1], 0, 0]], [FLOR.geometria(), [9, PARADAS[2], 0, 0]]);
  for (const p of FUEGOS) { const w = new Modelo(); w.m = new T.Matrix4().makeScale(p.s ?? 1, p.s ?? 1, p.s ?? 1).setPosition(p); for (const [r, h, u, z] of [[0.62, 1.9, 0, 0], [0.4, 1.3, 0.36, 0.16], [0.38, 1.2, -0.34, 0.1]]) w.pon(new T.ConeGeometry(r, h, 7, 4).translate(0, h / 2, 0), ['#ff7a1e', '#ffe07a'], { x: u, z }); echa.push([w.geometria(), (x, y) => [8, p.a ?? PARADAS[1], y - p.y, p.x]]); }
  { const w = new Modelo(); let i = 0; for (const [k, a, b] of VENTANAS) { if (!a) continue; w.m = k; if (b > 1) w.caja(a, b - a / 2, 0.08, '#6f9fb4', { y: -a / 4 }).pon(new T.CircleGeometry(a / 2, 12, 0, Math.PI), '#6f9fb4', { y: b / 2 - a / 2, z: 0.04 }); else w.caja(a, b, 0.08, '#6f9fb4'); const r = (++i * 0.618) % 1; echa.push([w.geometria(), [2, new T.Vector3().setFromMatrixPosition(k).y, r, 0]]); } echa.push([VITRAL.geometria(), [2, VIDRIERA.y, 1, 2]]); }
  { const w = new Modelo(); for (const [k, r] of LAMPARAS) { w.m = k; w.esfera(r, '#ffe2a0', { n: 7 }).cil(r * 0.3, r * 0.9, r * 0.6, '#5a4632', { y: r * 1.2, n: 6 }); echa.push([w.geometria(), [6, alturasDe(new T.Vector3().setFromMatrixPosition(k).y), 0, 0]]); } }
  for (const [k, c, f] of LIBROS) for (const h of [0, 1]) { const w = new Modelo(); w.m = k; libro(w, h, c); echa.push([w.geometria(), [5, alturasDe(38), f, h]]); }
  return mallaCon(cocida(0), (x, y, z) => { const o = obra(x, y, z), r = monte(x, y, z); return [0, alturasDe(y), r, 0.5 + Math.max(-0.5, Math.min(0.5, Math.min(0.5 - o, r - 0.15 - o) * 0.6))]; }, mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato; uniform float uReloj, uTu, uCalla, uGala;',
    vertice: `vDato = dato; if (dato.x > 4.5 && dato.x < 5.5) { float a = uReloj*.0261799, c = cos(a), s = sin(a); vec2 q = transformed.xz - vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(', ')}); transformed.xz = vec2(c*q.x + s*q.y, -s*q.x + c*q.y) + vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(', ')}); transformed.y += .35*sin(uReloj*.5236 + dato.z*18.85) + 1.4*uGala; transformed.xz = mix(vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(', ')}), transformed.xz, 1. + .28*uGala); transformed = mix(transformed, vec3(${LIBRERIA[0].toFixed(2)}, 41., ${LIBRERIA[1].toFixed(2)}), uCalla); } // (654) en la fiesta de una meta abren la ronda; el jueves y el viernes santo se guardan en su torre
    if (dato.x > 6.5 && dato.x < 7.5) { float k = smoothstep(dato.y - 8., dato.y - 1., uTu), alto = ${(PUERTAS[0][2] + 8.5).toFixed(2)}; transformed.y = alto - (alto - transformed.y)*mix(1., .07, k); } // el rastrillo
    if (dato.x > 7.5 && dato.x < 8.5) { float k = smoothstep(dato.y - 4., dato.y, uTu); transformed.y -= dato.z*(1. - k*(.86 + .16*sin(uReloj*7.33 + dato.w + dato.z*2.))); transformed.x += dato.z*.10*sin(uReloj*5.24 + dato.z*3. + dato.w); }`,
    cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada;\n#define VX ${VIDRIERA.x.toFixed(2)}\n#define VY ${VIDRIERA.y.toFixed(2)}\n#define VZ ${VIDRIERA.z.toFixed(2)}\n${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} float ni = 0., mur = 0.;
    if (vDato.x < 1.) {
      vec3 fr = nm; vec3 b = penasco(P, fr, vec3(.10,.13,.20), vec3(.26,.31,.40), vec3(.50,.56,.63)); b *= .90 + .20*max(dot(fn, normalize(vec3(.62,.35,.70))), 0.); float fm = max(fwidth(vDato.w), .01); mur = smoothstep(.5 - fm, .5 + fm, vDato.w);
      float qi = lascas(vec2(P.x*.5 + P.z*.3, P.y*.42 - P.z*.35)).x - .5, vp = fr.y - .535 + (hn - .5)*.3 + qi*.13, wp = max(fwidth(vp), .006); vec3 seca = b; /* la roca sin pasto: con ella se mancha el muro */ b = mix(b, pasto, smoothstep(-wp, wp, vp)*smoothstep(36., 30., P.y + (hn - .5)*9.)*step(vDato.x, .25)); /* las piedras sueltas del pie (.5), sin pasto encima */ b = mix(b, b*vec3(.76,1.02,.82), smoothstep(30., 13., P.y)*.6);
      float vn = fr.y - .43 + (hn - .5)*.12 + (ruido(vec2(P.x*.55 + P.z*.4, P.y*.13 + P.z*.2)) - .5)*.30 + qi*.08, wn = max(fwidth(vn), .005), hb = P.y - 34. + (hn - .5)*8. + qi*5.; b = mix(b, vec3(.64,.72,.83), .62*smoothstep(0., 8., hb)); /* (656) arriba, la roca escarchada: oscura entre la nieve parecía un hueco */ ni = smoothstep(-wn, wn, vn)*smoothstep(-.12, .12, hb); /* la nieve se acaba en un borde nítido, a cortes, como en los techos */ b = mix(b, mix(vec3(.74,.83,.95), vec3(.98,.99,1.), hf*.5 + .5*fr.y), ni); ni *= 1. - mur;
      if (mur > .01) { // Los sillares: a nivel y trabados; junto a la peña, gastados, manchados y con musgo.
        float ru8 = floor(atan(nm.x, nm.z)*1.2732 + .5)/1.2732; vec2 tg = vec2(cos(ru8), -sin(ru8)), uv = nm.y > .7 ? P.xz : nm.y < -.55 ? P.zx : vec2(dot(P.xz, tg) + ru8*.37, P.y); float fi = floor(uv.y/.66), u = uv.x/1.3 + .5*mod(fi, 2.), a1 = azar1(vec2(floor(u), fi)), fx = fract(u), fy = fract(uv.y/.66);
        float junta = smoothstep(.0, .05, fx)*smoothstep(1., .95, fx)*smoothstep(.0, .10, fy)*smoothstep(1., .90, fy), cerca = distance(cameraPosition, P);
        vec3 s = min(diffuseColor.r, diffuseColor.b) > .985 ? vec3(.80,.70,.52) : diffuseColor.rgb; s *= mix(.84, 1.06, a1)*mix(.74, 1., mix(junta, .8, smoothstep(120., 330., cerca)*.5)); s *= .90 + .18*ruido(vec2(uv.x*.35, uv.y*.16)); float erm = smoothstep(46., 52., P.z)*smoothstep(76., 71., P.z); s *= mix(mix(mix(vec3(.43,.46,.46), mix(vec3(.82,.76,.62), vec3(1.30,1.13,.88), erm), smoothstep(38., 46., P.z)), vec3(1.02,.87,.65), smoothstep(23.4, 26.6, P.y + (hn - .5)*2.)), vec3(1.14,1.14,1.15), smoothstep(34., 38., P.y + (hn - .5)*2.)); /* un valor por anillo: abajo, vieja y oscura (la ermita del prado, clara y tibia: por delante le da la sombra y se perdía en el pasto); en medio, miel; arriba, casi blanca */ s *= mix(1., .82, smoothstep(.45, .75, ruido(vec2(uv.x*1.1, uv.y*.10)))*.6);
        float viejo = smoothstep(2.3, .1, vDato.z + (hn - .5)*2.4 + (a1 - .5)*1.1); s = mix(s, seca*1.22, viejo*.62); float mg = ruido(uv*vec2(.42, .26)) + (ruido(uv*vec2(2.1, 1.5) + 9.) - .5)*.20 + viejo*.12 - smoothstep(33., 40., P.y)*.30 - smoothstep(72., 84., P.z)*.5 - erm*.34 - .80, wm = max(fwidth(mg), .008), mo = smoothstep(-wm, wm, mg)*smoothstep(170., 60., cerca)*.35 + smoothstep(-wm, wm, mg)*.5; /* el musgo: con borde y su sombra debajo, como todo lo tallado */ s *= 1. - .28*smoothstep(-.05, -.01, mg)*(1. - smoothstep(-wm, wm, mg)); s = mix(s, mix(vec3(.12,.25,.07), vec3(.29,.43,.12), hf), mo);
        s = mix(s, vec3(.90,.94,.99), smoothstep(.62, .74, nm.y + (hf - .5)*.3)*smoothstep(39., 44., P.y + (hn - .5)*5.));
        b = mix(b, s, mur); }
      diffuseColor.rgb = b*mix(1., mix(.62, 1., max(ni, mur*.75)), uNoche);
    } else if (vDato.x > 1.5 && vDato.x < 2.5 && vDato.w > 1.5) { // El vitral: un sol de pétalos arriba y rombos de vidrio abajo, con su plomo.
      vec2 q = vec2(P.x - VX, P.y - VY); float r = length(q), an = atan(q.x, q.y)/6.2832*12., pe = abs(fract(an) - .5), so = step(r, 1.0), ro = abs(fract(q.x*.78 + q.y*.62) - .5), ru = abs(fract(q.x*.78 - q.y*.62) - .5);
      float cel = azar1(vec2(floor(q.x*.78 + q.y*.62), floor(q.x*.78 - q.y*.62)) + 7.); vec3 c = cel < .3 ? vec3(1.,.66,.20) : cel < .55 ? vec3(.92,.28,.30) : cel < .8 ? vec3(.20,.52,.86) : vec3(.98,.86,.55); c = mix(c, mod(floor(an), 2.) < .5 ? vec3(1.,.74,.24) : vec3(.96,.40,.26), so); c = mix(c, vec3(1.,.92,.66), step(r, .34));
      float pl = max(max(smoothstep(.45, .49, ro), smoothstep(.45, .49, ru))*(1. - so), smoothstep(.44, .49, pe)*so*step(.34, r)); diffuseColor.rgb = c*mix(1., .30, pl);
    } else if (vDato.x > 8.5) { // El árbol: en hoja; cuando «Tú» llega, florece.
      diffuseColor.rgb = mix(mix(vec3(.07,.20,.08), vec3(.26,.44,.14), clamp(dot(diffuseColor.rgb, vec3(.6)), 0., 1.)), diffuseColor.rgb, smoothstep(vDato.y - 6., vDato.y, uTu))*(.90 + .18*hf);
    } else if (vDato.x > 2.5 && vDato.x < 3.5) {
      if (vDato.w > .5) { vec2 tg = normalize(vec2(-nm.z, nm.x) + 1e-4); float fi = floor(P.y/.42), u = dot(P.xz, tg)/.5 + .5*mod(fi, 2.); diffuseColor.rgb *= mix(.80, 1.14, azar1(vec2(floor(u), fi)))*mix(.78, 1., smoothstep(.0, .22, fract(P.y/.42))); float q = vDato.z + (ruido(vec2(P.x*.75 + P.z*.5, P.y*.22 + P.z*.4)) - .5)*.9 + (ruido(vec2(P.x*2.3 - P.z*1.7, P.y*.8)) - .5)*.24, u0 = mix(1.3, .34, smoothstep(37., 50., P.y)), man = smoothstep(u0, u0 + .05, q)*step(.1, nm.y); /* el manto: cubre desde la cumbrera y se acaba en un borde desigual */ diffuseColor.rgb *= 1. - .35*smoothstep(u0 - .12, u0, q)*(1. - man)*step(u0, 1.2); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.74,.83,.95), vec3(.97,.985,1.), smoothstep(u0, u0 + .3, q)), man); }
      diffuseColor.rgb *= .94 + .10*hf;
    }`,
    normal: 'if (vDato.x < 1.) nm = normalize(nm + bulto(vMundo, nm)*(ni > .5 ? .4 : .85)*(1. - mur)); else if (vDato.x > 4.5 && vDato.x < 5.5) nm = fn; else if (vDato.x > 6.5 && vDato.x < 8.5) nm = fn;',
    brillo: `${LUNA} { float on = smoothstep(-2., 4., uTu - vDato.y), onM = smoothstep(-30., 0., uTu - vDato.y + (ruido(vec2(P.x*.17 + P.z*.13, P.y*.15 - P.z*.09)) - .35)*26. + (hf - .5)*5.), /* en los muros la luz se va perdiendo en unos metros, a manchas: nunca en una raya */ va = .92 + .08*sin(uReloj*1.0472 + vDato.y);
      if (vDato.x > 1.5 && vDato.x < 2.5) { // Las ventanas: quien vive ahí prende al caer la noche. Arriba, más; y el vitral, lo más luminoso de la montaña.
        float vi = step(1.5, vDato.w), a = max(smoothstep(vDato.z*.5, vDato.z*.5 + .3, uNoche)*step(.10, vDato.z), vi*uNoche); vec3 lu = mix(vec3(1.,.64,.24)*1.35, vec3(1.,.80,.46)*1.6, smoothstep(33., 40., vDato.y)); if (vi > .5) lu = pow(diffuseColor.rgb, vec3(1.35))*mix(1.5, 1.7, va); outgoingLight = mix(outgoingLight*mix(1., .5, uNoche), lu, max(a, .10)); }
      else if (vDato.x > 8.5) outgoingLight += diffuseColor.rgb*vec3(1.,.62,.45)*uNoche*smoothstep(vDato.y - 6., vDato.y, uTu)*.55;
      else if (vDato.x > 7.5) outgoingLight = diffuseColor.rgb*mix(1.15, 1.7, uNoche);
      else if (vDato.x > 6.5) outgoingLight *= 1.;
      else if (vDato.x > 5.5) outgoingLight = mix(outgoingLight, vec3(1.,.72,.32)*1.7*va, on*uNoche);
      else if (vDato.x > 4.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*mix(vec3(.80), vec3(1.75,1.16,.52)*(.72 + .28*on), uNoche), mix(.35*vDato.w, .55 + .45*vDato.w, uNoche));
      else if (vDato.x < 1. && vDato.w > .5) outgoingLight += diffuseColor.rgb*vec3(1.,.66,.22)*uNoche*onM*(.24 + 1.05*exp(-max(vDato.z, 0.)*.30)*va);
      else if (vDato.x > 2.5 && vDato.x < 3.5) outgoingLight += diffuseColor.rgb*vec3(1.,.62,.30)*uNoche*onM*mix(.34, .10, vDato.w);
      else if (vDato.x < 1.) outgoingLight += diffuseColor.rgb*vec3(1.,.55,.25)*uNoche*onM*.10;
      if (vDato.x < 1.5 || (vDato.x > 2.5 && vDato.x < 3.5)) { // Lo que mancha el vitral a su alrededor, y la luz de las antorchas al pie de la capital.
        vec3 vq = P - vec3(VX, VY, VZ); outgoingLight += diffuseColor.rgb*vec3(1.,.62,.30)*uNoche*(1.*exp(-dot(vq, vq)/14.) + .55*exp(-dot(vq.xy, vq.xy)/60.)*step(-.6, vq.z)); float base = smoothstep(36.5, 39., P.y)*(vDato.x < 1. ? step(.5, vDato.w) : 1.); outgoingLight += diffuseColor.rgb*vec3(1.,.70,.40)*uNoche*base*.26;
        float alto = smoothstep(30., 44., P.y), te = step(2.5, vDato.x)*vDato.w; outgoingLight += diffuseColor.rgb*vec3(1.,.60,.24)*uNoche*.95*exp(-pow(max(distance(P.xz, vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(", ")})) - 2.4, 0.)/2.6, 2.))*smoothstep(37.4, 40., P.y)*smoothstep(51., 45., P.y);
        outgoingLight += (diffuseColor.rgb*vec3(.22,.31,.56)*(.35 + .65*max(dot(fn, normalize(vec3(.8,.5,.3))), 0.)) + te*vec3(.10,.15,.30)*pow(1. - abs(dot(fn, normalize(cameraPosition - P))), 2.))*uNoche*alto*(1. - onM); } }`,
  }), echa);
}
