// Un solo material de base para casi todo: luz suave, bruma por distancia y por altura, y viento donde hace falta.
import * as T from 'three';
import { reconocerMaterial } from './visible.js';
import { DECLARA, LUMBRES, PROPIOS } from './lumbres.js';
import { GRANO, LEE, PIEL_F, PIEL_V, PONE_F, PONE_V, RUIDO_LEIDO, uTrama, uGrano } from './texturas.js';

/** Valores que comparten todos los sombreadores. Cambiar de hora es cambiar estos números. */
export const U = {
  uTiempo: { value: 0 }, uReloj: { value: 0 }, uNoche: { value: 0 }, uFaroles: { value: 0 }, uNiebla: { value: new T.Color() }, uNieblaSol: { value: new T.Color() },
  uSolVista: { value: new T.Vector3(0, 0, -1) }, uNieblaD: { value: 0.001 }, uSat: { value: 1 }, uLuz: { value: new T.Color() }, uLuzDe: { value: new T.Vector3(1, 1, 1) }, uTinte: { value: new T.Vector3(1, 1, 1) },
  // El tiempo (clima.js), de 0 a 1: lo que llueve, lo mojado que está el suelo, el viento y la niebla baja del amanecer.
  uLluvia: { value: 0 }, uMojado: { value: 0 }, uViento: { value: 0 }, uMar: { value: 0 },
  // La neblina de las mañanas frías, entre las casas, y la nieve que baja por la montaña (detalles.js).
  uNeblina: { value: 0 }, uManto: { value: 0 }, uBruma: { value: 0 }, // uManto: (813) la neblina hasta los aleros, mientras la tele la enseña levantarse
  uNevada: { value: 0 }, uMesa: { value: 0 }, // uMesa: 1 en la maqueta (622), que tiene los cohetes encima y no detrás
  uSeca: { value: 0 }, // (530) lo seco que está el zacate: 0, verde; 1, dorado (epoca.js)
  // Las luces del pueblo (luces.js): cuánto alumbra cada farol de la plaza, y las ventanas, la de la maestra y el horno.
  uFarol: { value: [1, 1, 1, 1, 1, 1] }, uPueblo: { value: new T.Vector4(1, 1, 0, 0) },
  uCalla: { value: 0 }, uGala: { value: 0 }, // (654) el jueves y el viernes santo, cuánto calla la montaña; y la fiesta de una meta, de 0 a 1
  uPaseo: { value: 0 }, // (517) cuánto se ha corrido la franja de la orilla: sus dibujos van con ella
  uFaro: { value: new T.Vector4(0, 0, 0, 0) }, uHaz: { value: new T.Vector2(1, 0) }, uDestello: { value: 0 }, uTapaFaro: { value: null }, // (550) el foco del faro y su fuerza, hacia dónde apunta y el destello de un bloque
  uTele: { value: 0 }, // (680) 1 en la tele, que tiene en el prado su letrero con un farolito (la lámpara 14)
  uTu: { value: 0 }, // metros de camino recorridos: hasta ahí, encendido
  uIza: { value: new T.Vector3(1, 1, 1) }, // (484) la bandera y las ventanas de la cabaña, la torre y la cumbre: 0, sin llegar; 1, izada y con luz
  uGrano, uTrama, // (869) la textura de cada material
  ...PROPIOS, // (661) los que solo usa este mundo
};
/** Los faroles que alumbran lo que tienen cerca: [x, y, z, alcance]. Los ocho primeros son del pueblo; los ocho que siguen, de la montaña; el 16, del momento de fiesta en la plaza, y los doce últimos, de la orilla. */
export const LAMPARAS = Array.from({ length: 29 }, () => new T.Vector4(0, -99, 0, 1));
U.uLamp = { value: LAMPARAS };
/** Cuánto hay encendido de lo que alumbra en ese punto del pueblo. `claro`: si es un farol o un vitral; si no, una ventana. `suerte`: cuál le toca, de 0 a 1. */
export const LUZ = /* glsl */ `
uniform float uFarol[6]; uniform vec4 uPueblo; uniform vec3 uIza;
float prendido(vec3 p, float claro, float suerte){
  if (p.z > 200.) return 1.; // la orilla
  if (p.x > -19. && p.x < -4.5 && p.z > 70. && p.z < 88.) return smoothstep(suerte*.9, suerte*.9 + .08, uPueblo.x); // la biblioteca (obra.js)
  if (p.x > 9. && p.x < 28. && p.z > 68. && p.z < 81.) return smoothstep(suerte*.9, suerte*.9 + .08, uPueblo.x); // la escuela (escuela.js)
  if (p.x > -8. || (p.z < 60. && (p.x > -16. || p.z < 44.8))) return distance(p.xz, vec2(-7.6, 45.9)) < 4.6 ? uIza.x : distance(p.xz, vec2(5.1, 24.)) < 4.4 ? uIza.y : 1.;
  // El farol que tenga más cerca, en el orden de la ronda.
  float f = p.x > -20.8 ? uFarol[0] : p.x > -25.5 ? uFarol[1] : p.x > -33. ? uFarol[2] : p.x > -42.2 ? uFarol[3] : p.x > -51.6 ? uFarol[4] : uFarol[5];
  float v = smoothstep(suerte*.9, suerte*.9 + .08, uPueblo.x);
  // (533) Sin luz, en cada ventana hay una candela que tiembla.
  v = max(v, uPueblo.w*(.30 + .09*sin(uTiempo*(5. + suerte*5.) + suerte*40.)));
  if (p.z > 86. && p.x > -36.4 && p.x < -29.4) v = max(v, uPueblo.z);
  if (p.z > 86. && p.x > -22.6) v = max(v, uPueblo.y);
  return mix(v, f, claro);
}`;
const LUMBRE = /* glsl */ `
if (uFaroles > .01) {
  vec3 nl = normalize((vec4(normal, 0.)*viewMatrix).xyz), suma = vec3(0.); bool orilla = vMundo.z > 200., villa = (vMundo.x < -8. && vMundo.z > 56.) || (vMundo.x < 31. && vMundo.z > 93.) || (vMundo.x > 9. && vMundo.x < 28. && vMundo.z > 68. && vMundo.z < 84.); // el prado de la fogata y del circo, y la escuela, también
  // La novena de la villa: la que más cerca le quede de la del momento (16) y la que anda de mano en mano (11, el farol del último viaje); así su luz no se corta al pasar de una zona a la otra.
  int nona = villa && length(uLamp[11].xyz - vMundo)/uLamp[11].w < length(uLamp[16].xyz - vMundo)/uLamp[16].w ? 11 : 16;
  if (uTele > .5 && villa && vMundo.z > 112. && length(uLamp[14].xyz - vMundo)/uLamp[14].w < length(uLamp[nona].xyz - vMundo)/uLamp[nona].w) nona = 14;
  for (int k = 0; k < (orilla ? 12 : villa ? 9 : 8); k++) {
    int i = orilla ? k + 17 : villa ? (k < 8 ? k : nona) : k + 8;
    vec3 l = uLamp[i].xyz - vMundo; float d = length(l);
    if (d < uLamp[i].w) { float a = 1. - d/uLamp[i].w; suma += vec3(1., .56, .22)*a*a*(.35 + .65*max(dot(nl, l/d), 0.)); }
  }${LUMBRES}
  outgoingLight += diffuseColor.rgb*suma*uFaroles*LUMBRE_F;
}`;
/** Lo que mira al cielo, mojado: más oscuro y con el brillo del cielo a ras. */
const MOJADO = /* glsl */ `
if (uMojado > .01) {
  float al = smoothstep(.5, .95, normalize((vec4(normal, 0.)*viewMatrix).xyz).y)*uMojado; vec3 vm = normalize(vMundo - cameraPosition);
  outgoingLight = mix(outgoingLight, outgoingLight*.70, al) + uNiebla*pow(1. - max(-vm.y, 0.), 5.)*al*.34;
}`;
export const RUIDO = /* glsl */ `
float azar1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
vec2 azar2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
${RUIDO_LEIDO}
float ruido(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar1(i),azar1(i+vec2(1,0)),f.x),mix(azar1(i+vec2(0,1)),azar1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return .5*ruido(p)+.25*ruido(p*2.03+7.1)+.125*ruido(p*4.1+3.7)+.0625*ruido(p*8.3+1.3); }
#endif
`;
/** (656) La sombra de la montaña cuando la alumbra el faro (faro.js): qué ángulos abarca, desde dónde, y hasta qué distancia. */
export const TAPA = { de: -0.12, ancho: 1.8, lejos: 330 };
export const NIEBLA = /* glsl */ `
uniform vec3 uNiebla, uNieblaSol, uSolVista, uTinte; uniform float uNieblaD, uTiempo, uNoche, uFaroles, uMar, uMojado, uNeblina, uManto, uBruma; uniform vec4 uFaro; uniform vec2 uHaz; uniform sampler2D uTapaFaro;
vec3 conNiebla(vec3 c, vec3 p){
  // (550) La luz del faro, que pasa por encima de todo lo que toca. (561) En el pueblo y el prado entra y sale despacio, y a lo que ya está claro o alumbrado
  // (las casas, los osos, la nieve) apenas le suma: se nota pasar y no deslumbra.
  // (656) Y solo a la cara que mira al faro, con lo que tiene delante haciéndole sombra (faro.js: sombra): lo de atrás de la montaña se queda a oscuras.
  if (uFaro.w > .004) {
    vec3 cara = cross(dFdx(p), dFdy(p)); // la cara que se ve, plana: siempre hacia la cámara
    vec2 q = p.xz - uFaro.xz; float l = length(q), a = dot(q, uHaz)/max(l, .1), cerca = smoothstep(46., 84., p.z), bajo = mix(.988, .95, cerca), haz = smoothstep(bajo, .9992, a) + .45*smoothstep(bajo, .9992, -a);
    if (haz > 0.) {
      haz *= smoothstep(-.10, .12, dot(cara, uFaro.xyz - p)/max(length(cara)*length(uFaro.xyz - p), 1e-9));
      haz *= smoothstep(-1.2, .8, p.y - textureLod(uTapaFaro, vec2((atan(q.y, q.x) - ${TAPA.de.toFixed(2)})/${TAPA.ancho.toFixed(2)}, l/${TAPA.lejos.toFixed(1)}), 0.).r);
      float k = mix(6.5, .6, max(cerca, smoothstep(.04, .3, dot(c, vec3(.2126, .7152, .0722)))));
      c += (c*k + mix(.035, .008, cerca))*vec3(1., .88, .62)*haz*exp(-l*.0042)*smoothstep(9., 22., l)*(1. - .9*smoothstep(18., 42., p.y))*uFaro.w;
    }
  }
  vec3 v = p - cameraPosition; float d = length(v); v /= d;
  float f = 1. - exp(-pow(max(d - 70., 0.)*uNieblaD, 1.2));
  float baja = exp(-max(p.y, 0.)*.05);
  f = min(f*mix(.7, 1.12, baja), .94);
  // El mar de niebla: un manto que llena lo bajo, más espeso cuanto más lejos.
  if (uMar > .01) f = min(f + uMar*exp(-max(p.y - 1., 0.)*.13)*smoothstep(78., 190., d)*(.50 + .14*sin(p.x*.05 + uTiempo*.11) + .10*sin(p.z*.09 - uTiempo*.07)), .94);
  // La neblina: entre las casas, a la altura de las puertas, con claros que se mueven. Los tejados asoman, y al levantarse se va adelgazando desde arriba.
  if (uNeblina > .01) {
    // (669) De la plaza hacia la cámara es un velo a ras del suelo: con la de las casas, a los osos no se les veía el cuerpo.
    float aqui = smoothstep(91.5, 95., p.z), h = max(p.y - mix(1.5*uNeblina + 3.6*uManto, .4 + .8*uManto, aqui), 0.), o = sin(p.x*.11 + uTiempo*.10 + sin(p.z*.17)*1.3)*.5 + sin(p.z*.16 - uTiempo*.07 + p.x*.05)*.5;
    f = max(f, uNeblina*exp(-h*mix(.34, .85, aqui))*(mix(.60 + .3*uManto, .46 + .14*uManto, aqui)*smoothstep(8. - 5.*uManto, 60. - 26.*uManto, d) + .10*smoothstep(90., 170., d))*(1. + .22*o));
  }
  // (873) La bruma de la primera hora: solo lejos y a ras del agua. Las laderas quedan limpias.
  if (uBruma > .01) f = max(f, uBruma*exp(-max(p.y, 0.)*.24)*smoothstep(150., 420., d)*(.62 + .16*sin(p.x*.03 + uTiempo*.05 + sin(p.z*.021)*2.)));
  vec3 n = mix(uNiebla, uNieblaSol, pow(max(dot(v, uSolVista), 0.), 6.)*.75);
  return mix(c, n, f);
}`;
// El remate de color de la pantalla: contraste suave, sin quemar los blancos, y un poco más de saturación.
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `vec3 CustomToneMapping( vec3 color ) {
    color *= toneMappingExposure;
    float l = dot(color, vec3(.2126,.7152,.0722));
    color = max(mix(vec3(l), color, 1.14), 0.);
    vec3 h = max(color - .62, 0.);
    return min(color, .62) + .38*(1. - exp(-h/.38));
  }`,
);

