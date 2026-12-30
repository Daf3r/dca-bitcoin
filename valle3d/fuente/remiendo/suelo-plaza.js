// (662) El piso de la plaza del mundo remendado, en el sombreador. Toma el lugar de ../suelo-plaza.js.
import * as T from 'three';
import { orillaDePlaza } from './calle-del-prado.js';
import { HILADO } from './lumbres.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, ruido, tope } from './util.js';

/** El piso de la plaza, de siete retazos: [x, z] de cada uno. Cada quien pisa lo suyo: el sillar del reino, el barro cocido del desierto, las piedras con musgo de la selva, las tablas del puerto, el
 *  basalto del volcán, con la brasa en la junta, la nieve pisada y el mármol a cuadros de la ciudad. Entre uno y otro, la costura de luz. */
const PISOS = [[-57, 101], [-48.5, 99.5], [-46, 109], [-38.6, 103.4], [-31, 98.6], [-30.4, 107.4], [-22.4, 101.6]];
export const SUELO_DE_PLAZA = {
  cabeza: `${HILADO}
const vec2 PZ[7] = vec2[7](${PISOS.map((q) => `vec2(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')}); float pzL = 0., pzN = 0., pzE = 0., pzH = 0.; int pzT = 0; vec3 pzB = vec3(0.);
// La pieza en la que cae \`q\`, de medida \`t\`: a cuánto está de su orilla y un número al azar, siempre el mismo.
vec2 pieza(vec2 q, vec2 t, float traba){ q /= t; q.x += traba*mod(floor(q.y), 2.)*.5; vec2 f = (.5 - abs(fract(q) - .5))*t; return vec2(min(f.x, f.y), azar1(floor(q))); }
// Lo mismo, con piedras sin labrar.
vec2 piedra(vec2 q){ vec2 k = floor(q), f = fract(q); float a = 9., b = 9., n = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), o = g + .5 + (azar2(k + g) - .5)*.8 - f; float d = length(o); if (d < a) { b = a; a = d; n = azar1(k + g); } else b = min(b, d); } return vec2((b - a)*.5, n); }
// La huella de una pata, que avanza hacia +y: a cuánto está de su orilla (menos de cero, adentro). La palma y cuatro dedos.
float pata(vec2 p){ p.x = abs(p.x); return min(length((p + vec2(0., .14))*vec2(1., 1.22)) - .31, min(length(p - vec2(.36, .16)) - .11, length(p - vec2(.135, .36)) - .12)); }
/** Quien cruzó de \`a\` a \`b\`: un pie de cada lado. */
float pasos(vec2 w, vec2 a, vec2 b){ vec2 u = b - a; float l = length(u); u /= l; w -= a; float s = dot(w, u), i = floor(s/.98), q = dot(w, vec2(-u.y, u.x)) + .42*sin(s*.42); return i < 0. || (i + 1.)*.98 > l ? 9. : pata(vec2(q - (mod(i, 2.) - .5)*.62, s - (i + .5)*.98)/.66); }
// (878) La nieve pisada: el viento la dejó en rizos, tiene terrones y grano, la cruzan tres caminos de huellas con su reborde, y contra la costura está sucia de todo lo que se le pega. Su bulto va en \`pzH\`, en metros.
// \`d\`: a cuánto está la costura; \`e\`, lo que brilla suelto.
vec3 nieve(vec2 w, float d, float px, out float e){
  float cer = smoothstep(.09, .02, px), t = ruido(w*.5 + 3.), u = w.x*.82 + w.y*.57 + (ruido(w*.55) - .5)*1.5, v = w.y*.82 - w.x*.57, ri = ruido(vec2(v*2.3 + ruido(w*1.3)*1.1, u*.62)), lo = ruido(w*.62 + 3.), te = ruido(w*3.4), gr = ruido(w*11.); ri *= ri*(3. - 2.*ri);
  float h = min(min(pasos(w, vec2(-35.6, 112.6), vec2(-24.8, 102.4)), pasos(w, vec2(-22.6, 108.2), vec2(-34.4, 105.6))), pasos(w, vec2(-28.6, 101.2), vec2(-25.4, 112.6))), s = max(.05, px*1.1), hu = smoothstep(s, -s, h), ho = smoothstep(.09, -.11, h), rb = smoothstep(.22, .07, h)*(1. - ho);
  pzH = lo*.42 + ri*.17*(1. - ho) + te*.055 + gr*.018*cer - ho*.11 + rb*.045*(.4 + te) + smoothstep(.9, .3, d)*.16;
  float al = clamp(.12 + ri*.52 + (lo - .5)*.5 + te*.30 + (gr - .5)*.30*cer, 0., 1.); vec3 c = mix(vec3(.63,.74,.89), vec3(.955,.965,.975), al);
  c = mix(c, vec3(.98,.985,.98), rb*.6); c = mix(c, vec3(.57,.69,.85)*(.90 + .22*gr), hu*.85);
  float su = smoothstep(1.55, .35, d + (t - .5)*1.3 + (te - .5)*.5), mo = smoothstep(.70, .80, ruido(w*6.6 + 20.))*smoothstep(2.4, .5, d); // la orilla, sucia: lo que traen las patas de los otros pisos, y brozas
  c = mix(c, mix(vec3(.60,.56,.52), vec3(.78,.75,.71), te), su*.66); c = mix(c, vec3(.40,.33,.26), mo*.5*cer); c = mix(c, vec3(.42,.52,.66), smoothstep(.34, .12, d)*.7);
  vec2 k = floor(w*.8), f = (fract(w*.8) - .5 - (azar2(k) - .5)*.6)/.8, g = floor(w*7.), j = fract(w*7.) - .5; float a = azar1(k + 5.); f = abs(f);
  e = step(.62, a)*(.35 + .65*sin(uTiempo*(.5 + a) + a*50.))*smoothstep(.13, .0, f.x + f.y + 9.*f.x*f.y)*.8 + step(.90, azar1(g))*smoothstep(.20, .05, length(j - (azar2(g + 3.) - .5)*.5))*smoothstep(.10, .03, px)*.75; e = max(e, 0.)*smoothstep(.0, .2, h)*(1. - su); return c; }
