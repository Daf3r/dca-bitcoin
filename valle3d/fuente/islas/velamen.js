// El mismo atlas de texturas.js alimenta el casco, los paños y las luces. Una sola
// superficie para todos los lotes, incluidas las piezas que se doblan con el viento.
import * as T from 'three';
import { tope } from './forma.js';
import { CAPAS, GRANO, LEE, RUIDO_LEIDO, uGrano, uTrama } from './texturas.js';
import { ACABADO, BORDES } from './texturas-mundo.js';
import { CAPA_DE_PIEZA } from './paleta.js';

export const tipos = `const float capaIsla[${CAPA_DE_PIEZA.length}] = float[${CAPA_DE_PIEZA.length}](${CAPA_DE_PIEZA.map(c => CAPAS[c] + '.').join(',')});`;

const comun = `
  uniform float islaReloj, islaViento, islaNoche, islaMojado, islaFaroles, islaLluvia, islaLuna;
  varying vec3 islaP;
  varying vec3 islaUV;
  varying vec3 islaBase;
  flat varying float islaCapa;
`;

// Velas, tendal, cometa, banderines, aspas y sus travesaños comparten malla.
const mover = `
  float tIsla = islaReloj, olaIsla = sin(tIsla*1.7-position.x*.88+position.y*.4);
  float flex = fibra.y*islaViento;
  if (fibra.z < .5) {
    transformed.x += flex*(.48 + .35*olaIsla);
    transformed.z += flex*(.46*olaIsla+.21*sin(3.1*tIsla-position.x*1.1));
  } else if (fibra.z < 1.5) {
    float aIsla = -.42*tIsla*islaViento;
    mat2 giro = mat2(cos(aIsla),sin(aIsla),-sin(aIsla),cos(aIsla));
    transformed.xy = vec2(9.4,55.7)+giro*(position.xy-vec2(9.4,55.7));
  } else if (fibra.z < 2.5) {
    transformed.x += flex*(.8*sin(tIsla*.74)+.2*sin(tIsla*1.9));
    transformed.y += flex*.65*sin(tIsla*.93+1.2);
  } else if (fibra.z < 3.5) {
    if (fibra.x>9.5 && fibra.x<10.5) {
      float eje = 40.5+.701*max(0.,37.611-position.y)/29.314;
      transformed.x += (position.x-eje)*smoothstep(.51,.92,islaLluvia)*.68;
    }
    transformed.x += flex*.33*olaIsla;
    transformed.y += flex*.17*sin(tIsla*2.2+position.z);
  } else if (fibra.z>4.5 && fibra.z<5.5) {
    float v=uv.y, t=v*fibra.y-tIsla, a=uv.x*6.2831853;
    float r=smoothstep(.08,.83,islaLluvia);
    float pulso=sin(t*24.)+.39*sin(t*45.+3.*a);
    transformed.xz+=vec2(cos(a),sin(a))*((r-1.)*.052+.03*pulso*v);
    transformed.xz+=v*vec2(.09*sin(16.*t+position.x),.061*sin(19.*t+position.z));
  } else if (fibra.z>5.5 && fibra.z<6.5) {
    float v = uv.y, a = uv.x*6.2831853, subida = smoothstep(.02,.83,v);
    float fase = 29.34*v-12.*tIsla;
    vec2 eje = vec2(40.5+.701*v*v,7.699+3.902*v);
    float pulso = .187*sin(fase+3.*a)+.14*sin(.63*fase+7.*a)+.077*sin(fase*1.87-5.*a);
    // Los bordes se abren antes que el centro. La boca queda prendida al arroyo.
    float abre = 1.+subida*(.11+1.21*islaLluvia+pulso*(1.+fibra.y*.23));
    transformed.xz = eje + (position.xz-eje)*abre;
    if(fibra.y>.5) {
      float faseGota=v*2.445-tIsla;
      float pulsoGota=.48*sin(29.*faseGota+31.*uv.x)+.52*sin(18.*faseGota-12.*uv.x);
      transformed.xz+=normal.xz*subida*(.004+.037*pulsoGota);
    }
    transformed.xz += subida*vec2(.185*sin(4.13*v-1.64*tIsla)+.218*sin(11.1*v)+.083*sin(fase),.17*sin(fase*.49+2.*a));
    transformed.y -= .15*v*v;
  } else if (fibra.z>8.5 && fibra.z<9.5) {
    vec2 pie = vec2(41.201,11.601);
    float vida = fract(.53*tIsla+fibra.y);
    transformed.xz = pie+(position.xz-pie)*(1.07+.24*islaLluvia+1.29*vida);
    transformed.y -= .07*(1.-smoothstep(.0,.14,vida)+smoothstep(.55,.97,vida));
  } else {
    transformed.x += flex*.17*sin(tIsla*1.91+position.z);
    transformed.z += flex*.09*olaIsla;
  }
  if (fibra.z==5. && islaLluvia<.12) transformed.y-=160.;
  // El UV vertical de cada brasa deja fija su base. El aire mueve la punta de la llama.
  if (fibra.x>16.5 && fibra.x<17.5) {
    float h = clamp(uv.x*3.7,0.,1.);
    float a = 9.3*tIsla+position.x*12.6+position.z*7.1;
    transformed.y += h*(.075+.066*sin(a)+.043*sin(a*.63));
    transformed.x += h*(islaViento*.061+.044*cos(a*.67));
  }
`;

