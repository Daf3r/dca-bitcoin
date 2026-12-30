// Las seis superficies de la nave comparten atlas e intensidad con las de los otros mapas.
// Cada capa: `lado`, cuántos metros mide el dibujo antes de repetirse; `color` y `relieve`, cuánto se le nota; `haz`, dos campos de 0 a 1: [tono, altura].
const { floor, abs, min, max, sin, sqrt, PI } = Math;
const paso = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Un número fijo por casilla, para que cada tabla o cada paño salga distinto. */
const dado = (i, k = 0) => { const s = sin(i * 127.1 + k * 311.7 + 3) * 43758.5453; return s - floor(s); };

export const DEL_MUNDO = {
  fuerza: 0.75,
  capas: {
    /** Ocho hileras de duelas. La veta rodea un nudo, las dos puntas de la junta llevan
     * brea y el canto se aclara antes de caer. No hay clavos en los palos de una pieza. */
    tabla: { lado: 3.36, color: 1.18, relieve: 1.12, haz: ({ nube, ruido, de, n }) => {
      const C = 8, poro = ruido(84, 7), giro = nube(8, 3, 3), agua = nube(5, 4, 4);
      const tono = de(() => 0), alto = de(() => 0);
      for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) {
        const u = x * C / n, c = floor(u), a = u - c;
        const t = (y / n + dado(c, 1)) % 1, segunda = c === 3 || c === 6 ? .42 + .19 * dado(c, 2) : 1;
        const largo = min(t, 1 - t, abs(t - segunda)) * C;
        const veta = dado(c + (t >= segunda ? C : 0), 10);
        const borde = min(a, 1 - a, largo) + (poro[i] - .5) * .016;
        const brea = 1 - paso(.009, .058, borde), canto = 1 - paso(.032, .125, borde);
        const dx = abs(a - .5) - .26, dy = largo - .167;
        const r = sqrt(dx * dx + dy * dy);
        const clavo = 1 - paso(.034, .065, r), huella = 1 - paso(.04, .098, r);
        const s = (a - .33 - .34 * dado(c, 7)) * 1.48, l = (t - .64) * 4.6;
        const q = sqrt(l * l + s * s);
        const nudo = (1 - paso(.04, .57, q)) * paso(.49, .87, dado(c, 3));
        const curva = u + .13 * (giro[i] - .5) + nudo * s * .46;
        const fibra = .49 * sin(curva * 8 * PI) + .27 * sin(curva * 16 * PI) + .82 * (poro[i] - .5);
        const marca = nudo * (.51 * sin(q * 36) - .36);
        tono[i] = .46 + .38 * (veta - .5) + .17 * fibra + .19 * (agua[i] - .5) +
          .31 * marca + .15 * canto - .73 * brea - .31 * clavo - .17 * huella;
        alto[i] = .53 + .08 * fibra + .08 * (veta - .5) + .09 * marca -
          .43 * brea - .06 * canto - .15 * huella + .17 * clavo;
      }
      return [tono, alto];
    } },
    /** La costura corre por el borde de la franja. Urdimbre y trama alternan
     * arriba y abajo y el hilo grueso levanta una sombra bajo la vuelta. */
    lona: { lado: 1.8, color: .92, relieve: .79, haz: ({ nube, de, n }) => {
      const crudo = nube(4, 3, 4), seno = nube(2, 5, 3), vuelta = de(() => 0), hilo = de(() => 0);
      const paño = de((i, x, y) => {
        const u = x / n, v = y / n, a = 2 * u % 1;
        const d = min(a, 1 - a), l = (v * 28 + .12 * seno[i]) % 1;
        vuelta[i] = 1 - paso(.034, .054, d);
        hilo[i] = (1 - paso(.006, .018, abs(d - .028))) * (1 - paso(.27, .42, abs(l - .5)));
        const meridiano = 40 * u + .07 * crudo[i], paralelo = 44 * v + .10 * seno[i];
        const trama = (floor(meridiano) + floor(paralelo)) % 2 ? meridiano : paralelo;
        return sin(PI * (trama - floor(trama))) - .64;
      });
      return [
        de(i => .5 + paño[i] * .22 + (crudo[i] - .5) * .38 + (seno[i] - .5) * .26 - vuelta[i] * .13 + hilo[i] * .29),
        de(i => .3 + paño[i] * .25 + seno[i] * .33 + vuelta[i] * .19 + hilo[i] * .07),
      ];
    } },
    /** Tres cordones se abrazan. La torsión de las hebras finas sigue la curva de
     * cada cordón y se pierde antes de que se borre su volumen. */
    soga: { lado: .47, color: 1.16, relieve: 1.06, haz: ({ nube, de, n }) => {
      const m = nube(5, 6, 3), hilo = de(() => 0);
      const trenza = de((i, x, y) => {
        const q = (x * 3 + y * 4) / n, a = 2 * (q - floor(q)) - 1;
        const perfil = sqrt(max(0, 1 - a * a));
        hilo[i] = sin(2 * PI * ((x * 20 + y * 13) / n + perfil * .29 + m[i] * .22));
        return perfil;
      });
      return [
        de(i => .19 + trenza[i] * .57 + hilo[i] * .079 + (m[i] - .5) * .26),
        de(i => trenza[i] * .69 + hilo[i] * .052),
      ];
    } },
    /** Cristal sin transparencia. Cada cara tiene una zona clara y una inclusión
     * que termina en su arista. Las puntas reciben la luz en la malla. */
    cristal: { lado: 3.6, color: 1.15, relieve: .62, haz: ({ nube, celdas, de }) => {
      const borde = [], veta = [], n = nube(4, 5, 3);
      const cara = celdas(6, 2, (a, b, k, x, y) => {
        borde.push(1 - paso(0, .062, b - a));
        const l = y + x * (k[2] - .42) * .62 + .22 * k[0];
        veta.push((1 - paso(.01, .03, abs(l - .28))) * paso(.4, .8, k[1]));
        return .27 + k[0] * .46 + x * (k[1] - .5) * .7 + y * .29;
      }, 0, .79);
      return [
        de(i => cara[i] + borde[i] * .22 + veta[i] * .14 + (n[i] - .5) * .12),
        de(i => cara[i] * .73 + borde[i] * .07),
      ];
    } },
    /** Metal bruñido. Las abolladuras y su bisel comparten centro. El verdín
     * se reserva a las juntas físicas, nunca al azar en mitad de una plancha. */
    laton: { lado: 1.06, color: .96, relieve: .88, haz: ({ nube, ruido, celdas, de }) => {
      const golpes = celdas(6, 6, (a, _, k) => (1 - paso(.04, .34, a)) * k[1], .25);
      const manchas = nube(5, 4, 4), fino = ruido(7, 81), rozado = nube(5, 24, 3);
      return [
        de(i => .47 + (manchas[i] - .5) * .47 + (fino[i] - .5) * .19 + .36 * golpes[i] * (1 - 1.92 * golpes[i]) + .27 * (rozado[i] - .5)),
        de(i => .62 - golpes[i] * .34 + (fino[i] - .5) * .066 + .19 * (rozado[i] - .5)),
      ];
    } },
    /** Capas de arenisca y sombra de cornisa. El agua abre y luego interrumpe
     * las fisuras antes de cruzar toda la pared. */
    capas: { lado: 8.4, color: 1.08, relieve: 1.06, haz: ({ nube, celdas, de, n }) => {
      const w = nube(3, 2, 3), g = nube(34, 40, 3), m = nube(4, 5, 4), rotura = nube(4, 3, 3);
      const limites = [0, .19, .31, .49, .57, .84, .935, 1];
      const fractura = celdas(5, 2, (a, b) => 1 - paso(.006, .042, b - a), .59);
      const piso = de(() => 0), borde = de(() => 0);
      const grieta = de((i, x, y) => {
        const v = (y / n + (w[i] - .5) * .137 + .018 * m[i] + 1) % 1;
        let k = 0;
        while (v >= limites[k + 1]) k++;
        const h = (v - limites[k]) / (limites[k + 1] - limites[k]);
        piso[i] = dado(k, 5) * .49 + .39 * paso(0, .28, h) + .12 * paso(.66, .96, h);
        borde[i] = 1 - paso(0, .15, h);
        return fractura[i] * paso(.43, .66, rotura[i]) * paso(.04, .24, h);
      });
      return [
        de(i => .45 + (piso[i] - .5) * .58 + (g[i] - .5) * .33 + (m[i] - .5) * .37 - borde[i] * .23 - grieta[i] * .3),
        de(i => .13 + piso[i] * .58 + g[i] * .14 + m[i] * .15 - grieta[i] * .23),
      ];
    } },
  },
};

