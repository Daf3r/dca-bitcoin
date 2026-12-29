// Las seis paradas y los dos hitos de la tortuga. Los modelos y los gestos están en modelos/paradas-*.js; aquí se ponen en el sitio y con el nombre interno de los ocho lugares de hoy (uno de cada clase), para no mover nada más de la app:
// faro = descanso, molino = oficio, embarcadero = viaje, garzas = animales, vado = cruce, ninfas = naturaleza, arco = hito 1 y escalinata = hito 2.
export default ({ mas, cambia, pares }) => {
  const patas = `      // (tortuga) \`patas\`: cada pata como se pida (sentado, de rodillas, nadando). \`dobla\`: el torso hacia delante. \`suelto\`: no lleva la vara, así que esa mano va con el torso como la otra.
      if (patas) [[pi, fi, 5], [pd, fd, 6]].forEach(([p, pie, i], j) => { const q = patas[j], k = q.k ?? 1; p.rotation.set(mezclaP(p.rotation.x, q.rx ?? 0, k), 0, mezclaP(0, q.rz ?? 0, k)); p.position.set(base[i].x + (q.x ?? 0), base[i].y + (q.y ?? 0), base[i].z + (q.z ?? 0)); pie.rotation.set(q.pie ?? 0, 0, 0); });
      if (dobla) cu.rotation.x += dobla;
      // En una sola pata: el peso se va a la otra.`;
  mas({
    'gestos.js': [(t) => cambia(t, 'monta = 0', 'monta = 0, patas = null, dobla = 0, suelto = false, firme = null'), pares([['if (a.fija && anda < 0.5', 'if (a.fija && !suelto && anda < 0.5'], ['      // En una sola pata: el peso se va a la otra.', patas], ['const suave = (u) =>', 'const mezclaP = (a, b, k) => a + (b - a) * k;\nconst suave = (u) =>'],
      // (tortuga) `firme`: cuánto obedece cada mano a lo que agarra, sin el retraso que suaviza los cambios de gesto. Lo que se sostiene se mueve parejo, así que la mano no brinca.
      ['      enlaza(a, t, dt, trote);\n', '      const fi1 = firme?.[a.l > 0 ? 1 : 0] ?? 0, m1 = fi1 ? a.meta.clone() : null, q1 = fi1 ? a.pone.clone() : null;\n      enlaza(a, t, dt, trote);\n      if (fi1) { a.meta.lerp(m1, fi1); a.pone.slerp(q1, fi1); }\n']])],
    'osos.js': [(t) => `${t}
// (tortuga) «Tú» aligerado, para la hamaca y para nadar: la misma ropa, sin palo y sin mochila. Y lo que deja a un lado, para ponerlo en el suelo.
VESTIR.ligero = (m) => { const t = trajeTu(COSE); let n = 0; TU_M['./tu-comun.js'].visteTu(m, COSE, { ...t, ropa(q) { t.ropa(q); n = q.partes.length; }, encima(q) { q.partes.length = n; }, mano() {} }, false, { suelta: true }); };
export const cosasDeTu = { palo: (m) => { m.hueso = 0; trajeTu(COSE).mano(m); }, mochila: (m) => { m.hueso = 0; TU_M['./tu-comun.js'].mochila(m, trajeTu(COSE)); } }, luzDeTu = luzTu;
`],
    'lago.js': [(t) => cambia(t, 'export const LUGARES = { faro: mirador, molino, embarcadero, garzas, vado, ninfas, arco, escalinata };', 'export const LUGARES = { ...PARADAS_TORTUGA };'), (t) => `import { PARADAS_TORTUGA } from './paradas-todas.js';\n${t}`],
    'orilla.js': [pares([['chorro: materiales().chorro, obra: materiales().obra,', 'chorro: materiales().chorro, obra: materiales().obra, brilla: materiales().luz, hojas: materiales().hojas, agua: materiales().agua,']])],
  });
};
