// (552) La cueva detrás de la cascada: un cristal de color por cada campamento alcanzado, y el farolero que va delante alumbrando el camino.
// Es una escena aparte. La cámara se acerca a la cascada hasta que solo se ve agua; ahí se cambia una escena por la otra, y del lado de adentro
// empieza pegada a la misma agua. Mientras se está dentro el valle no se dibuja: hay una sola escena viva.
import * as T from 'three';
import { caras, COLORES } from './boca-cueva.js';
import { paseo } from './camina.js';
import { UA } from './agua.js';
import { roca } from './camino.js';
import { TOMA } from './gestos.js';
import { U, mate, NIEBLA, RUIDO } from './materiales.js';
import { oso } from './osos.js';
import { rellanos } from './terreno.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tabla, tope } from './util.js';

const { sin, cos, PI, hypot, abs, min, max, floor } = Math;
/** La cueva se arma lejos del valle, donde no llega ningún farol del pueblo. */
const X = 400, CUANTOS = 12;
/** Dónde nace cada uno: [x, piso, z, tamaño, cuelga del techo]. Con más de 2 de piso, en una repisa de la pared. Los seis primeros caben enteros en su
 *  pantalla: de lado, a los dos costados; de pie, uno sobre otro. */
const ANCHO = [[-4.5, 0.25, 7.4, 1.06], [4.7, 0.3, 4.3, 1.16], [-6.2, 3.0, 5.7, 0.86], [6.7, 3.4, 5.3, 0.86], [7.3, 0.55, 6.6, 1], [0.6, 0, 5.2, 0.92, 1], [-6.7, 0.6, 8.2, 0.8],
  [-3.3, 0, 6.0, 0.86, 1], [4.0, 0, 6.2, 0.86, 1], [2.6, 0.2, 2.2, 0.66], [-3.5, 0.35, 3.1, 0.8]];
const DE_PIE = [[-2.9, 0.25, 7.4, 1.02], [3.1, 0.3, 4.3, 1.1], [-3.1, 3.5, 3.9, 0.84], [3.2, 3.9, 4.4, 0.84], [1.7, 0, 5.2, 0.92, 1], [-1.4, 0, 5.4, 0.84, 1], [-1.9, 0, 8.4, 0.84, 1],
  [2.2, 0, 8.6, 0.84, 1], [0.15, 0, 9.6, 0.84, 1], [1.5, 0.2, 2.2, 0.56], [-2.2, 0.35, 3.1, 0.7]];
const RUTA = [[-3.15, 1.5], [-2.3, 2.7], [-1.35, 5.2], [-1.5, 7.6], [-1.05, 9.6]], VEL = 1.75, SALE = 0.9, ALTO = 3.2;
const LLEVA = { ...TOMA.vara, en: [31, 45, 23], dedos: [0.1, 0.12, 1] };
const ANCHURA = tabla([[-1.2, 2.1], [0, 2.35], [1.4, 4.6], [4, 7.2], [9, 8.8], [15, 9.2], [27, 8.4]]), ALTA = tabla([[-1.2, 4.1], [0, 4.5], [1.4, 5.9], [4, 7.7], [9, 9.2], [15, 9], [27, 8.4]]);
const AGUA = -0.14, POZA = [4.05, 8.9, 3.15, 3.7];
/** En una pantalla de pie, o casi cuadrada, la cueva es más angosta: así caben los cristales de los dos lados. Vale para la que se está armando. */
let angosta = 1, ANDA = RUTA, NACEN = ANCHO;
const ANCHA = (z) => max(2.35, ANCHURA(z) * angosta);

/** Lo que se pasa por delante del agua: la cámara mira solo cascada. */
export function frente(as) {
  const b = rellanos.poza, d = 7;
  return { p: new T.Vector3(b.x + 0.25, b.y + 1.05, b.z - 1.5 + d), o: new T.Vector3(b.x + 0.12, b.y + 1.1, b.z - 1.5), fov: (Math.atan(min(0.82 / as, 0.9) / d) * 360) / PI, aire: 0 };
}
/** Triángulos sueltos, cada cara de un color. */
const plana = (g) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };

