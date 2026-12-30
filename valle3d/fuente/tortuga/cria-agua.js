// (841) El ruedo que hace la cría en el mar: la línea clara donde el agua la toca, los anillos que se abren cuando flota, la estela cuando nada y la espuma donde rompe el agua. Un solo cuadro pegado a la superficie.
import * as T from 'three';
import { UA } from './agua.js';
import { LOMO } from './cria-forma.js';
import { COLOR_VIVO, VIVO } from './mar-vivo.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { AGUA } from './terreno.js';

export function ruedo() {
  const suyos = { uVa: { value: 0 }, uAlto: { value: 1 }, uPecho: { value: 0 }, uEchada: { value: 0 }, uCara: { value: 0 }, uSombra: { value: 0 }, uAro: { value: 0 } }, g = new T.PlaneGeometry(34, 46).rotateX(-Math.PI / 2).translate(0, 0, -7);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uBrillo: UA.uBrillo, uAguaBaja: UA.uAguaBaja, uAgua: UA.uAgua, ...VIVO, ...suyos }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    vertexShader: 'uniform float uSombra; varying vec2 vP; varying vec3 vMundo; void main(){ vP = position.xz; vMundo = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); gl_Position.z -= mix(2.4e-5, 4.2e-4, uSombra)*gl_Position.w; }',
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; uniform float uVa, uAlto, uPecho, uEchada, uCara, uSombra, uAro, uReloj, uVivo; uniform vec3 uBrillo, uAguaBaja, uAgua; ${NIEBLA} ${RUIDO} ${COLOR_VIVO}
      /** A cuántos metros queda su cuerpo a flor de agua: el lomo y, delante, el cuello, o la cabeza si la tiene en el agua (uCara). Parada en el agua, el ruedo es más corto. */
      float deElla(vec2 p){ vec2 a = (p - vec2(0., -.95*uEchada))/vec2(${LOMO.ancho.toFixed(2)}, mix(${LOMO.largo.toFixed(2)}, mix(2.1, 2.45, uEchada), uPecho)), b = (p - vec2(0., mix(4.1, 5.8, uCara)))/mix(vec2(1.35, 1.2), vec2(2.1, 2.2), uCara); float d1 = (length(a) - 1.)*3.1, d2 = (length(b) - 1.)*2.1 + uPecho*9., k = clamp(.5 + .5*(d1 - d2)/1.2, 0., 1.); return mix(d1, d2, k) - 1.2*k*(1. - k); }
      void main(){
        float d = deElla(vP), t = uReloj, r1 = ruido(vMundo.xz*.8 + vec2(t*.13, -t*.1)), r2 = ruido(vMundo.xz*2.3 - t*.19), b = d + (r1 - .5)*.55 + (r2 - .5)*.35;
        // (854) La espuma que la toca va delgada y rota, no como un plato: donde su barbilla o su lomo se meten, por dentro se ve el agua. De noche no brilla sola.
        float linea = smoothstep(.40, .08, b)*smoothstep(-.80, -.02, b)*mix(.22, .80, smoothstep(.34, .60, r2*.6 + r1*.4))*(1. - .38*uNoche);
        // Los anillos se abren y se pierden.
        float on = fract(d*.27 - t*.25), cerca = smoothstep(9., .6, d)*step(0., d), anillo = smoothstep(.0, .10, on)*smoothstep(.34, .12, on)*cerca*(.35 + .65*r1)*(1. - .55*uVa);
        // La estela: dos brazos que se abren desde las aletas, y espuma menuda donde rema.
        float z = 2. - vP.y, ab = abs(vP.x) - 3.0 - z*.30, est = smoothstep(1.3, .0, abs(ab))*smoothstep(-.5, 3., z)*smoothstep(26., 8., z)*smoothstep(.42, .72, r2*.6 + r1*.5)*uVa, medio = smoothstep(3.2 + z*.12, 0., abs(vP.x))*smoothstep(4., 8., z)*smoothstep(24., 9., z)*smoothstep(.52, .74, ruido(vec2(vMundo.x*1.3, vMundo.z*1.3) + t*.05))*uVa*.55;
        float a = 0., som = smoothstep(2.6, -.2, d)*.30*uAlto*(1. - uNoche*.4);
        // (844) Hundida, a ella se la ve desteñida por el agua (cria-piel.js: bajoElAgua); aquí va solo lo oscuro que la rodea, sin orilla.
        if (uSombra > .01) som = max(som, smoothstep(3.4, -1.6, d + (r1 - .5)*1.4)*uSombra*mix(.26, .22, uNoche));
        linea *= uAlto;
        // El anillo de espuma que se abre donde rompe el agua.
        if (uAro > .001 && uAro < .999) { float R = mix(2.4, 11., 1. - pow(1. - uAro, 2.)), da = length(vP - vec2(0., 1.6)) + (r1 - .5)*3.2 + (r2 - .5)*1.1, roto = smoothstep(.36, .56, ruido(vMundo.xz*.55 + 3.)*.7 + r2*.3), gr = mix(1.5, .55, uAro), q = (1. - uAro)*smoothstep(0., .08, uAro)*roto; linea = max(linea, (smoothstep(gr, .1, abs(da - R))*(.55 + .45*r2) + .45*smoothstep(gr*.8, .1, abs(da - R*.62))*smoothstep(.3, .6, r1))*q); }
        a = max(linea, max(anillo*.26, max(est*.5, medio*.5))*uAlto); vec3 c = mix(uAgua*.42 + uAguaBaja*.06, uBrillo*.75 + uAguaBaja*.25, a/max(a + som*(1. - a), .001)); float A = a + som*(1. - a); c = conNiebla(c, vMundo);
        // (846) Las noches sin luna, el agua que ella mueve se enciende: el filo de su cuerpo, las aletas y un rastro largo que se abre, se enreda y se va apagando.
        if (uVivo > .01) {
          vec2 q = vMundo.xz + 1.4*(vec2(r1, ruido(vMundo.zx*.8 + 4.)) - .5); float h1 = pow(1. - abs(2.*ruido(mat2(.8, .6, -.6, .8)*q*1.15 + vec2(t*.07, -t*.05)) - 1.), 5.), h2 = pow(1. - abs(2.*ruido(q*2.7 - t*.11) - 1.), 6.);
          float an = 2.7 + z*.17, dentro = smoothstep(an, an*.35, abs(vP.x + 1.1*sin(z*.32 + t*.5)*smoothstep(3., 16., z))), cola = dentro*smoothstep(-1., 4., z)*pow(smoothstep(29., 3., z), 1.4)*uVa;
          float lu = (smoothstep(1.5, .0, abs(b))*.62 + .42*smoothstep(5.2, .2, d)*step(0., d)*(.25 + h1))*(.45 + .55*uVa) + cola*(.42 + 1.0*h1 + .45*h2) + est*.55 + anillo*.55; lu *= uAlto;
          // Por debajo del agua se le ve la forma, hecha de luz.
          lu += uSombra*(smoothstep(6.4, .4, d + (r1 - .5)*1.6)*smoothstep(-1.4, .8, d)*(.26 + .70*h1) + dentro*smoothstep(4., 9., z)*pow(smoothstep(29., 6., z), 1.4)*(.20 + .85*h1)); lu *= uVivo; float k = clamp(lu*1.1, 0., .92);
          c = mix(c, deVida(max(lu, .3))/max(k, .25)*.92, k); A = A + k*(1. - A);
        }
        gl_FragColor = vec4(c, A);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 7; o.frustumCulled = false;
  o.userData.pon = ({ x, z, ry }, { alto, va, S, echada, cara, sombra, aro }) => { o.position.set(x, AGUA + 0.03, z); o.rotation.y = ry; suyos.uVa.value = va; suyos.uAlto.value = alto; suyos.uPecho.value = S; suyos.uEchada.value = echada; suyos.uCara.value = cara; suyos.uSombra.value = sombra; suyos.uAro.value = aro; };
  return o;
}
