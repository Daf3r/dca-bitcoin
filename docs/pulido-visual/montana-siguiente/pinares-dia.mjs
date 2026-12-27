// El día de los diez en el pueblo de los pinares: quién está en la plaza en cada rato, con los vecinos de siempre en su guion de verdad (guiones.js) y esta gente en el sitio de quien ese rato no está.
//   node pinares-dia.mjs /tmp/dia                       una foto de cada rato, acercada a la plaza, y la revisión: cuántos hay, si dos se enciman, si alguien le tapa la cara a otro, cuántos de los diez se ven en el teléfono y si a alguien le tocan más de dos descansos seguidos
//   SOLO=siesta node pinares-dia.mjs /tmp/dia           un rato nada más
//   PORTADA=780x1688 SOLO=viga node pinares-dia.mjs …   en la portada entera (1920x1080, el monitor)
//   CERCA=-28,2,105,2 SOLO=viga node pinares-dia.mjs …  de cerca: qué se mira y con qué abertura
// Lo que hace cada quien con las manos está en montes/pinares-oficios.js; las cosas, en montes/pinares-cosas.js. La ficha, en LA-MONTANA.md, § 21.
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { de, JUNTA, nino } from './remendado-gestos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), carpeta = resolve(process.argv[2] ?? '/tmp/dia'), AMBOS = ['osezna', 'osezno'];
/** Uno de los diez, con su talla. `t` lo pone en mitad de su gesto; sin `mas.manos`, las manos hacen su oficio. */
const TALLA = { farolera: 3.35, pinonero: 3.4, porteador: 3.5, puentera: 3.35, arrocero: 3.35, tetera: 3.35, papelera: 3.35, carpintera: 3.4, tamborero: 3.45, papalote: 2.5 }, DIEZ = Object.keys(TALLA);
const el = (quien, x, z, ry, t, mas = {}) => ({ ...de(quien, TALLA[quien.split('~')[0]], x, z, ry, mas), t, pose: mas.pose ?? {} });
/** Una cosa del pueblo en su sitio; `r`, cuánto ocupa, para la revisión. */
const pon = (que, x, z, ry = 0, r = 0.9, s = 0.034) => ({ que, con: [], p: [x, null, z], r: [0, ry, 0], s, ocupa: r });
const LIBRES = { guarda: true, manos: [JUNTA, JUNTA] }, QUIETO = { ...LIBRES, pose: { baja: 0.3 } };

