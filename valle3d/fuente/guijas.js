// (860) Lo que se repite al pintar una orilla de cerca: guijas sueltas con su cara de sol, y vetas finas (espuma, luz del fondo, madera).
// Es texto para los sombreadores: quien lo usa ya trae `RUIDO` (materiales.js).
export const GUIJAS = /* glsl */ `
// El azar de la piedra (xy), cuánto falta para su borde redondo (z; menos de 0, afuera) y de qué lado le da la luz (w).
vec4 guijas(vec2 p){
  vec2 i = floor(p), f = fract(p), id = vec2(0.), e = vec2(0.); float a = 9., b = 9.;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(x,y), q = g + .5 + (azar2(i+g) - .5)*.74 - f; float d = dot(q,q); if (d<a) { b=a; a=d; id=i+g; e=-q; } else if (d<b) b=d; }
  vec2 r = azar2(id+3.3); float an = atan(e.y, e.x);
  return vec4(r, min(.19 + .27*fract(r.x*7.3) + .035*sin(an*3. + r.y*20.) - sqrt(a), (sqrt(b)-sqrt(a))*.6), dot(e, vec2(.86,.5))/(.25 + .27*fract(r.x*7.3)));
}
// Las briznas del prado, a lo largo de la cuesta: con el fondo y la altura por separado, en una ladera se estiraban.
float briznas(vec3 P, float h){ float a = P.z - P.y*.9; return ruido(vec2(P.x*10. + P.y*3. + h*3., a*5.2))*.6 + ruido(vec2(P.x*6.1 - P.y*2. - h*2., a*3.9))*.4; }
float veta(vec2 p){ return 1. - abs(2.*ruido(p + (ruido(p*.7 + 4.) - .5)*.9) - 1.); }
`;
