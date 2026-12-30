// «El pueblo» (campamento 494): la plaza, el mercado, la escuela y la casa, por capas. Cada vista tiene su foto de fondo en cuatro luces y,
// encima, lo que cambia: quien trabaja a esa hora, el trencito, la pared y el tejado que se eligieron…
//   node pueblo.mjs tomas [plaza mercado:comal …] > lista.json   y después   node postales.mjs lista.json <carpeta>   y   python capas.py <carpeta>
//   node pueblo.mjs muestra plaza noche familia,flores > lista.json   junta esas capas en una sola foto, para mirarla.
const AN = 960, AL = 552, PI = Math.PI;
const LUCES = { dia: [['dia'], 0], tarde: [['dia', 'tarde', 0.62], 0.85], noche: [['noche'], 1], lluvia: [['lluvia'], 0.5] };
const saluda = (brazo) => ({ pose: { saluda: 1, brazo } });
const V = (quien, x, z, ry, alto, o = {}) => ({ quien, p: [x, 0, z], ry, alto, t: 1.2, ...o });
const C = (que, p = [0, 0, 0], ry = 0, con = [], s = 1) => ({ que, con, p, r: [0, ry, 0], s });
const animal = (cual, x, z, ry, alto) => C('animal', [x, 0, z], ry, [cual, { alto }]);
const farolito = (color, lado) => ({ que: 'farolito', con: lado ? [color, lado] : [color] });
const gorro = { prendas: ['gorro'] };

