// (830) Lo que se ve desde la cumbre de la tortuga, mirando al sur: mar hasta donde alcanza la vista, bancos de arena, la isla de enfrente (con el tren sobre sus arcos y, detrás, la montaña que sigue)
// y las dunas del poniente, donde el tren sale de su túnel. Toma el lugar de ../otra-orilla.js; el asiento, el vuelo y la boca del túnel son los de siempre.
import * as T from 'three';
import { boca, asiento as elDeSiempre, vuelo as vuela } from '../otra-orilla.js';
import { brillo, halos } from './camino.js';
import { nubes } from './cielo.js';
import { OJO } from './encuadre.js';
import { bancos } from './lejania.js';
import { cocotero } from './marea.js';
import { mate, RUIDO } from './materiales.js';
import { abanicoDeMar, cerebro, cuernos, manta, MAR, tubos } from './piezas-mar.js';
import { enLaVia, siguiente } from './siguiente.js';
import { AGUA, altura, LIMITE, rellanos } from './terreno.js';
import { VIA } from './tren.js';
import { boca as laBoca, capa } from './tunel.js';
import { fbm, mezcla, mezclaColor, Modelo, paso, ruido, semilla, tinta, tope } from './util.js';

export { boca };
/** Se acerca antes de dar la vuelta: así pasa por delante del abanico morado de la cumbre, y no por dentro. Al llegar libra por arriba el farolito de la baranda. (859) */
export function vuelo(/** @type {any} */ a, /** @type {any} */ b, /** @type {number} */ k, /** @type {boolean} */ sube) {
  const v = vuela(a, b, k, sube, true), q = sin(PI * tope(((sube ? k : 1 - k) - 0.7) / 0.3));
  v.p.y += 1.5 * q * q;
  return v;
}
const { abs, cos, hypot, PI, sin } = Math, C = rellanos.osos;
/** Un punto a `R` metros de la cumbre, en el rumbo `f`: grados desde el sur, hacia el poniente. */
const alli = (f, R) => [C.x - sin(f) * R, C.z + cos(f) * R];
/** El asiento (mundo.js) queda justo detrás del asta de la bandera: aquí, dos pasos más adelante, con la bandera ya a la espalda. (854) En una pantalla ancha, un paso más: ahí el asta quedaba en medio. (859) De pie, tres metros más cerca de los tres, en su misma línea y con la vista más abierta: el encuadre es el mismo y los abanicos morados quedan atrás. */
export function asiento(as) {
  const v = elDeSiempre(as), k = paso(0.46, 1.4, as), d = new T.Vector3(mezcla(-5.1, -3.1, k), mezcla(-1.4, 0.9, k), mezcla(4.7, 4.6, k));
  v.p.add(d); v.o.add(d); v.o.x -= 2.1 * (1 - k); v.o.y -= 7; v.o.z -= 2.7 * (1 - k); v.fov += mezcla(11, 5, k); // de pie se mira dos grados más a la derecha, que ahí está el guía
  return v;
}
const TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), step(.01, uNoche));';
/** La arena de allá, a la misma luz que la del pueblo (mundo.js: `SUELO.brillo`): si no, al atardecer salía rosada y se veía la costura. Y con sus lomos y su sombra de viento, no lisa. */
const DE_ARENA = {
  cabeza: `${RUIDO}\nuniform vec3 uLuz; float esDeArena(vec3 c){ return smoothstep(.42, .66, c.r); }`,
  color: `float seca = esDeArena(vColor.rgb), lo = fract(vMundo.z*.075 + ruido(vMundo.xz*vec2(.035, .05) + 11.)*2.6 + vMundo.x*.03); { vec3 antes = diffuseColor.rgb; ${TINTE} diffuseColor.rgb = mix(diffuseColor.rgb, antes, seca); }
    diffuseColor.rgb *= 1. + seca*(.07*smoothstep(0., .7, lo) - .16*smoothstep(.76, .92, lo)*smoothstep(1., .93, lo) + .10*(ruido(vMundo.xz*.09) - .5)); { vec2 q = vMundo.xz + 7.*vec2(ruido(vMundo.xz*.06), ruido(vMundo.zx*.06 + 4.)); float ri = q.y*.36 + q.x*.21, lejos = 1. - smoothstep(.16, .5, fwidth(ri)), on = fract(ri); diffuseColor.rgb *= 1. + seca*lejos*(.05*smoothstep(0., .6, on) - .15*smoothstep(.66, .86, on)*smoothstep(1., .9, on))*smoothstep(.25, .6, ruido(vMundo.xz*.035 + 9.)); }
    diffuseColor.rgb *= 1. + (1. - seca)*.30*(ruido(vMundo.xz*.16 + 5.) - .5 + .6*(ruido(vMundo.xz*.55) - .5));`,
  brillo: 'outgoingLight = mix(outgoingLight, reflectedLight.directDiffuse*vec3(1.16, 1.86, 1.62) + reflectedLight.indirectDiffuse*vec3(.62, .66, .96), .9*smoothstep(1.2, 2.3, uLuz.r/max(uLuz.g, .001))*esDeArena(vColor.rgb));',
};
const ARENA = ['#f3dfb0', '#e2c88e', '#9fae62', '#6f9a4e'].map(tinta);
/** Una malla de arena que arriba se cubre de monte bajo: `en(u, v)` da [x, y, z]. */
function duna(n, m, en) {
  const pos = [], col = [], ix = [], c = new T.Color();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const [x, y, z] = en(i / n, j / m), k = y + (fbm(x * 0.035 + 2, z * 0.035) - 0.5) * 9; pos.push(x, y, z);
    c.copy(ARENA[1]).lerp(ARENA[0], paso(-0.4, 1.2, y)).lerp(ARENA[2], paso(4.4, 7, k)).lerp(ARENA[3], paso(7.5, 13, k)).multiplyScalar(0.95 + 0.1 * ruido(x * 0.2, z * 0.2)).toArray(col, col.length);
    if (i < n && j < m) { const q = j * (n + 1) + i; ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/** (854) Una mata de uva de playa: varios bultos de hojas, oscuros abajo y claros donde les da el sol. Eran bolas lisas, y desde la cumbre parecían pelotas. */
const VERDES = [['#3f7440', '#93b85e'], ['#4a7d42', '#a6c266'], ['#3c6f49', '#82ad60'], ['#5a7f3c', '#b9c46a']];
function mata(m, x, y, z, r, az, n) {
  for (let i = 0; i < n; i++) {
    const g = new T.IcosahedronGeometry(1, 1), P = g.attributes.position, a = i * 2.4 + az() * 0.9, l = i ? r * (0.42 + 0.34 * az()) : 0, k = r * (i ? 0.36 + 0.2 * az() : 0.58), s = az() * 40;
    for (let j = 0; j < P.count; j++) { const [u, v, w] = [P.getX(j), P.getY(j), P.getZ(j)], q = 0.8 + 0.46 * ruido(u * 2.3 + s, w * 2.3 + v * 1.9 + s); P.setXYZ(j, u * q, v * q, w * q); }
    g.computeVertexNormals(); m.pon(g, VERDES[(i + Math.floor(s)) % 4], { x: x + sin(a) * l, y: y + k * 0.34, z: z + cos(a) * l, sx: k * 1.14, sy: k * 0.82, sz: k * 1.14 });
  }
}

// ── La isla de enfrente ──
const DE = 0.46, A = 1.34, CERCA = 408, FONDO = 250;
const isla = (f, R) => { const u = (f - DE) / (A - DE), v = (R - CERCA - 26 * (fbm(f * 7, 3) - 0.5)) / FONDO, orilla = Math.min(paso(0, 0.16, u), paso(1, 0.84, u)) * paso(0, 0.16, v); return mezcla(-3, 3.2 + 22 * paso(0.14, 0.75, v) * (0.35 + 1.2 * fbm(f * 6 + 3, v * 2 + 2)), orilla); };

// ── Las dunas del poniente ──
/** Donde el tren sale a cielo abierto: el peñasco del túnel, y su boca. */
const LOMA = [-175, 30];
function poniente(x, z) {
  const base = altura(LIMITE.x0, z), lejos = paso(-150, -176, x), costa = paso(150, 134, z + (ruido(x * 0.03, 2) - 0.5) * 34 * lejos) * paso(8, 40, z + (ruido(x * 0.04, 7) - 0.5) * 22 * lejos) * paso(-388, -318, x + (ruido(z * 0.05, 3) - 0.5) * 40);
  const duna1 = 11 * paso(-160, -230, x) * (0.25 + 1.3 * fbm(x * 0.017 + 4, z * 0.02)) * paso(136, 96, z) * paso(20, 58, z);
  return mezcla(base, mezcla(-4.6, 2 + duna1, costa), lejos);
}

/** (854) La peña del túnel, en anillos: la pared, por capas y con repisas, y arriba el lomo, que el monte se va comiendo. `u`, de 0 en el agua a 1 en medio; `a`, el rumbo desde el naciente. */
const PARED = 0.66;
function pena(u, a) {
  const c = cos(a), s = sin(a), g = (k, q = 0) => ruido(c * k + 9 + q, s * k + 5) - 0.5, borde = 21.5 + 7 * g(1.6) + 3 * g(4.2), alto = 12.4 + 7 * g(1.2, 7) + 1.6 * g(5, 2), pared = Math.min(1, u / PARED), y = mezcla(-5, alto, pared);
  let d = borde * (1.06 - 0.2 * pared ** 1.4) + (abs(((y * 0.31 + 0.8 * g(2.4, 4)) % 1 + 1) % 1 - 0.5) - 0.25) * 2.6 * (1 - pared ** 4) + (ruido(c * 5 + 20, s * 5 + y * 0.5) - 0.5) * 2, h = y;
  if (u > PARED) { const v = (u - PARED) / (1 - PARED); d *= 1 - v; h = mezcla(y, 12.4, paso(0, 0.9, v)) + 3.4 * (1 - (1 - v) ** 2) + 2.4 * (fbm(c * d * 0.12 + 3, s * d * 0.12) - 0.5) * v; }
  const z = LOMA[1] + s * d; d -= 5.2 * paso(3.7, 2.7, abs(z - 30.6)) * paso(-0.2, 0.4, c) * paso(12.4, 10.4, h) * (u > PARED ? 0 : 1);
  return [LOMA[0] + c * d, h, z];
}
const colorDePena = ([x, y, z], u) => mezclaColor(capa(x * 0.45, y * 0.9, z * 0.45), ruido(x * 0.3, z * 0.3) > 0.5 ? '#8fae5a' : '#a3b965', paso(PARED - 0.03, PARED + 0.1, u + (ruido(x * 0.35, z * 0.35) - 0.5) * 0.16));

function arma() {
  const G = new T.Group(), az = semilla(53), m = new Modelo(), liso = mate({}, DE_ARENA);
  G.add(new T.Mesh(duna(120, 22, (u, v) => { const f = mezcla(DE - 0.02, A + 0.02, u), R = CERCA - 14 + v * (FONDO + 14), [x, z] = alli(f, R); return [x, isla(f, R), z]; }), liso));
  G.add(new T.Mesh(duna(58, 40, (u, v) => { const x = LIMITE.x0 - 250 * (1 - (1 - u)) ** 1.25, z = mezcla(-6, 184, v); return [x, poniente(x, z), z]; }), liso));
  // La orilla de la isla: el agua clara y la espuma.
  m.pon(...manta(2, 90, (i, j) => { const f = mezcla(DE - 0.03, A + 0.03, j / 90), borde = Math.min(paso(0, 0.12, j / 90), paso(1, 0.88, j / 90)), R = CERCA + 26 * (fbm(f * 7, 3) - 0.5) + mezcla(70, 20, borde) - [30, 12, 4][i], [x, z] = alli(f, R); return [x, AGUA + 0.12 + i * 0.03, z, ['#3fb7bd', '#8fe0d2', '#effaf2'][i]]; }));
  // Más bancos de arena, mar adentro: [rumbo, metros, medio ancho, cocoteros].
  bancos(m, [[-0.52, 700, 54, 5], [-0.2, 1050, 66, 5], [0.02, 620, 26, 3], [0.2, 900, 40, 4], [1.62, 760, 50, 5], [1.86, 1100, 70, 5]].map(([f, R, w, n]) => [...alli(f, R), w, n]), 57);
  // Cocoteros y monte bajo: en la isla y en las dunas.
  for (let i = 0; i < 210; i++) { const f = mezcla(DE + 0.05, A - 0.05, az()), R = CERCA + FONDO * (0.14 + 0.7 * az() ** 1.4), y = isla(f, R); if (y < 1.6 || enLaVia(f, R) || fbm(f * 17, 6) < 0.4) continue; const [x, z] = alli(f, R); if (i % 3) cocotero(m, x, y - 0.4, z, 9 + az() * 6, 1 + az() * 2.6, az() * 6.3, az); else mata(m, x, y, z, 4.4 + az() * 3.4, az, 4); }
  for (let i = 0; i < 170; i++) { const x = mezcla(-160, -352, az()), z = mezcla(26, 132, az()), y = poniente(x, z); if (y < 1.2 || (abs(z - 30.6) < 7 && x > -166) || hypot(x - LOMA[0], z - LOMA[1]) < 15 || ruido(x * 0.03 + 5, z * 0.035) < 0.36) continue; if (i % 2) cocotero(m, x, y - 0.3, z, 6.5 + az() * 4.5, 0.8 + az() * 2, az() * 6.3, az); else mata(m, x, y, z, 2.4 + az() * 1.7, az, 6); }
  // (854) La boca del túnel, el mismo arco de arrecife que la del pueblo, y corales grandes sentados en la peña. Antes era la caja de sillares del valle, con unas barras de colores al lado.
  const pe = new Modelo(), fa = new Modelo(), donde = { x: -152.5, y: 0, z: 30.6, ry: PI / 2 };
  pe.en(donde, () => laBoca(pe, fa, donde, { VIA, PO: '#d9b48c', PC: '#f0dcb8' }));
  pe.pon(...manta(26, 64, (i, j) => { const p = pena(i / 26, (-j / 64) * 2 * PI); return [...p, colorDePena(p, i / 26)]; }), { de: 'tierra' });
  for (const [u, a, s, f] of [[0.42, 0.42, 3.2, (k) => cerebro(pe, k * 0.8)], [0.36, -0.62, 4, (k) => abanicoDeMar(pe, k * 1.2, [MAR.coral, MAR.rosa])], [0.4, 0.86, 3.4, (k) => cuernos(pe, k, ['#a77be0', '#d3b6f5'], 6)], [0.4, -1.05, 2.8, (k) => cerebro(pe, k * 0.8, [MAR.rosa2, MAR.cal])], [0.36, -0.36, 2.2, (k) => tubos(pe, k * 0.8, [MAR.poza, '#8fe0d0'], 5, 4)]]) { const [x, y, z] = pena(u, a); pe.en({ x: x - cos(a) * 0.5, y: y - 0.3, z: z - sin(a) * 0.5, ry: PI / 2 - a }, () => pe.en({ rx: 0.5 }, () => f(s))); }
  G.add(new T.Mesh(m.geometria(0), mate({ side: T.DoubleSide }, { color: TINTE })), new T.Mesh(pe.geometria(), mate({ side: T.DoubleSide })), new T.Mesh(fa.geometria(), brillo({ vertexColors: true })));
  // De noche, las ventanas de quien vive enfrente.
  const luces = []; for (const [f0, n, an] of [[0.62, 6, 0.08], [0.95, 8, 0.12], [1.18, 5, 0.06]]) for (let i = 0; i < n; i++) { const f = f0 + (az() - 0.5) * 2 * an, R = CERCA + FONDO * (0.16 + az() * 0.24), [x, z] = alli(f, R), y = isla(f, R); if (y > 2.4 && !enLaVia(f, R)) luces.push([x, y + 3, z, 6 + az() * 4]); }
  G.add(halos(luces, '#ffb45a', 0.8));
  const n = nubes(); n.rotation.y = PI - 0.6; n.position.set(C.x, 26, C.z).sub(OJO.clone().setY(0).applyEuler(n.rotation));
  const otra = siguiente(alli, /** @type {T.Mesh} */ (n.children[0]), TINTE); G.add(n, otra.grupo);
  return { G, otra };
}
/** La vista del sur. `lago`: el mar (agua.js), que allá arriba se corre hacia ese lado. Los nombres, los de ../otra-orilla.js. @param {T.Object3D} lago */
export function otraOrilla(lago) {
  const G = new T.Group(), z = lago.position.z;
  let otra = /** @type {ReturnType<typeof siguiente> | null} */ (null);
  G.visible = false;
  return {
    grupo: G,
    prepara() { if (otra) return false; const q = arma(); otra = q.otra; G.add(q.G); return true; },
    mueve(t, dt, como) { if (G.visible) otra?.mueve(t, dt, como); },
    get abre() { return otra?.abre ?? 0; },
    ve(si, lejos = si) { if (G.visible === si && lago.scale.y > 1 === lejos) return; G.visible = si; lago.scale.set(1, lejos ? 2.2 : 1, 1); lago.position.z = lejos ? 900 : z; lago.updateMatrixWorld(); },
  };
}
