// Las pruebas sueltas de las expediciones y los campamentos, repartidas. **Aquí, y no en el flujo de GitHub, se apunta cada prueba nueva.**
//
// Uso: node tests/expediciones.mjs 2/9          la segunda de nueve partes (así corren en el CI)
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

/** Las de navegador y sus segundos, medidos en GitHub el 27 dic 2026: lo de en medio de seis corridas (en las más desiguales, como valle_ambiental, casi lo más). Una nueva se apunta con los que tarde; van en fila, sin compañía. */
const NAVEGADOR = {
  cuarta_saldo: 4, diecisiete_movimientos: 22, cuarta_envios: 29, cuarta_regreso: 16, cuarta_integridad: 5, 'cuarta_aparatos SOLO_TV=1': 6, tele_despejada: 36, portada_despejada: 60, dieciseis_reparto: 74, quinta_sala: 12, quinta_recuerdo: 16, quinta_energia: 30, visitas_valle: 29, valle_ambiental: 180, septima_galeria: 45, quince_piedras: 14, quince_saldo: 5, octava_imprenta: 16, catorce_sala: 16, catorce_postal: 18, novena_retrato: 25, novena_orillas: 5, 'novena_orillas WEBGL=1': 7, novena_ribera: 14, novena_refugios: 20, catorce_plaza: 17, quince_arranque: 2, dieciseis_apertura: 5, dieciseis_toque: 12, dieciseis_cifra: 16, dieciseis_reposo: 13, quince_plaza: 20, quince_cielo: 32, quince_faroles: 19, quince_llegada: 20, catorce_costumbres: 6, catorce_sin_tocar: 10, catorce_claro: 4, catorce_continuidad: 4, catorce_al_aire: 23, catorce_quieto: 6, catorce_cierre: 16, catorce_cartera: 10, catorce_pausa: 11, catorce_lugares: 7, catorce_vuelta: 10, catorce_lectura: 16, refugios_de_altura: 24, decima_cuaderno: 6, decima_atajo: 10, undecima_confirmacion: 7, undecima_periodos: 18, duodecima_postal: 16, pulso_valle: 36, travesia_estacion: 24, calendario_red: 34, cielo_pueblo: 22, vida_plaza: 22, cuarta_galeria: 36, quinta_pauta: 26, sonidos_valle: 14, valle_a_solas: 167, valle_ligero: 88, viaje: 7, una_linea: 6, ventanita: 49, voceador: 33, baul: 8, tormenta: 37, llevame_a_ese_dia: 28, modo_foto: 106, tele_3d: 143, 'tele_3d MUNDO=reino': 152, arranque_3d: 311, director_camara: 1, pared_fotos: 22, 'subida_3d PARTE=valle': 44, 'subida_3d PARTE=app': 28, sexta_portada: 1, 'valle_3d PARTE=vecinos': 286, 'valle_3d PARTE=caminos': 122, 'valle_3d PARTE=andan': 252, 'valle_3d PARTE=andan MUNDO=remiendo': 225, 'valle_3d PARTE=app': 86, 'valle_3d PARTE=orilla': 18, 'orilla_viva PARTE=foto': 14, 'orilla_viva PARTE=tresd': 114, 'orilla_viva PARTE=compra': 152, 'pelicula_3d PARTE=camara': 10, 'pelicula_3d PARTE=app': 36, antes_y_hoy: 48, pelicula_visible: 98, sexta_fechas: 17, sexta_lector: 8, sexta_inicio: 6, catorce_agilidad: 8, diecisiete_apertura: 12, diecisiete_cumbre: 7, diecisiete_ensenada: 13, dieciocho_ruta: 39, catorce_avisos: 5, catorce_lienzo: 8, catorce_camara: 32, catorce_osos: 11, catorce_grafico: 24, catorce_anuario: 14, catorce_ocaso_ui: 12, catorce_portada: 9, novena_sala: 10, dieciseis_album: 20, diecisiete_visitas: 9, diecisiete_album: 8, dieciseis_recuerdos: 28, dieciseis_viajes: 16, dieciseis_hilos: 14, dieciseis_mercado: 28, novena_cielo: 15, novena_metas: 4, paradas_del_valle: 55, vigias_de_cumbre: 40, novena_colecciones: 12, novena_postales: 7, decima_cartas: 20, undecima_hoja: 22, quince_anotar: 6, duodecima_plaza: 33, lectura_del_libro: 69, travesia_viaducto: 44, travesia_confirmacion: 23, recibo_retiro: 6, tren_de_carga: 38, cuarta_montana: 18, cuarta_gestos: 5, cuarta_historia: 29, tercera_medidas: 40, franja_ano: 26, bodega: 20, octava_desplazamiento: 10, quinta_filtros: 10, quinta_cierre: 5, diecinueve_pulido: 21, diecinueve_osos: 161, diecinueve_luz: 55, quinta_comparador: 16, novena_archivo: 9, novena_pasaporte: 12, catorce_vendaval: 11, catorce_marcas: 20, catorce_tarjetas: 20, novena_diploma: 8, decima_graficos: 27, undecima_plaza: 24, undecima_constancia: 14, duodecima_confirmacion: 14, iconos_del_valle: 2, pulso_resumen: 18, diecisiete_tren: 7, diecisiete_pulso: 7, diecisiete_ambiente: 4, travesia_saltos: 13, travesia_estrella: 26, fiestas_red: 35, medir_tramo: 16,
  ventanas: 30, geminidas_al_girar: 9, reyes_en_la_tele: 31, vuelo_tele: 37, hermanos_tele: 29, cartero_tele: 16, calendario_tele: 52, crece_tele: 30, relevo: 28, un_dibujo: 188, sombra_ligera: 106, el_pueblo_crece: 26, el_reino: 54, elegir_mapa: 57, cada_opcion_se_ve: 90, un_mapa_en_todas_partes: 152, la_foto_fija: 54, 'la_foto_fija MAPA=remiendo': 58, animales_quietos: 16, los_rotulos: 82, 'plaza_sin_taparse MAPA=valle': 55, 'plaza_sin_taparse MAPA=reino': 105, 'los_rotulos MAPA=remiendo SALDO=anio': 106, 'los_rotulos MAPA=remiendo SALDO=mil': 46, 'plaza_sin_taparse MAPA=remiendo': 92, los_cinco_se_ven: 95, 'los_cinco_se_ven MAPA=reino': 100, 'los_cinco_se_ven MAPA=remiendo': 100, los_tres_hermanos: 25, 'los_tres_hermanos MUNDO=reino': 35, 'los_tres_hermanos MUNDO=remiendo': 32, 'pelicula_3d PARTE=app MUNDO=reino': 38, 'pelicula_3d PARTE=app MUNDO=remiendo': 30, 'los_diez CAIDA=1': 38, 'los_diez_reino CAIDA=1': 57, 'los_guardianes CAIDA=1': 8, 'el_puppy_chef APP=1': 80, medio_metro: 26, todo_de_un_vistazo: 14, casitas_sats: 33, porton: 10, hoja_entrada: 11, calendario_papel: 18, bordes_de_estacion: 26, osito_mio: 17, casa_por_dentro: 22, noches_de_cuento: 12, noche_de_cine: 6, el_gato: 10, nada_flota: 30, sombras_vuelven: 22, boton_animal: 32, letrero: 84, la_rockola: 15, el_clip: 42, foto_del_dia: 11, postales_vivas: 23, los_stickers: 6, la_pesca: 42, 'la_maqueta PARTE=recorrido': 95, 'la_maqueta PARTE=ambiente': 51, 'la_maqueta PARTE=telefono,grandes': 73, lugares_nuevos: 160, 'graficos_vivos SOLO=luna': 24, 'graficos_vivos SOLO=reloj': 14, 'graficos_vivos SOLO=lago': 11, los_paseos: 31, 'los_paseos MUNDO=remiendo': 34, pestanas_lugares: 128,
};
/** Las que solo hacen cuentas. */
const CALCULOS = [
  'calidad_sola', 'pueblo_crece', 'los_vecinos', 'escuela', 'pizarra', 'cofre', 'animales_sueltos', 'como_se_mueven', 'la_subida', 'la_subida MUNDO=remiendo', 'tu_no_se_voltea', 'los_recuerdos', 'geminidas_parejas', 'los_guardianes', 'la_malla', 'los_diez', 'los_diez_reino', 'caminan_igual', 'el_puppy_chef', 'los_cinco_juntos', 'medio_metro', 'velero_en_el_agua', // (610, 634, 645, 652, 659, 666, 669, 711, 720, 722, 730, 766) los que arman el valle usan Three.js: npm ci --prefix valle3d
  'test_lib', 'rumbo_del_libro', 'trajes_del_valle', 'catorce_ritmo', 'catorce_paseo', 'catorce_familia', 'catorce_calle', 'quince_calles', 'quince_planos',
  'quince_recados', 'quince_banco', 'quince_fuente', 'quince_juegos', 'quince_turnos', 'quince_ritmo', 'catorce_plazuela', 'catorce_relato',
  'catorce_navidad', 'catorce_oficios', 'catorce_pan', 'catorce_fachadas', 'quince_fachadas', 'catorce_recreo', 'catorce_semanas', 'catorce_taller',
  'catorce_viento', 'catorce_cuentas', 'catorce_plan', 'catorce_intervalos', 'catorce_qr', 'catorce_ocaso', 'catorce_velada', 'catorce_estaciones',
  'travesia_nieve', 'cielo_y_estaciones',
];
/** Las que se corren a mano: diagnósticos, capturas y comparaciones. No están en el CI. */
const A_MANO = [
  'arranque_segunda', 'cuarta_historial', 'cuarta_inicio', 'daltonismo', 'diagnostico_decima', 'diagnostico_duodecima', 'diagnostico_graficos',
  'diagnostico_novena', 'diagnostico_pueblo', 'diagnostico_undecima', 'flujo', 'paridad_dinero', 'paridad_ritmo', 'portafolio', 'quinta_tabla',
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
  const listas = [...Object.keys(NAVEGADOR).map(archivoDe), ...CALCULOS.map(archivoDe), ...A_MANO, ...APARTE], sin = hay.filter((n) => !listas.includes(n) && !usa.has(n)), sobra = listas.filter((n) => !hay.includes(n));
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
else if (!pide.length) throw new Error('Di qué correr: 2/9, reparto/9, calculos o el nombre de una prueba');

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