const situar = `
  islaUV = vec3(uv,fibra.x);
  if (fibra.z==5.) islaUV.xy=vec2(uv.y,uv.y*fibra.y);
  islaBase = position;
  islaCapa = capaIsla[int(fibra.x)];
  vec4 lugarIsla = vec4(transformed,1.);
  #ifdef USE_INSTANCING
    lugarIsla = instanceMatrix * lugarIsla;
  #endif
  islaP = (modelMatrix * lugarIsla).xyz;
`;

const iluminacion = `
  float faro(vec3 centro,float multiplicador) {
    vec3 d = islaP-centro;
    float k = clamp(1.-dot(d,d)*multiplicador,.0,1.);
    return k*k;
  }
`;

const luz = `
  vec3 vistaI = normalize(vViewPosition);
  float bordeI = pow(clamp(1.-dot(vistaI,normal),.0,1.),2.);
  float solI = pow(max(0.,dot(normal,normalize(vistaI+vec3(-.36,.54,.81)))),18.);
  outgoingLight += diffuseColor.rgb*(luzI+.041*islaNoche);
  if (islaNoche>.002) {
    float faroles = faro(vec3(37.8,48.53,-9.2),.031)+faro(vec3(9.476,43.4,-9.4),.029)
      +faro(vec3(22.44,47.4,-5.14),.031)+faro(vec3(54.7,42.96,-6.14),.052)
      +faro(vec3(42.6,45.,-6.32),.046);
    float llama = faro(vec3(52.1,43.24,-4.7),.052)+faro(vec3(19.73,10.91,26.5),.135);
    float casa = faro(vec3(50.4,43.45,2.7),.048)+faro(vec3(30.7,34.8,1.46),.038);
    outgoingLight += diffuseColor.rgb*vec3(1.,.571,.213)*islaNoche*
      (.563*faroles + islaFaroles*.58*casa + .65*llama*(.907+.093*sin(islaReloj*4.17)));
    if (islaUV.z>3.5 && islaUV.z<4.5) {
      float brillo = faro(vec3(27.6,11.473,-9.8),.009)+faro(vec3(47.,20.23,-7.4),.015)
        +faro(vec3(18.,20.34,-10.6),.021);
      outgoingLight += vec3(.036,.136,.197)*brillo*islaNoche;
    }
  }
  outgoingLight += (.66*solI+.38*bordeI)*(brilloI+.13*islaMojado)*mix(1.,.24,islaNoche);
`;

export function velamen() {
  const u = {
    uGrano, uTrama,
    islaReloj: { value: 0 }, islaViento: { value: 1 }, islaNoche: { value: 0 },
    islaMojado: { value: 0 }, islaFaroles: { value: 1 },
    islaLluvia: { value: 0 }, islaLuna: { value: 0 },
  };
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  material.name = 'Islas · velamen y casco';
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = comun + tipos + '\nattribute vec3 fibra;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + mover)
      .replace('#include <project_vertex>', situar + '\n#include <project_vertex>');
    shader.fragmentShader = comun + LEE + RUIDO_LEIDO + '\n#endif\n' + GRANO + BORDES + iluminacion + shader.fragmentShader
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + ACABADO)
      .replace('#include <opaque_fragment>', luz + '\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => 'islas-velamen';
  function actualizar(t, { noche, mojado, viento, apagon, lluvia=mojado, luna=0 }) {
    u.islaReloj.value = t;
    u.islaLluvia.value = tope(lluvia);
    u.islaLuna.value = tope(luna);
    u.islaViento.value = tope(viento);
    u.islaNoche.value = tope(noche);
    u.islaMojado.value = tope(mojado);
    u.islaFaroles.value = apagon ? 0 : 1;
  }
  return { material, actualizar, ambiente: u };
}
