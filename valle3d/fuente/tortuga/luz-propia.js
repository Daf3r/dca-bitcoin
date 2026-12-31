// (844) De día, el vidrio de una ventana devuelve el cielo: más claro arriba, y dos franjas de lado a lado que se corren al pasar. Era un color parejo. Toma el lugar de ../luz-propia.js.
export const LUZ_PROPIA = {
  pareja: 'flat ', // (859) a qué hora prende lo dice el centro de la ventana: redondas y a media casilla, una mitad prendía antes que la otra
  cabeza: '',
  color: `
        #ifdef USE_COLOR
          if (claro < .5 && en < .98) {
            vec3 nV = normalize(cross(dFdx(vMundo), dFdy(vMundo))), oV = normalize(vMundo - cameraPosition), aV = normalize(cross(vec3(0., 1., .001), nV)), rV = reflect(oV, nV); float h = dot(vMundo, aV), d = h*.55 + vMundo.y*.62 + dot(oV, aV)*1.4, f = fract(d*.62);
            float ba = smoothstep(.16, .20, f)*smoothstep(.44, .40, f) + .6*smoothstep(.50, .53, f)*smoothstep(.61, .58, f), al = smoothstep(-.35, .55, rV.y);
            outgoingLight = mix(outgoingLight, mix(uNiebla, vec3(1.), .25)*(.62 + .5*al), (1. - en)*(1. - uNoche)*(.10 + .26*al + .22*ba));
          }
        #endif`,
};
