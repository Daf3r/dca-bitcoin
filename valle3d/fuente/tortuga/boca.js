// (843) La boca de las dos tortugas, que se abre: la quijada baja desde la raya de su sonrisa y adentro se ven el paladar, la lengua y la garganta. No hay piezas nuevas: la piel se estira entre un labio y el otro, y ahí se pinta.
const G = (v) => { const n = +v.toFixed(5); return Number.isInteger(n) ? `${n}.` : `${n}`; };
/** La raya de la sonrisa, en metros de la cara: `W`, su medio ancho; `y`, a qué alto va; `pico` y `an`, el piquito del medio; `sube` y `e`, cuánto suben las comisuras. `abre`, cuánto baja la quijada, abierta del todo; `labio`, lo que sube y lo que baja de la raya el labio de arriba. */
export const BOCAS = { mama: { W: 5.15, y: -2.95, pico: 0.2, an: 0.09, sube: 2, e: 1.9, abre: 2.35, labio: [0.17, 0.13] }, cria: { W: 3.9, y: -3.35, pico: 0.18, an: 0.1, sube: 1.6, e: 2.1, abre: 2.0, labio: [0.19, 0.14] } };
export const raya = ({ y, pico, an, sube, e }, k) => y + pico * Math.exp(-((k / an) ** 2)) + sube * Math.abs(k) ** e;
/** `B`, cuál; `abierta`, cómo se llama en el sombreador lo abierta que está, de 0 a 1; `aCara`, la matriz que lleva del cuerpo a las medidas de la cara. */
export function boca(B, abierta, aCara) {
  const comun = `float rayaBoca(float x){ float k = x/${G(B.W)}; return ${G(B.y)} + ${G(B.pico)}*exp(-k*k*${G(1 / B.an ** 2)}) + ${G(B.sube)}*pow(abs(k), ${G(B.e)}); }
float abreBoca(float x){ float k = min(abs(x)/${G(B.W * 0.97)}, 1.); return ${G(B.abre)}*(1. - k*k*(.45 + .55*k)); }`;
  return {
    cabezaV: `varying vec3 vCara; const mat4 A_CARA = mat4(${aCara.map(G).join(',')}), DE_CARA = inverse(A_CARA);\n${comun}`, cabeza: `varying vec3 vCara;\n${comun}`,
    /** Lo de abajo de la raya baja y se va un poco para atrás. Los labios saben de qué lado están (`cierra`: 1, el de arriba; 2, el de abajo). La orilla del párpado llega hasta la comisura, y ahí ya es mejilla: también se abre. `si`, qué puntos son de la cabeza. */
    baja: (si) => `vCara = vec3(0., 99., -9.);
    if (${si}) {
      vec3 L = (A_CARA*vec4(transformed, 1.)).xyz; float d = L.y - rayaBoca(L.x), que = abs(cierra) > 5. ? smoothstep(.10, -.22, d)*smoothstep(10.06, 10., abs(cierra)) : cierra > 1.5 ? 1. : cierra > .5 ? 0. : smoothstep(.10, -.22, d), q = que*abreBoca(L.x)*${abierta}*smoothstep(.6, 4.2, L.z);
      vCara = L - vec3(0., q, 0.); if (q > .0001) transformed += mat3(DE_CARA)*vec3(0., -q, -.30*q);
    }`,
    /** Lo de adentro. Cambia `base`, y apaga ahí la escama y su relieve. */
    pinta: `if (${abierta} > .004 && vCara.z > 1. && abs(vCara.x) < ${G(B.W)}) {
      float ab = abreBoca(vCara.x)*${abierta}, d = rayaBoca(vCara.x) - vCara.y, en = d/max(ab, .001), af = fwidth(d) + .012, fi = pow(max(0., 1. - pow(abs(vCara.x)/${G(B.W)}, 2.4)), .8), den = smoothstep(${G(B.labio[1])}*fi - af, ${G(B.labio[1])}*fi, d)*smoothstep(ab + .16*fi, ab + .16*fi - af, d)*smoothstep(.0, .05, ab);
      // Todo adelgaza con fi: la comisura termina en punta. El labio de arriba se queda en su sitio, y su orilla sale pareja aunque la piel, al estirarse, le pase por delante.
      float lab = smoothstep(-${G(B.labio[0])}*fi - af, -${G(B.labio[0])}*fi, d)*smoothstep(${G(B.labio[1])}*fi + af, ${G(B.labio[1])}*fi, d)*smoothstep(.0, .05, ${abierta}); base = mix(base, vec3(.040,.024,.062), lab); cuesta *= 1. - lab; relieve *= 1. - lab;
      if (den > .001) {
        vec2 p = vec2(vCara.x/${G(B.W)}, (${G(B.y)} - ${abierta}*${G(B.abre)} - vCara.y)/${G(B.abre)}); float an = length(p*vec2(2.0, 1.85) + vec2(0., .22)), le = smoothstep(1.02, .95, an);
        vec3 hondo = mix(vec3(.050,.010,.024), vec3(.30,.060,.085), smoothstep(.25, .95, en)*.5 + .35*smoothstep(.45, .9, abs(p.x))), len = mix(vec3(.80,.24,.27), vec3(.97,.46,.45), smoothstep(.95, .2, an))*(1. - .24*smoothstep(.022, .004, abs(p.x))*smoothstep(1., .5, an));
        vec3 bo = mix(hondo, len, le)*mix(.42, 1., smoothstep(.05, .75, en)); base = mix(base, bo, den); relieve *= 1. - den; cuesta *= 1. - den; brilla = mix(brilla, .12*le*smoothstep(.15, .05, length(p*vec2(1.3, 1.9) + vec2(.26, .22))), den);
      }
    }`,
  };
}
