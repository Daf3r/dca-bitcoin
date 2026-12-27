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

/** Las de navegador y sus segundos, medidos en GitHub el 26 dic 2026: lo de en medio de cuatro corridas (las dos más desiguales, valle_3d PARTE=vecinos y tele_3d, casi lo más). Una nueva se apunta con los que tarde; van en fila, sin compañía. */
const NAVEGADOR = {
  cuarta_saldo: 4, diecisiete_movimientos: 22, cuarta_envios: 29, cuarta_regreso: 14, cuarta_integridad: 5, 'cuarta_aparatos SOLO_TV=1': 6, tele_despejada: 24, portada_despejada: 65, dieciseis_reparto: 72, quinta_sala: 14, quinta_recuerdo: 14, quinta_energia: 28, visitas_valle: 27, valle_ambiental: 102, septima_galeria: 42, quince_piedras: 14, quince_saldo: 4, octava_imprenta: 22, catorce_sala: 16, catorce_postal: 18, novena_retrato: 21, novena_orillas: 5, 'novena_orillas WEBGL=1': 6, novena_ribera: 12, novena_refugios: 18, catorce_plaza: 16, quince_arranque: 2, dieciseis_apertura: 6, dieciseis_toque: 11, dieciseis_cifra: 25, dieciseis_reposo: 14, quince_plaza: 20, quince_cielo: 31, quince_faroles: 20, quince_llegada: 18, catorce_costumbres: 7, catorce_sin_tocar: 10, catorce_claro: 4, catorce_continuidad: 4, catorce_al_aire: 24, catorce_quieto: 5, catorce_cierre: 16, catorce_cartera: 8, catorce_pausa: 12, catorce_lugares: 7, catorce_vuelta: 10, catorce_lectura: 15, refugios_de_altura: 18, decima_cuaderno: 6, decima_atajo: 9, undecima_confirmacion: 7, undecima_periodos: 16, duodecima_postal: 14, pulso_valle: 34, travesia_estacion: 24, calendario_red: 32, cielo_pueblo: 20, vida_plaza: 20, cuarta_galeria: 42, quinta_pauta: 28, sonidos_valle: 15, valle_a_solas: 240, valle_ligero: 70, viaje: 8, una_linea: 7, ventanita: 48, voceador: 36, baul: 8, tormenta: 50, llevame_a_ese_dia: 24, modo_foto: 120, tele_3d: 150, 'tele_3d MUNDO=reino': 170, arranque_3d: 304, director_camara: 1, pared_fotos: 21, 'subida_3d PARTE=valle': 54, 'subida_3d PARTE=app': 26, sexta_portada: 1, 'valle_3d PARTE=vecinos': 380, 'valle_3d PARTE=caminos': 110, 'valle_3d PARTE=andan': 144, 'valle_3d PARTE=andan MUNDO=remiendo': 144, 'valle_3d PARTE=app': 104, 'valle_3d PARTE=orilla': 22, 'orilla_viva PARTE=foto': 12, 'orilla_viva PARTE=tresd': 110, 'orilla_viva PARTE=compra': 115, 'pelicula_3d PARTE=camara': 14, 'pelicula_3d PARTE=app': 42, antes_y_hoy: 43, pelicula_visible: 96, sexta_fechas: 16, sexta_lector: 8, sexta_inicio: 6, catorce_agilidad: 8, diecisiete_apertura: 12, diecisiete_cumbre: 8, diecisiete_ensenada: 14, dieciocho_ruta: 36, catorce_avisos: 4, catorce_lienzo: 6, catorce_camara: 35, catorce_osos: 11, catorce_grafico: 21, catorce_anuario: 14, catorce_ocaso_ui: 12, catorce_portada: 9, novena_sala: 9, dieciseis_album: 22, diecisiete_visitas: 10, diecisiete_album: 10, dieciseis_recuerdos: 29, dieciseis_viajes: 16, dieciseis_hilos: 15, dieciseis_mercado: 27, novena_cielo: 13, novena_metas: 4, paradas_del_valle: 49, vigias_de_cumbre: 40, novena_colecciones: 12, novena_postales: 9, decima_cartas: 18, undecima_hoja: 26, quince_anotar: 6, duodecima_plaza: 32, lectura_del_libro: 66, travesia_viaducto: 42, travesia_confirmacion: 26, recibo_retiro: 6, tren_de_carga: 38, cuarta_montana: 18, cuarta_gestos: 4, cuarta_historia: 26, tercera_medidas: 40, franja_ano: 26, bodega: 22, octava_desplazamiento: 10, quinta_filtros: 12, quinta_cierre: 5, diecinueve_pulido: 24, diecinueve_osos: 150, diecinueve_luz: 50, quinta_comparador: 16, novena_archivo: 8, novena_pasaporte: 11, catorce_vendaval: 10, catorce_marcas: 22, catorce_tarjetas: 21, novena_diploma: 8, decima_graficos: 28, undecima_plaza: 22, undecima_constancia: 15, duodecima_confirmacion: 14, iconos_del_valle: 2, pulso_resumen: 20, diecisiete_tren: 6, diecisiete_pulso: 10, diecisiete_ambiente: 4, travesia_saltos: 39, travesia_estrella: 24, fiestas_red: 36, medir_tramo: 17,
  ventanas: 35, geminidas_al_girar: 14, reyes_en_la_tele: 50, vuelo_tele: 45, hermanos_tele: 75, cartero_tele: 25, calendario_tele: 45, crece_tele: 35, relevo: 24, un_dibujo: 170, sombra_ligera: 60, el_pueblo_crece: 28, el_reino: 40, elegir_mapa: 60, cada_opcion_se_ve: 110, un_mapa_en_todas_partes: 150, la_foto_fija: 60, 'la_foto_fija MAPA=remiendo': 60, animales_quietos: 15, los_rotulos: 94, 'plaza_sin_taparse MAPA=valle': 60, 'plaza_sin_taparse MAPA=reino': 110, 'los_rotulos MAPA=remiendo SALDO=anio': 110, 'los_rotulos MAPA=remiendo SALDO=mil': 48, 'plaza_sin_taparse MAPA=remiendo': 75, los_tres_hermanos: 45, 'los_tres_hermanos MUNDO=reino': 55, 'los_tres_hermanos MUNDO=remiendo': 55, 'pelicula_3d PARTE=app MUNDO=reino': 42, 'pelicula_3d PARTE=app MUNDO=remiendo': 42, 'los_diez CAIDA=1': 30, 'los_diez_reino CAIDA=1': 30, 'los_guardianes CAIDA=1': 7, 'el_puppy_chef APP=1': 45, medio_metro: 40, todo_de_un_vistazo: 14, casitas_sats: 36, porton: 7, hoja_entrada: 14, calendario_papel: 22, bordes_de_estacion: 24, osito_mio: 16, casa_por_dentro: 24, noches_de_cuento: 13, noche_de_cine: 6, el_gato: 10, nada_flota: 30, sombras_vuelven: 32, boton_animal: 32, letrero: 45, la_rockola: 15, el_clip: 42, foto_del_dia: 11, postales_vivas: 24, los_stickers: 6, la_pesca: 16, 'la_maqueta PARTE=recorrido': 95, 'la_maqueta PARTE=ambiente': 61, 'la_maqueta PARTE=telefono,grandes': 90, lugares_nuevos: 150, 'graficos_vivos SOLO=luna': 24, 'graficos_vivos SOLO=reloj': 14, 'graficos_vivos SOLO=lago': 9, los_paseos: 40, 'los_paseos MUNDO=remiendo': 40, pestanas_lugares: 140,
};
/** Las que solo hacen cuentas. */
const CALCULOS = [
  'calidad_sola', 'pueblo_crece', 'los_vecinos', 'escuela', 'pizarra', 'cofre', 'animales_sueltos', 'como_se_mueven', 'la_subida', 'la_subida MUNDO=remiendo', 'tu_no_se_voltea', 'los_recuerdos', 'geminidas_parejas', 'los_guardianes', 'la_malla', 'los_diez', 'los_diez_reino', 'caminan_igual', 'el_puppy_chef', 'medio_metro', 'velero_en_el_agua', // (610, 634, 645, 652, 659, 666, 669, 711, 720, 722, 730) los que que arman el valle usan Three.js: npm ci --prefix valle3d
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
