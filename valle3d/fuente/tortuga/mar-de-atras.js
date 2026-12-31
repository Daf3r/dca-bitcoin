// (834) El mar en la playa de la tortuga: bajito se le ve el fondo, la ola trae su luz por dentro, la espuma llega en encaje y se deshace en burbujas, y la arena que deja mojada refleja el cielo de
// verdad (el mismo espejo del agua, agua.js). El compás es el de siempre: quien le corre a las olas lo lee de playa.js. Llega con playa-tortuga.js, al ir a la playa.
import * as T from 'three';
import { ESPEJO, UA } from './agua.js';
import { COLOR_VIVO, VIVO } from './mar-vivo.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { arena, BAJA, OLA, orillaEn, ROMPE, SUBE } from './playa.js';
import { AGUA, altura } from './terreno.js';
import { mezcla, paso } from './util.js';

const { max } = Math;
/** Celdas: 0 en la raya entre una y otra. De ahí salen el encaje de la espuma y la red de luz del fondo. */
export const RED = `float red(vec2 p){ vec2 i = floor(p), f = p - i; float a = 9., b = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), q = i + g, o = fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3))))*43758.5453)*.84 + .08; float d = length(g + o - f); if (d < a) { b = a; a = d; } else b = min(b, d); } return b - a; }`;
/** Los huecos de la espuma, redondos y cada uno de su tamaño: 0 al centro de uno; donde pasa de cierto número, hay espuma. A más alto ese número, más se la comen, hasta dejar trozos sueltos. */
export const POROS = `float poros(vec2 p){ vec2 i = floor(p), f = p - i; float a = 9.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), q = i + g; vec3 h = fract(sin(vec3(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)), dot(q, vec2(419.2, 371.9))))*43758.5453); a = min(a, length(g + h.xy*.9 + .05 - f)/(.32 + .66*h.z)); } return a; }`;
/** El color de la arena a la luz de cada hora, para el fondo que se ve a través del agua. */
export const FONDO_CLARO = 'vec3 fondoClaro(){ return mix(mix(vec3(.93,.80,.53), vec3(.92,.56,.42), smoothstep(0., .42, uNoche)), vec3(.15,.20,.36), smoothstep(.42, 1., uNoche)); }';
export function olas() {
  const x0 = -97.5, x1 = -38, n = 140, k = 40, S0 = -14, S1 = 5.4, pos = [], que = [], ix = [];
  for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) {
    const x = mezcla(x0, x1, i / n), s = mezcla(S0, S1, j / k), z = orillaEn(x) - s;
    pos.push(x, max(AGUA + 0.04 + 0.1 * paso(0, -1.2, s), arena(x, z) + 0.05), z);
    // Del otro lado del canal la orilla es la del pueblo: ahí manda el agua de siempre.
    que.push(s, paso(0, 3, x - x0) * paso(0, 5, x1 - x) * mezcla(1, paso(-0.45, -1, altura(x, z)), paso(-4.5, -7.5, s)));
    if (i < n && j < k) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('que', new T.Float32BufferAttribute(que, 2));
  g.setIndex(ix);
  const TURNO = `float turno(float x){ return fract(uTiempo/${OLA.toFixed(2)} + .05*sin(x*.17) + .035*sin(x*.43 + 2.)); } float cresta(float u, float s){ return s - mix(-12., -.2, u); }`;
  const suyos = { uEspejo: { value: null }, uCuentas: { value: new T.Matrix4() }, uDesde: { value: 0 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, ...UA, ...VIVO, ...suyos },
    vertexShader: `attribute vec2 que; uniform float uTiempo; varying vec2 vQ; varying vec3 vMundo; ${TURNO}
      void main(){ vQ = que; vec3 p = position; float u = turno(p.x), d = cresta(u, que.x);
        p.y += .62*que.y*smoothstep(0., .45, u)*smoothstep(-11., -7., que.x)*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5))*smoothstep(1., -.6, que.x);
        vMundo = p; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vMundo; uniform vec3 uAgua, uAguaBaja, uEspuma, uBrillo; uniform sampler2D uEspejo; uniform mat4 uCuentas; uniform float uDesde, uVivo; ${NIEBLA}
      ${COLOR_VIVO}
      ${RUIDO}
      ${TURNO}
      ${RED}
      ${POROS}
      /** Cuánta espuma hay donde le toca d (1, recién hecha; 0, ya nada): apretada de burbujas chicas mientras es nueva, y en hebras que se abren y se rompen después. */
      float espumita(vec2 p, float d, float punto){
        if (d < .02) return 0.; float k = mix(1.10, .16, d), kb = mix(.14, .30, d) + punto*2., h = mix(poros(p*6.3 + 11.), .7, smoothstep(.05, .13, punto)), chica = smoothstep(.28, .72, d);
        float g = mix(smoothstep(k, k + kb, poros(p*1.7)), smoothstep(k, k + kb, poros(p*3.1 + 5.)), chica);
        return g*mix(smoothstep(mix(.40, .10, d), mix(.62, .40, d), h), 1., .25*d);
      }
      ${FONDO_CLARO}
      vec3 cielo(vec2 w){ vec4 q = uCuentas*vec4(vMundo.x, uDesde - vMundo.z, 0., 1.); return texture2D(uEspejo, clamp(q.xy/q.w + w, .002, .998)).rgb; }
      // El agua movida no devuelve filos: lo reflejado se corre a los lados.
      vec3 cieloSuave(vec2 w){ vec3 c = cielo(w)*.20; for (int i = 1; i < 5; i++) { float k = float(i); c += (cielo(w + vec2(.017*k, .006*k)) + cielo(w - vec2(.017*k, -.006*k)))*.10; } return c; }
      void main(){
        float s = vQ.x, x = vMundo.x, t = uTiempo, u = turno(x), r = ruido(vec2(x*1.3, vMundo.z*1.3)), fino = ruido(vec2(x*4.6 + t*.12, vMundo.z*4.6)), va = step(u, ${ROMPE});
        vec2 P = vMundo.xz, tuerce = vec2(ruido(P*.7 + 3.), ruido(P*.7 + 17.)) - .5;
        // Hasta dónde llega el agua en la arena, con el borde en ondas; y hasta dónde llegó, que se queda mojado un rato.
        float onda = (r - .5)*.55 + .22*sin(x*1.1), alto = ${SUBE.toFixed(2)} + onda, llega = mix(${BAJA.toFixed(2)}, ${SUBE.toFixed(2)}, u < ${ROMPE} ? smoothstep(0., ${ROMPE}, u) : 1. - smoothstep(${ROMPE}, 1., u)) + onda;
        float dentro = llega - s, agua = smoothstep(-.03, .05, dentro), hondo = max(-s*.2, 0.) + clamp(dentro, 0., 2.)*.05;
        vec3 v = vMundo - cameraPosition; float lejos = length(v); v /= lejos; float mira = 1. - max(-v.y, 0.), fr = .05 + .72*pow(mira, 3.6);
        // La que viene: el lomo, y la cresta que se va llenando de espuma.
        float d = cresta(u, s), nace = smoothstep(.02, .5, u)*smoothstep(-11., -7., s), lomo = nace*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5)), rota = smoothstep(.3, .85, u + (r - .5)*.3);
        // Bajito se ve la arena del fondo, con la red de luz que hace el sol; hondo, el color del mar.
        vec2 riza = (vec2(ruido(P*vec2(.9, 1.6) + t*.28), ruido(P*vec2(1.1, 1.9) + 7. - t*.24)) - .5)*(1. + lomo);
        float ca = red(P*.58 + riza*.75 + tuerce*1.6 + vec2(t*.05, -t*.04)), luz = smoothstep(mix(.10, .42, r), .0, ca)*mix(.25, 1., smoothstep(.35, .7, ruido(P*.45 - t*.06)))*(1. - .75*uNoche);
        vec3 lecho = fondoClaro()*(.80 + .10*r), turquesa = mix(uAguaBaja, vec3(.42, 1.30, 1.16)*dot(uAguaBaja, vec3(.33)), .55*(1. - uNoche));
        lecho = mix(lecho, lecho*vec3(.72, .98, .94), smoothstep(.02, .5, hondo)) + luz*vec3(.20, .20, .14)*exp(-hondo*1.4)*smoothstep(.03, .22, hondo);
        vec3 mar = mix(lecho, mix(turquesa, uAgua, smoothstep(.7, 2.5, hondo)), 1. - exp(-hondo*1.9));
        // Al caer la tarde el agua se queda con el color del cielo, también la de cerca.
        float ocre = 4.*uNoche*(1. - uNoche); vec3 cs = cieloSuave(riza*vec2(.016, .05) + vec2(0., lomo*.05));
        mar = mix(mar, mar*mix(vec3(1.), mix(uNiebla, uNieblaSol, .45)*1.55, .72), ocre*.85);
        mar = mix(mar, cs, min(fr + ocre*.26*smoothstep(.0, .5, hondo), .85)*(1. - .5*lomo));
        // El sol pasa por lo delgado de la cresta.
        mar = mix(mar, mix(turquesa*1.18, vec3(1., .72, .50), 1.6*uNoche*(1. - uNoche)), lomo*smoothstep(-.5, .25, d)*.62); mar *= 1. - .22*lomo*smoothstep(-.1, -.9, d); mar *= mix(vec3(1.), vec3(.74, .60, .82), smoothstep(.5, 1., uNoche));
        float a = agua*smoothstep(-13.6, -9., s)*mix(.42, 1., max(smoothstep(.0, .13, hondo), smoothstep(1.5, .65, s)));
        // La arena que dejó mojada: más oscura, y de espejo; se va secando desde arriba.
        float seca = u < ${ROMPE} ? 1. : smoothstep(${ROMPE}, 1., u), humeda = smoothstep(1.5, -.3, s - alto + (fino - .5)*.5 + .6*seca)*(1. - agua), brilla = smoothstep(.9, -.9, s - alto + seca*1.5 + (r - .5)*.7)*(1. - agua);
        vec2 tr = tuerce*.012 + (fino - .5)*.004; vec3 charco = .4*cielo(tr) + .3*cielo(tr + vec2(.004, .014)) + .3*cielo(tr - vec2(.005, .012));
        float kr = brilla*(.16 + .70*pow(mira, 2.6)), kd = humeda*.36, am = 1. - (1. - kd)*(1. - kr); vec3 cm = (vec3(.20, .13, .09)*fondoClaro()*kd*(1. - kr) + charco*kr)/max(am, .001);
        // Lo que el mar destapa al irse, más abajo de su orilla de siempre, también es arena mojada: ahí tapa el agua del lago.
        float destapa = smoothstep(1.5, .65, s + (r - .5)*.4)*smoothstep(-4., -2., s); cm = mix(cm, mix(fondoClaro()*vec3(.60, .54, .47)*(.92 + .12*fino), charco, kr), destapa); am = mix(am, 1., destapa);
        // La espuma: el borde grueso de burbujas, el encaje que va detrás y se abre hasta quedar en hilos, y la rayita que olvida al irse.
        // Va con el agua: al irse se estira hacia el mar, se adelgaza y se abre.
        float edad = va > .5 ? 0. : smoothstep(${ROMPE}, .92, u), claros = ruido(P*.55 + 31.), rizo = ruido(P*2.1 + 5.), punto = length(fwidth(P)); vec2 E = vec2(x, (s - llega*.35)/(1. + .9*edad)) + tuerce*1.5;
        float tras = clamp(dentro/mix(1.5 + 1.6*claros, 3.4 + 1.8*claros, edad), 0., 1.), nueva = pow(1. - tras, 1.35)*mix(1., .52, edad)*smoothstep(.12, .52, claros*.62 + rizo*.38 + .34*(1. - tras) - .12*edad);
        float encaje = espumita(E, clamp(nueva, 0., 1.), punto)*agua;
        // El filo: un cordón de burbujas, grueso en un tramo y casi nada en el siguiente.
        float filo = agua*smoothstep(.05 + .34*claros*claros + .08*rizo, .02, dentro)*(1. - .6*edad)*mix(smoothstep(.10, .36, poros(E*5.6)), .86, smoothstep(.05, .13, punto));
        float rastro = smoothstep(.09, .02, abs(s - alto + .06))*(1. - va)*smoothstep(1., .55, u)*smoothstep(.52, .66, fino*.6 + r*.4)*(1. - agua);
        // La que rompe: espesa en la cresta; detrás, lo que va dejando, a jirones que se apagan mar adentro.
        float atras = clamp(-d/3.4, 0., 1.), queda = nace*smoothstep(1., .92, u)*rota*pow(1. - atras, 1.5)*smoothstep(.18, .55, claros*.5 + rizo*.5 + .25*(1. - atras)), cola = d < .12 ? espumita(vec2(x*1.1, s*.74) + tuerce*1.7, clamp(queda, 0., 1.), punto) : 0.;
        float blanca = nace*smoothstep(1., .95, u)*smoothstep(-.12 - .5*rota, -.02, d)*smoothstep(.34, .06, d + (fino - .5)*.14)*smoothstep(.62 - .60*rota, .86 - .5*rota, fino*.55 + r*.55)*mix(1., smoothstep(.10, .34, poros(vec2(x*3.2, s*3.2) + tuerce)), .7);
        float e = max(max(filo*.94, encaje*mix(.92, .55, tras)), max(max(blanca*.96, cola*mix(.82, .34, atras)), rastro*.6));
        float junto = a + am*(1. - a); vec3 c = (mar*a + cm*am*(1. - a))/max(junto, .001); a = junto;
        // Dentro de la espuma hay sombra: las burbujas de abajo se ven más oscuras.
        // Lejos de la orilla la espuma es delgada y deja pasar el color del agua.
        c = mix(c, mix(uEspuma*(.84 + .10*rizo + .08*fino), mix(uEspuma, mar*1.25, .5), max(atras*step(filo + encaje, cola), tras)*.8), e); a = max(a, e)*vQ.y;
        if (a < .01) discard; c = conNiebla(c, vMundo);
        // (846) Las noches sin luna la que rompe se enciende por dentro, la espuma llega hecha luz, y en la arena mojada quedan chispas que se apagan.
        if (uVivo > .01) {
          float h1 = pow(1. - abs(2.*ruido(P*1.5 + tuerce*2.4 + vec2(t*.10, -t*.08)) - 1.), 5.), ch = step(.90, azar1(floor(P*5.))) * smoothstep(.45, .1, length(fract(P*5.) - .5));
          float lu = lomo*(.10 + .55*rota)*(.5 + .8*h1) + e*(.34 + .42*rizo + .3*h1)*(1. - .5*atras) + agua*(.05 + .50*h1)*smoothstep(.42, .74, ruido(P*vec2(.17, .26) + vec2(t*.05, -t*.04)) + .30*lomo)*smoothstep(-10., -1., s)*(1. - .7*edad) + ch*brilla*(1. - .6*edad)*.8;
          c = mix(c, c*.55, uVivo*e*.8) + deVida(lu)*uVivo;
        }
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.onBeforeRender = () => { const { de, en } = ESPEJO; if (!de) return; suyos.uEspejo.value = de.tDiffuse.value; suyos.uCuentas.value = de.textureMatrix.value; suyos.uDesde.value = en; };
  m.renderOrder = 6;
  m.layers.set(1);
  return m;
}
