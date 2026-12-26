// Pone el «Tú» de cada mapa en una carpeta del repositorio: copia sus módulos a `valle3d/fuente/` y hace los cambios chicos que pide osos.js. Si algo no está tal como se espera, se detiene sin tocar nada.
//   node pon.mjs <carpeta del repositorio> [--todos | --solo=<islas, volcan o ceiba>]
// Cada mundo baja solo el suyo (`tu-mapa.js`, uno por carpeta). Con `--todos`, el valle lleva los seis: es para la hoja de revisión, no para la app. Con `--solo=…`, el valle lleva ese: es para probar a los tres que todavía no tienen mapa.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), [, , repo] = process.argv, todos = process.argv.includes('--todos'), solo = process.argv.find((a) => a.startsWith('--solo='))?.slice(7);
if (!repo) { console.error('Uso: node pon.mjs <carpeta del repositorio> [--todos]'); process.exit(1); }
const fuente = join(repo, 'valle3d/fuente'), NOMBRE = { valle: 'Valle', reino: 'Reino', remiendo: 'Remiendo', islas: 'Islas', volcan: 'Volcan', ceiba: 'Ceiba' };
/** Archivo → pares [lo que hay, lo que queda]. Lo que ya trajeron los guardianes (las piezas con hueso propio) no se repite. */
const CAMBIOS = {
  'osos.js': [
    ["import { vistenPatria } from './ropa-patria.js';", "import { vistenPatria } from './ropa-patria.js';\nimport { deCamino, encimaTu, vistenTu } from './tu-mapa.js';"],
    ['    if (v >= 20) { reparteDeMas(', '    if (v >= 50) { si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso (guardianes)\n    if (v >= 20) { reparteDeMas('],
    ['    if (vColor.r < -5.) outgoingLight', '    if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight'], // lo que alumbra siempre
    ['demas: m.demas, regazo }]', 'demas: m.demas, regazo, piezas: m.piezas, mueve: m.mueve, holgura: m.holgura }]'],
    ['  else if (art.regazo) huesoDelRegazo(b);\n', '  else if (art.regazo) huesoDelRegazo(b);\n  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n'],
    ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;'],
['VESTIR[`${q}-${t}`] = (m) => VESTIR.tu(m, peana, ATUENDO[t]);', 'VESTIR[`${q}-${t}`] = (m) => VESTIR.tu(m, peana, ATUENDO[t]);\nObject.assign(VESTIR, vistenTu({ ...COSE, PELO, ORO, tela, linea, pano, ala, visera })); // «Tú», con lo de este mapa\nObject.assign(PRENDAS, encimaTu);'],
    ['    VESTIR[q](m);\n', '    const suya = deCamino(q);\n    if (suya) suya(m); else VESTIR[q](m);\n'],
  ],
  'gestos.js': [
    ['return Object.assign(anima, { giroDe });', 'return Object.assign(anima, { giroDe, brazos, llega });'],
  ],
  'vida.js': [
    // El capote, cuando llueve. No se quita el sombrero.
    ["  let abrigo = null, puesto = 'tren',", "  let abrigo = null, capote = null, mojado = false, cubre = 0, acompanado = false, arrima = false, lleva = '', puesto = 'tren',"],
    ['    grupo: G, todos,\n', '    grupo: G, todos,\n    /** «Tú» se pone el capote mientras llueve. */\n    llueve(si, dt = 1, deUna = false) {\n      capote ??= conCapote((k) => yo.viste(\'capote\', k));\n      const ya = (cubre = capote(si, dt, deUna)) === 1;\n      if (ya !== mojado) { mojado = ya; this.vistelo(); }\n    },\n    /** Quiénes andan cerca de «Tú»: con alguien junto, lo que flota se aparta y la vara no apunta a quien tiene a la izquierda. */\n    acompana(quienes) {\n      const { position: o, rotation: { y } } = yo.obj;\n      acompanado = arrima = false;\n      for (const { p: [x, , z] } of quienes) { const a = x - o.x, b = z - o.z, d = Math.hypot(a, b); if (d < 11) acompanado = true; if (d < 11 && a * Math.cos(y) - b * Math.sin(y) > 0) arrima = true; }\n    },\n'],
    // El capote tapa la mochila: cuando ya cayó, los recuerdos ni se arman.
    ['vistelo(traje) { if (traje && traje !== puesto) yo.cambia(`tu-${puesto = traje}`); },', 'vistelo(traje) { if (traje) lleva = traje; const q = mojado ? \':\' : lleva; if (q && q !== puesto) yo.cambia(`tu-${puesto = q}`); },'],
    ["import { brillo, halos } from './camino.js';", "import { brillo, halos } from './camino.js';\nimport { alLlegar, conCapote, luzTu } from './tu-mapa.js';"],
    ["sube = { anda: 0, zanco: 0 }, mira = volteador();", "sube = { anda: 0, zanco: 0 }, mira = volteador(), llegada = alLlegar();"],
    ['return sube.anda > 0.01 ? (c?.va ? { ...sube, ...c.va } : sube) : { ...de, ...c };', 'return Object.assign(llegada(t, sube, sube.anda > 0.01 ? { ...sube, ...c?.va } : { ...de, ...c }, c), { acompanado, arrima, cubre });'],
    ['      sube.anda = anda;\n', '      sube.anda = anda;\n      sube.baja = baja;\n'],
    ['  // El farolito de la cumbre y una sombra', "  // De noche, «Tú» lleva su luz, en el hueso de lo que alumbra: la del casco, la del libro o la del hilo.\n  if (luzTu) { const [h, p, ...c] = luzTu; yo.huesos[h].add(halos([p.map((x, i) => (i < 3 ? x : x * 0.076))], ...c)); }\n  // El farolito de la cumbre y una sombra"],
  ],
  // En la orilla, lo mismo: al llegar de una compra hace su gesto, y de noche alumbra.
  'orilla.js': [
    ['      const hace = yo.hace = para?.mueve(t, dt, op);\n', "      const hace = yo.hace = para?.mueve(t, dt, op);\n      // Con lluvia, el capote; no cuando se sienta o se acuesta a hacer algo.\n      if (yo.oso) { const deUna = foto || !yo.capote; yo.cubre = (yo.capote ??= conCapote((k) => yo.oso.viste('capote', k)))(Boolean(op.llueve) && !para?.ocupado, dt, deUna); }\n"],
    ["import { sombras } from './vida.js';", "import { alLlegar, conCapote, luzTu } from './tu-mapa.js';\nimport { sombras } from './vida.js';"],
    ["    yo.sombra = sombras(1);\n", "    yo.sombra = sombras(1);\n    if (luzTu) { const [h, p, ...c] = luzTu, s = yo.cual.endsWith('-suelta') || yo.cual.endsWith('-echado'); (yo.oso.huesos[s && h > 18 ? 17 : h]).add(halos([p.map((x, i) => (i < 3 ? x : x * 0.033))], ...c)); }\n"],
    ['yo.oso?.anima(t, yo.pose || hace ? { ...pasos, ...hace, ...(hace?.manos ? null : yo.pose?.(t)) } : pasos);', 'yo.oso?.anima(t, (yo.llegada ??= alLlegar())(t, pasos, { ...pasos, ...(yo.pose || hace ? { ...hace, ...(hace?.manos ? null : yo.pose?.(t)) } : null), acompanado: op.acompanado, cubre: yo.cubre }, hace && { manos: 1 }));'],
  ],
  // El búho se posa en la vara, y va con ella.
  'companero.js': [
    ["import { mezcla, paso", "import { posaTu } from './tu-mapa.js';\nimport { mezcla, paso"],
    ["k === 'posado' ? yo.huesos[0] : G", "k === 'posado' ? yo.huesos[yo.anima.cargando >= 0 ? 18 + yo.anima.cargando : 17] : G"],
    ['35.2 + 60 * (1 - k), 69.5 + 90 * (1 - k) + brinca * 6, 22.9 - 30 * (1 - k)', 'posaTu[0] + 60 * (1 - k), posaTu[1] + 90 * (1 - k) + brinca * 6, posaTu[2] - 30 * (1 - k)'],
  ],
  // En la orilla del mundo remendado la aguja a veces se guarda: donde esté, va con la patita.
  // En un campamento con gesto propio, primero celebra la compra que lo trajo y luego hace lo del lugar.
  'remiendo/gestos-mundo.js': [
    ["import { mezcla, paso } from './util.js';", "import { COMPRA } from './tu-motor.js';\nimport { mezcla, paso } from './util.js';"],
    ['let en = -1, desde = 0,', 'let en = -1, aPie = false, desde = 0,'],
    ['  if (anda > 0.01) suelta = true;', '  if (anda > 0.01) suelta = aPie = true;'],
    ['{ en = i; desde = t; manda = 1; suelta = false; }', '{ en = i; desde = t + (aPie ? COMPRA : 0); manda = 1; suelta = aPie = false; }'],
    ['(t - desde) % VUELTA', 'max(0, t - desde) % VUELTA'],
  ],
  'remiendo/detenido.js': [
    ['M.copy(b[1].matrix).invert().multiply(M2', 'M.copy(b[1].matrix).invert().multiply(yo.oso.anima.vara).multiply(M2'],
    // Al llegar de andar, primero termina el gesto de la compra y después hace lo del lugar: si no, uno corta al otro.
    ["import { gira, suela } from './pasos.js';", "import { gira, suela } from './pasos.js';\nimport { COMPRA } from '../tu-motor.js';"],
    ['if (espera < ESPERA) espera = ESPERA; return paseando();', 'espera = Math.max(espera, yo.anda ? COMPRA + 0.3 : ESPERA); return paseando();'],
  ],
  // Se voltea hacia donde va, y al llegar otra vez al frente, en casi medio segundo: antes eran dos décimas y se veía como un tirón.
  'montar.js': [
    ['ori.mueve(reloj, dt, { hora: laHora(),', 'ori.mueve(reloj, dt, { hora: laHora(), llueve: tiempo.hoy.lluvia > 0.08,'],
    ['    ri.userData.llueve?.(tiempo.hoy.lluvia);', '    ri.userData.llueve?.(tiempo.hoy.lluvia);\n    osos.llueve(tiempo.hoy.lluvia > 0.08, dt, FOTO || !cuadro || reposo.matches);'],
    // Con alguien cerca (los tres hermanos cuando lo saludan, las visitas en la orilla), lo que lleva se aparta.
    ['    her.mueve(reloj, {', '    osos.acompana(her.activo ? Object.values(her.sitios) : []);\n    her.mueve(reloj, {'],
    ['ori.mueve(reloj, dt, { hora: laHora(),', 'ori.mueve(reloj, dt, { acompanado: alla.tres.length > 0, hora: laHora(),'],
    ['ponTu(paso(0, 0.08, u) * (1 - paso(0.92, 1, u)), sube.a < sube.de);', 'const v = Math.min(0.3, 0.5 / sube.dura); // medio segundo para voltearse, a la ida y al llegar\n      ponTu(paso(0, v, u) * (1 - paso(1 - v, 1, u)), sube.a < sube.de);'],
  ],
  // Los recuerdos de la mochila, de la app al osito: van donde iba el traje de la última parada.
  '../../app/static/orilla.js': [
    ['/** La última llegada a cada lugar, de la más antigua', `/** Los recuerdos que «Tú» lleva en la mochila (tu-recuerdos.js): una cuenta por región completa o por etapa y, después de los dos puntos, lo de la región donde va. Las paradas de antes del paseo no dejan. */
export function claveRecuerdos(ruta) {
  const cuentas = [];
  let van = [], donde = null;
  const junta = () => { if (van.length) cuentas.push(donde); van = []; };
  for (const p of ruta.pasadas) {
    if (p.turno == null) continue;
    const { id, clase, region } = lugarDeParada(p);
    if (clase === 'hito') { cuentas.push('oro'); continue; }
    if (region !== donde) { junta(); donde = region; }
    van.push(\`\${clase}_\${id}_\${region}\`);
    if (van.length === 6) junta();
  }
  return \`\${cuentas.slice(-18).join('.')}:\${van.join('.')}\`;
}
/** La última llegada a cada lugar, de la más antigua`],
  ],
  '../../app/static/paisaje-3d.js': [
    ["import { trajeActual } from './equipo.js';", "import { claveRecuerdos } from './orilla.js';"],
    ['traje: trajeActual(rutaCercana())', 'traje: claveRecuerdos(rutaCercana())'],
  ],
  '../../app/static/orilla-datos.js': [
    ["import { trajeActual } from './equipo.js';\n", ''],
    ["import { metros, paseo } from './orilla.js';", "import { claveRecuerdos, metros, paseo } from './orilla.js';"],
    ['traje: trajeActual(ruta)', 'traje: claveRecuerdos(ruta)'],
  ],
};
const sale = new Map();
for (const [archivo, pares] of Object.entries(CAMBIOS)) {
  let t = readFileSync(join(fuente, archivo), 'utf8').replace('si[i * 4] = v - 9; sw', 'si[i * 4] = v - 50 + (m.demas ? 41 : 18); sw'); // los guardianes solo contaban con los osos de más huesos
  for (const [a, b] of pares) {
    if (b && t.includes(b)) continue; // ya lo trajeron los guardianes
    if (t.split(a).length !== 2) { console.error(`${archivo}: no encuentro una sola vez «${a.slice(0, 90)}»`); process.exit(1); }
    t = t.replace(a, () => b);
  }
  sale.set(archivo, t);
}
// El traje del mapa ocupa el lugar de las siete ropas de las paradas; lo que cambia con el camino son los recuerdos de la mochila, que van en el nombre: `tu-lago.oro:descanso_casa_bosque` (tu-recuerdos.js).
const mapa = (ids, de) => `// Quién es «Tú» en este mapa.
${ids.map((i) => `import { luz${NOMBRE[i]}, POSA_${i.toUpperCase()}, tu${NOMBRE[i]} } from '${de}tu-${i}.js';`).join('\n')}
import { capote, visteTu } from '${de}tu-comun.js';
import { leeRecuerdos } from '${de}tu-recuerdos.js';

export { conCapote } from '${de}tu-comun.js';
export { alLlegar } from '${de}tu-motor.js';
const TRAJES = { ${ids.map((i) => `${i}: tu${NOMBRE[i]}`).join(', ')} };
let cose = null;
/** «tu», en la montaña, con su peana; «caminante», en la orilla. Después, los recuerdos de la mochila y, en la orilla del mundo remendado, cómo lleva la vara. */
const haz = (q) => {
  const [, quien, resto, como] = /^(tu|caminante)(?:-(.*?))?(-suelta|-echado)?$/.exec(q), traje = TRAJES[resto] ?? TRAJES.${ids[0]};
  return (m) => visteTu(m, cose, traje(cose), quien === 'tu', { suelta: Boolean(como), echado: como === '-echado', recuerdos: leeRecuerdos(resto) });
};
export const vistenTu = (c) => { cose = c; return { tu: haz('tu'), caminante: haz('caminante') }; };
/** Con qué ropa se arma, si es «Tú» y lo de su mochila cambió. */
export const deCamino = (q) => (/^(tu|caminante)-/.test(q) ? haz(q) : null);
/** Lo que se pone encima según el día: el capote cuando llueve. */
export const encimaTu = { capote: (m, _baja, [cayo] = [1]) => capote(m, cose, TRAJES.${ids[0]}(cose).capote, cayo) };
export const luzTu = luz${NOMBRE[ids[0]]}, posaTu = POSA_${ids[0].toUpperCase()};
`;
for (const f of ['tu-comun.js', 'tu-motor.js', 'tu-recuerdos.js', ...Object.keys(NOMBRE).map((i) => `tu-${i}.js`)]) copyFileSync(join(aqui, f), join(fuente, f));
for (const [archivo, t] of sale) writeFileSync(join(fuente, archivo), t);
writeFileSync(join(fuente, 'tu-mapa.js'), mapa(solo ? [solo] : todos ? Object.keys(NOMBRE) : ['valle'], './'));
for (const i of ['reino', 'remiendo']) writeFileSync(join(fuente, i, 'tu-mapa.js'), mapa([i], '../'));
console.log('Listo.');
