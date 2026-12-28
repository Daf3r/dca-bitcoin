// (778, 779) Las visitas del barrio. El reloj, la agenda y las fotos leen el mismo reparto.
// Cada fila es un mes del cartel de los dos primeros años y los días de estreno y reposición.
// «-» reserva el día completo para una fecha especial en alguno de los tres mundos.
// En los demás días hay paseo al alba. Las posibles repeticiones se suman así:
// 1 a las 16:30, 2 a las 17:30 y 4 a las 20:30. El turno real siempre tiene la última palabra.
/** @type {[string, number, number][]} */
const TEMPORADAS = [
  ['-5-51-7----------737----7377-54', 18, 25], // 2027-01
  ['4044-4--0440--40440-44044---', 1, 21], // 2027-02
  ['737735--3773--737735--------73-', 2, 16], // 2027-03
  ['735--3773--737735-7-77-5-7377-', 12, 26], // 2027-04
  ['4--0-4044-04404-404-0--4044044-', 6, 25], // 2027-05
  ['044-44404404-404--44--4404440-', 5, 25], // 2027-06
  ['40--404-0--404-2--62662--6266--', 5, 20], // 2027-07
  ['-------462662-4-0440-440440-44-', 9, 22], // 2027-08
  ['4404-4-440444--4044404404-404-', 9, 19], // 2027-09
  ['-4-40440-4404-044404404-4044-4-', 4, 16], // 2027-10
  ['--7735--3773--737-3---3773--7-', 9, 24], // 2027-11
  ['5515451-515-515----------45155-', 3, 13], // 2027-12
  ['-4-15-3----------37-3--73-7354-', 27, 0], // 2028-01
  ['37735-7-7-3-4-377354737-3-47-', 2, 17], // 2028-02
  ['7735-73-7---737735-73773--7377-', 2, 15], // 2028-03
  ['5-737735--------73773--7377-5-', 4, 18], // 2028-04
  ['40-404--0-4044404-04---4404-40-', 4, 15], // 2028-05
  ['404440-404-40440-440--0444044-', 2, 24], // 2028-06
  ['--404-0-4404-0--6266---62662-4-', 3, 24], // 2028-07
  ['------62662--6-440-440440-4404-', 8, 22], // 2028-08
  ['04-404-044404--44-04404-4044-4', 4, 20], // 2028-09
  ['-4-4404--04404-404404-404404-4-', 4, 17], // 2028-10
  ['--35-73-73-4737-3--73-73--737-', 12, 27], // 2028-11
  ['-545155-545-551----------1551--', 3, 13], // 2028-12
];

const SEMANA = ['calleDomingo', 'calleLunes', 'calleMartes', 'calleMiercoles', 'calleJueves', 'calleViernes', 'calleSabado'];
const PAREJAS = ['dosCinco', 'dosFlor', 'dosBalon', 'dosAbrazo'];
const LOCAL = ['calleValle', 'calleReino', 'calleRemiendo'];
const HORAS = [380, 390, 400, 410, 990, 1050, 1230];
const PASO = [
  ['amanece', 'abrepuertas', 'primercafe'],
  ['trompo', 'libros', 'rasgadura'],
  ['trompo', 'vuelo', 'faroles'],
  ['fresca', 'velada', 'fresca'],
];

/** Solo los ratos corrientes pueden ceder el sitio. Se decide al final, una vez
 * que el mapa conoce las fiestas, la lluvia, las visitas y las celebraciones del libro.
 * @param {string} f @param {number} h @param {string} gala @param {string} [mundo] */
export function programaDe(f, h, gala, mundo = '') {
  // El viaje redondea a tres decimales. 6.333 representa las 6:20.
  const minuto = Math.floor(h * 60 + 0.021);
  const i = HORAS.findIndex((a) => minuto >= a && minuto < a + (a === 410 ? 5 : 10));
  if (i < 0) return null;
  const anio = Number(f.slice(0, 4)), mes = Number(f.slice(5, 7)), dia = Number(f.slice(8, 10));
  const temporada = TEMPORADAS[(anio - 2027) * 12 + mes - 1];
  // En los años siguientes hay dos pases al mes. Se dejan libres los días de
  // gala, la semana de Navidad, Reyes y las fiestas de fin de año.
  if (!temporada && ((gala && gala !== 'navidad') || (mes === 12 && dia >= 20) || (mes === 1 && dia <= 6))) return null;
  const clave = temporada?.[0][dia - 1] ?? '7';
  if (clave === '-' || (i >= 4 && !(Number(clave) & (1 << (i - 4))))) return null;
  const estreno = temporada?.[1] ?? (mes === 1 || mes === 8 ? 9 : 4);
  const repite = temporada?.[2] ?? (mes === 12 ? 13 : 21);
  const segunda = repite > 0 && dia >= repite;
  const fase = dia - (segunda ? repite : estreno);
  const teatro = fase >= 0 && fase < 3;
  if (!teatro && i === 3) return null;
  const n = Math.floor(Date.parse(f) / 864e5), mapa = mundo === 'reino' ? 1 : mundo === 'remiendo' ? 2 : 0;
  const semanal = SEMANA[((n + 4) % 7 + 7) % 7];
  const pareja = PAREJAS[((n % 4) + 4) % 4];
  const k = i < 3 ? i : teatro ? 3 : (i + (n % 3)) % 3;
  const nombre = [LOCAL[mapa], semanal, pareja, 'retablo' + mes][k];
  return { nombre, turno: PASO[Math.max(0, i - 3)][mapa], dato: k === 3 ? String(fase + (segunda ? 3 : 0)) : '', mapa };
}

