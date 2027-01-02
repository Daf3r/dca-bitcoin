// Las pruebas sueltas de las expediciones y los campamentos, repartidas. **Aquí, y no en el flujo de GitHub, se apunta cada prueba nueva.**
//
// Uso: node tests/expediciones.mjs 2/24         la segunda de 24 partes, una prueba tras otra
//      node tests/expediciones.mjs 2/24 --ci    las pesadas solas y luego hasta tres ligeras a la vez
//      node tests/expediciones.mjs 2/24 --lista  solo los nombres y parámetros de esa parte, uno por línea
//      node tests/expediciones.mjs reparto/5    qué lleva cada parte y cuánto tarda, sin correr nada
//      node tests/expediciones.mjs calculos     cálculos en paralelo, salvo los dos calendarios 3D que van en las partes
//      node tests/expediciones.mjs valle_3d catorce_osos    solo esas
//
// Una que falla no detiene a las demás: al final se ven todos los fallos juntos. El registro de cada una queda en tests/registros/.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Segundos para repartir las expediciones: la mediana de tres corridas completas del CI, el 29 de diciembre. De una máquina a otra, una misma prueba puede tardar el doble. */
const REPARTIDAS = {
  cierre_del_valle: 5,
  entrada_mirador: 24, rotulo_se_va: 5, arrancan_los_mapas: 35, la_cena_no_asoma: 60,
  // Los dos calendarios en 3D se reparten también: entre los cálculos se estorbaban.
  los_cinco_juntos: 149, 'los_cinco_juntos MUNDO=tortuga': 90, los_diez_reino: 72, 'los_diez_reino MUNDO=tortuga': 70,
  familia_en_la_tele: 15, otra_compra: 14,
  postales_del_prado: 3, cerros_reino: 4, cartas_en_la_plaza: 11, caras_orilla: 5,
  viaje_plaza: 19, talleres_valle: 22, paisaje_historia: 19, interiores_libro: 17,
  hoja_segura: 47, retirar_todo: 12, portada_segura: 35, lectura_segura: 47,
  cuentas_al_guardar: 14, cambios_entre_sesiones: 9, sesion_de_paso: 7, copia_en_pantalla: 5,
  cuarta_saldo: 4, diecisiete_movimientos: 25, cuarta_envios: 29, cuarta_regreso: 14, cuarta_integridad: 6, 'cuarta_aparatos SOLO_TV=1': 6, tele_despejada: 50, portada_despejada: 64, dieciseis_reparto: 75, quinta_sala: 13, quinta_recuerdo: 16, quinta_energia: 30, visitas_valle: 34, valle_ambiental: 175, septima_galeria: 44, quince_piedras: 16, quince_saldo: 4, octava_imprenta: 19, catorce_sala: 15, catorce_postal: 19, novena_retrato: 24, novena_orillas: 5, 'novena_orillas WEBGL=1': 7, novena_ribera: 15, novena_refugios: 21, catorce_plaza: 18, quince_arranque: 2, dieciseis_apertura: 5, dieciseis_toque: 11, dieciseis_cifra: 21, dieciseis_reposo: 14, quince_plaza: 19, quince_cielo: 32, quince_faroles: 19, quince_llegada: 19, catorce_costumbres: 8, catorce_sin_tocar: 11, catorce_claro: 5, catorce_continuidad: 4, catorce_al_aire: 22, catorce_quieto: 6, catorce_cierre: 16, catorce_cartera: 9, catorce_pausa: 11, catorce_lugares: 9, catorce_vuelta: 10, catorce_lectura: 18, refugios_de_altura: 28, decima_cuaderno: 7, decima_atajo: 9, undecima_confirmacion: 8, undecima_periodos: 16, duodecima_postal: 15, pulso_valle: 38, travesia_estacion: 25, calendario_red: 32, cielo_pueblo: 19, vida_plaza: 26, cuarta_galeria: 32, quinta_pauta: 30, sonidos_valle: 14, valle_a_solas: 155, valle_ligero: 86, viaje: 8, una_linea: 6, ventanita: 52, voceador: 42, baul: 8, tormenta: 63, llevame_a_ese_dia: 33, modo_foto: 96, tele_3d: 141, 'tele_3d MUNDO=reino': 129, arranque_3d: 290, director_camara: 1, pared_fotos: 24, 'subida_3d PARTE=valle': 58, 'subida_3d PARTE=app': 28, sexta_portada: 1, 'valle_3d PARTE=vecinos': 352, 'valle_3d PARTE=caminos': 124, 'valle_3d PARTE=andan': 154, 'valle_3d PARTE=andan MUNDO=remiendo': 260, 'valle_3d PARTE=app': 112, 'valle_3d PARTE=orilla': 24, 'orilla_viva PARTE=foto': 16, 'orilla_viva PARTE=tresd': 121, 'orilla_viva PARTE=compra': 105, 'pelicula_3d PARTE=camara': 11, 'pelicula_3d PARTE=app': 43, antes_y_hoy: 54, pelicula_visible: 90, sexta_fechas: 19, sexta_lector: 8, sexta_inicio: 5, catorce_agilidad: 9, diecisiete_apertura: 13, diecisiete_cumbre: 7, diecisiete_ensenada: 13, dieciocho_ruta: 37, catorce_avisos: 4, catorce_lienzo: 7, catorce_camara: 30, catorce_osos: 12, catorce_grafico: 22, catorce_anuario: 13, catorce_ocaso_ui: 12, catorce_portada: 9, novena_sala: 9, dieciseis_album: 23, diecisiete_visitas: 9, diecisiete_album: 9, dieciseis_recuerdos: 27, dieciseis_viajes: 15, dieciseis_hilos: 15, dieciseis_mercado: 29, novena_cielo: 15, novena_metas: 5, paradas_del_valle: 51, vigias_de_cumbre: 40, novena_colecciones: 12, novena_postales: 8, decima_cartas: 17, undecima_hoja: 26, quince_anotar: 6, duodecima_plaza: 36, lectura_del_libro: 68, travesia_viaducto: 37, travesia_confirmacion: 21, recibo_retiro: 7, tren_de_carga: 37, cuarta_montana: 17, cuarta_gestos: 4, cuarta_historia: 27, tercera_medidas: 40, franja_ano: 27, bodega: 24, octava_desplazamiento: 11, quinta_filtros: 11, quinta_cierre: 6, diecinueve_pulido: 20, diecinueve_osos: 136, diecinueve_luz: 46, quinta_comparador: 16, novena_archivo: 10, novena_pasaporte: 11, catorce_vendaval: 12, catorce_marcas: 21, catorce_tarjetas: 20, novena_diploma: 9, decima_graficos: 28, undecima_plaza: 24, undecima_constancia: 13, duodecima_confirmacion: 16, iconos_del_valle: 2, pulso_resumen: 20, diecisiete_tren: 7, diecisiete_pulso: 6, diecisiete_ambiente: 5, travesia_saltos: 12, travesia_estrella: 22, fiestas_red: 42, medir_tramo: 16,
  plaza_de_los_cinco: 75, un_solo_motor: 150, sonidos_del_mar: 20, tortugas_del_cuaderno: 24, 'los_tres_hermanos MUNDO=tortuga': 50, pantalla_del_pulido: 75, los_reemplazos: 60, 'tomas_tele MUNDO=valle PARTE=1/2': 210, 'tomas_tele MUNDO=valle PARTE=2/2': 210, 'tomas_tele MUNDO=reino PARTE=1/2': 232, 'tomas_tele MUNDO=reino PARTE=2/2': 232, 'tomas_tele MUNDO=remiendo PARTE=1/2': 195, 'tomas_tele MUNDO=remiendo PARTE=2/2': 195, 'cielo_tele MUNDO=valle': 58, 'cielo_tele MUNDO=reino': 65, 'cielo_tele MUNDO=remiendo': 52, tele_en_vivo: 95, 'tele_en_vivo MUNDO=reino': 42, 'tele_en_vivo MUNDO=remiendo': 40, 'cuotas_tele MUNDO=valle': 175, 'cuotas_tele MUNDO=reino': 290, 'cuotas_tele MUNDO=remiendo': 170,
  // (920, 922) Que el valle no trabaje de más ni se congele nada, y /medir con la tele.
  cuentas_del_valle: 90, 'cuentas_del_valle MUNDO=reino': 75, 'cuentas_del_valle MUNDO=remiendo': 80, 'cuentas_del_valle MUNDO=tortuga': 95, 'cuentas_del_valle MUNDO=islas': 95, 'cartero_tele MUNDO=islas': 45, medir_el_valle: 95,
  // (859) La tortuga, desde que se escoge en Apariencia.
  'tomas_tele MUNDO=tortuga PARTE=1/2': 250, 'tomas_tele MUNDO=tortuga PARTE=2/2': 235, 'tele_en_vivo MUNDO=tortuga': 60, 'cielo_tele MUNDO=tortuga': 60, 'cuotas_tele MUNDO=tortuga': 100, 'tele_no_crece MUNDO=tortuga': 82, 'la_foto_fija MAPA=tortuga': 66, 'los_cinco_se_ven MAPA=tortuga': 229, 'plaza_sin_taparse MAPA=tortuga': 90, 'los_rotulos MAPA=tortuga SALDO=anio': 145, 'los_rotulos MAPA=tortuga SALDO=mil': 60, 'pelicula_3d PARTE=app MUNDO=tortuga': 47, 'valle_3d PARTE=andan MUNDO=tortuga': 150, 'los_paseos MUNDO=tortuga': 60,
  // (901) Las islas del cielo.
  islas_del_cielo: 30, 'los_cinco_juntos MUNDO=islas': 90, 'los_tres_hermanos MUNDO=islas': 50, 'tomas_tele MUNDO=islas PARTE=1/2': 240, 'tomas_tele MUNDO=islas PARTE=2/2': 240, 'tele_en_vivo MUNDO=islas': 60, 'cielo_tele MUNDO=islas': 60, 'cuotas_tele MUNDO=islas': 150, 'tele_no_crece MUNDO=islas': 82, 'la_foto_fija MAPA=islas': 66, 'los_cinco_se_ven MAPA=islas': 229, 'plaza_sin_taparse MAPA=islas': 90, 'los_rotulos MAPA=islas SALDO=anio': 145, 'los_rotulos MAPA=islas SALDO=mil': 60, 'pelicula_3d PARTE=app MUNDO=islas': 47, 'valle_3d PARTE=andan MUNDO=islas': 150, 'los_paseos MUNDO=islas': 60,
  ventanas: 31, geminidas_al_girar: 11, del_portal_al_circo: 50, reyes_en_la_tele: 95, tele_no_se_queda: 30, vuelo_tele: 61, hermanos_tele: 140, cartero_tele: 14, calendario_tele: 94, crece_tele: 31, tele_no_crece: 75, 'tele_no_crece MUNDO=reino': 85, 'tele_no_crece MUNDO=remiendo': 75, lo_de_despues: 12, relevo: 27, un_dibujo: 218, sombra_ligera: 117, el_pueblo_crece: 33, el_reino: 80, elegir_mapa: 58, cada_opcion_se_ve: 106, un_mapa_en_todas_partes: 144, la_foto_fija: 56, 'la_foto_fija MAPA=remiendo': 66, animales_quietos: 19, los_rotulos: 95, 'plaza_sin_taparse MAPA=valle': 45, 'plaza_sin_taparse MAPA=reino': 81, 'los_rotulos MAPA=remiendo SALDO=anio': 130, 'los_rotulos MAPA=remiendo SALDO=mil': 46, 'plaza_sin_taparse MAPA=remiendo': 74, los_cinco_se_ven: 193, 'los_cinco_se_ven MAPA=reino': 235, 'los_cinco_se_ven MAPA=remiendo': 234, los_tres_hermanos: 56, 'los_tres_hermanos MUNDO=reino': 79, 'los_tres_hermanos MUNDO=remiendo': 46, 'pelicula_3d PARTE=app MUNDO=reino': 33, 'pelicula_3d PARTE=app MUNDO=remiendo': 47, 'los_diez CAIDA=1': 37, 'los_diez_reino CAIDA=1': 63, 'los_guardianes CAIDA=1': 8, 'el_puppy_chef APP=1': 74, medio_metro: 34, todo_de_un_vistazo: 13, casitas_sats: 35, porton: 10, hoja_entrada: 16, calendario_papel: 18, bordes_de_estacion: 25, osito_mio: 16, casa_por_dentro: 26, noches_de_cuento: 11, noche_de_cine: 6, el_gato: 10, nada_flota: 29, sombras_vuelven: 32, boton_animal: 33, letrero: 92, la_rockola: 20, el_clip: 60, foto_del_dia: 11, postales_vivas: 23, los_stickers: 7, la_pesca: 30, 'la_maqueta PARTE=recorrido': 93, 'la_maqueta PARTE=ambiente': 56, 'la_maqueta PARTE=telefono,grandes': 81, lugares_nuevos: 112, 'graficos_vivos SOLO=luna': 25, 'graficos_vivos SOLO=reloj': 13, 'graficos_vivos SOLO=lago': 10, los_paseos: 40, 'los_paseos MUNDO=remiendo': 36, pestanas_lugares: 135,
};
/** Cálculos con los del libro. Arrancan primero los que más tardan. */
const CALCULOS = [
  'test_lib', 'paisajes_de_la_villa', 'mirador_del_reino', 'segunda_funcion', 'retos_prado',
  'gestos_de_villa', 'talleres_en_una_pieza', 'suelas_del_vado', 'gato_del_quiosco', 'techo_de_la_plaza', 'agua_y_bancas', 'pliegues_del_fondo',
  'dia_de_los_cinco', 'barrilete_en_el_prado', 'avioncito', 'pasos_de_fiesta', 'fiesta_en_la_cocina', 'ramas_y_hermanos', 'telar_y_milpa', 'calle_panaderia',
  'apoyo_pies', 'plaza_viva', 'oficios_casa', 'envios_visibles', 'otras_rondas', 'paisaje_integridad', 'paisaje_geometria',
  'calidad_sola', 'pueblo_crece', 'los_vecinos', 'escuela', 'pizarra', 'cofre', 'animales_sueltos', 'animales_sueltos MUNDO=tortuga', 'animales_sueltos MUNDO=islas', 'como_se_mueven', 'la_subida', 'la_subida MUNDO=remiendo', 'la_subida MUNDO=tortuga', 'la_subida MUNDO=islas', 'tu_no_se_voltea', 'los_recuerdos', 'geminidas_parejas', 'los_guardianes', 'la_malla', 'la_cria', 'las_que_anidan', 'noches_de_la_tortuga', 'fechas_de_la_tortuga', 'los_diez', 'caminan_igual', 'el_puppy_chef', 'medio_metro', 'velero_en_el_agua', // (610, 634, 645, 652, 659, 666, 669, 711, 720, 722, 730, 766, 843, 845, 846) los que arman el valle usan Three.js: npm ci --prefix valle3d
  'tele_parrilla', 'rumbo_del_libro', 'trajes_del_valle', 'catorce_ritmo', 'catorce_paseo', 'catorce_familia', 'catorce_calle', 'quince_calles', 'quince_planos',
  'quince_recados', 'quince_banco', 'quince_fuente', 'quince_juegos', 'quince_turnos', 'quince_ritmo', 'catorce_plazuela', 'catorce_relato',
  'catorce_navidad', 'catorce_oficios', 'catorce_pan', 'catorce_fachadas', 'quince_fachadas', 'catorce_recreo', 'catorce_semanas', 'catorce_taller',
  'catorce_viento', 'catorce_cuentas', 'catorce_plan', 'catorce_intervalos', 'catorce_qr', 'catorce_ocaso', 'catorce_velada', 'catorce_estaciones',
  'lluvia_preparada',
  'por_donde', 'travesia_nieve', 'cielo_y_estaciones', 'la_luz_de_la_hora', 'los_tres_trenes',
];
/** Las que se corren a mano: diagnósticos, capturas y comparaciones. No están en el CI. */
const A_MANO = [
  'arranque_segunda', 'cuarta_historial', 'cuarta_inicio', 'daltonismo', 'diagnostico_decima', 'diagnostico_duodecima', 'diagnostico_graficos',
  'diagnostico_novena', 'diagnostico_pueblo', 'diagnostico_undecima', 'estancia', 'flujo', 'paridad_dinero', 'paridad_ritmo', 'portafolio', 'quinta_tabla',
  'resistencia_expedicion', 'segunda_auditoria', 'segunda_comparar', 'segunda_formularios', 'segunda_libro', 'segunda_noche', 'segunda_paisaje',
  'segunda_sala', 'segunda_valle', 'sexta_historia', 'sexta_traza', 'tercera_bosques', 'tercera_fondos', 'tercera_meses', 'tercera_pasos', 'tercera_precio',
  'tercera_recorrido', 'tercera_ritmo',
];
/** Las que tienen su propio trabajo en el CI (tests/verificar_todo.mjs o el flujo). */
const APARTE = ['test_ui', 'auditoria_axe', 'banco_rendimiento', 'barrido_ui', 'rendimiento_lighthouse', 'regresion_visual', 'comprobar_recorte', 'verificar_todo', 'expediciones'];

