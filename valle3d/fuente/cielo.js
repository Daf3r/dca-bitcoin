// El cielo: degradado por alturas, sol o luna con su halo, vetas pintadas y estrellas. Y las nubes, de bolas suaves en una sola llamada.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { F, HORIZONTE, OJO, rayo } from './encuadre.js';
import { RUIDO, U } from './materiales.js';
import { CUMULOS, MAR } from './mundo.js';
import { masLigeroEnElAgua, semilla } from './util.js';

export const UC = {
  c0: { value: new T.Color() }, c1: { value: new T.Color() }, c2: { value: new T.Color() }, c3: { value: new T.Color() }, c4: { value: new T.Color() },
  uAstro: { value: new T.Color() }, uHalo: { value: new T.Color() }, uHaloF: { value: 0.5 }, uAstroR: { value: 0.03 }, uEstrellas: { value: 0 }, uVia: { value: 0 }, uGiro: { value: 0 }, uLuna: { value: 0 },
  uFase: { value: 0.14 }, uGris: { value: 0 }, // la luna de esa noche (0 nueva, 0.5 llena) y lo cubierto que está

};
/** El lado apagado de la luna: el cielo de detrás, apenas más oscuro. Un mapa puede traer el suyo (`MAR.luna`): el que su mar también refleja. (838) */
const LADO = MAR.luna ?? 'mix(liso, uAstro, .035)*.94';
export const UN = { uNube: { value: new T.Color() }, uNubeS: { value: new T.Color() } };
export function cielo() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { ...U, ...UC, ...UN },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 c0,c1,c2,c3,c4,uAstro,uHalo,uSolVista,uNiebla; uniform vec3 uNube,uNubeS; uniform float uHaloF,uAstroR,uEstrellas,uVia,uGiro,uLuna,uTiempo,uFase,uGris;
      ${RUIDO}
      void main(){
        vec3 d = normalize(vD); float e = d.y/length(d.xz);
        // Un poco de ondulación en los cortes del degradado: parece pintado y no un filtro.
        // (560) Al sur, donde el ángulo da la vuelta, un lado del cielo se funde con el otro: si no, se vería la costura.
        float az = atan(d.x, -d.z), sur = smoothstep(2.3, 3.1416, az), otro = az - 6.28319, o = ruido(vec2(az*5., e*9.));
        if (sur > 0.) o = mix(o, ruido(vec2(otro*5., e*9.)), sur);
        o = (o - .5)*.02;
        float h = e + o;
        vec3 c = mix(c4, c3, smoothstep(.0, .085, h));
        c = mix(c, c2, smoothstep(.07, .165, h));
        c = mix(c, c1, smoothstep(.15, .27, h));
        c = mix(c, c0, smoothstep(.25, .46, h));
        c = mix(uNiebla, c, smoothstep(-.03, .02, h));
        // Vetas altas y finas.
        float v = fbm(vec2(az*3.2 + uTiempo*.0012, e*34.));
        if (sur > 0.) v = mix(v, fbm(vec2(otro*3.2 + uTiempo*.0012, e*34.)), sur);
        v = smoothstep(.62, .8, v)*smoothstep(.05, .2, e)*smoothstep(.75, .35, e);
        float a = acos(clamp(dot(d, uSolVista), -1., 1.));
        c = mix(c, mix(c3, vec3(1.), .35), v*.2*(1. - .75*uLuna)*smoothstep(.05, .20, a)); // cerca del sol no hay vetas: una sola lo partía con una raya clara (873)
        c += uHalo*uHaloF*(1. - uGris*.8)*mix(1., .25 + .75*(.5 - .5*cos(6.2832*uFase)), uLuna)*(.5*exp(-a*9.) + .38*exp(-a*a*140.));
        // El nubarrón: capas que pasan despacio y dejan claro el horizonte.
        if (uGris > .01) {
          float n = fbm(vec2(az*2.4 + uTiempo*.012, e*6.5 - uTiempo*.004)), g = fbm(vec2(az*5.1 - uTiempo*.008, e*15. + 4.));
          if (sur > 0.) { n = mix(n, fbm(vec2(otro*2.4 + uTiempo*.012, e*6.5 - uTiempo*.004)), sur); g = mix(g, fbm(vec2(otro*5.1 - uTiempo*.008, e*15. + 4.)), sur); }
          c = mix(c, mix(uNubeS, uNube, smoothstep(.34, .68, n*.7 + g*.35)), uGris*smoothstep(.015, .17, e)*.90);
        }
        vec3 liso = c;
        // (809) Al volver a otro día el cielo da vueltas alrededor de lo que se mira, que queda al norte y alto.
        float ve = e;
        if (abs(uGiro) > .0001) { vec3 k = vec3(0., .597, -.802), q = d*cos(uGiro) + cross(k, d)*sin(uGiro) + k*dot(k, d)*(1. - cos(uGiro)); e = max(q.y, .001)/length(q.xz); az = atan(q.x, -q.z); }
        // Estrellas: una por celda, con tamaño y parpadeo propios.
        if (uEstrellas > .001 && ve > .02) {
          vec2 q = vec2(az, e)*46.; vec2 i = floor(q), f = fract(q); vec2 r = azar2(i);
          float s = azar1(i + 3.1), g = length((f - .15 - r*.7)*vec2(1., 1.));
          float t = .72 + .28*sin(uTiempo*(.6 + s*1.7) + s*40.);
          c += vec3(1., .96, .86)*smoothstep(.02 + .055*s*s*s, .0, g)*step(.42, s)*uEstrellas*t*1.6*smoothstep(.02, .16, ve);
        }
        // (533) La noche sin luz: la Vía Láctea, con su grieta oscura, y muchas más estrellas alrededor.
        if (uVia > .001 && ve > .02) {
          float b = (e - .27 - .72*az)*.81 + (ruido(vec2(az*4., e*4.) + 3.) - .5)*.07, n = fbm(vec2(az*7. + 2., e*7.)*1.3), sube = smoothstep(.03, .2, ve);
          float man = exp(-b*b*62.), gri = smoothstep(.0, .035, abs(b + (n - .45)*.09)), via = man*(.35 + 1.1*n)*mix(.35, 1., gri);
          c += (mix(vec3(.36,.44,.86), vec3(1.,.80,.74), exp(-b*b*420.)*.75)*via*.42)*uVia*sube;
          vec2 q = vec2(az, e)*118.; vec2 i = floor(q), f = fract(q); vec2 r = azar2(i + 9.7);
          float s = azar1(i + 5.3), g = length(f - .2 - r*.6);
          c += mix(vec3(.80,.88,1.), vec3(1.,.93,.80), r.x)*smoothstep(.10 + .16*s*s, .0, g)*step(mix(.90, .52, man), s)*(.55 + .45*s)*(.8 + .2*sin(uTiempo*(1. + r.y*2.) + s*50.))*uVia*sube;
        }
        // El astro: disco con borde nítido. De noche, la luna con la fase de ese día, un poco ladeada.
        float bor = fwidth(a) + mix(.0022, .0006, uLuna), disco = smoothstep(uAstroR + bor, uAstroR - bor, a);
        vec3 tx = normalize(cross(uSolVista, vec3(0.,1.,0.))), ty = cross(tx, uSolVista);
        vec2 l = vec2(dot(d, tx), dot(d, ty))/uAstroR;
        vec2 lm = mat2(.92, -.39, .39, .92)*l; float ql = sqrt(max(1. - lm.y*lm.y, 0.)), kl = cos(6.2832*uFase)*ql, bl = .02 + bor/uAstroR;
        float som = uFase < .5 ? smoothstep(-bl, bl, lm.x - kl) : smoothstep(-bl, bl, -kl - lm.x);
        /* (873) el disco, siempre más claro que lo que lo rodea: a media tarde quedaba del tono de su halo y se veía un anillo */ float rl = length(l); vec3 sol = mix(uAstro, vec3(1.,.985,.90), .30 + .6*smoothstep(1., .3, rl))*mix(1.35, 2.1, smoothstep(1.02, .55, rl)); c *= mix(vec3(1.), mix(vec3(1.), normalize(uHalo + .001)*1.7, .55)*.93, smoothstep(2.6, 1., rl)*(1. - uLuna)*(1. - uGris)*.75);
        vec3 luna = mix(${LADO}, uAstro*(1.02 - .1*smoothstep(.45, .7, ruido(l*3.1 + 4.))), som);
        c = mix(c, mix(sol, luna, uLuna), disco*smoothstep(-.013, -.005, e)*(1. - smoothstep(.2, .7, uGris))); // debajo del horizonte no hay astro: ahí las sierras se deshacen y se transparentaba (876)
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (azar1(gl_FragCoord.xy) - .5)/255.;
      }`,
  });
  const g = new T.Mesh(new T.SphereGeometry(10, 48, 32), m);
  g.frustumCulled = false;
  g.renderOrder = -10;
  return g;
}

/**
 * Las nubes. Abajo, bancos con volumen: bolas que se funden entre sí, con la base plana y la luz del sol de esa hora. Arriba, velos finos.
 * Lo que decide la forma de cada velo viaja como `flat`: si se interpolara, en algunas tarjetas gráficas cambiaría de un píxel a otro.
 */
export function nubes() {
  const G = new T.Group();
  // [rumbo en grados (0 es al fondo; positivo, a la derecha), altura en el lienzo, distancia, ancho, bolas, semilla]
  const B = [[-37, 262, 1500, 420, 13, 3], [-14.6, 313, 1640, 296, 11, 12], [-9.2, 344, 1700, 170, 7, 5], [13.6, 236, 1660, 165, 8, 21], [29, 292, 1540, 330, 11, 8], [41, 306, 1660, 250, 9, 14], [52, 268, 1560, 430, 13, 9], [64, 300, 1640, 320, 10, 17], [-55, 300, 1600, 380, 11, 26], ...CUMULOS];
  const bolas = B.flatMap(([rumbo, py, d, ancho, n, s]) => {
    const az = semilla(s * 97), a = (rumbo * Math.PI) / 180, c = new T.Vector3(OJO.x + Math.sin(a) * d, OJO.y + ((HORIZONTE - py) / F) * d, OJO.z - Math.cos(a) * d), l = new T.Vector3(Math.cos(a), 0, Math.sin(a)), pico = 0.36 + az() * 0.28;
    const gordas = Array.from({ length: n }, (_, i) => {
      const t = n > 1 ? i / (n - 1) : 0.5, alza = Math.exp(-(((t - pico) / 0.27) ** 2)), r = ancho * (0.055 + 0.105 * alza + az() * 0.03);
      const p = c.clone().addScaledVector(l, (t - 0.5) * ancho * 0.92 + (az() - 0.5) * ancho * 0.05);
      p.y += r * (0.3 + 0.55 * alza * az());
      return [...p.toArray(), r, c.y, s, (t - 0.5) * 2, az()];
    }).concat(Array.from({ length: Math.round(n / 3) }, () => {
      const t = pico + (az() - 0.5) * 0.36, r = ancho * (0.07 + az() * 0.045), p = c.clone().addScaledVector(l, (t - 0.5) * ancho * 0.92);
      p.y += ancho * (0.1 + az() * 0.075);
      return [...p.toArray(), r, c.y, s, (t - 0.5) * 2, az()];
    }));
    // (873) Bultos chicos por toda la orilla de arriba: sin ellos la silueta era de cuatro arcos.
    return gordas.concat(gordas.flatMap((q) => (q[3] > ancho * 0.115 ? [-0.95, -0.38, 0.2, 0.85] : [-0.6, 0.6]).map((k) => {
      const g = k + (az() - 0.5) * 0.5, r = q[3] * (0.24 + az() * 0.24), e = q[3] * (1.04 - 0.24 * az()), p = new T.Vector3(q[0], q[1] + Math.cos(g) * e * 0.9, q[2]).addScaledVector(l, Math.sin(g) * e * 1.1);
      p.x -= Math.sin(a) * r * 0.5; p.z += Math.cos(a) * r * 0.5;
      // Solo los que asoman: el que queda dentro de otra bola no se ve y pesa igual.
      const ve = p.y > c.y + ancho * 0.03 && !gordas.some((o) => o !== q && Math.hypot(p.x + Math.cos(a) * Math.sin(g) * r - o[0], (p.y + Math.cos(g) * r - o[1]) * 1.06) < o[3] * 0.98);
      return ve && [...p.toArray(), r, q[4], s, q[6], az()];
    }).filter(Boolean)));
  });

  const g = new T.InstancedBufferGeometry(), b = mergeVertices(new T.IcosahedronGeometry(1, 3).deleteAttribute('uv').deleteAttribute('normal'));
  // De cada bola, solo la cara que mira al valle: la de atrás nunca se ve.
  const P = b.attributes.position, I = b.index.array; const cara = (X, de = (k) => k) => Array.from({ length: X.length / 3 }, (_, i) => [...X.subarray(i * 3, i * 3 + 3)].map(de)).filter((t) => t.reduce((z, k) => z + P.getZ(k), 0) > -0.66).flat(), fina = cara(I);
  // Y otra con la cuarta parte de caras, sobre los mismos puntos, para el reflejo.
  const b1 = mergeVertices(new T.IcosahedronGeometry(1, 1).deleteAttribute('uv').deleteAttribute('normal')), Q = b1.attributes.position, mismo = Array.from({ length: Q.count }, (_, i) => { let k = 0, m = 9; for (let j = 0; j < P.count; j++) { const d = Math.hypot(P.getX(j) - Q.getX(i), P.getY(j) - Q.getY(i), P.getZ(j) - Q.getZ(i)); if (d < m) { m = d; k = j; } } return k; }), basta = cara(b1.index.array, (k) => mismo[k]);
  g.setIndex(fina.concat(basta));
  g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(bolas.flatMap((q) => q.slice(0, 4))), 4));
  g.setAttribute('dato', new T.InstancedBufferAttribute(new Float32Array(bolas.flatMap((q) => q.slice(4))), 4));
  g.instanceCount = bolas.length;
  const banco = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UN, uHalo: UC.uHalo },
    vertexShader: `attribute vec4 en, dato; varying vec3 vN, vP, vR; varying float vAlza; uniform float uTiempo;
      void main(){
        // Cada bola con sus bultos; por debajo de la base de la nube se aplasta. (878) Cada una cuelga a su altura: parejas, dejaban una raya recta.
        vec2 al = normalize(vec2(-en.x, 220. - en.z)); vec3 n = normalize(position); n.xz = vec2(n.x*al.y + n.z*al.x, n.z*al.y - n.x*al.x); float bulto = 1. + .13*sin(n.x*5. + dato.w*40.)*sin(n.y*6. + dato.w*17.)*sin(n.z*5. + dato.w*29.) + .055*sin(n.x*11. + dato.w*23.)*sin(n.y*12. + dato.w*31.);
        vec3 p = en.xyz + n*bulto*en.w*vec3(1.12, .92, 1.); float base = dato.x - en.w*.62*fract(dato.w*7.3);
        p.y = p.y < base ? base - (base - p.y)*.16 : p.y;
        vR = p; p.x += sin(uTiempo*.007 + dato.y*2.)*34.;
        vN = normalize(mix(n, normalize(vec3(dato.z*.5, 1., .7)), .25)); vAlza = (p.y - base)/(en.w*1.9); vP = p;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.);
      }`,
    fragmentShader: `varying vec3 vN, vP, vR; varying float vAlza; uniform vec3 uNube, uNubeS, uNiebla, uNieblaSol, uLuzDe, uSolVista, uHalo; uniform float uNoche;
      ${RUIDO}
      // Una mota redonda: hacia dónde se inclina (xy) y cuánto sobresale (z). Las vecinas se funden: con el corte seco parecía barro rajado.
      vec3 mota(vec2 p) { vec2 i = floor(p), e = vec2(0.); float t = 0., h = 0.; for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = i + vec2(x,y), q = p - g - .5 - (azar2(g) - .5)*.7; float k = exp(-7.5*dot(q,q)); t += k; e += q*k; h += k*k; } return vec3(e/t, clamp(h/t*1.15, 0., 1.)); }
      void main(){
        // (873) Los bultos chicos: motas redondas de dos tamaños, cada una con su cara de sol y su hueco. Las bolas solas se veían como globos.
        vec3 v0 = normalize(vP - cameraPosition), n = vN; vec2 r1 = vR.xy + vR.z*.35; vec3 m1 = mota(r1*.030), m2 = mota(r1*.078 + 5.); float b1 = fbm(vR.xy*.021 + vR.z*.004), hue = m1.z*.62 + m2.z*.38;
        n = normalize(n + vec3(m1.xy*1.25 + m2.xy*.80, .0) + vec3((b1 - .47)*.5, 0., 0.));
        float l = dot(n, normalize(uLuzDe + vec3(0., .25, .2)))*.5 + .5, alto = smoothstep(.02, .66, vAlza + (b1 - .47)*.35 + (hue - .5)*.18);
        // Arriba le da el sol; la panza queda fría, y entre mota y mota se guarda la sombra.
        vec3 c = mix(uNubeS*mix(vec3(.80,.86,1.0), vec3(1.), alto), uNube, smoothstep(.34, .78, l)*(.12 + .88*alto)); c *= mix(.93, 1.03, smoothstep(.15, .75, hue));
        // (872) El borde encendido del lado del sol o de la luna, más vivo cuanto más cerca le queda.
        vec3 v = v0, s = uSolVista - v*dot(uSolVista, v); float lejos = acos(clamp(dot(uSolVista, v), -1., 1.)), canto = 1. - abs(dot(normalize(vN), v));
        float filo = smoothstep(.05, .9, dot(normalize(vN), s/max(length(s), .001)))*smoothstep(.30, .95, canto);
        c = mix(c, mix(uNieblaSol, uHalo, .5)*1.12, filo*mix(.34, .95, exp(-lejos*3.2))*mix(1., .5, uNoche));
        c = mix(c, uNieblaSol, .16*smoothstep(.55, 1., l));
        // El pie se deshace en la bruma.
        c = mix(uNiebla, c, .30 + .66*smoothstep(-.05, .42, vAlza));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  banco.frustumCulled = false;
  masLigeroEnElAgua(banco, [fina.length, basta.length], [0, fina.length]);
  // [px, py, distancia, ancho, alto, semilla, cuerpo]
  const L = [[840, 124, 1500, 620, 60, 5, 0.5], [1560, 52, 1500, 700, 74, 6, 0.42], [250, 26, 1500, 640, 66, 7, 0.36], [2350, 90, 1500, 700, 70, 8, 0.42]];
  const q = new T.PlaneGeometry(1, 1), gv = new T.InstancedBufferGeometry();
  gv.index = q.index;
  gv.setAttribute('position', q.attributes.position);
  gv.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([px, py, d]) => rayo(px, py, d).toArray())), 3));
  gv.setAttribute('dato', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([, , d, w, h, s, c]) => [(w / F) * d, (h / F) * d, s, c])), 4));
  gv.instanceCount = L.length;
  const velos = new T.Mesh(gv, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UN, uSolVista: U.uSolVista },
    vertexShader: 'attribute vec3 en; attribute vec4 dato; varying vec2 vQ; varying vec3 vVe; flat varying vec4 vDato; uniform float uTiempo; void main(){ vQ = position.xy; vDato = dato; vec3 c = en; c.x += sin(uTiempo*.008 + dato.z*2.)*30.; vec4 p = modelViewMatrix*vec4(c, 1.); p.xy += position.xy*dato.xy*vec2(1.15, 1.35); vVe = p.xyz*mat3(viewMatrix); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vQ; varying vec3 vVe; flat varying vec4 vDato; uniform vec3 uNube, uNubeS, uSolVista; uniform float uTiempo;
      ${RUIDO}
      void main(){
        // Vetas finas que se deshacen hacia los lados.
        vec2 q = vQ; float s = -vDato.z, w = ruido(vec2(q.x*3. + s, 1.7))*.5 - .25, y = q.y + w*.5 + q.x*.12;
        float k = fbm(vec2(q.x*4.2 + s*3. + uTiempo*.003, y*9. + s)), h = smoothstep(.40, .74, k + .34*(1. - abs(y)*2.6));
        float b = smoothstep(.5, .12, abs(q.x))*smoothstep(.46, .08, abs(y));
        gl_FragColor = vec4(mix(uNube, uNubeS, .18), h*b*vDato.w*smoothstep(.035, .13, acos(clamp(dot(normalize(vVe), uSolVista), -1., 1.)))); // delante del sol se deshace: cruzado por una veta, el disco se veía rayado (873)
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  velos.frustumCulled = false;
  velos.renderOrder = -9;
  G.add(banco, velos);
  return G;
}
