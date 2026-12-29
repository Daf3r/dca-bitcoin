// Aligera lo que se repite muchas veces: las palmeras (casi 390, y cada una se dibuja tres veces), los árboles redondos, el cafetal y las bolas de las nubes.
export default ({ mas, cambia }) => {
  mas({ 'vegetacion.js': [
    // Las hojas del cocotero nacen del tronco: antes empezaban a unos 8 cm de la punta.
    ['V.set(cx + ca * L * u * (1 - 0.12 * u), cy + 0.06 + sube * u', 'V.set(cx + ca * L * u * (1 - 0.12 * u), cy - 0.05 + sube * u'], ['const u0 = 0.05 + (k / K) * 0.95,', 'const u0 = k / K,'],
    [`import { enClaro } from './visitas.js';`, `import { enClaro } from './visitas.js';\nimport { cocoChico } from './pueblo-monte.js';
import { conchaTirada, magueyGordo, mangle, peinado, piedraDeCoral, rinonina, uvaBaja, zacate } from './pueblo-costa.js';
import { bejuco, costa } from './terreno.js';`],
    // Y en la orilla que se ve desde las paradas, unos manchones junto a los troncos: [x, metros tierra adentro, tamaño].
    ['  // Matas sueltas por la ladera y al pie de los árboles.', '  for (const [x, d, k] of [[17.4, 10.5, 1.1], [19.8, 11.4, 1.25], [21.9, 10.6, 0.9], [-4.6, 9.4, 1.2], [-6.9, 10.6, 1], [31.6, 8.6, 1.15], [33.4, 9.6, 0.9], [39, 8.4, 1.1], [47.4, 10, 1.2], [49.4, 11.2, 1], [56, 9.6, 1.2], [8.6, 8, 0.9]]) { const z = costa(x) - d; matas.push([x, altura(x, z) + 0.03, z, k * 1.15, VERDES[Math.round(x + 9) % 5]]); }\n  // Matas sueltas por la ladera y al pie de los árboles.'],
    // Las palmeras no se repiten en el espejo del lago: quedan tierra adentro y su reflejo casi no se ve. Eran 56 mil.
    ['junta(siembra(pino(9), ho, pinos), siembra(pino(9), ho, cerca))', 'junta(siembra(pino(9), ho, pinos, { capa: 1 }), siembra(pino(9), ho, cerca, { capa: 1 }))'],
    // El tronco: 420 triángulos para algo que mide cuatro puntos de ancho en la portada. Con 42 se ve igual; los anillos siguen, uno por tramo.
    [`(_x, y) => ((y * 3) % 1 < 0.25 ? '#8a6b4c' : '#b0926f'), { n: 7, tramos: 16 });`, `(_x, _y, _z, i) => (Math.floor(i / 4) % 2 ? '#937453' : '#b0926f'), { n: 3, tramos: 7, tapas: false });`],
    ['for (let i = 0; i < 3; i++) m.esfera(0.12,', 'for (let i = 0; i < 2; i++) m.esfera(0.12,'], ['ca = Math.cos(a), sa = Math.sin(a), K = 6;', 'ca = Math.cos(a), sa = Math.sin(a), K = 5;'],
    [`m.esfera(0.12, '#8a5a2c', { x: cx + Math.cos(i * 2.1) * 0.14, y: cy - 0.12, z: cz + Math.sin(i * 2.1) * 0.14, n: 6 });`, `m.pon(new T.OctahedronGeometry(0.14, 0), '#8a5a2c', { x: cx + Math.cos(i * 2.1) * 0.14, y: cy - 0.12, z: cz + Math.sin(i * 2.1) * 0.14 });`],
    ['copas = arboles.map((l, i) => enFranjas(siembra(redondo(i * 2 + 1), copa, l), franjas))', 'copas = arboles.map((l, i) => enFranjas(siembra(uvaBaja(i * 2 + 1), copa, l, { capa: 1, ladera: 0.7 }), franjas))'], // en la capa 1, como el pasto: tierra adentro, el lago no los refleja
    ['siembra(maguey(), nor, mag)', 'siembra(magueyGordo(), nor, mag, { capa: 1 })'], ['siembra(roca(i * 2), pi, l, { ladeo: 0.6 })', 'siembra(piedraDeCoral(i + 1), pi, l, { ladeo: 0.5, capa: 1 })'],
    // Las matas del suelo son riñonina: van pegadas a la arena y siguen la pendiente. Solo donde el suelo ya está pintado de bejuco.
    ['siembra(mata(), monte, matas)', 'siembra(rinonina(), monte, matas, { capa: 1, ladera: 1, sombra: false })'],
    ['for (let i = 0; i < 1500; i++) {', 'for (let i = 0; i < 4900; i++) {'],
    [`const x = mezcla(-75, 95, az()), z = mezcla(20, 116, az()), y = altura(x, z);
    if (y < 0.3 || y > 20 || (enPueblo(x, z) > 0.02 && z > 86)`, `const x = mezcla(-75, 95, az()), z = mezcla(26, 126, az()), y = altura(x, z);
    if (y < 0.3 || y > 20 || (x < -13 && z > 86 && z < 121)`],
    [`if (g < 0.56 || tapa(x, y, z, 0.6, 0.9) || !cabe(x, z, 0.5)) continue;
    matas.push([x, y - 0.1, z, 0.55 + az() * 0.6, az() < 0.12 ? '#e9b24a' : VERDES[i % 5]]);`, `if (g < 0 || bejuco(x, z) < 0.5 || !cabe(x, z, 0.95)) continue;
    matas.push([x, y - 0.02, z, 0.85 + az() * 0.45, VERDES[i % 5]]);`],
    [`const VERDES = ['#5f9f52', '#6fae58', '#4f9160', '#83b85c', '#569a6c'], OTONO = ['#ff8fb8', '#ff7aa8', '#ffa6c8'];`, `const VERDES = ['#7fa860', '#8fb56a', '#6f9f66', '#9dbb68', '#78a672'], OTONO = ['#b99a58', '#a9a35c', '#c08f5a'];`],
    // El primer plano: menos zacate, del color de la duna, y conchas en vez de flores.
    [`if (g + prim * 0.16 < 0.54) continue;`, `if (az() < 0.045 + prim * 0.05 && lejosDelRio(x, z) > 1.6) flores.push([x, y + 0.01, z, 0.9 + az() * 1.1, FL[Math.floor(az() * 6)]]);
    if (g < 0.66 || az() < 0.35) continue;`],
    [`hierbas.push([x, y - 0.03, z, 0.62 + az() * 0.75, ['#6fa64c', '#7fb354', '#639a48', '#93bf5e'][i % 4]]);
    if (az() < 0.09 + prim * 0.13) flores.push([x + 0.3, y, z + 0.1, 0.85 + az() * 0.8, FL[Math.floor(az() * 6)]]);`, `hierbas.push([x, y - 0.03, z, 0.8 + az() * 0.7, ['#b9b878', '#a8b06a', '#c6bf82', '#9fae6c'][i % 4]]);`],
    [`const FL = ['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61'];`, `const FL = ['#fff3e0', '#f0705a', '#f9b7a6', '#ffd9a0', '#e88f86', '#bfe6dc'];`],
    ['siembra(hierba(), pasto, hierbas, { sombra: false, capa: 1 })', 'siembra(zacate(brizna), pasto, hierbas, { sombra: false, capa: 1 })'], ['siembra(flor(), nor, flores, { sombra: false, capa: 1 })', 'siembra(conchaTirada(), nor, flores, { sombra: false, capa: 1, ladera: 1 })'],
    // El mangle, en el lugar de los juncos: menos matas y más grandes.
    [`&& az() < 0.42) juncos.push([x + (az() - 0.5) * 1.3, Math.max(altura(x, z), AGUA - 0.2) - 0.05, z + (az() - 0.5) * 0.9, 0.7 + az() * 0.3, '#ffffff']);`, `&& az() < 0.42 && juncos.push(0) % 3 === 1) manglar.push([x + (az() - 0.5) * 0.8, Math.max(altura(x, z), AGUA - 0.3) + 0.1, z + (az() - 0.5) * 0.9, 0.95 + az() * 0.55, VERDES[i % 3]]);`],
    [`const juncos = [], P = playa;`, `const juncos = [], P = playa, manglar = [[24.6, 0.1, 94.6, 1.7, VERDES[0]], [46.6, 0.1, 89.4, 1.6, VERDES[2]], [54.2, 0.2, 93.2, 1.5, VERDES[0]]].map(([x, , z, s, c]) => [x, altura(x, z) + 0.1, z, s, c]);`],
    ['siembra(junco(), nor, juncos, { capa: 0 })', 'siembra(mangle(), nor, manglar, { capa: 0 })'],
    // Lo que sigue la pendiente: se acuesta con el suelo.
    [`{ sombra = true, capa = 0, ladeo = 0.05 } = {}) {`, `{ sombra = true, capa = 0, ladeo = 0.05, ladera = 0, recto = false } = {}) {`],
    [`E.set((az() - 0.5) * ladeo, az() * 6.283, (az() - 0.5) * ladeo);
    im.set`, `E.set((az() - 0.5) * ladeo, recto ? 0 : az() * 6.283, (az() - 0.5) * ladeo);
    im.set`],
    [`S.set(s, s * alto, s)));
    im.setColorAt`, `S.set(s, s * alto, s)));
    if (ladera) { const n = new T.Vector3(altura(x - 0.7, z) - altura(x + 0.7, z), 1.4 / ladera, altura(x, z - 0.7) - altura(x, z + 0.7)).normalize(); im.setMatrixAt(i, M.compose(V, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n).multiply(Q), S)); }
    im.setColorAt`],
    [`['#a9b4b2', '#93a3a8', '#bfc3b6'][Math.floor(az() * 3)]`, `['#e2b9a0', '#cfa992', '#ecd6bc'][Math.floor(az() * 3)]`],
    ['/** `franjas`: en cuántas se parte', 'const max0 = (v) => Math.max(0, v);\n/** `franjas`: en cuántas se parte'],
    // Tampoco nada encima de la tortuga de arena, ni palmeras delante de la torre de caracol y la aleta.
    // Entre el mirador del huerto y las lanchas no crece nada alto: una palmera tapaba a la osezna en la cosecha.
    // Ni en la pista del circo, ni bajo la carpa, ni alrededor de la fogata: ahí se paran y se sientan. La riñonina se cuenta con todo y sus guías.
    [`if (enClaro(x, z, r * s) ||`, `if ([[19, 109.2, 4.5], [19, 100.6, 5.2], [-9, 105.2, 5.4]].some(([a, b, k]) => Math.hypot(x - a, z - b) < k + (r < 0 ? 0.4 : 1.25 * s)) || Math.hypot((x + 33.4) / 1.25, z - 118.8) < 2.3 + max0(r * s) || (alto > 2 && x > -27 && x < -12 && z > 58 && z < 86) || (alto > 2 && x > -1 && x < 14 && z > 83 && z < 104 && Math.abs((x - 13.5) * 0.86 - (z - 102) * 0.51) < 4.4) || enClaro(x, z, r * s) ||`],
    // Detrás del pueblo, la mitad del cocotal joven.
    [`if (az() < 0.94) cafe.push(`, `if (az() < 0.42) cafe.push(`],
    ['arbol = siembra(florido(), ho,', 'arbol = siembra(peinado(), ho,'], ['2.35, VERDES[1]]])', '2.2, VERDES[1]]], { recto: true })'], // peinado por el viento hacia la derecha: no tapa la librería
    ['enFranjas(siembra(mata(true), ho, cafe, { ladeo: 0.4 }), franjas)', 'enFranjas(siembra(cocoChico(), ho, cafe, { ladeo: 0.3 }), franjas)'],
  ],
  // Tampoco se repiten en el espejo el muelle del tren (36 mil) ni lo del río (48 mil, abajo en montar.js).
  // La isla del faro y el muelle quedan a más de doscientos metros: lo que mide menos de dos metros sesenta no hace sombra.
  'faro.js': [['  return [m, v].map((q) => q.geometria());', `  for (const g of m.partes) { g.computeBoundingBox(); if (g.boundingBox.getSize(new T.Vector3()).length() < 2.6) g.sinSombra = true; }
  return [m, v].map((q) => q.geometria());`]],
  'tren.js': [['  const g = new T.Mesh(m.geometria(), mate()), w =', `  for (const g of m.partes) { g.computeBoundingBox(); if (g.boundingBox.getSize(new T.Vector3()).length() < 2.6) g.sinSombra = true; }
  const g = new T.Mesh(m.geometria(), mate()), w =`], ['  G.add(g, w);\n  G.userData.farol', '  g.layers.set(1);\n  G.add(g, w);\n  G.userData.farol']],
  // De la montaña de antes, al fondo, se quita lo que queda bajo el agua: nadie lo ve y era la mitad de su malla.
  'lejania.js': [[`a.setXYZ(i, x, suelo(x, z), z); }\n  g.computeVertexNormals();`, `a.setXYZ(i, x, suelo(x, z), z); }\n  g.computeVertexNormals();\n  { const x = g.index.array, l = []; for (let i = 0; i < x.length; i += 3) if (Math.max(a.getY(x[i]), a.getY(x[i + 1]), a.getY(x[i + 2])) * Q + BAJA > -1.2) l.push(x[i], x[i + 1], x[i + 2]); g.setIndex(l); }`]],
  // Lo menudo del pueblo no hace sombra: lo que mide menos de un metro setenta de punta a punta se dibuja una sola vez.
  'pueblo.js': [['  const quieto = new T.Mesh(m.geometria(), mate())', `  for (const g of m.partes) { g.computeBoundingBox(); const b = g.boundingBox; if (Math.hypot(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) < 1.7) g.sinSombra = true; }
  const quieto = new T.Mesh(m.geometria(), mate())`]],
  // Quienes van en las cabinas del teleférico son estatuas de treinta puntos de alto en la portada, y pesaban más que la plaza: se juntan los puntos que caen a menos de dos centímetros. Al subirse, la app pone al de verdad.
  'teleferico.js': [[`import { estatua, pielYLinea } from './osos.js';`, `import { estatua as estatuaFina, pielYLinea } from './osos.js';\nimport { aligera } from './pueblo-aligera.js';\nconst estatua = (...a) => estatuaFina(...a).map((g) => aligera(g, 3.1));`]],
  'montar.js': [['  const veg = vegetacion(', '  sinEspejo(ri); linternas.children[0].layers.set(1); // las piedras, las pozas y lo que crece junto al río tampoco se repiten en el lago; de los faroles, solo la luz\n  const veg = vegetacion(']],
  // Las nubes, con menos caras y fuera del espejo del lago, que solo muestra su tono.
  'cielo.js': [['new T.IcosahedronGeometry(1, 4)', 'new T.IcosahedronGeometry(1, 3)'], ['  banco.frustumCulled = false;', '  banco.frustumCulled = false; banco.layers.set(1);']] });
  void cambia;
};