/** `turno`, el de la app; `sin`, los de siempre que ese rato descansan (o que se dibujan aquí, en otro sitio). */
export const RATOS = [
  { id: 'te-alba', turno: 'amanece', horas: ['amanecer'], sin: ['maestra', 'cartero', 'globero', 'osezno'], que: 'El primer té: se enciende el brasero y se sirve a quien ya va a las terrazas.',
    osos: [el('tetera', -47.2, 108.8, 0.1, 9), el('tamborero', -42.6, 109.4, -0.5, 3), el('arrocero', -23.4, 107.2, -0.5, 5), nino('osezno', -38.6, 107.2, -0.8, { cielo: 0.1 })], cosas: [pon('teDePinar', -46.6, 111.8, 0.15, 1.5)] },
  { id: 'carga', turno: 'manana', horas: ['dia'], sin: ['cartero', 'musico', 'panadera'], que: 'Llega la carga del día y se reparte: lo que va para arriba, a la espalda.',
    osos: [el('porteador', -29.4, 104.4, 0.15, 6), el('puentera', -22.6, 103.8, -0.4, 4), el('papalote', -40, 107.2, 2.5, 3)], cosas: [pon('cargaDePinar', -28.4, 107.4, 0.12, 1.7), pon('puenteDePinar', -21.6, 107.4, -0.2, 1.9, 0.03)] },
  { id: 'papel', turno: 'mananaLibre', horas: ['dia'], sin: ['panadera', 'abuela', 'cartero', ...AMBOS], que: 'Se hace el papel de las ventanas: se mece el bastidor y las hojas se secan al sol.',
    osos: [el('papelera', -30.6, 106, 0.1, 3), el('farolera', -34.8, 103.2, 0.3, 5), el('papalote', -41.6, 108.2, 0.45, 3), nino('osezna', -38, 105.4, 0.7, { cielo: 0.2 }), de('cartero', 3.4, -43, 102.2, 0.6)], cosas: [pon('papelDePinar', -17, 105.4, -0.3, 2.1, 0.03)] },
  { id: 'papalotes', turno: 'salida', horas: ['dia'], sin: ['maestra', 'abuela', 'musico', 'cartero', ...AMBOS], que: 'Al salir de clase se arman papalotes con el papel de la mañana.',
    osos: [el('papalote', -29.6, 106.4, -0.2, 3), el('papelera', -34, 103.4, 0.2, 3), el('carpintera', -21.8, 104.2, -0.3, 5), nino('osezna', -37.6, 106.8, 0.5, { cielo: 0.3 }), nino('osezno', -25.4, 107.6, -0.5, { cielo: 0.3 }), de('cartero', 3.4, -43, 102.2, 0.6)], cosas: [pon('papalotesDePinar', -17.2, 105, -0.25, 1.9, 0.028)] },
  { id: 'siesta', turno: 'siesta', horas: ['dia'], sin: ['cartero', 'globero'], que: 'Mediodía quieto: se tuestan piñones y se toma el té a la sombra.',
    osos: [el('tetera', -45.6, 108.6, 0.1, 9), el('pinonero', -24.8, 103.6, -0.2, 3), el('arrocero', -34.6, 111, -0.3, 5)], cosas: [pon('teDePinar', -45, 111.6, 0.15, 1.5), pon('pinonesDePinar', -22.8, 107, 0.15, 2)] },
  { id: 'viga', turno: 'tarde', horas: ['dia'], sin: ['panadera', 'globero', 'musico'], que: 'Se labra la viga de una casa nueva, con su ensamble, sin un clavo.',
    osos: [el('carpintera', -46.6, 108.2, 0.05, 5), el('puentera', -41.8, 109.4, -0.7, 10), el('papalote', -51, 107.2, 0.6, 3)], cosas: [pon('vigaDePinar', -46.4, 111, 0.05, 1.7, 0.03)] },
  { id: 'faroles', turno: 'vuelta', horas: ['tarde', 'noche', 0.45], sin: ['cartero', 'abuela', 'panadera'], que: 'Se cuelgan los faroles del día antes de que oscurezca.',
    osos: [el('farolera', -41, 109, -0.4, 5), el('porteador', -20.8, 105.2, -0.35, 6), el('pinonero', -33, 112.4, -0.3, 3)], cosas: [pon('farolesDePinar', -46.4, 111, 0.12, 1.7, 0.027)] },
  { id: 'te-noche', turno: 'pupusas', horas: ['noche'], sin: ['globero', 'maestra', 'abuela'], que: 'La cena: pan al vapor, piñones y té caliente.',
    osos: [el('tetera', -46.8, 108.6, 0.15, 9), el('tamborero', -23.4, 103.8, -0.3, 3), el('pinonero', -42.2, 109.2, -0.5, 3)], cosas: [pon('teDePinar', -46.2, 111.6, 0.15, 1.5)] },
  { id: 'cuentos', turno: 'fresca', horas: ['noche'], sin: ['musico', 'panadera', 'osezno'], que: 'Quien sube la carga cuenta cómo cayó el pino que ahora es el último puente.',
    osos: [el('porteador', -32.4, 103.2, -0.05, 6), el('papalote', -29.2, 106.8, -2.5, 3), el('farolera', -22.8, 104.6, -0.4, 5)], cosas: [] },
  { id: 'lluvia', turno: 'tp-lluvia', horas: ['lluvia'], sin: ['cartero', 'panadera', 'musico'], tiempo: { lluvia: 1, gris: 1, viento: 0.6, charcos: 0.8, arco: 0, doble: 0, mar: 0 }, que: 'Con lluvia sale quien trae sombrero: es buen día para el almácigo y para revisar las sogas.',
    osos: [el('arrocero', -22, 103.8, -0.2, 5), el('puentera', -44.4, 109.2, -0.3, 4), el('pinonero', -28.8, 112.4, -0.5, 3)], cosas: [pon('almacigoDePinar', -22.4, 106.6, 0.1, 1.8, 0.03)] },
  { id: 'mercado', turno: 'mercado', horas: ['dia'], sin: ['abuela', 'cartero', 'musico'], que: 'Sábado de piñones recién tostados, faroles y encargos.',
    osos: [el('pinonero', -47.6, 107.8, 0.05, 3), el('porteador', -43.8, 111, -0.4, 6), el('farolera', -27, 103.4, 0.1, 5)], cosas: [pon('pinonesDePinar', -47, 110.8, 0.05, 2)] },
  { id: 'misa', turno: 'misa', hoy: '2026-11-15', horas: ['dia'], sin: ['panadera', 'globero', 'musico'], que: 'Domingo: van llegando a la iglesia, y nadie trae trabajo.',
    osos: [el('arrocero~libre', -34.8, 102.6, -0.8, 1, LIBRES), el('tetera~libre', -30.8, 104.4, -0.7, 1, LIBRES), el('farolera~libre', -26.4, 103, -0.6, 0.2, LIBRES)], cosas: [] },
  { id: 'calla', turno: 'tarde', hoy: '2027-03-26', horas: ['dia'], sin: ['cartero', 'globero', 'maestra'], que: 'Jueves y Viernes Santo, y 1 y 2 de noviembre: tres de pie, sin cosas ni gestos.',
    osos: [el('tetera~libre', -27.3, 102.6, 0, 1, QUIETO), el('farolera~libre', -21, 102.8, -0.3, 0.2, QUIETO), el('arrocero~libre', -24.1, 103, -0.15, 1, QUIETO)], cosas: [] },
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
  const ven = r.osos.filter((o) => DIEZ.includes(o.quien.split('~')[0])).filter((o) => { const [u, v] = enTelefono(o.p[0], o.p[2]); return u > 40 && u < 740 && v < 1420; });
  if (G.length > 8) malos.push(`${G.length} en la plaza: más que hoy`); if (ven.length < 3) malos.push(`en el teléfono solo se ven ${ven.length} de los diez`);
  if (process.env.SITIOS) console.log(G.map((q) => `${nom(q)} ${q.alto}`).join(' · '));
  console.log(`${nombre}: ${G.length} en la plaza, ${ven.length} de los diez en el teléfono${malos.length ? `\n  ${malos.join('\n  ')}` : ' · en orden'}${hoy.length ? ` (entre los vecinos, ${hoy.length} roces que ya están así en la app)` : ''}`);
  return malos.length;
};

