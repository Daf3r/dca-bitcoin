// (530) Verde en invierno, dorado en verano. El zacate se seca de noviembre a febrero y reverdece en mayo, con las primeras lluvias: cuánto
// va cada día lo dice `cielo.js: sequia`. No cambia de golpe ni todo a la vez: se seca por manchas, y lo que está junto al agua, al final.
// Es el único sitio que decide ese color: lo usan el suelo, las hojas, el pasto y las lomas del otro lado del lago.

/** `secado`: el color de una planta con la época. `v`, de 0 a 1, cuánto aguanta ahí el verde; `cuanto`, lo que esa planta llega a secarse.
 * `deEpoca`: lo mismo para un prado cualquiera, por su sitio en el mundo. Quien lo usa ya trae `RUIDO`. */
export const EPOCA = /* glsl */ `
uniform float uSeca;
vec3 secado(vec3 c, float v, float cuanto){
  float s = smoothstep(v*.72, v*.72 + .28, uSeca)*cuanto, l = dot(c, vec3(.2126, .7152, .0722));
  // De paja a oro, según lo claro que era el verde. Con la luz rosa del ocaso se iría a ladrillo: ahí se aclara un poco.
  vec3 oro = l*mix(vec3(1.60, 1.13, .47), vec3(1.80, 1.28, .56), smoothstep(.16, .40, l));
  return mix(c, oro*mix(vec3(1.), vec3(1.28, 1.34, 1.02), 4.*uNoche*(1. - uNoche)), s);
}
vec3 deEpoca(vec3 prado, vec3 p){ return uSeca > .004 ? secado(prado, clamp(ruido(p.xz*.085 + 3.)*.62 + ruido(p.xz*.31 + 9.)*.38, 0., 1.), 1.) : prado; }
`;
