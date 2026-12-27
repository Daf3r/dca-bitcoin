// El día de los diez en el puerto helado: quién está en la plaza en cada rato, con los vecinos de siempre en su guion de verdad (guiones.js) y esta gente en el sitio de quien ese rato no está.
//   node ola-dia.mjs /tmp/dia                       una foto de cada rato, acercada a la plaza, y la revisión: cuántos hay, si dos se enciman, si alguien le tapa la cara a otro, cuántos de los diez se ven en el teléfono y si a alguien le tocan más de dos descansos seguidos
//   SOLO=siesta node ola-dia.mjs /tmp/dia           un rato nada más
//   PORTADA=780x1688 SOLO=bote node ola-dia.mjs …   en la portada entera (1920x1080, el monitor)
//   CERCA=-28,2,105,2 SOLO=bote node ola-dia.mjs …  de cerca: qué se mira y con qué abertura
// Lo que hace cada quien con las manos está en montes/ola-oficios.js; las cosas, en montes/ola-cosas.js. La ficha, en LA-MONTANA.md, § 20.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAE, CAJA, de, JUNTA, nino } from './remendado-gestos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), carpeta = resolve(process.argv[2] ?? '/tmp/dia'), AMBOS = ['osezna', 'osezno'];
/** Uno de los diez, con su talla. `t` lo pone en mitad de su gesto; sin `mas.manos`, las manos hacen su oficio. */
const TALLA = { timonel: 3.5, gaviera: 3.35, hoyero: 3.4, trineera: 3.35, velera: 3.35, calafate: 3.45, boyera: 3.35, hielera: 3.45, caldera: 3.35, grumete: 2.5 }, DIEZ = Object.keys(TALLA);
const el = (quien, x, z, ry, t, mas = {}) => ({ ...de(quien, TALLA[quien], x, z, ry, mas), t, pose: mas.pose ?? {} });
/** Una cosa del puerto en su sitio; `r`, cuánto ocupa, para la revisión. */
const pon = (que, x, z, ry = 0, r = 0.9, con = [], s = 0.034) => ({ que, con, p: [x, null, z], r: [0, ry, 0], s, ocupa: r });

