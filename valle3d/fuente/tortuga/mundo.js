// (830) La ficha de la montaña tortuga. Qué es cada cosa, en ../mundo.js.
import { LUNA_APAGADA } from './luna-apagada.js';
import { BAJOS } from './bajos.js';
import { MAREA } from './linea-de-marea.js';
import { COLOR_VIVO, MAR_VIVO, VIVO } from './mar-vivo.js';

export const ARBOLES_LIBRERIA = null, SEPARA_RAICES = [];
export { prepara } from '../mundo.js';
/** Detrás de la aleta en alto, a la derecha: el cable pasa por encima de las palmeras y no la roza. */
export const CABLE_ARRIBA = [66, 26], POSTES = [[0.41, 9], [0.71, 7.8]], ALTO_ANDEN = 0.95, ALTO_ABAJO = 2.6;
export { ROTULOS } from '../mundo.js';
/** La cifra de la cumbre: en el teléfono y en la tableta, a la izquierda del asta, sin tocar el paño ni las caras (858); en una pantalla ancha, encima de la bandera. En un teléfono las demás van en columna, a la izquierda de la montaña. */
export const acomodaRotulo = (k, q, an, en) => {
  if (k === 'cima') return an < 1100 ? [Math.max(56, en(-9.4, 5)[0]), q[1]] : [q[0], q[1] - 9];
  return an < 600 && k[0] === 'c' ? [Math.max(q[0], 99), q[1]] : q;
};
/** (831) La redera teje sentada en la arena. Y las sombras, también las de los diez y de lo que sacan. */
export const SE_SIENTAN = ['redera'], SOMBRAS = 49;
/** La vista de la plaza. Detrás, a la derecha, queda la cara de la tortuga, y el borde nunca la parte: si la pantalla da para que quepa entera, la mirada sube y se corre hasta tenerla dentro; si no, se corre al otro lado y no sale.
 * `abre`: cuánto más abarca en la tele (tele.js: `PASEO`). */
