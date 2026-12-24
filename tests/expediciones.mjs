// Las pruebas sueltas de las expediciones y los campamentos, repartidas. **Aquí, y no en el flujo de GitHub, se apunta cada prueba nueva.**
//
// Uso: node tests/expediciones.mjs 2/7          la segunda de siete partes (así corren en el CI)
//      node tests/expediciones.mjs reparto/5    qué lleva cada parte y cuánto tarda, sin correr nada
//      node tests/expediciones.mjs calculos     las que no abren un navegador, varias a la vez
//      node tests/expediciones.mjs valle_3d catorce_osos    solo esas
//
// Una que falla no detiene a las demás: al final se ven todos los fallos juntos. El registro de cada una queda en tests/registros/.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Las de navegador y sus segundos, medidos en GitHub el 23 dic 2026. Una nueva se apunta con los que tarde; van en fila, sin compañía. */
const NAVEGADOR = {
<<<<<<< HEAD
  cuarta_saldo: 3, diecisiete_movimientos: 20, cuarta_envios: 4, cuarta_regreso: 8, cuarta_integridad: 18, 'cuarta_aparatos SOLO_TV=1': 10,
  dieciseis_sala: 21, dieciseis_correo: 7, dieciseis_anden: 24, dieciseis_reparto: 72, quinta_sala: 12, quinta_recuerdo: 25, quinta_energia: 28,
  visitas_valle: 27, valle_ambiental: 43, septima_galeria: 24, quince_piedras: 26, quince_saldo: 3, octava_imprenta: 17, catorce_sala: 16,
  catorce_postal: 14, novena_retrato: 17, novena_orillas: 12, 'novena_orillas WEBGL=1': 14, novena_ribera: 14, novena_refugios: 39, catorce_plaza: 16,
  quince_arranque: 2, dieciseis_apertura: 5, dieciseis_toque: 11, dieciseis_cifra: 10, dieciseis_reposo: 26, quince_plaza: 13, quince_cielo: 33,
  quince_faroles: 19, quince_llegada: 10, catorce_costumbres: 12, catorce_sin_tocar: 32, catorce_claro: 4, catorce_continuidad: 4, catorce_al_aire: 22,
  catorce_quieto: 5, catorce_cierre: 16, catorce_cartera: 8, catorce_pausa: 12, catorce_lugares: 6, catorce_vuelta: 9, catorce_lectura: 14,
  refugios_de_altura: 18, decima_cuaderno: 6, decima_atajo: 8, undecima_confirmacion: 7, undecima_periodos: 15, duodecima_postal: 13, pulso_valle: 22,
  travesia_estacion: 12, calendario_red: 12, cielo_pueblo: 67, vida_plaza: 19, cuarta_galeria: 39, quinta_pauta: 30, sonidos_valle: 20, valle_a_solas: 60, valle_ligero: 32, viaje: 25, una_linea: 14, ventanita: 60, voceador: 50, baul: 25, tormenta: 70, llevame_a_ese_dia: 40, modo_foto: 90, tele_3d: 90, arranque_3d: 120, director_camara: 60, pared_fotos: 25, sexta_portada: 2, 'valle_3d PARTE=vecinos': 60, 'valle_3d PARTE=app': 140, 'pelicula_3d PARTE=camara': 80, 'pelicula_3d PARTE=app': 80, antes_y_hoy: 40, pelicula_visible: 15,
  sexta_fechas: 8, sexta_lector: 28, sexta_inicio: 6, catorce_agilidad: 6, diecisiete_apertura: 7, diecisiete_cumbre: 19, diecisiete_ensenada: 14,
  dieciocho_ruta: 35, catorce_avisos: 14, catorce_lienzo: 8, catorce_camara: 35, catorce_osos: 13, catorce_grafico: 24, catorce_anuario: 15,
  catorce_ocaso_ui: 14, catorce_portada: 9, novena_sala: 12, dieciseis_album: 34, diecisiete_visitas: 13, diecisiete_album: 11, dieciseis_recuerdos: 18,
  dieciseis_viajes: 18, dieciseis_hilos: 15, dieciseis_mercado: 20, novena_cielo: 22, novena_metas: 5, paradas_del_valle: 91, vigias_de_cumbre: 20,
  novena_colecciones: 11, novena_postales: 8, decima_cartas: 20, undecima_hoja: 10, quince_anotar: 33, duodecima_plaza: 34, lectura_del_libro: 34,
  travesia_viaducto: 20, travesia_confirmacion: 20, recibo_retiro: 20, tren_de_carga: 20, cuarta_montana: 18, cuarta_gestos: 2, cuarta_historia: 31,
  tercera_medidas: 40, franja_ano: 25, bodega: 32, octava_desplazamiento: 10, quinta_filtros: 10, quinta_cierre: 16, diecinueve_pulido: 23, diecinueve_osos: 157, diecinueve_luz: 60,
  quinta_comparador: 16, novena_archivo: 18, novena_pasaporte: 12, catorce_vendaval: 11, catorce_marcas: 20, catorce_tarjetas: 20, novena_diploma: 9,
  decima_graficos: 24, undecima_plaza: 23, undecima_constancia: 14, duodecima_confirmacion: 11, iconos_del_valle: 2, pulso_resumen: 24, diecisiete_tren: 7,
  diecisiete_pulso: 12, diecisiete_ambiente: 5, travesia_saltos: 38, travesia_estrella: 24, fiestas_red: 61, medir_tramo: 29,
=======
  cuarta_saldo: 3, diecisiete_movimientos: 21, cuarta_envios: 28, cuarta_regreso: 16, cuarta_integridad: 18, 'cuarta_aparatos SOLO_TV=1': 10,
  dieciseis_sala: 21, dieciseis_correo: 20, dieciseis_anden: 24, dieciseis_reparto: 74, quinta_sala: 13, quinta_recuerdo: 25, quinta_energia: 28,
  visitas_valle: 34, valle_ambiental: 53, septima_galeria: 39, quince_piedras: 26, quince_saldo: 3, octava_imprenta: 17, catorce_sala: 16,
  catorce_postal: 18, novena_retrato: 20, novena_orillas: 12, 'novena_orillas WEBGL=1': 14, novena_ribera: 14, novena_refugios: 39, catorce_plaza: 17,
  quince_arranque: 2, dieciseis_apertura: 7, dieciseis_toque: 13, dieciseis_cifra: 31, dieciseis_reposo: 26, quince_plaza: 20, quince_cielo: 33,
  quince_faroles: 19, quince_llegada: 20, catorce_costumbres: 12, catorce_sin_tocar: 32, catorce_claro: 4, catorce_continuidad: 5, catorce_al_aire: 25,
  catorce_quieto: 5, catorce_cierre: 19, catorce_cartera: 10, catorce_pausa: 12, catorce_lugares: 7, catorce_vuelta: 9, catorce_lectura: 16,
  refugios_de_altura: 18, decima_cuaderno: 7, decima_atajo: 8, undecima_confirmacion: 7, undecima_periodos: 15, duodecima_postal: 14, pulso_valle: 33,
  travesia_estacion: 25, calendario_red: 28, cielo_pueblo: 67, vida_plaza: 20, cuarta_galeria: 39, quinta_pauta: 30, sonidos_valle: 20, valle_a_solas: 324, valle_ligero: 74, viaje: 25, una_linea: 14, ventanita: 105, voceador: 50, baul: 25, tormenta: 70, llevame_a_ese_dia: 47, modo_foto: 173, director_camara: 60, pared_fotos: 25, sexta_portada: 2, 'valle_3d PARTE=vecinos': 415, 'valle_3d PARTE=app': 140, 'pelicula_3d PARTE=camara': 80, 'pelicula_3d PARTE=app': 80, antes_y_hoy: 109, pelicula_visible: 57,
  sexta_fechas: 19, sexta_lector: 28, sexta_inicio: 6, catorce_agilidad: 6, diecisiete_apertura: 11, diecisiete_cumbre: 19, diecisiete_ensenada: 14,
  dieciocho_ruta: 35, catorce_avisos: 14, catorce_lienzo: 8, catorce_camara: 36, catorce_osos: 13, catorce_grafico: 25, catorce_anuario: 15,
  catorce_ocaso_ui: 14, catorce_portada: 9, novena_sala: 12, dieciseis_album: 34, diecisiete_visitas: 13, diecisiete_album: 11, dieciseis_recuerdos: 26,
  dieciseis_viajes: 18, dieciseis_hilos: 15, dieciseis_mercado: 24, novena_cielo: 22, novena_metas: 5, paradas_del_valle: 91, vigias_de_cumbre: 36,
  novena_colecciones: 11, novena_postales: 8, decima_cartas: 20, undecima_hoja: 27, quince_anotar: 33, duodecima_plaza: 34, lectura_del_libro: 54,
  travesia_viaducto: 35, travesia_confirmacion: 23, recibo_retiro: 20, tren_de_carga: 34, cuarta_montana: 19, cuarta_gestos: 4, cuarta_historia: 31,
  tercera_medidas: 40, franja_ano: 26, octava_desplazamiento: 10, quinta_filtros: 11, quinta_cierre: 16, diecinueve_pulido: 23, diecinueve_osos: 171, diecinueve_luz: 60,
  quinta_comparador: 17, novena_archivo: 18, novena_pasaporte: 13, catorce_vendaval: 11, catorce_marcas: 22, catorce_tarjetas: 21, novena_diploma: 9,
  decima_graficos: 24, undecima_plaza: 24, undecima_constancia: 14, duodecima_confirmacion: 12, iconos_del_valle: 2, pulso_resumen: 26, diecisiete_tren: 7,
  diecisiete_pulso: 13, diecisiete_ambiente: 5, travesia_saltos: 40, travesia_estrella: 24, fiestas_red: 61, medir_tramo: 29,
>>>>>>> local/lote3
  todo_de_un_vistazo: 16,
};
/** Las que solo hacen cuentas. */
const CALCULOS = [
  'test_lib', 'rumbo_del_libro', 'trajes_del_valle', 'catorce_ritmo', 'catorce_paseo', 'catorce_familia', 'catorce_calle', 'quince_calles', 'quince_planos',
  'quince_recados', 'quince_banco', 'quince_fuente', 'quince_juegos', 'quince_turnos', 'quince_ritmo', 'catorce_plazuela', 'catorce_relato',
  'catorce_navidad', 'catorce_oficios', 'catorce_pan', 'catorce_fachadas', 'quince_fachadas', 'catorce_recreo', 'catorce_semanas', 'catorce_taller',
  'catorce_viento', 'catorce_cuentas', 'catorce_plan', 'catorce_intervalos', 'catorce_qr', 'catorce_ocaso', 'catorce_velada', 'catorce_estaciones',
  'travesia_nieve',
];
/** Las que se corren a mano: diagnósticos, capturas y comparaciones. No están en el CI. */
const A_MANO = [
  'arranque_segunda', 'cuarta_historial', 'cuarta_inicio', 'daltonismo', 'diagnostico_decima', 'diagnostico_duodecima', 'diagnostico_graficos',
  'diagnostico_novena', 'diagnostico_pueblo', 'diagnostico_undecima', 'paridad_dinero', 'paridad_ritmo', 'portafolio', 'quinta_tabla',
  'resistencia_expedicion', 'segunda_auditoria', 'segunda_comparar', 'segunda_formularios', 'segunda_libro', 'segunda_noche', 'segunda_paisaje',
  'segunda_sala', 'segunda_valle', 'sexta_historia', 'sexta_traza', 'tercera_bosques', 'tercera_fondos', 'tercera_meses', 'tercera_pasos', 'tercera_precio',
  'tercera_recorrido', 'tercera_ritmo',
];
/** Las que tienen su propio trabajo en el CI (tests/verificar_todo.mjs o el flujo). */
const APARTE = ['test_ui', 'auditoria_axe', 'banco_rendimiento', 'barrido_ui', 'rendimiento_lighthouse', 'regresion_visual', 'comprobar_recorte', 'verificar_todo', 'expediciones'];

