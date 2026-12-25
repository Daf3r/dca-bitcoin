// (585) La noche de cine: la sábana cuenta el libro de quien mira, sin una cifra, y donde no hay libro siguen las sombras de siempre.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const lee = (f) => readFile(new URL(`../app/static/${f}`, import.meta.url), 'utf8');
// El Modo ambiental y las visitas no conocen el libro: ni su valle ni nada de lo que carga trae la película.
const vistos = new Set(), carga = async (f) => {
  if (vistos.has(f)) return;
  vistos.add(f);
  if (!/^valle-3d.*\.js$/.test(f)) for (const [, g] of (await lee(f)).matchAll(/(?:from|import)\s*\(?\s*'\.\/([\w-]+\.js)'/g)) await carga(g);
};
for (const f of ['ambiente.js', 'ambiente-3d.js', 'visita.js']) await carga(f);
assert.ok(vistos.has('dia-3d.js'));
for (const f of ['cine-del-valle.js', 'estado.js']) assert.ok(!vistos.has(f), `${f} no va donde no hay libro`);

const srv = await servidor('anio'), b = await chromium.launch();
try {
  for (const lector of [false, true]) {
    const { p, abrir, cerrar } = await pagina(b, srv.url, { lector, dia: '2027-01-16', hora: '20' });
    await abrir();
    const q = await p.evaluate(async () => {
      const { alturasDelLibro, cartelConCine, peliculaDeHoy } = await import('/cine-del-valle.js');
      const dia = (n) => new Date(Date.UTC(2025, 0, 1 + n)).toISOString().slice(0, 10), libro = (...l) => l.map(([n, s]) => ({ fecha: dia(n), satsAcum: s }));
      return {
        turno: document.documentElement.dataset.turno, peli: peliculaDeHoy('vi-cine'), otra: peliculaDeHoy('pupusas'),
        cartel: cartelConCine({ momento: 'cine' }), pan: cartelConCine({ momento: 'pupusas' }),
        vacio: alturasDelLibro([], 0, dia(9)), una: alturasDelLibro(libro([0, 50000]), 50000, dia(0)), lento: alturasDelLibro(libro([0, 20000], [90, 900000]), 900000, dia(100)),
      };
    });
    assert.equal(q.turno, 'vi-cine');
    // Solo alturas de 0 a 1, a pasos iguales de tiempo, y siempre hacia arriba: ni una fecha ni un sat.
    const { a, c, ...mas } = JSON.parse(q.peli);
    assert.deepEqual(mas, {}, 'nada más viaja al valle');
    assert.ok(a.length === 65 && a.every((x, i) => x >= 0 && x <= 1 && (!i || x >= a[i - 1])) && a[64] > a[0] && c >= 1 && c <= 3);
    assert.deepEqual([q.otra, q.vacio], [undefined, undefined], 'solo en el cine, y solo con compras');
    assert.equal(new Set(JSON.parse(q.una).a).size, 1);
    const l = JSON.parse(q.lento).a;
    assert.ok(l[57] === l[0] && l[58] > l[0], 'el sendero espera lo que esperó el libro');
    // A quien solo mira no se le tutea, y el cartel tampoco lleva cifras.
    assert.equal(q.cartel[1], lector ? 'Hoy pasan la película del libro: el sendero, encendido desde la primera compra.' : 'Hoy pasan tu película: el sendero, encendido desde tu primera compra.');
    assert.doesNotMatch(q.cartel.join(' '), /\d/);
    assert.notEqual(q.pan[0], q.cartel[0]);
    await cerrar();
  }
  console.log('OK 585 · el cine proyecta el libro sin una cifra, y sin libro, las sombras');
} finally { srv.parar(); await b.close(); }
