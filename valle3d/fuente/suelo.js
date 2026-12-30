// El color del terreno, decidido punto a punto: lascas de roca con aristas limpias, nieve que baja por las crestas, prado con
// manchas de pincel, senda, arena y huerto. Así la malla puede ser sencilla y el dibujo sigue nítido de cerca.
import { EPOCA } from './epoca.js';
import { mate, RUIDO } from './materiales.js';
import { PICO } from './monte.js';
import { GUARDA, guarda, tramos } from './bancales.js';
import { PRADERA } from './borde-del-prado.js';

const LASCAS = /* glsl */ `
varying vec4 vZona; varying float vSendero; uniform float uTu;
${RUIDO}
${EPOCA}
// Celdas alargadas: devuelve el azar de la celda (xy) y la distancia a su borde (z).
vec3 lascas(vec2 p){
  vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.);
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(x,y), r = azar2(i+g); vec2 q = g + r - f; float d = dot(q,q); if (d<a) { b=a; a=d; id=i+g; } else if (d<b) b=d; }
  return vec3(azar2(id+7.7), sqrt(b)-sqrt(a));
}
float tono(float v, float a, float b){ return smoothstep(a, b, v); }
`;
/** Dónde hay roca, cómo se gasta la hierba en la senda y cuánto conserva ahí su color. Un mundo puede traer lo suyo (mundo.js: `SUELO`). */
const PIEL = {
  roca: 'max(smoothstep(lin - .5, lin + .5, P.y), smoothstep(.40, .46, inc + (g2.x - .5)*.16 + mix((roto - .5)*.80 - .10, (roto - .5)*.20, smoothstep(12., 17., P.y)))*smoothstep(1.2, 3., P.y))',
  senda: 'c = mix(c, mix(c, vec3(.50,.36,.21), mix(.8, .25, roca)), smoothstep(.54, .72, sen + (roto - .5)*.52));',
  claro: 'smoothstep(.54, .72, sen + (roto - .5)*.52)',
  cabeza: '', encima: '', capa: '', brillo: '', bulto: '', dureza: 'max(roca, nieve*.8)', // (661) lo que un mundo pinta encima de todo lo demás, y su luz
};
/** `cen`: cumbre; `nieve` y `roca`: a qué altura empiezan; `k`: tamaño de las lascas; `piel`: lo que cambia de PIEL. */
export function materialSuelo({ cen = PICO, piel, nieve = piel?.nieve ?? 38.2, roca = 19.5, k = 1, raices } = {}) {
  const suya = { ...PIEL, ...piel };
  const n = (v) => Number(v).toFixed(3);
  return mate({ vertexColors: false, uniforms:raices?{uRaices:raices,uGuarda:guarda,uTramos:tramos}:{} }, {
    liso: true,
    cabezaV: 'attribute vec4 zona; attribute float sendero; varying vec4 vZona; varying float vSendero;',
    vertice: 'vZona = zona; vSendero = sendero;',
    cabeza: `uniform float uNevada;\n${raices?`uniform sampler2D uRaices; ${GUARDA}`:''}${LASCAS}${suya.cabeza}`,
    color: /* glsl */ `
      vec3 P = vMundo; float inc = 1. - nm.y;
      vec2 cen = vec2(${n(cen.x)}, ${n(cen.y)});
      // La roca se abre en abanico desde la cumbre, como en el dibujo de la app.
      float baja = max(cen.y - P.y, 0.), ab = (P.x - cen.x + (P.z - ${n(cen.z)})*.14)/(9. + baja*.60);
      vec2 qr = ${n(k)}*vec2(ab*7.2 + ruido(P.xy*.09)*1.3, P.y*.155 + P.z*.035 + ab*2.1);
      vec3 g1 = vec3(.5), g2 = g1; // (869) lo llano no tiene lascas: ahí no se buscan
      if (${suya.lascas ?? (piel?.roca ? 'true' : `P.y > ${n(roca - 9.6)} || inc > .32 || vZona.y < -.15`)}) { g1 = lascas(qr); g2 = lascas(qr*vec2(2.1,2.3) + 5.3); }
      float hn = fbm(P.xz*.11), hf = ruido(P.xz*.9), roto = hf*.52 + ruido(P.xz*2.3 + 4.)*.30 + ruido(P.xz*6.1 + 8.)*.18; // (878) roto: con lo que se rompe la orilla de cada suelo, para que no siga el triángulo
      // Dónde hay roca: en lo alto, y en lo muy empinado.
      float lin = ${n(roca)} + (hn - .5)*13. + (g1.x - .5)*5.;
      float roca = ${suya.roca};
      float nev = ${n(nieve)} + (g1.x - .5)*9. + (g2.x - .5)*3. - (P.x - cen.x)*.10 + inc*1.5 - uNevada*5.5;
      // En lo más frío del año la nieve baja un poco más y se queda en las repisas.
      float nieve = max(smoothstep(nev - .22, nev + .22, P.y), uNevada*smoothstep(.62, .80, nm.y + (g2.x - .5)*.2)*smoothstep(25., 33., P.y + (hn - .5)*8.));
      // Prado: tres verdes en manchas grandes, y trazos cortos de hierba.
      float m1 = ruido(P.xz*.085 + 3.), m2 = fbm(P.xz*.21 + 9.), alto = smoothstep(2., 20., P.y);
      vec3 prado = mix(vec3(.150,.335,.120), vec3(.235,.430,.130), tono(m1*.62 + m2*.62, .42, .62));
      prado = mix(prado, vec3(.36,.52,.16), tono(m2 + m1*.25, .60, .67)*.5);
      prado = mix(prado, mix(vec3(.050,.190,.140), vec3(.085,.255,.150), tono(m2 + m1*.4, .52, .66)), alto*.85);
      float hierba = ruido(vec2(P.x*3.4, P.z*1.5))*ruido(vec2(P.x*1.3 + 9., P.z*3.1));
      prado *= .95 + .16*smoothstep(.25, .55, hierba);
      // El zacate seco (epoca.js): lo hondo del bosque y lo que está junto a la laguna aguantan más.
      if (uSeca > .004) prado = secado(prado, clamp(m1*.45 + m2*.55 + alto*.12, 0., 1.), 1. - alto*.45 - .55*smoothstep(.0, .22, max(vZona.x, -vZona.y)));
      // Huerto: surcos de tierra y hojas.
      float s = abs(fract(P.z*.46 + ruido(P.xz*.12)*.35) - .5)*2.;
      prado = mix(prado, mix(vec3(.42,.27,.12), vec3(.30,.47,.12), smoothstep(.3, .5, s)), vZona.z*.85);
      vec3 piedra = mix(vec3(.130,.235,.330), vec3(.300,.440,.520), g1.y);
      piedra = mix(piedra, mix(vec3(.085,.170,.275), vec3(.42,.53,.58), g2.y), .42);
      piedra *= .88 + .12*smoothstep(.0, .09, g1.z);
      piedra = mix(piedra, piedra*vec3(.82,1.02,.86), (1. - smoothstep(18., 32., P.y))*.55);
      vec3 blanco = mix(vec3(.80,.87,.95), vec3(1.,.985,.95), .35 + .65*g1.y);
      vec3 c = mix(prado, piedra, roca);
      c = mix(c, blanco, nieve);
      // Musgo que trepa por las grietas de abajo.
      c = mix(c, prado*1.05, roca*(1. - nieve)*smoothstep(.55, .8, hn + (g2.x-.5)*.3)*smoothstep(30., 18., P.y)*.55*step(inc, .55));
      float are = vZona.x*(1. - roca);
      vec3 arena = mix(vec3(.80,.62,.36), vec3(.93,.79,.52), smoothstep(-.3, .7, P.y + hf*.3)); arena = mix(arena, vec3(.86,.47,.19)*(.78 + .4*hf), smoothstep(.10, .30, inc + (roto - .5)*.22)); // (878) en la cuesta no se queda la arena: tierra
      c = mix(c, arena, smoothstep(.42, .62, are + (hf - .5)*.25));
      c = mix(c, mix(vec3(.10,.40,.42), arena*.55, smoothstep(-2.6, -.4, P.y)), step(P.y, -.44));
      float moj = max(-vZona.y, 0.); c = mix(c, mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y)*(.8 + .4*hf), smoothstep(.38, .60, moj + (roto - .5)*.42));
      float sen = max(vZona.y, 0.)*(1. - nieve);
      ${suya.senda}
      float claro = max(max(roca*.6, nieve), .8*max(smoothstep(.42, .62, are), max(smoothstep(.35, .62, moj), ${suya.claro})));
      ${suya.encima}
      // (869) Cada suelo con su textura (texturas.js), en una sola lectura: la del que manda en ese punto.
      float capaS = nieve > .5 ? CAPA_NIEVE : roca > .5 ? CAPA_ROCA : are > .5 ? CAPA_ARENA : max(sen, moj) + (roto - .5)*.45 > .60 ? CAPA_TIERRA : CAPA_ZACATE;
      ${suya.capa}
      float dur0 = max(roca, nieve); vec3 gS; vec3 xS = dFdx(P), yS = dFdy(P); vec2 tS = granoDe(P, xS, yS, nm, capaS, 0., gS), mS = vec2(m2 - .47, hn - .47)*mix(1.5, .5, roca); float junto = smoothstep(32., 9., distance(cameraPosition, P)); if (junto > 0.) { vec3 gF; vec2 tF = granoDe(P*3.7 + 1.3, xS*3.7, yS*3.7, nm, capaS, 0., gF); tS += tF*.75*junto; gS += gF*.6*junto; } // (878) a pocos pasos, el mismo suelo otra vez y más menudo: con uno solo se veía borroso
      float empina = 1. - .5*(1. - dur0)*smoothstep(.10, .34, inc); gS *= empina; // en lo empinado el zacate se ve de punta: con menos, para que no parezca pelaje
      c *= 1. + uTrama.x*(tS.x*mix(1.1, .8, roca)*empina + mS.x*.22 + roca*((g1.x - .5)*.34 + (g2.y - .5)*.12)); c *= 1. + uTrama.x*mS.y*vec3(.16, .03, -.10);
      float hiloPrado = 0.;
      if (P.z > 110. && P.z < 147. && abs(P.x) < 54.) {
        float dentro = smoothstep(110.,122.,P.z)*(1.-smoothstep(137.,147.,P.z))*(1.-smoothstep(43.,54.,abs(P.x)));
        dentro *= 1. - smoothstep(.04,.36,max(max(moj,are),max(sen,vZona.z)));
        float curva = P.z - (125.9 + 1.85*cos(P.x*.22) + 2.35*sin(P.x*.094));
        ${PRADERA}
        ${raices?'c *= 1. - vec3(.59,.54,.41)*texture2D(uRaices, (P.xz+vec2(56.,-112.))/vec2(112.,32.)).r*(1.-guardado(P.x));':''}
      }
      diffuseColor.rgb = c*mix(uTinte, vec3(1.), claro);
      // Al atardecer la luz es muy rosa: el prado y la arena guardan algo de su color.
      float ocaso = 4.*uNoche*(1. - uNoche); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.90,1.13,.78), vec3(1.,1.06,.72), step(.5, claro)), ocaso*(1. - max(roca, nieve)));`,
    brillo: `${suya.brillo}outgoingLight += vec3(1.,.53,.16)*hiloPrado*(.16+.62*uNoche);
      outgoingLight += vec3(1.,.42,.10)*vZona.w*vZona.w*smoothstep(uTu + 1., uTu - 1.5, vSendero)*uFaroles*.42*(.35 + diffuseColor.rgb*1.6);`,
    normal: /* glsl */ `
      float dur = ${suya.dureza};
      nm = normalize(nm + dur*(vec3((g1.x - .5)*1.45, (g1.y - .5)*.5, (g1.y - .5)*.8) + vec3((g2.y - .5)*.42, (g2.x - .5)*.2, (g2.x - .5)*.3)) - gS*uTrama.y*2.6${suya.bulto});`,
  });
}
