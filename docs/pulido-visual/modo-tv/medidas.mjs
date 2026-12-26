// ¿El bloque de A toca la montaña? Con cada saldo, en cada mapa, con sus seis renglones y en los doce sitios por donde se corre:
//   node medidas.mjs <js> <carpeta> <mundo|-> <libro,libro…> [ancho] [a|p]   (con «p», la B pulida: en el cielo solo va el saldo)
// Se pide lo mismo que en tests/tele_3d.mjs: 8 px de aire con el perfil de la montaña y con todo lo que no se puede tapar (tele-3d.js: `estorbos`).
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { navegador, tele } from './estudio.mjs';
const aqui = dirname(fileURLToPath(import.meta.url)), [js, dir, mundo, libros, ancho = '1280', v = 'a'] = process.argv.slice(2), m = mundo === '-' ? '' : mundo, W = +ancho;
const [boceto, css] = await Promise.all(['boceto.js', 'boceto.css'].map((n) => readFile(join(aqui, n), 'utf8'))), b = await navegador();
for (const libro of libros.split(',')) {
  const t = await tele(b, { js, mundo: m, libro, hora: 17.6, width: W, height: (W * 9) / 16 });
  await t.p.route('**/boceto-tv.js', (r) => r.fulfill({ contentType: 'text/javascript', body: boceto }));
  const r = await t.p.evaluate(async ([css, v]) => {
    await (await import('/boceto-tv.js')).pon(v, css);
    const SITIOS = [[0, 16], [8, 8], [24, 0], [0, 24], [-16, 0], [-8, 8], [-24, 8], [-24, 16], [-24, 24], [-16, 24], [-8, 32], [24, 32]], base = document.querySelector('.escena').getBoundingClientRect(), u = innerWidth / 1920;
    const e = window.__tele.estorbos(base), choca = (a, c, g) => a.x < c.x + c.w + g && a.x + a.w + g > c.x && a.y < c.y + c.h + g && a.y + a.h + g > c.y, caja = (s) => { const q = document.querySelector(s).getBoundingClientRect(); return { x: q.x - base.x, y: q.y - base.y, w: q.width, h: q.height }; };
    const malos = [], ancho = {}, letra = {};
    let aire = 1e9;
    for (const k of v === 'p' ? ['falta'] : window.turnos) {
      window.muestra(k, 1);
      await new Promise((f) => setTimeout(f, 60));
      const linea = [...document.querySelectorAll('.a-turno > span')].at(-1);
      linea?.classList.add('mide');
      if (linea) ancho[k] = Math.round(linea.getBoundingClientRect().width / u);
      if (linea) letra[k] = +(Number.parseFloat(getComputedStyle(linea).fontSize) / u).toFixed(1);
      for (const s of v === 'p' ? ['.b-saldo'] : ['.a-hora', '.b-saldo', '.a-turno > .mide']) for (const [dx, dy] of SITIOS) {
        const c = caja(s), q = { x: c.x + dx * u, y: c.y + dy * u, w: c.w, h: c.h }, con8 = { x: q.x - 8, y: q.y - 8, w: q.w + 16, h: q.h + 16 };
        if (s !== '.a-hora' || dx > 0) for (const d of e.duros) if (d.y < q.y + q.h + 8 && d.y + d.h > q.y - 8) aire = Math.min(aire, d.x - q.x - q.w);
        if (e.sobre(con8) || e.duros.some((d) => choca(q, d, 8))) malos.push(`${k} ${s} ${dx},${dy}`);
      }
    }
    const p = document.querySelector('.b-saldo');
    return { cifra: p.textContent, tam: +(Number.parseFloat(getComputedStyle(p).fontSize) / u).toFixed(0), ancho: Math.round(p.getBoundingClientRect().width / u), aire: Math.round(aire / u), renglones: ancho, letra: Math.min(...Object.values(letra)), malos };
  }, [css, v]);
  await t.p.evaluate(() => window.muestra('resultado', 1));
  await t.p.waitForTimeout(1200);
  await t.p.screenshot({ path: `${dir}/saldo-${v}-${m || 'valle'}-${libro}-${W}.jpg`, type: 'jpeg', quality: 88 });
  console.log(m || 'valle', libro, W, r.malos.length ? 'TOCA' : 'ok', JSON.stringify(r));
  await t.cierra();
}
await b.close();