/** A qué distancia está el camino. */
const alCamino = (x, z) => {
  let d = 1e9;
  for (let i = 1; i < ANDA.length; i++) { const [a, b] = ANDA[i - 1], [c, e] = ANDA[i], k = tope(((x - a) * (c - a) + (z - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2)); d = min(d, hypot(x - mezcla(a, c, k), z - mezcla(b, e, k))); }
  return d;
};
const enPoza = (x, z) => hypot((x - POZA[0] * angosta - (1 - angosta) * 0.9) / (POZA[2] * angosta), (z - POZA[1]) / POZA[3]) + (ruido(x * 0.8 + 3, z * 0.8) - 0.5) * 0.3;
function suelo(x, z) {
  const r = abs(x) / ANCHA(z), y = (fbm(x * 0.5 + 9, z * 0.5) - 0.42) * 0.7 * paso(0.9, 2.6, alCamino(x, z)) + paso(0.6, 1.05, r) * 1.5;
  return mezcla(-0.95, y, paso(0.7, 1.1, enPoza(x, z)));
}

/** Cuánto se mete o se sale la pared en ese punto de la vuelta (de 0 a 24), y a qué altura queda el techo. */
const bulto = (i, z) => 1 - paso(0, 1.6, z) * (fbm(i * 0.42 + 3, z * 0.33 + 8, 3) - 0.5) * 0.52;
const techo = (x, z) => { const a = Math.acos(tope(-x / ANCHA(z), -0.98, 0.98)); return sin(a) * ALTA(z) * bulto(((a + 0.12) / (PI + 0.24)) * 24, z) * (0.86 + 0.14 * sin(a)); };
const CRISTAL = /* glsl */ `uniform vec4 uCris[${CUANTOS}]; uniform vec3 uCol[${CUANTOS}]; uniform vec4 uLint; uniform vec2 uPies; uniform vec3 uEntra;`;

function arma() {
  const e = new T.Scene(), G = new T.Group(), az = semilla(552), m = new Modelo();
  G.position.x = X;
  e.add(G);
  const u = { uCris: { value: Array.from({ length: CUANTOS }, () => new T.Vector4(X, -50, 0, 0)) }, uCol: { value: Array.from({ length: CUANTOS }, () => new T.Color(0)) }, uLint: { value: new T.Vector4(X, 2, 0, 1) }, uPies: { value: new T.Vector2() }, uEntra: { value: new T.Color() } };

  // ── La roca ──
  const TONOS = ['#5a668c', '#626f96', '#525c82', '#6b7197', '#4c5679'], VETA = '#7d7fa8';
  const boveda = new T.PlaneGeometry(1, 1, 24, 30), p = boveda.attributes.position;
  for (let j = 0; j <= 30; j++) for (let i = 0; i <= 24; i++) {
    const z = -1.2 + (j / 30) ** 1.15 * 28, a = -0.12 + (i / 24) * (PI + 0.24), g = bulto(i, z) - paso(0, 1.6, z) * (az() - 0.5) * 0.05, h = ALTA(z) * g;
    p.setXYZ(j * 25 + i, -cos(a) * ANCHA(z) * g, max(-1, sin(a) * h * (0.86 + 0.14 * abs(sin(a)))), z);
  }
  // Se mira por dentro.
  const ix = boveda.index.array;
  for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  const porCara = (f) => { let c = ''; return (x, y, z, i) => { if (i % 3 === 0) c = f(x, y, z); return c; }; };
  const deRoca = porCara((_x, y, z) => { const q = y * 0.62 + sin(z * 0.35) * 0.8 + az() * 0.5; return q - floor(q / 2.6) * 2.6 < 0.42 ? VETA : TONOS[(az() * 5) | 0]; });
  let vb = plana(boveda);
  // Que miren hacia adentro.
  { const q = vb.attributes.position, n = vb.attributes.normal; const k = 3 * 24 * 12 * 2 + 36; if (n.getX(k) * -q.getX(k) + n.getY(k) * (3 - q.getY(k)) < 0) { boveda.index.array.reverse(); vb = plana(boveda); } }
  m.pon(vb, deRoca);
  const piso = new T.PlaneGeometry(20, 28, 34, 46).rotateX(-PI / 2).translate(0, 0, 13), f = piso.attributes.position;
  for (let i = 0; i < f.count; i++) f.setY(i, suelo(f.getX(i), f.getZ(i)));
  m.pon(plana(piso), porCara((x, _y, z) => (enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? ['#8b8aa6', '#8482a0'][(az() * 2) | 0] : ['#626b8d', '#5b6486', '#697293'][(az() * 3) | 0])));
  // Estalactitas y estalagmitas, más largas hacia los lados.
  const cono = (r, h) => plana(new T.ConeGeometry(r, h, 6, 3).translate(0, h / 2, 0));
  for (let i = 0; i < 34; i++) {
    const z = 2 + az() * 15, x = (az() * 2 - 1) * ANCHA(z) * 0.86, h = 0.7 + az() * (0.7 + 1.5 * abs(x / ANCHA(z))), r = 0.16 + h * 0.13;
    if (NACEN.some(([a, y, b, , c]) => (c || y > 2) && hypot(a - x, (b - z) * (c ? 1 : 0.6)) < 1.7)) continue; // que ninguna quede delante de un cristal
    m.pon(cono(r, h), TONOS[(az() * 5) | 0], { x, y: techo(x, z) + 0.4, z, rx: PI, ry: az() * 6 });
  }
  for (const [x, z, h] of [[-7.4, 9.0, 1.7], [-7.0, 9.8, 1.1], [7.6, 6.2, 1.6], [7.9, 8.4, 2.1], [-5.6, 5.3, 1.0], [6.0, 2.9, 1.0], [-7.6, 13.4, 1.9], [7.9, 13.2, 1.7], [3.3, 1.6, 0.7]]) m.pon(cono(0.2 + h * 0.17, h), TONOS[(az() * 5) | 0], { x: x * angosta, y: suelo(x * angosta, z) - 0.12, z, ry: x });
  for (const [x, z, s] of [[2.75, 0.7, 0.85], [-6.2, 9.4, 0.75], [7.3, 11.9, 0.8], [6.9, 5.3, 0.7], [-3.4, 5.2, 0.4], [-3.1, 9.2, 0.34], [0.2, 5.0, 0.34], [0.35, 11.6, 0.4], [-5.4, 13, 0.6], [5.6, 13.6, 0.62], [1.5, 13.6, 0.36]]) m.pon(roca((s * 100) | 0), TONOS[(az() * 5) | 0], { x: x * angosta, y: suelo(x * angosta, z) + s * 0.2, z, sx: s * 1.2, sy: s * 0.85, sz: s, ry: x * 3 });
  // Las lajas del camino.
  const va = paseo(ANDA, VEL);
  for (let d = 0.2; d < va.dura; d += 0.52) {
    const [x, z, g] = va.en(d);
    m.pon(plana(new T.CylinderGeometry(0.52 + az() * 0.1, 0.6, 0.12, 7)), ['#a9a5bb', '#9b98b2', '#b3adc0'][(az() * 3) | 0], { x: x + (az() - 0.5) * 0.16, y: 0.0, z, ry: g + az() * 6, sx: 1.25, sy: 1, sz: 0.82 });
  }
  m.pon(plana(new T.CylinderGeometry(1.15, 1.3, 0.14, 9)), '#aba6bd', { x: ANDA.at(-1)[0], y: 0.0, z: ANDA.at(-1)[1] + 0.1, ry: 0.3 });
  // Donde nace cada cristal, un pedestal de roca: así ninguno flota.
  const bases = NACEN.map(([x, y, z, s, cuelga]) => { const h = cuelga ? techo(x, z) + 0.12 : y > 2 ? y : suelo(x, z) - 0.05; return [x, h, z, s, cuelga]; });
  const cimiento = (q, s) => {
    const [x, y, z, , cuelga] = q, l = Math.sign(x);
    m.pon(roca(3), TONOS[1], { x, y: y + (cuelga ? 0.3 : -0.32) * s, z, sx: (cuelga ? 1.5 : 1.25) * s, sy: 0.75 * s, sz: (cuelga ? 1.4 : 1.15) * s, ry: x });
    // La repisa sale de la pared: una ménsula que se angosta hacia abajo y hacia la roca.
    if (!cuelga && y > 2) m.pon(cono(1.25 * s, 1.9 * s), TONOS[0], { x: x + 0.12 * l, y: y - 0.2 * s, z: z - 0.1, rx: PI - 0.12, rz: 0.42 * l }).pon(roca(7), TONOS[4], { x: x + 1.05 * l * s, y: y - 0.75 * s, z: z - 0.5, sx: 1.1 * s, sy: 0.95 * s, sz: 1.2 * s });
  };

  // ── Los cristales ──
  const cr = { p: [], c: [] }, k = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), w = new T.Vector3();
  const racimo = (cual, [x, y, z, s, cuelga], menos = 1) => {
    const a = semilla(70 + cual * 13), t = s * menos * (cuelga ? 0.8 : 1), pon = (dx, dz, r, h, lado, cae) => {
      const e = cuelga ? -cae : cae;
      q.setFromEuler(eu.set(e * cos(lado), 0, -e * sin(lado)));
      k.compose(w.set(x + dx * t, y, z + dz * t), q, new T.Vector3(t, cuelga ? -t : t, t));
      caras(r, h, a, (tri, al, f) => {
        const v = tri.map((c) => new T.Vector3(...c).applyMatrix4(k));
        for (const i of cuelga ? [0, 2, 1] : [0, 1, 2]) { cr.p.push(...v[i].toArray()); cr.c.push(cual, al[i], f); }
      });
    };
    pon(0, 0, 0.42, 2.75, a() * 6, 0.05);
    const n = 5 + (cual % 3), g0 = a() * 6;
    for (let i = 0; i < n; i++) { const g = g0 + (i / n) * 2 * PI, l = 0.42 + a() * 0.16; pon(sin(g) * l, cos(g) * l, 0.19 + a() * 0.12, 1.05 + a() * 0.95, g, 0.26 + a() * 0.28); }
    for (let i = 0; i < 6; i++) { const g = a() * 6.28, l = 0.75 + a() * 0.2; pon(sin(g) * l, cos(g) * l, 0.09 + a() * 0.06, 0.4 + a() * 0.4, g, 0.5 + a() * 0.4); }
  };
  return { e, G, u, m, va, bases, cimiento, racimo, cr, az };
}

