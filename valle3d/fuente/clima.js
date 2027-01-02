// El tiempo del valle: lluvia con sus salpicaduras, charcos que se secan, arcoíris, hojas al viento y mar de niebla. Lo que toca lo dice
// el calendario de la app (`cielo.js: tiempo`), nunca el tiempo real. Aquí cada cosa entra y se va poco a poco.
import * as T from 'three';
import { F, HORIZONTE, rayo } from './encuadre.js';
import { UC, UN } from './cielo.js';
import { AGUA } from './terreno.js';
import { goteras } from './detalles.js';
import { pajaros, vapor } from './escampa.js';
import { RUIDO, U } from './materiales.js';
import { PISO } from './pueblo.js';
import { frente } from './tormenta.js';
import { semilla, tope } from './util.js';

const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** La lluvia que cae delante de todo: tres cortinas, de lejos a cerca, en la propia pantalla. */
function cortina(caja) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, ...UN, uCaja: caja },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uLluvia, uTiempo; uniform vec2 uCaja; uniform vec3 uNube;
      float azar(vec2 p){ p = fract(p*vec2(.1031, .1147)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.x*61.7); }
      // Cada columna lleva sus gotas, con su paso y su largo. \`px\`: cuánto mide un píxel dentro de la columna.
      float gotas(vec2 p, float cols, float alto, float vel, float grueso, float s){
        p.x += p.y*.13; float x = p.x*cols, c = floor(x), r = azar(vec2(c + 7., s)), y = p.y*alto + uTiempo*vel*(.85 + r*.3) + r*31., k = floor(y), q = azar(vec2(c + s*3.1, k + 11.));
        float largo = mix(.20, .46, azar(vec2(k, c + 5.))), f = fract(y)/largo, px = cols/uCaja.y;
        float d = abs(fract(x) - .5 - (q - .5)*.7);
        return smoothstep(grueso*px*1.6, grueso*px*.4, d)*step(f, 1.)*f*(1. - f)*4.*step(q, uLluvia*.55);
      }
      void main(){
        vec2 p = vQ*vec2(uCaja.x/uCaja.y, 1.);
        float a = gotas(p, 74., 5.5, 7.5, .8, 1.)*.20 + gotas(p, 44., 3.6, 6.6, 1.2, 2.)*.26 + gotas(p, 19., 2.1, 5.2, 1.9, 3.)*.24;
        // Más lejos, la lluvia es solo un velo que ondea.
        a += .05*uLluvia*(.6 + .4*sin(p.x*3. + p.y*1.4 + uTiempo*.7));
        gl_FragColor = vec4(mix(uNube, vec3(1.), .55), a*uLluvia);
        ${FIN}
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 60;
  return m;
}
/** Cada gota que cae al suelo o al agua: un anillo que se abre y se va. */
function salpicaduras(alto) {
  const az = semilla(41), p = [], k = [], n = 760;
  for (let i = 0; i < n; i++) {
    // La plaza, la laguna y el agua de delante.
    const [x0, x1, z0, z1, y] = i < 430 ? [-57, -17, 98, 115, PISO + 0.05] : i < 600 ? [-2, 66, 96, 128, AGUA + 0.06] : [-16, 60, 60, 98, AGUA + 0.06];
    p.push(x0 + az() * (x1 - x0), y, z0 + az() * (z1 - z0));
    k.push(az(), az(), y > AGUA + 0.1 ? 0 : 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('k', new T.BufferAttribute(new Float32Array(k), 3));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uAlto: alto },
    vertexShader: `attribute vec3 k; uniform float uTiempo, uAlto, uLluvia; varying float vL, vA; void main(){
      float t = uTiempo*(1.3 + k.x*.7) + k.y*9., v = floor(t); vL = fract(t); vec3 p = position + vec3(sin(v*12.9 + k.x*40.), 0., cos(v*7.7 + k.y*40.))*1.6;
      vA = step(k.x, uLluvia)*(1. - vL)*mix(.75, .55, k.z); vec4 q = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*mix(.34, .62, k.z)/-q.z, 2., 60.); }`,
    fragmentShader: `varying float vL, vA; void main(){ vec2 q = (gl_PointCoord*2. - 1.)*vec2(1., 2.3); float r = length(q), a = smoothstep(.16, .02, abs(r - vL*.86)) + smoothstep(.2, .0, length(q + vec2(0., .55*(1. - vL))))*step(vL, .4);
      gl_FragColor = vec4(vec3(.93, .98, 1.), clamp(a, 0., 1.)*vA); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 24;
  return m;
}
/** Los charcos de la plaza: reflejan el cielo, tiemblan con la lluvia y se encogen al secarse. [x, z, ancho, fondo, giro] */
const CHARCOS = [[-30.6, 107.2, 2.6, 1.15, 0.2], [-38.6, 105.6, 2.1, 0.9, -0.3], [-45.6, 110.4, 2.3, 0.95, 0.1], [-25.4, 103.4, 1.5, 0.7, 0.4], [-34.4, 111.2, 1.7, 0.7, -0.1], [-49.4, 103.6, 1.4, 0.6, 0.2], [-22.6, 108.6, 1.9, 0.8, -0.2]];
function charcos(cuanto) {
  const p = [], q = [], ix = [], az = semilla(9);
  CHARCOS.forEach(([x, z, a, b, g], i) => {
    const n = 40, base = p.length / 3, f = [az() * 6, az() * 6];
    p.push(x, PISO + 0.035, z);
    q.push(0, i / CHARCOS.length, x, z);
    for (let k = 0; k < n; k++) {
      const t = (k / n) * 6.2832, r = 1 + 0.13 * Math.sin(t * 2 + f[0]) + 0.08 * Math.sin(t * 3 + f[1]), u = Math.cos(t) * a * r, v = Math.sin(t) * b * r;
      p.push(x + u * Math.cos(g) - v * Math.sin(g), PISO + 0.035, z + u * Math.sin(g) + v * Math.cos(g));
      q.push(1, i / CHARCOS.length, x, z);
      ix.push(base, base + 1 + ((k + 1) % n), base + 1 + k);
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
  g.setAttribute('q', new T.BufferAttribute(new Float32Array(q), 4));
  g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UC, ...UN, uCuanto: cuanto },
    vertexShader: 'attribute vec4 q; uniform float uCuanto; varying float vR; varying vec3 vP; void main(){ float s = smoothstep(q.y*.5, q.y*.5 + .5, uCuanto); vR = q.x; vec3 p = vec3(q.z, position.y, q.w) + (position - vec3(q.z, position.y, q.w))*s; vP = p; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }',
    fragmentShader: `varying float vR; varying vec3 vP; uniform vec3 c1, c2, c3, uNube, uNubeS; uniform float uTiempo, uLluvia, uNoche;
      ${RUIDO}
      float onda(vec2 p, float s){ vec2 i = floor(p), f = fract(p) - .5; float r = azar1(i + s), t = fract(uTiempo*1.4 + r), d = length(f - (azar2(i + s) - .5)*.4); return sin((d - t*.5)*42.)*smoothstep(.09, .0, abs(d - t*.5))*(1. - t); }
      void main(){
        float o = (onda(vP.xz*1.5, 1.) + onda(vP.xz*1.1 + 5.3, 2.))*uLluvia;
        vec3 v = normalize(vP - cameraPosition); float fr = pow(1. + v.y, 3.), n = ruido(vP.xz*vec2(.8, 2.6) + vec2(uTiempo*.05, uTiempo*.03));
        // El cielo del revés, con una nube que pasa y lo oscuro de las casas al fondo del charco.
        vec3 c = mix(c1*.72, c2, smoothstep(.2, .8, n*.5 + fr*.8)); c = mix(c, uNube, .55*smoothstep(.52, .70, ruido(vP.xz*vec2(.5, .8) + vec2(uTiempo*.03, 2.) + o*.1)));
        c = mix(c*.52, c, smoothstep(1., .55, vR)); c += o*.35 + .20*smoothstep(.86, .93, n)*(1. - uNoche*.5);
        c *= mix(1., .62, uNoche); float borde = smoothstep(1., .86, vR);
        // Alrededor, el suelo mojado.
        gl_FragColor = vec4(mix(vec3(.10, .07, .05), c, borde), mix(.30*smoothstep(1., .97, vR), .88, borde));
        ${FIN}
      }`,
  }));
  m.renderOrder = 6;
  return m;
}
/** El arcoíris, al fondo y detrás de la montaña; a veces, doble. */
function arcoiris(cuanto, doble) {
  const d = 1360, R = (770 / F) * d, m = new T.Mesh(new T.PlaneGeometry(R * 2.8, R * 1.5), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uCuanto: cuanto, uDoble: doble },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = vec2(position.x, position.y + 0.)/1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uCuanto, uDoble;
      vec3 tono(float t){ // de dentro (violeta) a fuera (rojo)
        vec3 a = vec3(.48,.30,.86), b = vec3(.25,.55,.98), c = vec3(.30,.86,.50), e = vec3(1.,.90,.35), f = vec3(1.,.58,.22), g = vec3(.98,.32,.30);
        t *= 5.; return t < 1. ? mix(a, b, t) : t < 2. ? mix(b, c, t - 1.) : t < 3. ? mix(c, e, t - 2.) : t < 4. ? mix(e, f, t - 3.) : mix(f, g, t - 4.);
      }
      void main(){
        vec2 q = vec2(vQ.x, vQ.y + ${(R * 0.75).toFixed(1)})/${R.toFixed(1)}; float r = length(q), u = clamp((r - .885)/.095, 0., 1.), w = clamp((1.215 - r)/.10, 0., 1.);
        float a = smoothstep(.0, .22, u)*smoothstep(1., .78, u)*.62, b = smoothstep(.0, .25, w)*smoothstep(1., .75, w)*.26*uDoble;
        // Por dentro el cielo queda un poco más claro; el pie se pierde en la bruma.
        float luz = .10*smoothstep(.90, .60, r)*step(r, .9)*smoothstep(.2, .8, r);
        vec3 c = mix(vec3(1.), tono(a > b ? u : w), step(.004, a + b)); float al = max(max(a, b), luz)*smoothstep(.0, .34, q.y)*smoothstep(1.32, 1.02, abs(q.x))*uCuanto;
        gl_FragColor = vec4(c, al);
        ${FIN}
      }`,
  }));
  m.position.copy(rayo(560, HORIZONTE - (770 * 0.75) + 40, d));
  m.renderOrder = -7;
  m.frustumCulled = false;
  return m;
}
/** Hojas que cruzan el valle con el viento: pocas con la brisa, un remolino con el frente. */
function hojas() {
  const n = 90, az = semilla(63), g = new T.InstancedBufferGeometry(), k = [], c = [], COL = ['#e39a2f', '#c8642a', '#8fae3e', '#f0c04c', '#6f9a3a'].map((x) => new T.Color(x));
  // Una hoja de cuatro caras, doblada por el nervio.
  g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, -1, 0.42, 0.16, -0.1, 0, 0, 1, -0.42, 0.16, -0.1]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { k.push(az(), az(), az(), i / n); c.push(...COL[Math.floor(az() * 5)].toArray()); }
  g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k), 4));
  g.setAttribute('c', new T.InstancedBufferAttribute(new Float32Array(c), 3));
  g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { ...U },
    vertexShader: `attribute vec4 k; attribute vec3 c; uniform float uTiempo, uViento; varying vec3 vC; varying float vS;
      mat3 gira(vec3 a){ vec3 s = sin(a), q = cos(a); return mat3(q.y*q.z, q.y*s.z, -s.y, s.x*s.y*q.z - q.x*s.z, s.x*s.y*s.z + q.x*q.z, s.x*q.y, q.x*s.y*q.z + s.x*s.z, q.x*s.y*s.z - s.x*q.z, q.x*q.y); }
      void main(){
        float vel = mix(.030, .075, uViento), u = fract(uTiempo*vel*(.7 + k.x*.6) + k.y), t = uTiempo*(1.6 + k.z*2.) + k.x*40.;
        vec3 p = vec3(mix(-120., 105., u), 3. + k.z*17. + sin(u*19. + k.x*9.)*2.4 + sin(t*.6)*.7, mix(58., 124., k.x) + cos(u*13. + k.y*8.)*3.);
        float s = .34*step(k.w, uViento*uViento)*smoothstep(0., .06, u)*smoothstep(1., .94, u);
        mat3 R = gira(vec3(t, t*.7 + k.y*6., t*.45)); vC = c; vS = .62 + .38*abs((R*vec3(0., 1., 0.)).y);
        gl_Position = projectionMatrix*viewMatrix*vec4(p + R*(position*s), 1.);
      }`,
    fragmentShader: `varying vec3 vC; varying float vS; uniform vec3 uLuz; uniform float uNoche; void main(){ gl_FragColor = vec4(vC*vS*mix(vec3(1.), uLuz, .5)*mix(1.05, .45, uNoche), 1.); ${FIN} }`,
  }));
  m.frustumCulled = false;
  return m;
}