/** `turno`, el de la app; `sin`, los de siempre que ese rato descansan (o que se dibujan aquí, en otro sitio). */
/** En su hoyo, delante de la plaza (montes/ola-c-piezas.js: hoyo): ahí se queda buena parte del día, y también se ve en el teléfono. */
const EN_EL_HOYO = el('hoyero', -28.8, 113.2, -0.6, 3);
export const RATOS = [
  { id: 'caldo-alba', turno: 'amanece', horas: ['amanecer'], sin: ['maestra', 'cartero', 'globero', 'osezno'], que: 'El primer caldo: se enciende la olla y se sirve a quien vuelve del hielo.',
    osos: [el('caldera', -47.2, 108.8, 0.1, 3.4), el('timonel', -42.8, 109.6, -0.5, 5.4), EN_EL_HOYO, nino('osezno', -38.6, 107.2, -0.8, { cielo: 0.1 })], cosas: [pon('ollaOla', -46.3, 111.5, 0.2, 1.3)] },
  { id: 'hielo', turno: 'manana', horas: ['dia'], sin: ['cartero', 'musico', 'panadera'], que: 'Llega el hielo del día: se apila y sale en el trineo, mientras empieza la escuela.',
    osos: [el('hielera', -28.8, 104.2, 0.15, 3.2), el('trineera', -22.6, 103.8, -0.4, 5.6), el('grumete', -40, 107.2, 2.5, 2)], cosas: [pon('hieloOla', -28.2, 107.4, 0.12, 1.7), pon('trineoOla', -22.4, 107.2, -0.2, 2)] },
  { id: 'velas', turno: 'mananaLibre', horas: ['dia'], sin: ['panadera', 'abuela', 'cartero', ...AMBOS], que: 'Se remienda la vela mayor.',
    osos: [el('velera', -30.4, 104.8, 0.1, 1.5), el('gaviera', -34.6, 103.2, 0.3, 7), el('grumete', -41.6, 108.2, 0.45, 3), nino('osezna', -38, 105.4, 0.7, { cielo: 0.2 }), de('cartero', 3.4, -43, 102.2, 0.6)], cosas: [pon('velasOla', -30.2, 108, 0.1, 1.1)] },
  { id: 'carrera', turno: 'salida', horas: ['dia'], sin: ['maestra', 'abuela', 'musico', 'cartero', ...AMBOS], que: 'Al salir de clase se arman las velitas de correr en el hielo.',
    osos: [el('grumete', -29.6, 106.4, -0.2, 6), el('trineera', -34, 103.6, 0.2, 5.4), el('timonel', -21.4, 103.6, -0.3, 5), nino('osezna', -37.6, 106.8, 0.5, { cielo: 0.15 }, { manos: [CAE, { en: [27, 40, 27], dedos: [-0.3, 0.1, 0.95], palma: [-0.95, 0, -0.3], polo: [40, 28, 2] }] }), nino('osezno', -18.6, 107.4, -0.9, { cielo: 0.15 }), de('cartero', 3.4, -43, 102.2, 0.6)], cosas: [pon('velitaOla', -35.4, 108.2, 0.5, 0.8, ['#c4472f']), pon('velitaOla', -21.6, 109.8, -0.3, 0.8)] },
  { id: 'siesta', turno: 'siesta', horas: ['dia'], sin: ['cartero', 'globero'], que: 'Mediodía quieto: se cose, se remueve la olla y se pesca.',
    osos: [el('velera', -45.6, 108.4, 0.1, 1.5), el('caldera', -24.8, 103.8, -0.2, 7), EN_EL_HOYO], cosas: [pon('ollaOla', -23.8, 106.6, 0.2, 1.3)] },
  { id: 'bote', turno: 'tarde', horas: ['dia'], sin: ['panadera', 'globero', 'musico'], que: 'Se calafatea un bote: hierro, mazo y estopa.',
    osos: [el('calafate', -46.6, 108.6, 0.05, 1.45), el('timonel', -42, 109.6, -0.7, 5.4), el('grumete', -50.8, 110.6, 0.7, 4)], cosas: [pon('boteOla', -46.6, 110.8, 0.05, 1)] },
  { id: 'boyas', turno: 'vuelta', horas: ['tarde', 'noche', 0.45], sin: ['cartero', 'abuela', 'panadera'], que: 'Se encienden las boyas antes de que oscurezca y se les lleva su lugar en el hielo.',
    osos: [el('boyera', -46, 108.6, 0, 5), el('gaviera', -41, 109, -0.5, 7), el('hielera', -21.6, 105, -0.3, 3.4)], cosas: [pon('boyaOla', -48.2, 111.8, 0.2, 1, [1]), pon('boyaOla', -44, 111.4, 0.9, 1, [0])] },
  { id: 'caldo', turno: 'pupusas', horas: ['noche'], sin: ['globero', 'maestra', 'abuela'], que: 'La olla grande: caldo para todo el puerto.',
    osos: [el('caldera', -46.8, 108.4, 0.15, 3.4), el('timonel', -23.4, 104, -0.3, 5), el('hielera', -42.2, 109.2, -0.5, 6)], cosas: [pon('ollaOla', -45.8, 111.1, 0.2, 1.3)] },
  { id: 'cuentos', turno: 'fresca', horas: ['noche'], sin: ['musico', 'panadera', 'osezno'], que: 'Quien lleva el timón cuenta de cuando se heló el puerto.',
    osos: [el('timonel', -32.4, 103.4, -0.05, 5.4), el('grumete', -29.4, 106.8, -2.5, 3), el('velera', -22.8, 104.6, -0.4, 1.5)], cosas: [] },
  { id: 'lluvia', turno: 'tp-lluvia', horas: ['lluvia'], sin: ['cartero', 'panadera', 'musico'], tiempo: { lluvia: 1, gris: 1, viento: 0.6, charcos: 0.8, arco: 0, doble: 0, mar: 0 }, que: 'Con lluvia sale quien trae hule: la boya se queda encendida y en el hoyo se sigue pescando.',
    osos: [el('boyera', -22, 104.6, -0.2, 5), el('timonel', -44.4, 109.2, -0.3, 5.4), EN_EL_HOYO], cosas: [pon('boyaOla', -24.4, 107.2, 0.2, 1, [1])] },
  { id: 'mercado', turno: 'mercado', horas: ['dia'], sin: ['abuela', 'cartero', 'musico'], que: 'Sábado de pescado fresco sobre hielo.',
    osos: [el('hoyero', -47.6, 108, 0.05, 3, { guarda: true, manos: [CAJA, CAJA] }), el('trineera', -43, 110.4, -0.5, 5.6), el('hielera', -27, 103.4, 0.1, 3.2)], cosas: [pon('pescadosOla', -47.2, 110.5, 0.05, 1.5)] },
  { id: 'misa', turno: 'misa', hoy: '2026-11-15', horas: ['dia'], sin: ['panadera', 'globero', 'musico'], que: 'Domingo: van llegando a la iglesia, y nadie trae trabajo.',
    osos: [el('timonel', -34.8, 102.6, -0.8, 1, { manos: [JUNTA, JUNTA] }), el('caldera', -30.8, 104.4, -0.7, 1, { guarda: true, manos: [JUNTA, JUNTA] }), el('velera', -26.4, 103, -0.6, 0.2, { guarda: true, manos: [JUNTA, JUNTA] })], cosas: [] },
  { id: 'calla', turno: 'tarde', hoy: '2027-03-26', horas: ['dia'], sin: ['cartero', 'globero', 'maestra'], que: 'Jueves y Viernes Santo, y 1 y 2 de noviembre: tres de pie, sin cosas ni gestos.',
    osos: [el('timonel', -27.3, 102.6, 0, 1, { manos: [JUNTA, JUNTA], pose: { baja: 0.3 } }), el('velera', -21, 102.8, -0.3, 0.2, { guarda: true, manos: [JUNTA, JUNTA], pose: { baja: 0.3 } }), el('gaviera', -24.1, 103, -0.15, 1, { manos: [JUNTA, JUNTA], pose: { baja: 0.3 } })], cosas: [] },
];