/** Los carteles usan el mismo espacio que los del resto de la plaza.
 * @type {Record<string, [string, string]>} */
export const CARTELES = {
  calleValle: ['El saludo junto a la fruta', 'Vienen con pan y con cartas. La osezna espera a que pase la maestra para cruzar la plaza.'],
  calleReino: ['Dos recados del castillo', 'El cartero y la maestra se saludan de lejos. Al otro lado ya viene la panadera.'],
  calleRemiendo: ['A la salida de clase', 'Se acaba la clase. La osezna va de puesto en puesto y le hace señas al cartero.'],
  calleLunes: ['La calle del pan', 'La osezna se detiene a mirar la canasta. Mientras tanto, el cartero pasa por detrás.'],
  calleMartes: ['Una carta para la escuela', 'La maestra levanta los ojos del libro. Una carta para ella y una osezna que espera su turno.'],
  calleMiercoles: ['Una canción de paso', 'El músico afina y la osezna se mece al compás. Hasta la maestra se queda a escuchar.'],
  calleJueves: ['Primero pasa la maestra', 'Los dos van a pisar la misma losa. El cartero espera a que pase la maestra y sigue su camino.'],
  calleViernes: ['La vuelta del globero', 'Por encima de las orejas de la osezna, el manojo de globos de la última vuelta.'],
  calleSabado: ['Juntas hasta la fuente', 'La maestra y la osezna caminan a la par. Dejan pasar al cartero antes de dar la vuelta.'],
  calleDomingo: ['La última página', 'El cartero para en seco. La maestra está leyendo el final del cuento y nadie se lo quiere perder.'],
  dosCinco: ['Dame esos cinco', 'La osezna levanta una pata. Chocan una vez, otra vez, y lo celebran de un salto.'],
  dosFlor: ['Una flor para la maestra', 'El osezno trae una margarita. La maestra la recibe y le da las gracias con la cabeza.'],
  dosBalon: ['¡Va de vuelta!', 'Una pelota, un bote y las dos patas del osezno listas para devolverle el pase al cartero.'],
  dosAbrazo: ['Un abrazo al volver', 'La abuela abre los brazos. La osezna se arrima y se quedan un ratito con los ojos cerrados.'],
  retablo1: ['El baúl que silba', 'La panadera pide silencio. Algo azul se mueve bajo la tapa del baúl. ¿Le viste la cola?'],
  retablo2: ['Las flores gemelas', 'De las dos flores del maquilishuat, solo una bate las alas.'],
  retablo3: ['El mango que pesaba dos', 'La balanza se va de lado. ¿Cuántos mangos pequeños harán falta para enderezarla?'],
  retablo4: ['El cangrejo bajo el puente', 'Un cangrejo de cuerda recorre la orilla. Fíjate en la pinza que levanta al pasar.'],
  retablo5: ['La primera cantarera', 'El cántaro deja caer tres gotas. Algo verde se asoma por encima de la maceta.'],
  retablo6: ['Un eclipse de cartón', 'Dos discos se cruzan en el teatrino. Por un momento solo queda un aro dorado.'],
  retablo7: ['Dos caracoles y una meta', 'Un caracol sale tarde. El otro se distrae. ¿Cuál llegará primero?'],
  retablo8: ['El baile de los gigantes', 'Dos gigantes de papel se saludan por turnos. La osezna también quiere bailar.'],
  retablo9: ['Huellas de añil', 'Entre las flores del rodillo hay una huella de pájaro. La maestra ya la vio.'],
  retablo10: ['¿Quién llamó tres veces?', 'Al tercer golpe se abren los postigos. Dos ojos redondos miran de un lado a otro.'],
  retablo11: ['El ensayo de las alas', 'Un ala va por delante de la otra. Poco a poco el pájaro aprende a volar.'],
  retablo12: ['El regreso del torogoz', '¿Te acuerdas de la pluma de enero? El torogoz vuelve al nido con sus dos raquetas azules.'],
};
