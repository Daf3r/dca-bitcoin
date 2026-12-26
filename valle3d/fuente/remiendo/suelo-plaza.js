// (662) El piso de la plaza del mundo remendado, en el sombreador. Toma el lugar de ../suelo-plaza.js.
import { HILADO } from './lumbres.js';

/** El piso de la plaza, de siete retazos: [x, z] de cada uno. Cada quien pisa lo suyo: el sillar del reino, el barro cocido del desierto, las piedras con musgo de la selva, las tablas del puerto, el
 *  basalto del volcán, con la brasa en la junta, la nieve pisada y el mármol a cuadros de la ciudad. Entre uno y otro, la costura de luz. */
const PISOS = [[-57, 101], [-48.5, 99.5], [-46, 109], [-38.6, 103.4], [-31, 98.6], [-30.4, 107.4], [-22.4, 101.6]];
export const SUELO_DE_PLAZA = {
  cabeza: `${HILADO}
const vec2 PZ[7] = vec2[7](${PISOS.map((q) => `vec2(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')}); float pzL = 0.; vec3 pzB = vec3(0.);
// La pieza en la que cae \`q\`, de medida \`t\`: a cuánto está de su orilla y un número al azar, siempre el mismo.
vec2 pieza(vec2 q, vec2 t, float traba){ q /= t; q.x += traba*mod(floor(q.y), 2.)*.5; vec2 f = (.5 - abs(fract(q) - .5))*t; return vec2(min(f.x, f.y), azar1(floor(q))); }
// Lo mismo, con piedras sin labrar.
vec2 piedra(vec2 q){ vec2 k = floor(q), f = fract(q); float a = 9., b = 9., n = 0.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(float(i), float(j)), o = g + .5 + (azar2(k + g) - .5)*.8 - f; float d = length(o); if (d < a) { b = a; a = d; n = azar1(k + g); } else b = min(b, d); } return vec2((b - a)*.5, n); }
vec3 retazos(vec3 P){
  vec2 q = P.xz + (vec2(ruido(P.xz*.22), ruido(P.xz*.22 + 7.)) - .5)*2.6, w = P.xz; float a = 1e9, b = 1e9, px = max((fwidth(P.x) + fwidth(P.z))*.6, .004); int ia = 0, ib = 0;
  for (int i = 0; i < 7; i++) { float d = dot(q - PZ[i], q - PZ[i]); if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
  vec2 n = PZ[ia] - PZ[ib]; float l = length(n); n /= l; float d = dot(q - .5*(PZ[ia] + PZ[ib]), n), s = dot(q, vec2(-n.y, n.x)), g = ruido(w*2.3)*.5 + ruido(w*.6)*.5; vec3 c;
  #define JUNTA(e, an) smoothstep((an) - px, (an) + px, e)
  if (ia == 0) { vec2 e = pieza(w, vec2(1.5, .86), 1.); c = mix(vec3(.30,.32,.38), mix(vec3(.50,.53,.62), vec3(.72,.74,.80), e.y)*(.88 + .22*g), JUNTA(e.x, .035)); }
  else if (ia == 1) { vec2 r = vec2(w.x + w.y, w.y - w.x)*.7071, e = pieza(r, vec2(.92), 0.); c = mix(vec3(.93,.76,.55), mix(vec3(.72,.30,.15), vec3(.90,.46,.24), e.y)*(.86 + .24*g), JUNTA(e.x, .045)); }
  else if (ia == 2) { vec2 e = piedra(w*.86); c = mix(mix(vec3(.13,.30,.10), vec3(.30,.50,.16), g), mix(vec3(.38,.44,.34), vec3(.56,.60,.46), e.y)*(.86 + .26*g), JUNTA(e.x*1.16, .10)); }
  else if (ia == 3) { vec2 e = pieza(w, vec2(3.4, .46), 1.); c = mix(vec3(.36,.20,.09), mix(vec3(.74,.50,.24), vec3(.93,.72,.42), e.y)*(.90 + .20*ruido(vec2(w.x*.7 + e.y*30., w.y*9.))), JUNTA(e.x, .024)); }
  else if (ia == 4) { vec2 e = piedra(w*.72 + 40.); float j = JUNTA(e.x*1.39, .055); c = mix(vec3(.42,.10,.03), mix(vec3(.22,.20,.24), vec3(.38,.34,.39), e.y)*(.8 + .4*g), j); pzB = vec3(1.,.34,.07)*(1. - j)*(.25 + .75*ruido(w*.5 + 3.)); }
  else if (ia == 5) { float h = smoothstep(.50, .62, ruido(w*.42 + 9.)); c = mix(mix(vec3(.80,.89,.97), vec3(.97,.99,1.), g), vec3(.46,.72,.86)*(.92 + .2*ruido(w*3.)), h*.8); c -= .10*smoothstep(.55, .72, ruido(w*1.6 + 2.))*(1. - h); }
  else { vec2 e = pieza(w, vec2(1.06), 0.), k = floor(w/1.06); c = mix(vec3(.80,.62,.26), mod(k.x + k.y, 2.) < .5 ? vec3(.94,.90,.84) : mix(vec3(.50,.36,.70), vec3(.60,.44,.78), e.y), JUNTA(e.x, .03))*(.94 + .10*g); }
  c *= c; // escritos como se ven; aquí se trabaja en lineal
  float hi = smoothstep(.115, .05, d), pu = smoothstep(.09, .05, abs(fract(s/.95) - .5)*.95)*smoothstep(.52, .46, d); pzL = max(hi, pu); pzB *= 1. - pzL; c *= 1. - .35*smoothstep(.8, .1, d);
  return mix(c, hilado(mix(vec3(.66,1.,.78), vec3(.30,1.,.60), uNoche), s*.12, 0.), pzL*.9);
}`,
  color: 'diffuseColor.rgb = retazos(vMundo)*(.94 + .10*mp);',
  brillo: 'outgoingLight += hilado(vec3(.30,1.,.60), (vMundo.x + vMundo.z)*.12, 0.)*pzL*(.10 + .75*uNoche) + pzB*(.10 + .55*uNoche);',
};