// ── Los descansos: que ninguno de los ocho falte más de dos ratos seguidos ──
const OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'], EN_CASA = { siesta: ['maestra'], lluvia: ['musico'] };
const DIAS = { 'De lunes a viernes': 'te-alba carga papel papalotes siesta viga faroles te-noche cuentos', Domingo: 'te-alba misa papel siesta viga faroles te-noche cuentos', Sábado: 'te-alba mercado papel siesta viga faroles te-noche cuentos', 'Con lluvia': 'te-alba carga papel papalotes siesta lluvia te-noche cuentos' };
const faltan = (id) => { const r = RATOS.find((q) => q.id === id); return OCHO.filter((q) => ((r.sin ?? []).includes(q) || EN_CASA[id]?.includes(q)) && !r.osos.some((o) => o.quien === q)); };
const descansos = () => {
  let mal = 0;
  for (const [dia, l] of Object.entries(DIAS)) {
    const R = l.split(' '), seguidos = (q) => { let n = 0, m = 0; for (const id of [...R, ...R]) { n = faltan(id).includes(q) ? n + 1 : 0; m = Math.max(m, n); } return m; };
    console.log(`${dia}: ${OCHO.map((q) => `${q} ${R.filter((id) => faltan(id).includes(q)).length} (${seguidos(q)})`).join(' · ')} || ${DIEZ.map((q) => `${q} ${R.filter((id) => RATOS.find((r) => r.id === id).osos.some((o) => o.quien.split('~')[0] === q)).length}`).join(' · ')}`);
    mal += OCHO.filter((q) => seguidos(q) > 2).length;
  }
  return mal;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(carpeta, { recursive: true });
  const L = RATOS.filter((r) => !process.env.SOLO || r.id.match(process.env.SOLO)), lista = process.env.SOLO || process.env.PORTADA || process.env.CERCA ? join(carpeta, 'tomas.json') : join(aqui, 'tomas/pinares-dia.json');
  await writeFile(lista, `[\n${L.map((r) => JSON.stringify(toma(r))).join(',\n')}\n]\n`);
  if (process.env.LISTA) { console.log(lista); process.exit(0); }
  const h = spawn(process.execPath, [join(aqui, 'bocetos.mjs'), 'postales', 'm-pinares-b', lista, carpeta], { env: { ...process.env, DONDE: '1' } });
  let t = ''; h.stdout.on('data', (d) => { t += d; }); h.stderr.on('data', (d) => process.stderr.write(d));
  await new Promise((s) => h.on('close', s));
  let fallos = descansos();
  for (const l of t.split('\n')) { const m = l.match(/^(dia-[\w-]+) (\[\[.*)$/); if (m) fallos += revisa(m[1], JSON.parse(m[2])); else if (/ llamadas /.test(l)) console.log(`  pesa: ${l}`); }
  console.log(fallos ? `${fallos} por arreglar` : 'todo en su sitio');
}
