// Los tres de la cumbre, para que anden por el valle: sus cuerpos de pie, sus gestos y sus cosas. Arma `h-volcan`, `h-reino`, `h-hoy` y `h-siempre`, que son esos mapas con los tres listos para el guion
// (guion-hermanos.mjs). No cambia nada de los mapas.
import { readFileSync } from 'node:fs';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
export const conHermanos = (V) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t);
  const TRES = {
    // Los mismos tres, de pie: la misma ropa y la misma cara. El chiquitín de pie ya existe (`andariego`).
    'osos.js': [pares([
      ['  guia(m) {\n    base(m, { sentado: true, bota: \'#6f3f24\', pantalon: \'#b98b54\', copete: true, brazos: [-1, 1].map((l) => ({', '  guiaPie(m) { this.guia(m, false); },\n  camisitaPie(m) { this.camisita(m, false); },\n  guia(m, sentado = true) {\n    base(m, { sentado, bota: \'#6f3f24\', pantalon: \'#b98b54\', copete: true, brazos: [-1, 1].map((l) => (!sentado ? { manga: NAVY, puno: NARANJA } : {'],
      ["      m.esfera(1, '#b98b54', { y: 16, z: 1, sx: 24, sy: 10, sz: 20, n: 22 });\n      prenda(m, NAVY, 19,", "      if (sentado) m.esfera(1, '#b98b54', { y: 16, z: 1, sx: 24, sy: 10, sz: 20, n: 22 });\n      prenda(m, NAVY, 19,"],
      ["  camisita(m) {\n    base(m, { sentado: true, boca: 'abierta', brazos: [-1, 1].map((l) => ({", "  camisita(m, sentado = true) {\n    base(m, { sentado, boca: 'abierta', brazos: [-1, 1].map((l) => (!sentado ? { manga: '#79c4e8', puno: BLANCO, largo: 0.4 } : {"],
    ])],
    // `sienta`: quien está de pie se sienta en un borde, con las patitas al frente. `patalea`: las mueve. `corre`: los pasos de quien va deprisa.
    'gestos.js': [pares([
      ['sacude = 0, pata = 0, monta = 0 } = {}) => {', 'sacude = 0, pata = 0, monta = 0, sienta = 0, patalea = 0 } = {}) => {'],
      ['      // En una sola pata: el peso se va a la otra.', "      if (sienta) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((-1.32 + 0.2 * patalea * sin(t * 5.2 + l * 1.4)) * sienta, 0, 0.26 * l * sienta); p.userData.z0 ??= p.position.z; p.position.z = p.userData.z0 + 5 * sienta; pie.rotation.set((0.25 + 0.14 * sin(f * 1.7 + l)) * sienta, 0, 0.12 * l * sienta); }\n      // En una sola pata: el peso se va a la otra."],
    ])],
  };
  for (const [h, m] of [['h-volcan', 'm-volcan-c'], ['h-reino', 'm-reino-b'], ['h-hoy', 'm-hoy'], ['h-siempre', '']]) { // `h-siempre`, el valle tal como está en la app
    V[m] ??= {};
    V[h] = { ...V[m] };
    for (const [f, l] of Object.entries(TRES)) V[h][f] = [...(V[m][f] ?? []), ...l];
    V[h]['enseres-ano.js'] = [...(V[m]['enseres-ano.js'] ?? []), (t) => cambia(`import { altura } from './terreno.js';\n${t}`, 'export const EN_MANO_ANO = {', `${lee('hermanos-cosas')}\n${h === 'h-volcan' ? lee('hermanos-playa') : ''}\nexport const EN_MANO_ANO = {\n  ...DE_LOS_TRES,${h === 'h-volcan' ? ' ...DE_LA_PLAYA,' : ''}`)];
  }
};
