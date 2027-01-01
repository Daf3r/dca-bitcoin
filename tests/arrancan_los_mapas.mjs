// (835) Cada paquete del valle en 3D, abierto en un navegador: que se pueda importar sin un error. Una importación en círculo compila bien y falla al abrir, y las pruebas que leen la fuente no la ven
// (el orden de los módulos no es el mismo). Lee lo compilado, no la fuente: si falla después de un cambio, primero `node valle3d/compilar.mjs --app`.
// Y cada mapa, armado de verdad con su día de la app: un rato de los tres hermanos que falte en la lista de un mapa solo se nota ahí, y el valle entero se quedaba en el dibujo (844).
// Uso: node tests/arrancan_los_mapas.mjs
import { readdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { chromium } from 'playwright';
import { sinTarjeta } from './sin_tarjeta.mjs';

const RAIZ = new URL('../app/static/', import.meta.url);
const servidor = http.createServer((pide, da) => {
  const cual = pide.url.split('?')[0].slice(1);
  if (!cual) { da.setHeader('content-type', 'text/html'); da.end('<!doctype html><body></body>'); return; }
  try {
    const x = readFileSync(new URL(cual, RAIZ)), presta = pide.url.includes('?presta') && /([\w$]+)=\{(?:"[^"]+"|three):\(\)=>/.exec(x.toString())?.[1];
    da.setHeader('content-type', 'text/javascript'); da.end(presta ? `${x};globalThis.presta=${presta};` : x);
  } catch { da.statusCode = 404; da.end(); }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const casa = `http://127.0.0.1:${servidor.address().port}/`;
const paquetes = readdirSync(RAIZ).filter((x) => /^valle-3d.*\.js$/.test(x)).sort(), mapas = ['valle-3d.js', 'valle-3d-reino.js', 'valle-3d-remiendo.js', 'valle-3d-tortuga.js', 'valle-3d-islas.js'];
let fallos = 0;
const falla = (que) => { fallos++; console.log(`✗ ${que}`); };
for (const m of mapas) if (!paquetes.includes(m)) falla(`falta ${m}`);
// Lo que la portada no usa de la librería no viaja: si alguien la vuelve a exportar entera (`export * as T`, o `T` sin su punto), se cuelan 58 KB y nadie lo nota.
for (const m of mapas) if (paquetes.includes(m) && readFileSync(new URL(m, RAIZ), 'utf8').includes('ObjectLoader')) falla(`${m} lleva la librería de 3D entera`);
const navegador = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
try {
  for (const x of paquetes) {
    // Cada uno en su página: lo que dejó cargado el anterior no lo ayuda.
    const pagina = await navegador.newPage();
    await pagina.goto(casa);
    const mal = await pagina.evaluate((de) => import(de).then((m) => (Object.keys(m).length ? '' : 'no trae nada'), (e) => String(e.stack || e).slice(0, 400)), `/${x}`);
    if (mal) falla(`${x}: ${mal}`); else if (mapas.includes(x)) console.log(`✓ ${x} arranca`);
    await pagina.close();
  }
  // (854) Lo que el valle presta a lo que se baja después (mundos.mjs: `presta.js`) está entero: un nombre vacío no se nota al abrir, sino a la hora en que alguien lo llama.
  for (const x of mapas.slice(1)) {
    const pagina = await navegador.newPage();
    await pagina.goto(casa);
    const vacios = await pagina.evaluate(async (de) => { await import(de); return globalThis.presta ? Object.entries(globalThis.presta).flatMap(([k, da]) => Object.entries(da()).filter(([, v]) => v === undefined).map(([n]) => `${k}: ${n}`)) : ['no se encontró lo que presta']; }, `/${x}?presta`);
    if (vacios.length) falla(`${x} presta vacío ${vacios.join(', ')}`);
    await pagina.close();
  }
  // Dos semanas de días corrientes, una de diciembre y las fechas en que cambia lo que hacen, a cuatro horas distintas.
  for (const x of mapas) {
    const mundo = x.slice(9, -3), pagina = await navegador.newPage();
    await pagina.goto(casa);
    await pagina.evaluate(sinTarjeta);
    const mal = await pagina.evaluate(async ({ x, mundo }) => {
      document.documentElement.dataset.mundo = mundo;
      await new Promise((si, no) => { const s = document.createElement('script'); s.src = '/cielo.js'; s.onload = si; s.onerror = no; document.head.append(s); });
      const { otroDia } = await import('/dia-3d.js'), V = await import(`/${x}`), l = document.createElement('canvas'), dia = (k) => new Date(Date.UTC(2027, 1, 1 + k)).toISOString().slice(0, 10);
      const v = await V.montar(l, { gl: window.sinTarjeta(l), caja: () => [960, 540], hora: 'dia', vista: 'portada', t: 0, fijo: true, dia: {} }), ratos = new Set(), l2 = [];
      const dias = [...Array.from({ length: 14 }, (_, k) => dia(k)), '2026-12-14', '2026-12-19', '2026-12-27', '2027-03-26', '2027-05-30', '2027-08-05', '2027-09-15', '2027-10-20'];
      for (const f of dias) for (const h of [7, 9.2, 13, 18]) { const d = otroDia(f, h); for (const [r] of d.hermanos?.ratos ?? []) ratos.add(r); try { v.ponDia({ ...d, deUna: true }); v.cuadro({ t: h * 3600, dt: 0.1, ver: false }); } catch (e) { l2.push(`${f} a las ${h}: ${String(e.stack || e).slice(0, 200)}`); } }
      return { mal: l2, n: dias.length, ratos: ratos.size };
    }, { x, mundo }).catch((e) => ({ mal: [String(e).slice(0, 400)], n: 0, ratos: 0 }));
    if (mal.mal.length) falla(`${x} no se arma ${mal.mal.length} veces; la primera, el ${mal.mal[0]}`); else console.log(`✓ ${x} se arma con ${mal.n} días, y sus ${mal.ratos} ratos de los hermanos`);
    await pagina.close();
  }
  // (854) Y pintados de verdad, en pequeño: con la tarjeta de mentira, dos trozos de un sombreador que usan la misma palabra pasan sin queja, y en la app esa pieza no se ve.
  const pinta = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROME && { executablePath: process.env.CHROME }) });
  try {
    for (const x of mapas) {
      const pagina = await pinta.newPage(), rotos = [];
      pagina.on('console', (m) => { if (/Shader Error|ERROR: \d+:\d+/.test(m.text())) rotos.push(m.text().match(/ERROR: [^\n]*/)?.[0] ?? m.text().slice(0, 300)); });
      await pagina.goto(casa);
      const n = await pagina.evaluate(async ({ x, mundo }) => {
        document.documentElement.dataset.mundo = mundo;
        await new Promise((si, no) => { const s = document.createElement('script'); s.src = '/cielo.js'; s.onload = si; s.onerror = no; document.head.append(s); });
        const { otroDia } = await import('/dia-3d.js'), V = await import(`/${x}`);
        let n = 0;
        for (const [f, h, hora] of [['2027-02-03', 10, 'dia'], ['2027-01-07', 20, 'noche']]) {
          const l = document.createElement('canvas'); // uno por vez: al irse, el valle suelta su tarjeta
          document.body.append(l);
          const v = await V.montar(l, { caja: () => [320, 180], hora, vista: 'portada', t: 0, foto: true, fijo: true, dia: { ...otroDia(f, h), deUna: true } });
          // (856) También desde la cumbre y desde el agua, que tienen piezas suyas: las dunas de la tortuga no se pintaban y nadie miraba hacia allá.
          for (const q of [{ t: 6 }, { t: 7 }, { t: 8, arriba: 1 }, { t: 9, arriba: 1 }, { t: 10, p: [-94, 5.6, -25], o: [-42, 10.4, -62], fov: 55 }, { t: 11, p: [40, 30, -150], o: [10, 20, 0], fov: 50 }]) { v.cuadro(q); n++; }
          v.destruye(); l.remove();
        }
        return n;
      }, { x, mundo: x.slice(9, -3) }).catch((e) => { rotos.push(String(e).slice(0, 400)); return 0; });
      if (rotos.length) falla(`${x}: ${rotos.length} sombreadores no compilan; ${rotos[0]}`); else console.log(`✓ ${x} se pinta: ${n} cuadros y todos sus sombreadores compilan`);
      await pagina.close();
    }
  } finally { await pinta.close(); }
} finally { await navegador.close(); servidor.close(); }
console.log(fallos ? `${fallos} fallos en ${paquetes.length} paquetes` : `✓ los ${paquetes.length} paquetes del valle arrancan`);
process.exit(fallos ? 1 : 0);
