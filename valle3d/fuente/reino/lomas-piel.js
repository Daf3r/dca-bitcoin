// (874) El horizonte del reino: atrás, una sierra nevada; en medio, colinas redondas con sus campos de trigo, de lavanda y de pasto, cada uno con su seto; y en la orilla, un bosque de abetos.
// Las colinas de los castillos conservan su cresta, porque ellos se apoyan ahí (confines.js). Cómo se arma, en ../lomas.js.
import { lado } from './lomas.js';
import { cuchilla } from './lomas-forma.js';
import { fbm, mezcla, paso } from './util.js';

export const ARBOLES = { cuantos: 2300, alto: 1.3, espejo: false, copa: [0.16, 0.03], pinos: ['#245a52', '#1f5049', '#2f6a55', '#1a4644'], copas: ['#5f9a4c', '#4a8a50', '#7aa84c', '#3f7d4c'] };
export const MONTE = 'vec3(.008,.050,.056), vec3(.130,.310,.120)';
/** Los campos: franjas que siguen la loma, partidas en parcelas, con su seto alrededor y sus surcos. */
export const TIERRA = /* glsl */ `
      vec2 wt = w + (vec2(ruido(w*.045 + 2.), ruido(w*.05 + 31.)) - .5)*vec2(26., 17.); float g2 = ruido(wt*.20 + 9.), fino = ruido(wt*vec2(.42, .27));
      vec2 pa = wt*vec2(.021, .070) + cerca*7.; pa.x += azar1(vec2(floor(pa.y), 3.))*9.; vec2 id = floor(pa), en = fract(pa), qa = azar2(id + 5.), or = min(en, 1. - en)/vec2(.021, .070);
      vec3 prado = mix(vec3(.150,.330,.105), vec3(.320,.500,.150), clamp(.2 + .8*ruido(wt*vec2(.030, .055) + 17.) + (g2 - .5)*.5, 0., 1.));
      // Uno de cada tres está sembrado: trigo, lavanda o tierra recién arada.
      vec3 campo = qa.x < .16 ? vec3(.640,.480,.150) : qa.x < .28 ? vec3(.330,.250,.560) : qa.x < .36 ? vec3(.330,.215,.130) : prado*(.82 + .42*qa.y);
      float hay = smoothstep(.34, .52, ruido(id*.37 + 4.) + (e - .5)*.5), surco = sin((qa.y > .5 ? wt.y*1.25 + wt.x*.12 : wt.x*.62 + wt.y*.5)*3.1)*.5 + .5;
      potrero = mix(prado, campo*(1. - .22*surco*claro*step(qa.x, .36)), hay);
      if (uSeca > .004) potrero = secado(potrero, clamp(g2, 0., 1.), qa.x < .28 && hay > .5 ? .2 : .55);
      float seto = hay*smoothstep(2.1, 1.0, min(or.x, or.y) + (fino - .5)*1.1); potrero = mix(potrero, vec3(.045,.140,.070)*(.7 + .8*fino), seto*.9);
      potrero *= (.90 + .16*fino*claro)*(1. - .52*som);`;
/** La sierra de atrás: peña azul, nieve en lo que mira al cielo y monte al pie. */
export const REMATE = /* glsl */ `c *= mix(.70, 1.08, smoothstep(.10, .62, e))*(1. - .20*hondo);
    if (cerca < .25) {
      // La nieve se queda en las canales y arriba; las costillas de peña asoman entre una y otra, más mientras más abajo.
      // La nieve se queda en las canales y arriba; las costillas de peña asoman entre una y otra, más mientras más abajo.
      float gr = ruido(w*vec2(.34, .17)), f1 = ruido(w*vec2(1.05, .46) + 7.), n1 = ruido(w*vec2(.045, .030) + 11.), n2 = ruido(w*vec2(.115, .060) + 5.), k0 = lomo(vec2(q*4.6 + 2. + n2*1.5 + f1*.22, u*3.1)), k1 = lomo(vec2(q*4.6 + 2. + n2*1.5 + f1*.22 + .22*lz, u*3.1)), v0 = lomo(vec2(q*11. + n2*2.4 + f1*.5, u*5.)), v1 = lomo(vec2(q*11. + n2*2.4 + f1*.5 + .24*lz, u*5.));
      float talla = clamp(cara + (k0 - k1)*.62 + (v0 - v1)*.34*claro, 0., 1.), pela = k0*.62 + v0*.30 + (gr - .5)*.24 + (f1 - .5)*.20*claro + (n1 - .5)*.34 + (1. - u)*1.10 - .14 - .26*smoothstep(.80, 1., u);
      vec3 penia = mix(vec3(.040,.062,.130), vec3(.300,.315,.390), clamp(talla*1.05 + (gr - .5)*.35 - .06, 0., 1.)), nieve = mix(vec3(.300,.440,.760), vec3(.900,.915,.950), smoothstep(.26, .70, talla));
      c = mix(c, mix(nieve, penia, smoothstep(.44, .52, pela)), smoothstep(.30, .42, u + (n1 - .5)*.30));
    }
    diffuseColor.rgb = mix(c, mix(vec3(.080,.150,.290), vec3(.270,.360,.440), cara*.6 + e*.4), .17*(1. - cerca)*smoothstep(.9, .3, u)*(1. - .35*uSeca));`;
/** En `asoman`, además de los de la cresta, los que tapan el pie de los castillos. */
export function sierras() {
  const b = (base, amp, k, s) => (px) => base - (fbm(px * k + s, s, 3) - 0.5) * amp;
  const media = b(372, 46, 0.006, 3), baja = b(399, 40, 0.0075, 11);
  // Los picos: agudos, desparejos y con dientes. Detrás del saldo de la tele se quedan bajos.
  const PICOS = [[-640, 82, 210, 150], [-380, 58, 170, 240], [-120, 70, 190, 120], [60, 50, 120, 170], [262, 34, 130, 90], [430, 40, 90, 140], [560, 30, 110, 90], [716, 78, 110, 128], [828, 50, 90, 120], [1010, 60, 190, 150], [1600, 60, 170, 160], [1748, 40, 90, 110], [1860, 66, 120, 90], [2010, 84, 130, 210], [2260, 70, 200, 160], [2560, 90, 190, 220]];
  const alta = (px) => { let h = 0; for (const [x, a, i, d] of PICOS) h = Math.max(h, a * Math.max(0, 1 - Math.abs(px - x) / (px < x ? i : d)) ** 1.12); return 366 - h - cuchilla(px * 0.0147 + 1, 5) * 13 - cuchilla(px * 0.041, 2) * 9 - cuchilla(px * 0.097, 4) * 4; };
  return { asoman: [[baja, 830, 150], [(px) => baja(px) + 1, 826, 44, 286, 414, 0], [(px) => baja(px) + 1, 826, 14, 78, 126, 0], [(px) => baja(px) + 1, 826, 26, 1680, 1748, 0]], hileras: [
    { cresta: lado, d: 690, fondo: 62, salto: 14, filas: 6, abre: 0.012, alza: 0.12, s: 9.2, plano: 1 },
    { cresta: baja, d: 830, fondo: 116, salto: 12, filas: 9, abre: 0.0085, alza: 0.24, s: 7.7, plano: 1 },
    { cresta: media, d: 1000, fondo: 140, salto: 12, filas: 9, abre: 0.0075, alza: 0.28, s: 4.1, plano: 0.5 },
    { cresta: alta, d: 1250, fondo: 270, salto: 7, filas: 18, abre: 0.021, alza: 0.7, s: 1.3, plano: 0 },
  ] };
}
