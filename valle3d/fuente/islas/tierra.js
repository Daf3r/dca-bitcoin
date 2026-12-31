// Bancales de flores en los prados y la misma piedra cálida del casco en el interior de la laguna.
import { huellaProa } from './desagues.js';

const {X,Z}=huellaProa();
export const SUELO = {
  // (901) En las lomas bajas la roca casi no asoma: una lasca suelta se veía como una mancha de ladrillo en el pasto.
  roca: 'smoothstep(.31, .47, inc + (g2.x-.5)*.17 + mix((roto-.5)*.3-.36, 0., smoothstep(6.,9.5,P.y)))*smoothstep(1.3,4.,P.y)',
  capa: 'if(cantilIsla>.54) capaS=CAPA_CAPAS; else if(zanja>.5) capaS=CAPA_ZACATE;',
  // (905) Debajo de la canaleta el cauce va seco: el pasto baja por los lados y deja una franja rota de tierra.
  // El caño exterior moja la pendiente, con una lengua de agua hacia la laguna.
  // Curvas de nivel de la loma. Cada rodal va por ramos (905): adentro se juntan y hacia la orilla quedan sueltos, cada vez más chicos. De una sola mancha parecían pintura.
  // A ras del bancal aparecen los pétalos y la sombra de las hojas, en el mismo suelo.
  encima: `float cantilIsla;
    float zanja = step(P.z,82.)*smoothstep(.0,.05,moj)*smoothstep(.36,.62,1.3-moj+(roto-.5)*1.5+(m2-.5)*.6);
    c = mix(c,prado*.92,zanja); claro *= 1.-zanja; {
    vec2 orla = (P.xz-vec2(20.,12.))/vec2(36.,26.);
    float borde = length(orla);
    float orilla = smoothstep(.70,.96,borde)*(1.-smoothstep(1.04,1.23,borde));
    cantilIsla=orilla*max(smoothstep(.22,.44,inc+.12*(g1.x-.5)),1.-smoothstep(8.35,9.31,P.y+.32*hf));
    vec3 veta=mix(vec3(.244,.112,.081),vec3(.562,.32,.176),.31+.34*g1.x+.31*hn);
    float grieta=smoothstep(.006,.066,g1.z+.019*(hf-.5));
    c=mix(c,veta*(.73+.27*grieta),max(.91*roca,cantilIsla));
    vec2 pieIsla=P.xz-vec2(${X.toFixed(4)},${Z.toFixed(4)});
    float charco=length(pieIsla*vec2(.72,1.)+vec2(.34,.13))+.18*(hf-.5);
    float moja=uMojado*(1.-smoothstep(.18,1.26,charco));
    c=mix(c,vec3(.103,.214,.172)+.082*g1.x,moja);
    float bancal = smoothstep(1.,1.24,borde)*(1.-smoothstep(1.86,2.61,borde));
    bancal *= (1.-clamp(1.36*max(sen,moj)+roca+vZona.z,0.,1.)) * smoothstep(.57,.91,nm.y);
    float surco=1.38*P.y-19.8*borde+.083*P.x+1.14*sin(.176*P.z+.096*P.x)+.47*sin(.36*P.x-.26*P.z);
    float coto=.5+.31*sin(.23*P.x+.13*P.z)+.19*cos(.35*P.z-.1*P.x);
    float flor=sin(surco+1.73*(m2-.5)+.83*(hf-.5))+.83*(roto-.5)+.4*(m1-.5);
    vec3 hierbaAlta = mix(vec3(.31,.64,.182),vec3(.16,.445,.201),m2);
    vec3 macizo=mix(vec3(.456,.206,.701),vec3(.975,.464,.115),smoothstep(.39,.61,coto+.36*(hn-.5)));
    vec2 mata = P.xz*2.7+vec2(hn,hf)*1.3, suerte = azar2(floor(mata));
    float ramo = mix(1.-smoothstep(.1,.3+.3*suerte.y,length(fract(mata)-.5+.4*(suerte-.5))),.45,smoothstep(.16,.6,length(fwidth(mata))));
    float manchon=smoothstep(.25,.72,m1+.5*(m2-.5)+.3*(roto-.5))*smoothstep(-.1,.9,flor);
    manchon=smoothstep(.24,.66,manchon*(.36+.92*ramo)-.34*suerte.x*(1.-manchon));
    float fila=.82+.13*manchon+.105*hf;
    vec3 flores=mix(hierbaAlta,macizo,manchon);
    float grano = smoothstep(.064,.37,hierba+.16*(hf-.5));
    float cerca = 1.-smoothstep(.054,.185,length(fwidth(P.xz)));
    flores *= .88+.24*grano;
    vec2 cuadro = P.xz*vec2(2.45,3.12)+vec2(hn,hf)*.34;
    vec2 centro = azar2(floor(cuadro));
    vec2 local = (fract(cuadro)-.32-.36*centro)*vec2(1.12,.873);
    float trazo = length(local);
    float florcita = (1.-smoothstep(.083,.224,trazo))*step(.36,centro.y);
    vec3 petalo = mix(vec3(1.,.84,.74),vec3(.876,.751,1.),centro.x);
    flores = mix(flores,petalo,cerca*florcita*manchon);
    c = mix(c,fila*flores,.77*bancal*(1.-.38*uSeca));
  }`,
};
