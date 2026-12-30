// (846) Las noches sin luna, el mar brilla: miles de seres más chicos que un grano de arena que se encienden cuando algo mueve el agua. Se prende la ola que llega a la orilla, el filo del agua contra el cuerpo de Marea,
// alguna cresta allá afuera y, sobre todo, el rastro de quien nada (cria-agua.js). Con luna casi no se nota, y por eso solo hay tres noches así cada mes. Con lluvia, no.
// No importa nada: la ficha del mapa (mundo.js) lo lee antes de que haya cielo ni agua. Quien lo prende es noches.js.

/** Cuánto brilla el mar ahora, de 0 a 1. */
export const VIVO = { uVivo: { value: 0 } };
/** El color de esa luz: azul donde apenas hay, celeste donde es fuerte. */
export const COLOR_VIVO = 'vec3 deVida(float k){ return mix(vec3(.02, .20, .95), vec3(.30, 1.05, 1.15), smoothstep(.15, 1.1, k))*k; }';
/** Lo que se le suma al agua. Lee de agua.js: P, t, o, d, c, hondo, e, lejos; y de bajos.js, `deElla` y `bj` (1 junto a la costa, a la isla del faro y a los bancos de arena). */
export const MAR_VIVO = `if (uVivo > .01) {
            vec2 qv = P.xz + o*1.2; float v1 = ruido(qv*vec2(.42, .70) + vec2(t*.09, -t*.06)), v2 = ruido(mat2(.86, .51, -.51, .86)*qv*vec2(1.5, 2.1) + v1*2.4 - vec2(t*.13, t*.10)), hilo = pow(1. - abs(2.*v2 - 1.), 6.), lu = 0.;
            // La ola que viene: una franja que se enciende más mientras más cerca de romper, y se apaga en la arena.
            float fa = fract(t*.075 + 1.3*ruido(P.xz*.030 + 2.)), ola = smoothstep(.42, .0, abs(hondo - mix(1.7, -.02, fa) + (v1 - .5)*.5))*smoothstep(.05, .7, fa)*smoothstep(1., .88, fa);
            float cerca1 = smoothstep(2.6, .2, hondo)*step(-.06, hondo);
            lu += ola*cerca1*(.22 + 1.1*hilo + .35*v1) + smoothstep(.34, .02, e)*step(-.06, hondo)*(.16 + .60*hilo*v1 + .5*ola);
            // Contra el cuerpo de ella y de su cola. Desde la tele, un metro de mar no llega a un punto de la pantalla: le ensancha cada cosa con la distancia para que se siga viendo.
            float le = smoothstep(90., 330., d), ce1 = deElla(P.xz); if (P.z < 30. && ce1 > -3. && ce1 < 26.) lu += smoothstep(mix(3.4, 13., le), .0, abs(ce1 - .4 + (v1 - .5)*2.2))*mix(.18 + .8*hilo, .62 + .5*v1, le) + .26*smoothstep(13., 1., ce1)*hilo*v1;
            // La costa y el pie del faro.
            lu += le*smoothstep(1.5, .1, hondo)*step(-.06, hondo)*(.34 + .5*v1) + smoothstep(.60, 1., bj)*smoothstep(.3, 1.4, hondo)*step(P.z, 30.)*mix(.10 + .5*hilo, .30 + .7*v1, le);
            // Tres o cuatro olas que entran prendidas a la bahía, una detrás de otra: el frente vivo y, detrás, el velo que deja. Cada una dura lo que tarda en llegar.
            float zo = (P.z + 16.*sin(P.x*.017 + 1.) + 22.*ruido(P.xz*vec2(.012, .006) + 9.))/92. - t*.030, no = floor(zo), fo = 1. - fract(zo), tramo = smoothstep(.40, .72, ruido(vec2(P.x*.013 + no*7.3, no*3.1 + t*.012)));
            float fb = fo + (1. - le)*(.075*(v1 - .5) + .05*(v2 - .5)); // de cerca, el frente se deshilacha: parejo, acababa en un borde recto
            lu += tramo*(smoothstep(mix(-.02, 0., le), mix(.075, .03, le), fb)*smoothstep(mix(.13, .16, le), .03, fb)*(.55 + .75*ruido(vec2(P.x*.30, no + t*.5))) + .20*smoothstep(.55, .08, fo)*step(.03, fo)*v1)*smoothstep(.6, 2.2, hondo)*smoothstep(20., -30., P.z)*smoothstep(760., 420., d)*mix(.55, 1., le);
            // Allá afuera, manchas enteras que se prenden y se apagan: la cresta de la marejada y, adentro, el hormigueo.
            float man1 = smoothstep(.44, .74, ruido(P.xz*vec2(.011, .021) + vec2(t*.021, -t*.013))), cr = smoothstep(.60, .86, ruido(vec2(P.x*.075 + t*.06, P.z*mix(.42, .16, lejos) + 1.6*ruido(P.xz*.06 + 5.) - t*.16)));
            lu += man1*(cr*mix(.30 + .35*v1, .80, lejos) + .22*hilo*(1. - lejos))*smoothstep(900., 260., d)*smoothstep(.2, 1.2, hondo);
            // Sobre agua más oscura, la misma luz se nota más.
            c *= mix(vec3(1.), vec3(.40, .50, .74), uVivo*smoothstep(3000., 1100., d));
            // La neblina de lejos se come la luz: allá va más fuerte.
            c += deVida(lu*(1. + .9*smoothstep(240., 560., d)))*uVivo;
          }`;
