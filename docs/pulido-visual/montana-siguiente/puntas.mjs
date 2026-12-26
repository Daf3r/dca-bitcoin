// Ninguna raíz de la ceiba termina en un corte plano: cada punta se cierra, se entierra o queda dentro de la madera. `node puntas.mjs` (con `m-ceiba-p`, que lleva también las paradas).
// Engancha las dos funciones que hacen raíces (`raizC_` y `raicesDelPrado`) y mira el primer aro y el último de cada una.
import './lienzo.mjs';
import { monta } from './monta.mjs';
import { VESTIDOS } from './vestidos.mjs';

globalThis.MIDIENDO = true; globalThis.document.fonts ??= { status: 'loaded', ready: Promise.resolve() }; const L = (globalThis.PUNTAS = []), base = VESTIDOS['m-ceiba-p'], mas = (n, f) => [...(base[n] ?? []), f], engancha = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro dónde engancharme: ${de}`); return t.replace(de, `${a}${de}`); };
VESTIDOS.puntas = { ...base,
  'util.js': mas('util.js', (t) => engancha(t, 'm.pon(g, C0); return cr;', 'PUNTAS.push({ que: `raíz ${semi}`, m, aro: nn, p: P0 }); ')),
  'camino.js': mas('camino.js', (t) => engancha(t, "const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Array(p.length).fill(1), 3));", 'PUNTAS.push({ que: `prado ${j}`, aro: N + 1, p, enSuelo: true, enMadera }); ')) };
const v = await monta('puntas', "export { pueblo } from './pueblo.js'; export { playa } from './playa.js'; export { tren, viaducto } from './tren.js'; export { orilla } from './orilla.js'; export { LUGARES } from './lago.js'; export { gruta } from './cueva.js'; export { vidaDelAgua } from './laguna.js';"), hechas = [];
const haz = (k, f) => { const n = L.length; try { f(); } catch (e) { hechas.push(`${k}: ${e.message}`); return; } hechas.push(`${k} ${L.length - n}`); };
haz('árbol y prado', () => v.rio()); haz('escuela', () => v.pueblo()); haz('laguna', () => v.vidaDelAgua()); haz('playa', () => v.playa(v.tren())); haz('túnel', () => v.viaducto());
haz('paradas', () => { let x = 0; const l = Object.keys(v.LUGARES).map((id, i) => ({ m: i + 1, id, region: 'lago', ancho: 36, x: (x += 36), permanente: false, nombre: id, cifra: '1', abajo: 'a', reverso: null, hecho: true })), o = v.orilla({}); o.pon({ lugares: l, tu: x, traje: 'faro', banderines: [] }, false); o.grupo.visible = true; for (const q of l) { o.coloca(q.x); o.pide(q.x, 30); o.prepara(); } });
haz('cueva', () => { const g = v.gruta({ r: { compileAsync: async () => {} }, cam: new v.T.PerspectiveCamera(), alListo() {} }); (g.arma ?? g.prepara ?? g.pon)?.({}); });
let mal = 0;
for (const { que, aro, p, enSuelo, enMadera } of L) for (const [cual, i0] of [['sale', 0], ['acaba', p.length / 3 - aro]]) {
  const P = Array.from({ length: aro }, (_, i) => [0, 1, 2].map((e) => p[(i0 + i) * 3 + e])), ancho = Math.max(...P.flatMap((a) => P.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])))), fuera = Math.max(...P.map(([x, y, z]) => y - v.altura(x, z)));
  if (ancho > 0.05 && !(enSuelo && (fuera < 0.06 || (cual === 'sale' && enMadera)))) { mal++; console.log(`corte: ${que}, donde ${cual} [${P[0].map((q) => q.toFixed(1))}], ${ancho.toFixed(2)} m de ancho, asoma ${fuera.toFixed(2)}`); }
}
console.log(`${L.length} raíces, ${L.length * 2} puntas, ${mal} con corte (${hechas.join(', ')})`); if (mal || !L.length) process.exitCode = 1;