vec3 retazos(vec3 P){
  vec2 q = P.xz + (vec2(ruido(P.xz*.22), ruido(P.xz*.22 + 7.)) - .5)*2.6, w = P.xz; float a = 1e9, b = 1e9, px = max((fwidth(P.x) + fwidth(P.z))*.6, .004); int ia = 0, ib = 0;
  for (int i = 0; i < 7; i++) { float d = dot(q - PZ[i], q - PZ[i]); if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
  vec2 n = PZ[ia] - PZ[ib]; float l = length(n); n /= l; float d = dot(q - .5*(PZ[ia] + PZ[ib]), n), s = dot(q, vec2(-n.y, n.x)), g = ruido(w*2.3)*.5 + ruido(w*.6)*.5; vec3 c;
  pzT = ia;
  #define JUNTA(e, an) smoothstep((an) - px, (an) + px, e)
  if (ia == 0) { vec2 e = pieza(w, vec2(1.5, .86), 1.); c = mix(vec3(.30,.32,.38), mix(vec3(.50,.53,.62), vec3(.72,.74,.80), e.y)*(.88 + .22*g), JUNTA(e.x, .035)); }
  else if (ia == 1) { vec2 r = vec2(w.x + w.y, w.y - w.x)*.7071, e = pieza(r, vec2(.92), 0.); c = mix(vec3(.93,.76,.55), mix(vec3(.72,.30,.15), vec3(.90,.46,.24), e.y)*(.86 + .24*g), JUNTA(e.x, .045)); }
  else if (ia == 2) { vec2 e = piedra(w*.86); c = mix(mix(vec3(.13,.30,.10), vec3(.30,.50,.16), g), mix(vec3(.38,.44,.34), vec3(.56,.60,.46), e.y)*(.86 + .26*g), JUNTA(e.x*1.16, .10)); }
  else if (ia == 3) { vec2 e = pieza(w, vec2(3.4, .46), 1.); c = mix(vec3(.36,.20,.09), mix(vec3(.74,.50,.24), vec3(.93,.72,.42), e.y)*(.90 + .20*ruido(vec2(w.x*.7 + e.y*30., w.y*9.))), JUNTA(e.x, .024)); }
  else if (ia == 4) { vec2 e = piedra(w*.72 + 40.); float j = JUNTA(e.x*1.39, .055); c = mix(vec3(.42,.10,.03), mix(vec3(.22,.20,.24), vec3(.38,.34,.39), e.y)*(.8 + .4*g), j); pzB = vec3(1.,.34,.07)*(1. - j)*(.25 + .75*ruido(w*.5 + 3.)); }
  else if (ia == 5) { c = nieve(w, d, px, pzE); pzN = 1.; }
  else { vec2 e = pieza(w, vec2(1.06), 0.), k = floor(w/1.06); c = mix(vec3(.80,.62,.26), mod(k.x + k.y, 2.) < .5 ? vec3(.94,.90,.84) : mix(vec3(.50,.36,.70), vec3(.60,.44,.78), e.y), JUNTA(e.x, .03))*(.94 + .10*g); }
  c *= c; // escritos como se ven; aquí se trabaja en lineal
  float hi = smoothstep(.115, .05, d), pu = smoothstep(.09, .05, abs(fract(s/.95) - .5)*.95)*smoothstep(.52, .46, d); pzL = max(hi, pu); pzB *= 1. - pzL; pzN *= 1. - pzL; pzE *= pzN; c *= 1. - .35*smoothstep(.8, .1, d)*(1. - pzN);
  return mix(c, hilado(mix(vec3(.66,1.,.78), vec3(.30,1.,.60), uNoche), s*.12, 0.), pzL*.9);
}`,
  // (869) Cada retazo con lo suyo: sin el lomo de los adoquines, que aquí no están.
  antes: 'diffuseColor.rgb = retazos(vMundo)*(.94 + .10*mp);', adoquin: '0.', veta: '1.',
  capa: '(pzL > .5 ? CAPA_TELA : pzT == 3 ? CAPA_MADERA : pzT == 4 ? CAPA_ROCA : pzT == 5 ? CAPA_NIEVE : pzT == 1 ? CAPA_BARRO : CAPA_PIEDRA)',
  color: 'if (pzN > .01) { vec2 aX = dFdx(vMundo.xz), aY = dFdy(vMundo.xz); float dt = aX.x*aY.y - aX.y*aY.x, hx = dFdx(pzH), hy = dFdy(pzH); if (abs(dt) > 1e-9) { vec2 pe = vec2(hx*aY.y - hy*aX.y, hy*aX.x - hx*aY.x)/dt; gL += vec3(pe.x, 0., pe.y)*pzN*min(1., 1.6/max(length(pe), .01))*.62; } }',
  brillo: 'outgoingLight += hilado(vec3(.30,1.,.60), (vMundo.x + vMundo.z)*.12, 0.)*pzL*(.10 + .75*uNoche) + pzB*(.10 + .55*uNoche) + pzN*diffuseColor.rgb*mix(vec3(.02,.03,.05), vec3(.17,.20,.13), uNoche) + pzE*mix(vec3(.55), vec3(.42,.52,.62), uNoche);',
};
/** La nieve que se amontonó en el bordillo: le da su grueso al retazo. Empieza en x = -30: más allá se paran el gallo, el garrobo y los zanates, y les taparía las patas. */
export function nieveDelBordillo(m) {
  const c = new T.CatmullRomCurve3(orillaDePlaza()), n = 220, q = c.getSpacedPoints(n).filter((p) => p.x > -30 && p.x < -21.7 && p.z > 106), P = [], C = [], I = [], k = new T.Color(), N = 26, F = 5;
  for (let i = 0; i <= N; i++) {
    const j = Math.round((i / N) * (q.length - 1)), p = q[j], a = q[Math.max(0, j - 1)], b = q[Math.min(q.length - 1, j + 1)], L = Math.hypot(b.x - a.x, b.z - a.z), s = (b.z - a.z) * (p.x + 30.4) > (b.x - a.x) * (p.z - 107.4) ? 1 : -1, ox = (s * (b.z - a.z)) / L, oz = (-s * (b.x - a.x)) / L;
    // `g`: cuánta nieve hay; `e`: en las dos puntas se adelgaza y se mete en la piedra. Donde hay poca, asoma la piedra por delante; donde hay mucha, se derrama.
    const e = paso(0, 0.16, i / N) * paso(1, 0.9, i / N), g = e * paso(-30.2, -27.4, p.x), r = ruido(i * 0.47, 5), o = ruido(i * 0.93, 9), al = PISO + 0.08 + 0.13 * e + g * (0.06 + 0.11 * r), sale = mezcla(0.04, 0.3, tope(g * 1.1 - 0.3 + o * 0.65));
    for (const [h, y, t] of [[-0.3 * e - g * (0.16 + 0.24 * r), PISO - 0.03, 0.72], [-0.25 * e, mezcla(PISO + 0.1, al - 0.03, 0.8), 1], [-0.02, al, 1], [sale, al - 0.035, 1], [sale + 0.03, al - 0.1 - 0.22 * o * tope(sale * 10 - 2), 0.3]]) {
      P.push(p.x + ox * h, y, p.z + oz * h);
      k.set('#a9cbe8').lerp(BLANCA, t).toArray(C, C.length);
    }
    if (i < N) for (let f = 0; f < F - 1; f++) { const u = i * F + f, w = u + F; I.push(...(s > 0 ? [u, w, u + 1, u + 1, w, w + 1] : [u, u + 1, w, u + 1, w + 1, w])); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  m.pon(g, new Float32Array(C), { de: 'nieve' });
}
/** Más clara que el blanco: de noche, la piedra de al lado la dejaba morada. */
const BLANCA = new T.Color().setRGB(1.22, 1.29, 1.24);