/**
 * @param {{ hechos: number, sigue: boolean }} cuantos cuántos campamentos se alcanzaron y si queda otro por delante (ese todavía duerme)
 */
function escena({ hechos, sigue }, estrecha) {
  angosta = estrecha ? 0.66 : 1;
  ANDA = estrecha ? RUTA.map(([x, z]) => [x * 0.8, z]) : RUTA;
  NACEN = estrecha ? DE_PIE : ANCHO;
  const { e, G, u, m, va, bases, cimiento, racimo, cr, az } = arma(), n = min(hechos, NACEN.length), hay = n + (sigue && n < NACEN.length ? 1 : 0);
  for (let i = 0; i < hay; i++) {
    const [x, y, z, s, cuelga] = bases[i], q = i < n ? 1 : 0.55;
    cimiento(bases[i], s * q);
    racimo(i, bases[i], q);
    u.uCris.value[i].set(X + x, y + (cuelga ? -1 : 1) * 1.15 * s * q, z, 0);
    u.uCol.value[i].set(i < n ? COLORES[i] : '#8d9bb8').multiplyScalar(1 / (1 + 0.035 * max(0, n - 3)));
  }
  const piedra = mate({ uniforms: u }, {
    seco: true, cabeza: `${CRISTAL} ${RUIDO}`,
    brillo: `vec3 nc = normalize((vec4(normal, 0.)*viewMatrix).xyz), sc = vec3(0.);
      for (int i = 0; i < ${CUANTOS}; i++) { if (uCris[i].w < .01) continue; vec3 l = uCris[i].xyz - vMundo; float d2 = dot(l, l); sc += uCol[i]*uCris[i].w*(.3 + .7*max(dot(nc, l/sqrt(d2)), 0.))*9./(1.6 + d2); }
      // Lo que entra por la boca, a través del agua.
      vec3 lb = vec3(${X}., 2.4, -.3) - vMundo; float db = length(lb); lb /= db;
      sc += uEntra*(.15 + .85*max(dot(nc, lb), 0.))*pow(max(-lb.z, 0.), .7)*34./(6. + db*db);
      float lj = length(uLint.xyz - vMundo), ve = clamp(dot(sc, vec3(.33)) + 1.6*uLint.w/(1. + lj*lj*.3), 0., 1.2);
      // Un oso no flota: su sombra, justo debajo.
      vec2 qp = (vMundo.xz - uPies)/vec2(1.02, .86); if (vMundo.y < 1.) { float so = 1. - .72*exp(-dot(qp, qp)*1.5); outgoingLight *= so; sc *= so; }
      outgoingLight += diffuseColor.rgb*sc;
      // Puntitos de mica que brillan donde hay luz.
      vec3 ce = floor(vMundo*3.4), en = fract(vMundo*3.4) - .5; float su = azar1(ce.xy + ce.z*17.3);
      if (su > .93) outgoingLight += vec3(.85, .92, 1.)*ve*smoothstep(.16, .02, length(en - (vec3(su*70. - floor(su*70.), fract(su*331.), fract(su*773.)) - .5)*.5))*max(.35 + .65*sin(uTiempo*(.7 + fract(su*91.)) + su*400.), 0.);`,
  });
  G.add(new T.Mesh(m.geometria(), piedra));

  // Los cristales: vivos por dentro, más claros en la raíz y con un brillo que los recorre despacio.
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(cr.p, 3));
  g.setAttribute('cual', new T.Float32BufferAttribute(cr.c, 3));
  g.computeVertexNormals();
  if (hay) G.add(new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...u },
    vertexShader: `attribute vec3 cual; varying vec3 vC, vN, vMundo, vCol; varying float vVivo; ${CRISTAL}
      void main(){ vC = cual; vec4 q = modelMatrix*vec4(position, 1.); vMundo = q.xyz; vN = normalize(mat3(modelMatrix)*normal); int i = int(cual.x + .5); vCol = uCol[i]; vVivo = uCris[i].w; gl_Position = projectionMatrix*viewMatrix*q; }`,
    fragmentShader: `varying vec3 vC, vN, vMundo, vCol; varying float vVivo; uniform float uTiempo; ${CRISTAL} ${RUIDO}
      void main(){
        vec3 V = normalize(cameraPosition - vMundo), N = normalize(vN), l = uLint.xyz - vMundo; float d = length(l), fr = pow(1. - abs(dot(N, V)), 2.4);
        vec3 claro = mix(vCol, vec3(1.), .58), c = vCol*(.07 + .13*vC.z);
        // Vetas de adentro: se corren al mover la cámara, como si estuvieran detrás de la cara.
        vec3 r = refract(-V, N, .68); vec2 h = vec2(dot(vMundo + r*.55, vec3(1.3, .25, 1.1)), vMundo.y*.8 + r.y);
        float veta = ruido(h*2.6 + vC.z*20.)*.65 + ruido(h*7. - vC.z*9.)*.35;
        c += vCol*vVivo*(.34 + .62*pow(1. - vC.y, 1.6) + .34*vC.z) + claro*vVivo*(fr*.62 + smoothstep(.54, .82, veta)*.42);
        float b = fract(uTiempo*.055 + vC.x*.37 + vC.z*.12)*2.4 - .6; c += claro*vVivo*smoothstep(.11, 0., abs(vC.y - b))*.32;
        c += mix(vec3(1.), vCol, .55)*(vec3(1., .68, .36)*uLint.w*max(dot(N, l/d), 0.)*2.1/(1. + d*d*.22) + uEntra*max(dot(N, vec3(0., .12, -.99)), 0.)*.5);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));

  // La cascada por dentro: la misma agua, con la luz del día o de la luna detrás.
  const agua = new T.Mesh(new T.PlaneGeometry(7, 7.4).translate(0, 3, -0.75), new T.ShaderMaterial({
    uniforms: { ...U, ...UA, ...u },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uRio, uRioBajo, uEspuma, uEntra; uniform float uTiempo; ${RUIDO}
      void main(){ vec2 q = vec2(vP.x*1.05 + sin(vP.y*.5)*.12, vP.y*.30 + uTiempo*2.1);
        float f = ruido(vec2(q.x*2.1, q.y*.55)), g = ruido(vec2(q.x*6.5 + 4., q.y*.9 + uTiempo*.5));
        vec3 c = mix(uRio, uRioBajo, .2 + .4*g); c = mix(c, uEspuma, smoothstep(.48, .70, f)*.86); c = mix(c, uEspuma, smoothstep(.62, .85, g)*.4);
        c = mix(c, uEspuma, smoothstep(.9, .1, vP.y + ruido(vec2(vP.x*2.6, uTiempo*1.7))*.7)*.85);
        c *= .56 + .20*exp(-dot(vP.xy - vec2(0., 2.7), vP.xy - vec2(0., 2.7))*.16);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  G.add(agua);

  // La poza: refleja los cristales, la boca y el farol sin volver a dibujar nada, siguiendo el rayo.
  G.add(new T.Mesh(new T.PlaneGeometry(POZA[2] * 2.5, POZA[3] * 2.5, 1, 1).rotateX(-PI / 2).translate(POZA[0] * angosta + (1 - angosta) * 0.9, AGUA, POZA[1]), new T.ShaderMaterial({
    uniforms: { ...U, ...UA, ...u },
    vertexShader: 'varying vec3 vMundo; void main(){ vec4 q = modelMatrix*vec4(position, 1.); vMundo = q.xyz; gl_Position = projectionMatrix*viewMatrix*q; }',
    fragmentShader: `varying vec3 vMundo; uniform vec3 uEspuma, uRio; uniform float uTiempo; ${CRISTAL} ${RUIDO}
      vec2 onda(vec2 p, vec2 c, float t){ vec2 v = p - c; float r = length(v), k = r*7. - t*5.; return v/max(r, .05)*sin(k)*exp(-r*.9)*smoothstep(0., 6., t*5. - r*7.)*exp(-t*.7); }
      void main(){
        vec3 V = normalize(vMundo - cameraPosition); vec2 p = vMundo.xz, w = vec2(ruido(p*1.7 + uTiempo*.22), ruido(p*1.7 + 9. - uTiempo*.18)) - .5;
        w += onda(p, vec2(${X + 4.4}, 7.4), mod(uTiempo, 5.3))*.7 + onda(p, vec2(${X + 2.7}, 10.6), mod(uTiempo + 2.4, 7.1))*.7;
        vec3 R = reflect(V, normalize(vec3(w.x*.10, 1., w.y*.16))), c = vec3(.012, .045, .085)*(.7 + .8*ruido(p*.9 + w*2.));
        float fr = .25 + .75*pow(1. - max(R.y, 0.), 3.);
        for (int i = 0; i < ${CUANTOS}; i++) { if (uCris[i].w < .01) continue; vec3 l = uCris[i].xyz - vMundo; float s = max(dot(l, R), 0.); vec3 q = (l - R*s)*vec3(1., .62, 1.); float d2 = dot(q, q); c += uCol[i]*uCris[i].w*(exp(-d2*1.5)*.95 + .09/(1. + d2*1.3))*fr*1.35; }
        { vec3 l = uLint.xyz - vMundo; float s = max(dot(l, R), 0.); vec3 q = l - R*s; c += vec3(1., .62, .25)*uLint.w*(exp(-dot(q, q)*9.)*1.6 + .10/(1. + dot(q, q)*2.))*fr; }
        if (R.z < -.01) { vec3 h = vMundo - R*(vMundo.z/R.z); float x = abs(h.x - ${X}.); c += mix(uEspuma, uRio*1.2, .7)*smoothstep(2.6, 1.8, x)*smoothstep(4.9, 3.8, h.y)*(.45 + .55*ruido(vec2(h.x*3.2, h.y*.4 + uTiempo*2.)))*fr*.9; }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));

  // Los resplandores (cada cristal, el farol y la boca) y el polvo que flota: puntos de luz que se suman.
  const POLVO = 110, en = [], cl = [];
  for (let i = 0; i < CUANTOS; i++) { en.push(i, 0, 0, i < n ? 4.4 * NACEN[i][3] : 0); cl.push(0, 0); }
  en.push(-1, 0, 0, 1.7); cl.push(0, 0);
  en.push(-2, 0, 0, 8.5); cl.push(0, 0);
  for (let i = 0; i < POLVO; i++) { const z = 1 + az() * 15; en.push(X + (az() * 2 - 1) * ANCHA(z) * 0.7, 0.4 + az() * 5.6, z, 0.05 + az() * 0.05); cl.push(1, az()); }
  const b = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(1, 1);
  b.index = pl.index;
  b.setAttribute('position', pl.attributes.position);
  b.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(en), 4));
  b.setAttribute('cl', new T.InstancedBufferAttribute(new Float32Array(cl), 2));
  b.instanceCount = en.length / 4;
  const luz = new T.Mesh(b, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, ...u },
    vertexShader: `attribute vec4 en; attribute vec2 cl; varying vec2 vP; varying vec3 vCol; uniform float uTiempo; ${CRISTAL}
      void main(){ vP = position.xy*2.; vec3 c = en.xyz; float r = en.w;
        if (cl.x > .5) { float f = cl.y*40.; c += vec3(sin(uTiempo*.13 + f), sin(uTiempo*.19 + f*1.7)*.7, cos(uTiempo*.11 + f*2.3))*.8; vCol = vec3(.75, .88, 1.)*(.25 + .75*pow(.5 + .5*sin(uTiempo*.8 + f*5.), 3.))*.75; }
        else if (en.x > -.5) { int i = int(en.x + .5); c = uCris[i].xyz; vCol = uCol[i]*uCris[i].w*.36; }
        else if (en.x > -1.5) { c = uLint.xyz; vCol = vec3(1., .66, .28)*.72*uLint.w; }
        else { c = vec3(${X}., 2.6, .4); vCol = uEntra*.08; }
        vec4 p = viewMatrix*vec4(c, 1.); if (cl.x < .5) p.xyz -= normalize(p.xyz)*.7; p.xy += position.xy*r; gl_Position = projectionMatrix*p; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vCol; void main(){ float a = pow(max(1. - length(vP), 0.), 2.); gl_FragColor = vec4(vCol*a, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  luz.frustumCulled = false;
  luz.renderOrder = 20;
  G.add(luz);

  // ── Las luces y el farolero ──
  const contra = new T.DirectionalLight('#fff', 1), farol = new T.PointLight('#ffb25c', 7.5, 18, 1.15), ambiente = new T.HemisphereLight('#8796d8', '#2d2745', 0.62), cara = new T.DirectionalLight('#cdd6ff', 0.34);
  contra.position.set(X + 0.5, 5, -9);
  contra.target.position.set(X, 1, 8);
  cara.position.set(X + 5, 6, 24);
  cara.target.position.set(X, 1, 6);
  e.add(contra, contra.target, ambiente, cara, cara.target);
  G.add(farol);
  const s = oso('farolero', { alto: ALTO, fase: 0.4 });
  G.add(s.obj);
  // Cuándo despierta cada uno: cuando el farolero le pasa por delante; los del techo y los del fondo, al final, de uno en uno.
  const cuando = NACEN.map(([, , z, , cuelga], i) => { for (let t = 0; t < va.dura; t += 0.05) if (!cuelga && va.donde(t)[1] > z - 0.9) return SALE + t; return SALE + va.dura + 0.5 + i * 0.16; });
  const llega = SALE + va.dura;
  return {
    e, llega, n, hay, s,
    /** En qué punto está cada cristal, para tocarlo. */
    en: (i) => u.uCris.value[i],
    /** `t`: los segundos desde que se entró. `toques`: cuándo se tocó cada cristal. */
    mueve(t, toques) {
      const w = t - SALE, [x, z, rumbo, d, anda] = va.en(tope(w, 0, va.dura)), k = paso(llega - 0.35, llega + 0.65, t), mira = 0.2;
      s.obj.position.set(x, 0.05, z);
      s.obj.rotation.y = mezcla(rumbo, mira, k);
      // Al llegar sube el farol para que se vean todos; después saluda y, cada tanto, vuelve a levantarlo.
      const v = t - llega, cada = v > 9 ? (v - 9) % 15 : -1, alza = v > 9 ? paso(0, 0.9, cada) * (1 - paso(3.2, 4.2, cada)) : paso(0.5, 1.4, v) * (1 - paso(3.4, 4.4, v)), hola = v > 9 ? 0 : paso(4.7, 5.2, v) * (1 - paso(7, 7.6, v));
      // Mira cada cristal cuando se enciende a su lado.
      const ve = [0, 1].reduce((q, i) => q + (i < hay && w > 0 ? Math.sign(NACEN[i][0]) * paso(cuando[i] - 0.3, cuando[i] + 0.4, t) * (1 - paso(cuando[i] + 1.1, cuando[i] + 1.9, t)) : 0), 0);
      s.anima(t + 3, { mira: [ve * 0.95, 0], anda: max(anda, 0.35 * 4 * k * (1 - k)) * (w > 0 ? 1 : 0), zanco: d / 2 + k * 0.35, manos: [null, { capas: [[LLEVA, 1], [TOMA.farolAlto, alza]] }], cielo: 0.34 * alza, saluda: hola, brazo: -1 });
      G.updateMatrixWorld();
      s.suelto.getWorldPosition(farol.position);
      farol.position.y -= ALTO * 0.24;
      const late = 1 + 0.04 * sin(t * 9.1) + 0.03 * sin(t * 13.7);
      u.uLint.value.set(farol.position.x, farol.position.y, farol.position.z, late * (1 + 0.35 * alza));
      farol.intensity = 7.5 * late * (1 + 0.35 * alza);
      farol.position.x -= X;
      u.uPies.value.set(X + x, z);
      for (let i = 0; i < hay; i++) {
        const q = u.uCris.value[i], a = t - cuando[i], y = t - (toques[i] ?? -99);
        q.w = i >= n ? 0.05 * paso(0, 1.4, a) : paso(0, 1.1, a) * (1 + 0.55 * paso(0.2, 0.9, a) * (1 - paso(0.9, 2.6, a)) + 0.06 * sin(t * 0.9 + i * 1.9)) + 0.9 * paso(0, 0.18, y) * (1 - paso(0.3, 1.6, y));
      }
      // Lo que entra por el agua tiene el color de la hora.
      const { uEspuma: es, uRio: ri } = UA;
      u.uEntra.value.copy(es.value).lerp(ri.value, 0.3).multiplyScalar(1.15);
      contra.color.copy(u.uEntra.value);
      contra.intensity = 1.7;
    },
  };
}

/** Lo que la cueva pide distinto mientras se pinta: adentro no hay niebla, ni nieve, ni faro, y siempre es oscuro. */
const ADENTRO = { uNoche: 0.9, uFaroles: 1, uMar: 0, uNeblina: 0, uMojado: 0, uNieblaD: 0 };
const DENTRO = 4.6, FUERA = 1.05;

/** La cueva para montar.js: se arma la primera vez que se entra. @param {{ r: T.WebGLRenderer, cam: T.PerspectiveCamera, alListo: () => void }} con */
export function gruta({ r, cam, alListo }) {
  let c = null, de = '', cuantos = { hechos: 0, sigue: true }, t = 0, sale = -1, dentro = false, lista = false, toques = [], tocado = null;
  const p = new T.Vector3(), o = new T.Vector3();
  const suelta = () => { c?.e.traverse((q) => { if (q.isMesh && !q.isSkinnedMesh) { q.geometry.dispose(); q.material.dispose(); } }); c = null; };
  /** De la cascada al fondo: `k` de 0 a 1. */
  function mira(k, as, [mx, my]) {
    // De pie, se mira desde más atrás y más arriba, para que quepan los dos lados.
    const alto = paso(1.25, 0.6, as), f = mezcla(41, 58, alto), q = k * k * (3 - 2 * k);
    p.set(X + mezcla(0.15, mezcla(1.5, 0.3, alto), q) + mx * 0.5 * q, mezcla(2.35, mezcla(3.5, 4.3, alto), q) - my * 0.25 * q, mezcla(2.6, mezcla(20.4, 21, alto), q));
    o.set(X + mezcla(0.1, 0.1, q), mezcla(2.4, mezcla(2.75, 3.1, alto), q), mezcla(-0.75, 4, q));
    const cerca = (Math.atan(min(1.4 / as, 1.55) / 3.35) * 360) / PI;
    return mezcla(cerca, f, paso(0, 0.75, k));
  }
  const yo = {
    get dentro() { return dentro; }, get saliendo() { return sale >= 0; }, get lista() { return lista; }, get cuantos() { return c?.n ?? 0; },
    /** Encima de lo último que se tocó, para su nombre. */
    get tocado() { return tocado; },
    /** Cuántos campamentos van. Si cambian, la cueva se vuelve a armar al entrar. */
    pon(q) { cuantos = q; },
    /** Se arma y se preparan sus sombreadores mientras la cámara llega a la cascada. */
    prepara(as) {
      const estrecha = as < 1.6, clave = JSON.stringify([cuantos, estrecha]);
      if (c && de === clave) return;
      suelta();
      de = clave; lista = false;
      const nueva = c = escena(cuantos, estrecha);
      nueva.mueve(0, []);
      const ya = () => { if (c === nueva) { lista = true; alListo(); } };
      r.compileAsync(nueva.e, cam).then(ya, ya);
    },
    entra() { if (!dentro) { t = 0; toques = []; } dentro = true; sale = -1; },
    sale() { if (dentro && sale < 0) sale = 0; },
    /** Se sale de una vez. */
    corta() { if (!dentro) return; dentro = false; sale = -1; cam.near = 4; cam.updateProjectionMatrix(); },
    /** Un cuadro de adentro. Devuelve si se sigue adentro. */
    pinta(dt, as, raton, { quieto = false, en } = {}) {
      if (quieto && t < c.llega + 2) t = c.llega + 2.4;
      else if (!quieto) t += dt;
      if (en !== undefined) t = en;
      if (sale >= 0 && (sale += quieto ? 9 : dt / FUERA) >= 1) { yo.corta(); return false; }
      const k = tope((t - 0.2) / DENTRO), fov = mira(sale >= 0 ? min(k, 1 - sale ** 1.6) : k, as, raton);
      cam.near = 0.3;
      cam.fov = fov;
      cam.position.copy(p);
      cam.updateProjectionMatrix();
      cam.lookAt(o);
      yo.dibuja();
      return true;
    },
    dibuja() {
      const antes = {}, faro = U.uFaro.value.w;
      for (const k in ADENTRO) { antes[k] = U[k].value; U[k].value = ADENTRO[k]; }
      U.uFaro.value.w = 0;
      U.uTiempo.value = t;
      c.mueve(t, toques);
      r.info.reset();
      r.render(c.e, cam);
      for (const k in antes) U[k].value = antes[k];
      U.uFaro.value.w = faro;
    },
    /** Qué hay en ese punto de la pantalla: el lugar del cristal (0, el primero), 'farolero' o null. */
    toca(x, y, enPantalla) {
      if (!dentro) return null;
      let mejor = null, d0 = 1e9;
      const cerca = (v, radio, que) => { const [a, b] = enPantalla(v), [a2] = enPantalla(p.copy(v).setX(v.x + 1)), d = hypot(a - x, b - y); if (d < max(24, abs(a2 - a) * radio) && d < d0) { mejor = que; d0 = d; } };
      for (let i = 0; i < c.hay; i++) { const q = c.en(i); cerca(new T.Vector3(q.x, q.y, q.z), 1.25, i); }
      cerca(new T.Vector3(X + c.s.obj.position.x, 1.7, c.s.obj.position.z), 1.1, 'farolero');
      if (typeof mejor === 'number') { toques[mejor] = t; const q = c.en(mejor); tocado = new T.Vector3(q.x, q.y + 1.5 * NACEN[mejor][3], q.z); } else if (mejor) tocado = new T.Vector3(X + c.s.obj.position.x, ALTO * 1.12, c.s.obj.position.z);
      return mejor;
    },
    destruye: suelta,
  };
  return yo;
}