const AQUI = path.dirname(fileURLToPath(import.meta.url)), REGISTROS = path.resolve(process.env.REGISTROS || path.join(AQUI, 'registros')), LIMITE = 15 * 60e3;
const archivoDe = (n) => n.split(' ')[0];

// Ninguna se queda sin correr por olvido: cada archivo está en una lista o lo usa otra prueba.
{
  const hay = fs.readdirSync(AQUI).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)), usa = new Set();
  for (const f of hay) for (const [, n] of fs.readFileSync(path.join(AQUI, `${f}.mjs`), 'utf8').matchAll(/['"]\.\/(\w+)\.mjs['"]/g)) usa.add(n);
  const listas = [...Object.keys(NAVEGADOR).map(archivoDe), ...CALCULOS, ...A_MANO, ...APARTE], sin = hay.filter((n) => !listas.includes(n) && !usa.has(n)), sobra = listas.filter((n) => !hay.includes(n));
  if (sin.length || sobra.length) {
    console.error(`Apunta en tests/expediciones.mjs las pruebas nuevas y quita las que ya no están.${sin.length ? `\n  Sin lista: ${sin.join(', ')}` : ''}${sobra.length ? `\n  Ya no existen: ${sobra.join(', ')}` : ''}`);
    process.exit(1);
  }
}

/** Las más largas primero, cada una a la parte que va más libre. */
function repartir(de) {
  const partes = Array.from({ length: de }, () => ({ s: 0, van: /** @type {string[]} */ ([]) }));
  for (const [n, s] of Object.entries(NAVEGADOR).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))) {
    const p = partes.reduce((a, b) => (b.s < a.s ? b : a));
    p.s += s;
    p.van.push(n);
  }
  return partes;
}