/** La toma de un rato. */
const toma = (r) => {
  const [an, al] = process.env.PORTADA?.split('x').map(Number) ?? [1440, 600], C = process.env.CERCA?.split(',').map(Number);
  const foto = { t: 34, horas: r.horas, altitud: 0.55, reparto: { sin: ['tu', ...(r.sin ?? [])], osos: r.osos, cosas: r.cosas.map(({ ocupa: _o, ...c }) => c) } };
  return { nombre: `dia-${r.id}`, an, al, dia: { turno: r.turno, ...(r.hoy && { hoy: r.hoy }), ...(r.tiempo && { tiempo: r.tiempo }) }, foto: process.env.PORTADA ? foto : { ...foto, p: [0, 23.82, 220], o: C?.slice(0, 3) ?? [-33, 5.4, 103], fov: C?.[3] ?? 9.4, cerca: 60, altitud: 1 } };
};

// ── La revisión, con los puestos que de verdad salieron en la foto ──
const OJOS = { monitor: [0, 23.82, 220], teléfono: [-102, 45, 200] }, FUENTE = { x: -45.6, z: 104.2, ancho: 2.3 };
/** A qué altura del ancho de la foto del teléfono (0 a 1) cae un punto del suelo de la plaza: sale de cuatro puntos medidos con TOCA. */
const enTelefono = (() => {
  const P = [[-49.1, 97.3, 220, 1280], [-47.6, 114.5, 400, 1380], [-31.5, 108.3, 580, 1280], [-12.3, 100.3, 740, 1180], [-55.5, 109.6, 220, 1380], [-23.6, 113.1, 740, 1280], [-40.3, 102.8, 400, 1280], [-39.8, 119.3, 580, 1380]], A = [], b = [];
  for (const [x, z, u, v] of P) { A.push([x, z, 1, 0, 0, 0, -u * x, -u * z], [0, 0, 0, x, z, 1, -v * x, -v * z]); b.push(u, v); }
  const n = 8, M = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => A.reduce((s, f, k) => s + f[i] * (j < n ? f[j] : b[k]), 0)));
  for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } }
  const h = M.map((f, i) => f[n] / f[i]);
  return (x, z) => { const w = h[6] * x + h[7] * z + 1; return [(h[0] * x + h[1] * z + h[2]) / w, (h[3] * x + h[4] * z + h[5]) / w]; };
})();
const revisa = (nombre, sitios) => {
  const r = RATOS.find((q) => `dia-${q.id}` === nombre), G = sitios.map(([, x, y, z, , alto]) => ({ x, y: Math.max(y, 0), z, alto })).filter((q) => q.alto > 1.7 && q.alto < 10 && q.x > -60 && q.x < -12 && q.z > 94 && q.z < 118), mio = (q) => r.osos.find((o) => Math.hypot(o.p[0] - q.x, o.p[2] - q.z) < 0.1), malos = [], hoy = [];
  for (const q of G) if (mio(q) && Math.hypot(q.x - FUENTE.x, q.z - FUENTE.z) < FUENTE.ancho + 0.7) malos.push(`${mio(q).quien} se mete en la fuente`);
  const nom = (q) => mio(q)?.quien ?? `vecino en ${q.x}, ${q.z}`;
  for (const c of r.cosas) for (const q of G) { const d = Math.hypot(c.p[0] - q.x, c.p[2] - q.z); if (d < c.ocupa + 0.55) malos.push(`${nom(q)} pisa ${c.que} (a ${d.toFixed(2)} m)`); }
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
    const a = G[i], b = G[j], d = Math.hypot(a.x - b.x, a.z - b.z), aire = a.alto > 3 && b.alto > 3 ? 2.2 : a.alto > 3 || b.alto > 3 ? 1.8 : 1.65, l = mio(a) || mio(b) ? malos : hoy;
    if (d < (Math.abs(a.y - b.y) > 2.4 ? 0 : aire)) l.push(`muy juntos: ${nom(a)} y ${nom(b)}, a ${d.toFixed(2)} m`);
    for (const [cual, O] of Object.entries(OJOS)) {
      const [cerca, lejos] = Math.hypot(a.x - O[0], a.z - O[2]) < Math.hypot(b.x - O[0], b.z - O[2]) ? [a, b] : [b, a], ve = (q, h) => { const L = Math.hypot(q.x - O[0], q.z - O[2]); return [((q.y + q.alto * h - O[1]) / L) * 124, L]; };
      const c = ve(lejos, 0.72), k = 124 / c[1], px = (q) => Math.atan2(q.x - O[0], O[2] - q.z) * 124, R = 0.27 * lejos.alto * k;
      if (Math.abs(px(cerca) - px(lejos)) < R + 0.3 * cerca.alto && ve(cerca, 1.02)[0] > c[0] - R * 0.45 && ve(cerca, 0)[0] < c[0] + R) l.push(`${cual}: ${nom(cerca)} le tapa la cara a ${nom(lejos)}`);
    }
  }
  const ven = r.osos.filter((o) => DIEZ.includes(o.quien)).filter((o) => { const [u, v] = enTelefono(o.p[0], o.p[2]); return u > 40 && u < 740 && v < 1420; });
  if (G.length > 8) malos.push(`${G.length} en la plaza: más que hoy`); if (ven.length < 3) malos.push(`en el teléfono solo se ven ${ven.length} de los diez`);
  if (process.env.SITIOS) console.log(G.map((q) => `${nom(q)} ${q.alto}`).join(' · '));
  console.log(`${nombre}: ${G.length} en la plaza, ${ven.length} de los diez en el teléfono${malos.length ? `\n  ${malos.join('\n  ')}` : ' · en orden'}${hoy.length ? ` (entre los vecinos, ${hoy.length} roces que ya están así en la app)` : ''}`);
  return malos.length;
};

