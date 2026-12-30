// (873) La ladera y el prado del valle. Donde la roca se vuelve zacate ya no hay un corte: el zacate sube por las grietas, al pie hay tierra y piedra suelta que
// baja en lenguas, y las matas se agarran de las repisas. En lo verde, manchas de zacate alto, claros, tierra pisada y margaritas.
// Son trozos de sombreador para suelo.js (`SUELO`): solo color, ni un triángulo.
import { GRIETA } from './arroyo-alto.js';
import { CUMBRE_VIVA } from './cumbre-viva.js';
import { OESTE } from './ladera-oeste.js';
import { SUELO_VIVO } from './laguna-viva.js';

export const SUELO_LADERA = {
  ...SUELO_VIVO,
  cabeza: `${SUELO_VIVO.cabeza}\nfloat pedrero = 0., pisada = 0., mojada = 0.;\n${CUMBRE_VIVA.cabeza}`,
  lascas: 'P.y > 7. || inc > .30 || vZona.y < -.15',
  // Por cada grieta (g1.z y g2.z, cuánto falta para el borde de la lasca) el zacate llega más arriba.
  roca: `max(smoothstep(lin - .7, lin + .7, P.y - (4.6*smoothstep(.24, .02, g1.z) + 2.2*smoothstep(.20, .02, g2.z))*(.35 + hn)*step(P.y, 30.)),
        smoothstep(.40, .47, inc + (g2.x - .5)*.14 + (roto - .5)*mix(.85, .20, smoothstep(13., 19., P.y)) - .10*smoothstep(.20, .02, g2.z)*step(P.y, 26.))*smoothstep(1.2, 3., P.y))`,
  bulto: CUMBRE_VIVA.bulto,
  dureza: 'max(roca, nieve*.10)', // la nieve no se ve en lascas
  encima: /* glsl */ `${CUMBRE_VIVA.color}
      // El arroyo de la montaña moja la roca: oscura y con brillo, sin la tierra clara que la cortaba.
      if (moj > .02 && P.z < 66. && P.y > 9.5) {
        float mo = smoothstep(.04, .55, moj + (hf - .5)*.30)*smoothstep(66., 61., P.z); vec4 k = guijas(vec2(P.x, P.y*.8 + P.z*.6)*1.7);
        vec3 w = mix(piedra*vec3(.50,.56,.58), mix(vec3(.085,.135,.160), vec3(.27,.34,.36), k.y)*(.80 + .4*k.w), smoothstep(.0, .05, k.z)*step(.40, k.x)*.85);
        w = mix(w, vec3(.060,.150,.075), .55*smoothstep(.55, .72, hn + (g2.x - .5)*.3)*smoothstep(38., 30., P.y));
        c = mix(c, w, mo); mojada = mo*.10;
      }
      // De aquí nace: una grieta honda, y alrededor la roca escurre.
      if (P.y > 37. && P.y < 42.45 && P.z > 10.) {
        vec3 dn = (P - ${GRIETA})*vec3(1., .80, .85); float r = length(dn) + (g2.x - .5)*.7;
        c = mix(c, mix(vec3(.010,.026,.042), piedra*.40, smoothstep(.9, 1.9, r)), smoothstep(2.5, 1.2, r)); roca = max(roca, smoothstep(2.5, 1.4, r)); nieve *= smoothstep(1.3, 2.5, r);
      }
      if (nieve < .9 && P.y > 1.4 && P.y < 33. && P.z > -14.) {
        float dl = P.y - lin + (g1.x - .5)*5., empieza = smoothstep(1.4, 4., P.y);
        // De frente a la cuesta, para que ni las piedras ni las matas salgan estiradas.
        vec2 pl = nm.y > .60 + (roto - .5)*.34 ? P.xz*vec2(1., 1.25) : abs(nm.x) > abs(nm.z)*(1.15 + (roto - .5)*.9) ? vec2(P.z, P.y*1.2) + 31. : vec2(P.x, P.y*1.2) + 67.;
        // (878) dl va sin el azar de cada lasca: con él, el canto de la lasca se veía recortado en el pasto.
        // El pedrero: baja de la roca en lenguas, más angosto cuanto más lejos.
        float len = fbm(vec2(ab*11. + 3., P.y*.075 + P.z*.03)), orilla = max(smoothstep(-4.4, .2, dl + (hn - .5)*3.), .7*smoothstep(.34, .46, inc + (roto - .5)*.75)); // (878) sin seguir el triángulo
        pedrero = orilla*smoothstep(.55, .42, len + (roto - .5)*.34 - orilla*.10)*(1. - roca)*empieza;
        if (pedrero > .02) {
          vec4 k = guijas(pl*1.15), k2 = guijas(pl*2.7 + 5.);
          vec3 tie = mix(vec3(.205,.185,.135), vec3(.325,.300,.225), ruido(pl*2.3));
          vec3 g = mix(tie, mix(vec3(.21,.27,.31), vec3(.42,.47,.48), k2.y)*(.80 + .34*k2.w), smoothstep(.0, .07, k2.z)*step(.35, k2.x)*.9);
          g = mix(g*mix(1., .58, smoothstep(-.12, .0, k.z)*step(.45, k.x)), mix(vec3(.19,.27,.33), vec3(.46,.53,.56), k.y)*(.78 + .42*k.w), smoothstep(.0, .05, k.z)*step(.45, k.x));
          c = mix(c, g, smoothstep(.10, .55, pedrero));
          c *= 1. - .34*smoothstep(.0, .35, roca)*smoothstep(1., .5, roca); // donde la peña se hunde en lo suelto, su sombra
        }
        // Las matas: al pie de la roca, en las repisas y a lo largo de las grietas. Chicas y sueltas, cada una con su lado de sol.
        vec2 pm = pl*.92 + 3.; vec4 ma = guijas(pm); float banda = smoothstep(-5., -.5, dl)*smoothstep(8., .5, dl), corro = smoothstep(.44, .60, fbm(vec2(P.x + P.y*.35, P.z*1.1 - P.y*.7)*.21 + 8.)), hay = step(1. - .80*banda*corro*mix(1., .55, roca) - .34*roca*corro*smoothstep(.2, .03, g1.z)*step(dl, 9.), ma.x);
        vec3 ver = mix(vec3(.045,.150,.075), vec3(.165,.345,.110), clamp(.5 + .45*ma.w + (hf - .5)*.5, 0., 1.))*(.85 + .3*ma.y);
        if (uSeca > .004) ver = secado(ver, .5, .4);
        float mata = hay*smoothstep(-.02, .05, ma.z + (ruido(pm*4.3) - .5)*.30 + (ruido(pm*10.) - .5)*.12);
        c = mix(c*mix(1., .72, hay*smoothstep(-.16, .0, ma.z)*(1. - mata)), ver, mata*.94);
      }
      if (roca < .5 && nieve < .5 && P.z > 26. && P.y < 24.) {
        float en = smoothstep(26., 40., P.z)*(1. - roca)*(1. - pedrero)*(1. - smoothstep(.10, .5, max(max(sen, vZona.z), max(are, moj))));
        float a = fbm(P.xz*vec2(.105, .135) + 21.), b = fbm(P.xz*.44 + 4.), bri = briznas(P, hf);
        // El zacate alto, hondo por dentro y con la punta clara; al lado, claros más tiernos.
        float al = smoothstep(.485, .555, a + (b - .47)*.55), tierno = smoothstep(.40, .30, a + (b - .47)*.4);
        c *= mix(vec3(1.), mix(vec3(.60,.74,.66), vec3(1.10,1.14,.86), smoothstep(.40, .74, bri + (b - .47)*.4)), al*en*.92);
        c *= mix(vec3(1.), vec3(1.20,1.12,.92), tierno*en);
        // La orilla de cada mancha hace sombra.
        c *= 1. - .16*en*smoothstep(.035, .0, abs(a + (b - .47)*.55 - .478));
        // La tierra pisada: calvas chicas.
        pisada = en*smoothstep(.655, .72, fbm(P.xz*.27 + 40.) + (bri - .5)*.10)*(1. - al*.7);
        c = mix(c, mix(vec3(.34,.26,.155), vec3(.50,.41,.26), bri), pisada*.72);
        // Margaritas en lo tierno: de lejos se apagan para que no titilen.
        vec2 f = P.xz*2.6, id = floor(f), r = azar2(id); float cu = (1. - smoothstep(.09, .24, max(fwidth(f.x), fwidth(f.y))))*smoothstep(.53, .60, fbm(P.xz*.30 + 60.))*smoothstep(12., 7., P.y);
        if (cu > .01) c = mix(c, r.y > .72 ? vec3(.95,.80,.25) : vec3(.94,.94,.88), cu*en*(1. - al)*step(.72, r.x)*smoothstep(.13, .08, length(fract(f) - .5 - (r - .5)*.6))*(1. - .8*uSeca));
      }
${OESTE}
      ${SUELO_VIVO.encima.replace('float mojada = 0.;', '')}`,
  capa: 'if (roca <= .5 && nieve <= .5 && max(pedrero, pisada) > .5) capaS = CAPA_TIERRA;',
};
