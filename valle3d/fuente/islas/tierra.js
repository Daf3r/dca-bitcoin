// Bancales de flores en los prados y la misma piedra cálida del casco en el interior de la laguna.
import { huellaProa } from './desagues.js';

const {X,Z}=huellaProa();
export const SUELO = {
  roca: 'smoothstep(.31, .47, inc + (g2.x-.5)*.17)*smoothstep(1.3,4.,P.y)',
  capa: 'if(cantilIsla>.54) capaS=CAPA_CAPAS;',
  encima: `float cantilIsla; {
    vec2 orla = (P.xz-vec2(20.,12.))/vec2(36.,26.);
    float borde = length(orla);
    float orilla = smoothstep(.70,.96,borde)*(1.-smoothstep(1.04,1.23,borde));
    cantilIsla=orilla*max(smoothstep(.22,.44,inc+.12*(g1.x-.5)),1.-smoothstep(8.35,9.31,P.y+.32*hf));
    vec3 veta=mix(vec3(.244,.112,.081),vec3(.562,.32,.176),.31+.34*g1.x+.31*hn);
    float grieta=smoothstep(.006,.066,g1.z+.019*(hf-.5));
    c=mix(c,veta*(.73+.27*grieta),max(.91*roca,cantilIsla));
    // El caño exterior moja la pendiente, con una lengua de agua hacia la laguna.
    vec2 pieIsla=P.xz-vec2(${X.toFixed(4)},${Z.toFixed(4)});
    float charco=length(pieIsla*vec2(.72,1.)+vec2(.34,.13))+.18*(hf-.5);
    float moja=uMojado*(1.-smoothstep(.18,1.26,charco));
    c=mix(c,vec3(.103,.214,.172)+.082*g1.x,moja);
    float bancal = smoothstep(1.,1.24,borde)*(1.-smoothstep(1.86,2.61,borde));
    bancal *= (1.-clamp(1.36*max(sen,moj)+roca+vZona.z,0.,1.)) * smoothstep(.57,.91,nm.y);
    float flor = .5+.5*sin(1.73*P.z+.31*P.x+2.34*hn);
    vec3 hierbaAlta = mix(vec3(.31,.64,.182),vec3(.16,.445,.201),m2);
    vec3 macizo = mix(vec3(.471,.246,.723),vec3(.949,.598,.229),smoothstep(.42,.59,hn));
    float fila = .7+.17*flor+.16*hf;
    vec3 flores = mix(hierbaAlta,macizo,smoothstep(.53,.63,m1)*smoothstep(.41,.64,flor+.38*hf));
    // A ras del bancal aparecen los pétalos y la sombra de las hojas, en el mismo suelo.
    float grano = smoothstep(.064,.37,hierba+.16*(hf-.5));
    float cerca = 1.-smoothstep(.054,.185,length(fwidth(P.xz)));
    flores *= .88+.24*grano;
    vec2 cuadro = P.xz*vec2(2.45,3.12)+vec2(hn,hf)*.34;
    vec2 centro = azar2(floor(cuadro));
    vec2 local = (fract(cuadro)-.32-.36*centro)*vec2(1.12,.873);
    float trazo = length(local);
    float florcita = (1.-smoothstep(.083,.224,trazo))*step(.36,centro.y);
    vec3 petalo = mix(vec3(1.,.84,.74),vec3(.876,.751,1.),centro.x);
    flores = mix(flores,petalo,cerca*florcita*flor*smoothstep(.33,.78,m1));
    c = mix(c,fila*flores,.77*bancal*(1.-.38*uSeca));
  }`,
};