const AQUI = path.dirname(fileURLToPath(import.meta.url)), REGISTROS = path.resolve(process.env.REGISTROS || path.join(AQUI, 'registros')), LIMITE = 15 * 60e3;
const archivoDe = (n) => n.split(' ')[0], conGraficos = new Set();

// Ninguna se queda sin correr por olvido: cada archivo está en una lista o lo usa otra prueba.
{
  const hay = fs.readdirSync(AQUI).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)), usa = new Set();
  for (const f of hay) {
    const fuente = fs.readFileSync(path.join(AQUI, `${f}.mjs`), 'utf8');
    for (const [, n] of fuente.matchAll(/['"]\.\/(\w+)\.mjs['"]/g)) usa.add(n);
    // (891) También las variantes cortas de una misma prueba con WebGL necesitan la máquina libre.
    // La película también monta el 3D real, aunque lance Chromium sin opciones de tarjeta.
    const monta3D = fuente.includes('data-tresd') && !fuente.includes('sin_tarjeta.mjs');
    if (monta3D || /--use-angle|--use-gl|motor=pixi/.test(fuente)) conGraficos.add(f);
  }
  const listas = [...Object.keys(REPARTIDAS).map(archivoDe), ...CALCULOS.map(archivoDe), ...A_MANO, ...APARTE], sin = hay.filter((n) => !listas.includes(n) && !usa.has(n)), sobra = listas.filter((n) => !hay.includes(n));
  if (sin.length || sobra.length) {
    console.error(`Apunta en tests/expediciones.mjs las pruebas nuevas y quita las que ya no están.${sin.length ? `\n  Sin lista: ${sin.join(', ')}` : ''}${sobra.length ? `\n  Ya no existen: ${sobra.join(', ')}` : ''}`);
    process.exit(1);
  }
}

const sola = (n) => REPARTIDAS[n] >= 110 || conGraficos.has(archivoDe(n));
const carga = (n) => sola(n) ? REPARTIDAS[n] : REPARTIDAS[n] / 2;
/** Las más largas primero. Tres pruebas ligeras en paralelo cuestan juntas, en el CI, cerca de la mitad de su tiempo en serie. */
function repartir(de) {
  const partes = Array.from({ length: de }, () => ({ s: 0, carga: 0, van: /** @type {string[]} */ ([]) }));
  for (const n of Object.keys(REPARTIDAS).sort((a, b) => carga(b) - carga(a) || (a < b ? -1 : 1))) {
    const p = partes.reduce((a, b) => (b.carga < a.carga ? b : a));
    p.s += REPARTIDAS[n];
    p.carga += carga(n);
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
  if (pide[1] === '--lista') {
    console.log(van.join('\n'));
    process.exit(0);
  }
  if (pide[1] === '--ci') aLaVez = 3;
  console.log(`Parte ${pide[0]}: ${van.length} de ${Object.keys(REPARTIDAS).length} pruebas, unos ${Math.round((aLaVez === 1 ? mia.s : mia.carga) / 60)} min.`);
} else if (pide[0] === 'calculos') [van, aLaVez] = [CALCULOS, os.availableParallelism()];
else if (!pide.length) throw new Error('Di qué correr: 2/24, reparto/24, calculos o el nombre de una prueba');

fs.mkdirSync(REGISTROS, { recursive: true });
const malas = [], empieza = Date.now();
const correr = (n) => new Promise((listo) => {
  const [nombre, ...extra] = n.split(' '), t0 = Date.now(), ruta = path.join(REGISTROS, `${n.replace(/[ =/]/g, '-')}.txt`), log = fs.openSync(ruta, 'w');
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
const cola = [];
for (const n of van) {
  if (parte && aLaVez > 1 && sola(n)) await correr(n);
  else cola.push(n);
}
await Promise.all(Array.from({ length: Math.min(aLaVez, cola.length) }, async () => { while (cola.length) await correr(cola.shift()); }));

const total = Math.round((Date.now() - empieza) / 1000);
console.log(`\n${van.length - malas.length} de ${van.length} bien, en ${Math.floor(total / 60)} min ${total % 60} s.`);
for (const { n, lineas } of malas) {
  console.log(`\n--- ${n}\n${lineas.slice(-45).join('\n')}`);
  const porque = lineas.find((l) => /Error|Timeout|se cortó/i.test(l)) ?? lineas.at(-1) ?? '';
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=${n}::${porque.replace(/[\r\n%]/g, ' ').slice(0, 300)}`);
}
process.exit(malas.length ? 1 : 0);
