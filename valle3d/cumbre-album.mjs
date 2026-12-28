// (768) Los tres de la cumbre (`cima-*`, arte-vigias.js) y el cronista del álbum (`cronista-*`, arte-postal.js), cuadro por cuadro y con la misma cámara de su foto:
// así caen en su sitio encima de ella. `node cumbre-album.mjs > lista.json`, después `node retratos.mjs lista.json <carpeta>` y `python3 cumbre-album.py <carpeta>`.
import { readFile } from 'node:fs/promises';

const todas = JSON.parse(await readFile(new URL('tomas.json', import.meta.url), 'utf8')), de = (n) => todas.find((t) => t.nombre === n), tomas = [], CREMA = '#fff1dc';
/** La cámara de una foto, contada desde un oso y en sus medidas (mide 100): la del estudio mira a un punto del plano del oso. */
const mira = ({ an, al, foto: { p, o, fov } }, { p: q, alto }, k) => {
  const s = 100 / alto, [a, b, c] = p.map((v, i) => (v - q[i]) * s), [u, v, w] = o.map((e, i) => e - p[i]), t = -c / w, [x, y] = [a + u * t, b + v * t], d = Math.hypot(a - x, c);
  return { an, al, k, x, y, d, sube: (b - y) / d, gira: Math.atan2(a - x, c), lente: fov, linea: 0.0019 };
};
const pon = (nombre, oso, vista, lugar = []) => tomas.push({ nombre, osos: [oso], vista: { ...vista, lugar } });

// En la cumbre: 0 quieto, 1 parpadea, 2 a medio saludo, 3-8 saluda, 9 duerme, 10 mira al cielo, 11 de espaldas.
const cima = de('foto-cima-dia'), ABRIGO = { guia: ['gorro'], camisita: ['bufanda', '#d9382f', CREMA], chiquitin: ['bufanda', '#2f8f5b', CREMA] };
for (const o of cima.foto.reparto.osos) for (const navidad of [0, 1]) {
  const brazo = o.quien === 'camisita' ? -1 : 1, vista = mira(cima, o, 3), saluda = (de1, t) => ({ t, pose: { saluda: de1, brazo } }); // el guía, entre los dos, delante del pecho (546)
  const cuadros = [{}, { t: 3.49 }, saluda(0.5, 11.2), ...[0, 1, 2, 3, 4, 5].map((i) => saluda(1, 11.2 + (i * 6.2832) / 8.4 / 6)), { pose: { duerme: 1, baja: 0.12, ladea: o.quien === 'chiquitin' ? -0.16 : 0.14 } }, { pose: { cielo: 1.15 } }, { ry: o.ry + Math.PI }];
  cuadros.forEach((c, i) => { pon(`cima-${o.quien}${navidad ? '-navidad' : ''}-${String(i).padStart(2, '0')}`, { quien: o.quien, fase: 0, t: 1, ry: o.ry, manos: [null, null], ...(navidad && { prendas: [ABRIGO[o.quien]] }), ...c }, vista); });
}

// En su mesa: 0 escribe, 1 parpadea, 2 y 3 la mano a cada lado del renglón, 4 levanta la vista. La mesa no se pinta, pero tapa: es la de la foto.
const album = de('foto-album-oro'), { osos: [escribe], cosas: [mesa] } = album.foto.reparto, TELA = { rojo: '#c93635', azul: '#3a4ea3', verde: '#008569', oro: '#f0a216' };
const metro = 100 / escribe.alto, [x, y, z] = mesa.p.map((v, i) => (v - escribe.p[i]) * metro), tapa = [{ que: mesa.que, con: mesa.con, x, y, z, ry: mesa.r[1], s: metro, hueco: true }];
for (const quien of ['guia', 'camisita', 'chiquitin']) for (const [color, tela] of Object.entries(TELA)) {
  [[], [{ t: 3.49 }], [{}, -2.4], [{}, 2.4], [{ pose: { baja: 0, cielo: 0.1 } }]].forEach(([c = {}, lado = 0], i) => {
    const junto = escribe.junto.map(({ que, p, r, s }) => { const [a, b, d] = p, [e, f, g] = r, va = que === 'lapiz' ? lado : 0; return { que, x: a + va, y: b, z: d, rx: e, ry: f, rz: g, s }; });
    const manos = escribe.manos.map((m, l) => (l ? { ...m, en: [m.en[0] + lado, m.en[1], m.en[2]] } : m));
    pon(`cronista-${quien}-${color}-${i}`, { quien, fase: 0, t: 1, ry: escribe.ry, guarda: true, manos, junto, pose: escribe.pose, prendas: [['bufanda', tela, CREMA]], ...c }, mira(album, escribe, 2.5), tapa);
  });
}
console.log(`[\n${tomas.map((t) => JSON.stringify(t)).join(',\n')}\n]`);
