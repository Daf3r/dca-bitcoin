// El dibujo sigue las piedras y viaja en el coche. La vía y los tiempos de bajada son los habituales.
import { viaducto as arcos } from '../tren.js';
import { mate, RUIDO } from './materiales.js';
export * from '../tren.js';

const lejos='float cerca = (1.-smoothstep(48.,90.,distance(vMundo,cameraPosition)));';
export function viaducto() {
  const grupo=arcos(), piedra=grupo.children[0];
  piedra.material.dispose();
  piedra.material=mate({},{
    cabeza:RUIDO,
    color:`
      ${lejos}
      vec2 piedra=vec2(vMundo.x-.38*vMundo.z,vMundo.y)*vec2(1.02,2.46);
      float grano=ruido(piedra*1.8);
      piedra.x+=mod(floor(piedra.y),2.)*.5+grano*.06;
      vec2 d=abs(fract(piedra)-.5), px=fwidth(piedra);
      float junta=max(smoothstep(.48-px.x,.49+px.x,d.x),smoothstep(.47-px.y,.49+px.y,d.y));
      float muro=1.-smoothstep(4.7,5.,vMundo.y);
      float musgo=1.-smoothstep(-.33,.31,vMundo.y+grano*.28);
      diffuseColor.rgb*=(1.+.075*(ruido(vMundo.xz*.7)-.5))*mix(1.,.94+grano*.16-.17*junta,muro*cerca);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.31,.18),musgo*.48);
    `,
  });
  return grupo;
}
// El tren recibe su forma ya cargada en montar. Se conserva el material de
// tren-vestido y se evita reiniciar la carga de las piezas con la escena a medias.
