// Las tomas de las dos cumbres (campamento 494): `node cumbres.mjs > lista.json` y después `node postales.mjs lista.json <carpeta>`.
// Cuatro lugares × dos metas × cinco etapas, más la fiesta de la llegada (la 5). El claro lleva en todas la misma cámara delante, así que la
// bandera cae siempre en el mismo sitio de la pantalla: va aparte, sobre fondo transparente, y la app elige cuál. Con nombres detrás
// (`node cumbres.mjs lago-familia-3 lugar`) salen solo las que empiezan así.
const pide = process.argv.slice(2), PISO = 0.1, AN = 960, AL = 505;
/** Dónde se asienta el claro, hacia dónde mira y el instante (el del tren, que da la vuelta en 64 s). `tala`: los claros que se abren para verlo. */
const LUGARES = {
  mirador: { base: [8, 10, 68], ry: 1.2, t: 4, tala: [[24, 72, 9], [32, 74, 9]] },
  lago: { base: [27, 0.75, 114], ry: 0, t: 4 },
  pinar: { base: [72, 2.4, 76], ry: -0.45, t: 4, tala: [[62, 95, 9]] },
  estacion: { base: [-98, 2.2, 62], ry: -0.3, t: 62 },
};
// (656) En el reino, el del mirador caería entre la escuela y las ruinas: se asienta más arriba, en el prado que da a la cascada.
if (process.env.MUNDO === 'reino') LUGARES.mirador = { base: [17.6, 13.9, 62.1], ry: 1.36, t: 4, tala: [[34, 66, 9], [27, 64, 8]] };
/** El paisaje solo, para elegir el lugar en el editor. */
const VISTAS = {
  mirador: { p: [14, 17, 70], o: [-40, 2, 48], fov: 40, t: 4 }, lago: { p: [36, 9, 126], o: [34, 1.5, 98], fov: 36, t: 4 },
  pinar: { p: [70, 8, 88], o: [88, 5, 40], fov: 34, t: 4 }, estacion: { p: [-96, 8, 72], o: [-90, 6.4, 30], fov: 36, t: 62, tala: [[-98, 66, 5]] },
};
const CAMARA = [3.4, 6, 21.2], MIRA = [0.35, 2.75, -1], FOV = 27, MASTIL = [5.35, 5.95, -1.35], TARDE = ['tarde', 'noche', 0.25];
const red = (v) => Math.round(v * 1000) / 1000;
const saluda = (brazo) => ({ saluda: 1, brazo });
const farolito = (color, lado) => ({ que: 'farolito', con: lado ? [color, lado] : [color] });

/** Quién está en cada etapa de la familiar: el de la camisita a la izquierda, el guía y el chiquitín. Del lado de la entrada, para verles la cara. */
function familia(f) {
  const C = (x, z, ry, o) => ({ quien: 'camisita', alto: 1.95, p: [x, PISO, z], ry, t: 2.1, ...o }), G = (x, z, ry, o) => ({ quien: 'guia', alto: 2.35, p: [x, PISO, z], ry, t: 1.2, ...o }), Q = (x, z, ry, o) => ({ quien: 'chiquitin', alto: 1.72, p: [x, PISO, z], ry, t: 1.6, ...o });
  const fuego = { manos: ['calienta', 'calienta'] };
  return [
    [C(-0.15, 1.55, 0.62, fuego), G(1.8, -0.75, 0, fuego), Q(3.7, 1.35, -0.62, fuego)],
    [C(-0.35, 2.7, 0.1, { pose: saluda(-1) }), G(1.6, 2.5, -0.05, { manos: ['caja', 'caja'], da: [[1, { que: 'caja', con: ['#c08a52', '#e8d3a8'] }]] }), Q(3.3, 2.8, -0.15, { pose: saluda(1) })],
    [C(-0.5, 2.7, 0.12, { pose: saluda(-1) }), G(1.25, 2.45, 0, { pose: saluda(0), t: 1 }), Q(2.95, 2.75, -0.12, { pose: saluda(1) })],
    [C(-0.6, 2.75, 0.1, { manos: ['vara', null], da: [[0, farolito('#ffb04a', -1)]] }), G(1.15, 2.45, 0, { pose: saluda(-1) }), Q(2.9, 2.75, -0.1, { manos: [null, 'vara'], da: [[1, farolito('#ff6b5e')]] })],
    [C(-1.3, 2.75, 0.12, { pose: saluda(-1) }), G(0.45, 2.5, 0.05, { manos: [null, 'senala'] }), Q(2.05, 2.85, -0.05, { pose: saluda(0) })],
    [C(-1.3, 2.75, 0.12, { pose: saluda(0) }), G(0.45, 2.5, 0.02, { pose: saluda(0), t: 1 }), Q(2.05, 2.85, -0.05, { pose: saluda(0) })],
  ][f];
}
/** Y en la personal, «Tú» con su perro. */
function personal(f) {
  const TU = (x, z, ry, o) => ({ quien: o.vara ? 'caminante' : 'maquinista', alto: 2.35, p: [x, PISO, z], ry, t: 1.2, ...o, vara: undefined }), perro = (x, z, ry) => ({ que: 'animal', con: ['perro', { alto: 1.15 }], p: [x, PISO, z], r: [0, ry, 0] });
  return [
    [[TU(0.05, 1.35, 0.7, { manos: ['calienta', 'calienta'] })], perro(3.6, 1.6, -0.9)],
    [[TU(1, 2.5, 0.05, { manos: ['escobaB', 'escobaA'], da: [[1, { que: 'pala', p: [0, -9, 0], s: 0.74 }]] })], perro(2.9, 2.8, -0.4)],
    [[TU(1.5, 2.3, 0.02, { vara: true, pose: saluda(-1) })], perro(3.2, 2.7, -0.35)],
    [[TU(1.5, 2.3, 0.02, { manos: [null, 'vara'], da: [[1, farolito('#ffb04a')]] })], perro(-0.2, 2.8, 0.4)],
    [[TU(0.9, 2.4, 0.05, { vara: true, pose: saluda(-1) })], perro(-0.9, 2.8, 0.5)],
    [[TU(0.9, 2.4, 0.02, { pose: { ...saluda(0), brinca: 0.5 }, t: 1 })], perro(-0.9, 2.8, 0.5)],
  ][f];
}