/** Lo que dura cada cosa en entrar o irse, en segundos. */
const PASO = { gris: 5, lluvia: 5, viento: 6, charcos: 9, arco: 7, doble: 7, mar: 8, neblina: 12, vapor: 14, frente: 20, cortina: 9 };
export const CALMA = { gris: 0, lluvia: 0, viento: 0, charcos: 0, arco: 0, doble: 0, mar: 0, neblina: 0, vapor: 0, frente: 0, cortina: 0 };
/** (482) Por dónde viene la tormenta, de 0 a 1: con ella suben el gris y el viento. El gris va por escalones, que cada cambio rehace la luz. */
const viene = (v) => (v > 0 ? { frente: v, cortina: 1, gris: Math.round((0.3 + 0.6 * v) * 20) / 20, viento: 0.35 + 0.65 * v } : null);
/** @returns el grupo y `va(dt)`: acerca cada cosa a lo que toca y dice si la luz cambió. */
export function clima() {
  const G = new T.Group(), alto = { value: 900 }, caja = { value: new T.Vector2(1, 1) }, u = { charcos: { value: 0 }, arco: { value: 0 }, doble: { value: 0 }, gotea: { value: 0 }, vapor: { value: 0 } };
  const hoy = { ...CALMA }, meta = { ...CALMA };
  const llueve = new T.Group(), ch = charcos(u.charcos), arco = arcoiris(u.arco, u.doble), hj = hojas(), go = goteras(alto, u.gotea), va = vapor(u.vapor), av = pajaros(), fr = frente();
  llueve.add(cortina(caja), salpicaduras(alto));
  G.add(llueve, ch, arco, hj, go, va);
  G.traverse((h) => h.layers.set(1));
  // (936) Las gotas necesitan sus atributos para compilar la variante correcta.
  // Del clima oculto, solo el frente estrena otro programa en el reflejo.
  go.userData.antesDeCompilar = go.cuelga;
  for (const o of fr.children) o.userData.preparaEspejo = true;
  G.add(av, fr); // el frente también se refleja en el lago
  G.userData.lejos = [llueve.children[0], arco, fr]; // lo que solo tiene sentido con el cielo detrás (622)
  arco.layers.set(0); // el arcoíris sí se refleja en el agua
  const deja = () => {
    U.uLluvia.value = hoy.lluvia; U.uMojado.value = Math.max(hoy.lluvia, hoy.charcos * 0.55); U.uViento.value = hoy.viento; U.uMar.value = hoy.mar; U.uNeblina.value = hoy.neblina; UC.uGris.value = hoy.gris;
    for (const k of ['charcos', 'arco', 'doble']) u[k].value = hoy[k];
    // Los tejados siguen goteando mientras quedan charcos, cada vez menos.
    u.gotea.value = Math.max(hoy.lluvia, hoy.charcos * 0.6); go.visible = u.gotea.value > 0.02; if (go.visible) go.cuelga();
    fr.userData.va(hoy.frente, hoy.cortina);
    u.vapor.value = hoy.vapor; va.visible = hoy.vapor > 0.01;
    llueve.visible = hoy.lluvia > 0.01; ch.visible = hoy.charcos > 0.01; arco.visible = hoy.arco > 0.01; hj.visible = hoy.viento > 0.1;
  };
  deja();
  return Object.assign(G, {
    hoy,
    /** Lo que toca ahora; `deUna`, sin transición. La neblina la lleva `amanece`, porque cambia con los minutos. */
    pon(t = {}, deUna = false) {
      Object.assign(meta, CALMA, { neblina: meta.neblina, frente: t.lluvia ? 1 : meta.frente, cortina: t.lluvia ? 0.55 : 0 }, t, viene(t.frente));
      // Quedan charcos y ya no llueve: el suelo caliente suelta vapor.
      meta.vapor = t.vapor ?? (meta.charcos > 0.6 && !meta.lluvia ? 1 : 0);
      if (deUna) { Object.assign(hoy, meta); deja(); }
    },
    /** Los zanates: están mientras quedan charcos y no llueve. `de`: { deUna, lleva } (escampa.js). */
    aves(t, dt, dia, de) { av.mueve(t, dt, dia && meta.charcos > 0.6 && !meta.lluvia && hoy.lluvia < 0.12, de); },
    posados: () => av.posados(),
    amanece(v) { meta.neblina = meta.lluvia ? 0 : v; },
    /** Cambia con los minutos. Cuando ya llueve queda un velo sobre el lago; al escampar, se va. */
    acerca(v) {
      if (v > 0 && hoy.cortina < 0.01) hoy.frente = v; // nace donde va, no donde quedó la de ayer
      Object.assign(meta, viene(v));
    },
    va(dt) {
      const gris = hoy.gris;
      let cambia = false;
      for (const k in meta) if (hoy[k] !== meta[k]) {
        hoy[k] = Math.abs(meta[k] - hoy[k]) < 0.004 ? meta[k] : hoy[k] + Math.sign(meta[k] - hoy[k]) * Math.min(dt / PASO[k], Math.abs(meta[k] - hoy[k]));
        hoy[k] = tope(hoy[k]);
        cambia = true;
      }
      if (cambia) deja();
      return gris !== hoy.gris;
    },
    mide(an, al, dpr) { caja.value.set(an, al); alto.value = (al * dpr) / 2; },
  });
}