const deLaPlaza = (as, abre = 1) => {
  const G = Math.PI / 180, medio = (/** @type {number} */ fov) => Math.atan(Math.tan((fov / 2) * G) * Math.max(as, 1.5) * abre) / G, cabe = medio(37) > 30.5, fov = cabe ? 37 : 34, p = cabe ? [-37, 11, 134.5] : [-35, 10.5, 133], gira = cabe ? Math.max(33.2 - medio(fov), -3.5) : 20.3 - medio(fov);
  return { p, o: [p[0] + 34 * Math.tan(gira * G), cabe ? 5.2 : 4.2, p[2] - 34], fov };
};
export const NO_TAPA = null, VISTAS = { plaza: deLaPlaza, milpa: { p: [9, 5.4, 121], o: [10.6, 1.8, 99], fov: 28 }, escuela: { p: [13, 10, 100], o: [14.6, 8.2, 76], fov: 34 }, playa: (as) => (as > 1 ? { p: [-94, 5.6, -25], o: [-42, 10.4, -62], fov: 55 } : { p: [-94, 6.6, -26], o: [-40.5, 12.2, -53.3], fov: 70 }) }, CUMULOS = [];
export { AIRE, CAMINO } from './aire.js';
export { ALZA, BAJADA, CUMBRE, ENCUADRE, enCampo, FAROLITO, GIRO, LETREROS, PATAS_CUELGAN, PRISA, RUTA_GLOBO, SUBEN, TALLER_ORILLA, TELE, VECINDAD, VUELTA_VELERO, A_HUERTO, PUESTOS_PLAZA } from '../mundo.js';
/** (854) Sentado en la cumbre: detrás de los cinco y por delante del asta, con ellos enteros, el pueblo, el tren saliendo de su peña y la isla de enfrente. */
export const ASIENTO = [14.5, 15.5, 14.5, -11, 0.8, 0.52, -0.2, 0.22, 0.33, 70, 62];
/** El primer descanso adelanta la escalera: las últimas gradas van más altas que el camino, y «Tú» las sube y cruza la losa a su nivel. */
export const PISA = (s) => { const u = Math.min(1, Math.max(0, (s - 54) / 4.8)); return u * u * (3 - 2 * u) * Math.max(0, 1.64 - 0.72 * Math.max(0, s - 58.8)); };
/** El mar de delante (del pueblo hacia quien mira): el bajo turquesa, la espuma en encaje y, las noches de luna llena, el brillo verde de lo que vive en la orilla. Visto desde la arena, el reflejo va suave: si no, parece hielo. */
export const MAR = {
  // El camino de luz bajo el sol o la luna, como en agua.js; las noches sin luna se apaga, y así manda el brillo del mar (846).
  camino: 'c += uBrillo*(smoothstep(.9965, 1., az)*.70 + smoothstep(.975, 1., az)*.08)*(.35 + .65*uNoche + .3*smoothstep(.16, .2, uNoche)*(1.-uNoche))*smoothstep(.50, .74, ch)*(1. - smoothstep(0., .3, uVivo));',
  plano: [3000, 2900, 178], // de ahí al horizonte sigue el mar abierto (lejania.js)
  propios: (u) => { BAJOS.propios(u); u.uVivo = VIVO.uVivo; }, cabeza: `${BAJOS.cabeza} uniform float uVivo; ${COLOR_VIVO}`, borde: '',
  luna: LUNA_APAGADA,
  fondo: `${BAJOS.fondo}
          float pl = smoothstep(120., 128., P.z)*step(P.z, 189.), frente = smoothstep(232., 242., cameraPosition.z);
          if (frente > 0.) { // la marejada parte el reflejo en franjas, y más mientras más cerca de quien mira
            float on = (ruido(vec2(P.x*.05 + t*.16, P.z*.62 - t*.42)) - .5)*.030 + (ruido(vec2(P.x*.16 - t*.2, P.z*1.7 - t*.7)) - .5)*.016; uv += vec2(on*mix(.7, 1.5, smoothstep(140., 215., P.z)), (ruido(vec2(P.x*.11 + 4., P.z*.9 - t*.5)) - .5)*.02);
            vec3 su = texture2D(tDiffuse, clamp(uv, .002, .998)).rgb; su = mix(su, su*uAgua*2.6, .42*(1. - uNoche)); vec3 re0 = su; for (int i = 1; i < 5; i++) { float k = float(i)*.021; su += texture2D(tDiffuse, clamp(uv + vec2(k, k*.35), .002, .998)).rgb + texture2D(tDiffuse, clamp(uv - vec2(k, k*.35), .002, .998)).rgb; } c = mix(agua, mix(ref, mix(re0, su/9., .55), frente), clamp(fr, 0., .62)*(1. - .5*frente)); }
          if (pl > 0.) c = mix(c, mix(mix(vec3(.36, 1.42, 1.26), vec3(1.16, .84, 1.02), max(ros, 2.4*uNoche*(1. - uNoche))), vec3(.70, .95, 1.18), uNoche*uNoche)*dot(uAguaBaja, vec3(.33))*1.15, pl*smoothstep(1.5, .1, hondo)*.8);`,
  espuma: `${BAJOS.espuma}
          if (pl > 0.) c = mix(c, uBrillo*.55 + c*.5, pl*(smoothstep(.085, .03, e)*.6 + smoothstep(.035, .0, abs(e - .2 - .05*sin(t*.5 + P.x*.4)))*.5)*step(0., hondo));
          if (uPlata > .01) { float vivo = ruido(P.xz*.9 + vec2(t*.12, -t*.09)); c += vec3(.05, .34, .36)*uPlata*(smoothstep(1.5, .05, e)*step(-.05, hondo)*(.30 + .5*vivo) + .30*smoothstep(.66, .86, vivo)*smoothstep(2.6, .4, hondo)); }
          ${MAR_VIVO}`,
};
/** El arrecife pesa: del espejo del agua se quita lo que apenas se nota en él. */
export const AHORRA = true, CEDE_EL_PASO = true;
/** El gato: en el techo de palma de la panadería y en el de la casa rosada; junto a las salinas, en el andén de la concha y en la entrada de la casa caracola. */
export const GATO = {
  tejado: { en: [-31.75, 5.24, 92, 0.05], baja: [[-30.35, 2.9, 89.6], [-30.35, 0.42, 87.6]], via: [] },
  rosada: { en: [-22.2, 5.06, 68.6, 0.1], baja: [[-22.2, 4.86, 66.1], [-22.2, 1.18, 64.6]], via: [] },
  milpa: { en: [14.9, 0.74, 102.35, 0.2], via: [[17, 105.4], [19.6, 109.4], [22.4, 111.3], [25.6, 110.9]] },
  barca: { en: [-0.86, 0.02, 0, 0.25], baja: [[30, 0.27, 98], [27.6, 0.31, 101.9]], via: [[26.3, 103], [21.6, 106], [19.6, 109.4], [22.4, 111.3], [25.6, 110.9]], v: 3.2 },
  estacion: { en: [65.04, 2.7, 28.53, -0.3], baja: [[64.27, 1.66, 30.58]], via: [] },
  cabana: { en: [-9.9, 7.24, 50.3, 0.15], via: [[-8.6, 52.4], [-5, 51.6], [-1.6, 49.4], [0.8, 45], [2, 39]] },
};
export const HUERTO = { x: 3.4, z: 80.5, ry: 0.04, an: 6, al: 4.8, claro: 2.6 }, MIRADOR_HUERTO = { p: [13.5, 9.6, 102], o: [3.3, 2.5, 81], fov: 27 };
export const CABANA = false, OTRA_DETRAS = false, COPOS = false;
/** (868) Aquí no hay pinos ni robles, y en la copa del árbol grande se enreda la piscucha hasta `frente`. */
export const DE_CUENTO = false, EN_LA_COPA = { pericos: [7.12, 6.66, 5.42], frente: 94.2 };
/** El almendro de playa: más bajo y más ancho que el árbol de la plaza. Va detrás de la librería, a doce metros del camino («Tú» mide 7.6 m) y fuera del solar de la biblioteca: en el hueco de la curva, su tronco
 * quedaba en medio de la cadena de la obra y las ramas les atravesaban los gorros (856). `libre` sigue despejando el solar. */