/** La familia de la plaza: saludan los tres. `g`: lo que lleva el guía. */
const camisita = V('camisita', -38.2, 113, -0.05, 2.45, { t: 2.1, ...saluda(-1) }), guia = V('guia', -35.7, 112.7, -0.08, 2.95, saluda(0)), chiquitin = V('chiquitin', -33.3, 113, -0.12, 2.15, { t: 3.3, ...saluda(1) });
/** Dónde se levanta cada casita de la loma, contado desde la casa: [x, z, tamaño]. */
const CASITAS = [[-12.2, -20, 0.95], [14.2, -28.5, 1.05], [-16.5, -41, 1.25], [12.8, -38, 1.2], [19.4, -37, 1.2]];
/** Lo del valle que asomaba en estas tres: la escuela de la ladera, por detrás del tejado, y lo más alto del jardín de adelante, a través del suelo. */
const ASOMA = [[14.8, 75.4, 6.6, 6.9], [15.6, 127.4, 3.6, 2.05, 1], [18.3, 125.6, 2.4, 2.05, 1]];
const VISTAS = {
  plaza: {
    base: [0, 0.4, 0], cam: [-38, 8.1, 132], mira: [-39.5, 3.8, 99], fov: 34, borra: [[-37.5, 111.7, 1.6]], tala: [[-55, 117, 7], [-48, 118, 8], [-40, 119, 8], [-30, 117, 8]],
    luz: [[16, -37, 4.2, 116.5, 11]], capas: {
      alero: { cosas: [C('alero', [-28.2, 0, 107.2], -0.12, [], 0.92)] },
      tablon: { cosas: [C('tablon', [-39.4, 0, 106.6], 0.05, [], 0.95)] },
      millon: { cosas: [C('globoDelMillon', [-43.4, 8.9, 92], 0, [], 0.62)] },
      halving: { cosas: [C('ruedaDeFaroles', [-43.6, 11.4, 92], 0, [], 0.72)] },
      pino: { cosas: [C('pinoDePlaza', [-38.6, 0, 103.4], 0, [], 0.54)] },
      mesa: { cosas: [C('mesa', [-40.2, 0, 108.2], 0.04, [], 0.62)] },
      flores: { osos: [V('dama', -46, 112, 0.2, 3.1, { manos: [null, 'caja'], da: [[1, { que: 'ramo', con: ['#ff6f91', '#ffce5a', '#fffaf0'] }]] })] },
      pintor: { osos: [V('tallador', -46.9, 111.6, 0.75, 3, { manos: [null, 'pizca'], da: [[1, { que: 'lapiz' }]] })], cosas: [C('caballete', [-44, 0, 111.4], -0.5, [], 0.98)] },
      pompas: { osos: [V('osezno', -46.4, 112.2, 0.35, 2.6, { guarda: true, manos: [null, 'boca'], da: [[1, { que: 'aro' }]] })] },
      burbujas: { cosas: [C('burbujas', [-45.4, 1.75, 113.2], 0, [], 0.95)] },
      banda: { osos: [V('cartero', -46, 112, 0.25, 3.05, { manos: ['palillo', 'redoble'], junto: [{ que: 'tambor' }] })] },
      musica: { osos: [V('musico', -46, 112, 0.25, 3.1)] },
      posada: { osos: [V('jose', -47.6, 111.6, 0.3, 3, { manos: ['vara', null], da: [[0, farolito('#ffb04a', -1)]] }), V('maria', -44.6, 112, 0.05, 2.9, { manos: [null, 'vara'], da: [[1, farolito('#ff6b5e')]] })] },
      misa: { osos: [V('galan', -47.5, 111.6, 0.3, 3, { manos: [null, 'vaso'], da: [[1, { que: 'vela' }]] }), V('dama', -44.6, 112, 0.05, 2.95, { manos: [null, 'vaso'], da: [[1, { que: 'vela' }]] })] },
      cena: { osos: [V('abuela', -45.2, 112.4, 0.15, 3.05, { guarda: true, manos: ['bandeja', 'bandeja'], junto: [{ que: 'tamal', p: [0, 46, 38] }] })] },
      abrazo: { osos: [V('galan', -46.95, 112, 0.2, 3, { pose: { ladea: -0.13 }, manos: ['cruza', 'rodea'] }), V('dama', -45.05, 112, -0.2, 2.9, { pose: { ladea: 0.13 }, manos: ['rodea', 'cruza'] })] },
      regalo: { osos: [V('tallador', -46, 112, 0.2, 3, { manos: ['caja', 'caja'], junto: [{ que: 'paquete', p: [0, 34, 33] }] })] },
      reyes: { osos: [V('galan', -48.4, 111.2, 0.35, 2.9, { manos: ['caja', 'caja'], junto: [{ que: 'paquete', con: ['#1d7f80', '#fff4de'], p: [0, 34, 33] }, { que: 'coronaRey', p: [0.6, 90, -2] }] }), V('dama', -45.8, 112, 0.15, 2.85, { manos: ['caja', 'caja'], junto: [{ que: 'paquete', con: ['#d9382f', '#ffe08a'], p: [0, 34, 33] }, { que: 'coronaRey', con: ['#ffe08a', '#1d7f80'], p: [1.4, 89.5, -2] }] }), V('novio', -43.2, 111.2, -0.05, 2.9, { manos: ['caja', 'caja'], junto: [{ que: 'paquete', con: ['#ffb53d', '#c8322a'], p: [0, 34, 33] }, { que: 'coronaRey', con: ['#f1aa32', '#4f7fc4'], p: [0, 88, -2] }] })] },
      entrega: { osos: [V('panadera', -41.9, 112, 0.08, 3.05)] },
      bici: { cosas: [C('bicipan', [-43.3, 0, 109.9], 0.1, [], 1)] },
      tren: { cosas: [C('trencito', [-30.4, 0, 102.6], PI - 0.05, [''], 0.85)] },
      ...Object.fromEntries(['flor', 'cafe', 'milpa', 'regalos'].map((k) => [`tren-${k}`, { cosas: [C('trencito', [-30.4, 0, 102.6], PI - 0.05, [k], 0.85)] }])),
      ventana: { sobre: ['tren'], osos: [V('osezna', -31.9, 102.75, 0, 2.05, { p: [-30.6, 0.78, 102.75], ...saluda(1) })] },
      vecino: { sobre: ['tren'], osos: [V('osezno', -30, 102.7, 0, 2.05, { p: [-28.6, 0.78, 102.7], guarda: true })] },
      maquinista: { sobre: ['tren'], osos: [V('maquinista', -34, 102.6, -0.2, 2.2, { p: [-33.05, 0.72, 102.7] })] },
      camisita: { osos: [camisita] }, guia: { osos: [guia] }, chiquitin: { osos: [chiquitin] }, 'guia-gorro': { osos: [{ ...guia, ...gorro }] },
      refugio: { cosas: [C('alero', [-34.6, 0, 109.6], -0.04, [], 1.16)], osos: [V('camisita', -37.35, 110.9, -0.02, 2.5, { t: 2.1, ...saluda(-1) }), V('abuela', -35.35, 110, -0.05, 3.1), V('guia', -33.4, 110.6, -0.1, 2.8, saluda(1)), V('chiquitin', -31.55, 111.7, -0.15, 2.15, { t: 3.3, ...saluda(1) })] },
    },
  },
  mercado: {
    base: [18, 2.1, 118], borra: ASOMA, cam: [0.6, 6.2, 20.5], mira: [0.2, 2.85, -1.5], fov: 34, fijo: { calle: [C('mercado')] },
    luz: [[8, -6.7, 3.4, 1.8, 7], [9, 0, 3.4, 1.6, 7], [10, 6.7, 3.4, 1.8, 7], [11, -1, 3.6, 7, 9], [12, 10.6, 5, 2.6, 6], [13, -6.7, 1, 3, 4]], capas: {
      comal: { osos: [V('panadera', -6.9, -0.35, 0.12, 3.05, { guarda: true, manos: ['reposa', 'palillo'] })] },
      fruta: { osos: [V('abuela', 6.6, -0.35, -0.1, 3.05, { p: [6.6, 0.4, -0.35], guarda: true, manos: [null, 'vaso'], da: [[1, { que: 'mango' }]] })] },
      mochila: { osos: [V('maquinista', 0.35, 3.1, 0.1, 3.3, { manos: [null, 'vaso'], da: [[1, { que: 'taza' }]] })] },
      horno: { cosas: [C('horno', [-3.55, 0, 1.3], 0.1, [], 0.82)] },
      carga: { sobre: ['horno'], osos: [V('panadera', -5.7, 3.7, 0.3, 3.05)], cosas: [C('bicipan', [-7.9, 0, 3.2], 0.06, [], 0.9)] },
      sale: { sobre: ['horno'], osos: [V('panadera', 2.95, 4.5, 0.3, 3.05)], cosas: [C('bicipan', [5.75, 0, 5.1], 0.06)] },
      navidad: { cosas: [C('mercadoDiciembre')] },
      vapor: { cosas: [C('vaporcito')] },
    },
  },
  escuela: {
    base: [29, 2.2, 118], borra: ASOMA, cam: [0.6, 6.2, 20.5], mira: [0.2, 2.95, -1.5], fov: 34, fijo: { calle: [C('escuela')] },
    luz: [[8, -5.6, 3.4, 1.6, 7], [9, -1, 3.4, 5.5, 8], [10, 2.4, 3.6, 2.6, 6], [11, 7.5, 3, 1.4, 6], [12, 11, 5, 2.6, 6]], capas: {
      aspas: { cosas: [C('aspas', [7.5, 5.75, -1.1])] },
      lee: { osos: [V('guia', 0.1, 3.2, 0.1, 3, { manos: ['libroB', 'libroA'], junto: [{ que: 'lectura', p: [0, 41, 31] }] })] },
      maestra: { osos: [V('maestra', -3.4, 2.7, 0.2, 3.15, { guarda: true, manos: ['libroB', 'libroA'], junto: [{ que: 'lectura', con: ['#1d7f80'], p: [0, 41, 31] }] })] },
      cuentos: { osos: [V('abuela', -3.4, 2.7, 0.2, 3.05, { guarda: true, manos: ['libroB', 'libroA'], junto: [{ que: 'lectura', con: ['#7b5cc8'], p: [0, 41, 31] }] })] },
      banda: { osos: [V('cartero', -3.4, 2.7, 0.2, 3.1, { manos: ['palillo', 'redoble'], junto: [{ que: 'tambor' }] })] },
      navidad: { cosas: [C('escuelaDiciembre')] },
    },
  },
  casa: {
    base: [14, 2.12, 118], borra: ASOMA, cam: [0.6, 6.2, 20.5], mira: [0.2, 3.05, -1.5], fov: 34, fijo: { calle: [C('solar')], paredes: [C('paredes')], techo: [C('techo')] },
    luz: [[8, 0.2, 3, 0.6, 7], [9, -3.4, 2.8, 0.6, 5.5], [10, 3.8, 2.8, 0.6, 5.5], [11, 7.9, 5, 1.2, 7.5], [12, 1.5, 3.4, 7, 8]], capas: {
      ...Object.fromEntries(['jade', 'coral', 'lago'].map((k) => [`pared-${k}`, { sin: ['paredes'], cosas: [C('paredes', undefined, 0, [k])] }])),
      ...Object.fromEntries(['cafe', 'pino'].map((k) => [`teja-${k}`, { sin: ['techo'], cosas: [C('techo', undefined, 0, [k])] }])),
      flores: { cosas: [C('jardin', undefined, 0, ['flores'])] }, huerto: { cosas: [C('jardin', undefined, 0, ['huerto'])] },
      ...Object.fromEntries(CASITAS.map((q, i) => [`casita-${i + 1}`, { cosas: [C('caserio', undefined, 0, [i, q, [14, 0.62, 118]])] }])),
      farolitos: { cosas: [C('farolitos')] },
      gato: { cosas: [animal('gato', 2.6, 3.3, 0.05, 1.9)] }, perro: { cosas: [animal('perro', 2.7, 3.3, -0.05, 2.1)] },
      guia: { osos: [V('guia', 5.0, 3.4, -0.1, 3, { manos: ['reposa', 'caja'], da: [[1, { que: 'tarjeta', con: ['#e8573c'] }]] })] },
      correo: { osos: [V('cartero', -2.7, 4.7, 0.12, 3.1)] },
      riego: { osos: [V('osezna', -2.2, 4.7, -0.75, 2.7, { manos: [null, 'vaso'], da: [[1, { que: 'regadera' }]] })] },
      navidad: { cosas: [C('casaDiciembre')] },
      juguete: { cosas: [C('juguete')] },
      humo: { cosas: [C('humito')] },
    },
  },
};

