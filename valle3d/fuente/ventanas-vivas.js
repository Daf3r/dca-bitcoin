// (813) Lo que se ve detrás de una ventana: la luz que se prende, la cortina y la sombra de quien vive ahí, que pasa, se estira, se pone el sombrero, lee o apaga. Es un paño delante del vidrio, del tamaño de la
// ventana, y solo existe mientras una toma de la tele lo pide (tomas-guion.js: «Casa por casa», «Detrás de las ventanas», «Buenas noches»). Si deja de pedirlo, la luz se va sola.
import * as T from 'three';
import { VENTANAS } from './camino.js';
import { paso } from './util.js';

const { hypot, max, min } = Math;
/** Qué lleva en la cabeza. */
export const LLEVA = { nada: 0, cocina: 1, sombrero: 2, mono: 3, gorra: 4, dormir: 5 };
/** Las telas de las cortinas. */
const TELAS = ['#d9573f', '#2f8f86', '#e2a63c', '#6d5fae'];
/** Lo que tarda en irse la luz cuando ya nadie la pide, en segundos. */
const SE_VA = 3;

const PANO = /* glsl */ `
varying vec2 vQ; uniform float uLuz, uX, uGorro, uBrazo, uBaja, uLibro, uAbre, uT, uArco, uAs, uVe, uLado, uBoca, uApaga; uniform vec3 uTela;
float cir(vec2 p, vec2 r){ return (length(p/r) - 1.)*min(r.x, r.y); }
float caja(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
float cap(vec2 p, vec2 a, vec2 b, float r){ vec2 q = p - a, c = b - a; return length(q - c*clamp(dot(q, c)/dot(c, c), 0., 1.)) - r; }
float une(float a, float b, float k){ float h = clamp(.5 + .5*(b - a)/k, 0., 1.); return mix(b, a, h) - k*h*(1. - h); }
/** La sombra de un oso de medio cuerpo, con las patitas y lo que lleve en la cabeza. */
float oso(vec2 p){
  p.x *= uAs; // en una ventana angosta no se adelgaza
  p -= vec2(uX, -.12 - uBaja*.16);
  // Se inclina a un lado y a otro desde la cadera, y al bostezar echa la cabeza atrás.
  { vec2 q = p + vec2(0., .95); p = vec2(q.x*cos(uLado) - q.y*sin(uLado), q.x*sin(uLado) + q.y*cos(uLado)) - vec2(0., .95); }
  vec2 c = p - vec2(0., .1); float g = uBaja*.32 - uBoca*.3; c = vec2(c.x*cos(g) - c.y*sin(g), c.x*sin(g) + c.y*cos(g));
  float d = cir(c, vec2(.36, .315));
  d = une(d, min(cir(c - vec2(-.27, .25), vec2(.115)), cir(c - vec2(.27, .25), vec2(.115))), .05);
  d = une(d, caja(p - vec2(0., -.74), vec2(.37, .5), .3), .1);
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1. : 1., alza = i == 0 ? uBrazo : max(uBrazo - 1., 0.);
    vec2 h = vec2(s*.3, -.46), m = mix(vec2(s*.44, -.86), vec2(s*.56, .34), clamp(alza, 0., 1.));
    m = mix(m, vec2(s*.2, -.52), uLibro);
    if (i == 1) m = mix(m, vec2(.13, -.1), uBoca); // la patita, a la boca
    float codo = i == 1 ? uBoca*.34 : 0.;
    if (codo > .001) d = une(d, cap(p, h, vec2(.62, -.34)*1., .1*min(1., codo*6.)), .05);
    d = une(d, cap(p, h, m, .105), .05);
  }
  if (uGorro > .5 && uGorro < 1.5) d = min(d, min(caja(c - vec2(0., .33), vec2(.2, .1), .03), min(cir(c - vec2(0., .5), vec2(.2, .15)), min(cir(c - vec2(-.17, .46), vec2(.14)), cir(c - vec2(.17, .46), vec2(.14))))));
  else if (uGorro > 1.5 && uGorro < 2.5) d = min(d, min(cir(c - vec2(0., .26), vec2(.5, .085)), caja(c - vec2(0., .38), vec2(.21, .14), .1)));
  else if (uGorro > 2.5 && uGorro < 3.5) d = une(d, cir(c - vec2(0., .4), vec2(.15)), .03);
  else if (uGorro > 3.5 && uGorro < 4.5) d = min(d, min(caja(c - vec2(0., .28), vec2(.29, .1), .09), cir(c - vec2(.26, .21), vec2(.2, .045))));
  else if (uGorro > 4.5) d = min(d, min(cap(c, vec2(-.05, .3), vec2(.34, .44), .1), cir(c - vec2(.43, .36), vec2(.08))));
  if (uLibro > .01) { vec2 q = p - vec2(0., -.5 + .02*sin(uT*.9)); q.y -= abs(q.x)*.28; d = mix(d, min(d, caja(q, vec2(.32, .19), .02)), step(.5, uLibro)); }
  return d;
}
void main(){
  // Las que terminan en arco: lo de arriba, redondo.
  if (uArco < 0. && dot(vQ, vQ) > 1.) discard; // las redondas
  if (uArco > 0.) { vec2 q = vec2(vQ.x, max((vQ.y - (1. - uArco))/uArco, 0.)); if (dot(q, q) > 1.) discard; }
  // De adentro sale luz tibia, más clara donde está la lámpara.
  float l = 1.08 - .34*length(vQ - vec2(.3, .45));
  vec3 c = mix(vec3(.98, .46, .14), vec3(1.16, .77, .37), clamp(l, 0., 1.))*l;
  float d = oso(vQ), borde = .035;
  c = mix(c, c*vec3(.13, .09, .10), uVe*(1. - smoothstep(-borde, borde, d)));
  c *= 1. - .16*uVe*(1. - smoothstep(0., .22, d)); // la penumbra alrededor
  // Las cortinas: dos paños con sus pliegues y su dobladillo, y la cenefa de arriba. La luz los atraviesa.
  float a = abs(vQ.x) + .03*sin(vQ.y*5. + uT*.6), pone = mix(.34, .8, uAbre), pl = .5 + .5*sin((abs(vQ.x) - pone)*46./(1. - pone*.55));
  vec3 tela = uTela*(.62 + .5*pl)*(.86 + .14*sin(vQ.y*90.)*sin(vQ.x*90.))*(.55 + .6*l);
  c = mix(c, tela, smoothstep(pone - .015, pone + .015, a)*.94);
  float cen = .8 + .05*abs(sin(vQ.x*9.4));
  c = mix(c, uTela*(.7 + .3*sin(vQ.x*60.))*.8*(.5 + .6*l), smoothstep(cen - .012, cen + .012, vQ.y));
  c = mix(c, vec3(.045, .075, .13)*(.8 + .3*vQ.y) + c*.05, uApaga); // con la luz apagada, el vidrio de noche
  gl_FragColor = vec4(c, uLuz);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Las ventanas que dan a la calle: hacia el sur, que es desde donde se mira. */
export const deFrente = () => [...VENTANAS.values()].filter((v) => v.n.z > 0.7 && v.p.z > 56 && v.p.z < 112 && v.p.x > -84 && v.p.x < -8 && v.w > 0.4 && v.w < 3);
/** La que queda más cerca de [x, y, z], si hay alguna a menos de dos metros. @param {number[]} q */
export const cercaDe = ([x, y, z]) => deFrente().filter((v) => hypot(v.p.x - x, v.p.y - y, v.p.z - z) < 2).sort((a, b) => hypot(a.p.x - x, a.p.y - y, a.p.z - z) - hypot(b.p.x - x, b.p.y - y, b.p.z - z))[0];

/** @param {any} v lo que presta el valle */
export function ventanasVivas(v) {
  /** @type {any[]} */
  const son = [], forma = new T.PlaneGeometry(1, 1);
  function hace() {
    const u = { uLuz: { value: 0 }, uX: { value: 0 }, uGorro: { value: 0 }, uBrazo: { value: 0 }, uBaja: { value: 0 }, uLibro: { value: 0 }, uAbre: { value: 0.8 }, uT: { value: 0 }, uArco: { value: 0 }, uAs: { value: 1 }, uVe: { value: 1 }, uLado: { value: 0 }, uBoca: { value: 0 }, uApaga: { value: 0 }, uTela: { value: new T.Color(TELAS[son.length % TELAS.length]) } };
    const m = new T.Mesh(forma, new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy*2.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: PANO, transparent: true, depthWrite: false }));
    m.castShadow = m.receiveShadow = false;
    m.renderOrder = 2;
    const s = { m, u, de: /** @type {any} */ (null), pedida: -9, luz: 0 };
    // Si ya nadie la pide, se va apagando.
    m.onBeforeRender = () => { const f = v.reloj - s.pedida; if (f > 0.5) { u.uLuz.value = s.luz * (1 - paso(0.5, 0.5 + SE_VA, f)); if (f > SE_VA + 0.6 || f < 0) { m.visible = false; s.de = null; } } };
    v.e.add(m);
    son.push(s);
    return s;
  }
  return {
    /**
     * Cómo está esa ventana ahora. `luz`, de 0 a 1; `x`, por dónde va la sombra (−1.5, aún no entra; 0, en medio); `brazo`, 1 con una patita arriba y 2 con las dos; `baja`, agachado; `libro`, leyendo; `lado`, cuánto se inclina; `boca`, un bostezo; `apaga`, 1 con la luz apagada; `abre`, la cortina (−0.5, cerrada).
     * @param {any} de una de VENTANAS @param {{ luz: number, x?: number, gorro?: number, brazo?: number, baja?: number, libro?: number, abre?: number, lado?: number, boca?: number, apaga?: number }} q
     */
    pon(de, { luz, x = -2, gorro = 0, brazo = 0, baja = 0, libro = 0, abre = 1, lado = 0, boca = 0, apaga = 0 }) {
      const s = son.find((k) => k.de === de) ?? son.find((k) => !k.de) ?? hace(), { m, u } = s;
      if (s.de !== de) {
        s.de = de;
        m.position.copy(de.p).addScaledVector(de.n, de.z * de.e);
        m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), de.n);
        m.scale.set(de.w, de.h, 1);
      }
      s.pedida = v.reloj + (apaga > 0.9 ? 8 : 0); s.luz = luz; // lo que se apagó no vuelve a prenderse a la vista de nadie
      m.visible = luz > 0.004;
      u.uLuz.value = min(1, luz); u.uX.value = x; u.uGorro.value = gorro; u.uBrazo.value = brazo; u.uBaja.value = baja; u.uLibro.value = libro; u.uAbre.value = abre; u.uLado.value = lado; u.uBoca.value = boca; u.uApaga.value = apaga; u.uT.value = v.reloj % 1000; u.uArco.value = de.redonda ? -1 : de.arco ? de.w / de.h : 0; u.uAs.value = de.w / de.h;
      u.uVe.value = 1 - paso(1.35, 1.6, Math.abs(x));
    },
    quita() { for (const { m } of son) { m.removeFromParent(); m.material.dispose(); } forma.dispose(); son.length = 0; },
  };
}
/** Prende como una lámpara de verdad: un pestañeo y se queda. */
export const prende = (/** @type {number} */ t) => max(paso(0, 0.12, t) * (1 - paso(0.12, 0.26, t)) * 0.6, paso(0.3, 0.75, t));