// ── Los descansos: que ninguno de los ocho falte más de dos ratos seguidos ──
const OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'], EN_CASA = { siesta: ['maestra'], lluvia: ['musico'] };
const DIAS = { 'De lunes a viernes': 'caldo-alba hielo velas carrera siesta bote boyas caldo cuentos', Domingo: 'caldo-alba misa velas siesta bote boyas caldo cuentos', Sábado: 'caldo-alba mercado velas siesta bote boyas caldo cuentos', 'Con lluvia': 'caldo-alba hielo velas carrera siesta lluvia caldo cuentos' };
const faltan = (id) => { const r = RATOS.find((q) => q.id === id); return OCHO.filter((q) => ((r.sin ?? []).includes(q) || EN_CASA[id]?.includes(q)) && !r.osos.some((o) => o.quien === q)); };
const descansos = () => {
  let mal = 0;
  for (const [dia, l] of Object.entries(DIAS)) {
    const R = l.split(' '), seguidos = (q) => { let n = 0, m = 0; for (const id of [...R, ...R]) { n = faltan(id).includes(q) ? n + 1 : 0; m = Math.max(m, n); } return m; };
    console.log(`${dia}: ${OCHO.map((q) => `${q} ${R.filter((id) => faltan(id).includes(q)).length} (${seguidos(q)})`).join(' · ')} || ${DIEZ.map((q) => `${q} ${R.filter((id) => RATOS.find((r) => r.id === id).osos.some((o) => o.quien === q)).length}`).join(' · ')}`);
    mal += OCHO.filter((q) => seguidos(q) > 2).length;
  }
  return mal;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(carpeta, { recursive: true });
  const L = RATOS.filter((r) => !process.env.SOLO || r.id.match(process.env.SOLO)), lista = process.env.SOLO || process.env.PORTADA || process.env.CERCA ? join(carpeta, 'tomas.json') : join(aqui, 'tomas/ola-dia.json');
  await writeFile(lista, `[\n${L.map((r) => JSON.stringify(toma(r))).join(',\n')}\n]\n`);
  if (process.env.LISTA) { console.log(lista); process.exit(0); }
  const h = spawn(process.execPath, [join(aqui, 'bocetos.mjs'), 'postales', 'm-ola-c', lista, carpeta], { env: { ...process.env, DONDE: '1' } });
  let t = ''; h.stdout.on('data', (d) => { t += d; }); h.stderr.on('data', (d) => process.stderr.write(d));
  await new Promise((s) => h.on('close', s));
  let fallos = descansos();
  for (const l of t.split('\n')) { const m = l.match(/^(dia-[\w-]+) (\[\[.*)$/); if (m) fallos += revisa(m[1], JSON.parse(m[2])); else if (/ llamadas /.test(l)) console.log(`  pesa: ${l}`); }
  console.log(fallos ? `${fallos} por arreglar` : 'todo en su sitio');
}
