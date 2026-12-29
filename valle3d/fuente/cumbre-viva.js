// (873) La cumbre del valle, de cerca: la nieve tiene montículos y rizos de viento, el borde deja labio y sombra, y la peña asoma en picos con sus capas y sus grietas.
// Son trozos de sombreador para suelo.js (los junta ladera-viva.js): ni un triángulo, y la forma de la montaña es la de siempre.
export const CUMBRE_VIVA = {
  cabeza: 'vec3 relieveC = vec3(0.);',
  color: /* glsl */ `
      if (roca > .01 || nieve > .01) {
        float dc = distance(cameraPosition, P), cer = smoothstep(150., 74., dc), fina = smoothstep(80., 40., dc);
        vec2 pc = nm.y > .80 ? P.xz : abs(nm.x) > abs(nm.z)*1.1 ? vec2(P.z + 19., P.y) : P.xy;
        float gordo = fbm(pc*.30 + 2.), roto = ruido(pc*1.7) - .5, chico = ruido(pc*5.3) - .5;
        // La peña: capas que cruzan ladeadas, grietas chicas y polvo de nieve en lo que mira arriba.
        vec3 pe = piedra, g3 = vec3(.5);
        if (cer > .01) {
          g3 = lascas(qr*vec2(4.6, 5.2) + 11.);
          pe *= mix(1., .74 + .52*g3.y, cer*.75)*(1. - .42*cer*smoothstep(.07, .0, g3.z)*step(.35, g3.x));
          float es = abs(fract(P.y*.42 + ab*1.7 + gordo*2.1 + roto*.10) - .5); pe *= 1. - .26*cer*smoothstep(.075, .0, es)*smoothstep(.40, .56, gordo + roto*.2);
          pe = mix(pe, pe*vec3(1.22,1.12,.94) + vec3(.02,.015,.0), cer*.55*smoothstep(.54, .66, fbm(pc*.21 + 14.)));
        }
        pe *= 1. - .30*smoothstep(.05, .0, g1.z);
        // Hasta dónde baja la nieve: por los canales más, por los filos menos, y con el borde comido por el viento.
        float linea = 37.2 + (fbm(qr*.62 + 2.) - .5)*21. + (g1.x - .5)*2.4 + (gordo - .5)*3.6 + roto*1.5 + chico*.5 - (P.x - cen.x)*.10 + inc*1.5 - uNevada*5.5, dn = P.y - linea, borde = max(.07, fwidth(dn)*.8);
        float S = step(23., P.y)*smoothstep(-borde, borde, dn);
        // Los picos de roca que la rompen.
        vec3 go = lascas(qr*vec2(1.9, 1.45) + vec2(3., 9.)); float pico = step(mix(.70, .82, smoothstep(4., 9., dn)), go.x)*smoothstep(.16, .30, inc), dp = go.z - .13 - .16*roto - .06*chico;
        // Y las costillas, que bajan a plomo.
        float co = fbm(vec2(ab*15. + 4., P.y*.13 + ab*3.)) + roto*.05 + chico*.025 - .612, aplomo = smoothstep(.16, .30, inc)*smoothstep(-1., 2., dn);
        float asoma = max(pico*smoothstep(-.02, .02, dp), aplomo*smoothstep(-.004, .004, co)); S = max(S*(1. - asoma), nieve*step(.72, nm.y)*(1. - asoma));
        // La nieve: honda y azul en lo bajo del montículo, tibia en el lomo.
        vec3 gG = vec3(0.), gM = gG, gF = gG; vec2 tG = vec2(0.), tM = tG, tF = tG;
        tG = grano(P*.21, nm, CAPA_NIEVE, 0., gG); if (cer > .01) { tM = grano(P*.62 + 3., nm, CAPA_NIEVE, 0., gM); tF = grano(P*3.3, nm, CAPA_NIEVE, 0., gF); }
        float lomoN = clamp(.5 + tG.y*1.5 + tG.x*.6 + tM.y*.5, 0., 1.);
        vec3 bl = mix(vec3(.60,.71,.90), vec3(.95,.94,.915), smoothstep(.12, .80, lomoN))*(1. + .16*tF.x + .10*tM.x);
        // El labio que deja el viento, y la sombra que hace sobre la peña.
        bl = mix(bl, vec3(1.02,1.01,.98), .75*smoothstep(.55, .0, dn)*(1. - pico*.5));
        bl *= 1. - .30*max(pico*smoothstep(-.16, -.01, dp), aplomo*smoothstep(-.022, -.002, co))*(1. - asoma);
        pe *= 1. - .40*smoothstep(-1.1, -.05, dn)*(1. - S);
        pe = mix(pe, bl, .6*asoma*max(pico*smoothstep(.12, .0, dp), aplomo*smoothstep(.02, .0, co))*smoothstep(-.1, .4, roto + .2)); // la escarcha en el canto
        float alta = smoothstep(20., 25., P.y), manda = max(roca, S);
        c = mix(c, mix(pe, bl, S), manda*mix(cer, 1., alta)); nieve = mix(nieve, S, alta); roca = max(roca, asoma*alta);
        claro = mix(claro, max(roca*.6, nieve), alta);
        relieveC = nieve*(gG*3.0 + gM*1.3*cer + gF*.6*fina + vec3(0., .10*cos(pc.y*5.2 + (gordo*9. + roto*1.6)*2. + pc.x*1.1)*cer*smoothstep(.42, .60, fbm(pc*.17 + 30.)), 0.)) - (1. - nieve)*roca*cer*vec3((g3.x - .5)*.55, (g3.y - .5)*.42, (g3.x - g3.y)*.3);
      }`,
  bulto: ' - relieveC*uTrama.y*1.9',
};
