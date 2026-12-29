// (860) El rincón de la laguna, en el valle de siempre: lo que se ve debajo del agua, la orilla mojada y la espuma donde cae el río. Son trozos de sombreador que
// recogen agua.js (`MAR`) y suelo.js (`SUELO`), y solo trabajan en ese rincón: afuera, el lago y el prado quedan como estaban.
import { leeAsiento } from './asiento.js';
import { GUIJAS } from './guijas.js';

/** Dónde: la laguna, su desagüe y el último tramo del río. */
const AQUI = 'P.x > 14. && P.x < 58. && P.z > 84. && P.z < 121.';
/** Donde el río toca la laguna, y hacia dónde va. La bombilla del farol del muelle. */
const BOCA = 'vec2(32.55, 93.95)', RUMBO = 'vec2(.30, .954)', FAROL = 'vec3(39.9, 3.08, 94.24)';

export const MAR_VIVO = {
  cabeza: `uniform vec3 uEspuma; uniform float uLluvia;\n${GUIJAS}`,
  borde: '', fondo: '',
  espuma: /* glsl */ `
  if (${AQUI}) {
    float noche = uNoche*(1. - .55*uPlata), ocaso = 4.*uNoche*(1. - uNoche), hay = max(hondo, 0.);
    // Las ondas que salen de la boca del río.
    vec2 b = P.xz - ${BOCA}; float R = length(b), onda = sin(R*5.2 - t*3.1)*exp(-R*.42);
    vec2 oo = o + (R > .01 ? b/R : vec2(0.))*onda*.55;
    // El fondo, corrido por el agua: se ve donde de verdad llega la vista.
    vec2 F = P.xz + v.xz/max(-v.y, .22)*min(hay, 1.5)*.42 + oo*min(hay + .05, .7)*.34;
    float hf = mix(hay, max(P.y - texture2D(uAlturas, (F - uLim.xy)/uLim.zw).r, 0.), .5);
    vec4 g = guijas(F*1.55), g2 = guijas(F*3.7 + 9.);
    float mancha = ruido(F*.42 + 3.), hay1 = step(.42 + .3*mancha, g.x), hay2 = step(.38, g2.x);
    vec3 lecho = mix(vec3(.70,.56,.34), vec3(.84,.72,.47), ruido(F*2.3));
    lecho = mix(lecho, mix(vec3(.36,.36,.31), vec3(.72,.66,.53), g2.y)*(.92 + .26*g2.w), hay2*smoothstep(.0, .07, g2.z)*.8);
    lecho = mix(lecho*mix(1., .62, hay1*smoothstep(-.10, .0, g.z)), mix(vec3(.27,.33,.32), vec3(.66,.64,.56), g.y)*(.86 + .32*g.w), hay1*smoothstep(.0, .05, g.z));
    lecho = mix(lecho, vec3(.10,.27,.17), .55*smoothstep(.50, .74, ruido(F*.8 + 21.))*smoothstep(.35, 1., hf)); // algas
    // La red de luz que se mueve por el fondo.
    float red = min(veta(F*1.15 + vec2(t*.13, t*.07)), veta(F*1.5 + vec2(5. - t*.10, t*.12)));
    lecho *= 1. + 1.25*smoothstep(.62, .96, red)*smoothstep(.02, .25, hf)*exp(-hf*.8)*(1. - noche);
    lecho *= mix(vec3(1.), uEspuma, .8)*mix(vec3(1.), vec3(.10,.17,.27), noche)*mix(vec3(1.), vec3(.66,.48,.58), ocaso); // de noche, el fondo es azul
    vec3 pasa = exp(-hf*vec3(1.75, .62, .50)*(1. + 1.1*noche)), honda = mix(uAgua, uAguaBaja, .22)*mix(1., 1.12, noche);
    vec3 a = lecho*pasa*vec3(.94, 1., .98) + honda*(1. - pasa);
    // El reflejo, más vivo cuanto más de lado se mira, y rizado.
    vec2 u2 = vUv.xy/vUv.w + oo*vec2(.012, .020);
    vec3 cie = texture2D(tDiffuse, clamp(u2, .002, .998)).rgb;
    float fre = .07 + .16*ocaso + .80*pow(1. - max(-v.y, 0.), 3.4);
    a = mix(a, cie, fre*smoothstep(.0, .22, hay));
    a += uBrillo*smoothstep(.86, .96, ruido(vec2(P.x*2.1 + t*.34, P.z*6.2 - t*.55)))*smoothstep(.45, .7, ruido(P.xz*.6 + t*.08))*smoothstep(.1, .5, hay)*mix(.34, .16, noche);
    // La orilla: una lengua fina que va y viene, y otra más tenue detrás.
    float vaiven = .055 + .035*sin(t*.72 + P.x*.31 + P.z*.22), e1 = hay + (ruido(P.xz*2.6 + t*.12) - .5)*.09;
    float orla = smoothstep(.05, .0, abs(e1 - vaiven))*(.18 + .66*smoothstep(.38, .62, ruido(P.xz*.9 + t*.05))) + smoothstep(.05, .0, abs(e1 - vaiven - .17))*.22*smoothstep(.45, .7, ruido(P.xz*1.3 + 7. + t*.04));
    // La espuma donde cae el río: hierve junto a la boca y se deshace en encaje al alejarse.
    float al = dot(b, ${RUMBO}), f1 = fract(t*.42), f2 = fract(f1 + .5), ab = R + (ruido(P.xz*1.3) - .5)*1.1;
    vec2 q0 = P.xz*1.7, di = ${RUMBO}*1.5;
    float enc = mix(veta(q0 - di*f2), veta(q0*1. + 11. - di*f1), abs(1. - 2.*f2));
    float hierve = smoothstep(mix(.10, .97, smoothstep(.25, 3.5, ab)), 1., enc + .18)*smoothstep(3.7, 1.6, ab)*smoothstep(-1.4, -.2, al + .6);
    float es = clamp(max(orla, hierve), 0., 1.)*step(-.02, hondo);
    a = mix(a, uEspuma*mix(vec3(1.), vec3(.34,.44,.60), noche), es*mix(.86, .7, noche));
    // Gotas: cada una abre su aro.
    if (uLluvia > .02) for (int k = 0; k < 2; k++) {
      vec2 p2 = P.xz*(1.25 + .6*float(k)) + float(k)*3.7, id = floor(p2); vec2 r2 = azar2(id); float fa = fract(t*.9 + r2.x*7.), di2 = length(fract(p2) - .5 - (r2 - .5)*.5);
      a += uBrillo*smoothstep(.05, .0, abs(di2 - fa*.38))*(1. - fa)*.22*uLluvia;
    }
    // El farol del muelle, tendido en el agua.
    if (uFaroles > .02) {
      vec3 L = ${FAROL} - P, rr = reflect(v, normalize(vec3(oo.x*.16, 1., oo.y*.30))); float dl = length(L);
      float cae = pow(max(dot(rr, L/dl), 0.), 150.)*1.5 + pow(max(dot(rr, L/dl), 0.), 22.)*.16;
      a += vec3(1., .60, .24)*(cae + .09*pow(max(1. - dl/7., 0.), 2.))*uFaroles;
    }
    c = a;
  }`,
};