// El tablero es una pieza a escala real. En las curvas la distancia en metros se mide
// sobre la superficie en reposo para que ni un cabo ni una veta resbalen al moverse.
export const BORDES = /* glsl */ `
  float dadoIsla(vec2 p) {
    vec3 q = fract(p.xyx*vec3(.1031,.1030,.0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float banda(float d,float ancho,float pixel) {
    return 1.-smoothstep(ancho-pixel,ancho+pixel,d);
  }
  float parche(vec2 p,vec2 centro,float a,float f) {
    vec2 d = p-centro;
    d = abs(mat2(1.,a,-a,1.)*d)/vec2(.038,.054);
    float r = max(d.x,d.y);
    return banda(r,.95,f)*.25 - banda(abs(r-.82),.052,f)*.55*
      mix(.5,smoothstep(-.25,.25,sin(min(d.x,d.y)*30.)),1.-smoothstep(.034,.103,f));
  }
`;

export const ACABADO = /* glsl */ `
  float clase = floor(islaUV.z+.5);
  vec2 uvI = islaUV.xy;
  vec3 rocaI = islaBase;
  vec3 vxI = dFdx(-vViewPosition), vyI = dFdy(-vViewPosition);
  vec3 caraI = cross(dFdx(islaBase),dFdy(islaBase));
  // En la quilla no se suavizan las aristas estructurales. La grieta fina está en la capa.
  if (clase == 4.) normal = normalize(cross(vxI,vyI));

  vec3 sitioI = islaBase;
  bool correI = clase <= 3. || clase == 7. || clase == 10. || clase == 18. || clase == 19. || clase >= 28.;
  if (clase <= 2. || clase == 7.) sitioI = vec3(uvI.yx,0.);
  else if (clase == 3.) sitioI = vec3(uvI.yx*vec2(6.3,13.),0.);
  else if (clase == 10.) sitioI = vec3(uvI.x*1.68,(uvI.y-3.45*islaReloj)*.29,0.);
  else if (clase == 18. || clase == 19.) sitioI = vec3(uvI*28.,0.);
  else if (clase == 30.) sitioI = vec3(uvI.yx*vec2(2.53,4.15),0.);
  else if (clase == 29.) sitioI = vec3(uvI.x,uvI.y-islaReloj,0.);
  else if (clase == 28.) sitioI = vec3(uvI.x*6.,(uvI.y*2.445-islaReloj)*3.1,0.);
  vec3 exI = dFdx(sitioI), eyI = dFdy(sitioI), gI;
  vec2 palI = granoDe(sitioI,exI,eyI,correI ? vec3(0.,0.,1.) : caraI,islaCapa,0.,gI);
  vec2 marcaI = manchas(islaBase);
  float tI = palI.x, hI = palI.y;
  // La inclinación del dibujo está en la base de la pieza. Llevamos sus dos direcciones
  // a la vista con las derivadas de la superficie que ya dobló el viento o movió el hueso.
  vec3 sxI = cross(vyI,normal), syI = cross(normal,vxI);
  float detI = dot(vxI,sxI);
  vec3 inclinacionI = (dot(gI,exI)*sxI + dot(gI,eyI)*syI)*sign(detI);
  float escalaI = max(max(abs(detI),length(inclinacionI)*1.6),1.e-10);
  normal = normalize(normal - inclinacionI/escalaI*uTrama.y*2.18);
  float pxI = max(.0001,length(fwidth(uvI))*.55);
  float luzI = 0., brilloI = 0.;
  vec3 baseI = diffuseColor.rgb;
  float tonoI = uTrama.x*(tI*1.09 + marcaI.x*.32);
  baseI *= 1. + marcaI.y*uTrama.x*vec3(.13,.02,-.15);

  if (clase == 30.) {
    // Los dos picos del Libro van bordados sobre la lona. El dibujo comparte
    // coordenadas con los extremos de la bandera, aun a medio izar.
    float cima=max(.797-2.54*abs(uvI.x-.316),.663-2.62*abs(uvI.x-.534));
    float ancho=max(.006,.52*fwidth(cima-uvI.y));
    float marca=(1.-smoothstep(.09-ancho,.094+ancho,abs(cima-uvI.y)))*
      smoothstep(.183-ancho,.222+ancho,uvI.y);
    float orilla=min(min(uvI.x,1.-uvI.x),min(uvI.y,1.-uvI.y));
    float costura=banda(abs(orilla-.041),.005,pxI)*(1.-smoothstep(.016,.04,pxI));
    tonoI+=costura*uTrama.x*.45;
    baseI=mix(baseI,vec3(.122,.03,.013),marca);
    luzI=.27+.33*islaNoche;
  } else if (clase == 2. || clase == 3.) {
    if (clase == 3.) {
      // Dos remiendos únicos en la vela, anclados a la misma pieza ondulante.
      float parcheI = parche(uvI,vec2(.23,.36),.24,pxI*22.)+parche(uvI,vec2(.65,.78),-.16,pxI*22.);
      float orilla = min(min(uvI.x,1.-uvI.x),min(uvI.y,1.-uvI.y));
      float vivo = banda(orilla,.012,pxI);
      float junta = abs(fract(uvI.y*7.+.5)-.5);
      float costura = banda(junta,.022,pxI*7.);
      float puntada = banda(abs(junta-.054),.011,pxI*7.)*smoothstep(-.24,.24,sin(uvI.x*452.39));
      tonoI += uTrama.x*(1.2*parcheI-.16*vivo-.22*costura+.27*puntada*(1.-smoothstep(.001,.003,pxI)));
    }
    luzI = .058;
  } else if (clase == 4.) {
    // La silueta grande de cada banco de color se conserva al perder el detalle.
    float k = .38*rocaI.y + .077*sin(.68*rocaI.x+.54*rocaI.z) + .18*marcaI.x+.096*marcaI.y;
    float fr = fract(k);
    // El cambio de tono también se interpola. Evita líneas dentadas en el límite de dos capas.
    vec3 clara = vec3(.79,.456,.26), oscura = vec3(.46,.154,.116);
    float arriba = .48+.39*sin(2.46*floor(k))+.13*dadoIsla(vec2(floor(k),1.));
    float abajo = .48+.39*sin(2.46*(floor(k)-1.))+.13*dadoIsla(vec2(floor(k)-1.,1.));
    float lecho = mix(abajo,arriba,smoothstep(.0,.117,fr));
    baseI *= mix(oscura,clara,lecho)*(.95-.17*exp(-270.*(fr-.058)*(fr-.058))+.046*fr);
    float musgo = smoothstep(34.66,38.16,rocaI.y+.9*sin((rocaI.x+.67*rocaI.z)*.7)+.85*marcaI.y);
    baseI = mix(baseI,mix(vec3(.083,.171,.039),vec3(.235,.395,.091),lecho),musgo*.81);
    tonoI -= .13*islaMojado*(1.-smoothstep(.03,.45,fr));
  } else if (clase == 5.) {
    baseI *= mix(vec3(.72,.84,.75),vec3(1.14,1.09,.78),marcaI.x+.5);
  } else if (clase == 6.) {
    float filo = banda(min(uvI.x,1.-uvI.x),.046,.024+pxI);
    float pulso = .938+.062*sin(islaReloj*.8-islaP.x*.47);
    tonoI += .19*uvI.y+.356*filo;
    baseI = mix(baseI,vec3(.667,.957,1.),.42*uvI.y*uvI.y);
    brilloI = .116+.14*filo;
    luzI = .18 + (.78+.33*filo+.48*islaLuna)*islaNoche*pulso;
  } else if (clase == 8. || clase == 14.) {
    brilloI = (clase == 8. ? .33 : .19)*(.95+.6*hI);
  } else if (clase == 20.) {
    vec2 p = uvI - vec2(.51,.71);
    float d = length(p*vec2(1.,1.47))-.098-.046*marcaI.y-.26*tI;
    float salto = banda(d,.0,pxI)*uTrama.x;
    baseI = mix(baseI,vec3(.48,.24,.116),salto);
    tonoI += .12*banda(abs(d),.013,pxI)*uTrama.w;
  } else if (clase == 10.) {
    float espuma = smoothstep(.22,.46,hI+.19*tI);
    baseI = mix(baseI,vec3(.77,.97,1.),espuma*.84*uTrama.x);
    brilloI = .064+.052*espuma;
    luzI = .117;
  } else if (clase == 29.) {
    float avance=uvI.x, reloj=uvI.y-islaReloj;
    float g=ruido(vec2(islaBase.x*.7,11.5*reloj));
    float espuma=ruido(vec2(23.*reloj,islaP.x*3.));
    float corte=smoothstep(.2,1.,avance)*.88 + .22*(1.-islaLluvia)*avance;
    if (.69*g+.31*espuma<corte) discard;
    baseI=mix(vec3(.181,.562,.747),vec3(.89,.984,1.),.58*g+.41*espuma+.17*avance);
    luzI=.23;
    brilloI=.125;
  } else if (clase == 28.) {
    // El agua cae en 2,445 s. El dibujo corre a lo largo de la parábola, no por
    // la vertical de la pantalla. El borde se separa en hebras con el mismo reloj.
    float v = uvI.y, reloj = v*2.445-islaReloj, x = uvI.x;
    float s = x*32.+1.29*ruido(vec2(16.*x,2.7*reloj))+.51*sin(6.*v+25.1327*x);
    float hebras = ruido(vec2(s,4.7*reloj)), gotas = ruido(vec2(s*2.+5.,reloj*19.));
    float chorro = ruido(vec2(1.91*x*8.+.33*hebras,2.6*reloj));
    float borde = step(.29,baseI.r);
    float mezclaI = .39*chorro+.34*hebras+.18*gotas+.09*(.5+tI);
    float blanco = smoothstep(.44,.807,mezclaI+.138*islaLluvia+.047*v+.15*borde);
    // El centro opaco garantiza espesor donde se desprenden los hilos.
    float desgarro = ruido(vec2(11.*x+hebras,10.1*reloj+gotas*.84));
    if (borde>.5 && .64*desgarro+.36*mezclaI < smoothstep(.09,.64,v)*(.649-.146*islaLluvia)) discard;
    baseI = mix(vec3(.038,.32,.543),vec3(.92,.968,1.),blanco);
    tonoI = .23*(hebras-.5)+.083*tI;
    luzI = .13+.22*islaLluvia+.053*blanco;
    brilloI = .092;
  } else if (clase == 25. || clase == 26. || clase == 27.) {
    float r = length(islaP.xz-vec2(41.201,11.601)), reloj = islaReloj;
    float espuma = ruido(islaP.xz*3.7+vec2(.43,-.67)*reloj);
    float revuelve = ruido(5.*islaP.xz+vec2(1.63,.47)*reloj);
    if (clase == 25.) {
      float burbuja = smoothstep(.33,.79,.49*revuelve+.51*espuma);
      if (uvI.y>.46 && burbuja < .44*(uvI.y-.46)) discard;
      baseI = mix(vec3(.18,.69,.78),vec3(.92,.99,1.),.23+.71*burbuja+.16*islaLluvia-.13*uvI.y);
    } else if (clase == 27.) {
      if (espuma < .245+.20*smoothstep(1.8,4.,r)) discard;
      baseI *= .91+.29*revuelve;
    }
    luzI = .16+.19*islaLluvia;
    tonoI = .16*tI+.13*(espuma-.5);
    brilloI = .062;
  } else if (clase == 24.) {
    brilloI = .42;
    luzI = .05;
  } else if (clase == 22.) {
    // Desde la bodega la misma ventana da a las nubes de día y a las estrellas por la noche.
    float hi = smoothstep(-1.8,1.6,uvI.y);
    vec3 dia = mix(vec3(.954,.847,.717),vec3(.104,.592,.864),hi);
    vec3 noche = mix(vec3(.201,.214,.493),vec3(.027,.054,.188),hi);
    vec2 p = vec2(uvI.x-.062*islaReloj,uvI.y*2.6);
    float nube = smoothstep(-.12,.24,manchas(vec3(p,0.)).x);
    baseI = mix(dia,noche,islaNoche) + nube*mix(.274,.061,islaNoche);
    vec2 celda = uvI*3.53;
    vec2 estrella = vec2(dadoIsla(floor(celda)),dadoIsla(floor(celda)+8.))*.69+.155;
    float punto = banda(length(fract(celda)-estrella),.037,pxI*3.53);
    baseI += estrella.x*islaNoche*punto;
    luzI = .21+.97*islaNoche*punto;
  } else if ((clase >= 15. && clase <= 17.) || clase == 21.) {
    bool llama = clase>16.5 && clase<17.5;
    float noche = islaNoche*(llama ? 0. : clase>20.5 ? 1. : islaFaroles);
    float vive = .94+.06*sin(islaReloj*3.9 + islaP.x);
    baseI = mix(baseI,vec3(1.,.605,.21),noche);
    luzI = vive*(llama ? .71 : (clase>15.5 ? .16 : .02)+noche*1.64);
    if (!llama) brilloI = .126;
    if (clase == 21.) tonoI += .13*sin(uvI.y*37.+4.47*uvI.x)*uTrama.x*(1.-smoothstep(.025,.08,pxI));
  }
  diffuseColor.rgb = baseI*clamp(1.+tonoI,.32,1.64)*(1.-.18*islaMojado);
`;