export const ALMENDRO = { en: [-19.3, 82.2], pericos: [[-18.9, 7.98, 80], [-20.1, 7.27, 79.2], [-18, 7.6, 78.4]], libre: [[-12.4, 88.2, 3.4]] };

/** El suelo: arena con dunas y riscos; en ella, la piel en sombra bajo el borde, la junta entre las placas y, desde los 31 metros, la roca del arrecife en franjas. */
export const SUELO = {
  nieve: 99, roca: '0.', senda: '', dureza: '0.',
  cabeza: 'float elipse(vec2 p, vec2 c, vec2 r){ return length((p - c)/r); } float da2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453); }\nuniform vec3 uLuz, uLuzDe; uniform float uGala;\nvec3 escamaDe(vec2 p){ vec2 i = floor(p), f = fract(p), id = vec2(0.); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), n = i + g, o = .5 + (vec2(da2(n), da2(n + 31.7)) - .5)*.62; float d = length(g + o - f); if (d < a) { b = a; a = d; id = n; } else if (d < b) b = d; } return vec3(a, b - a, da2(id + 5.3)); }\n',
  claro: '.7*pis',
  encima: '',
  // El banco donde descansa la cabeza se pinta como roca, pero es arena: sin esto le salían las grietas de la roca viva (869).
  capa: 'if (roca > .5 && al < .5) capaS = CAPA_ARENA;',
  brillo: '',
};
{
  const ELLA = 'elipse(P.xz, vec2(3., -8.), vec2(43., P.z < -8. ? 44. : 36.))';
  // La senda de tierra se pinta antes de decidir qué tan clara es (`claro` la usa): por eso todo el suelo va en `senda`.
  SUELO.senda = `
      vec3 fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn; float suave = inc; inc = 1. - fn.y; // suave: lo empinado, parejo de un triángulo a otro; con inc, la hierba y la arena cambiaban por triángulo entero (842)
      float al = step(${ELLA}, 1.), cu = al*smoothstep(.0, .6, P.y - (P.z < -12. ? .4 : 8.4)), an = ruido(vec2(P.x*.5 + P.z*.32, P.y*.62 - P.z*.3)), bn = ruido(vec2(P.x*1.7 + P.z*.9, P.y*1.9 - P.z*.8)), cn = ruido(P.xz*.21 + P.y*.12), ar = al*smoothstep(14.7, 15.5, P.y + an*.5);
      roca = max(al*smoothstep(.0, .8, P.y - (P.z < -12. ? .4 : 8.4)), smoothstep(1.06, .9, elipse(P.xz, vec2(4., 34.), vec2(56., 26.)) + (hn - .5)*.2)); nieve = 0.;
      piedra = mix(vec3(.80,.63,.40), vec3(.93,.79,.55), smoothstep(.3, .75, an*.6 + bn*.4));
      piedra = mix(piedra, mix(vec3(.050,.085,.085), vec3(.095,.135,.120), bn), cu); piedra = mix(piedra, mix(vec3(.046,.030,.018), vec3(.098,.064,.033), bn), al*smoothstep(14.6, 15.6, P.y)); if (P.y > 15. && al > .5) { float gi = atan(P.z + 8., P.x - 3.)*21., ra = ruido(vec2(gi, P.y*.16 + 3.))*.6 + ruido(vec2(gi*2.7 + 9., P.y*.22))*.4; piedra = mix(piedra, vec3(.20,.085,.022)*(.8 + .5*bn), smoothstep(.50, .62, ra)*.65); piedra *= .82 + .30*smoothstep(.0, .35, fract(P.y*.62 + an*.5)); } // (839) entre escudo y escudo, el carey de abajo: castaño y mate
      // El banco de arena donde descansa la cabeza: la misma arena, apenas más tostada donde guarda humedad. Ni manchas ni hierba.
      { float ban = 1. - al; vec3 lim = mix(vec3(.90,.745,.485), vec3(.80,.635,.40), smoothstep(.35, .75, cn*.7 + an*.3)*.8); piedra = mix(piedra, lim, ban); }
      // Debajo del borde no hay carey sino su panza, en sombra.
      piedra = mix(piedra, mix(vec3(.52,.42,.30), vec3(.66,.54,.38), bn), cu*smoothstep(14.4, 13.4, P.y));
      { vec3 co = mix(vec3(.70,.24,.27), vec3(.86,.42,.30), smoothstep(.35, .65, cn + (bn - .5)*.2)); co = mix(co, vec3(.52,.28,.60), smoothstep(.45, .74, fbm(P.xz*.13 + 21. + vec2(P.y*.085, -P.y*.05))*.8 + ruido(vec2(P.x*.42 + P.y*.2, P.z*.42 - P.y*.31) + 5.)*.28 - .02)); co = mix(co, vec3(.95,.70,.52), smoothstep(.56, .78, bn*.55 + an*.45)*.2); float ba = (P.y - 31.6)/3.9 + (ruido(P.xz*.10 + 60.) - .5)*.30 + (bn - .5)*.07, es = fract(ba), pi = floor(ba); co *= mix(.72, 1.06, smoothstep(.0, .5, es));
        // Las capas claras: cada una de su grueso, más ancha en un lado que en otro, y cortada donde el coral nuevo le creció encima.
        float gr = mix(.03, .17, ruido(P.xz*.075 + pi*5.7)), hayB = smoothstep(.36, .54, ruido(P.xz*.12 + pi*9.1 + 7.)*.75 + bn*.25); co = mix(co, mix(vec3(.97,.80,.66), vec3(.93,.70,.62), an), smoothstep(.93 - gr - .07, .93 - gr, es)*smoothstep(1., .93, es)*.72*hayB); piedra = mix(piedra, co*(.86 + .22*an), ar); }
      prado = mix(vec3(.50,.50,.24), vec3(.66,.61,.33), smoothstep(.25, .75, ruido(P.xz*2.2)));
      if (uSeca > .004) { prado = mix(prado, vec3(.80, .66, .36)*(.86 + .2*ruido(P.xz*2.2)), uSeca*.9); piedra = mix(piedra, mix(piedra, vec3(dot(piedra, vec3(.3, .55, .15)))*vec3(1.30, 1.08, .92), .34)*1.06, uSeca*ar); }
      c = mix(prado, piedra, roca);
      are = max(max(vZona.x, smoothstep(86., 97., P.z + (hn - .5)*16.)*smoothstep(3.4, 1.6, P.y))*(1. - roca), 1. - roca); are *= 1. - .42*smoothstep(.35, .95, vZona.z)*smoothstep(.34, .66, ruido(P.xz*1.35 + 17.) + (vZona.z - .5)*.22 + (hf - .5)*.12);
      // Las dunas: un lomo claro, su cresta y el lado de sotavento, más tostado; encima, las rayitas que deja el viento.
      float du = P.z*.115 + ruido(P.xz*vec2(.055, .07) + 11.)*2.6 + P.x*.035, df = fract(du), lomo = smoothstep(0., .72, df)*(1. - smoothstep(.86, 1., df)), sota = smoothstep(.74, .90, df)*(1. - smoothstep(.93, 1., df)), fuera = smoothstep(.2, 1.4, P.y)*(1. - smoothstep(92., 98., P.z)*.75);
      float rf = P.z*5.2 + P.x*1.1 + ruido(P.xz*.45)*7., cerca = smoothstep(150., 85., distance(P, cameraPosition)), ray = (sin(rf) + .45*sin(rf*2. + 1.1))*smoothstep(.36, .66, ruido(P.xz*.13 + 4.))*cerca, mareaz = P.z - (${MAREA}), mojo = smoothstep(-.5, 1.1, mareaz + (hf - .5)*.8)*smoothstep(108., 114., P.z)*smoothstep(-86., -76., P.x);
      arena = mix(vec3(.80,.62,.36), vec3(.91,.75,.49), smoothstep(-.3, .7, P.y + hf*.3)); arena = mix(arena, vec3(.93,.80,.57), lomo*.75*fuera); arena = mix(arena, vec3(.76,.55,.36), sota*.62*fuera); arena *= 1. + .062*ray*(1. - mojo);
      // Lo que mojó la marea de anoche: arena más oscura y lisa, con las rayitas de espuma que fue dejando al bajar.
      arena = mix(arena, arena*vec3(.80, .77, .74), mojo*.62*smoothstep(26., 6., mareaz)); { float es = abs(fract(mareaz*.30 + ruido(P.xz*.21 + 9.)*1.1 - .25) - .5); arena = mix(arena, vec3(.97,.90,.76), mojo*smoothstep(.055, .012, es)*smoothstep(.40, .62, ruido(P.xz*.34 + 2.))*cerca*.55); }
      arena = mix(arena, vec3(.68,.49,.31), .85*smoothstep(.12, -.22, P.y + (hf - .5)*.16)*smoothstep(121., 127., P.z)); arena = mix(arena, vec3(.83,.63,.42), smoothstep(.18, .62, suave)*.55);
      c = mix(c, arena, smoothstep(.42, .62, are + (hf - .5)*.25));
      // (838) El invierno: con las lluvias la arena reverdece. Un tapiz de verdolaga y bejuco sube por el lomo de las dunas, hoja por hoja, con su sombra en la orilla y alguna flor; en el verano se seca y queda la arena.
      float tapiz = 0.;
      if (uSeca < .98 && P.y > .3) {
        float ma = ruido(P.xz*vec2(.082, .105) + 31.)*.60 + ruido(P.xz*.27 + 12.)*.27 + bn*.13 + lomo*.075 - sota*.05 + vZona.z*.16, me = smoothstep(.3, 1.6, P.y)*smoothstep(123., 112., P.z)*smoothstep(.55, .12, sen)*smoothstep(.60, .34, suave + (bn - .5)*.26 + (cn - .5)*.16)*(1. - uSeca)*smoothstep(.42, .06, vZona.y + (bn - .5)*.5 + (cn - .5)*.4)*smoothstep(1.02, 1.20, ${ELLA} + (bn - .5)*.12);
        vec2 tu = vec2(ruido(P.xz*.75 + 50.), ruido(P.xz*.75 + 80.))*1.7 + vec2(hf, hn)*.6, q1 = P.xz*1.5 + tu, q2 = P.zx*2.6 + 7.3 - tu*1.4, i1 = floor(q1), i2 = floor(q2); float r1 = da2(i1), r2 = da2(i2), h1 = length(fract(q1) - .5 - (vec2(r1, da2(i1 + 3.)) - .5)*.35), h2 = length(fract(q2) - .5 - (vec2(r2, da2(i2 + 5.)) - .5)*.35), lej = smoothstep(.16, .52, length(fwidth(P.xz)));
        float ho = mix(max(1. - h1*1.9, .9 - h2*1.9), .42, lej), bo = ma + smoothstep(84., 104., P.z)*smoothstep(-8., 4., P.x)*.085 + (ho - .42)*.16*me; tapiz = smoothstep(.480, .525, bo)*me;
        c *= 1. - .22*smoothstep(.455, .50, ma)*me*(1. - tapiz);
        vec3 ve = mix(vec3(.17,.31,.12), vec3(.47,.62,.22), clamp(ho*1.25 + (mix(r1, .5, lej) - .5)*.5, 0., 1.)); float gru = smoothstep(.36, .66, ruido(P.xz*.62 + 3.)*.6 + ruido(P.xz*1.5 + 8.)*.4); ve = mix(ve, vec3(.60,.63,.30), .5*smoothstep(.42, .68, cn)); ve *= mix(.70, 1.10, gru)*(.88 + .24*hf); ve = mix(ve, vec3(.86,.52,.72), step(.95, r1)*smoothstep(.17, .10, h1)*(1. - lej));
        c = mix(c, ve, tapiz*.94);
      }
      c = mix(c, mix(vec3(.10,.40,.42), arena*.55, smoothstep(-2.6, -.4, P.y)), step(P.y, -.44));
      { float ris = smoothstep(.13, .34, suave + (hf - .5)*.10 + (bn - .5)*.10)*smoothstep(1.0, 3.2, P.y)*(1. - cu)*max(max(smoothstep(26., 8., P.z), smoothstep(-13., -21., P.x)*smoothstep(37., 27., P.z)), smoothstep(-6., -13., P.x)*smoothstep(57., 52., P.z)*smoothstep(.2, 2.2, (P.x + 23.6)*.816 - (P.z - 55.)*.58)), ca = P.y*.42 + ruido(P.xz*.12)*1.6 + (bn - .5)*.35, fr = fract(ca);
        vec3 pc = mix(vec3(.72,.42,.33), vec3(.90,.66,.48), smoothstep(.0, .6, fr)); pc = mix(pc, vec3(.96,.84,.68), smoothstep(.70, .86, fr)*smoothstep(1., .94, fr)); pc = mix(pc, vec3(.62,.40,.50), .55*smoothstep(.5, .75, ruido(P.xz*.09 + floor(ca)*3.7))); c = mix(c, pc*(.88 + .2*an), ris); }
      c = mix(c, min(c*vec3(1.05, 1.06, 1.10) + .02, vec3(1.)), uSeca*smoothstep(.42, .62, are));
      moj *= 1. - .7*uSeca; c = mix(c, mix(vec3(.60,.42,.25), vec3(.70,.51,.32), hf), smoothstep(.35, .62, moj + (hf - .5)*.3));
      float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9);
      c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis);`;
  // (835) El relieve de la arena: los rizos del viento, ladeados de verdad para que la luz los agarre, el grano y, junto al agua, lo mojado, que queda liso. Se apagan de lejos, antes de que un rizo quepa en un punto de la pantalla.
  SUELO.encima = `
      float esArena = smoothstep(.42, .62, are + (hf - .5)*.25)*(1. - pis)*(1. - tapiz*.9)*step(-.44, P.y), ocre = smoothstep(1.2, 2.3, uLuz.r/max(uLuz.g, .001)), paso1 = max(length(fwidth(P.xz)), .001);
      float humedo = esArena*smoothstep(.30, -.12, P.y + (hf - .5)*.12)*smoothstep(120., 128., P.z);
      { float f = P.z*3.1 + P.x*.75 + ruido(P.xz*.42 + 3.)*5.5 + ruido(P.xz*1.7)*.8, ve = smoothstep(1.5, .45, paso1*3.4)*(1. - humedo)*smoothstep(.34, .62, ruido(P.xz*.12 + 21.) + .12), cu = cos(f) + .5*cos(f*2. + .9);
        float f3 = P.z*8.6 + P.x*2.6 + ruido(P.xz*.9 + 8.)*5., v3 = smoothstep(1.5, .5, paso1*9.)*(1. - humedo)*smoothstep(.40, .66, ruido(P.xz*.19 + 40.) + .06);
        nm = normalize(nm - vec3(.24, 0., .97)*(cu*.26*ve*mix(1., .55, mojo) + cos(f3)*.17*v3)*esArena); c *= 1. + .05*sin(f)*ve*esArena;
        vec2 gq = P.xz*17., gi = floor(gq); float g = da2(gi), gv = smoothstep(.09, .03, paso1)*esArena*smoothstep(.46, .26, length(fract(gq) - .5 + (vec2(g, da2(gi + 7.)) - .5)*.34)); c *= 1. + gv*(g - .5)*.13*(1. - humedo*.6); c = mix(c, mix(vec3(.98,.90,.76), vec3(.52,.36,.25), step(.985, g)), gv*step(.965, g)*.55); }
      c = mix(c, c*vec3(.70,.66,.64), humedo*.62);
      // (869) El material de cada punto: arena mojada o seca, tierra pisada, el arrecife con sus copitas y el carey. El arrecife y el carey se miran de lejos: llevan además el mismo dibujo, en grande.
      { vec3 gG, gH; float capa = humedo + mojo*esArena*.6 > .5 ? CAPA_MOJADA : esArena > .4 ? CAPA_SECA : max(cu, ar) < .5 ? (pis > .5 ? CAPA_TIERRA : CAPA_SECA) : CAPA_ESTRELLA, monte = max(ar, cu)*(1. - esArena);
        vec2 tG = grano(P, nm, capa, 0., gG), mG = manchas(P); c *= 1. + uTrama.x*(tG.x*mix(1., 1.3, esArena) + mG.x*mix(.34, .12, esArena)); c *= 1. + uTrama.x*mG.y*vec3(.12, .02, -.14)*(1. - .6*esArena);
        if (monte > .01) { vec2 tH = grano(P*.23 + 5., nm, ar > .5 ? CAPA_ESTRELLA : CAPA_ESCAMA, 0., gH); c *= 1. + uTrama.x*tH.x*.9*monte; gG = gG*(1. - .4*monte) + gH*1.2*monte; }
        nm = normalize(nm - gG*uTrama.y*2.2); }`;
  // Al atardecer el sol llega bajo: donde da, la arena queda dorada; donde no, morada; y lo mojado refleja el cielo.
  SUELO.brillo = `
      if (esArena > .01) {
        vec3 da = reflectedLight.directDiffuse, ind = reflectedLight.indirectDiffuse; float baja = ocre*esArena;
        outgoingLight = mix(outgoingLight, da*vec3(1.16, 1.86, 1.62) + ind*vec3(.62, .66, .96), baja*.9);
        vec3 V = normalize(cameraPosition - vMundo), Nn = normalize(vec3(nm.x*.5, 1., nm.z*.5)); float fr = .10 + .75*pow(1. - max(dot(V, Nn), 0.), 2.6);
        vec3 H = normalize(V + normalize(uLuzDe)); outgoingLight = mix(outgoingLight, mix(uNiebla, uNieblaSol, .35 + .4*ocre), humedo*fr*.8) + uLuz*pow(max(dot(H, Nn), 0.), 42.)*humedo*.5;
      }
      // (837) Una meta cruzada: el arrecife se enciende por dentro, franja por franja, de abajo hacia arriba.
      if (uGala > .001) { float fy = P.y - 31.6, fb = fract(fy/3.9), fh = fy/27., va = uGala*1.05, en = ar*smoothstep(-.6, .4, fy)*smoothstep(fh, fh + .03, va)*(1. - pis), ff = exp(-pow((fh - va + .03)*16., 2.))*step(uGala, .995), lu = dot(diffuseColor.rgb, vec3(.33));
        vec3 fo = vec3(1., .47, .035)*(.55 + 1.5*lu)*mix(.62, 1.15, smoothstep(.0, .8, fb)) + vec3(1., .90, .62)*smoothstep(.74, .86, fb)*smoothstep(1., .93, fb)*.45;
        // (850) Y a trasluz, como las placas pero más suave: a lo largo de cada grada la luz se junta y se aclara, y le nacen manchas tostadas que se estiran hacia arriba.
        float gi = floor(fy/3.9), ve; vec2 qg = vec2(P.x*.62 - P.z*.46 + gi*5.3, fb*1.35 + gi*3.1); qg.x += .55*ruido(qg*1.7 + 2.); ve = ruido(qg)*.62 + ruido(qg*vec2(2.9, 1.7) + 4.)*.38;
        fo *= mix(.70, 1.14, ruido(vec2(qg.x*.38, gi*2.7))); fo = mix(fo, vec3(.43, .092, .004)*(.55 + 1.1*lu), smoothstep(.40, .60, ve)*smoothstep(-.05, .16, fb)*smoothstep(.96, .66, fb)*.80);
        outgoingLight = mix(outgoingLight, fo + vec3(1., .82, .45)*ff*.5, en*mix(.62, .90, uNoche)); }
`;
}
/** El farol del arranque del sendero: en la arena, para que no le quede delante a quien vende cocos. Dónde va y a qué altura. */
export const FAROL_SENDA = [-17.5, 105.9, 0.66];
/** (844) A dónde mira la portada del teléfono, en [x, z]: más a la izquierda que en los otros mapas, para que la cumbre quede al medio y ella entera, con su terraza y su aleta. */
export const MIRA_DE_PIE = [-11.8, 40.6];
/** Y dónde se paran ahí las visitas del prado, en [x, z]: se corre con la mirada, que en su sitio de siempre quedaban fuera de la pantalla. (851) Medido con sus recorridos: aquí no pisan nada y es donde más se los ve por encima del letrero. */
export const CLARO_DE_PIE = [-36.3, 115];
/** (851) Lo que ahí no se puede pisar, la tortuga de arena y el nido señalado, en [x, z, radio]; dónde van los pilotes (desde el claro) y la mata de la derecha, para que queden en la arena y no en el piso de la plaza; por dónde bajan la venada y su cría; y las semillas de sus paseos, que salieron de probar cientos (tests/animales_sueltos.mjs). */
export const PRADO_DE_PIE = { estorba: [[-33.7, 118.9, 1.4], [-43.2, 117.5, 1.1]], palo: [3.7, -1.1], mata: [-27.6, 114.2, 1.15, 3.8], bajada: [[24.2, -5.8], [16.6, -4.8], [11.2, -3.9], [5.6, -1.2], [4, 0.2], [2.2, 1.3], [0.2, 1.7], [-2, 1.9]], semillas: [43, 171, 141], azar: 3 };