/** Lo que cubre la sombra de contacto: [x, z, ancho, fondo]. */
export const PISADO = [14, 60, 44, 61];
/** El suelo de alrededor: arena mojada y seca, guijas, la ribera de cantos del río y el pasto que se mete entre ellos. */
export const SUELO_VIVO = {
  cabeza: `uniform sampler2D uAsiento;\n${GUIJAS}`,
  encima: /* glsl */ `
      float mojada = 0.;
      if (P.x > 14. && P.x < 58. && P.z > 60. && P.z < 121. && P.y < 9.) {
        float ent = smoothstep(60., 66., P.z)*smoothstep(14., 17., P.x)*smoothstep(58., 55., P.x)*smoothstep(121., 118., P.z), fino = ruido(P.xz*3.9 + P.y*2.7 + 1.7), hag = P.y + .42;
        // El pasto, con sus briznas, y más hondo junto al agua.
        float lago = smoothstep(103., 107., P.z), br = briznas(P, hf), junto = max(smoothstep(.0, .42, are), smoothstep(.0, .35, moj));
        vec3 pa = prado*mix(.90, 1.09, smoothstep(.30, .70, br)); pa = mix(pa, pa*vec3(.62,.86,.66), junto*.75);
        // La arena: seca y clara arriba; mojada y oscura donde llega el agua.
        mojada = smoothstep(.34, .07, hag + (hf - .5)*.14);
        vec3 ar = mix(vec3(.76,.60,.37), vec3(.90,.77,.52), smoothstep(.2, .8, fbm(P.xz*1.1)))*(.93 + .14*ruido(P.xz*17.));
        ar *= 1. - .07*smoothstep(.3, .9, sin(hag*46. + hf*5.))*(1. - mojada);
        ar = mix(ar, vec3(.40,.30,.185), mojada*.86)*mix(vec3(1.), vec3(.66,.80,.84), uNoche); // de noche, la arena se veía morada
        vec4 g = guijas(P.xz*2.1), h = guijas(P.xz*4.9 + 5.);
        float mon = fbm(P.xz*.55 + 13.), hg = step(.93 - .60*smoothstep(.42, .66, mon) - .18*mojada, g.x), hh = step(.80 - .62*smoothstep(.40, .62, mon) - .2*mojada, h.x);
        vec3 pg = mix(vec3(.34,.36,.35), vec3(.74,.69,.58), g.y)*(.84 + .34*g.w)*mix(1., .62, mojada), ph = mix(vec3(.44,.39,.31), vec3(.84,.77,.62), h.y)*(.90 + .26*h.w)*mix(1., .66, mojada);
        ar = mix(ar*mix(1., .74, hh*smoothstep(-.08, .0, h.z)), ph, hh*smoothstep(.0, .06, h.z)); ar = mix(ar*mix(1., .60, hg*smoothstep(-.10, .0, g.z)), pg, hg*smoothstep(.0, .04, g.z));
        // La ribera del río: cantos apretados, con musgo y barro oscuro entre medio.
        vec4 k = guijas(P.xz*1.9 + 2.); float mus = smoothstep(.48, .66, fbm(P.xz*.9 + 6.));
        float cer = smoothstep(.46, .92, moj + (hf - .5)*.2); vec3 ca = mix(vec3(.25,.28,.29), vec3(.56,.56,.51), k.y)*(.80 + .42*k.w)*mix(vec3(1.), vec3(.50,.58,.64), cer); ca = mix(ca, vec3(.17,.33,.11)*(.86 + .3*k.w), mus*.6*smoothstep(-.3, .7, k.w));
        vec3 ri = mix(vec3(.21,.175,.115), pa*.70, smoothstep(.44, .60, hn + (fino - .5)*.3));
        ri = mix(ri, ph*.80, smoothstep(.0, .06, h.z)*step(.3, h.x)*.85); ri = mix(ri*mix(1., .52, smoothstep(-.12, .0, k.z)), ca, smoothstep(.0, .04, k.z)); ri *= mix(vec3(1.), vec3(.62,.84,.86), uNoche); // de noche se veía morada
        vec3 n = mix(pa, ri, smoothstep(.40, .52, moj + (fino - .5)*.42 + (hf - .5)*.30));
        // En el lago la arena sigue la altura del agua: por los vértices del terreno, el borde salía a dientes.
        float dep = mix(are + (fino - .5)*.34 + (hf - .5)*.24, smoothstep(.95, .10, hag + (fbm(P.xz*.8 + 4.) - .5)*.7 + (fino - .5)*.12), lago);
        n = mix(n, ar, smoothstep(.44, mix(.54, .62, lago), dep));
        // Bajo el agua sigue la arena, sin el filo turquesa.
        n = mix(n, ar*vec3(.62,.74,.70), smoothstep(.02, -.25, hag));
        c = mix(c, n, ent*(1. - roca)*(1. - sen*.999)); mojada *= ent;
      }
      ${leeAsiento(PISADO)}`,
  brillo: `if (mojada > .01) { vec3 vm = normalize(vMundo - cameraPosition); outgoingLight += (uNiebla*.55 + outgoingLight*.35)*mojada*pow(1. - max(-vm.y, 0.), 3.)*.75; }\n`,
};
