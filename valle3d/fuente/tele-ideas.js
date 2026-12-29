// (803, 804) Dos escenas de la tele que no cuentan ningún dato nuevo y dan gusto de ver: «Cuesta abajo», lo que se escapa de la cumbre y baja rodando todo el camino; y «Una luz por cada semana», los
// faroles que de noche sueltan su luz y dibujan algo en el cielo. Las corre tele-viva.js, con lo que presta el valle (`v`).
import * as T from 'three';
import { CIELO, LETRAS } from './aire-viva.js';
import { BAJADAS } from './bajada-plano.js';
import { U } from './materiales.js';
import { quienHay, ruta } from './recuerdo-ruta.js';
import { rueda } from './rueda-viva.js';
import { altura, enLargo, largos, rumbo } from './terreno.js';
import { arranca, mezcla, paso, semilla, tope } from './util.js';

const { abs, cos, floor, max, min, PI, sin, sqrt } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>', L = largos.at(-1);

// ── «Cuesta abajo» ──
/** Los segundos: cuándo echa a rodar, cuándo llega y cuándo acaba todo. */
export const BAJADA = { sale: 5.6, llega: 27, mira: 34.6, fin: 40 };
const ARRIBA = L - 5;
/** Por dónde va a los `t` segundos: los metros de camino, y de 0 a 1 lo que lleva. */
const lleva = (t) => { const u = tope((t - BAJADA.sale) / (BAJADA.llega - BAJADA.sale)); return arranca(u, 0.16, 0.2); };
export const porDonde = (t, abajo) => mezcla(ARRIBA, abajo, lleva(t));
/** El salto por encima de «Tú», que va en el metro `tuS`: dura lo mismo en un camino corto que en uno largo. */
const SALTO = max(9.5, (L / (BAJADA.llega - BAJADA.sale)) * 1.1);