const red = (v) => Math.round(v * 1000) / 1000;
// Las lámparas van por zonas (materiales.js: LUMBRE) y estas vistas caen entre dos: cada una se pone en las dos, o la luz se corta en línea recta. Y firmes, que el valle les cambia el sitio y el alcance en cada cuadro.
function armar(vista, luz, nombres) {
  const { base, cam, mira, fov, fijo = {}, tala = [], quita, borra, luz: lamparas = [], capas } = VISTAS[vista], lleva = ([x, y, z]) => [red(x + base[0]), red(y + base[1]), red(z + base[2])];
  const osos = [], cosas = [], suyos = {};
  const mete = (k, q) => { suyos[k] = { osos: (q.osos ?? []).map((o) => osos.push({ ...o, p: lleva(o.p) }) - 1), cosas: (q.cosas ?? []).map((c) => cosas.push({ ...c, p: lleva(c.p) }) - 1) }; };
  for (const [k, c] of Object.entries(fijo)) mete(k, { cosas: c });
  for (const k of new Set(nombres.flatMap((n) => [...(capas[n].sobre ?? []), n]))) mete(k, capas[k]);
  const indices = (k) => [...suyos[k].osos, ...suyos[k].cosas.map((i) => i + osos.length)];
  const [horas, prende] = LUCES[luz];
  return {
    indices, prende, fijos: Object.keys(fijo),
    foto: { t: 4, altitud: 0.62, horas, p: lleva(cam), o: lleva(mira), fov, reparto: { sin: 'todos', osos, cosas, tala: tala.length ? tala : [...[-14, -7, 0, 7, 14].map((x) => [base[0] + x, base[2] - 1, 9]), ...(vista === 'casa' ? CASITAS.map(([x, z]) => [base[0] + x, base[2] + z, 5]) : [])], quita, borra, sinAgujas: true, firmes: true, lamparas: lamparas.flatMap(([i, x, y, z, a]) => (vista === 'plaza' ? [i] : [i, i - 8]).map((k) => [k, ...lleva([x, y, z]), a])) } },
  };
}
const [modo = 'tomas', ...pide] = process.argv.slice(2);
if (modo === 'muestra') {
  const [vista, luz, cuales = '', sin = ''] = pide, n = cuales ? cuales.split(',') : [], a = armar(vista, luz, n);
  if (sin) for (const k of sin.split(',')) for (const i of a.indices(k)) a.foto.reparto.cosas[i - a.foto.reparto.osos.length].p[1] -= 400;
  console.log(JSON.stringify([{ nombre: `muestra-${vista}-${luz}-${cuales.replaceAll(',', '_') || 'sola'}`, an: AN, al: AL, dia: { luna: 0, ...(vista === 'plaza' && { fauna: 'perro' }) }, foto: { ...a.foto } }]));
} else {
  const lista = [], quiere = (vista, capa) => !pide.length || pide.some((q) => q === vista || q === `${vista}:${capa}`);
  for (const vista of Object.keys(VISTAS)) {
    // Las fotos de fondo: con las luces apagadas y encendidas en la plaza, y también en diciembre; en las demás, como toca a esa hora.
    for (const luz of Object.keys(LUCES)) for (const navidad of vista === 'plaza' ? [false, true] : [false]) if (quiere(vista, 'fondo')) {
      const a = armar(vista, luz, []), con = a.fijos.flatMap(a.indices);
      lista.push({ nombre: `fondo-${vista}${navidad ? '-navidad' : ''}-${luz}`, an: AN, al: AL, dia: { luna: 0, ...(vista === 'plaza' && { fauna: 'perro' }), ...(navidad && { navidad: true }) }, foto: { ...a.foto, capas: (vista === 'plaza' ? [0, luz === 'dia' ? 1 : a.prende || 1] : [a.prende]).map((luces) => ({ todo: true, con, luces })) } });
    }
    // El agua de la fuente, un momento después: las dos fotos se funden y parece que corre.
    if (vista === 'plaza' && quiere(vista, 'agua')) for (const luz of ['dia', 'tarde', 'noche']) { const a = armar(vista, luz, []); lista.push({ nombre: `agua-${luz}`, an: AN, al: AL, dia: { luna: 0, fauna: 'perro' }, foto: { ...a.foto, capas: [4, 4.34].map((t) => ({ todo: true, con: [], luces: a.prende, t })) } }); }
    const suyas = Object.keys(VISTAS[vista].capas).filter((k) => quiere(vista, k));
    for (const luz of ['dia', 'tarde', 'noche']) for (let i = 0; i < suyas.length; i += 6) {
      const grupo = suyas.slice(i, i + 6), a = armar(vista, luz, grupo), luces = a.prende, capas = [];
      for (const k of grupo) {
        const q = VISTAS[vista].capas[k], fijos = a.fijos.flatMap(a.indices), debajo = [...fijos, ...(q.sobre ?? []).flatMap(a.indices)], quitan = new Set((q.sin ?? []).flatMap(a.indices));
        capas.push({ todo: true, con: debajo, luces }, { todo: true, con: [...debajo.filter((n) => !quitan.has(n)), ...a.indices(k)], luces }, { solo: a.indices(k), luces });
      }
      lista.push({ nombre: `capas-${vista}-${luz}-${i / 6}`, an: AN, al: AL, dia: { luna: 0, ...(vista === 'plaza' && { fauna: 'perro' }) }, foto: { ...a.foto, capas }, nombres: grupo });
    }
  }
  // Piezas sueltas, de frente: la luna de las cuatro noches (la app la recorta con la fase de hoy) y las tres del mapa de metas.
  for (const [nombre, que] of [['luna', 'lunaLlena'], ['brujula', 'brujula'], ['aguja', 'aguja'], ['medalla', 'medallaDeRuta']]) if (!pide.length || pide.includes(nombre)) lista.push({ nombre: `pieza-${nombre}`, an: 240, al: 240, dia: { luna: 0 }, foto: { t: 4, altitud: 0.62, horas: ['dia'], p: [-38, 12, 130], o: [-38, 12, 110], fov: 12.4, reparto: { sin: 'todos', cosas: [C(que, [-38, 12, 110])] }, capas: [{ solo: [0], luces: 0 }] } });
  console.log(JSON.stringify(lista));
}
