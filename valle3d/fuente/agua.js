// Un solo espejo de agua para el lago y la laguna: refleja de verdad la montaña, el cielo y los árboles, y sabe dónde está la orilla.
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { DE_CERCA } from './agua-cerca.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { MAR } from './mundo.js';
import { AGUA, LIMITE, mapaAlturas } from './terreno.js';

export const UA = { uAgua: { value: new T.Color() }, uAguaBaja: { value: new T.Color() }, uBrillo: { value: new T.Color() }, uRio: { value: new T.Color() }, uRioBajo: { value: new T.Color() }, uEspuma: { value: new T.Color() }, uPlata: { value: 0 } }; // `uPlata`: (531) el camino de la luna llena, de 0 a 1
/** El espejo, para quien lo quiera en otra parte de la misma agua (olas-playa.js de algún mapa): lo que se ve reflejado y con qué cuentas se busca. */
export const ESPEJO = { de: null, en: 0 };
/** El camino de luz bajo el sol o la luna. Un mundo puede traer el suyo (`MAR.camino`). */
const CAMINO = 'c += uBrillo*(smoothstep(.9965, 1., az)*.70 + smoothstep(.975, 1., az)*.08)*(.35 + .65*uNoche + .3*smoothstep(.16, .2, uNoche)*(1.-uNoche))*smoothstep(.50, .74, ch);';
export function agua(w, h) {
  const [ancho, largo, en] = MAR.plano ?? [3400, 1500, -522], g = new T.PlaneGeometry(ancho, largo), propios = { uAlturas: { value: mapaAlturas() }, uLim: { value: new T.Vector4(LIMITE.x0, LIMITE.z0, LIMITE.x1 - LIMITE.x0, LIMITE.z1 - LIMITE.z0) } };
  MAR.propios?.(propios); // lo que el agua de algún mapa lee de más
  const m = new Reflector(g, {
    textureWidth: w, textureHeight: h, multisample: 0, clipBias: 0.001,
    shader: {
      name: 'Agua', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vMundo; void main(){ vUv = textureMatrix*vec4(position,1.); vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse, uAlturas; uniform vec4 uLim; uniform vec3 uAgua, uAguaBaja, uBrillo, uLuz; uniform float uPlata; varying vec4 vUv; varying vec3 vMundo;
        ${NIEBLA}
        ${RUIDO}
        ${MAR.cabeza}
        void main(){
          vec3 P = vMundo; ${MAR.borde} vec3 v = P - cameraPosition; float d = length(v); v /= d;
          float t = uTiempo, lejos = smoothstep(60., 620., d);
          vec2 q = P.xz*mix(vec2(.55, 1.5), vec2(.05, .34), lejos);
          vec2 o = vec2(ruido(q + vec2(t*.22, t*.13)) + .5*ruido(q*2.3 - vec2(t*.31, .0)), ruido(q*1.1 + 7. - vec2(t*.17, t*.21)) + .5*ruido(q*2.1 + 3. + vec2(.0, t*.27))) - .75;
          vec2 uv = vUv.xy/vUv.w + o*vec2(.010, .022)*mix(1., .55, lejos);
          vec3 ref = texture2D(tDiffuse, clamp(uv, .002, .998)).rgb; ref = mix(ref, ref*uAgua*2.6, .42*(1. - uNoche));
          vec2 lu = (P.xz - uLim.xy)/uLim.zw;
          float hondo = 6.; if (lu.x > 0. && lu.x < 1. && lu.y > 0. && lu.y < 1.) hondo = P.y - texture2D(uAlturas, lu).r;
          float fr = .12 + .58*pow(1. - max(-v.y, 0.), 4.);
          vec3 fondo = mix(uAguaBaja, uAgua, smoothstep(.1, 2.6, hondo));
          vec3 c = mix(fondo, ref, clamp(fr, 0., .62));
          ${MAR.fondo}
          ${DE_CERCA}
          // Rayitas de luz horizontales, como las del dibujo.
          float r = ruido(vec2(P.x*mix(.32,.05,lejos) + t*.10, P.z*mix(1.9,.30,lejos) - t*.05));
          c += uBrillo*smoothstep(.80, .90, r)*mix(.16, .13, lejos)*mix(1., .3, smoothstep(.12, .45, -v.y))*smoothstep(.3, 1.2, hondo)*(1. - .8*smoothstep(80., 24., d));
          // El camino de luz bajo el sol o la luna.
          float az = dot(normalize(v.xz), normalize(uSolVista.xz));
          float ch = ruido(vec2(P.x*mix(.9,.11,lejos), P.z*mix(3.,.5,lejos) - t*.7))*.6 + ruido(vec2(P.x*.3 - t*.2, P.z*.9))*.5;
          ${MAR.camino ?? CAMINO}
          // La luna llena: el camino se abre y el lago entero se llena de escamas de plata.
          if (uPlata > .01) c += uBrillo*uPlata*(smoothstep(.90, 1., az)*.34 + .20)*smoothstep(mix(.56, .46, smoothstep(.95, 1., az)), .80, ch);
          // Espuma: una línea que respira junto a la orilla.
          float e = hondo + (ruido(P.xz*1.7 + t*.15) - .5)*.22 + sin(t*.7 + P.x*.25)*.05;
          c = mix(c, uBrillo*.55 + c*.5, smoothstep(.30, .12, e)*.72*step(0., hondo));
          c = mix(c, uBrillo*.4 + c*.65, smoothstep(.07, .0, abs(e - .62))*.35);
          ${MAR.espuma}
          gl_FragColor = vec4(conNiebla(c, P), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  Object.assign(m.material.uniforms, U, UA, propios);
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, AGUA, en); // llega hasta debajo de la franja de las paradas (orilla.js)
  m.renderOrder = 5;
  Object.assign(ESPEJO, { de: m.material.uniforms, en });
  return m;
}