/** Una toma del claro: todo se cuenta desde su centro y se gira con él. */
function toma(nombre, lugar, tipo, f, { bandera, an = AN, al = AL } = {}) {
  const { base, ry, t, tala = [] } = LUGARES[lugar], c = Math.cos(ry), s = Math.sin(ry), noche = tipo === 'personal';
  const lleva = ([x, y, z]) => [red(base[0] + x * c + z * s), red(base[1] + y), red(base[2] - x * s + z * c)], pon = (o) => ({ ...o, p: lleva(o.p), r: [0, red((o.r?.[1] ?? 0) + ry), 0] });
  const osos = noche ? personal(f)[0] : familia(f), cosas = [{ que: 'obra', con: [tipo, Math.min(f, 4)], p: [0, 0, 0] }];
  if (noche) cosas.push(personal(f)[1]);
  if (f === 5) cosas.push({ que: 'festejo', con: [noche, noche && lugar === 'mirador'], p: [0, 0, 0] });
  // Al anochecer, dos luces cálidas alcanzan a los osos: la de la puerta y la que da de frente.
  const luces = [[...lleva([1.2, 3.4, 6.2]), 11], [...lleva([-2, 2.4, 3.6]), 7.5]];
  const reparto = bandera ? { sin: 'todos', cosas: [pon({ que: 'pano', con: [bandera], p: MASTIL })] }
    : { sin: 'todos', osos: osos.map(({ vara, ...o }) => ({ ...o, p: lleva(o.p), ry: red(o.ry + ry) })), cosas: cosas.map(pon), tala: [[base[0], base[2], 11], ...tala], ...(noche && { lamparas: [6, 14, 7, 15].map((k, i) => [k, ...luces[i >> 1]]) }) };
  return { nombre, an, al, dia: {}, foto: { t, altitud: 0.62, horas: noche ? TARDE : ['dia'], p: lleva(CAMARA), o: lleva(MIRA), fov: FOV, reparto, ...(bandera && { capas: [{ solo: [0] }] }) } };
}
const lista = [];
for (const lugar of Object.keys(LUGARES)) for (const tipo of ['personal', 'familia']) for (let f = 0; f < 6; f++) lista.push(toma(`foto-cumbre-${tipo}-${lugar}-${f}`, lugar, tipo, f));
for (const [lugar, { t, tala, ...c }] of Object.entries(VISTAS)) lista.push({ nombre: `lugar-${lugar}`, an: 480, al: 300, dia: {}, foto: { t, altitud: 0.62, horas: ['dia'], ...c, reparto: { sin: 'todos', ...(tala && { tala }) } } });
// Las banderas, al doble de tamaño: también son el dibujo pequeño del editor y de la barra.
for (const tipo of ['personal', 'familia']) for (const b of ['sol', 'luna', 'pino', 'flor']) lista.push(toma(`pano-${tipo}-${b}`, 'lago', tipo, 0, { bandera: b, an: AN * 2, al: AL * 2 }));
console.log(JSON.stringify(lista.filter((q) => !pide.length || pide.some((k) => q.nombre.replace('foto-cumbre-', '').startsWith(k)))));
