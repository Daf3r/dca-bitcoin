// Los tres guardianes del mundo remendado: sostienen el otro mundo en su sitio hasta que «Tú» llegue arriba. Es la escena entera: quiénes, dónde, la fuerza que sale de cada uno y su sombra.
// En la app sería un archivo que se pide aparte. Lo enchufa guardianes.mjs. Todo sale del reloj: con la misma hora, el mismo cuadro.
import * as T from '../../../../valle3d/node_modules/three/build/three.module.js';
import { EN_OTRO, GUARDA, LARGO_T, OTRO_T } from '../../../../valle3d/fuente/camino.js';
import { U } from '../../../../valle3d/fuente/materiales.js';
import { oso } from '../../../../valle3d/fuente/osos.js';

const { sin, PI } = Math, mezcla = (a, b, t) => a + (b - a) * t, tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mano = (en, dedos, palma, polo, mas) => ({ en, dedos, palma, polo, ...mas });
/** Miden 8 metros: medio más que «Tú». De lejos, unos 80 puntos de alto en el monitor y 65 en el teléfono. */
export const ALTO = 8;
/**
 * Los puestos. `p`, en el monitor; `tel`, en una pantalla de pie, donde el otro mundo baja y se corre. `ry`, hacia dónde mira en cada una. Ninguno pisa el camino: el de los aros está en una repisa de la
 * bocamanga, debajo de la pasarela del puño, el del metal en el aire del lado de afuera y el del sol por encima de la capucha.
 */
export const PUESTOS = [
  { quien: 'aros', p: [61.8, 29.4, 8.4], tel: [62.2, 31.7, 8.4], ry: [0.68, 0.68], fase: 0.4 },
  { quien: 'metal', p: [75.8, 25.6, 2], tel: [77, 23, 2], ry: [-0.42, -0.86], fase: 1.7 },
  { quien: 'sol', p: [43.4, 61.7, -8], tel: [43.6, 65.6, -8], ry: [1.12, 0.62], fase: 2.9 },
];
// ── Las posturas (dichas para la derecha; la izquierda es su espejo). El primero es el lado izquierdo del oso. ──
const EMPUJA = { aros: [mano([33, 34, -8], [0.35, 0.35, 0.85], [-0.2, -0.95, 0.25], [46, 26, -26]), mano([25, 57, 40], [0.12, 0.93, 0.32], [-0.05, -0.3, 1], [48, 36, 12])],
  metal: [mano([42, 32, 16], [0.45, 0.5, 0.7], [-0.3, -0.75, 0.6], [50, 18, 0]), mano([42, 62, 26], [0.3, 0.88, 0.36], [-0.12, -0.38, 1], [54, 40, 2])],
  sol: [mano([31, 47, 44], [0.16, 0.86, 0.42], [-0.08, -0.4, 1], [50, 36, 16]), mano([33, 43, 44], [0.16, 0.86, 0.42], [-0.08, -0.4, 1], [50, 26, 16])] };
/** Lo que respira un esfuerzo parejo: la mano cede un poco y vuelve a empujar. Un vaivén de cinco segundos, sin saltos. */
const empuje = (t, f) => sin(t * 1.25 + f) * 0.7 + sin(t * 0.52 + f * 2) * 0.3;
const conPulso = (m, k, f) => m.map((q, i) => ({ ...q, en: [q.en[0] + 0.5 * k, q.en[1] + 1.1 * k * (i ? 1 : 0.6), q.en[2] + 1.8 * k * (i ? 1 : 0.6)] }));

// ── La fuerza ──
const COLOR = [[1, 0.74, 0.26], [0.72, 0.44, 1], [1, 0.82, 0.42]];
/**
 * Lo que sale de cada uno hacia el otro mundo, en un solo dibujo. Cada punto dice de quién es (`dato.x`), por dónde va (`dato.y`, de la mano, 0, al borde del otro mundo, 1), de qué lado (`dato.z`) y qué
 * pieza es (`dato.w`): 0, una línea del campo; 1, el velo; 2, la luz; 3, un aro que viaja; 4, el resplandor de una mano. Va siempre a donde esté el otro mundo, mida lo que mida.
 */
