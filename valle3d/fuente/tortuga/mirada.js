// (835) Cómo son los ojos de la tortuga: su sitio, su tamaño, cuánto se abren y de qué color. La forma de la cuenca y los párpados, en parpados.js; el parpadeo y el sueño, en respira.js.
/** Tres maneras, para escoger. `x, y, z, ry, rx, r`: dónde va el globo, hacia dónde mira y cuánto mide, en metros de la cara. `abre`: medio ancho, cuánto sube y cuánto baja la abertura, en radianes; `punta`: 1, redonda;
 * más, almendrada; `cae`: lo que baja la esquina de afuera; `cierra`: por dónde queda la raya al dormir. `canto`: el grueso del párpado; `funde`: lo que tarda en volverse cara; `pliegues`: arruguitas. `centro`: dónde queda la pupila cuando mira al pueblo. */
export const OJOS_DE = {
  a: { x: 3.95, y: 2.2, z: 4.35, ry: 0.36, rx: -0.06, r: 2.5, abre: [0.84, 0.86, 0.7], punta: 1, cae: -0.18, cierra: 0.4, canto: 0.1, funde: 1.25, pliegues: 0, centro: [-0.3, 0.02], linea: '#232a55' },
  b: { x: 4.35, y: 2.15, z: 3.9, ry: 0.6, rx: -0.04, r: 2.45, abre: [0.92, 0.66, 0.66], punta: 1.22, cae: -0.2, cierra: 0.42, canto: 0.16, funde: 1.5, pliegues: 3, centro: [-0.4, -0.04], linea: '#2b3a72' },
  c: { x: 4.05, y: 2.15, z: 4.2, ry: 0.42, rx: -0.05, r: 2.5, abre: [0.88, 0.74, 0.62], punta: 1.05, cae: -0.26, cierra: 0.44, canto: 0.14, funde: 1.35, pliegues: 1, centro: [-0.33, 0], linea: '#26316a' },
};
export const CUAL = 'a';
export const OJO = OJOS_DE[CUAL];

const PINTA = {
  // Como los de los hermanos: oscuro casi entero, tibio abajo, con un brillo chico.
  a: `vec3 iris = mix(vec3(.012,.010,.020), vec3(.115,.055,.030), smoothstep(.10, -.75, e.y)*smoothstep(1.05, .2, rr)); col = mix(iris, vec3(.88,.84,.76), smoothstep(.98 - aa, .98 + aa, rr));
    luz = smoothstep(.150 + aa, .150 - aa, length(e - vec2(-.20, .34))) + .45*smoothstep(.07 + aa, .07 - aa, length(e - vec2(.22, -.26)));`,
  // De tortuga: iris de miel y musgo que se aclara hacia afuera, con sus hebras, filo oscuro y la pupila redonda.
  b: `float an = atan(q.y, q.x), he = ruido(vec2(an*5.5, rr*2.2 + 3.))*.6 + ruido(vec2(an*13., rr*4.))*.4, k = clamp(rr/.84, 0., 1.);
    vec3 iris = mix(vec3(.075,.050,.018), vec3(.47,.24,.050), smoothstep(.45, .95, k)); iris = mix(iris, vec3(.74,.46,.14), smoothstep(.45, .8, he)*smoothstep(.45, .8, k)*.6); iris *= .62 + .75*smoothstep(.45, -.6, e.y); iris *= mix(1., .16, smoothstep(.84, 1., k));
    iris = mix(iris, vec3(.010,.010,.016), smoothstep(.50 + aa*1.5, .47 - aa*1.5, rr)); col = mix(iris, vec3(.83,.76,.60), smoothstep(.84 - aa, .84 + aa, rr));
    luz = smoothstep(.115 + aa, .115 - aa, length(e - vec2(-.16, .20))) + .35*smoothstep(.06 + aa, .06 - aa, length(e - vec2(.20, -.24)));`,
  // La mía: el mar adentro. Un iris grande de agua honda que se enciende abajo, con la pupila suave y un reflejo de playa.
  c: `float an = atan(q.y, q.x), he = ruido(vec2(an*6., rr*2.)), k = clamp(rr/.86, 0., 1.), ba = smoothstep(.40, -.72, q.y);
    vec3 iris = mix(vec3(.010,.050,.095), vec3(.030,.330,.340), ba); iris = mix(iris, vec3(.24,.80,.64), smoothstep(.42, .92, k)*ba*(.55 + .45*he)); iris *= mix(1., .10, smoothstep(.86, 1., k));
    iris = mix(iris, vec3(.008,.012,.030), smoothstep(.60, .34, rr)); col = mix(iris, vec3(.86,.83,.75), smoothstep(.86 - aa, .86 + aa, rr));
    luz = smoothstep(.150 + aa, .150 - aa, length((e - vec2(-.20, .27))*vec2(1., .9))) + .40*smoothstep(.065 + aa, .065 - aa, length(e - vec2(.22, -.20)));`,
};
/** El globo, en su sombreador: `vPiel.xy`, por dónde va el punto, en radianes desde la pupila cuando mira al pueblo; `vPiel.z`, 3 el de la derecha y 4 el de la izquierda. La mirada cambia cada nueve segundos, despacio, y casi siempre vuelve al pueblo. */
export const PINTA_OJO = `if (vPiel.z > 2.5) {
      float tm = uReloj/9., i0 = floor(tm), mo = smoothstep(.0, .055, fract(tm)); vec2 A = azar2(vec2(i0, 4.)) - .5, B = azar2(vec2(i0 - 1., 4.)) - .5; A *= step(.42, azar1(vec2(i0, 9.))); B *= step(.42, azar1(vec2(i0 - 1., 9.)));
      vec2 mira = mix(B, A, mo)*vec2(.42, .20), e = vPiel.xy, q = e - mira; float rr = length(q), aa = max(fwidth(rr), .004), luz = 0.; vec3 col;
      ${PINTA[CUAL]}
      diffuseColor.rgb = col*vColor.rgb; brilla = clamp(luz, 0., 1.)*smoothstep(.25, .8, vColor.g);
    }`;
