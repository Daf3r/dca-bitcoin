// (651) Cómo se ve la piedra de la peña: lascas grandes, con su bulto, el pasto y la luna. Trozos de GLSL que usa pena.js.

/** La roca de caras grandes: `P`, el punto; `fn`, la cara de verdad. Da el color de la piedra. Los `+ .5` y `+ .37` sacan el corte de las caras verticales: justo ahí, el redondeo saltaba de un pixel a otro y las llenaba de puntitos. */
export const PENASCO = `vec3 lascas(vec2 p){
  vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.);
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(x,y), r = azar2(i+g); vec2 q = g + r - f; float d = dot(q,q); if (d<a) { b=a; a=d; id=i+g; } else if (d<b) b=d; }
  return vec3(azar2(id+7.7), sqrt(b)-sqrt(a));
}
vec3 lasA = vec3(.5), lasB = vec3(.5); vec2 haciaL = vec2(0.); // (879) las lascas de este punto: el color las busca y el bulto las vuelve a usar
vec3 penasco(vec3 P, vec3 fn, vec3 hondo, vec3 medio, vec3 claro){
  float an = floor(atan(fn.x, fn.z)*1.6 + .5)/1.6; vec2 tg = vec2(cos(an), -sin(an)); float uu = dot(P.xz, tg), ca = floor(an*3.2 + .5)*7.3 + floor(fn.y*1.4 + .37)*3.1, rota = smoothstep(.50, .64, ruido(P.xy*vec2(.10, .13) + 5.));
  vec3 g3 = lascas(vec2(uu*.19 + ca, P.y*.11 + ca)), g4 = lascas(vec2(uu*.66 - ca, P.y*.36 + 3.*ca)); lasA = g3; lasB = g4; haciaL = tg;
  vec3 c = mix(hondo, medio, .35 + .65*g3.y); c = mix(c, mix(hondo, claro, g4.y), .18 + .40*rota);
  c *= .80 + .20*smoothstep(.0, .06, g3.z); c *= 1. - rota*.16*smoothstep(.09, .0, g4.z);
  return c*mix(vec3(.60,.66,.86), vec3(1.26,1.18,1.06), smoothstep(-.35, .8, fn.x*.62 + fn.z*.38 + fn.y*.2 + (azar1(vec2(ca, 3.)) - .5)*.25)); }`;
/** Hacia dónde se inclina la piedra. Va después de `penasco`, que ya buscó sus lascas: antes se buscaban otra vez. */
export const BULTO = 'vec3 bulto(){ return vec3(haciaL.x, 0., haciaL.y)*((lasA.x - .5)*.9 + (lasB.x - .5)*.4) + vec3(0., (lasA.y - .5)*.6 + (lasB.y - .5)*.3, 0.); }';
/** El principio de todos los cuerpos: el punto, la cara de verdad y los ruidos. */
export const CARA_VIVA = `vec3 P = vMundo, fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn; float hn = ruido(P.xz*.31 + P.y*.17), hf = ruido(P.xz*1.3 + P.y*.9);
  vec3 pasto = mix(vec3(.085,.250,.050), vec3(.270,.470,.090), ruido(P.xz*1.1)*.55 + ruido(P.zx*3.3)*.45);`;
/** La luna en las caras que la miran. */
export const LUNA = `outgoingLight += diffuseColor.rgb*vec3(.16,.24,.42)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8*clamp(uLuzDe.x*2., -1., 1.),.5,.3))), 0.);`;