/**
 * Material mate con bruma. `trozos` añade código: `vertice` (mueve `transformed`), `color` (cambia `diffuseColor.rgb`),
 * `normal` (cambia `nm`, la normal en el mundo), `brillo` (suma a `outgoingLight`), `cabeza` y `cabezaV` (declaraciones). `liso`: sin la textura de su material (869), para lo que no viene de `Modelo` o trae la suya.
 */
export function mate(op = {}, trozos = {}) {
  const { uniforms = {}, ...resto } = op, { liso } = trozos;
  const m = new T.MeshLambertMaterial({ vertexColors: true, fog: false, ...resto });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo; uniform float uTiempo, uNoche;\n${liso ? '' : PIEL_V}\n${trozos.cabezaV || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${liso ? '' : PONE_V}\n${trozos.vertice || ''}`)
      .replace('#include <fog_vertex>', `vec4 enMundo = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nenMundo = instanceMatrix*enMundo;\n#endif\nvMundo = (modelMatrix*enMundo).xyz;\n${trozos.verticeFin || ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMundo; uniform vec4 uLamp[29]; uniform float uTele; ${DECLARA}\n${LEE}\n${NIEBLA}\n${liso && !/uGrano|grano(De)?\(/.test(trozos.color) ? '' : GRANO}\n${liso ? '' : PIEL_F}\n${trozos.cabeza || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${liso ? '' : PONE_F}\n${trozos.color || trozos.normal ? `vec3 nm = normalize((vec4(normal, 0.)*viewMatrix).xyz);\n${trozos.color || ''}\n${trozos.normal ? `${trozos.normal}\nnormal = normalize((viewMatrix*vec4(nm, 0.)).xyz);` : ''}` : ''}`)
      .replace('#include <opaque_fragment>', `${LUMBRE.replace('LUMBRE_F', trozos.lumbre || '1.55')}\n${trozos.seco ? '' : MOJADO}\n${trozos.brillo || ''}\n#include <opaque_fragment>\ngl_FragColor.rgb = conNiebla(gl_FragColor.rgb, vMundo);`);
  };
  let clave = ''; // (920) la pide Three por cada pieza y en cada cuadro
  m.customProgramCacheKey = () => (clave ||= JSON.stringify(trozos));
  return reconocerMaterial(m, trozos);
}
