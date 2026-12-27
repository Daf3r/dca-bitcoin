import { existsSync } from 'node:fs';
import { orillaDeLaOla } from './ola-orilla.mjs';
import { orillaDelVolcan } from './volcan-orilla.mjs';
import { CHOCA } from './ceiba-paradas.mjs';
// (Boceto 56) Las seis paradas propias y los dos hitos del puerto helado. `m-ola-p` es `m-ola-c` con ocho lugares más en la orilla: las seis paradas (montes/ola-paradas.js, montes/ola-paradas-b.js) y los dos hitos de etapa, de 36 metros
// (montes/ola-hitos.js); lo demás del mapa no cambia. Se fotografían con `lugar: 'camarote' | 'brocha' | 'velero' | 'foca' | 'tempano' | 'carambano' | 'ballena' | 'botadura'` (tomas/ola-paradas.json); `t` son los segundos desde que llega «Tú».
export const NUEVAS_DE_LA_OLA = ['camarote', 'brocha', 'velero', 'foca', 'tempano', 'carambano', 'ballena', 'botadura'];
export const paradasDeLaOla = (V, { lee, cambia }) => {
  const de = (q) => (q === 'velero' ? 'veleroO_' : q); // `velero` ya es el nombre del barquito de la laguna
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), A = V['m-ola-c'], existe = (n) => (existsSync(new URL(`montes/${n}.js`, import.meta.url)) ? lee(n) : '');
  // Los pasos, las manos y los granos que saltan son los del mundo remendado y los del volcán: se escriben una vez.
  const R = lee('remiendo-paradas'), comun = R.slice(R.indexOf('/** Un camino a pie'), R.indexOf('// A. El alfiletero')), K = lee('volcan-paradas'), manos = K.slice(K.indexOf('const U3_'), K.indexOf('// A. El baño'));
  const D = lee('ceiba-paradas'), ruta = D.slice(D.indexOf('/** La ruta, sin giros de golpe'), D.indexOf('const cuna = {')).replace('rutaC_', 'rutaO_') + D.slice(D.indexOf('/** Una tela de `an`'), D.indexOf('/** El dibujo que dejan las amarras'));
  const textos = ['ola-paradas', 'ola-paradas-b', 'ola-hitos'].map(existe).join('\n'), cuales = (process.env.PARADAS?.split(',') ?? NUEVAS_DE_LA_OLA).filter((q) => textos.includes(`const ${de(q)} = {`)), O = orillaDeLaOla({ pares });
  V['m-ola-p'] = {
    ...A,
    'montar.js': [...(A['montar.js'] ?? []), ...orillaDelVolcan({ pares, entre: (x) => x, cambia, lee: () => '' })['montar.js']],
    'lago.js': [...(A['lago.js'] ?? []), (t) => cambia(t, 'export const LUGARES = { ', `${comun}\n${manos}\n${ruta}\n${textos}\n${process.env.CHOCA ? CHOCA : ''}export const LUGARES = { ${cuales.map((q) => `${q}: ${process.env.CHOCA ? `choca_('${q}', ${de(q)})` : de(q)}`).join(', ')}${cuales.length ? ', ' : ''}`), pares([["import { mezcla, Modelo, paso, ruido, semilla } from './util.js';", "import { arranca, mezcla, Modelo, paso, ruido, semilla, tope } from './util.js';\nimport { mate as mate_, NIEBLA as NIE_, RUIDO as RUI_, U as AIRE_ } from './materiales.js';\nimport { tejado as tejado_ } from './pueblo.js';\nimport { oso as osoDe } from './osos.js';"], ["import { roca } from './camino.js';", "import { BAR_, roca } from './camino.js';"]])],
    // Las piezas de barco de la montaña (ola-cascos.js), para que las use la orilla.
    'camino.js': [...(A['camino.js'] ?? []), (t) => `${t}\nexport const BAR_ = { casco, ojoDeBuey, caseta, palo, ropa, hileraDeFaroles, farolDeBarco, ancla, boya };\n`],
    'carteles.js': [...(A['carteles.js'] ?? []), ...O['carteles.js']],
    'orilla.js': [...(A['orilla.js'] ?? []), ...O['orilla.js']],
    'gestos.js': [...(A['gestos.js'] ?? []), pares([['sacude = 0, pata = 0, monta = 0 } = {}) => {', 'sacude = 0, pata = 0, monta = 0, sienta = 0, patalea = 0 } = {}) => {'], ['      // En una sola pata: el peso se va a la otra.', "      if (sienta) for (const [p, pie, l] of [[pi, fi, -1], [pd, fd, 1]]) { p.rotation.set((-1.32 + 0.2 * patalea * sin(t * 5.2 + l * 1.4)) * sienta, 0, 0.26 * l * sienta); p.userData.z0 ??= p.position.z; p.position.z = p.userData.z0 + 5 * sienta; pie.rotation.set((0.25 + 0.14 * sin(f * 1.7 + l)) * sienta, 0, 0.12 * l * sienta); }\n      // En una sola pata: el peso se va a la otra."]])],
  };
};
