// (835) Cómo son los ojos de la tortuga: su sitio, su tamaño, cuánto se abren y de qué color. La forma de la cuenca y los párpados, en parpados.js; el parpadeo y el sueño, en respira.js.
/** Los ojos del mar. `x, y, z, ry, rx, r`: dónde va el globo, hacia dónde mira y cuánto mide, en metros de la cara. `abre`: medio ancho, cuánto sube y cuánto baja la abertura, en radianes; `punta`: 1, redonda; más, almendrada; `cae`: lo que baja la
 * esquina de afuera; `cierra`: por dónde queda la raya al dormir. `canto`: el grueso del párpado; `funde`: lo que tarda en volverse cara; `pliegues`: los que siguen la raya. `centro`: dónde queda la pupila cuando mira al pueblo. */
export const OJO = { x: 4.05, y: 2.3, z: 3.36, ry: 0.48, rx: -0.12, r: 2.2, abre: [0.9, 0.78, 0.76], punta: 1.03, cae: -0.08, cierra: 0.44, canto: 0.14, funde: 1.4, pliegues: 3, centro: [-0.26, 0], linea: '#26316a' };

/** Un iris grande de agua honda que se enciende abajo, con la pupila suave y un reflejo de playa. De noche lleva su propia luz, poquita, para que el verde se siga leyendo. */
const PINTA = `float an = atan(q.y, q.x), he = ruido(vec2(an*6., rr*2.)), k = clamp(rr/.86, 0., 1.), ba = smoothstep(.40, -.72, q.y);
    vec3 iris = mix(vec3(.010,.050,.095), vec3(.034,.365,.370), ba); iris = mix(iris, vec3(.24,.80,.64), smoothstep(.42, .92, k)*ba*(.55 + .45*he)); iris += vec3(.07,.30,.27)*smoothstep(.55, .78, k)*smoothstep(.97, .84, k)*(.45 + .55*ba); iris *= mix(1., .10, smoothstep(.88, 1., k)); propia = smoothstep(.40, .70, rr)*smoothstep(.86, .80, rr);
    iris = mix(iris, vec3(.008,.012,.030), smoothstep(.60, .34, rr)); col = mix(iris, vec3(.86,.83,.75), smoothstep(.86 - aa, .86 + aa, rr));
    luz = smoothstep(.150 + aa, .150 - aa, length((e - vec2(-.20, .27))*vec2(1., .9))) + .40*smoothstep(.065 + aa, .065 - aa, length(e - vec2(.22, -.20)));`;
/** El globo, en su sombreador: `vPiel.xy`, por dónde va el punto, en radianes desde la pupila cuando mira al pueblo; `vPiel.z`, 3 el de la derecha y 4 el de la izquierda. La mirada cambia cada nueve segundos, despacio, y casi siempre vuelve al pueblo. */
export const PINTA_OJO = `if (vPiel.z > 2.5) {
      float tm = uReloj/9., i0 = floor(tm), mo = smoothstep(.0, .055, fract(tm)); vec2 A = azar2(vec2(i0, 4.)) - .5, B = azar2(vec2(i0 - 1., 4.)) - .5; A *= step(.42, azar1(vec2(i0, 9.))); B *= step(.42, azar1(vec2(i0 - 1., 9.)));
      vec2 mira = mix(B, A, mo)*vec2(.42, .20), e = vPiel.xy, q = e - mira; float rr = length(q), aa = max(fwidth(rr), .004), luz = 0.; vec3 col;
      ${PINTA}
      diffuseColor.rgb = col*vColor.rgb; brilla = clamp(luz, 0., 1.)*smoothstep(.25, .8, vColor.g);
    }`;