const pide = process.argv.slice(2), parte = /^(reparto|\d+)\/(\d+)$/.exec(pide[0] ?? '');
let van = pide, aLaVez = 1;
if (parte) {
  const partes = repartir(Number(parte[2]));
  if (parte[1] === 'reparto') {
    partes.forEach((p, i) => console.log(`${i + 1}/${partes.length} · ${Math.round(p.s / 60)} min · ${p.van.join(', ')}`));
    process.exit(0);
  }
  const mia = partes[Number(parte[1]) - 1];
  if (!mia) throw new Error(`No hay parte ${pide[0]}`);
  van = mia.van;
  console.log(`Parte ${pide[0]}: ${van.length} de ${Object.keys(NAVEGADOR).length} pruebas, unos ${Math.round(mia.s / 60)} min.`);
} else if (pide[0] === 'calculos') [van, aLaVez] = [CALCULOS, os.availableParallelism()];
else if (!pide.length) throw new Error('Di qué correr: 2/7, reparto/7, calculos o el nombre de una prueba');

fs.mkdirSync(REGISTROS, { recursive: true });
const malas = [], empieza = Date.now();
const correr = (n) => new Promise((listo) => {
  const [nombre, ...extra] = n.split(' '), t0 = Date.now(), ruta = path.join(REGISTROS, `${n.replace(/[ =]/g, '-')}.txt`), log = fs.openSync(ruta, 'w');
  const hijo = spawn('node', [path.join('tests', `${nombre}.mjs`)], { cwd: path.join(AQUI, '..'), stdio: ['ignore', log, log], timeout: LIMITE, killSignal: 'SIGKILL', env: { ...process.env, ...Object.fromEntries(extra.map((e) => e.split('='))) } });
  hijo.on('close', (codigo, senal) => {
    fs.closeSync(log);
    const s = Math.round((Date.now() - t0) / 1000), lineas = fs.readFileSync(ruta, 'utf8').trimEnd().split('\n');
    if (senal) lineas.push(`Se cortó a los ${s} s (${senal}).`);
    const bien = codigo === 0;
    console.log(`${bien ? 'bien ' : 'FALLA'} ${n.padEnd(26)} ${String(s).padStart(4)} s  ${lineas.at(-1)?.slice(0, 100) ?? ''}`);
    if (!bien) malas.push({ n, lineas });
    listo();
  });
});
const cola = [...van];
await Promise.all(Array.from({ length: Math.min(aLaVez, cola.length) }, async () => { while (cola.length) await correr(cola.shift()); }));

const total = Math.round((Date.now() - empieza) / 1000);
console.log(`\n${van.length - malas.length} de ${van.length} bien, en ${Math.floor(total / 60)} min ${total % 60} s.`);
for (const { n, lineas } of malas) {
  console.log(`\n--- ${n}\n${lineas.slice(-45).join('\n')}`);
  const porque = lineas.find((l) => /Error|Timeout|se cortó/i.test(l)) ?? lineas.at(-1) ?? '';
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=${n}::${porque.replace(/[\r\n%]/g, ' ').slice(0, 300)}`);
}
process.exit(malas.length ? 1 : 0);
