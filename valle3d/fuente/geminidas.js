// (532) Las noches de las Gemínidas, el 13 y el 14 de diciembre: cruzan estrellas fugaces y los tres de la cumbre bajan al prado, se acuestan en una
// manta y las cuentan. Cada cuanto pasa una grande, y uno la señala. Salen del reloj: a la misma hora, en todos los aparatos cruza la misma.
import * as T from 'three';
import { arma } from './enseres.js';
import { entre as funde } from './camina.js';
import { halos } from './camino.js';
import { TOMA as V } from './gestos.js';
import { BAJADA } from './mundo.js';
import { altura, enLargo, largos } from './terreno.js';
import { sombras } from './vida.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';
import { CIELO } from './visitas.js';

const L = largos.at(-1), { sin, cos, PI, abs, atan2, max, min, sign, floor } = Math;

// ── Las estrellas fugaces ──
/** Cada cuántos segundos cruza una de cada fila; todos dividen la hora, para que el reloj dé la vuelta sin saltos. La última fila es la de las grandes. */
const CADA = [5, 8, 9, 12, 15, 20, 36], GRANDE = CADA.length - 1, N = CADA.length;
/** El punto del que parecen salir todas, en la pantalla: por encima de la cumbre. */
const RADIANTE = [0.36, 1.3];
/** La grande de ahora: cuál es y cuántos segundos hace que cruzó. */
export const grande = (s) => ({ k: floor(s / CADA[GRANDE]), u: s - floor(s / CADA[GRANDE]) * CADA[GRANDE] });
export function fugaces() {
  const p = [], ix = [], M = 10;
  for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) { p.push(j / M, -1, i, j / M, 1, i); if (j < M) { const a = (i * (M + 1) + j) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  const lista = (f) => ({ value: Array.from({ length: N }, f) }), u = { uDe: lista(() => new T.Vector3()), uA: lista(() => new T.Vector3()), uVa: lista(() => new T.Vector4()), uAspecto: { value: 1.6 } };
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: u,
    vertexShader: `uniform vec3 uDe[${N}], uA[${N}]; uniform vec4 uVa[${N}]; uniform float uAspecto; varying vec2 vQ; varying float vA;
      vec4 en(vec3 d){ return projectionMatrix*mat4(mat3(viewMatrix))*vec4(d*10., 1.); }
      void main(){
        int i = int(position.z + .5); vec4 q = uVa[i]; vQ = position.xy; vA = q.z;
        vec4 a = en(mix(uDe[i], uA[i], q.y)), b = en(mix(uDe[i], uA[i], q.x)); vec4 p = mix(a, b, position.x);
        vec2 d = normalize((b.xy/b.w - a.xy/a.w)*vec2(uAspecto, 1.) + vec2(1e-6, 0.));
        p.xy += vec2(-d.y/uAspecto, d.x)*position.y*q.w*(.35 + .65*position.x)*p.w;
        gl_Position = q.z < .004 || a.w < .1 || b.w < .1 ? vec4(2., 2., 2., 1.) : p.xyww;
      }`,
    fragmentShader: `varying vec2 vQ; varying float vA;
      void main(){ float l = 1. - abs(vQ.y), s = vQ.x, a = (pow(s, 1.7)*smoothstep(0., .8, l) + .8*smoothstep(.93, .99, s)*l)*smoothstep(1., .985, s);
        gl_FragColor = vec4(mix(vec3(.72, .84, 1.), vec3(1., .97, .86), s)*1.35, a*vA);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = -8;
  m.visible = false;
  const cual = Array(N).fill(-1), v = new T.Vector3();
  /** Hacia dónde del cielo queda un punto de la pantalla (de -1 a 1). */
  const rumbo = (cam, x, y, en) => en.copy(v.set(x, y, 0.5).unproject(cam).sub(cam.position).normalize());
  return Object.assign(m, {
    /** `s`: los segundos de la hora; `cuanto`, de 0 a 1, lo que se ven esta noche. */
    mueve(s, cuanto, cam) {
      m.visible = cuanto > 0.01;
      if (!m.visible) return;
      u.uAspecto.value = cam.aspect;
      for (let i = 0; i < N; i++) {
        const va = s + i * 1.7 * (i < GRANDE), k = floor(va / CADA[i]), t = va - k * CADA[i], gr = i === GRANDE, dura = gr ? 1.15 : 0.5 + 0.05 * i, queda = gr ? 1.9 : 0.4;
        if (cual[i] !== k) {
          // Nace una: dónde y cuánto cruza. Queda fija en el cielo aunque la cámara se mueva.
          cual[i] = k;
          const az = semilla(k * 37 + i * 1009 + 5);
          for (let j = 0; j < 4; j++) az();
          const x = mezcla(gr ? -0.3 : -0.95, 0.95, az()), y = mezcla(gr ? 0.62 : 0.3, 0.98, az()), dx = (x - RADIANTE[0]) * cam.aspect, dy = y - RADIANTE[1], h = Math.hypot(dx, dy), largo = (gr ? 0.62 : 0.16 + 0.2 * az()) * min(1.25, 0.55 + 0.4 * h);
          rumbo(cam, x, y, u.uDe.value[i]);
          rumbo(cam, x + (dx / h) * largo / cam.aspect, y + (dy / h) * largo, u.uA.value[i]);
        }
        const cabeza = tope(t / dura), pasa = tope((t - dura) / queda), luz = t > dura + queda ? 0 : paso(0, 0.12, cabeza) * (gr ? (1 - pasa) ** 1.6 : 1 - pasa);
        u.uVa.value[i].set(cabeza, gr ? 0.25 * cabeza * cabeza : max(0, cabeza - 0.6) + 0.55 * pasa, luz * cuanto * (gr ? 1 : 0.8), gr ? 0.0068 : 0.0034);
      }
    },
  });
}

// ── La manta del prado ──
/** Quién baja, dónde se acuesta (desde el centro de la manta) y hacia dónde le quedan los pies: las cabezas, juntas. */
const TRES = [['camisita', -3.15, 0.55, -0.3], ['guia', 0, 0.7, 0], ['chiquitin', 2.95, 0.5, 0.32]], BAJA = 14 * BAJADA, SUBE = 19 * BAJADA, TURNO = [2.2 * BAJADA, 1.3 * BAJADA], ECHA = 1.04, TALLA = 0.585;
const ROLLO = ['#3f86a8', '#c4622a', '#5a9a68'];

/** La manta de cuadros, un rollo de almohada para cada uno, el termo con sus tazas y un farolito rojo: con luz roja las estrellas se siguen viendo. */
function manta() {
  const m = new Modelo(), v = new Modelo(), A = 9.75, F = 5.25, NX = 13, NZ = 7;
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const c = i % 2 && j % 2 ? '#b23a34' : i % 2 || j % 2 ? '#d9736a' : '#f6e7d2';
    m.caja(A / NX + 0.002, 0.07, F / NZ + 0.002, c, { x: ((i + 0.5) / NX - 0.5) * A, y: 0.06, z: ((j + 0.5) / NZ - 0.5) * F });
  }
  for (const l of [-1, 1]) for (let i = 0; i < 30; i++) m.tubo([[l * A * 0.5, 0.07, ((i + 0.5) / 30 - 0.5) * F], [l * (A * 0.5 + 0.17), 0.03, ((i + 0.5) / 30 - 0.5) * F + 0.03 * sin(i * 2.1)]], 0.022, '#f6e7d2', { n: 5, tramos: 2 });
  TRES.forEach(([q, x, z, ry], i) => {
    const e = q === 'guia' ? 1 : q === 'camisita' ? 0.84 : 0.72, atras = 1.62 * e;
    // La colchoneta enrollada, con sus dos correas y la espiral en cada punta.
    m.en({ x: x - sin(ry) * atras, y: 0.09 + 0.3 * e, z: z - cos(ry) * atras, ry }, () => {
      m.cil(0.31 * e, 0.31 * e, 2.3 * e, ROLLO[i], { rz: PI / 2, n: 26 });
      for (const l of [-1, 1]) {
        m.cil(0.33 * e, 0.33 * e, 0.13 * e, '#7a4a2b', { x: l * 0.75 * e, rz: PI / 2, n: 26 });
        for (const [r, c] of [[0.245, '#f3e4c8'], [0.175, ROLLO[i]], [0.1, '#f3e4c8']]) m.cil(r * e, r * e, 0.02 + (0.3 - r) * 0.05, c, { x: l * 1.152 * e, rz: PI / 2, n: 20 });
      }
    });
  });
  // El termo, tres tazas y el plato de las galletas, delante a la derecha.
  m.en({ x: 4.45, y: 0.09, z: 2.0 }, () => {
    m.cil(0.21, 0.23, 0.72, '#2f6f86', { y: 0.36, n: 18 }).cil(0.235, 0.235, 0.07, '#d7dde0', { y: 0.7, n: 18 }).cil(0.18, 0.2, 0.2, '#e8edf0', { y: 0.83, n: 18 }).tubo([[0.2, 0.58, 0], [0.38, 0.5, 0], [0.38, 0.26, 0], [0.21, 0.18, 0]], 0.035, '#d7dde0', { n: 6, tramos: 10 });
  });
  for (const [x, z, c] of [[3.9, 2.25, '#e27a3f'], [-1.6, 2.2, '#79c4e8'], [1.5, 2.25, '#f0c25a']]) m.en({ x, y: 0.09, z }, () => m.torno([[0, 0.02], [0.14, 0.02], [0.17, 0.3], [0.145, 0.3], [0.13, 0.06], [0, 0.06]], c, { n: 18 }).torno([[0, 0.23], [0.14, 0.23]], '#5b3323', { n: 16 }).tubo([[0.16, 0.25, 0], [0.27, 0.21, 0], [0.26, 0.11, 0], [0.15, 0.08, 0]], 0.025, c, { n: 6, tramos: 8 }));
  const F0 = { x: -4.4, y: 0.09, z: 2.1 };
  m.en(F0, () => {
    m.cil(0.24, 0.27, 0.1, '#2b3743', { y: 0.05, n: 14 }).cil(0.26, 0.1, 0.2, '#2b3743', { y: 0.66, n: 14 }).tubo([[-0.2, 0.7, 0], [0, 1.02, 0], [0.2, 0.7, 0]], 0.026, '#2b3743', { n: 5, tramos: 10 });
    for (let i = 0; i < 4; i++) m.cil(0.022, 0.022, 0.5, '#2b3743', { x: 0.2 * cos(i * PI / 2 + 0.78), y: 0.33, z: 0.2 * sin(i * PI / 2 + 0.78), n: 5 });
  });
  v.en(F0, () => v.cil(0.16, 0.16, 0.42, '#ff5a3c', { y: 0.33, n: 14 }));
  return arma(m, v);
}

const SUELTAS = [null, null];
/** Lo alto que brinca cada uno entre la cumbre y el sendero (el chiquitín pasa por encima de los otros dos), y cuánto frena en las puntas del sendero. */
const BRINCO = [2.4, 6.4, 6.8], LENTO = 0.64;
/** @param {{ todos: any[] }} osos el pueblo (vida.js) */
export function mirador(osos) {
  const G = new T.Group(), tres = TRES.map(([q]) => osos.todos.find((s) => s.quien === q)), u = [0, 0, 0], e = [0, 0, 0], mirando = [null, null, null];
  let tela = null, crece = 0, va = 0, x0 = 0, z0 = 0, talla = 1, gira = 0, son = 0;
  /** Lo que pasa allá arriba, para que lo vean los tres. */
  const mira = (i) => (t) => {
    const { k, u: hace } = grande(son), ve = paso(0.35, 0.85, hace) * (1 - paso(3.1, 4, hace)), es = (((k % 3) + 3) % 3) === i, lado = [0.3, 0.05, -0.3][i];
    const calma = { gira: lado * 0.6 + 0.24 * sin(t * 0.23 + i * 2), baja: 0.5, mece: 0.12 * sin(t * 0.7 + i) }, brazo = i === 2 ? 1 : 0, m = [V.panza, V.panza]; // el guía, del lado de la camisita: el chiquitín está levantando los suyos
    // La grande: uno la señala; el chiquitín, si no le toca, levanta los dos bracitos.
    if (es) m[brazo] = { capas: [[V.panza, 1], [V.senala, ve]] };
    return { ...calma, baja: calma.baja * (1 - 0.7 * ve), manos: m, mece: calma.mece + (es ? 0 : 0.5 * ve * sin(t * 7 + i)), ...(i === 2 && !es && { saluda: ve, brazo: 0 }) };
  };
  /** Lo que se alza en el metro `en` del sendero, a la altura `y`, para pasar por encima de «Tú», que está en el metro `yo`. */
  const cerca = (en, yo) => 1 - paso(2.5, 17, abs(en - yo)), salva = (en, yo, y) => max(0, enLargo(yo).p.y + 9 - y) * cerca(en, yo);
  /** Un punto del sendero, con las vueltas cortadas en curva: a esa velocidad, una esquina sería un tirón. */
  const en3 = (s) => { const q = enLargo(s), a = enLargo(max(0, s - 1.6)).p, b = enLargo(min(L, s + 1.6)).p; return { p: new T.Vector3().addVectors(a, b).add(q.p).divideScalar(3), t: q.t }; };
  /** Por dónde va uno: `v`, de 0 (en la cumbre) a 1 (junto a la manta). `yo`: por dónde anda «Tú», que se salta de un brinco. */
  function lleva(i, v, baja, yo, dt) {
    const s = tres[i], o = s.obj, { p: casa, ry } = s.casa, [, a0, b0, r0] = TRES[i], giro = r0 + gira, dx = a0 * cos(gira) + b0 * sin(gira), dz = b0 * cos(gira) - a0 * sin(gira), fin = L - 1.5;
    let x, y, z, r;
    if (v < 0.08) {
      const u = v / 0.08, tapa = cerca(fin, yo), q = en3(fin).p;
      const cae = tope((fin * (1 - LENTO) * (0.08 / 0.68)) / Math.hypot(q.x - casa.x, q.z - casa.z), 0, 4) / (1 + tapa), k = (u ** 4 * (5 - cae + (cae - 4) * u)) ** (1 + tapa); // primero sube y luego cruza: no roza a quien queda abajo; y pisa el sendero a la velocidad con que lo anda (669)
      x = mezcla(casa.x, q.x, k); y = mezcla(casa.y, q.y + 0.2 + salva(fin, yo, q.y), paso(0, 1, u)) + (BRINCO[i] + 4 * tapa) * sin(PI * paso(0, 1, u)); z = mezcla(casa.z, q.z, k); r = ry;
    } else if (v < 0.76) {
      const k = (v - 0.08) / 0.68, en = fin * (1 - (k + LENTO * k * (1 - k) * (2 * k - 1))), q = en3(max(0, en)), a = atan2(q.t.x, q.t.z) + (baja ? PI : 0);
      x = q.p.x; z = q.p.z; r = tope(atan2(sin(a), cos(a)), -1.7, 1.7);
      y = q.p.y + 0.2 + (baja ? 0.16 * abs(sin(k * PI * 19)) : 1.1 * abs(sin(k * PI * 24))) + salva(en, yo, q.p.y);
    } else {
      const k = (v - 0.76) / 0.24, q = en3(0).p, bx = x0 + dx * talla, bz = z0 + dz * talla;
      x = mezcla(q.x, bx, k); z = mezcla(q.z, bz, k); r = mezcla(tope(atan2(bx - q.x, bz - q.z) + (baja ? 0 : PI), -1.7, 1.7), giro, paso(0.85, 1, k));
      y = mezcla(q.y, altura(bx, bz), k) + mezcla(0.2, 0.1, k) + salva(0, yo, q.y) * (1 - paso(0, 0.6, k)) + 0.8 * abs(sin(k * PI * 6));
    }
    const c = mezcla(1, TALLA * talla, paso(0.1, 0.8, v)), t = paso(0, 1, e[i]), a = ECHA * t, alza = (s.alto / 100) * c;
    s.crece = c;
    o.scale.setScalar(alza);
    // En las curvas del sendero gira con calma y siempre dando la cara, no de un cuadro al siguiente.
    mirando[i] = dt === null || mirando[i] === null ? (dt === null ? r : ry) : mirando[i] + (r - mirando[i]) * (1 - Math.exp(-dt * 5));
    r = mirando[i];
    o.rotation.set(-a, r, 0, 'YXZ');
    // Al echarse, la espalda queda sobre el rollo y las piernas, en la manta.
    o.position.set(x - sin(r) * 6 * alza * t, y + (6.5 * alza + 0.1) * t, z - cos(r) * 6 * alza * t);
    for (const h of [5, 6]) s.huesos[h].rotation.x = (ECHA + 0.36) * t;
  }
  const lejos = (i) => { const [, a, b] = TRES[i], p = en3(0).p; return Math.hypot(x0 + (a * cos(gira) + b * sin(gira)) * talla - p.x, z0 + (b * cos(gira) - a * sin(gira)) * talla - p.z); };
  function vuelve(i) {
    const s = tres[i], { p, ry, hace } = s.casa;
    mirando[i] = null;
    s.crece = 1;
    s.obj.scale.setScalar(s.alto / 100);
    s.obj.position.copy(p);
    s.obj.rotation.set(0, ry, 0, 'XYZ');
    for (const h of [5, 6]) s.huesos[h].rotation.x = 0;
    s.hace = hace;
  }
  /** Lo que llevaba haciendo en la cumbre se deshace en un momento, y luego empieza a caminar. */
  const suelta = (o, w, anda, q) => { const c = o.casa.hace?.(w) ?? {}; return { ...funde({ ...c, manos: c.manos ?? SUELTAS }, { ...anda, saluda: 0 }, max(q, 1e-4)), brazo: c.brazo ?? 0 }; };
  const S = sombras(1), M = new T.Matrix4();
  G.add(S);
  return {
    grupo: G,
    get abajo() { return u.some((v) => v > 0); },
    /** (711) El centro de la manta, para la cámara, con la pantalla así de `alto`. No es donde está ahora: al girar el teléfono la cámara se acomoda antes que la manta. */
    sitio: (alto) => (alto ? CIELO.alto : CIELO.ancho),
    /** `si`: esta noche y a esta hora toca; `s`: los segundos de la hora; `yo`: los metros de camino de «Tú»; `alto`: en vertical; `va`: en una foto, por dónde van. */
    mueve(t, dt, si, { s, yo, alto, deUna, va: foto = 1 }) {
      son = s;
      const meta = si ? 1 : 0, llega = si && deUna ? foto : meta; // `foto`: en una captura, a medio camino
      if (si || crece > 0) [x0, z0, talla, gira] = alto ? CIELO.alto : CIELO.ancho;
      if (si && !tela) { tela = manta(); tela.add(halos([[-4.4, 0.45, 2.1, 1.5]], '#ff5a3c', 0.5)); tela.traverse((o) => o.layers.set(1)); G.add(tela); }
      const acerca = (v, a, tarda) => (deUna ? a : v + sign(a - v) * min(dt / tarda, abs(a - v)));
      crece = acerca(crece, si || u.some((v) => v > 0.8) ? 1 : 0, 0.8);
      G.visible = crece > 0;
      if (tela) { tela.scale.setScalar(max(0.001, talla * paso(0, 1, crece))); tela.position.set(x0, altura(x0, z0), z0); tela.rotation.y = gira; }
      S.setMatrixAt(0, M.makeScale(10.5 * talla * crece, 1, 6.6 * talla * crece).setPosition(x0, altura(x0, z0) + 0.03, z0));
      S.instanceMatrix.needsUpdate = true;
      // Al bajar va primero quien se echa más lejos del sendero, y al subir, al revés: así nadie pasa por encima de otro.
      const fila = [0, 1, 2].sort((a, b) => (si ? 1 : -1) * (lejos(b) - lejos(a)));
      va = deUna ? 99 : u.every((v, i) => v === meta && e[i] === meta) ? 0 : va + dt;
      tres.forEach((o, i) => {
        const antes = u[i];
        if (deUna) { u[i] = llega; e[i] = llega < 1 ? 0 : meta; }
        else if (va > fila.indexOf(i) * TURNO[meta]) { if (si) { u[i] = acerca(u[i], 1, BAJA); if (u[i] === 1) e[i] = acerca(e[i], 1, 1.3); } else if (e[i] > 0) e[i] = acerca(e[i], 0, 1); else u[i] = acerca(u[i], 0, SUBE); }
        if (u[i] === 0) { if (antes) vuelve(i); return; }
        lleva(i, u[i], si, yo, deUna ? null : dt);
        const echado = paso(0.4, 1, e[i]), ve = mira(i);
        // De caminar a echarse, una postura entra en la otra: las patitas no saltan.
        o.hace = (w) => { const anda = { mece: 0.5 * sin(w * 6 + i), saluda: si ? paso(0.02, 0.1, u[i]) * (1 - paso(0.3, 0.4, u[i])) : 0, brazo: 0, manos: SUELTAS }; const q = paso(0, 0.02, u[i]); return echado > 0 ? { ...funde(anda, ve(w), echado), propio: true } : q < 1 ? suelta(o, w, anda, q) : anda; };
      });
    },
  };
}
