// (879) Lo que se le cambia a un sombreador (`texto.replace('esto', …)`) se encuentra también en la app compilada. Al compilar se quitan espacios (compilar.mjs: enChico); si lo que se busca y donde se
// busca no quedan iguales, el cambio se pierde sin avisar. Pasó: en las fotos el agua del reino bajaba por su canal y en la app no.
// 1. Cada texto que se busca aparece en lo compilado las mismas veces que antes de compilar. Es de todo lo que baja la app, también lo que no se arma aquí.
// 2. En los cuatro mapas armados de verdad, cuatro días del año, ningún cambio se queda sin encontrar su texto.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

const { archivoDe, paraLaApp } = await import('../valle3d/mundos.mjs'), MAPAS = /** @type {const} */ ({ '': 'el valle', reino: 'el reino', remiendo: 'el mundo remendado', tortuga: 'la montaña tortuga', islas: 'las islas del cielo' });
const DIAS = [['2026-12-24', 'nb-cena', 'navidad'], ['2027-06-10', ''], ['2026-09-15', 'desfile', 'patria'], ['2027-02-03', 'fresca']];
/** Lo que solo sale unas noches en un mapa: en la tortuga, la arribada y el mar que brilla sin luna. */
const SUYOS = /** @type {Record<string, string[][]>} */ ({ tortuga: [['2027-08-23', ''], ['2027-01-07', '']] });
const veces = (/** @type {string} */ t, /** @type {string} */ q) => t.split(q).length - 1;
for (const [mapa, nombre] of Object.entries(MAPAS)) {
  const { valle, aparte } = await paraLaApp(mapa), antes = [valle, ...Object.values(aparte)].join('\n'), hoy = (await Promise.all([mapa, ...Object.keys(aparte)].map((n) => readFile(archivoDe(n), 'utf8')))).join('\n');
  const busca = new Set([...antes.matchAll(/\.replace(?:All)?\("((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]).filter((x) => x.length > 3 && /[a-z]/i.test(x)));
  assert.ok(busca.has('void main() {') && busca.size > 5, `${nombre}: no se leen los textos que se buscan`);
  assert.deepEqual([...busca].filter((q) => veces(antes, q) !== veces(hoy, q)), [], `${nombre}: esto ya no está igual al compilar, y su cambio se pierde en la app`);
  console.log(`✓ ${nombre}: los ${busca.size} textos que se buscan siguen enteros`);
}
/** Antes de cargar nada: apunta cada `replace` sobre un sombreador que no encuentra su texto. */
const vigila = () => {
  const de = String.prototype.replace, w = /** @type {any} */ (window);
  w.perdidos = new Set(); w.hechos = 0;
  String.prototype.replace = function (/** @type {any} */ que, /** @type {any} */ por) {
    if (typeof que === 'string' && /\b(?:vec[234]|float|gl_\w+)\b/.test(String(this))) { if (String(this).includes(que)) w.hechos++; else w.perdidos.add(que); }
    return de.call(this, que, por);
  };
};
const srv = await servidor('largo'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const [mapa, nombre] of Object.entries(MAPAS)) {
    const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, hora: '10' });
    p.setDefaultTimeout(240_000);
    await p.addInitScript(vigila);
    await abrir('/?motor=svg');
    await p.evaluate(sinTarjeta);
    const { perdidos, hechos } = await p.evaluate(async ({ modulo, DIAS }) => {
      const { montar } = await import(modulo), w = /** @type {any} */ (window);
      for (const [hoy, turno, gala] of DIAS) {
        const l = document.createElement('canvas');
        document.body.append(l);
        const v = await montar(l, { gl: w.sinTarjeta(l), caja: () => [1920, 1080], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, altitud: 0.6, dia: { hoy, turno, navidad: gala === 'navidad', gala, deUna: true } });
        v.cuadro({ t: 40 }); v.cuadro({ t: 60 }); v.destruye(); l.remove();
      }
      return { perdidos: [...w.perdidos], hechos: w.hechos };
    }, { modulo: `/${archivoDe(mapa).split('/').pop()}`, DIAS: [...DIAS, ...(SUYOS[mapa] ?? [])] });
    assert.ok(hechos > 500, `${nombre}: casi no se cambió ningún sombreador; la prueba no está mirando nada`);
    assert.deepEqual(perdidos, [], `${nombre}: estos textos no se encontraron`);
    console.log(`✓ ${nombre} armado: ${hechos} cambios en los sombreadores y ninguno perdido`);
    await cerrar();
  }
} finally { await b.close(); srv.parar(); }
console.log('OK lo que se ve en las fotos se ve en la app');