const porEncima = (s, tuS) => { const d = (s - tuS) / SALTO; return abs(d) < 1 ? 11.4 * (1 - d * d) : 0; };
/** De dónde se mira: a la redonda de lo que rueda, `giro` a un lado o al otro, `lejos` y `alto`. */
export const desdeDonde = (p, giro, lejos, alto) => [p.x + sin(giro) * lejos, p.y + alto, p.z + cos(giro) * lejos];
/** La cámara va por lo medido en su mapa (bajada-plano.js): en todo el camino se ve lo que rueda, y nada se le pone delante. `plan`, dónde se para y sus tomas: [segundo, giro, lejos, alto]. */
export function rutaDeLaBajada(as, casa, { abajo, tomas }, tuS = -99) {
  const P = BAJADA, l = [casa.p.toArray(), casa.o.toArray(), casa.fov, casa.aire], ancho = as < 1.2 ? 1.5 : 1, puntos = [[0, ...l], [1.2, ...l]];
  for (const [t, giro, lejos, alto] of tomas) {
    const { p } = enLargo(porDonde(t + (t < P.llega ? 0.35 : 0), abajo)), k = lleva(t), fin = t > P.llega, salta = fin ? 0 : 0.62 * porEncima(porDonde(t + 0.1, abajo), tuS); // con el salto, la mirada sube
    puntos.push([t, desdeDonde(p, giro, lejos * ancho, alto), [p.x, p.y + (fin ? 2.2 : 1.8) + salta, p.z], fin ? 32 : mezcla(36, 33, k), 0.2]);
  }
  puntos.push([P.fin - 1, ...l], [P.fin, ...l]);
  return ruta(puntos, P.fin, 0.7);
}
/** Dónde se para, de los sitios medidos: donde nadie esté en medio ni debajo. La gente va y viene, así que se mira en ese momento. `marcas`: los metros donde hay una señal de piedra de una etapa, que cambian con el libro; si una le queda a los pies, se corre lo justo. */
export function sinNadieEnMedio(e, as, casa, tuS, marcas = []) {
  const gente = quienHay(e), p = new T.Vector3(), a = new T.Vector3(), cam = new T.PerspectiveCamera(32, as, 0.5, 900);
  let mejor = null;
  for (const [i, medido] of BAJADAS.entries()) {
    const corre = [0, 1, -1, 2, -2, 3, -3, 4, -4].find((d) => marcas.every((s) => abs(s - medido.abajo - d) > 3.3)) ?? 0, plan = { ...medido, abajo: max(3, medido.abajo + corre) };
    const via = rutaDeLaBajada(as, casa, plan, tuS);
    let nota = i * 0.4;
    for (let t = BAJADA.sale + 9; t < BAJADA.mira; t += 0.7) {
      const s = porDonde(min(t, BAJADA.llega), plan.abajo), q = via(t).p, quieto = t > BAJADA.llega;
      p.copy(enLargo(s).p).setY(enLargo(s).p.y + 1.8);
      if (quieto) { cam.position.copy(q); cam.fov = via(t).fov; cam.lookAt(via(t).o); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
      for (const g of gente) {
        const plano = Math.hypot(g.x - p.x, g.z - p.z);
        if (plano < 4.4) nota += (4.4 - plano) * (quieto ? 1.5 : 0.7); // encima de alguien, o pegado
        // De pie, con sus globos o su escalera: tapa hasta ocho metros de alto.
        const x = p.x - q.x, z = p.z - q.z, k = ((g.x - q.x) * x + (g.z - q.z) * z) / (x * x + z * z), r = Math.hypot(q.x + x * k - g.x, q.z + z * k - g.z);
        if (k > 0.03 && k < 0.94 && r < 4 && q.y + (p.y - q.y) * k < g.y + 7.5) nota += (4 - r) * (quieto ? 1.6 : 1);
        // Ni nadie a medias en el borde mientras la cámara se queda.
        if (quieto && g.distanceTo(q) < 42) { a.copy(g).setY(g.y + 1.6).project(cam); const w = 2.6 / (g.distanceTo(q) * Math.tan((cam.fov * PI) / 360)); if (a.z < 1 && abs(a.y) < 1 + w && abs(abs(a.x) - 1) < w / as) nota += 0.8; else if (a.z < 1 && abs(a.x) < 1 && abs(a.y + 1) < w) nota += 0.8; }
      }
    }
    if (!mejor || nota < mejor.nota) mejor = { ...plan, nota };
  }
  return mejor;
}

/** El polvo que levanta, y el estallido de cuando llega. */
function polvo(altoPunto, color) {
  const N = 130, az = semilla(77), g = new T.BufferGeometry(), de = new T.BufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage), va = new T.BufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute('de', de);
  g.setAttribute('va', va);
  for (let i = 0; i < N; i++) de.setW(i, -99);
  const u = { uAlto: altoPunto, uT: { value: 0 }, uC: { value: new T.Color(color) } }, m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...u },
    vertexShader: `attribute vec4 de, va; uniform float uT, uAlto; varying float vA;
      void main(){ float v = (uT - de.w)/va.w; vec3 p = de.xyz + va.xyz*v*(1.6 - .6*v) - vec3(0., 1.6*v*v, 0.); vA = step(0., v)*step(v, 1.)*smoothstep(0., .08, v)*(1. - v)*(1. - v); vec4 q = modelViewMatrix*vec4(p, 1.);
        gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*(.5 + 1.5*v)*(.5 + .5*fract(va.x*17.3))/-q.z, 1., 160.); }`,
    fragmentShader: `varying float vA; uniform vec3 uC; uniform float uNoche; void main(){ float r = length(gl_PointCoord*2. - 1.); gl_FragColor = vec4(uC*mix(1., .5, uNoche), smoothstep(1., .25, r)*vA*.75); ${FIN} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 22;
  m.layers.set(1);
  let n = 0;
  return Object.assign(m, {
    reloj(t) { u.uT.value = t; },
    /** Suelta `k` motas en `p`, hacia atrás de `rum`, con `brio`. */
    suelta(p, y, rum, k, t, brio = 1, dura = 0.9) {
      for (let i = 0; i < k; i++, n = (n + 1) % N) { const a = brio > 2 ? az() * 2 * PI : rum + PI + (az() - 0.5) * 1.6, f = (0.7 + 1.6 * az()) * brio; de.setXYZW(n, p.x + (az() - 0.5) * 0.8, y + 0.2 + az() * 0.4, p.z + (az() - 0.5) * 0.8, t); va.setXYZW(n, sin(a) * f, (0.8 + 1.4 * az()) * sqrt(brio) * (brio > 2 ? 1.6 : 1), cos(a) * f, dura * (0.7 + 0.6 * az())); }
      de.needsUpdate = va.needsUpdate = true;
    },
  });
}

/** @param {any} v @param {{ alFin?: () => void }} op */
export function cuestaAbajo(v, { alFin }) {
  const P = BAJADA, elegido = sinNadieEnMedio(v.e, v.as, v.casa(), v.hoy, v.marcas), ABAJO = elegido.abajo, via = rutaDeLaBajada(v.as, v.casa(), elegido, v.hoy), q = rueda(), nube = polvo(v.altoPunto, q.polvo), p = new T.Vector3(), tuS = v.hoy, faroles = v.faroles.todos();
  // El trazo de arriba abajo, cada metro: por ahí se tiende el hilo.
  const cosas = q.alista?.(Array.from({ length: floor(ARRIBA - ABAJO) }, (_, i) => enLargo(ARRIBA - i).p)) ?? [];
  q.grupo.traverse((o) => { o.layers.set(1); });
  v.e.add(q.grupo, nube);
  v.compila([q.grupo, nube]);
  q.quita();
  let t = 0, antes = ARRIBA, salto = false, llego = false, aire = 0, corta = null;
  void cosas;
  const guarda = () => { q.grupo.removeFromParent(); nube.removeFromParent(); for (const o of [q.grupo, nube]) o.traverse((h) => h.geometry?.dispose()); nube.material.dispose(); };
  /** Lo que se alza: un salto por encima de «Tú», y los brincos chicos de las curvas. */
  const alza = (s, r) => { const brinco = sin(s * 0.42 + 1.3) * sin(s * 0.17); return max(porEncima(s, tuS), q.salta * max(0, brinco - 0.35) * r); };
  return {
    elegido, get pose() { return via(t); }, lleva: false, get t() { return t; },
    corta(ya) { corta ??= { t: 0, ya }; },
    va(dt) {
      if (corta) { guarda(); v.sigue(null, false); corta.ya?.(); return true; }
      t += dt;
      nube.reloj(t);
      if (t >= P.sale - 0.05 && !llego) {
        const s = porDonde(t, ABAJO), k = lleva(t), r = q.radio(k), d = antes - s, rum = rumbo(tope(s, 2, L - 2), 1.6) + PI, y = enLargo(s).p.y + q.piso, h = alza(s, r), brota = paso(P.sale - 0.05, P.sale + 0.5, t);
        p.copy(enLargo(s).p);
        p.y = y + r + h;
        q.rueda(p, rum, d, r * mezcla(0.4, 1, brota), k);
        // Al pasar, cada farol da un guiño; y el polvo solo cuando pisa.
        for (const f of faroles) if (f.s <= antes && f.s > s && f.luz) v.faroles.aviva(f.i, v.reloj, 0.8);
        if (aire > 0.25 && h < 0.05) nube.suelta(p, y, rum, 9, t, 1.5);
        else if (h < 0.05 && d > 0.02) nube.suelta(p, y, rum, 1, t, min(1.2, 0.25 + d * 3));
        aire = h;
        // Lo ve venir y brinca de gusto cuando le pasa por encima.
        if (!salto && s < tuS + 13) { salto = true; v.toca(); }
        antes = s;
        if (t >= P.llega) { llego = true; }
      }
      if (llego) {
        const w = t - P.llega, c = via(min(t, P.mira)).p, y = enLargo(ABAJO).p.y + q.piso;
        p.copy(enLargo(ABAJO).p);
        q.remata(w, p, y, Math.atan2(c.x - p.x, c.z - p.z));
        if (w > 0.55 && w - dt <= 0.55) nube.suelta(p, y + 1, 0, q.texto === 'nieve' ? 90 : 14, t, q.texto === 'nieve' ? 4.6 : 1.4, 1.5);
      }
      if (t >= P.fin) { guarda(); v.sigue(null, false); alFin?.(); return false; }
      return true;
    },
  };
}

// ── «Una luz por cada semana» ──
export const LUCES = { sube: 5, arma: 15.5, lee: 17, baja: 28.5, posa: 34.5, fin: 40 };
/** Reparte `n` puntos por el dibujo (`trazos`: listas de puntos de -1 a 1), a la misma distancia uno de otro. Los trazos que van `solos`, sin línea que los una, llevan más: si no, no se entienden. */
export function reparteEstrellas(trazos, n, solos = []) {
  const entre = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), largo = (l) => l.reduce((s, q, i) => (i ? s + entre(l[i - 1], q) : 0), 0), pesa = trazos.map((l, j) => largo(l) * (solos.includes(j) ? 3 : 1)), todo = pesa.reduce((a, b) => a + b, 0) || 1, sal = [];
  let van = 0, suma = 0;
  trazos.forEach((l, j) => {
    suma += pesa[j];
    const hasta = j === trazos.length - 1 ? n : Math.round((n * suma) / todo), k = hasta - van, cerrado = entre(l[0], l.at(-1)) < 1e-6, total = largo(l);
    for (let i = 0; i < k; i++) {
      let d = k === 1 && !cerrado ? total / 2 : (total * i) / (cerrado ? k : max(1, k - 1)), m = 1;
      while (m < l.length - 1 && d > entre(l[m - 1], l[m])) { d -= entre(l[m - 1], l[m]); m++; }
      const e = tope(d / (entre(l[m - 1], l[m]) || 1));
      sal.push([mezcla(l[m - 1][0], l[m][0], e), mezcla(l[m - 1][1], l[m][1], e)]);
    }
    van = hasta;
  });
  return sal;
}
/** El dibujo, con sus líneas finas, en un lienzo: se enseña cuando las luces ya están. */
function dibujo(trazos, sin) {
  const c = document.createElement('canvas'), n = c.width = c.height = 1024, k = c.getContext('2d');
  k.lineCap = k.lineJoin = 'round';
  if (CIELO.puntada) k.setLineDash([22, 18]);
  for (const [w, a] of [[16, 0.10], [8, 0.18], [3.4, 0.85]]) { k.lineWidth = w; k.strokeStyle = `rgba(255,255,255,${a})`; for (const [j, l] of trazos.entries()) { if (sin?.includes(j)) continue; k.beginPath(); for (const [i, [x, y]] of l.entries()) k[i ? 'lineTo' : 'moveTo']((x * 0.46 + 0.5) * n, (0.5 - y * 0.46) * n); k.stroke(); } }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
/** @param {any} v @param {(titulo: string, fecha: string, alto: any) => any} letras @param {{ semanas: number, alFin?: () => void }} op `semanas`: cuántas tuvieron compra */
export function luzPorSemana(v, letras, { semanas, alFin }) {
  const P = LUCES, as = v.as, casa = v.casa(), cielo = v.cielo(), n = min(520, semanas), az = semilla(49), con = v.faroles.todos().filter((q) => q.luz), alto = v.faroles.vidrio;
  const lista = (q) => [q.p.toArray(), q.o.toArray(), q.fov, 0.5], F = { p: cielo.p.clone().add(new T.Vector3(0, 1.2, -5)), o: cielo.o.clone().add(new T.Vector3(CIELO.corre ?? 0, CIELO.alza ?? 0, 0)), fov: cielo.fov };
  const via = ruta([[0, ...lista(casa)], [1.2, ...lista(casa)], [P.sube + 1.5, casa.p.clone().lerp(F.p, 0.4).add(new T.Vector3(-3, -2, -8)).toArray(), casa.o.clone().lerp(F.o, 0.25).toArray(), casa.fov, 0.5], [P.arma, F.p.clone().add(new T.Vector3(-2.2, 0, 0)).toArray(), F.o.toArray(), F.fov, 0.5], [P.baja, F.p.clone().add(new T.Vector3(2.2, 0.8, -3)).toArray(), F.o.toArray(), F.fov, 0.5], [P.fin - 1.4, ...lista(casa)], [P.fin, ...lista(casa)]], P.fin, 1);
  // El dibujo queda lejos, detrás de la montaña, de cara a la cámara.
  const lejos = 250, tan = Math.tan((F.fov * PI) / 360), [cx, cy, R] = as < 1.2 ? [0, 0.42, 0.42 * as] : CIELO.sitio, G = new T.Group(), mira = new T.Object3D();
  mira.position.copy(F.p);
  mira.lookAt(F.p.clone().multiplyScalar(2).sub(F.o));
  G.quaternion.copy(mira.quaternion);
  G.position.set(cx * tan * as * lejos, cy * tan * lejos, -lejos).applyQuaternion(mira.quaternion).add(F.p);
  G.scale.setScalar(R * tan * lejos);
  G.updateMatrixWorld(true);
  const estrellas = reparteEstrellas(CIELO.trazos, n, CIELO.solas), de = new Float32Array(n * 3), a = new Float32Array(n * 3), k = new Float32Array(n * 4), w = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const f = con.length ? con[con.length >= n ? con.length - n + i : floor((i * con.length) / n)] : null, p = f ? w.set(f.x, f.y + alto, f.z) : w.copy(enLargo((i / n) * v.hoy).p).setY(enLargo((i / n) * v.hoy).p.y + 1.6);
    p.toArray(de, i * 3);
    // La primera semana es la primera estrella del dibujo: se arma en el orden en que pasó.
    w.set(estrellas[i][0], estrellas[i][1], 0).applyMatrix4(G.matrixWorld).toArray(a, i * 3);
    k.set([n > 1 ? i / (n - 1) : 0, az(), az(), az()], i * 4);
  }
  const baja = new Float32Array(n), ojo = CIELO.guino, g = new T.BufferGeometry(), u = { uBaja: { value: new T.Vector3(0, 1, 0).transformDirection(G.matrixWorld).multiplyScalar(G.scale.x) }, uAlto: v.altoPunto, uT: { value: 0 }, uC: { value: new T.Vector3(...CIELO.chispa) } };
  g.setAttribute('position', new T.BufferAttribute(de, 3));
  g.setAttribute('a', new T.BufferAttribute(a, 3));
  // El guiño: las estrellas de ese ojo bajan o suben hasta su mitad, y queda una rayita.
  if (ojo) for (let i = 0; i < n; i++) if (Math.hypot(estrellas[i][0] - ojo[0], estrellas[i][1] - ojo[1]) < ojo[2] * 1.5) baja[i] = (ojo[1] - estrellas[i][1]) * 0.9 - 0.02;
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  g.setAttribute('k2', new T.BufferAttribute(baja, 1));
  // Cada luz: sube derecho, hace su curva y llega; se queda titilando; y vuelve a caer, despacio, en su farol.
  const luces = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...U, ...u }, defines: { CHICA: (n > 160 ? 4.4 : 6.6).toFixed(1) },
    vertexShader: `attribute vec3 a; attribute vec4 k; attribute float k2; uniform vec3 uBaja; uniform float uT, uAlto; varying float vA, vN;
      vec3 vuelo(vec3 o, vec3 d, float e, float s){ vec3 c1 = o + vec3((k.y - .5)*16., 24. + 16.*k.z, 8. + 8.*k.w), c2 = mix(o, d, .72) + vec3((k.z - .5)*46.*s, 14.*s, 30.); float i = 1. - e; return i*i*i*o + 3.*i*i*e*c1 + 3.*i*e*e*c2 + e*e*e*d; }
      void main(){ float sube = clamp((uT - ${P.sube.toFixed(1)} - k.x*4.6 - k.w*.5)/5.0, 0., 1.), baja = clamp((uT - ${P.baja.toFixed(1)} - k.y*1.6)/4.2, 0., 1.);
        float e = sube*sube*(3. - 2.*sube), f = baja*baja*(3. - 2.*baja); vec3 p = f > 0. ? vuelo(position, a, 1. - f, -.4) : vuelo(position, a, e, 1.);
        p += (1. - e)*e*4.*vec3(sin(uT*2.1 + k.z*20.), 0., cos(uT*1.7 + k.y*20.))*1.4;
        float alla = e*(1. - f), nace = smoothstep(0., .06, sube)*(1. - smoothstep(.93, 1., baja)), titila = .74 + .26*sin(uT*(1.4 + 2.2*k.y) + k.z*30.); p += uBaja*k2*alla*(smoothstep(22., 22.25, uT)*(1. - smoothstep(22.75, 23.05, uT)) + smoothstep(24.6, 24.8, uT)*(1. - smoothstep(25.0, 25.25, uT)));
        vA = nace*mix(1., titila, alla); vN = k.y; vec4 q = viewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*mix(1.6, CHICA*(.8 + .4*k.w), alla)/-q.z, 3., 90.); }`,
    fragmentShader: `varying float vA, vN; uniform vec3 uC; void main(){ vec2 q = abs(gl_PointCoord*2. - 1.); float r = length(q), n = smoothstep(.26, .07, r), h = pow(max(1. - r, 0.), 3.), cruz = exp(-(q.x + q.y + q.x*q.y*26.)*4.6); gl_FragColor = vec4((mix(uC, vec3(1.), n*.75)*n + uC*(h*.34 + cruz*.5))*vA, 1.); ${FIN} }`,
  }));
  const tela = dibujo(CIELO.trazos, CIELO.solas), raya = { uVa: { value: 0 }, uM: { value: tela } }, hoja = new T.Mesh(new T.PlaneGeometry(2 / 0.92, 2 / 0.92), new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...raya, uC: u.uC },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform sampler2D uM; uniform float uVa; uniform vec3 uC; void main(){ float a = texture2D(uM, vU).a; gl_FragColor = vec4(uC*a*uVa*.5, 1.); ${FIN} }`,
  }));
  const letra = letras('Una luz por cada semana', `${n} ${n === 1 ? 'semana' : 'semanas'} con compra`, v.altoPunto), sale = Array.from({ length: 30 }, (_, i) => G.localToWorld(new T.Vector3(cos(i) * 0.8, sin(i * 1.7) * 0.8, 0)));
  letra.coloca(F, as, as < 1.2 ? [0, -0.02] : CIELO.letras, as < 1.2 ? 0.9 : CIELO.medio, 120, sale);
  letra.pon(0, 0);
  hoja.renderOrder = 77;
  luces.renderOrder = 78;
  for (const o of [hoja, luces]) { o.frustumCulled = false; o.layers.set(1); }
  G.add(hoja);
  v.e.add(G, luces, letra);
  v.compila([G, luces, letra]);
  let t = 0, corta = null;
  const posadas = new Set(), guarda = () => { letra.destruye(); tela.dispose(); for (const o of [hoja, luces]) { o.geometry.dispose(); o.material.dispose(); } G.removeFromParent(); luces.removeFromParent(); };
  return {
    get pose() { return via(t); }, lleva: false, get t() { return t; },
    corta(ya) { corta ??= { ya }; },
    va(dt) {
      if (corta) { guarda(); v.sigue(null, false); corta.ya?.(); return true; }
      t += dt;
      u.uT.value = t;
      raya.uVa.value = paso(P.arma - 1.6, P.arma + 1.2, t) * (1 - paso(P.baja - 0.6, P.baja + 0.8, t));
      letra.pon(LETRAS.tela ? tope((t - P.lee) / 3) : paso(0, 1, (t - P.lee) / 3), LETRAS.tela ? tope((t - P.baja + 1) / 1.7) : paso(P.baja - 1, P.baja + 0.7, t), t);
      // La que se posa prende su farol un rato.
      for (let i = 0; i < n; i++) if (!posadas.has(i) && t > P.sube + k[i * 4] * 4.6 + k[i * 4 + 3] * 0.5 - 0.1 && con[i] && n <= con.length) { posadas.add(i); v.faroles.aviva(con[con.length - n + i].i, v.reloj, 1); }
      if (t > P.baja + 3.4) for (let i = 0; i < n; i++) if (posadas.has(i) && t > P.baja + k[i * 4 + 1] * 1.6 + 4 && con[i]) { posadas.delete(i); posadas.add(-1 - i); v.faroles.aviva(con[con.length - n + i].i, v.reloj, 1.4); }
      if (t >= P.fin) { guarda(); v.sigue(null, false); alFin?.(); return false; }
      return true;
    },
  };
}
