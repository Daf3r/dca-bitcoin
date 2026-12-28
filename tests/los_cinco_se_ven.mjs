// (763) A los cinco (los tres hermanos, el más chico y Puppy) se les ve la cara cuando están juntos, y también a quien los atiende. Se vio en la primera entrega del almuerzo: el más chico le tapaba la boca a la panadera
// y el gorro de Puppy, la barbilla al cartero. Lo mide `valle3d/caras-tres.mjs` con las mallas de verdad, desde la portada y la plaza, en el monitor y en el teléfono.
//   node tests/los_cinco_se_ven.mjs            el valle de siempre; con MAPA=reino o MAPA=remiendo, ese mapa
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MAPA = process.env.MAPA ?? '', CINCO = 'guia,camisita,chiquitin,peque,peluche';
/** Qué se mira, de cuándo a cuándo y cada cuántos segundos; quiénes; y cuánta cara tapada ya es demasiado (quien pasa por delante un momento no cuenta). */
const RATOS = [
  // (784) Al entregar la carta, incluida la vista de la portada a las 11:47. En el reino se llama a la guardia en la muralla.
  ...(MAPA === 'reino' ? [] : [{ que: 'el correo', dia: '2026-12-28', hora: '11:46:30', hasta: '11:46:56', cada: 5, solo: `${CINCO},cartero`, tope: 0.08 }]),
  { que: 'el almuerzo', hora: '12:21:20', hasta: '13:22', cada: 121, solo: `${CINCO},panadera,cartero`, tope: 0.08 },
  // (764) Arriba, los tres en la manta y los dos amigos en el tablado. El tope es más alto: entre los tres se arriman al platicar y al oír el cuento, y desde el teléfono se ven muy de lado. La última medida cae `cada` segundos después de `hasta`.
  { que: 'la cena', hora: '18:51:30', hasta: '19:09', cada: 250, solo: CINCO, tope: 0.35, en: 'cumbre' }, { que: 'el tablado', hora: '19:33', hasta: '20:17', cada: 660, solo: CINCO, tope: 0.35, en: 'cumbre' },
  { que: 'el cuento', hora: '21:03', hasta: '21:47', cada: 660, solo: CINCO, tope: 0.35, en: 'cumbre' }];
/** @param {typeof RATOS[number] & { en?: string }} r @returns {Promise<string>} */
const mide = (r) => new Promise((listo) => execFile(process.execPath, [...process.execArgv, fileURLToPath(new URL('../valle3d/caras-tres.mjs', import.meta.url)), ...['hora', 'hasta', 'cada', 'solo', 'tope', 'en', 'dia'].flatMap((k) => { const v = /** @type {any} */ (r)[k]; return v === undefined ? [] : [`--${k}`, String(v)]; })], { env: { ...process.env, MUNDO: MAPA }, maxBuffer: 1e8 }, (_e, out, err) => listo(out + err)));
for (const r of RATOS) {
  const s = await mide(r), [, momentos, osos] = /^✓ (\d+) momentos, (\d+) osos: a todos/m.exec(s) ?? [];
  assert.ok(Number(momentos) > 4 && Number(osos) >= r.solo.split(',').length, `${MAPA || 'valle'}, ${r.que}:\n${s}`);
  console.log(`ok   ${MAPA || 'valle'}: en ${r.que}, a los ${r.solo.split(',').length} se les ve la cara (${momentos} momentos)`);
}
console.log('OK los cinco');