const VA = { gira: 0.9, hondo: 0.85 }; // a dónde apuntan los aros: a la derecha de lo más cercano, para no cruzarse con el cuerpo del otro mundo
function fuerza() {
  const P = [], D = [], I = [], punto = (x, y, z, ...d) => { P.push(x, y, z); D.push(...d); return P.length / 3 - 1; };
  const cinta = (de, que, n, lado) => { let a = null; for (let i = 0; i <= n; i++) { const b = [-1, 1].map((k) => punto(lado, k, 0, de, i / n, k, que)); if (a) I.push(a[0], b[0], a[1], a[1], b[0], b[1]); a = b; } };
  // El campo del señor del metal: siete líneas que salen de la palma y se abren hasta abrazar el borde, y un velo entre ellas.
  for (let i = -3; i <= 3; i++) cinta(1, 0, 14, i / 3);
  cinta(1, 1, 12, 0);
  // La luz del que lleva el sol: ancha y pareja.
  cinta(2, 2, 12, 0);
  // Los aros que siguen de largo: dos por fila, desde el último de los diez hasta el borde.
  for (let k = 0; k < 4; k++) { let a = null; for (let i = 0; i <= 26; i++) { const g = (i / 26) * PI * 2, b = [0, 1].map((r) => punto(g, r, k, 0, (k % 2) / 2, k < 2 ? -1 : 1, 3)); if (a) I.push(a[0], b[0], a[1], a[1], b[0], b[1]); a = b; } }
  // El resplandor de las dos manos del sol, y uno pequeño en las palmas de los otros dos.
  for (const [de, lado] of [[2, 0], [2, 1], [0, 1], [1, 1]]) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => punto(x, y, lado, de, 0, 0, 4)); I.push(c[0], c[1], c[2], c[0], c[2], c[3]); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(D, 4)); g.setIndex(I);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, side: T.DoubleSide, forceSinglePass: true,
    uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uTu: U.uTu, ...GUARDA },
    vertexShader: `attribute vec4 dato; varying vec4 vD; varying vec3 vL; varying float vA; varying vec2 vQ; uniform float uTu, uTiempo; uniform vec3 uGuarda[3], uMano[2], uFuerza; ${EN_OTRO}
      void main(){
        vD = dato; vL = position; vA = 1.; vQ = vec2(dato.z, 1.); int de = int(dato.x + .5), que = int(dato.w + .5);
        vec3 C, r, u; float R, vTel, vCre; otro(C, r, u, R, vTel, vCre);
        vec3 A = uGuarda[de]; vec2 q = vec2(dot(A - C, r), dot(A - C, u)); float an = atan(q.y, q.x);
        // Dónde lo toca: el borde que le queda enfrente. El otro mundo está más lejos, así que se mide como se ve.
        vec3 f = normalize(C - cameraPosition); float k = dot(C - cameraPosition, f)/dot(A - cameraPosition, f); vec3 h = cameraPosition + (A - cameraPosition)*k - C; q = vec2(dot(h, r), dot(h, u)); an = atan(q.y, q.x);
        float s = dato.y, F = uFuerza[de]; vec3 p;
        if (que == 4) { vec3 o = de == 2 ? (position.z < .5 ? uMano[0] : uMano[1]) : A; float t = (de == 2 ? 2.7 : 1.5)*(.92 + .08*sin(uTiempo*2.1 + position.z*2.)); p = o + (r*position.x + u*position.y)*t - f*.9; vA = F*(de == 2 ? 1. : .4); }
        else {
          // El camino: de la mano al borde. Lo que se abre en la punta se abre a lo largo del borde.
          float L = que == 0 ? position.x : que == 3 ? dato.z*.32 : dato.z, abre = que == 0 ? .62 : que == 1 ? .66 : que == 2 ? .52 : .55, sale = que == 2 ? .8 : que == 3 ? .9 : .12;
          if (que == 3) { s = fract(dato.y + uTiempo*.085); }
          float aB = que == 3 ? an + ${VA.gira.toFixed(2)} + L*abre*.5 : an + L*abre; vec3 B = C + (r*cos(aB) + u*sin(aB))*R*(que == 2 ? .97 : que == 3 ? ${VA.hondo.toFixed(2)} : 1.03);
          float s1 = s; if (que == 3) s = mix(min(.6, 7.7*k/length(B - C - h)), 1., s);
          vec3 v = normalize(cross(B - A, f)); float ab = que == 3 ? s : s*s*(3. - 2.*s)*.4 + s*.6; vec3 A2 = A + v*L*sale; vec3 M = mix(A2, B, .45) + (que == 0 || que == 1 ? -v*L*R*.0 + v*L*length(B - A2)*.16 : vec3(0.));
          p = mix(mix(A2, M, ab), mix(M, B, ab), ab);
          if (que == 0) { vec3 w = normalize(cross(B - A2, f)); p += w*dato.z*(.13 + .15*s); }
          if (que == 3) { vec3 e = normalize(B - A), w = normalize(cross(e, f)); e = cross(f, w); float ra = mix(1.5, 2.9, s), an2 = position.x; p += w*cos(an2)*ra + e*sin(an2)*ra*.40 + normalize(w*cos(an2)*.40 + e*sin(an2))*(position.y - .5)*.36; vec3 o = p - cameraPosition; o = cameraPosition + o*dot(C - cameraPosition, f)/dot(o, f) - C; vA = smoothstep(.0, .16, s1)*smoothstep(1., 1.12, length(o)/R); }
          if (que == 2) vA = smoothstep(.94, 1.08, length(q)/R); // con las manos ya encima no hay rayo: la luz cae ahí mismo (guardianes.mjs: toca)
          if (que == 1 || que == 2) { float an2 = mix(sale, R*abre, ab); vQ = vec2(dato.z*an2, an2); } // lo ancho de cada tramo: sin esto, las rayas de luz salen quebradas
          vA *= F;
        }
        gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.);
      }`,
    fragmentShader: `varying vec4 vD; varying vec3 vL; varying float vA; varying vec2 vQ; uniform float uTiempo, uNoche; uniform vec3 uFuerza;
      const vec3 K[3] = vec3[3](${COLOR.map((c) => `vec3(${c.map((n) => n.toFixed(3))})`).join(', ')});
      void main(){
        int de = int(vD.x + .5), que = int(vD.w + .5); float s = vD.y, z = vQ.x/vQ.y, l = abs(z), t = uTiempo; vec3 c = K[de]; float a = 0., luz = 0.; // a: lo que tapa; luz: lo que suma
        if (que == 0) { float o = smoothstep(.35, 1., sin(s*17. - t*2.2 + vL.x*2.4)*.5 + .5); luz = (.46 + .54*o)*smoothstep(1., .3, l)*smoothstep(0., .05, s)*smoothstep(1.02, .94, s); a = luz*.42; c = mix(c, vec3(1., .92, 1.), o*.45); }
        else if (que == 1) { luz = (.085 + .05*sin(s*17. - t*2.2))*smoothstep(1., .82, l)*smoothstep(0., .25, s); a = luz*.6; }
        else if (que == 2) { float b = smoothstep(1., .0, l), ray = .72 + .28*sin(z*13. + sin(t*.4)*1.4)*sin(z*7. - t*.5); luz = (.20 + .46*b*b)*ray*mix(1., .40, s)*smoothstep(1., .7, l)*smoothstep(0., .06, s); luz *= .90 + .10*sin(s*12. - t*2.4); a = luz*.62; c = mix(c, vec3(1., .95, .76), b*.4); }
        else if (que == 3) { luz = 1.; a = .75; c = mix(c, vec3(1., .93, .64), smoothstep(.3, .0, abs(vL.y - .5))*.7); }
        else if (que == 4) { float d = length(vL.xy); luz = pow(max(1. - d, 0.), 2.2)*1.1 + smoothstep(.34, .22, d)*.8*(de == 2 ? 1. : 0.); a = luz*.6; c = mix(c, vec3(1., .97, .84), smoothstep(.5, .1, d)*(de == 2 ? .9 : .3)); }
        luz *= vA; a *= vA; gl_FragColor = vec4(c*luz, clamp(a, 0., 1.)); // ya en el color de la pantalla: por eso no pasa por el tono
      }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 22; return o;
}
const OJO = new T.Vector3(-20, 46, 200);
/** @param {{ alPoner?: (...o: T.Object3D[]) => void }} o */
export function guardianes({ alPoner } = {}) {
  const grupo = new T.Group(), ARRIBA = new T.Vector3(0, 1, 0), L = new T.Vector3(), W = new T.Vector3(), E = new T.Vector3(), H = new T.Vector3(), C = new T.Vector3(), F = new T.Vector3(), D = new T.Vector3(), Z = new T.Vector3();
  const ellos = PUESTOS.map((q) => { const o = oso(q.quien, { alto: ALTO, fase: q.fase }); o.obj.name = `guardian-${q.quien}`; grupo.add(o.obj); return { ...o, ...q }; });
  // Ninguno pide sombra al sol, que serían tres dibujos más: dos flotan y el otro está en una repisa, contra el cielo. La que importa, la del que lleva el sol, la pinta la capa.
  ellos.forEach((o) => o.obj.traverse((h) => { h.castShadow = false; }));
  const luz = fuerza(); grupo.add(luz); alPoner?.(grupo);
  /** La palma de un oso, en el valle. */
  const palma = (o, lado, en) => { const b = o.huesos; W.setFromMatrixPosition(b[11 + lado].matrixWorld); E.setFromMatrixPosition(b[9 + lado].matrixWorld); return en.copy(W).addScaledVector(E.subVectors(W, E).normalize(), 0.55); };
  /** Hacia dónde salen los aros: al borde del otro mundo, como se ve desde `ojo`. Es la cuenta de `otro` (remiendo-cielo.js), hecha aquí para que los diez y los que siguen de largo vayan por la misma línea. */
  function apunta(A, ojo, vTel) {
    let x = OTRO_T.x - 27, z = OTRO_T.z + 5; const q = ojo.x - 27, w = ojo.z + 5, az = Math.atan2(q, w), gi = (az - 0.6 * sin(az) - 0.2 * sin(2 * az)) * paso(40, 90, Math.hypot(q, w)), cg = Math.cos(gi), sg = sin(gi);
    [x, z] = [x * cg + z * sg, z * cg - x * sg]; C.set(x + 27, OTRO_T.y, z - 5);
    F.subVectors(C, ojo).normalize(); W.crossVectors(F, ARRIBA).normalize(); E.crossVectors(W, F);
    const R = mezcla(OTRO_T.de, OTRO_T.a, paso(0, LARGO_T, U.uTu.value)) * mezcla(1, 0.84, vTel); C.addScaledVector(W, 0.42 * R * vTel).addScaledVector(E, -0.5 * R * vTel); F.subVectors(C, ojo).normalize();
    D.subVectors(A, ojo); const k = Z.subVectors(C, ojo).dot(F) / D.dot(F); D.multiplyScalar(k).add(ojo).sub(C);
    const an = Math.atan2(D.dot(E), D.dot(W)) + VA.gira;
    H.copy(C).addScaledVector(W, Math.cos(an) * R * VA.hondo).addScaledVector(E, sin(an) * R * VA.hondo).sub(ojo).multiplyScalar(1 / k).add(ojo).sub(A).normalize(); L.crossVectors(H, F).normalize(); H.addScaledVector(F, 0.2).normalize();
  }
  /** `ojo`, dónde está la cámara. `aspecto`, ancho entre alto de la pantalla. `sin`: quién no sale (para medir). */
  function mueve(t, { aspecto = 1.78, ojo = OJO, fuera = [] } = {}) {
    const k = 1 - paso(0.8, 1.05, aspecto), s = U.uTu.value / LARGO_T;
    // En el monitor «Tú» cruza el puente justo por debajo del que lleva el sol: le da paso, se corre hacia el otro mundo mientras pasa y vuelve. Depende de por dónde va «Tú», no de la hora.
    const cede = paso(0.882, 0.898, s) * (1 - paso(0.925, 0.945, s)) * (1 - k);
    ellos.forEach((o, i) => {
      o.obj.visible = !fuera.includes(o.quien);
      const f = o.fase, e = empuje(t, f), sube = i ? sin(t * 0.62 + f) * 0.22 : 0; // los que flotan suben y bajan un palmo, sin prisa
      o.obj.position.set(...o.p.map((v, j) => mezcla(v, (o.tel ?? o.p)[j], k))); o.obj.position.y += sube; if (i === 2 && cede) { o.obj.position.x += 10 * cede; o.obj.position.y += 0.8 * sin(PI * cede); } const ry = o.obj.rotation.y = mezcla(o.ry[0], o.ry[1], k);
      const manos = conPulso(EMPUJA[o.quien], e, f);
      if (o.quien === 'aros') { apunta(GUARDA.uGuarda.value[0].y < -90 ? D.set(...o.p) : D.copy(GUARDA.uGuarda.value[0]), ojo, 1 - paso(0.8, 1.05, aspecto)); H.applyAxisAngle(ARRIBA, -ry); L.applyAxisAngle(ARRIBA, -ry); o.anima(t, { manos, planta: 1, inclina: 0.1, gira: -0.06, mira: [0.1, 0.5], aros: { k: 1, prende: 1, hacia: H.toArray(), lado: L.toArray(), sale: 18, paso: 17, abre: 12, crece: [1.1, 2.1] } }); }
      else if (o.quien === 'metal') o.anima(t, { manos, vuela: 1, viento: 0.35 + 0.1 * e, inclina: -0.05, mira: [0, 0.75], metales: {} });
      else o.anima(t, { manos, vuela: 1, viento: 0.42 + 0.1 * e, inclina: 0.12, mira: [-0.25, 0.3] });
      o.obj.updateMatrixWorld(true);
      palma(o, 1, GUARDA.uGuarda.value[i]); if (i === 2) { palma(o, 0, GUARDA.uMano.value[0]); palma(o, 1, GUARDA.uMano.value[1]); GUARDA.uGuarda.value[2].addVectors(...GUARDA.uMano.value).multiplyScalar(0.5); }
      GUARDA.uFuerza.value.setComponent(i, o.obj.visible ? 0.92 + 0.08 * e : 0);
      if (i === 2) U.uSombra.value = Number(o.obj.visible);
    });
  }
  mueve(0);
  return { grupo, mueve, ellos, luz };
}
