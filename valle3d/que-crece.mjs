// (810) Qué hay de más en la memoria entre dos fotos del mismo día (un-dia.mjs --memoria 8,14): lo que nació después de la primera y sigue vivo en la segunda, junto por clase y por quién lo sujeta.
//   node --max-old-space-size=8000 que-crece.mjs antes.heapsnapshot después.heapsnapshot [--n 25] [--neto]
import { readFileSync } from 'node:fs';

const [a, b, ...op] = process.argv.slice(2), CUANTOS = Number(op[op.indexOf('--n') + 1]) || 25;
function abre(f) {
  const j = JSON.parse(readFileSync(f, 'utf8')), m = j.snapshot.meta, N = j.nodes, NF = m.node_fields.length, EF = m.edge_fields.length, en = Object.fromEntries(m.node_fields.map((k, i) => [k, i])), n = N.length / NF, primera = new Int32Array(n + 1);
  for (let i = 0; i < n; i++) primera[i + 1] = primera[i] + N[i * NF + en.edge_count];
  return { ...j, N, NF, EF, en, n, primera, tipos: m.node_types[en.type], lados: m.edge_types[0] };
}
/** Cada cosa, por el camino más corto desde la raíz: quién la sujeta y con qué nombre. */
function caminos({ N, NF, EF, edges: E, strings: S, n, primera, en, tipos, lados }) {
  const de = new Int32Array(n).fill(-1), por = new Int32Array(n), cola = [0];
  de[0] = 0;
  for (let h = 0; h < cola.length; h++) for (let i = cola[h], e = primera[i]; e < primera[i + 1]; e++) {
    if (lados[E[e * EF]] === 'weak') continue;
    const q = E[e * EF + 2] / NF;
    if (de[q] < 0) { de[q] = i; por[q] = e; cola.push(q); }
  }
  const clase = (i) => `${tipos[N[i * NF + en.type]]}:${S[N[i * NF + en.name]].slice(0, 40)}`, lado = (e) => { const t = lados[E[e * EF]]; return t === 'element' || t === 'hidden' ? '[·]' : S[E[e * EF + 1]].slice(0, 40); };
  return { clase, camino: (i, tope = 9) => { const l = []; for (let k = i, g = 0; k > 0 && de[k] >= 0 && g < tope; g++) { l.push(`${lado(por[k])} (${clase(k)})`); k = de[k]; } return l.join(' ← '); } };
}
const A = abre(a), hasta = A.N.reduce((x, v, i) => (i % A.NF === A.en.id && v > x ? v : x), 0), total = (q) => { let t = 0; for (let i = 0; i < q.n; i++) t += q.N[i * q.NF + q.en.self_size]; return t / 1048576; };
// --neto: lo que hay de más de cada cosa, contando también lo que se fue. Lo que se cambia por otro igual (una mancha que se mueve, un arreglo que se rehace) ahí no sale.
if (op.includes('--neto')) {
  const junta = (q) => { const { clase, camino } = caminos(q), c = new Map(), k = new Map(); for (let i = 0; i < q.n; i++) { const w = q.N[i * q.NF + q.en.self_size]; for (const [m, x] of [[c, clase(i)], [k, camino(i, 12).replace(/ @\d+/g, '')]]) { const y = m.get(x) ?? [0, 0]; y[0]++; y[1] += w; m.set(x, y); } } return [c, k]; };
  const x = junta(A), y = junta(abre(b));
  for (const j of [0, 1]) { console.log(j ? '\npor quién lo sujeta' : 'por clase'); for (const [k, n, w] of [...y[j]].map(([k, [n, w]]) => [k, n - (x[j].get(k)?.[0] ?? 0), w - (x[j].get(k)?.[1] ?? 0)]).sort((p, q) => q[2] - p[2]).slice(0, CUANTOS)) console.log(`${(w / 1024).toFixed(0).padStart(7)} KB  ${String(n).padStart(6)}  ${k}`); }
  process.exit(0);
}
const B = abre(b), { clase, camino } = caminos(B), porClase = new Map(), porCamino = new Map();
for (let i = 0; i < B.n; i++) {
  if (B.N[i * B.NF + B.en.id] <= hasta) continue;
  const pesa = B.N[i * B.NF + B.en.self_size];
  for (const [m, k] of [[porClase, clase(i)], [porCamino, camino(i)]]) { const q = m.get(k) ?? [0, 0]; q[0]++; q[1] += pesa; m.set(k, q); }
}
console.log(`de ${total(A).toFixed(1)} a ${total(B).toFixed(1)} MB`);
for (const [que, m] of [['por clase', porClase], ['por quién lo sujeta', porCamino]]) { console.log(`\n${que}`); for (const [k, [n, w]] of [...m].sort((x, y) => y[1][1] - x[1][1]).slice(0, CUANTOS)) console.log(`${(w / 1024).toFixed(0).padStart(7)} KB  ${String(n).padStart(6)}  ${k}`); }
