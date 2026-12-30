// (861) Las gradas del camino del reino, de piedra: con grano, el centro gastado y musgo en la orilla. De día la luz las dora sin taparlas; de noche se encienden como siempre.
import { mece } from './tramos.js';

export const MECE = mece({
  deDia: '*mix(.26, 1., uNoche)', brasa: '.05', canto: 'mix(.06, .75, uNoche)',
  losa: `if (vHueso == 0.) { float g = fbm(vMundo.xz*1.9 + vMundo.y*2.3), p = ruido(vMundo.xz*9. + vMundo.y*8.); diffuseColor.rgb *= (.76 + .42*g)*(1. - .20*smoothstep(.68, .84, p)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20,.29,.11), smoothstep(.55, .70, fbm(vMundo.xz*.9 + vMundo.y*.7 + 4.) + .06*nm.y)*.55); } // los muretes y las repisas
    if (vHueso < -999.) { float g = fbm(vMundo.xz*2.6 + vMundo.y*1.9), p = ruido(vMundo.xz*10. + vMundo.y*7.); diffuseColor.rgb *= (.74 + .46*g)*(1. - .24*smoothstep(.70, .84, p))*mix(.70, 1., smoothstep(.1, .7, nm.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20,.29,.10), smoothstep(.54, .70, fbm(vMundo.xz*1.2 + 4.))*.5*(1. - .6*uNoche)); }\n    `,
});
